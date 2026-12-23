import test from 'node:test';import assert from 'node:assert/strict';
import {normalizeMetadata,makeDigest,collectDigest,filterDigest,PlayNewsDigest,latestDigest,shlRssMetadata,rssMetadata,rssSources} from './playNews.js';
const now=Date.now(),stamp=new Date(now).toISOString().replace(/[-:]|\.\d{3}/g,'');
const raw={url:'https://www.vf.se/sport/hockey/exempel?utm_medium=feed',title:'Färjestad ser över kontrakt med spelare',seendate:stamp,language:'Swedish'};
const valid=normalizeMetadata(raw);
test('GDELT metadata: safe HTTPS source, known club, indexed date',()=>{assert.equal(valid.url,'https://www.vf.se/sport/hockey/exempel');assert.deepEqual(valid.teams,['Färjestad BK']);assert.equal(valid.kind,'Kontraktsbesked');assert.equal(normalizeMetadata({...raw,url:'https://vf.se.bad.example/a'}),null);assert.equal(normalizeMetadata({...raw,url:'https://vf.se@evil.example/a'}),null);assert.equal(normalizeMetadata({...raw,title:'Dagens väderrapport i Värmland'}),null);assert.equal(normalizeMetadata({...raw,language:'English'}),null)});
test('AI summarizes the indexed facts and preserves the original source headline',async()=>{let prompt;const ai={run:async(_,x)=>{prompt=x;return {response:{title:'Kontrakt i fokus för Färjestad',summary:'Enligt källans rubrik ser klubben över spelaravtal.'}}}};let d=await makeDigest(valid,ai);assert.equal(d.mode,'ai-metadata');assert.match(prompt.messages[1].content,/kontrakt med spelare/);assert.equal(d.source,'Värmlands Folkblad');assert.equal(d.discovery,'GDELT');assert.equal(d.title,valid.headline);assert.equal(d.titleOrigin,'source');assert(!('headline' in d));assert(!('fullText' in d))});
test('Reject copied, fabricated-number and malformed AI output; safe fallback',async()=>{for(const response of [{summary:valid.headline+'.'},{title:'Färjestad värvar 4 spelare',summary:'Källan uppger att 4 spelare värvas.'},'broken',{title:'Färjestad värvar Kalle',summary:'Kalle värvas enligt källan.'}])assert.equal((await makeDigest(valid,{run:async()=>({response})})).mode,'link');assert.equal((await makeDigest(valid,undefined)).mode,'link')});
test('Index lookup is only GDELT, dedupes and filters by team; no refetch of publisher',async()=>{let calls=0;let fetcher=async url=>{calls++;assert.equal(new URL(url).hostname,'api.gdeltproject.org');return Response.json({articles:[raw,raw,{...raw,url:'https://untrusted.invalid/a'}]})};let a=await collectDigest([],{},fetcher);assert.equal(a.length,1);let b=await collectDigest(a,{},fetcher);assert.equal(b.length,1);assert.equal(calls,2);assert.equal(filterDigest(b,{team:'Brynäs IF'}).length,0);assert.equal(filterDigest(b,{team:'Färjestad BK',query:'kontrakt'}).length,1)});
test('Persistent digest read uses storage, not AI; only internal refresh route',async()=>{const saved={items:[await makeDigest(valid,undefined)],updatedAt:new Date().toISOString()};const d=new PlayNewsDigest({storage:{get:async()=>saved}},{});assert.deepEqual(await(await d.fetch(new Request('https://news.internal/read'))).json(),saved);assert.equal((await d.fetch(new Request('https://news.internal/refresh'))).status,404);assert.equal((await latestDigest({})).items.length,0)});

test('SHL public RSS: only valid linked headline metadata, no description or full article',async()=>{const xml='<rss><channel><item><title>Färjestad ser över kontrakt med spelare</title><link>http://www.shl.se/article/test</link><pubDate>'+new Date(now).toUTCString()+'</pubDate><description>SKYDDAD ORIGINALTEXT</description></item></channel></rss>';const m=shlRssMetadata(xml,now);assert.equal(m.length,1);assert.equal(m[0].url,'https://www.shl.se/article/test');const d=await makeDigest(m[0],undefined);assert.equal(d.discovery,'SHL RSS');assert.equal(d.dateType,'published');assert.ok(!JSON.stringify(d).includes('SKYDDAD'));assert.equal(d.title,m[0].headline);assert.equal(d.titleOrigin,'source');assert.ok(!('excerpt' in d));const items=await collectDigest([],{PLAY_SHL_RSS:'true'},async url=>url.includes('gdelt')?new Response('busy',{status:503}):new Response(xml),now);assert.equal(items.length,1)});

test('Multi-publisher discovery keeps publisher source, date and distinct links; ignores body and wrong-origin RSS links',async()=>{const xml=(domain,title)=>'<rss><channel><item><title>'+title+'</title><link>http://'+domain+'/article/1</link><pubDate>'+new Date(now).toUTCString()+'</pubDate><description>SKYDDAT</description></item></channel></rss>';const urls=[];const items=await collectDigest([],{PLAY_SHL_RSS:'true',PLAY_PUBLISHER_RSS:'true'},async url=>{urls.push(url);if(url.includes('gdelt'))return Response.json({articles:[raw]});let f=rssSources.find(x=>x.url===url);return new Response(xml(f.domain,'Färjestad ser över kontrakt med spelare'))},now);assert.equal(items.length,4);assert.deepEqual(new Set(items.map(x=>x.source)),new Set(['SHL','Sportbladet','HockeyNews','Värmlands Folkblad']));assert.ok(!JSON.stringify(items).includes('SKYDDAT'));assert.equal(rssMetadata(xml('evil.example','Hockeynytt från Färjestad'),rssSources[1],now).length,0);assert.equal(urls.length,4)});

test('Explicit league award names produce independently phrased factual fallback without claiming winner; preserve source headline',async()=>{const m=normalizeMetadata({...raw,url:'https://www.shl.se/article/test',title:'Veckans Mål vecka 51 – Viktor Lodin, Färjestad'});const d=await makeDigest(m);assert.equal(d.mode,'factual-metadata');assert.match(d.summary,/Viktor Lodin/);assert.match(d.summary,/51/);assert(!d.summary.includes('vinnare'));assert.equal(d.title,m.headline);assert(!d.summary.includes(m.headline))});

test('new supported model rewrites substantive short RSS excerpt without returning original text',async()=>{let m=normalizeMetadata({...raw,title:'Färjestad ser över kontrakt med spelare',excerpt:'Klubben uppger att avtalen löper ut efter säsongen och att arbetet med förhandlingarna pågår.'});let result=await makeDigest(m,{run:async(model,options)=>{assert.equal(model,'@cf/mistralai/mistral-small-3.1-24b-instruct');assert.equal(options.max_tokens,180);assert.equal(options.response_format,undefined);assert.ok(options.messages[1].content.includes('förhandlingarna'));return {choices:[{message:{content:'```json\n{"title":"Avtalsförhandlingar i Färjestad","summary":"Spelaravtal som går ut vid säsongens slut förhandlas nu enligt klubben."}\n```'}}]}}});assert.equal(result.mode,'ai-summary');assert.ok(!('excerpt' in result));assert.ok(!('headline' in result))});

test('link-only news can recover a factual AI rewrite; retries have three-hour cooldown and three-attempt cap',async()=>{
 let old=await makeDigest(valid);old.attempt728=true;let n=0,ai={run:async()=>{n++;return {response:{title:'Kontrakt i fokus för Färjestad',summary:'Enligt källans rubrik ser klubben över spelaravtal.'}}}},fetcher=async()=>Response.json({articles:[raw]});
 let a=await collectDigest([old],{AI:ai},fetcher,now);assert.equal(n,1);assert.equal(a[0].mode,'ai-metadata');assert.equal(a[0].aiAttempts731,2);
 n=0;let link={...old,aiAttempts731:2,aiAttempt731:now};let b=await collectDigest([link],{AI:ai},fetcher,now+60000);assert.equal(n,0);assert.equal(b[0].mode,'link');let c=await collectDigest([{...link,aiAttempts731:3}],{AI:ai},fetcher,now+7*3600000);assert.equal(n,0);assert.equal(c[0].mode,'link');
});

test('Migration replaces generic placeholders with source-specific headlines without spending AI quota',async()=>{
 const existing={...await makeDigest(valid),title:'Färjestad BK · Kontraktsbesked',mode:'link',headlineVersion:730,attempt728:true};delete existing.titleOrigin;
 assert.equal(filterDigest([existing],{team:'Färjestad BK'}).length,0);
 let count=0;const items=await collectDigest([existing],{AI:{run:async()=>{count++;throw Error('not called')}}},async()=>Response.json({articles:[raw]}),now,0);
 assert.equal(count,0);assert.equal(items.length,1);assert.equal(items[0].titleOrigin,'source');assert.equal(items[0].title,raw.title);assert.equal(items[0].headlineVersion,732);assert.equal(items[0].summary,'');
});
test('Global news AI job budget remains twelve per refresh, no generic placeholders for queued stories',async()=>{
 let count=0;const rows=Array.from({length:25},(_,i)=>({...raw,url:'https://www.vf.se/sport/hockey/'+i}));
 const items=await collectDigest([],{AI:{run:async()=>{count++;return {response:{title:'Kontrakt i fokus för Färjestad',summary:'Enligt källans rubrik ser klubben över spelaravtal.'}}}}},async()=>Response.json({articles:rows}),now);
 assert.equal(count,12);assert.equal(items.length,25);assert.equal(items.filter(a=>a.titleOrigin==='source').length,25);assert.equal(items.filter(a=>a.mode==='ai-metadata').length,12);
});

test('Plain Mistral completion summarizes facts and retains the linked original headline, not the RSS description',async()=>{
 const m=normalizeMetadata({...raw,excerpt:'Klubben uppger att avtalen löper ut efter säsongen och att arbetet med förhandlingarna pågår.'});
 const r=await makeDigest(m,{run:async()=>({response:'Färjestad förhandlar om spelaravtal som går ut vid säsongens slut.'})});
 assert.equal(r.mode,'ai-summary');assert.equal(r.title,m.headline);assert.ok(!JSON.stringify(r).includes(m.excerpt));assert.equal(r.aiState,'ok');
});
const testDescription='Färjestads ledning förhandlar om avtalen inför nästa säsong. Den sportsliga planeringen fortgår och klubben kommer att meddela beslut efter hand.';
const permittedFeed=shlRssMetadata('<rss><channel><item><title>Färjestad ser över kontrakt med spelare</title><link>https://www.shl.se/article/permit-test</link><pubDate>'+new Date(now).toUTCString()+'</pubDate><description>'+testDescription+'</description></item></channel></rss>',now)[0];
const grant={approved:true,domain:'shl.se',reference:'Test fixture only, not a real grant',maxChars:100,expiresAt:new Date(now+864e5).toISOString()};
const grantEnv=g=>({PLAY_EXCERPT_GRANTS:JSON.stringify({'SHL RSS':g})});
test('Long original preview is used only with an explicit applicable source grant; no AI request',async()=>{
 let n=0,ai={run:async()=>{n++;return {response:'Färjestad arbetar med förhandlingar om spelaravtalen.'}}};
 const licensed=await makeDigest(permittedFeed,ai,grantEnv(grant),now);
 assert.equal(licensed.mode,'source-excerpt');assert.equal(n,0);assert.equal(licensed.title,permittedFeed.headline);assert.ok(licensed.summary.length<=100);assert.ok(licensed.summary.endsWith('…'));assert.ok(testDescription.startsWith(licensed.summary.slice(0,-1)));
 for(const env of [{},grantEnv({...grant,approved:false}),grantEnv({...grant,domain:'vf.se'}),grantEnv({...grant,expiresAt:new Date(now-1).toISOString()}),grantEnv({...grant,reference:''})]){
  const d=await makeDigest(permittedFeed,null,env,now);assert.equal(d.mode,'link');assert.ok(!JSON.stringify(d).includes(testDescription));
 }
 const indexed=await makeDigest({...permittedFeed,discovery:'GDELT'},null,grantEnv(grant),now);assert.equal(indexed.mode,'link');
});
test('Revoked or expired cached original excerpts are never served, including when source refresh fails',async()=>{
 const saved=await makeDigest(permittedFeed,null,grantEnv(grant),now);
 const binding={PLAY_NEWS:{idFromName:()=>1,get:()=>({fetch:async()=>Response.json({items:[saved]})})}};
 let permitted=await latestDigest({...binding,...grantEnv(grant)});assert.equal(permitted.items[0].mode,'source-excerpt');assert.ok(!('excerptGrantRef' in permitted.items[0]));
 let revoked=await latestDigest(binding);assert.equal(revoked.items[0].mode,'link');assert.equal(revoked.items[0].summary,'');assert.ok(!JSON.stringify(revoked).includes(saved.summary));
});
test('Prefer publisher RSS facts for identical URL while retaining existing related links',async()=>{
 const previous={...await makeDigest(valid),headlineVersion:731,title:'Gammal generisk rubrik',related:[{source:'Testkälla',url:'https://www.shl.se/article/other'}]};
 const feed={name:'Värmlands Folkblad',id:'VF RSS',domain:'vf.se',url:'https://www.vf.se/rss/'};
 const xml='<rss><channel><item><title>'+raw.title+'</title><link>'+valid.url+'</link><pubDate>'+new Date(now-3600000).toUTCString()+'</pubDate><description>'+testDescription+'</description></item></channel></rss>';
 let prompt,ai={run:async(_,opts)=>{prompt=opts;return {response:'Färjestad arbetar med förhandlingar om spelaravtalen.'}}};
 const res=await collectDigest([previous],{AI:ai,PLAY_EXTRA_RSS:'true'},async url=>url.includes('gdelt')?Response.json({articles:[raw]}):url===feed.url?new Response(xml):new Response('unavailable',{status:503}),now);
 assert.equal(res.length,1);assert.equal(res[0].discovery,'VF RSS');assert.equal(res[0].title,raw.title);assert.ok(prompt.messages[1].content.includes(testDescription));assert.deepEqual(res[0].related,previous.related);
});
test('Provider error classified without publishing raw exception details',async()=>{
 const d=await makeDigest(valid,{run:async()=>{throw Error('5028 deprecated model (private provider details)')}});assert.equal(d.aiState,'unavailable');assert.equal(d.aiReason,'model');assert.ok(!JSON.stringify(d).includes('private provider details'));
});
test('A distinct public RSS fragment is present immediately, with a strict length bound; AI and longer licensed excerpts still take precedence',async()=>{
 const d=await makeDigest(permittedFeed,null,{},now);
 assert.equal(d.mode,'link');assert.ok(d.shortPreview);assert.ok(d.shortPreview.split(/\s+/).length>=9);assert.ok(d.shortPreview.length<=106);assert.ok(d.shortPreview.split(/\s+/).length<=15);assert.equal(d.summary,'');assert.ok(testDescription.startsWith(d.shortPreview.replace(/…$/,'')));assert.ok(!JSON.stringify(d).includes(testDescription));
 for(const m of [{...permittedFeed,discovery:'GDELT'},{...permittedFeed,excerpt:permittedFeed.headline},{...permittedFeed,excerpt:'Läs mer om artikeln på vår webbplats här.'},{...permittedFeed,dateType:'indexed'}])assert.equal((await makeDigest(m,null,{},now)).shortPreview,undefined);
 const rich=await makeDigest(permittedFeed,{run:async()=>({response:'Färjestad arbetar med förhandlingar om spelaravtalen.'})},{},now);assert.equal(rich.mode,'ai-summary');assert.equal(rich.shortPreview,undefined)
});
test('Previously empty link rows acquire distinct RSS previews without a new AI call, preserving existing related stories and retry limits',async()=>{
 const prior={...await makeDigest(permittedFeed,null,{},now),aiAttempts731:3,related:[{source:'Testkälla',url:'https://www.shl.se/article/other'}]};delete prior.shortPreview;
 const xml='<rss><channel><item><title>'+permittedFeed.headline+'</title><link>'+permittedFeed.url+'</link><pubDate>'+new Date(now).toUTCString()+'</pubDate><description>'+testDescription+'</description></item></channel></rss>';
 let calls=0;
 const r=await collectDigest([prior],{PLAY_SHL_RSS:'true',AI:{run:async()=>{calls++;throw Error('not expected')}}},async url=>url.includes('gdelt')?Response.json({articles:[]}):new Response(xml),now,0);
 assert.equal(calls,0);assert.equal(r.length,1);assert.ok(r[0].shortPreview);assert.deepEqual(r[0].related,prior.related);assert.equal(r[0].aiAttempts731,3);
});

test('7.36 targeted search uses verified publisher team feed and fixed hockey/topic query; private chat never leaves app',async()=>{
 const {targetTeamFeeds736,targetedQuery736,TargetHockeySearch736}=await import('./playNews.js');
 assert.equal(targetTeamFeeds736.length,14);
 assert.equal(targetTeamFeeds736.find(f=>f.team==='Örebro HK').url,'https://hockeynews.se/rss/lag/orebro-hockey/feed.xml');
 assert.equal(targetedQuery736('https://evil.example','injury'),null);assert.equal(targetedQuery736('Örebro HK','user text'),null);
 let query=new URL(targetedQuery736('Örebro HK','injury'));
 assert.match(query.searchParams.get('query'),/Örebro Hockey/);assert.match(query.searchParams.get('query'),/skadade/);assert.equal(query.searchParams.get('timespan'),'35d');
 const now=Date.now(),date=new Date(now).toUTCString();
 const item=(title,url,description)=>'<item><title>'+title+'</title><link>'+url+'</link><pubDate>'+date+'</pubDate><description><![CDATA['+description+']]></description></item>';
 const rss='<rss><channel>'+item('Besked inför nästa match','https://hockeynews.se/nyheter/truppbesked','Inför mötet berättar tränaren hur laget har tränat under uppehållet. Testspelaren i Örebro är skadad och missar nästa match.')+item('Nyhet om juniorlaget J20','https://hockeynews.se/nyheter/junior','En junior är skadad.')+item('Ny match','https://hockeynews.se/nyheter/annat','Örebro spelar nästa match på lördag.')+'</channel></rss>';
 let calls=[],saved=new Map();const storage={get:async k=>saved.get(k),put:async(k,v)=>saved.set(k,v)};
 const search=new TargetHockeySearch736(storage,{PLAY_PUBLISHER_RSS:'true'},async url=>{
  calls.push(url);if(url.includes('gdelt'))return Response.json({articles:[
   {title:'Örebro: spelare skadad i fotbollsmatch',url:'https://www.na.se/fotboll/1',seendate:new Date(now).toISOString().replace(/[-:]|\.\d{3}/g,''),language:'Swedish'},
   {title:'Örebro Hockey rapporterar skadad spelare',url:'https://www.na.se/ishockey/2',seendate:new Date(now).toISOString().replace(/[-:]|\.\d{3}/g,''),language:'Swedish'}]});
  return new Response(url.includes('/lag/')?rss:'<rss><channel></channel></rss>')
 },()=>now);
 const results=await Promise.all([search.search('Örebro HK','injury'),search.search('Örebro HK','injury')]);
 assert.equal(results[0].items.length,2);assert.deepEqual(results[0],results[1]);assert.equal(calls.length,4); // 1 GDELT, 1 club-specific, 1 SHL, 1 Sportbladet.
 const targeted=results[0].items.find(a=>a.source==='HockeyNews');
 assert.match(targeted.searchContext,/Testspelaren i Örebro är skadad/);assert.equal(targeted.kind,'Skadeläge');assert.equal(targeted.dateType,'published');assert.ok(targeted.teams.includes('Örebro HK'));
 assert.ok(!results[0].items.some(a=>a.url.includes('fotboll')||a.url.endsWith('junior')));
 assert.equal(saved.get('targetIndexBudget736').count,1);
 await search.search('Örebro HK','transfer');
 assert.equal(calls.length,4,'same shared feeds and index cooldown; no duplicate external requests');
});
test('7.36 target discovery fails closed, keeps successful RSS when index is unavailable and enforces daily index cap',async()=>{
 const {TargetHockeySearch736}=await import('./playNews.js');
 const now=Date.now();let called=0;const state={date:new Date(now).toISOString().slice(0,10),count:24,last:now-60000};
 const search=new TargetHockeySearch736({get:async()=>state,put:async()=>{throw Error('must not exceed quota')}},{PLAY_PUBLISHER_RSS:'true'},async url=>{called++;assert.ok(!url.includes('gdelt'));return new Response('<rss><channel></channel></rss>')},()=>now);
 const d=await search.search('Örebro HK','injury');assert.equal(d.items.length,0);assert.ok(d.checked.includes('HockeyNews · Örebro HK'));assert.ok(d.unavailable.some(x=>x.startsWith('GDELT')));assert.equal(called,3);
 await assert.rejects(search.search('not a club','injury'));assert.equal(called,3);
});
test('7.36.1 request-time publisher fetch is called as a standalone function, not with a Durable Object receiver',async()=>{
 const {TargetHockeySearch736}=await import('./playNews.js');const now=Date.now();let called=0;
 const storage={get:async()=>({date:new Date(now).toISOString().slice(0,10),count:24,last:now}),put:async()=>{}};
 async function runtimeFetch(url){assert.equal(this,undefined);called++;return new Response('<rss><channel></channel></rss>')}
 const s=new TargetHockeySearch736(storage,{PLAY_PUBLISHER_RSS:'true'},runtimeFetch,()=>now);
 const d=await s.search('Örebro HK','injury');assert.equal(called,3);assert.equal(d.checked.length,3);assert.equal(d.issues[0].reason,'cooldown');
});
test('7.36.2 daily collection builds a bounded rolling history, then finds older injuries when the current feed no longer contains them',async()=>{
 const {TargetHockeySearch736}=await import('./playNews.js');let now=Date.now(),first=true,calls=0;const stored=new Map();
 const storage={get:async k=>stored.get(k),put:async(k,v)=>stored.set(k,v)};
 const search=new TargetHockeySearch736(storage,{PLAY_PUBLISHER_RSS:'true'},async url=>{
  calls++;if(url.includes('gdelt'))return Response.json({articles:[]});
  const xml='<rss><channel>'+(first&&url.includes('/orebro-hockey/')?'<item><title>Örebro Hockey lämnar besked</title><link>https://hockeynews.se/nyheter/test-historik</link><pubDate>'+new Date(now).toUTCString()+'</pubDate><description>Testspelaren är skadad. Klubbens tränare meddelar läget före nästa match. Detta är extra metadata från källan.</description></item>':'')+'</channel></rss>';
  return new Response(xml);
 },()=>now);
 await search.collectDaily();assert.equal(calls,14);await search.collectDaily();assert.equal(calls,14);
 const archive=stored.get('targetHistory736:HockeyNews · Örebro HK');assert.equal(archive.length,1);assert.match(archive[0].excerpt,/skadad/);assert.ok(archive[0].excerpt.length<=150);assert.ok(archive[0].excerpt.split(/\s+/).length<=20);
 first=false;now+=2*86400000;
 const found=await search.search('Örebro HK','injury');assert.equal(found.items.length,1);assert.equal(found.items[0].url,archive[0].url);assert.match(found.items[0].searchContext,/skadad/);
 now+=50*86400000;assert.equal((await search.search('Örebro HK','injury')).items.length,0);
});
