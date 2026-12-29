import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import app,{safeURL,linkItems,LICENSED_ARTICLES,PACKAGE,BETA_PACKAGE,androidLinks752} from './play725.js';
import {shortcutCard713} from './shortcutCards713.js';
const req=(path,opts)=>new Request('https://candidate.example'+path,opts);
test('Play candidate uses distinct branding, new news layout and no external logo requests',async()=>{
 for(const approved of ['false','true']){let r=await app.fetch(req('/'),{PLAY_SPORT_DATA_APPROVED:approved});assert.equal(r.status,200);let h=await r.text();assert.match(h,/Rinkrapporten/);assert.match(h,/Hockeysurr/);assert.match(h,/Fristående hockeyapp/);assert.match(h,/Version 7.39.9/);assert.ok(!h.includes('https://sportality.cdn.s8y.se/team-logos/'));assert.match(r.headers.get('content-security-policy'),/frame-src https:\/\/www.youtube-nocookie.com/);assert.match(r.headers.get('content-security-policy'),/img-src 'self' data:/);new vm.Script(h.match(/<script>([\s\S]*)<\/script>/)[1]);}
});
test('Protected old endpoints reject before network access',async()=>{for(const path of ['/api/odds','/api/ai-search','/api/news?feed=shl','/api/search?q=abc','/api/club-archive','/api/lines','/api/squad'])assert.equal((await app.fetch(req(path))).status,403,path);for(const path of ['/ice19/50.webp','/shortcut/712/news.webp','/shortcut/713/unknown.webp'])assert.equal((await app.fetch(req(path))).status,404)});
test('No permission defaults to directory, no copied headlines or fulltext',async()=>{let r=await app.fetch(req('/api/magazine?team=F%C3%A4rjestad%20BK'));let d=await r.json();assert.equal(d.approved,0);assert.deepEqual(d.items,[]);assert.ok(d.links.some(x=>x.name==='Färjestad BK'));assert.equal(LICENSED_ARTICLES.length,0);});
test('Opt-in metadata feed extracts a bounded, labelled source headline and link',()=>{const d=new Date().toUTCString();const input='<rss><channel><item><title>Färjestad förlänger kontraktet med en ovanlig formulering</title><link>https://www.farjestadbk.se/article/test</link><pubDate>'+d+'</pubDate><description>Skyddad text som inte ska publiceras</description></item></channel></rss>';let items=linkItems(input,{name:'Färjestad BK',domain:'farjestadbk.se',team:'Färjestad BK'});assert.equal(items.length,1);assert.equal(items[0].title,'Färjestad förlänger kontraktet med en ovanlig formulering');assert.equal(items[0].titleOrigin,'source');assert.ok(!JSON.stringify(items).includes('Skyddad text'));assert.equal(items[0].mode,'link');assert.equal(linkItems(input,{name:'Färjestad BK',domain:'farjestadbk.se',team:'Brynäs IF'}).length,0)});
test('Reject malformed or unrelated source URLs',()=>{for(let value of ['javascript:alert(1)','http://farjestadbk.se/a','https://farjestadbk.se.evil.example/a','https://user:pass@farjestadbk.se/a','https://other.example/a'])assert.equal(safeURL(value,'farjestadbk.se'),null);assert.equal(safeURL('https://www.farjestadbk.se/a#x','farjestadbk.se'),'https://www.farjestadbk.se/a')});
test('Independent original icon and neutral club badge; no Play trust until owner configures signing',async()=>{let r=await app.fetch(req('/icon.svg'));assert.equal(r.status,200);assert.match(await r.text(),/viewBox/);r=await app.fetch(req('/team/fbk1_fbk.svg'));assert.equal(r.status,200);assert.match(await r.text(),/>FBK</);assert.equal((await app.fetch(req('/.well-known/assetlinks.json'))).status,404);const fp=Array(32).fill('AA').join(':');r=await app.fetch(req('/.well-known/assetlinks.json'),{ANDROID_RELEASE_CERT_SHA256:fp});assert.equal((await r.json())[0].target.package_name,PACKAGE)});

test('original photo endpoints remain identical, credited; selected category illustrations updated',async()=>{const r=await app.fetch(req('/'));const h=await r.text();assert.ok(h.includes("?'/shortcut/731/'+icon+'.webp':'/shortcut/713/'+icon"));assert.match(h,/b.className='photo711'/);assert.match(h,/Bildkällor/);assert.match(h,/Bildfil \(samma licens\)/);for(const key of ['hockey','news','shirt','stats','media','forum','bell','ticket','fire','globe','goal']){const result=await app.fetch(req('/shortcut/713/'+key+'.webp'));assert.equal(result.status,200);assert.equal(result.headers.get('Content-Type'),'image/webp');assert.deepEqual(new Uint8Array(await result.arrayBuffer()),new Uint8Array(await shortcutCard713(key).arrayBuffer()));}});

test('original interactive views are present with safer data adapters',async()=>{let r=await app.fetch(req('/'));assert.equal(r.status,200);let h=await r.text();for(let x of ['Matchcenter','function matchBand()','function fans(){','radio21(main,s.team)','youtube-nocookie.com/embed/','HOCKEYTELEGRAM','function squadPage()','function leagueTable(','function outsider79()','function settings()','function searchHome(','function playMissingMatches','function playRead'])assert.ok(h.includes(x),x);assert.match(r.headers.get('content-security-policy'),/media-src https:/);assert.equal((await app.fetch(req('/api/games'))).status,503);assert.equal((await app.fetch(req('/api/table'))).status,503);assert.equal((await app.fetch(req('/api/social?feed=invalid'))).status,400);assert.equal((await app.fetch(req('/api/podcasts?team=invalid'))).status,400);assert.equal((await app.fetch(req('/hero.webp'))).status,200);assert.equal((await app.fetch(req('/ice19/30.webp'))).status,200);assert.equal((await app.fetch(req('/shortcut/713/outsider.webp'))).status,200)});

test('Owner-enabled beta club logos redirect only known clubs and can be disabled',async()=>{let env={BETA_CLUB_LOGOS:'true'},r=await app.fetch(req('/team/fbk1_fbk.svg'),env);assert.equal(r.status,302);assert.equal(r.headers.get('Location'),'https://sportality.cdn.s8y.se/team-logos/fbk1_fbk.svg');assert.equal((await app.fetch(req('/team/unknown.svg'),env)).status,404);r=await app.fetch(req('/'),env);assert.match(r.headers.get('content-security-policy'),/img-src 'self' data: https:\/\/sportality.cdn.s8y.se/);assert.equal((await app.fetch(req('/team/fbk1_fbk.svg'),{BETA_CLUB_LOGOS:'false'})).status,200)});

test('player rankings normalize comparable numeric values without publishing personal bios',async()=>{const {normalizeLeaders}=await import('./play725.js');let r=normalizeLeaders([{team:'Färjestad BK',pos:'F',name:'Testspelare',gp:'10',goals:'5',assists:'7',points:'12',born:'1900',fo:'51,5%'},{team:'Färjestad BK',pos:'GK',name:'Testmålvakt',gp:'4',sv:'92,3%',gaa:'2,15',so:'1'},{team:'Färjestad BK',pos:'F',gp:'0'}]);assert.equal(r.length,2);assert.equal(r[0].ppg,1.2);assert.equal(r[0].fo,51.5);assert.equal(r[1].sv,92.3);assert.ok(!('born' in r[0]));assert.equal((await app.fetch(req('/api/player-leaders'))).status,503);let d=await (await app.fetch(req('/api/player-leaders'),{PLAY_EDITORIAL_SNAPSHOT:'true'})).json();assert.ok(d.partial);assert.equal(d.rows.length,11);});
test('editorial schedule is clearly dated and never treats unplayed games as results',async()=>{let {editorialGames}=await import('./playEditorial.js');let d=editorialGames(Date.parse('2026-12-23T12:00:00Z'));assert.equal(d.games.length,13);assert.ok(d.editorial);assert.equal(d.games.filter(x=>x.hs===null).length,6);assert.equal(editorialGames(Date.parse('2027-01-01')),null);});
test('beta source toggle is separate from rights approval, player shortcut and bottom tab both open player statistics',async()=>{let d=await (await app.fetch(req('/api/health'),{BETA_SWEHOCKEY:'true'})).json();assert.equal(d.swehockeyBeta,true);assert.equal(d.sportData,true);let h=await (await app.fetch(req('/'))).text();assert.match(h,/\['playerstats','Spelarstatistik',\(\)=>nav22\('Spelarstatistik'\)\]/);assert.match(h,/Spelarstatistik:playerStats727/);});

test('magazine strictly serves requested team while Hela SHL is explicit',async()=>{
 const now=new Date().toISOString();const items=[{title:'FBK-nyhet',summary:'Test',date:now,source:'Testkälla',url:'https://example.test/fbk',teams:['Färjestad BK'],mode:'editorial'},{title:'LHF-nyhet',summary:'Test',date:now,source:'Testkälla',url:'https://example.test/lhf',teams:['Luleå HF'],mode:'editorial'},{title:'Allmän',summary:'Test',date:now,source:'Testkälla',url:'https://example.test/all',teams:[],mode:'editorial'}];const env={PLAY_NEWS:{idFromName:()=>1,get:()=>({fetch:async()=>Response.json({items,updatedAt:now})})}};
 for(const [team,title] of [['Färjestad BK','FBK-nyhet'],['Luleå HF','LHF-nyhet']]){let data=await (await app.fetch(req('/api/magazine?'+new URLSearchParams({team})),env)).json();assert.deepEqual(data.items.map(x=>x.title),[title]);assert.equal(data.selectedTeam,team);assert.equal(data.scope,'team')}
 let data=await (await app.fetch(req('/api/magazine?scope=all&team=Lule%C3%A5+HF'),env)).json();assert.equal(data.items.length,3);assert.equal(data.scope,'all');assert.equal(data.selectedTeam,null);assert.equal((await app.fetch(req('/api/magazine?team=invalid'),env)).status,400);
});
test('new Android/web branding leaves package ID alone',async()=>{let d=await (await app.fetch(req('/manifest.webmanifest'))).json();assert.equal(d.name,'Hockeysurr');assert.equal(d.short_name,'Hockeysurr');assert.equal(PACKAGE,'se.hockeyinsider.app')});

test('New category-specific photo assets are distinct, valid WebP; original assets are retained',async()=>{
 let hashes=new Set();for(const key of ['news','stats','playerstats','media','forum','ticket','fire','globe']){const r=await app.fetch(req('/shortcut/731/'+key+'.webp'));assert.equal(r.status,200);assert.equal(r.headers.get('Content-Type'),'image/webp');const b=Buffer.from(await r.arrayBuffer());assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');hashes.add(b.toString('base64'))}assert.equal(hashes.size,8);assert.equal((await app.fetch(req('/shortcut/731/invalid.webp'))).status,404);
});
test('Utblick is only on news and selects international stories independently of club',async()=>{
 const date=new Date().toISOString(),data={items:[{url:'https://www.nhl.com/sv/news/a',title:'Svensk NHL-spelare gör comeback',source:'NHL',date,summary:'Spelaren återvänder.',mode:'editorial',international:true,teams:[]},{url:'https://www.roglebk.se/a',title:'Rögle inför match',source:'Rögle BK',date,summary:'Laget spelar igen.',mode:'editorial',international:false,teams:['Rögle BK']},{url:'https://www.luleahockey.se/a',title:'Luleå inför match',source:'Luleå HF',date,summary:'Laget spelar igen.',mode:'editorial',international:false,teams:['Luleå HF']}]};
 const env={PLAY_NEWS:{idFromName:()=>1,get:()=>({fetch:async()=>Response.json(data)})}};
 for(const team of ['Rögle BK','Luleå HF']){const q=encodeURIComponent(team),intl=await(await app.fetch(req('/api/magazine?scope=international&team='+q),env)).json();assert.equal(intl.items.length,1);assert.equal(intl.items[0].source,'NHL');const local=await(await app.fetch(req('/api/magazine?scope=team&team='+q),env)).json();assert.equal(local.items.length,1);assert.equal(local.items[0].source,team)}
 const h=await(await app.fetch(req('/'),env)).text();assert.ok(h.includes("api('magazine?scope=international&days=7')"));assert.equal(h.split('playWire(main);').length-1,1);assert.ok(!h.includes('playWire(host)'));assert.ok(!h.includes('playWire(main,activeScope)'));
});
test('7.33: source previews on regular articles and original reader; eight tabs, original quick cards, and accessible motion',async()=>{
 const h=await (await app.fetch(req('/'))).text();
 assert.ok(h.includes("a.mode==='link'?a.shortPreview:"));assert.ok(h.includes("E('small','Kort källutdrag',c);text(c,a.shortPreview)"));
 assert.ok(h.includes("['Hem','Nyheter','Laget','Spelarstatistik','Statistik','Media','Forum','Bevakningar']"));
 assert.ok(h.includes("b.ariaLabel=t"));assert.match(h,/navTap733/);assert.match(h,/prefers-reduced-motion:reduce/);assert.match(h,/tapShortcut715/);
 assert.ok(h.includes("for(const related of a.related||[])"));
 assert.ok(h.includes("forumHistory733.restore(saved)"));assert.ok(h.includes("history.pushState({forum733:after}"));assert.ok(h.includes("restoreScroll733=Math.max"));
});

test('7.35: chat keeps bounded follow-up context, reads linked RSS teasers, and uses the functioning Mistral model',async()=>{
 const now=new Date().toISOString();
 const stories=[{title:'Isac Hedqvist klar till 2031!',summary:'',shortPreview:'Hedqvist hade tidigare ett avtal med Luleå till 2028.',date:now,source:'Luleå HF',url:'https://www.luleahockey.se/article/test/view',teams:['Luleå HF'],mode:'link',kind:'Kontraktsbesked',titleOrigin:'source'},{title:'Annat kontraktsbesked',summary:'En helt annan klubb förlänger ett avtal.',date:now,source:'Rögle BK',url:'https://www.roglebk.se/article/test/view',teams:['Rögle BK'],mode:'editorial',kind:'Kontraktsbesked'}];
 const env={PLAY_NEWS:{idFromName:()=>1,get:()=>({fetch:async()=>Response.json({items:stories,updatedAt:now})})},FORUM:{idFromName:()=>2,get:()=>({fetch:async()=>Response.json({ok:true,id:'test'})})}};
 let call;
 env.AI={run:async(model,opts)=>{call={model,data:JSON.parse(opts.messages[1].content),system:opts.messages[0].content};return {response:'Det nya avtalet gäller till 2031. [1]'}}};
 const request=new Request('https://candidate.example/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:'Färjestad BK',q:'Och hur länge gäller det?',history:[{q:'Vad hände med Isac Hedqvist i Luleå?',answer:'Vi talar om hans kontrakt.'}]})});
 const d=await (await app.fetch(request,env)).json();assert.equal(d.mode,'chat');assert.match(d.answer,/2031/);
 assert.equal(call.model,'@cf/mistralai/mistral-small-3.1-24b-instruct');assert.equal(call.data.tidigare[0].q,'Vad hände med Isac Hedqvist i Luleå?');assert.deepEqual(call.data.berordaLag,['Luleå HF']);assert.match(call.data.underlag[0].fakta,/2028/);assert.equal(call.data.underlag.length,1);assert.equal(d.sources[0].url,stories[0].url);
});
test('7.35: general hockey question can be answered without any indexed news; no invented citations; other tabs untouched',async()=>{
 let prompt;
 const env={FORUM:{idFromName:()=>2,get:()=>({fetch:async()=>Response.json({ok:true,id:'test'})})},AI:{run:async(_,opts)=>{prompt=opts;return {response:'Icing innebär förenklat att pucken skickas förbi motståndarnas förlängda mållinje från egen planhalva. Spelet stoppas om villkoren är uppfyllda.'}}}};
 const r=await app.fetch(new Request('https://candidate.example/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:'Färjestad BK',q:'Vad är icing?'})}),env);const d=await r.json();assert.equal(d.mode,'chat');assert.equal(d.sources.length,0);assert.match(d.answer,/Icing/);assert.deepEqual(JSON.parse(prompt.messages[1].content).underlag,[]);
 const h=await (await app.fetch(req('/'))).text();assert.match(h,/Fråga om laget eller hockey/);assert.match(h,/slice\(-4\)/);assert.ok(h.includes("reply.style.whiteSpace='pre-wrap'"));assert.match(h,/navTap733/);
});
test('7.35: chat keeps team news specific, supports explicit other club, and handles broad league stats',async()=>{
 const {chatIntent735,rankChatNews735,chatSources735,directChat735}=await import('./playChat735.js');
 const teams={'Färjestad BK':['FBK'],'Luleå HF':['LHF'],'Rögle BK':['RBK']};
 const date=new Date().toISOString(),stories=[{title:'Färjestad har skadade forwards',url:'https://www.farjestadbk.se/a',source:'Färjestad BK',summary:'Två forwards saknas.',kind:'Skadeläge',teams:['Färjestad BK'],date},{title:'Rögles skadade forwards',url:'https://www.roglebk.se/a',source:'Rögle BK',summary:'Två forwards saknas.',kind:'Skadeläge',teams:['Rögle BK'],date}];
 const normal=chatIntent735('Vilka spelare är skadade? ',[],'Färjestad BK',teams);assert.deepEqual(rankChatNews735(stories,normal).map(x=>x.source),['Färjestad BK']);
 const other=chatIntent735('Vilka spelare är skadade i Rögle?',[],'Färjestad BK',teams);assert.deepEqual(rankChatNews735(stories,other).map(x=>x.source),['Rögle BK']);
 const league=chatIntent735('Vem leder poängligan?',[],'Luleå HF',teams);assert.deepEqual(league.preferred,[]);assert.ok(league.players);
 const next=chatIntent735('När är Luleås nästa match?',[],'Färjestad BK',teams);const data=chatSources735(next,[],{source:'Testkälla',sourceUrl:'https://www.shl.se/game-schedule',updatedAt:date,games:[{date:new Date(Date.now()+86400000).toISOString(),home:{name:'Luleå HF'},away:{name:'Rögle BK'},hs:null,as:null}]},null,null);
 assert.match(directChat735(next,data).answer,/Luleå HF spelar nästa/);
});
test('7.35: AI quota denial is transparent and invalid model source references never get rendered as real answers',async()=>{
 const date=new Date().toISOString(),news={title:'Färjestad förlänger ett avtal',url:'https://www.farjestadbk.se/a',source:'Färjestad BK',summary:'En kontraktsförlängning har meddelats.',kind:'Kontraktsbesked',teams:['Färjestad BK'],date};
 const env={PLAY_NEWS:{idFromName:()=>1,get:()=>({fetch:async()=>Response.json({items:[news]})})},FORUM:{idFromName:()=>2,get:()=>({fetch:async()=>Response.json({error:'gräns'},{status:429})})},AI:{run:async()=>{throw Error('must not call')}}};
 const ask=()=>new Request('https://candidate.example/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:'Färjestad BK',q:'Kontraktsbesked?'})});
 let d=await(await app.fetch(ask(),env)).json();assert.equal(d.fallback,true);assert.match(d.answer,/skyddsgräns/);
 env.FORUM={idFromName:()=>2,get:()=>({fetch:async()=>Response.json({ok:true})})};env.AI={run:async()=>({response:'Denna uppgift kommer enligt källa [99].'})};
 d=await(await app.fetch(ask(),env)).json();assert.equal(d.fallback,true);assert.ok(!d.answer.includes('[99]'));
});

test('7.36 injury prompt uses targeted full public RSS context but never exposes raw context to the client or magazine',async()=>{
 const now=new Date().toISOString();
 const discovery={version:736,team:'Örebro HK',topic:'injury',checked:['HockeyNews · Örebro HK'],unavailable:['GDELT'],checkedAt:now,items:[{title:'Inför matchen',url:'https://hockeynews.se/nyheter/truppbesked',source:'HockeyNews',date:now,dateType:'published',kind:'Skadeläge',teams:['Örebro HK'],targeted:true,searchContext:'Efter uppvärmningen kom beskedet: Testspelaren i Örebro är skadad och missar nästa match.',searchScope:'lagflöde · kan även gälla motståndare'}]};
 let targetCalls=0,modelInput;
 const digest={items:[{title:'Skadad i fotbollsmatch i Örebro',url:'https://www.na.se/fotboll/a',source:'Nerikes Allehanda',teams:['Örebro HK'],date:now,kind:'Skadeläge',summary:'Spelaren missar fotbollsmatchen.'}],updatedAt:now};
 const env={PLAY_NEWS:{idFromName:n=>n,get:id=>({fetch:async(url,init)=>{if(id==='chat-discovery736'){targetCalls++;assert.match(url,/chat-search$/);assert.deepEqual(JSON.parse(init.body),{team:'Örebro HK',topic:'injury'});return Response.json(discovery)}return Response.json(digest)}})},FORUM:{idFromName:()=>2,get:()=>({fetch:async()=>Response.json({ok:true,id:'test'})})},AI:{run:async(_,opts)=>{modelInput=JSON.parse(opts.messages[1].content);return {response:'Enligt förhandsinformationen kommer Testspelaren att saknas i nästa match på grund av en skada. [1]'}}}};
 const request=new Request('https://candidate.example/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:'Örebro HK',q:'Vilka skador har rapporterats?'})});
 const d=await(await app.fetch(request,env)).json();assert.equal(d.mode,'chat');assert.equal(targetCalls,1);assert.ok(!modelInput.underlag.some(x=>x.kalla.includes('fotbollsmatch')));assert.match(modelInput.underlag[0].fakta,/Testspelaren i Örebro är skadad/);assert.equal(d.sources[0].url,discovery.items[0].url);assert.ok(!JSON.stringify(d).includes('Efter uppvärmningen kom beskedet'));assert.equal(modelInput.sokstatus[0].antal,1);
 const magazine=await(await app.fetch(req('/api/magazine?team=%C3%96rebro%20HK'),env)).json();assert.equal(targetCalls,1);assert.ok(!JSON.stringify(magazine).includes('truppbesked'));
});
test('7.36 no verified injury reports does not mean the club is injury-free',async()=>{
 const env={PLAY_NEWS:{idFromName:n=>n,get:id=>({fetch:async()=>Response.json(id==='chat-discovery736'?{version:736,team:'HV 71',topic:'injury',items:[],checked:['HockeyNews · HV 71'],unavailable:['GDELT']}:{items:[]})})},AI:{run:async()=>{throw Error('must not invent facts')}}};
 const ask=new Request('https://candidate.example/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:'HV 71',q:'Vilka spelare är skadade?'})});
 const d=await(await app.fetch(ask,env)).json();assert.match(d.answer,/inte att laget är skadefritt/);assert.match(d.answer,/den riktade källa som svarade/);assert.match(d.sources[0].url,/hv71\.se/);
});
test('7.36.2 explicitly other-team injury headlines are excluded, historical Örebro facts include later lineup and age out normally',async()=>{
 const {chatIntent735,rankChatNews735,verifiedChatFacts736,chatSources735}=await import('./playChat735.js');
 const teams={'Örebro HK':['ÖHK'],'Färjestad BK':['FBK']};const now=Date.parse('2026-12-23T12:00:00Z');
 const question=chatIntent735('Vilka skador har rapporterats?',[],'Örebro HK',teams);
 const rival={title:'Duon med i FBK – men rutinerade målvakten saknas',date:new Date(now).toISOString(),url:'https://hockeynews.se/nyheter/rival',source:'HockeyNews',kind:'Skadeläge',teams:['Färjestad BK','Örebro HK'],targeted:true,searchContext:'Färjestad saknar spelaren inför matchen mot Örebro.'};
 const hits=rankChatNews735([rival,...verifiedChatFacts736],question,now);assert.equal(hits.length,3);assert.ok(!hits.some(a=>a.url===rival.url));
 const context=chatSources735(question,hits,null,null,null,now);assert.ok(context.list.some(x=>x.evidence.includes('19 december')&&x.evidence.includes('Filip Berglund')&&x.evidence.includes('William Wikman')));
 assert.equal(rankChatNews735(verifiedChatFacts736,question,now+60*86400000).length,0);
});

test('7.37 bounded media recovery never marks a failed feed connected, retains last success for a limited time',async()=>{
 const {mediaSnapshot737}=await import('./playReliability737.js');
 const t=Date.parse('2026-12-26T01:00:00Z'),team='Test social 737',item={source:'Instagram',url:'https://www.instagram.com/p/abc/',date:new Date(t).toISOString()};
 let calls=0;
 const connected=async()=>{calls++;return {items:[item],connected:true,sources:[{label:'Instagram',configured:true,count:1},{label:'Facebook',configured:false,count:0}]}};
 const failed=async()=>{calls++;return {items:[],connected:false,sources:[{label:'Instagram',configured:null,count:0},{label:'Facebook',configured:false,count:0}]}};
 let d=await mediaSnapshot737('social',team,connected,t,null);assert.equal(d.items.length,1);assert.equal(d.sources[0].stale,false);
 await mediaSnapshot737('social',team,failed,t+60000,null);assert.equal(calls,1);
 d=await mediaSnapshot737('social',team,failed,t+16*60000,null);assert.equal(d.connected,false);assert.equal(d.sources[0].configured,null);assert.equal(d.sources[0].stale,true);assert.equal(d.sources[1].configured,false);assert.equal(d.items.length,1);assert.equal(d.sources[0].updatedAt,new Date(t).toISOString());
 d=await mediaSnapshot737('social',team,failed,t+25*3600000,null);assert.equal(d.items.length,0);assert.equal(d.sources[0].stale,false);
});
test('7.37 podcast success is cached, failure preserves its true timestamp and later recovers',async()=>{
 const {mediaSnapshot737}=await import('./playReliability737.js');
 let count=0,t=Date.parse('2026-12-26T01:00:00Z'),team='Test podcast 737';
 const good=async()=>{count++;return {items:[{url:'https://example.test/episode',ts:t}],partial:false}};
 const bad=async()=>{count++;throw Error('offline')};
 let d=await mediaSnapshot737('podcasts',team,good,t,null);assert.equal(d.updatedAt,new Date(t).toISOString());
 await mediaSnapshot737('podcasts',team,bad,t+60000,null);assert.equal(count,1);
 d=await mediaSnapshot737('podcasts',team,bad,t+16*60000,null);assert.equal(d.items.length,1);assert.equal(d.stale,true);assert.equal(d.partial,true);assert.equal(d.updatedAt,new Date(t).toISOString());
 await mediaSnapshot737('podcasts',team,bad,t+17*60000,null);assert.equal(count,2);
 d=await mediaSnapshot737('podcasts',team,good,t+20*60000,null);assert.equal(d.partial,false);assert.equal(d.stale,undefined);assert.equal(d.updatedAt,new Date(t+20*60000).toISOString());
});
test('7.37 compact chooser and password reveal are Play-only, remain masked by default and reset before submission',async()=>{
 let h=await (await app.fetch(req('/'),{PLAY_TELEGRAM_ENABLED:'true'})).text();
 assert.ok(h.includes("select.dispatchEvent(new Event('change',{bubbles:true}))"));
 assert.ok(h.includes("initTeam737();"));assert.ok(h.includes("password.type='password'"));assert.ok(h.includes("toggle.type='button'"));assert.ok(h.includes("password.value='';hidePassword737()"));assert.ok(h.includes("Uppdatera poddar"));
 new vm.Script(h.match(/<script>([\s\S]*)<\/script>/)[1]);
});
test('7.37.1 intro resumes before the one-tap initial team picker; skip and timeout finish only once',async()=>{
 const h=await (await app.fetch(req('/'))).text();
 const start=h.indexOf('function initTeam737(){'),end=h.indexOf('let scheduled=null',start);
 assert.ok(start>=0&&end>start);
 for(const [selected,reduced,expected] of [[false,false,['intro','highlight','picker']],[true,false,['intro','highlight']],[false,true,['picker']],[true,true,[]]]){
  const events=[];let skip,timeout;
  const select={parentElement:{},addEventListener(){}};
  const context={s:{team:'Färjestad BK'},$:()=>select,localStorage:{getItem:()=>selected?'1':null},matchMedia:()=>({matches:reduced}),
   E:(tag,text,parent)=>{if(tag==='div'&&parent===context.document.body)events.push('intro');return {setAttribute(){},style:{},isConnected:true,remove(){this.isConnected=false}}},
   document:{body:{}},pushIntroDone751:false,refreshPushGuide751:()=>{},CLUBS:{'Färjestad BK':['FBK','','fbk']},years:()=>51,
   btn:(_,label,action)=>{if(label==='Hoppa över')skip=action},setTimeout:action=>{timeout=action},highlight9:()=>events.push('highlight'),teamChooser737:first=>{assert.equal(first,true);events.push('picker')}};
  vm.runInNewContext(h.slice(start,end)+';initTeam737()',context);
  assert.equal(select.hidden,true);
  if(!reduced){assert.deepEqual(events,['intro']);skip();timeout()}
  assert.deepEqual(events,expected);
 }
});
test('7.37.1 beta: both verified pilot accounts work with the real forum storage implementation, public registration stays closed',async()=>{
 const {HockeyForum}=await import('./play725.js'),{DatabaseSync}=await import('node:sqlite');
 const project='insider-test',emails=['one@example.test','two@example.test'],rooms=new Map(),tokens=new Map(),previous=globalThis.fetch;
 let serial=0;
 const env={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PILOT_EMAIL:emails[0],FIREBASE_PILOT_EMAIL_SECOND:emails[1],FORUM:{idFromName:t=>t,get:t=>{
  if(!rooms.has(t)){const db=new DatabaseSync(':memory:'),room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}});rooms.set(t,{db,fetch:(u,o)=>room.fetch(new Request(u,o))})}
  return rooms.get(t)
 }}};
 globalThis.fetch=async (url,options)=>{
  const path=String(url).split('?')[0],body=JSON.parse(options.body);
  if(path.endsWith(':signInWithPassword')){
   assert.ok(emails.includes(body.email));const localId='uid-'+emails.indexOf(body.email);
   const idToken=['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:localId,exp:Math.floor(Date.now()/1000)+3600,serial:++serial})).toString('base64url'),'test'].join('.');
   tokens.set(idToken,{localId,email:body.email,emailVerified:true});return Response.json({idToken,refreshToken:'fake-refresh-'+serial});
  }
  if(path.endsWith(':lookup'))return Response.json({users:[tokens.get(body.idToken)]});
  throw Error('Unexpected mocked provider call');
 };
 const post=(path,body,cookie='')=>app.fetch(req(path,{method:'POST',headers:{origin:'https://candidate.example','content-type':'application/json',cookie,'CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify(body)}),env);
 const cookie=r=>r.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ');
 const login=email=>post('/api/account',{action:'login',email,password:'fake-password-123'});
 try{
  let status=await(await app.fetch(req('/api/health'),env)).json();assert.equal(status.accountMode,'pilot');assert.equal(status.forumConfigured,true);
  assert.deepEqual(await(await post('/api/account',{action:'session'})).json(),{available:true,signedIn:false,pilot:true});
  assert.equal((await post('/api/account',{action:'signup',email:'outsider@example.test',password:'fake-password-123'})).status,403);assert.equal(serial,0);
  const a=await login(emails[0]),b=await login(emails[1]),a2=await login(emails[0]);assert.equal(a.status,200);assert.equal(b.status,200);assert.equal(a2.status,200);
  assert.notEqual(cookie(a),cookie(a2));assert.equal((await a.json()).moderator,undefined);assert.equal((await b.json()).moderator,undefined);
  const save=await post('/api/account',{action:'forumProfile',expectedEmail:emails[0],nick:'Testprofil',rulesVersion:'2026-12-22b'},cookie(a));assert.equal(save.status,200);
  assert.equal((await(await post('/api/account',{action:'forumProfile',expectedEmail:emails[0]},cookie(a2))).json()).nick,'Testprofil');
  assert.equal((await(await post('/api/account',{action:'forumProfile',expectedEmail:emails[1]},cookie(b))).json()).nick,'');
  assert.equal((await post('/api/forum?team=F%C3%A4rjestad%20BK',{action:'post',nick:'ignored',body:'Testinlägg',rulesVersion:'2026-12-22b'},cookie(a))).status,200);
  const forum=c=>app.fetch(req('/api/forum?team=F%C3%A4rjestad%20BK',{headers:{cookie:c}}),env);
  assert.equal((await(await forum(cookie(a2))).json()).posts[0].mine,1);
  assert.equal((await(await forum(cookie(b))).json()).posts[0].mine,0);
  assert.ok((await post('/api/account',{action:'logout'},cookie(a))).headers.getSetCookie().every(x=>x.includes('Max-Age=0')));
 }finally{globalThis.fetch=previous;for(const {db} of rooms.values())db.close()}
});

// Separate beta signing association: no change to release signing, no .dev trust.
test('closed Android beta certificate requires exact fingerprint, pilot accounts, expiration and different key',async()=>{
 const now=Date.now(),release=Array(32).fill('AA').join(':'),beta=Array(32).fill('BB').join(':'),pilot={FORUM:{},FIREBASE_API_KEY:'fake-public-api-key-123456',FIREBASE_PROJECT_ID:'hockey-test',FIREBASE_PILOT_EMAIL:'test@example.com'},expiry=new Date(now+14*86400000).toISOString(),cfg={...pilot,ANDROID_BETA_CERT_SHA256:beta,ANDROID_BETA_CERT_UNTIL:expiry};
 const links=androidLinks752(cfg,now);assert.equal(links.length,1);assert.equal(links[0].target.package_name,BETA_PACKAGE);assert.deepEqual(links[0].target.sha256_cert_fingerprints,[beta]);assert.equal(BETA_PACKAGE,'se.hockeyinsider.app.beta');
 const both=androidLinks752({...cfg,ANDROID_RELEASE_CERT_SHA256:release},now);assert.deepEqual(both.map(x=>x.target.package_name),[PACKAGE,BETA_PACKAGE]);assert.equal(both[0].target.sha256_cert_fingerprints[0],release);
 for(const c of [{...cfg,FIREBASE_PUBLIC_ACCOUNTS:'1'},{...cfg,FORUM:undefined},{...cfg,ANDROID_BETA_CERT_SHA256:'*'},{...cfg,ANDROID_BETA_CERT_UNTIL:''},{...cfg,ANDROID_BETA_CERT_UNTIL:new Date(now-1).toISOString()},{...cfg,ANDROID_BETA_CERT_UNTIL:new Date(now+32*86400000).toISOString()}])assert.deepEqual(androidLinks752(c,now),[]);
 assert.deepEqual(androidLinks752({...cfg,ANDROID_RELEASE_CERT_SHA256:beta},now).map(x=>x.target.package_name),[PACKAGE]);
 const r=await app.fetch(req('/.well-known/assetlinks.json'),cfg);assert.equal(r.status,200);assert.deepEqual(await r.json(),links);assert.equal(r.headers.get('cache-control'),'no-store');
});
