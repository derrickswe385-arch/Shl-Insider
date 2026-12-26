import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import worker,{readStanding,readSchedule} from './worker.js';
const req=p=>new Request('https://example.test'+p);
const accepted717=p=>p&&['post','register25'].includes(p.action)?{rulesVersion:'2026-12-22b',...p}:p;
const teams=['Färjestad BK','Frölunda HC','Skellefteå AIK','Örebro HK','IF Malmö Redhawks','Rögle BK','Växjö Lakers HC','Brynäs IF','Timrå IK','Luleå HF','Djurgårdens IF','IF Björklöven','Linköping HC','HV 71'];
const row=c=>'<tr>'+c.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
const standing='<title>SHL | stats.swehockey.se</title>'+teams.map((x,i)=>row([i+1,x,10,5,0,5,'20:20 (0)',0,15,0,0,0,0])).join('');
const schedule='<title>SHL | stats.swehockey.se</title>'+Array.from({length:14},(_,i)=>row([...(i===0?['2026-12-20']:[]),'15:15','15:15',teams[i]+' - '+teams[(i+1)%14],'3 - 0'])).join('');
test('14 lag och korrekt måldata',()=>{let a=readStanding(standing);assert.equal(a.length,14);assert.equal(a[0].gf,20);assert.equal(a[0].p,15)});
test('Matcher med datum som ärvs från föregående rad',()=>{let a=readSchedule(schedule);assert.equal(a.length,14);assert.equal(a[1].as,0);assert.equal(a[1].date,'2026-12-20T14:15:00.000Z')});
test('Felaktig HTML får inte bli statistik',()=>{assert.throws(()=>readStanding('<html>'));assert.throws(()=>readSchedule('<html>'))});
test('Startsidans JS och API utan oddsnyckel',async()=>{let r=await worker.fetch(req('/'));assert.equal(r.status,200);let h=await r.text();new Script(h.match(/<script>([\s\S]*?)<\/script>/)[1]);assert.ok(h.includes("Version 7.20"));assert.equal((await (await worker.fetch(req('/api/odds'))).json()).configured,false)});
test('Serverns routes med kontrollerade svar',async()=>{let old=globalThis.fetch;globalThis.fetch=async u=>{let s=String(u);if(s.includes('/Standings/'))return new Response(standing);if(s.includes('/Schedule/'))return new Response(schedule);if(s.includes('/api/articles/rss'))return new Response('<rss><channel><item><title>Test</title></item></channel></rss>');return new Response('Blocked',{status:403})};try{let t=await worker.fetch(req('/api/table?season=2027'));assert.equal(t.status,200);assert.equal((await t.json()).rows.length,14);let g=await worker.fetch(req('/api/games?season=2027'));assert.equal((await g.json()).games.length,14);let n=await worker.fetch(req('/api/news?q=Test'));assert.match(await n.text(),/<title>Test<\/title>/)}finally{globalThis.fetch=old}});
test('Oddsnyckel avvisad och lyckad anslutning utan läckage',async()=>{let old=globalThis.fetch;try{globalThis.fetch=async()=>new Response('private-secret',{status:401});let d=await (await worker.fetch(req('/api/odds'),{ODDS_API_KEY:'private-secret'})).json();assert.equal(d.configured,true);assert.match(d.error,/avvisade/);assert.doesNotMatch(JSON.stringify(d),/private-secret/);globalThis.fetch=async()=>Response.json([]);d=await (await worker.fetch(req('/api/odds'),{ODDS_API_KEY:'private-secret'})).json();assert.equal(d.configured,true);assert.deepEqual(d.games,[])}finally{globalThis.fetch=old}});
test('Välkomstbild och version',async()=>{let r=await worker.fetch(req('/hero.webp'));assert.equal(r.headers.get('content-type'),'image/webp');let v=Buffer.from(await r.arrayBuffer());assert.equal(v.subarray(8,12).toString(),'WEBP');let h=await (await worker.fetch(req('/api/health'))).json();assert.equal(h.version,'7.20');assert.equal(h.oddsConfigured,false)});
test('Tillåtna klubbflöden, sociala flöden och felaktigt flöde',async()=>{let old=globalThis.fetch,urls=[];globalThis.fetch=async (u,o)=>{urls.push([String(u),o.cf.cacheTtl]);return new Response(String(u).includes('youtube')?'<feed><entry><title>Klipp</title></entry></feed>':'<rss version="2.0"><channel><item><title>Nyhet</title></item></channel></rss>')};try{let c=await worker.fetch(req('/api/news?feed=club&team='+encodeURIComponent('Färjestad BK')+'&fresh=1'));assert.equal(c.status,200);assert.deepEqual(urls[0],['https://www.farjestadbk.se/api/articles/rss',0]);assert.equal((await worker.fetch(req('/api/news?feed=club&team=bad'))).status,400);assert.equal((await worker.fetch(req('/api/social?feed=shl'))).status,200);globalThis.fetch=async()=>new Response('<html>error</html>');assert.equal((await worker.fetch(req('/api/news?feed=shl'))).status,502)}finally{globalThis.fetch=old}});
test('Oddsnyckel läses även från tidigare vanliga variabelnamn',async()=>{let r=await worker.fetch(req('/api/health'),{THE_ODDS_API_KEY:'secret'});let d=await r.json();assert.equal(d.oddsConfigured,true);assert.equal(d.oddsBinding,'THE_ODDS_API_KEY');assert.doesNotMatch(JSON.stringify(d),/secret/)});
test('Sökning och bevakning matchar text och lag, inte irrelevanta nyheter',async()=>{let h=await (await worker.fetch(req('/'))).text();let js=h.match(/<script>([\s\S]*?)<\/script>/)[1];let code=js.slice(js.indexOf('const CLUBS='),js.indexOf(';const defaultTeams='))+';'+js.slice(js.indexOf('function words('),js.indexOf('async function collectNews('));let f=new Script(code+';({matchesQuery,matchesTeam,selectNews})').runInNewContext();let date=new Date().toISOString(),a={title:'Färjestad värvar en ny forward',description:'Spelaren ansluter',date,url:'https://a.test'},b={title:'Malmö förlorade matchen',description:'',date,url:'https://b.test'},c={title:'Tränarna om lördagen',description:'',club:'Färjestad BK',date,url:'https://c.test'};assert.equal(f.matchesQuery(a,'nya spelare'),true);assert.equal(f.matchesQuery(b,'nya spelare'),false);assert.equal(f.matchesQuery(a,'Linus Johansson'),false);assert.equal(f.matchesTeam(c,'Färjestad BK'),true);assert.equal(f.selectNews([a,b,c],'Färjestad BK','nya spelare',7).length,1);assert.equal(f.selectNews([a,b,c],'Färjestad BK','Linus Johansson',7).length,0)});
test('YouTube får origin utan att skicka hela sidans adress',async()=>{let r=await worker.fetch(req('/'));assert.equal(r.headers.get('Referrer-Policy'),'strict-origin-when-cross-origin');assert.match(await r.text(),/frame\.referrerPolicy='strict-origin-when-cross-origin'/)});
test('Arkivsökning med verkliga svenska datum; inga godtyckliga URL:er',async()=>{let html='<title>Sökresultat</title><a href="/nyheter/test"><span>HockeyNews.se 27 november 2026</span><h2>Färjestad värvar</h2><p class="order-4">En back är klar.</p></a>';let old=globalThis.fetch;let paths=[];globalThis.fetch=async u=>{paths.push(String(u));return new Response(html)};try{let r=await worker.fetch(req('/api/search?source=hockeynews&q=F%C3%A4rjestad&days=30'));assert.equal(r.status,200);let d=await r.json();assert.equal(d.items[0].date,'2026-11-27T12:00:00.000Z');assert.equal(d.items[0].url,'https://hockeynews.se/nyheter/test');assert.equal(paths.length,2);assert.equal((await worker.fetch(req('/api/search?source=other&q=x'))).status,400)}finally{globalThis.fetch=old}});
test('Nya förvärv: skilj Färjestaden, matchreferat, perioder och klubbläge',async()=>{let h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];let code=js.slice(js.indexOf('const CLUBS='),js.indexOf(';const defaultTeams='))+';'+js.slice(js.indexOf('function words('),js.indexOf('function parseArchiveRSS('));let f=new Script(code+';({selectNews,transferIntent,matchesTeam})').runInNewContext();let a={title:'Välkommen till oss, Test Spelare!',club:'Färjestad BK',date:new Date(Date.now()-15*86400000).toISOString(),description:'',url:'https://test.club'},b={title:'Färjestaden värvar från rivalen',date:new Date().toISOString(),description:'Kalmar FF fotboll',url:'https://test.football'},c={title:'Färjestads nyförvärv avgjorde matchen',date:new Date().toISOString(),description:'Seger med 2–1',url:'https://test.match'},d={title:'Uppgifter: Stjärnback klar för Färjestad BK',date:new Date(Date.now()-3*86400000).toISOString(),description:'',url:'https://test.rumour'};assert.equal(f.transferIntent('nya förvärv'),true);assert.equal(f.matchesTeam(b,'Färjestad BK'),false);let short=f.selectNews([a,b,c,d],'Färjestad BK','nya förvärv',7),long=f.selectNews([a,b,c,d],'Färjestad BK','nya förvärv',30);assert.equal(short.length,1);assert.equal(short[0].transferLabel,'Uppgift / rykte');assert.equal(long.length,2);assert.equal(long[1].transferLabel,'Klubbens besked')});
test('Direkt oddsnyckel går endast till leverantören, inte till appservern',async()=>{let h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];let code=js.slice(js.indexOf('async function providerOdds('),js.indexOf('let oddsRegion='));let calls=[];let f=new Script(code+';requestPersonalOdds').runInNewContext({fetch:async(url,opt)=>{calls.push([String(url),opt]);return Response.json([{home_team:'Färjestad BK',bookmakers:[{markets:[{key:'h2h',outcomes:[{name:'Färjestad BK',price:2.1}]}]}]}])},URLSearchParams,AbortSignal,Date});let d=await f('dummy-secret');assert.equal(d.configured,true);assert.equal(d.games.length,1);assert.equal(new URL(calls[0][0]).hostname,'api.the-odds-api.com');assert.equal(calls[0][1].cache,'no-store')});
async function newsFilters(){let h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];return new Script(js.slice(js.indexOf('const CLUBS='),js.indexOf(';const defaultTeams='))+';'+js.slice(js.indexOf('function words('),js.indexOf('function parseArchiveRSS('))+';({selectNews, topicEvidence})').runInNewContext()}
test('Skador: avvisar alla fyra felträffar från skärmbilden och fel lag',async()=>{let f=await newsFilters(),d=new Date().toISOString();let rows=[
 ['Brynäs vann utomhusfesten och Björklöven gjorde supervändning','Björklöven vinner äntligen en bortamatch.'],
 ['Stjärnorna om omtalade arenabygget: Förstår deras besvikelse','Brynäs flyttade fram bortaläktaren inför matchen.'],
 ['Brynäs vann borta mot HV71','Brynäs säkrade segern på bortaplan.'],
 ['Laget mot HV71','Så här ställer Brynäs upp i kvällens bortamatch.'],
 ['Bakslag för Färjestad – stjärnan skadad – Luleå besegrade Brynäs',''],
 ['Färjestads back skadad inför matchen mot Brynäs',''],
 ['Uppgifter: Brynäs JVM-kugge skadad – klubbens ord',''],
 ['Brynäs skadeläge: kaptenen opereras',''],
 ].map(([title,description],i)=>({title,description,date:d,url:'https://test.example/'+i,club:i===3?'Brynäs IF':null}));let r=f.selectNews(rows,'Brynäs IF','skador',7);assert.equal(r.length,2);assert.ok(r.every(x=>x.topicEvidence));assert.equal(f.selectNews(rows,'Färjestad BK','skador',7).length,1)});
test('Intervjuer, statistik, kontrakt och period kräver verkligt ämnesstöd',async()=>{let f=await newsFilters(),d=new Date().toISOString(),old=new Date(Date.now()-15*86400000).toISOString();let rows=[['Brynäs vann en viktig match','Tränaren säger att laget spelade bra.',d],['Intervju med Brynäs tränare','Frågor och svar.',d],['Brynäs förlänger samarbetet med sponsor','Nytt avtal.',d],['Brynäs förlänger spelarkontrakt','Backen stannar.',old],['Brynäs statistik: siffrorna bakom powerplay','',d]].map(([title,description,date],i)=>({title,description,date,url:'https://test.example/'+i}));assert.equal(f.selectNews(rows,'Brynäs IF','intervjuer',7).length,1);assert.equal(f.selectNews(rows,'Brynäs IF','statistik',7).length,1);assert.equal(f.selectNews(rows,'Brynäs IF','kontrakt',7).length,0);assert.equal(f.selectNews(rows,'Brynäs IF','kontrakt',30).length,1)});
test('Odds: godkänd nyckel utan priser särskiljs från tillgängliga evenemang och krediter',async()=>{let old=globalThis.fetch,calls=[];try{globalThis.fetch=async u=>{let v=new URL(u);calls.push(v);let data=v.pathname.endsWith('/odds')?[]:v.pathname.endsWith('/events')?[{home_team:'Brynäs IF',away_team:'Färjestad BK',commence_time:'2026-12-30T18:00:00Z'}]:[{key:'icehockey_sweden_hockey_league',active:true}];return Response.json(data,{headers:{'x-requests-remaining':'123'}})};let d=await(await worker.fetch(req('/api/odds?region=uk'),{ODDS_API_KEY:'test-private-key'})).json();assert.equal(d.region,'uk');assert.equal(d.providerEvents,1);assert.equal(d.sportActive,true);assert.equal(d.remaining,123);assert.equal(d.games.length,0);assert.equal(calls.length,3);assert.equal(calls[0].searchParams.get('regions'),'uk');assert.doesNotMatch(JSON.stringify(d),/test-private-key/)}finally{globalThis.fetch=old}});
test('OddsPapi reserv: verifierade marknads-ID, namn, inaktiva priser och cache',async()=>{const old=globalThis.fetch;const calls=[];const fixture={fixtureId:'test-fixture',tournamentId:261,statusId:0,hasOdds:true,startTime:new Date(Date.now()+86400000).toISOString(),participant1Name:'Farjestads BK',participant2Name:'IF Bjorkloven'};const leg=p=>({players:{0:{active:true,price:p,changedAt:new Date().toISOString()}}});const book={bookmakerIsActive:true,suspended:false,markets:{151:{marketActive:true,outcomes:{151:leg(1.7),152:leg(2.4)}},153:{marketActive:true,outcomes:{153:leg(1.9),154:leg(4.0),155:leg(3.1)}}}};try{globalThis.fetch=async u=>{let v=new URL(u);calls.push(v.hostname+v.pathname);if(v.hostname==='api.the-odds-api.com')return Response.json([]);if(v.pathname.endsWith('/fixtures'))return Response.json([fixture]);if(v.pathname.endsWith('/odds'))return Response.json({...fixture,bookmakerOdds:{testbook:book,suspended:{...book,suspended:true},inactive:{...book,bookmakerIsActive:false}}});throw Error('wrong endpoint')};let env={ODDS_API_KEY:'fake-primary',ODDSPAPI_API_KEY:'fake-reserve'};let d=await(await worker.fetch(new Request('https://papi-test.example/api/odds'),env)).json();assert.equal(d.provider,'OddsPapi');assert.equal(d.games.length,1);assert.equal(d.games[0].home_team,'Färjestad BK');assert.equal(d.games[0].bookmakers.length,1);assert.deepEqual(d.games[0].bookmakers[0].markets[1].outcomes.map(x=>x.name),['Färjestad BK','Oavgjort','IF Björklöven']);assert.deepEqual(d.games[0].bookmakers[0].markets[1].outcomes.map(x=>x.price),[1.9,4,3.1]);assert.doesNotMatch(JSON.stringify(d),/fake-primary|fake-reserve/);let count=calls.filter(x=>x.includes('oddspapi.io')).length;await worker.fetch(new Request('https://papi-test.example/api/odds'),env);assert.equal(calls.filter(x=>x.includes('oddspapi.io')).length,count)}finally{globalThis.fetch=old}});
test('OddsPapi: tom matchlista betyder inga priser, inte falska odds',async()=>{const old=globalThis.fetch;let calls=0;try{globalThis.fetch=async u=>{calls++;assert.equal(new URL(u).hostname,'api.oddspapi.io');return Response.json([{fixtureId:'a',tournamentId:261,statusId:0,hasOdds:false,startTime:new Date(Date.now()+86400000).toISOString(),participant1Name:'Brynas IF',participant2Name:'HV71'}])};let env={ODDSPAPI_API_KEY:'fake-reserve'};let d=await(await worker.fetch(new Request('https://papi-empty.example/api/odds'),env)).json();assert.equal(d.configured,true);assert.equal(d.providerEvents,1);assert.equal(d.providerOddsEvents,0);assert.deepEqual(d.games,[]);assert.equal(calls,1);let health=await(await worker.fetch(req('/api/health'),env)).json();assert.equal(health.oddsPapiConfigured,true);assert.doesNotMatch(JSON.stringify(health),/fake-reserve/)}finally{globalThis.fetch=old}});
test('The Odds API med verkliga priser i svaret behöver inte reservanrop',async()=>{let old=globalThis.fetch,calls=0;try{globalThis.fetch=async u=>{calls++;assert.equal(new URL(u).hostname,'api.the-odds-api.com');return Response.json([{home_team:'Färjestad BK',away_team:'Brynäs IF',bookmakers:[{markets:[{key:'h2h',outcomes:[{name:'Färjestad BK',price:1.9},{name:'Brynäs IF',price:2.1}]}]}]}])};let d=await(await worker.fetch(req('/api/odds'),{ODDS_API_KEY:'fake-primary',ODDSPAPI_API_KEY:'fake-reserve'})).json();assert.equal(d.provider,'The Odds API');assert.equal(d.games.length,1);assert.equal(calls,1)}finally{globalThis.fetch=old}});


test('Klubbarkiv: period, SDHL, låsta artiklar och verifierad statistik',async()=>{
 const old=globalThis.fetch,now=new Date(),date=now.toISOString(),stale=new Date(+now-100*86400000).toISOString();
 const item=(id,label,publishedAt=date)=>({id,header:'Artikel '+id,introRawText:'Matchreferat.',publishedAt,metadata:{label}});
 const rows=[item('one','FHC HERR'),item('women','FHC DAM'),item('old','FHC HERR',stale),{...item('locked','FHC HERR'),metadata:{isLocked:true}}];
 try{globalThis.fetch=async u=>{let v=new URL(u);assert.equal(v.hostname,'www.frolundahockey.com');return Response.json(v.pathname.endsWith('/view')?{data:{body:'<p>Matchstatistik</p><p>Skott: 20–19</p><p>PIM: 8–4</p>'}}:{data:{articleItems:rows}})};
 let r=await worker.fetch(req('/api/club-archive?team='+encodeURIComponent('Frölunda HC')+'&days=90&topic=statistik&q=statistik')),d=await r.json();assert.equal(r.status,200);assert.equal(d.items.length,1);assert.equal(d.items[0].verifiedTopic,'statistik');assert.deepEqual(d.items[0].facts,['Skott: 20–19','Utvisningsminuter: 8–4']);assert.equal(d.items[0].url,'https://www.frolundahockey.com/article/one/view');
 let f=await newsFilters(),found=f.selectNews(d.items,'Frölunda HC','Statistik',90);assert.equal(found.length,1);
 }finally{globalThis.fetch=old}
});
test('Intervjuuttalande märks separat och när matchartikel saknar stöd returneras ingen träff',async()=>{
 const {archiveEvidence}=await import('./worker.js');assert.equal(archiveEvidence('En match spelades och laget vann.','intervjuer'),null);assert.match(archiveEvidence('– Det blev en tuff match, säger tränaren.','intervjuer').kind,/inte en hel intervju/);assert.match(archiveEvidence('Se hela intervjun med tränaren.','intervjuer').kind,/Intervju/);
});
test('AI är avstängd utan hemligheter och anropar inte OpenAI vid fel åtkomstkod',async()=>{
 let old=globalThis.fetch;globalThis.fetch=async()=>{throw Error('får inte anropas')};try{
 let r=await worker.fetch(new Request('https://example.test/api/ai-search',{method:'POST',body:'{}'}));assert.equal(r.status,503);
 r=await worker.fetch(new Request('https://example.test/api/ai-search',{method:'POST',body:'{}',headers:{Authorization:'Bearer wrong'}}),{OPENAI_API_KEY:'mock',AI_ACCESS_TOKEN:'good'});assert.equal(r.status,403);
 }finally{globalThis.fetch=old}
});
test('AI-sökning är källbelagd, begränsad till lag och period och lämnar inte ut servernyckel',async()=>{
 let old=globalThis.fetch;try{globalThis.fetch=async(u,o)=>{assert.equal(String(u),'https://api.openai.com/v1/responses');assert.equal(o.headers.Authorization,'Bearer mock-key');let p=JSON.parse(o.body);assert.match(p.input,/Frölunda HC/);assert.equal(p.tools[0].type,'web_search');assert.equal(p.store,false);return Response.json({output:[{type:'message',content:[{type:'output_text',text:'Verifierad uppgift.',annotations:[{type:'url_citation',url:'https://example.org/article',title:'Källa',start_index:0,end_index:18}]}]}]})};
 let r=await worker.fetch(new Request('https://example.test/api/ai-search',{method:'POST',headers:{Authorization:'Bearer good'},body:JSON.stringify({team:'Frölunda HC',q:'Intervjuer',days:30})}),{OPENAI_API_KEY:'mock-key',AI_ACCESS_TOKEN:'good'});assert.equal(r.status,200);let d=await r.json();assert.equal(d.sources[0].url,'https://example.org/article');assert.doesNotMatch(JSON.stringify(d),/mock-key/);
 }finally{globalThis.fetch=old}
});
test('Instagram kräver synligt antal över 100 och högst 30 dagar gamla inlägg',async()=>{
 const {pickPosts}=await import('./worker.js');let items=[100,101,300,null,404].map((like_count,i)=>({like_count,permalink:'https://www.instagram.com/p/x'+i+'/',timestamp:new Date(Date.now()-(i===4?31:1)*86400000).toISOString()}));assert.deepEqual(pickPosts(items).map(x=>x.likes),[300,101]);assert.equal((await (await worker.fetch(req('/api/instagram?club=FBK'))).json()).configured,false)
});
test('Väder väljer reserv vid kvotfel och blockerar okända orter',async()=>{
 let old=globalThis.fetch;try{globalThis.fetch=async u=>String(u).includes('open-meteo')?new Response('',{status:429}):Response.json({properties:{timeseries:[{time:new Date().toISOString(),data:{instant:{details:{air_temperature:0,wind_speed:3}}}}]}});let d=await (await worker.fetch(req('/api/weather?club=FBK'))).json();assert.equal(d.source,'MET Norway');assert.equal(d.temperature_2m[0],0);assert.equal((await worker.fetch(req('/api/weather?club=x'))).status,400)}finally{globalThis.fetch=old}
});
test('Workers AI sammanställer verifierade klubbträffar med källor',async()=>{
 let old=globalThis.fetch;try{globalThis.fetch=async()=>Response.json({data:{articleItems:[{id:'one',publishedAt:new Date().toISOString(),header:'Klubben värvar',introRawText:'En ny spelare är klar.'}]}});let d=await (await worker.fetch(req('/api/digest?team=F%C3%A4rjestad%20BK&days=30&topic=transfer'),{AI:{run:async()=>({response:'Svar [1]'})}})).json();assert.equal(d.answer,'Svar [1]');assert.equal(d.sources.length,1)}finally{globalThis.fetch=old}
});
import {answerText} from './worker.js';
test('AI läser både meddelanden och textblock',()=>{
 assert.equal(answerText({choices:[{message:{content:[{type:'text',text:'Besked'}]}}]}),'Besked');
 assert.equal(answerText({result:{response:' Test '}}),'Test');
 assert.equal(answerText({output:[{type:'reasoning',text:'dolt'},{content:[{text:'Svar'}]}]}),'Svar');
 assert.equal(answerText({response:''}),'')
})
test('Tomt modellsvar ger nytt försök och därefter märkta utdrag',async()=>{
 const old=globalThis.fetch;
 try{
 globalThis.fetch=async()=>Response.json({data:{articleItems:[{id:'one',publishedAt:new Date().toISOString(),header:'Klubben värvar',introRawText:'En ny spelare är klar.'}]}});
 for(const days of [7,90]){
 let calls=0;
 let d=await (await worker.fetch(req('/api/digest?team=F%C3%A4rjestad%20BK&days='+days+'&topic=transfer'),{AI:{run:async()=>++calls===2&&days===7?{choices:[{message:{content:'Svar [1]'}}]}:{response:''}}})).json();
 assert.equal(calls,2);if(days===7)assert.equal(d.answer,'Svar [1]');else assert.equal(d.fallback,true);
 assert.equal(d.sources.length,1)
 }
 }finally{globalThis.fetch=old}
})
test('Befintlig Cloudflare-nyckel fungerar och standardnamnet prioriteras',async()=>{
 const env={OODS_API_KEY:'legacy-test-value'};
 const check=async e=>(await worker.fetch(req('/api/health'),e)).json();
 const d=await check(env);
 assert.equal(d.oddsBinding,'OODS_API_KEY');assert.equal(d.oddsConfigured,true);
 assert.equal((await check({...env,ODDS_API_KEY:'new-test-value'})).oddsBinding,'ODDS_API_KEY');
 let old=globalThis.fetch,used=false;
 try{
 globalThis.fetch=async u=>{used=new URL(u).searchParams.get('apiKey')===env.OODS_API_KEY;return Response.json([{bookmakers:[{markets:[{key:'h2h',outcomes:[{price:2.1}]}]}]}])};
 let result=await(await worker.fetch(req('/api/odds'),env)).json();
 assert.ok(used);assert.equal(result.games.length,1);assert.doesNotMatch(JSON.stringify([d,result]),/legacy-test-value/)
 }finally{globalThis.fetch=old}
})
test('Modellens sammanblandning av lag och okända källnummer sorteras bort',async()=>{
 const old=globalThis.fetch;
 try{
 globalThis.fetch=async()=>Response.json({data:{articleItems:[{id:'one',publishedAt:new Date().toISOString(),header:'Klubben värvar',introRawText:'En ny spelare är klar.'}]}});
 let calls=0;
 let d=await (await worker.fetch(req('/api/digest?team=Fr%C3%B6lunda%20HC&days=7&topic=transfer'),{AI:{run:async()=>({response:++calls===1?'Damernas seger [1]':'Uppgift [8]'})}})).json();
 assert.equal(calls,2);assert.equal(d.fallback,true);assert.doesNotMatch(d.answer,/Damernas|Uppgift/)
 }finally{globalThis.fetch=old}
})
const ask61=q=>new Request('https://example.test/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:'Färjestad BK',q})});
test('AI-sök avvisar tomma och överlånga frågor',async()=>{
 for(let q of ['','z'.repeat(181)])assert.equal((await worker.fetch(ask61(q))).status,400)
})
test('AI-sök hämtar klubbunderlag och lämnar inte ut svaret vid okänd källa',async()=>{
 let old=globalThis.fetch;
 try{
 globalThis.fetch=async()=>Response.json({data:{articleItems:[{id:'one',publishedAt:new Date().toISOString(),header:'Skador i truppen',introRawText:'Skadad spelare.'}]}});
 for(let ref of [1,9]){
 let d=await (await worker.fetch(ask61('Vilka skador finns nu '+ref+'?'),{AI:{run:async(_,x)=>{assert.match(x.messages[1].content,/Skadad spelare/);return {response:'Svar ['+ref+']'}}}})).json()
 assert.equal(d.sources.length,1);assert.equal(d.fallback,ref===9);if(ref===9)assert.doesNotMatch(d.answer,/Svar/)
 }
 }finally{globalThis.fetch=old}
})
test('Startsidan har AI-sök utan nyhetsflöde och prisrutorna följer 1 X 2',async()=>{
 let h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1],home=js.slice(js.indexOf('function iceGallery('),js.indexOf('let activeQuery='))
 assert.match(home,/searchHome\(hero\)/);assert.match(home,/iceGallery\(hero\)/);assert.doesNotMatch(home,/loadNews|Senaste nytt/)
 let choices=Function('same',js.slice(js.indexOf('function choices61'),js.indexOf('const lastQuotes'))+';return choices61')((a,b)=>a===b)
 let outcomes=[{name:'B',price:3},{name:'A',price:2},{name:'Draw',price:4}],g={home_team:'A',away_team:'B',bookmakers:[{title:'Test',markets:[{key:'h2h',outcomes}]}]}
 assert.deepEqual(choices(g)[0].values,[2,4,3]);outcomes.pop();assert.deepEqual(choices(g)[0].values,[2,3]);outcomes.pop();assert.equal(choices(g).length,0)
})
test('Anpassa visar inga anslutningar och odds öppnar neutral information',async()=>{
 const html=await(await worker.fetch(req('/'))).text()
 const settings=html.split('function settings(){')[1].split('let credit=')[0]
 assert.ok(settings.includes('Ändra bevakning'));assert.doesNotMatch(settings,/Anslutningar|oddsSettings\(|Appserver/)
 assert.doesNotMatch(html,/https:\/\/(?:spela\.svenskaspel\.se|www\.unibet\.se)/)
 assert.match(html,/cell.onclick=\(\)=>betInfo/);assert.match(html,/Ingen spel- eller betaltjänst finns i SHL Insider/)
})
test('Lagvyn kopplar matchens tröja till spelare och visar klubbens färger',async()=>{
 const html=await(await worker.fetch(req('/'))).text()
 assert.match(html,/formation62\(p,v\[team\],team,choose\)/);assert.match(html,/x.name===pick.name/);assert.match(html,/\.shirt62\{.*var\(--club\)/)
})
import {DatabaseSync} from 'node:sqlite'
import {HockeyForum} from './worker.js'
test('Forum mellan två användare, röst, svar, åtskillnad, anmälan och åtkomst',async()=>{
 const rooms=new Map()
 const env={FORUM:{idFromName:t=>t,get:t=>{
 if(!rooms.has(t)){
 const db=new DatabaseSync(':memory:')
 const room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}})
 rooms.set(t,{fetch:(u,o)=>room.fetch(new Request(u,o))})
 }
 return rooms.get(t)
 }}}
 const call=(cookie='',data,team='Färjestad BK',origin='https://example.test')=>worker.fetch(new Request('https://example.test/api/forum?team='+encodeURIComponent(team),{method:data?'POST':'GET',headers:{cookie,origin,'Content-Type':'application/json'},body:JSON.stringify(accepted717(data))}),env)
 const cookie=async()=> (await call()).headers.get('set-cookie').split(';')[0]
 let a=await cookie(),b=await cookie(),post={action:'post',topic:'Matchsnack',nick:'Test',body:'Vilken femma?'}
 assert.doesNotMatch(await (await worker.fetch(req('/'))).text(),/Välj hockeyavatar|picker13|fanPlayers13/)
 assert.equal((await call(a,post,undefined,'https://other.invalid')).status,403)
 assert.equal((await call(a,post)).status,200)
 let result=await(await call(b)).json()
 assert.equal(result.posts[0].topic,'Matchsnack');assert.equal(result.posts[0].mine,0);assert.equal(result.posts[0].who,undefined)
 assert.equal((await(await call(b,undefined,'Frölunda HC')).json()).posts.length,0)
 let vote={action:'vote',id:1}
 assert.equal((await(await call(b,vote)).json()).posts[0].votes,1)
 assert.equal((await(await call(b,vote)).json()).posts[0].votes,0)
 assert.equal((await(await call(b,{...post,id:1,body:'Första!'})).json()).posts[0].parent,1)
 assert.equal((await(await call(a,{action:'vote',id:2})).json()).posts[0].votes,1)
 const tip={action:'tip',url:'https://www.instagram.com/p/ABCDEF1234/?igsh=abc',title:'Matchsnack'}
 assert.equal((await call(a,tip)).status,403)
 assert.equal((await call(b,{action:'moderate'})).status,400)
 const c=await cookie()
 const hidden=await(await call(c,{action:'person',id:1,reason:'Spam'})).json()
 assert.equal(hidden.posts.length,0)
 assert.equal(hidden.blocked.length,1)
 assert.equal((await(await call(c,{action:'unblock',id:hidden.blocked[0].id})).json()).posts.length,2)
 const key='x'.repeat(40)
 const admin=async(data={},secret=key)=>worker.fetch(new Request('https://example.test/api/forum?team='+encodeURIComponent('Färjestad BK'),{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify({action:'moderate',...data})}),{...env,MODERATOR_SECRET:key})
 assert.equal((await admin({},'fake')).status,403)
 const ticket=(await(await admin()).json()).reports[0].ticket
 assert.equal((await admin({ticket,decision:'suspend'})).status,200)
 assert.equal((await(await call(c)).json()).posts.length,0)
 assert.equal((await call(a,{action:'vote',id:2})).status,403)
 assert.equal((await admin({ticket,decision:'restore'})).status,200)
 assert.equal((await(await call(c)).json()).posts.length,2)
 const draft={action:'editor',op:'save',url:tip.url,title:'Privat text'}
 assert.equal((await call(b,draft)).status,400)
 assert.equal((await admin({...draft,url:'https://messenger.com/p/ABCDEF1234/'})).status,400)
 const entry=(await(await admin(draft)).json()).drafts[0]
 const readTips=async()=> (await worker.fetch(new Request('https://example.test/api/forum?tips=1&team='+encodeURIComponent('Färjestad BK'),{headers:{cookie:b}}),env)).json()
 assert.deepEqual((await readTips()).tips,[])
 assert.equal((await admin({action:'editor',op:'publish',code:entry.code,ts:entry.ts})).status,200)
 assert.equal((await readTips()).tips[0].title,'Privat text')
 assert.equal((await admin({action:'editor',op:'withdraw',code:entry.code})).status,200)
 assert.deepEqual((await readTips()).tips,[])
 assert.equal((await call(b,{action:'delete',id:1})).status,403)
 assert.equal((await(await call(b,{action:'flag',id:1})).json()).posts.some(x=>x.id===1),false)
 assert.equal((await(await call(a,{action:'delete',id:1})).json()).posts.length,0)
 const article='a'.repeat(64),like={article,action:'newsLike'}
 assert.equal((await(await call(a,like)).json()).likes[0].n,1)
 assert.equal((await(await call(b,like)).json()).likes[0].n,2)
 assert.equal((await(await call(a,like)).json()).likes[0].mine,0)
 const d=await cookie(),e=await cookie()
 const first=(await(await call(d,{...post,article,headline:'Förlängt kontrakt'})).json()).posts[0]
 assert.equal(first.article,article)
 assert.equal(first.topic,'Hockeybladet')
 const second=(await(await call(e,{...post,article,body:'Bra besked!'})).json()).posts[0]
 assert.equal(second.parent,first.id)
 assert.equal((await(await call(e,{action:'block',id:first.id})).json()).posts.length,0)

})
test('Matchband kopplar rätt lagpar och starttid',async()=>{
 let h=await (await worker.fetch(req('/'))).text(),match=Function('same',h.slice(h.indexOf('function matched9'),h.indexOf('function paint9'))+';return matched9')((a,b)=>a===b)
 let g={home:{name:'A'},away:{name:'B'},date:'2026-12-26T17:00:00Z'},o={home_team:'A',away_team:'B',commence_time:g.date}
 assert.equal(match(g,[{...o,home_team:'B'}]),undefined);assert.equal(match(g,[{...o,commence_time:'2026-12-27T17:00:00Z'}]),undefined);assert.equal(match(g,[o]),o)
 assert.ok(!h.includes('AI kunde inte ge ett säkert svar'))
})
test('Form räknar med bortalagets perspektiv och hoppar över ospelade matcher',async()=>{
 const {formSummary}=await import('./worker.js')
 const g={date:'2020-01-01',home:{name:'A'},away:{name:'B'},hs:5,as:1}
 assert.match(formSummary([g,{...g,hs:0,as:3},{...g,hs:null,as:null}],'B',5),/Vinster 1 · Förluster 1 · Mål 4–5/)
})
test('Telegram filtrerar andra lag, video, dubbletter och gamla inlägg',async()=>{
 const {pickTelegram}=await import('./worker.js')
 const x={text:'Färjestad gör en kanonmatch i SHL!',url:'https://example.test/a',likes:1,date:new Date().toISOString()}
 assert.equal(pickTelegram('Färjestad BK',[x,x,{...x,date:'2020-01-01'},{...x,text:'Brynäs spelar kanon i SHL'},{...x,text:'Färjestad i SHL highlights på YouTube'}]).length,1)
})
test('Chatt skickar följdfrågan med kontext, separat per samtal',async()=>{
 const old=globalThis.fetch
 try{
 globalThis.fetch=async()=>Response.json({data:{articleItems:[{id:'one',publishedAt:new Date().toISOString(),header:'Klubbens läge',introRawText:'Truppen tränar.'}]}})
 for(const n of ['A','B']){
 let question='Hur ser framtiden ut?',history=[{q:'Och truppen?',answer:n}]
 let r=await worker.fetch(new Request('https://example.test/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:'Färjestad BK',q:question,history})}),{AI:{run:async(_,x)=>({response:JSON.parse(x.messages[1].content).tidigare[0].answer+' [1]'})}})
 assert.equal((await r.json()).answer,n+' [1]')
 }
 }finally{globalThis.fetch=old}
})
import {players,lineups} from './worker.js'
test('Tekningar redovisas med rätt täljare och nämnare',()=>{
 const make=r=>'<tr>'+r.split('|').map(v=>'<td>'+v+'</td>').join('')+'</tr>'
 const data=players('<title>SHL | Swehockey</title><a id="Färjestad BK">'+make('17|59|Johansson, Linus|CE|23|2|5|7|18|13|7|6|0|0|0|29|7.00|162|142|304|53.29')+make('2|33|Larmi, Emil|GK|23|1|0|1|4||||0|0|0|1|100.00||||')+make('2|33|Larmi, Emil|24|23|11|663:30|18|253|271|93.36|1.63|1|9|2'))
 assert.equal(data.length,2)
 const [p,g]=data
 assert.equal(+p.foWon+ +p.foLost,+p.foTotal);assert.equal(p.foWon,'162');assert.equal(p.fo,'53.29')
 assert.equal(g.saves,'253');assert.equal(g.goals,'1');assert.equal(g.gp,'11')
})
test('Separata målvakter och en ensam back även när hemmalagets backar står först',()=>{
 const row=(name,red=false)=>'<div class="lineUpPlayer'+(red?' red':'')+'">'+name+'</div>'
 const g=lineups('<h3>Brynäs IF</h3><strong>4th Line</strong><td style="text-align:right">'+row('3. Djoos, Christian')+'</td></tr><tr><td style="text-align:center">'+row('36. Ölund, Linus')+'</td></tr><strong>Goalies</strong>'+row('31. Källgren, Erik',true)+row('30. Chrona, Magnus')+row('1. Test, Extra'))['Brynäs IF']
 assert.deepEqual(g['Backar 4'],['3. Christian Djoos']);assert.equal(g.Startmålvakt[0],'31. Erik Källgren');assert.deepEqual(g['Extra målvakter'],['1. Extra Test'])
})
test('Meta visas bara med anslutning och okända statistikgrupper avvisas',async()=>{
 for(let src of ['instagram','facebook'])assert.equal((await (await worker.fetch(req('/api/'+src+'?club=FBK'),{})).json()).configured,false)
 assert.equal((await worker.fetch(req('/api/player-stats?team=HV%2071&group=test'),{})).status,400)
})

const page66=await (await worker.fetch(req('/'))).text()
const extract66=(start,end)=>page66.slice(page66.indexOf(start),page66.indexOf(end,page66.indexOf(start)))
test('Sverige är grundval för odds på servern',async t=>{
 let calls=[]
 t.mock.method(globalThis,'fetch',async url=>{calls.push(String(url));return Response.json([])})
 await worker.fetch(req('/api/odds'),{ODDS_API_KEY:'test'})
 assert.equal(new URL(calls[0]).searchParams.get('regions'),'se')
})
test('Prioritera Svenska Spel, sedan Unibet Sverige, hoppa över ofullständiga odds',()=>{
 const choices=Function('same',extract66('function choices61','const lastQuotes')+';return choices61')((a,b)=>a===b)
 let g={home_team:'A',away_team:'B',bookmakers:['other','unibet_se','svenskaspel_se'].map(key=>({key,markets:[{key:'h2h',outcomes:['A','B'].map(name=>({name,price:2}))}]}))}
 assert.deepEqual(choices(g).map(x=>x.rank),[0,1,2])
 g.bookmakers[2].markets[0].outcomes.pop()
 assert.equal(choices(g)[0].rank,1)
})
test('Avvisa andra lag men ta med intervjuer och arenaklipp',()=>{
 const clubs=JSON.parse(page66.split('const CLUBS=')[1].split(';const defaultTeams')[0])
 const teams=JSON.parse(page66.split('const TEAMS=')[1].split(';')[0])
 const match=Function('CLUBS','TEAMS',page66.match(/function words\(x\).*?\n/)[0]+extract66('function relevant12','function enrich11')+';return relevant12')(clubs,teams)
 assert.equal(match('Luleå vs Frölunda','Färjestad','Färjestad BK','shl'),false)
 assert.equal(match('Intervju med FBK:s tränare','','Färjestad BK','shl'),true)
 assert.equal(match('Bakom kulisserna i Scandinavium','','Frölunda HC','shl'),true)
 assert.equal(match('Brynäs vs Färjestad','','Färjestad BK','shl'),true)
})
test('Klubbens Meta-inlägg prioriteras framför övriga flöden',async()=>{
 const get=Function('CLUBS','api',extract66('async function socialPosts12','function relevant12')+';return socialPosts12')({lag:['FBK']},async path=>path.startsWith('facebook')?{configured:true,posts:[{title:'Hej',url:'https://facebook.com/'}]}:{connected:true,items:[{text:'annat'}]})
 assert.deepEqual((await get('lag')).map(x=>x.text),['Hej'])
})
test('Varje klubb har matchbilder',()=>{
 const groups=JSON.parse(page66.split('const archive20=')[1].split('\n')[0]);for(const code of ['BIF','FBK','LHF','FRÖ','ÖHK','LHC','SKE','VÄX','IFB','TIK','HV71','MIF','RBK'])assert.ok(groups.some(row=>row[4].includes(code)),code);assert.match(page66,/DIF/)
})
test('Facebook kan anslutas med FB_PAGE_FRO och tomma svar skiljs från saknad åtkomst',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{assert.ok(String(url).includes('/123/posts'));return Response.json({data:[]})})
 let r=await worker.fetch(req('/api/facebook?club=FR%C3%96'),{FB_PAGE_FRO:'123',FB_TOKEN:'test'})
 assert.deepEqual(await r.json(),{configured:true,posts:[]})
})
test('Bevakning reagerar på nya och ändrade nyheter utan dubletter vid omläsning',async()=>{
 const html=await (await worker.fetch(req('/'))).text()
 const diff=Function(html.slice(html.indexOf('function diff14'),html.indexOf('const cache14'))+';return diff14')()
 const a={url:'a',title:'Nyhet'},b={url:'b',title:'Andra'}
 let first=diff(null,[a])
 assert.equal(first.updates.length,0)
 assert.deepEqual(diff(first.seen,[a,b]).updates,[b])
 assert.equal(diff(first.seen,[{...a,title:'Ändrad'}]).updates.length,1)
})
test('Redaktionen laddar utan nyckel i HTML och publika sidan har en direktlänk per telegram',async()=>{
 const r=await worker.fetch(req('/moderator'),{MODERATOR_SECRET:'private-demo'.repeat(4)})
 const html=await r.text()
 assert.equal(r.headers.get('cache-control'),'no-store')
 assert.ok(!html.includes('private-demo')&&html.includes('Färjestad BK'))
 new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1])
 assert.ok(page66.includes('HOCKEYTELEGRAM')&&page66.includes('page.href=x.url'))
 assert.ok(!/Tipsa om ett Instagraminlägg|Facebook ↗|Instagram ↗/.test(page66))
})
test('Veckoflödet följer svensk måndag även vid tidsomställning',()=>{
 const week=Function(extract66('function week16','function forum9')+';return week16')()
 for(const edge of ['2026-03-29T22:00Z','2026-10-25T23:00Z']){
  const ms=Date.parse(edge)
  assert.equal(week(ms)-week(ms-1),604800000)
  assert.equal(week(ms+86400000),week(ms))
 }
})
test('Inkorg, rörelseinställningar och publicering utan kryssruta',()=>{
 assert.doesNotMatch(page66,/rules15|rules.checked|Jag godkänner spelreglerna/)
 assert.match(page66,/inbox.insertBefore\(prefs,pile\)/)
 assert.match(page66,/prefers-reduced-motion: reduce/)
 assert.match(page66,/stack17\(matches\)/)
 assert.match(page66,/followClips17\(content\)/)
})
test('Öppna grupper, medlemskap och historik över 50 inlägg',async()=>{
 const rooms=new Map()
 const env={FORUM:{idFromName:t=>t,get:t=>{
 if(!rooms.has(t)){
 const db=new DatabaseSync(':memory:')
 const room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}})
 rooms.set(t,{fetch:(u,o)=>room.fetch(new Request(u,o))})
 }
 return rooms.get(t)
 }}}
 const call=async(who,p,team='Färjestad BK')=>{
 const r=await worker.fetch(new Request('https://example.test/api/forum?team='+encodeURIComponent(team),{method:p?'POST':'GET',headers:{cookie:'__Host-fan='+who,origin:'https://example.test','Content-Type':'application/json','cf-connecting-ip':who},body:JSON.stringify(accepted717(p))}),env)
 return r.json()
 }
 const a=crypto.randomUUID(),b=crypto.randomUUID(),post={action:'post',nick:'Back',body:'Vilka spelar ikväll?'}
 const group={...post,newGroup:true,headline:'Bortastå'}
 const g=(await call(a,group)).posts[0]
 assert.equal(g.joined,1);assert.equal(g.members,1);assert.equal(g.isGroup,1)
 assert.equal((await call(b,undefined,'Brynäs IF')).posts.length,0)
 assert.ok((await call(b,group)).error)
 assert.ok((await call(b,{...post,id:g.id})).error)
 assert.equal((await call(b,{action:'join',id:g.id})).posts[0].members,2)
 assert.equal((await call(b,{...post,id:g.id})).posts[0].parent,g.id)
 assert.equal((await call(b,{action:'leave',id:g.id})).posts[1].joined,0)
 for(let i=0;i<55;i++)await call(crypto.randomUUID(),post)
 assert.equal((await call(a)).posts.length,57)
 assert.equal((await call(a,{action:'delete',id:g.id})).posts.length,55)
})
test('Matchcenter behåller tidsstämpeln när Swehockey inte svarar',async()=>{
 const original=globalThis.fetch,cache=globalThis.caches
 const updatedAt=new Date(Date.now()-300000).toISOString()
 try{
  globalThis.caches={default:{match:async()=>Response.json({updatedAt,games:[{id:'test'}]})}}
  globalThis.fetch=async()=>{throw new Error('timeout')}
  const saved=await (await worker.fetch(req('/api/games'))).json()
  assert.equal(saved.stale,true)
  assert.equal(saved.updatedAt,updatedAt)
  assert.equal(saved.games[0].id,'test')
  globalThis.caches=undefined
  assert.equal((await worker.fetch(req('/api/games'))).status,503)
 }finally{globalThis.fetch=original;globalThis.caches=cache}
})
test('Fyra matchbilder kompletterar ursprungsbilden',async()=>{
 for(const id of ['30','40','24','01']){
  const r=await worker.fetch(req('/ice19/'+id+'.webp'))
  assert.equal(r.headers.get('Content-Type'),'image/webp')
  assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',8,12),'WEBP')
 }
})
test('Media väljer lagpodd, filtrerar rikspodd och tar bort dubbletter',async t=>{
 const item=(title,id)=>'<item><title>'+title+'</title><pubDate>'+new Date().toUTCString()+'</pubDate><enclosure url="https://audio.example/'+id+'.mp3"/></item>'
 t.mock.method(globalThis,'fetch',async url=>new Response('<rss><channel><title>Podd</title>'+(url.includes('nedslappfarjestad')?item('Matchsnack','1'):url.includes('vfhockey')?item('VF Hockey','4'):item('Rögle','2')+item('FBK i final','3'))+'</channel></rss>'))
 const r=await worker.fetch(req('/api/podcasts?team=F%C3%A4rjestad%20BK'))
 assert.deepEqual((await r.json()).items.map(x=>x.title),['Matchsnack','VF Hockey','FBK i final'])
 assert.equal((await worker.fetch(req('/api/podcasts?team=okand'))).status,400)
})
test('Alla fjorton lag har sex eller sju bilder och samma lag styr straffspelet',()=>{
 const script=page66.split('function iceGallery(hero){')[1].split(' hero.classList.add')[0]
 const clubs=JSON.parse(page66.split('const CLUBS=')[1].split(';')[0])
 for(const team of Object.keys(clubs)){
  const shots=Function('s','CLUBS','fetch',script+';return photos')({team},clubs,()=>new Promise(()=>{}))
  assert.ok(shots.length>=6&&shots.length<=7,team)
  assert.equal(new Set(shots.map(x=>x[0])).size,shots.length)
 }
 assert.ok(page66.includes("shoot21(stand,CLUBS[s.team][0])"))
 assert.doesNotMatch(page66,/function terrace20|Socialt:fans/)
})

test('Gruppadresser och flikar återställs vid direktbesök',()=>{
 const route=Function('location','CLUBS',extract66('function groupRoute22','function nav22')+';return [groupRoute22(),route22()]')
 assert.deepEqual(route(new URL('https://example.test/?grupp=Grupper%7C19'),{}),['Grupper|19','Forum'])
 assert.deepEqual(route(new URL('https://example.test/?grupp=Grupper%7C0'),{}),['','Hem'])
 assert.deepEqual(route(new URL('https://example.test/#nyheter'),{}),['','Nyheter'])
 assert.ok(!extract66('function forum9()', 'function telegram10').includes('shoot21('))
 assert.ok(extract66('function news()', 'async function wire21').includes('wire21(main)'))
})

test('7.20: rörliga anfallare, passning, assist, stigande svårighet och hjälmkast vid fem mål',async()=>{
 const {createHockey720}=await import('./hockeyEngine720.js'),{HOCKEY_ENGINE_SOURCE720}=await import('./hockeyEngineSource720.js'),{replayHockey720}=await import('./hockeyScores720.js');
 assert.equal(HOCKEY_ENGINE_SOURCE720,createHockey720.toString());
 assert.ok(page66.includes(HOCKEY_ENGINE_SOURCE720));assert.match(page66,/helmetProgress/);assert.match(page66,/Topplista · alla lag/);
 const e=createHockey720(0x76543210),g=e.g;
 const movements=[];const input=(kind,a,b)=>{assert.equal(e.action(kind,a,b),true);movements.push(b===undefined?[g.tick,kind,a]:[g.tick,kind,a,b])};
 const advance=n=>{while(n--)e.step()};
 const old=g.players[0].x;input('m',100);advance(25);assert.equal(g.puck.x,100);assert.notEqual(g.players[0].x,old);
 input('p',2);input('s',248,850);while(g.phase!=='result')advance(1);assert.equal(g.goals,1);assert.equal(g.assists,1);assert.equal(g.message,'ASSIST!');
 const copy=replayHockey720(0x76543210,movements,g.tick);assert.equal(copy.goals,1);assert.equal(copy.assists,1);
 while(g.phase!=='ready')advance(1);
 const progression=createHockey720(1111),p=progression.g,backs=[];
 let helmet=false,oldSpeed=progression.difficulty().goalieSpeed;
 for(let i=0;i<30&&p.phase!=='over';i++){
  assert.equal(p.phase,'ready');assert.ok(progression.action('s',p.keeper>180?110:250,850));
  while(p.phase!=='result'&&p.phase!=='over')progression.step();
  if(p.goals===5&&p.helmetAt===p.tick)helmet=true;
  backs.push(progression.difficulty().backs);
  while(p.phase!=='ready'&&p.phase!=='over')progression.step();
  for(let n=0;n<18;n++)progression.step();
 }
 assert.ok(p.goals>=5);assert.ok(helmet);assert.ok(Math.max(...backs)>=2);assert.ok(progression.difficulty().goalieSpeed>oldSpeed);assert.equal(p.misses,3);assert.equal(p.phase,'over');
 assert.equal(progression.action('s',110,850),false);
 const miss=createHockey720(0);for(let n=0;n<3;n++){assert.ok(miss.action('s',15,850));while(miss.g.phase!=='ready'&&miss.g.phase!=='over')miss.step()}
 assert.equal(miss.g.phase,'over');assert.equal(miss.g.misses,3);assert.equal(miss.g.goals,0);
 assert.equal(replayHockey720(0,[[10,'s',110,900]],20),null);
 assert.equal(replayHockey720(0,[[10,'p',1]],20),null);
 assert.equal(replayHockey720(0,[[10,'s',110,850],[9,'s',110,850]],20),null);
});

test('Forum öppnar kategoriöversikten utan Utblick',()=>{
 const forum=extract66('function forum9()', 'function telegram10')
 assert.doesNotMatch(forum,/wire21\(/)
 assert.match(forum,/boardView25/)
 assert.match(forum,/Senaste inlägg/)
 assert.equal(page66.split('wire21(main)').length,2)
})
test('Frivillig profil, registrering, gäst, namnskydd och avslut',async()=>{
 const rooms=new Map()
 const env={FORUM:{idFromName:t=>t,get:t=>{
 if(!rooms.has(t)){
 const db=new DatabaseSync(':memory:')
 const room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}})
 rooms.set(t,{fetch:(u,o)=>room.fetch(new Request(u,o))})
 }
 return rooms.get(t)
 }}}
 const call=(cookie='',data,team='Färjestad BK',origin='https://example.test')=>worker.fetch(new Request('https://example.test/api/forum?team='+encodeURIComponent(team),{method:data?'POST':'GET',headers:{cookie,origin,'Content-Type':'application/json'},body:JSON.stringify(accepted717(data))}),env)
 const cookie=async()=> (await call()).headers.get('set-cookie').split(';')[0]
 const a=await cookie(),b=await cookie()
 const reg={action:'register25',nick:'Iskungen'}
 assert.equal((await call(a,reg,'Grupper')).status,200)
 assert.equal((await call(b,{...reg,nick:'iskungen'},'Grupper')).status,400)
 assert.equal((await (await call(a,undefined,'Grupper')).json()).profile25,'Iskungen')
 const fake={action:'post',nick:'Test',body:'Bra match!',member25:true}
 const guest=await(await call(b,fake)).json()
 assert.equal(guest.posts[0].member25,0)
 const post=await(await call(a,fake)).json()
 assert.equal(post.posts[0].member25,1)
 assert.equal(post.posts[0].nick,'Iskungen')
 assert.equal((await call(a,{action:'resign25'},'Grupper')).status,200)
 assert.equal((await (await call(a,undefined,'Grupper')).json()).profile25,'')
 assert.equal((await call(b,reg,'Grupper')).status,200)
})

test('7.9: tema, genvägar, nya flikar och matchinfo bevarar de ursprungliga funktionerna',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 new Script(js);
 for(const key of ['theme79','homeShortcuts79','tickets79','brak79','outsider79','matchExtra79','shoot21','forum9','searchHome','wire21'])assert.ok(js.includes(key),key);
 assert.match(h,/data-theme79=dark/);assert.match(h,/Version 7\.20/);assert.match(js,/my\.tickster\.com\/sv\/account\/login/);
 const route=js.slice(js.indexOf('function route22()'),js.indexOf('function nav22('));
 for(const name of ['Biljetter','Skitbraket','Outsider']){
 const loc={hash:'#'+name.toLowerCase(),search:''};assert.equal(Function('location','groupRoute22',route+';return route22()')(loc,()=>''),name);
 }
});

test('Skitbraket: bekräftat slutresultat och lokal tidsstämpel krävs, även sommartid',async()=>{
 const {matchFinal79}=await import('./worker.js');
 let now=Date.parse('2026-12-19T18:00:00Z');
 assert.equal(matchFinal79('<div>Final Score</div><h2>Last update:&nbsp;2026-12-19 18:12:55</h2>',now),Date.parse('2026-12-19T17:12:55Z'));
 assert.equal(matchFinal79('<div>Final Score</div><h2>Last update: 2026-07-01 20:05:01</h2>',now),Date.parse('2026-07-01T18:05:01Z'));
 assert.equal(matchFinal79('<div>3rd period</div><h2>Last update: 2026-12-19 18:12:55</h2>',now),null);
 assert.equal(matchFinal79('<div>Final Score</div><h2>Last update: 2026-12-21 18:12:55</h2>',now),null);
});

test('Skitbraket: delat rum, separata kommentarer, låst slut, inga otillåtna svar, rapportering',async()=>{
 const db=new DatabaseSync(':memory:'),room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}});
 const call=(payload,who='a')=>room.fetch(new Request('https://forum.internal/',{method:'POST',body:JSON.stringify({payload,who,bucket:who+'bucket',team:'Färjestad BK'})}));
 const id='1234567',now=Date.now(),afterMatch79={id,final:now-60000};
 let d=await (await call({action:'list',afterMatch79})).json();assert.equal(d.closeAt,afterMatch79.final+600000);
 const r=await call({action:'post',nick:'Supporter',body:'Bra match!',afterMatch79});assert.equal(r.status,200);d=await r.json();assert.equal(d.posts.length,1);const post=d.posts[0].id;
 assert.equal((await (await call({action:'list'})).json()).posts.length,0);
 assert.equal((await (await call({action:'list',afterMatch79},'b')).json()).posts[0].body,'Bra match!');
 assert.equal((await call({action:'post',id:post,nick:'Supporter2',body:'Försök svara'},'b')).status,403);
 assert.equal((await call({action:'flag',id:post,reason:'Test'},'b')).status,200);
 assert.equal((await (await call({action:'list',afterMatch79},'b')).json()).posts.length,0);
 assert.equal((await (await call({action:'moderate'},'moderator')).json()).reports.length,1);
 assert.equal((await call({action:'post',nick:'Supporter2',body:'För sent',afterMatch79:{id:'7654321',final:now-601000}},'b')).status,403);
 db.prepare('UPDATE matchWindows79 SET closes=? WHERE mid=?').run(now-1,id);
 assert.equal((await call({action:'post',nick:'Supporter2',body:'Kan inte öppna igen',afterMatch79:{id,final:Date.now()}},'b')).status,403);
 db.close();
});

test('7.10: direktlänk till Ikväll, egen kontrollrad, samma ring i introt och lokala ikoner',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.match(h,/class="brand710"/);assert.match(h,/class="toolbar710"/);assert.match(h,/wordmark710/);
 assert.match(js,/function homeShortcuts79\(p\)[\s\S]+function tonight710\(\)/);
 const shortcut=js.slice(js.indexOf('function homeShortcuts79('),js.indexOf('function tonight710('));
 assert.doesNotMatch(shortcut,/today79|Spelschema/);assert.match(shortcut,/nav22\('Ikväll'\)/);
 const route=js.slice(js.indexOf('function route22()'),js.indexOf('function nav22('));
 assert.equal(Function('location','groupRoute22',route+';return route22()')({hash:'#ikv%C3%A4ll',search:''},()=>''),'Ikväll');
 for(const name of ['hockey','news','shirt','stats','media','forum','bell','ticket','fire','globe','goal']){
  const res=await worker.fetch(req('/shortcut/710/'+name+'.webp'));assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/webp');const b=Buffer.from(await res.arrayBuffer());assert.equal(b.subarray(8,12).toString(),'WEBP');
 }
 assert.equal((await worker.fetch(req('/shortcut/710/bad.webp'))).status,404);
});

test('7.10: infogat skrivfält använder befintligt forum-API och samma gruppmedlemskap',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1],forum=js.slice(js.indexOf('function forum9()'),js.indexOf('function telegram10'));
 assert.ok(forum.indexOf("const composer710")>forum.indexOf("const more=btn(main"));
 assert.match(forum,/form710.onsubmit=async ev/);assert.match(forum,/ev.preventDefault\(\)/);assert.match(forum,/newGroup:false/);assert.match(forum,/await send\(team,payload/);
 assert.match(forum,/members&&!current.joined/);assert.match(forum,/focusComposer710\(\)/);
});

test('7.11: kompakta fotobaserade snabbval, tydligt tema och separat biljettforum',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.match(h,/class="theme711"><span>Färgtema<\/span>/);assert.match(h,/class="brand710"><div><h1/);
 const cards=js.slice(js.indexOf('function homeShortcuts79('),js.indexOf('function tonight710('));
 assert.equal((cards.match(/\(\)=>nav22\(/g)||[]).length,10);
 for(const [name,label] of [['hockey','Ikväll'],['ticket','Biljett & shop'],['fire','Skitbraket'],['globe','Outsider']]){
  assert.ok(cards.includes(label));const res=await worker.fetch(req('/shortcut/711/'+name+'.webp'));assert.equal(res.status,200);assert.equal(res.headers.get('content-type'),'image/webp');const b=Buffer.from(await res.arrayBuffer());assert.equal(b.subarray(8,12).toString(),'WEBP');
 }
 assert.equal((await worker.fetch(req('/shortcut/711/fake.webp'))).status,404);
 const route=js.slice(js.indexOf('function route22()'),js.indexOf('function nav22('));
 assert.equal(Function('location','groupRoute22',route+';return route22()')({hash:'#forum-biljetter',search:''},()=>''),'Forum');
 assert.match(js,/tickets711\('Köp och sälj biljetter'/);assert.match(js,/Publicera biljettannons/);assert.match(js,/Sälj din biljett i forumet/);
});

test('7.11: biljettannons får egen kategori, svar och ursprunglig moderering',async()=>{
 const db=new DatabaseSync(':memory:'),room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}});
 const call=(payload,who='a')=>room.fetch(new Request('https://forum.internal/',{method:'POST',body:JSON.stringify({payload,who,bucket:who+'bucket',team:'Färjestad BK'})}));
 let r=await call({action:'post',nick:'Supporter',headline:'FBK–IFB 26/12',body:'1 biljett, sektion A, 200 kr.',topic:'Biljetter'});assert.equal(r.status,200);
 let data=await r.json(),post=data.posts.find(x=>x.topic==='Biljetter');assert.ok(post);assert.equal(post.headline,'FBK–IFB 26/12');
 r=await call({action:'post',nick:'Köpare',body:'Finns den kvar?',id:post.id},'b');assert.equal(r.status,200);data=await r.json();assert.ok(data.posts.some(x=>x.parent===post.id));
 assert.equal((await call({action:'flag',id:post.id,reason:'Test'},'b')).status,200);
 assert.equal((await(await call({action:'moderate'},'moderator')).json()).reports.length,1);
 assert.equal((await call({action:'delete',id:post.id})).status,200);assert.equal((await(await call({action:'list'})).json()).posts.length,0);
 db.close();
});

test('7.12: tabellen räknar vinster och förluster inklusive förlängning och straffar',()=>{
 const html=teams.map((team,i)=>row([i+1,team,24,17,4,3,'82:54 (28)',28,58,1,0,2,1])).join('');
 assert.deepEqual(readStanding(html).map(x=>[x.wins,x.losses]),teams.map(()=>[20,4]));
 assert.equal(readStanding(standing)[0].wins,5);
 const incomplete=html.replace('<td>17</td>','<td>16</td>');assert.equal(readStanding(incomplete)[0].wins,null);
});
test('7.12: elva kompakta bildkort, tre matcher, konto och outsider',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];new Script(js);
 const cards=js.slice(js.indexOf('function homeShortcuts79('),js.indexOf('function tonight710('));
 assert.equal((cards.match(/\(\)=>nav22\(/g)||[]).length,10);assert.match(cards,/Hockeyspel/);
 for(const name of ['news','shirt','stats','media','forum','bell','goal','outsider','member']){
  const r=await worker.fetch(req('/shortcut/712/'+name+'.webp'));assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).subarray(8,12).toString(),'WEBP');
 }
 assert.match(js,/limit12=3/);assert.match(js,/future.slice\(1\)/);assert.match(js,/x.wins,x.losses/);
 assert.match(js,/#konto/);assert.match(js,/Mitt konto/);
});
test('7.12: medlemskap är avstängt utan konfiguration, främmande ursprung avvisas',async()=>{
 const call=(origin)=>worker.fetch(new Request('https://example.test/api/account',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({action:'session'})}),{});
 assert.deepEqual(await(await call('https://example.test')).json(),{available:false,signedIn:false});
 assert.equal((await call('https://evil.test')).status,403);
 assert.equal((await worker.fetch(req('/api/account'),{})).status,405);
});
test('7.12: verifierade konton delar samma forumsnamn och inlägg på olika enheter; gäst gör det inte',async()=>{
 const previous=globalThis.fetch,rooms=new Map(),project='insider-test',uid='uid-same',email='test@example.test';
 const jwt=(serial)=>['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:uid,exp:Math.floor(Date.now()/1000)+3600,serial})).toString('base64url'),'test'].join('.');
 let calls=0,deleted=false,verified=true;
 globalThis.fetch=async (url,options)=>{
  if(String(url).includes('accounts:signInWithPassword'))return Response.json({idToken:jwt(++calls),refreshToken:'refresh-'+calls});
  if(String(url).includes('accounts:lookup'))return Response.json({users:deleted?[]:[{localId:uid,email,emailVerified:verified}]});
  if(String(url).includes('accounts:sendOobCode'))return Response.json({email});
  if(String(url).includes('accounts:delete')){deleted=true;return Response.json({})}
  throw Error('unexpected provider call');
 };
 const env={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PUBLIC_ACCOUNTS:'1',FORUM:{idFromName:t=>t,get:t=>{
  if(!rooms.has(t)){const db=new DatabaseSync(':memory:'),room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}});rooms.set(t,{db,fetch:(u,o)=>room.fetch(new Request(u,o))})}
  return rooms.get(t)
 }}};
 const account=(action,fields={},cookie='')=>worker.fetch(new Request('https://example.test/api/account',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json',cookie,'CF-Connecting-IP':'test-ip'},body:JSON.stringify({action,...fields})}),env);
 const forum=(team,cookie,payload)=>worker.fetch(new Request('https://example.test/api/forum?team='+encodeURIComponent(team),{method:payload?'POST':'GET',headers:{origin:'https://example.test','content-type':'application/json',cookie},body:payload?JSON.stringify(accepted717(payload)):undefined}),env);
 const tokens=r=>r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
 try{
  verified=false;assert.equal((await account('login',{email,password:'password123'})).status,403);verified=true;
  const r1=await account('login',{email,password:'password123'}),r2=await account('login',{email,password:'password123'});
  assert.equal(r1.status,200);assert.deepEqual(await r1.json(),{available:true,signedIn:true,email});
  assert.equal(r1.headers.getSetCookie().length,2);assert.ok(r1.headers.getSetCookie().every(x=>x.includes('HttpOnly')&&x.includes('Secure')&&x.includes('SameSite=Lax')));
  const a=tokens(r1),b=tokens(r2);assert.notEqual(a,b);
  assert.equal((await account('forumProfile',{expectedEmail:email},'')).status,401);
  assert.equal((await account('forumProfile',{expectedEmail:'wrong@example.test',nick:'Fel'},a)).status,409);
  assert.equal((await account('forumProfile',{expectedEmail:email,nick:'Verifierad'},a)).status,403);
  let profile=await (await account('forumProfile',{expectedEmail:email},a)).json();
  assert.equal(profile.nick,'');assert.equal(profile.signedIn,true);
  profile=await (await account('forumProfile',{expectedEmail:email,nick:'Verifierad',rulesVersion:'2026-12-22b'},a)).json();
  assert.equal(profile.nick,'Verifierad');
  assert.equal((await(await account('forumProfile',{expectedEmail:email},b)).json()).nick,'Verifierad');
  assert.equal((await(await forum('Grupper',b)).json()).profile25,'Verifierad');
  assert.equal((await forum('Grupper',a,{action:'register25',nick:'Verifierad2'})).status,200);
  assert.equal((await(await account('forumProfile',{expectedEmail:email},b)).json()).nick,'Verifierad2');
  const post=await forum('Färjestad BK',a,{action:'post',nick:'ignored',body:'Hej från första enheten'});
  assert.equal(post.status,200);
  assert.equal((await(await forum('Färjestad BK',b)).json()).posts[0].mine,1);
  assert.equal((await(await forum('Färjestad BK','')).json()).posts[0].mine,0);
  assert.equal((await forum('Grupper',a,{action:'purge712'})).status,400);
  const out=await account('logout',{},a);assert.ok(out.headers.getSetCookie().every(x=>x.includes('Max-Age=0')));
  assert.equal((await account('delete',{password:'password123',expectedEmail:'wrong@example.test'},b)).status,409);assert.equal(deleted,false);
  const del=await account('delete',{password:'password123',expectedEmail:email},b);assert.equal(del.status,200);assert.equal(deleted,true);
  assert.equal((await(await forum('Färjestad BK','')).json()).posts.length,0);
 }finally{globalThis.fetch=previous;for(const {db} of rooms.values())db.close()}
});

test('7.13: en nyhet per kontraktsförlängning, fler ursprungliga källor och skilda händelser',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 const code=js.slice(js.indexOf('const CLUBS='),js.indexOf(';const defaultTeams='))+';'+js.slice(js.indexOf('function words('),js.indexOf('function parseArchiveRSS('));
 const f=new Script(code+';({selectNews,clusterNews713,CLUBS})').runInNewContext({URL});
 const d=new Date().toISOString(),y=new Date(Date.now()-86400000).toISOString(),old=new Date(Date.now()-10*86400000).toISOString();
 const make=(title,i,description='',extra={})=>({title,description,date:d,url:'https://test.example/'+i,source:'Källa '+i,direct:true,...extra});
 const official=make('Cam Abbott förlänger med Färjestad till 2030',1,'Nytt kontrakt för tränaren.',{club:'Färjestad BK',date:y});
 const duplicates=[
  make('Färjestad förlänger med Cam Abbott efter succén',2),
  make('Klart: Abbott stannar i Färjestad',3,'Cam Abbott blir kvar på ett förlängt kontrakt.'),
  make('Färjestad leder SHL – Cam Abbott förlänger till 2030',4),
  {...official,url:official.url+'?utm_source=feed',type:'archive',direct:false},
 ];
 const distinct=[
  make('Cam Abbott kommenterar Färjestads kontraktsförlängning',5),
  make('Cam Abbott lämnar Färjestad',6),
  make('Färjestad förlänger med Chris Abbott',7),
  make('Cam Abbott förlänger med Färjestad',8,'Ett tidigare besked.',{date:old}),
  make('Färjestad förlänger med Linus Johansson',9),
  make('Färjestad värvar en back',10),
  make('Färjestad förlänger med en sponsor',11),
  make('Färjestad förlänger med Cam Abbott till 2032',12)
 ];
 let result=f.selectNews([official,...duplicates,...distinct],'Färjestad BK','',30);
 const main=result.find(a=>a.url===official.url);
 assert.ok(main);assert.equal(main.related713?.length,3);
 assert.deepEqual(Array.from(main.related713.map(a=>a.url)).sort(),duplicates.slice(0,3).map(a=>a.url).sort());
 for(const a of distinct)assert.ok(result.some(x=>x.url===a.url),a.title);
 assert.equal(result.length,1+distinct.length);
 // Same name, same announcement, different club in all-league feed is not merged.
 const otherClub=make('Rögle förlänger med Cam Abbott',13);
 result=f.clusterNews713([official,otherClub],'','',f.CLUBS);assert.equal(result.length,2);
});
test('7.13: riktiga foton i alla elva snabbval, fotokrediter och kortare matchband',async()=>{
 const h=await(await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 new Script(js);
 const shortcuts=js.slice(js.indexOf('function homeShortcuts79('),js.indexOf('function tonight710('));
 assert.match(shortcuts,/pic.src='\/shortcut\/713\/|pic.src='\/shortcut\/713\/'/);
 assert.match(shortcuts,/Fotokällor/);assert.match(shortcuts,/Mikael Hervestad/);assert.match(shortcuts,/creativecommons.org\/licenses\/by-sa\/4.0/);
 for(const key of ['hockey','news','shirt','stats','media','forum','bell','ticket','fire','globe','goal','outsider']){
  const r=await worker.fetch(req('/shortcut/713/'+key+'.webp'));assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal(Buffer.from(await r.arrayBuffer()).subarray(8,12).toString(),'WEBP');
 }
 assert.equal((await worker.fetch(req('/shortcut/713/invalid.webp'))).status,404);
 assert.match(h,/\.band \.fixture\{padding:2px 4px/);assert.match(h,/\.glow9:before\{animation:orbit9 1.65s linear 1\}/);assert.match(js,/clearTimeout\(glowTimer713\)/);
 assert.match(js,/Fler källor \(/);
});
test('7.13: bevakningar skickar inte en ny notis när samma händelse byter huvudkälla',async()=>{
 const h=await(await worker.fetch(req('/'))).text(),diff=Function(h.slice(h.indexOf('function diff14'),h.indexOf('const cache14'))+';return diff14')();
 const a={url:'https://a',title:'Cam Abbott förlänger'},b={url:'https://b',title:'Abbott stannar'};
 let first=diff(null,[a]);assert.equal(first.updates.length,0);
 let second=diff(first.seen,[{...b,related713:[a]}]);assert.equal(second.updates.length,0);
 let third=diff(second.seen,[{...a,related713:[b]}]);assert.equal(third.updates.length,0);
});

test('7.14: nyhetskoden som levereras till webbläsaren är helt fristående från Workers bundler',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 const cluster=js.slice(js.indexOf('function clusterNews713('),js.indexOf('function selectNews('));
 assert.ok(cluster.length>2000);assert.doesNotMatch(cluster,/\b__name\s*\(/);
 new Script(js);
 const code=js.slice(js.indexOf('const CLUBS='),js.indexOf(';const defaultTeams='))+';'+js.slice(js.indexOf('function words('),js.indexOf('function parseArchiveRSS('));
 const f=new Script(code+';({selectNews,CLUBS})').runInNewContext({URL});
 const d=new Date().toISOString();
 const stories=[{title:'Färjestad förlänger med Cam Abbott',date:d,source:'Klubben',club:'Färjestad BK',url:'https://test.example/1',description:'Tränarens kontrakt förlängs.',direct:true},{title:'Cam Abbott stannar i Färjestad',date:d,source:'Tidningen',url:'https://test.example/2',description:'Tränaren förlänger kontraktet.',direct:true},{title:'Färjestad inför nästa match',date:d,source:'Klubben',club:'Färjestad BK',url:'https://test.example/3',description:'',direct:true}];
 const grouped=f.selectNews(stories,'Färjestad BK','',7);
 assert.equal(grouped.length,2);assert.ok(grouped.some(a=>a.related713?.length===1));
});
test('7.14: om grupperingen kastar ett fel bevaras nyheterna med grundläggande dubblettfilter',async()=>{
 const h=await(await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 const code=js.slice(js.indexOf('const CLUBS='),js.indexOf(';const defaultTeams='))+';'+js.slice(js.indexOf('function words('),js.indexOf('function parseArchiveRSS('));
 const f=new Script(code+';clusterNews713=()=>{throw Error("simulerat grupperingsfel")};({selectNews})').runInNewContext({URL,console:{warn(){}}});
 const d=new Date().toISOString(),base={title:'Färjestad inför matchen',date:d,club:'Färjestad BK',source:'Klubben',url:'https://test.example/a',description:'',direct:true};
 const rows=f.selectNews([base,{...base,url:'https://test.example/b'},{...base,title:'Färjestad värvar en forward',url:'https://test.example/c'}],'Färjestad BK','',7);
 assert.equal(rows.length,2);
 assert.match(js,/const items=selectNews\(d.results,team,q,days,scope\),stage=document.createDocumentFragment\(\)/);
 assert.match(js,/p.replaceChildren\(stage\)/);
});
test('7.14: separata oddsetiketter, bredare kort och luft runt AI',async()=>{
 const h=await(await worker.fetch(req('/'))).text();
 assert.match(h,/\.band \.miniOdds button\{display:grid;grid-template-columns:15px minmax\(0,1fr\)/);
 assert.match(h,/\.band \.miniOdds button small\{display:grid;place-items:center/);
 assert.match(h,/\.band \.game9\{width:50%;flex:0 0 50%/);
 assert.match(h,/main:has\(>\.hero\.search61\)\{padding-top:20px\}/);
 assert.match(h,/main>\.hero\.search61\{margin-top:0;margin-bottom:18px\}/);
});

test('7.15: extra utrymme kring AI och bildkort samt diskret tryckanimation',async()=>{
 const h=await (await worker.fetch(req('/'))).text();
 assert.match(h,/main:has\(>\.hero\.search61\)\{padding-top:27px\}/);
 assert.match(h,/main>\.hero\.search61\{margin-top:0;margin-bottom:25px\}/);
 assert.match(h,/\.shortcuts79\{row-gap:8px;column-gap:7px\}/);
 assert.match(h,/\.shortcuts79 \.photo711\.tap715\{animation:shortcutTap715 \.19s ease-out both\}/);
 assert.match(h,/const b=btn\(grid,'',\(\)=>tapShortcut715\(b,action\)\)/);
 const js=h.match(/<script>([\s\S]*?)<\/script>/)[1],snippet=js.slice(js.indexOf('function tapShortcut715('),js.indexOf('function homeShortcuts79('));
 let reduce=false,clock=[],count=0;
 const run=Function('matchMedia','setTimeout',snippet+';return tapShortcut715')(()=>({matches:reduce}),(f,t)=>clock.push({f,t}));
 const cls=new Set(),button={isConnected:true,classList:{contains:k=>cls.has(k),add:k=>cls.add(k),remove:k=>cls.delete(k)}};
 const doIt=()=>count++;
 run(button,doIt);run(button,doIt);assert.equal(count,0);assert.equal(clock.length,1);assert.equal(clock[0].t,190);assert.ok(cls.has('tap715'));clock.shift().f();assert.equal(count,1);assert.equal(cls.size,0);
 reduce=true;run(button,doIt);assert.equal(count,2);assert.equal(clock.length,0);
 reduce=false;run(button,doIt);button.isConnected=false;clock.shift().f();assert.equal(count,2);
});

test('7.16: kompakta odds med tydliga etiketter och större matchinformation',async()=>{
 const h=await (await worker.fetch(req('/'))).text();
 assert.match(h,/\.band \.fixture \.row\{gap:4px;font-size:12px;min-height:23px\}/);
 assert.match(h,/\.band \.fixture \.row img\{width:22px;height:22px\}/);
 assert.match(h,/\.band \.miniOdds:not\(\[hidden\]\)\{width:calc\(100% - 6px\);max-width:170px/);
 assert.match(h,/\.band \.miniOdds button\{grid-template-columns:12px auto;justify-content:center;gap:3px;padding:1px 2px;min-height:19px/);
 assert.match(h,/\.band \.miniOdds button small\{width:12px;min-height:13px;font-size:9px/);
 assert.match(h,/\.band \.miniOdds button span\{font-size:10\.5px;font-weight:700\}/);
 assert.match(h,/\.band \.miniOdds:has\(button:nth-of-type\(2\):last-child\)\{max-width:116px/);
 const j=h.match(/<script>([\s\S]*?)<\/script>/)[1],paint=j.slice(j.indexOf('function paint9()'),j.indexOf('async function prices9('));
 assert.match(paint,/betInfo\(match,price,l,v\)/);
 assert.match(paint,/E\('small',l,b\);E\('span',v.toFixed\(2\)/);
});

test('7.17: neutral oddsvisning, forumregler och webbsidor för integritet/radering',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 new Script(js);
 assert.doesNotMatch(js,/https:\/\/(?:spela\.svenskaspel\.se|www\.unibet\.se)|shlBetURL|unibet12/);
 assert.match(js,/function betInfo\(g,x,label,val\)\{\s+let dialog/);
 assert.match(js,/price.name\+' · 18\+'/);
 assert.match(js,/rulesPayload717\(\{action:'post',nick:nick.value,body:msg.value\}\)/);
 assert.match(js,/rulesPayload717\(\{action,nick:name.value\}\)/);
 assert.match(js,/data=rulesPayload717\(data\)/);
 assert.match(js,/const permitted=rulesPayload717\(p\)/);
 for(const [path,title] of [['/forumregler','Forumregler'],['/integritet','Integritetsinformation'],['/radera-konto','Radera konto']]){
   const page=await worker.fetch(req(path));assert.equal(page.status,200);const body=await page.text();assert.ok(body.includes('<h1>'+title+'</h1>'));assert.equal(page.headers.get('cache-control'),'no-store')
 }
 const deleted=await (await worker.fetch(req('/radera-konto'))).text();assert.match(deleted,/href="\/#konto"/);
 let confirmCount=0,accepted=false,stored='';
 const code=js.slice(js.indexOf('function rulesPayload717('),js.indexOf('function legalLink717('));
 const rules=Function('localStorage','confirm',code+';return rulesPayload717')({getItem:()=>stored,setItem:(k,v)=>stored=v},()=>{confirmCount++;return accepted});
 assert.equal(rules({action:'post',body:'Hej'}),null);
 assert.equal(rules({action:'vote'}).action,'vote');
 accepted=true;assert.equal(rules({action:'post'}).rulesVersion,'2026-12-22b');
 assert.equal(rules({action:'register25'}).rulesVersion,'2026-12-22b');assert.equal(confirmCount,2)
});
test('7.17: saknat eller gammalt godkännande stoppas innan inlägg eller profil sparas',async()=>{
 const env={FORUM:{get(){throw Error('ingen lagring ska anropas')},idFromName(){throw Error('ingen lagring ska anropas')}}};
 for(const [action,version] of [['post',undefined],['register25','2026-12-22']]){
  const r=await worker.fetch(new Request('https://example.test/api/forum?team=Grupper',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json',cookie:'__Host-fan='+crypto.randomUUID()},body:JSON.stringify({action,rulesVersion:version})}),env);
  assert.equal(r.status,403);assert.match((await r.json()).error,/Godkänn/)
 }
});

test('7.17 biljettrevision: privat vidareförsäljning är tillåten i regler, bekräftelse och biljettvy',async()=>{
 const h=await (await worker.fetch(req('/'))).text();
 assert.match(h,/Du får köpa och sälja egna matchbiljetter här/);
 assert.match(h,/Du får köpa och sälja egna matchbiljetter i biljettforumet/);
 assert.match(h,/Du kan också lägga ut egna biljetter till försäljning i forumet/);
 assert.doesNotMatch(h,/Biljetter ska hanteras via officiella överlåtelsekanaler|Köp och försäljning sker hos leverantören, inte i Insider/);
 const terms=await (await worker.fetch(req('/forumregler'))).text();
 assert.match(terms,/Privatpersoner får köpa och sälja sina egna oanvända matchbiljetter/);
 assert.match(terms,/SHL Insider hanterar inga betalningar och verifierar inte biljetter/);
 assert.doesNotMatch(terms,/Använd endast klubbens/);
});

import {BUDGET_ROOM718,budgetLedger718,budgetPolicy718,reserve718} from './safety718.js';

test('7.18: global durable daily, minute, monthly and per-client budget; denied calls not counted',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE apiBudget718(bucket TEXT PRIMARY KEY,expires INTEGER,n INTEGER)');
 const run=(q,...args)=>db.prepare(q).all(...args);
 const now=Date.UTC(2026,11,22,12,0,1),client='a'.repeat(64),other='b'.repeat(64);
 const check=(kind,at=now,options={})=>budgetLedger718(run,{kind,client,...options},at).status;
 assert.equal(budgetPolicy718('odds',now,'')[0].limit,500);
 assert.equal(check('odds',now,{daily:2}),200);
 assert.equal(check('odds',now,{daily:2}),200);
 assert.equal(check('odds',now,{daily:2}),429);
 assert.equal(db.prepare("SELECT n FROM apiBudget718 WHERE bucket LIKE 'odds:day:%'").get().n,2);
 assert.equal(check('odds',now+86400000,{daily:2}),200);
 assert.equal(check('odds',now+86400000,{daily:20,monthly:1}),200);
 assert.equal(check('odds',now+2*86400000,{daily:20,monthly:1}),429);
 assert.equal(check('odds',Date.UTC(2027,0,1),{daily:20,monthly:1}),200);
 const later=Date.UTC(2027,0,2,12);
 for(let i=0;i<12;i++) assert.equal(check('cloudAI',later),200);
 assert.equal(check('cloudAI',later),429);
 assert.equal(check('cloudAI',later,{client:other}),200);
 assert.equal(check('cloudAI',later+600000),200);
 db.close();
});

test('7.18: odds cache hits do not reserve budget or fetch provider; unavailable guard fails closed',async()=>{
 const fetchOld=globalThis.fetch,cacheOld=globalThis.caches;
 const cache=new Map();let calls=0,reservations=0,broken=false;
 globalThis.caches={default:{match:async r=>cache.get(r.url)?.clone(),put:async(r,v)=>{cache.set(r.url,v.clone())}}};
 globalThis.fetch=async u=>{assert.match(String(u),/api\.the-odds-api\.com/);calls++;return Response.json([{home_team:'Färjestad BK',away_team:'Brynäs IF',commence_time:'2030-01-01T00:00:00Z',bookmakers:[{markets:[{key:'h2h',outcomes:[{name:'Färjestad BK',price:2.1}]}]}]}])};
 const env={ODDS_API_KEY:'fake-for-test-only',INSIDER_ODDS_DAILY:'500',FORUM:{idFromName(t){assert.equal(t,BUDGET_ROOM718);return t},get(){return{fetch:async(u,o)=>{const p=JSON.parse(o.body);assert.equal(p.team,BUDGET_ROOM718);assert.equal(p.payload.kind,'odds');assert.equal(p.payload.daily,500);reservations++;if(broken)throw Error('down');return Response.json({ok:true})}}}}};
 try{
  const path='https://cache-test718.test/api/odds?region=se';
  const a=await(await worker.fetch(new Request(path),env)).json();assert.equal(a.games.length,1);
  const b=await(await worker.fetch(new Request(path),env)).json();assert.equal(b.games.length,1);assert.equal(calls,1);assert.equal(reservations,1);
  const denied=await worker.fetch(new Request(path,{headers:{origin:'https://external.test'}}),env);assert.equal(denied.status,403);assert.equal(calls,1);
  broken=true;
  const c=await(await worker.fetch(new Request('https://guard-test718.test/api/odds?region=se'),env)).json();assert.match(c.error,/API-skyddet/);assert.equal(calls,1);assert.equal(reservations,2);
 }finally{globalThis.fetch=fetchOld;if(cacheOld===undefined)delete globalThis.caches;else globalThis.caches=cacheOld}
});

test('7.18: persistent budget goes through the internal object, external callers cannot invoke it',async()=>{
 const db=new DatabaseSync(':memory:'),room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}});
 const env={INSIDER_WORKERS_AI_DAILY:'1',FORUM:{idFromName:t=>t,get:t=>({fetch:(u,o)=>room.fetch(new Request(u,o))})}};
 const request=new Request('https://example.test/api/ask',{headers:{'CF-Connecting-IP':'192.0.2.1'}});
 assert.equal(await reserve718(request,env,'cloudAI'),null);
 const block=await reserve718(request,env,'cloudAI');assert.equal(block.status,429);assert.match((await block.json()).error,/AI-anropsgräns/);
 const publicRequest=new Request('https://example.test/api/forum?team=Grupper',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json'},body:JSON.stringify({action:'budget718',kind:'cloudAI',daily:99999})});
 assert.equal((await worker.fetch(publicRequest,env)).status,403);
 const guestRequest=new Request('https://example.test/api/forum?team=Grupper',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json',cookie:'__Host-fan='+crypto.randomUUID()},body:JSON.stringify({action:'budget718',kind:'cloudAI',daily:99999})});
 assert.equal((await worker.fetch(guestRequest,env)).status,400);
 db.close();
});

test('7.18: moderator queue includes all clubs, filters, correct team for actions and no stored credentials',async()=>{
 const r=await worker.fetch(req('/moderator'),{MODERATOR_SECRET:'secret-never-in-html'});
 const h=await r.text();new Script(h.match(/<script>([\s\S]*?)<\/script>/)[1]);
 assert.equal(r.headers.get('cache-control'),'no-store');
 assert.doesNotMatch(h,/secret-never-in-html|localStorage|sessionStorage/);
 assert.match(h,/Alla lag och grupper/);assert.match(h,/Öppna ärenden/);assert.match(h,/Häv avstängning/);
 assert.match(h,/request718\(item.club,item.ticket,decision,credential\)/);
 for(const team of [...teams,'Grupper'])assert.ok(h.includes(team),team);
});

test('7.19: konton stängda utan lanseringsval; pilot begränsar skapande, verifiering och sessioner',async()=>{
 const {handleAccount712,accountMode712,identity712}=await import('./auth712.js');
 const project='insider-test',email='pilot@example.test',other='other@example.test',password='test-password-123';
 const providers=[],prev=globalThis.fetch;
 const jwt=uid=>['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:uid,exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'test'].join('.');
 let verified=false,mail=email;
 const tok=jwt('uid'),ref='refresh-token';
 const base={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FORUM:{idFromName:t=>t,get:()=>({fetch:async()=>new Response('ok')})}};
 const env={...base,FIREBASE_PILOT_EMAIL:email};
 const account=(config,action,fields={},cookie='')=>handleAccount712(new Request('https://example.test/api/account',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json',cookie},body:JSON.stringify({action,...fields})}),config,async()=>{});
 globalThis.fetch=async (url,options)=>{
  const endpoint=String(url).split('?')[0];providers.push(endpoint);
  if(endpoint.endsWith('accounts:signUp')||endpoint.endsWith('accounts:signInWithPassword'))return Response.json({idToken:tok,refreshToken:ref});
  if(endpoint.endsWith('accounts:lookup'))return Response.json({users:[{localId:'uid',email:mail,emailVerified:verified}]});
  if(endpoint.endsWith('accounts:sendOobCode')){const b=JSON.parse(options.body);assert.ok(['VERIFY_EMAIL','PASSWORD_RESET'].includes(b.requestType));return Response.json({email})}
  if(endpoint.endsWith('/v1/token'))return Response.json({id_token:tok,refresh_token:ref});
  throw Error('unexpected provider call');
 };
 try{
  assert.equal(accountMode712(base),'disabled');
  assert.equal(accountMode712(env),'pilot');
  assert.equal(accountMode712({...base,FIREBASE_PUBLIC_ACCOUNTS:'1'}),'public');
  assert.deepEqual(await(await account(base,'session')).json(),{available:false,signedIn:false});
  assert.deepEqual(await(await account(env,'session')).json(),{available:true,signedIn:false,pilot:true});
  for(const action of ['signup','login','resend'])assert.equal((await account(env,action,{email:other,password})).status,403);
  const x=await account(env,'reset',{email:other});assert.equal(x.status,200);
  assert.equal(providers.length,0);
  const signup=await account(env,'signup',{email,password});
  assert.equal(signup.status,200);assert.equal(signup.headers.getSetCookie().length,0);
  assert.ok(providers.some(u=>u.endsWith('accounts:signUp')));
  assert.equal((await account(env,'login',{email,password})).status,403);
  assert.equal((await account(env,'resend',{email,password})).status,200);
  const reset=await account(env,'reset',{email});
  assert.deepEqual(await reset.json(),await x.json());
  verified=true;
  const r=await account(env,'login',{email,password});assert.equal(r.status,200);
  const cookies=r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
  assert.deepEqual(await r.json(),{available:true,signedIn:true,pilot:true,email});
  const refresh=await account(env,'session',{},'__Host-insiderRefresh='+ref);
  assert.equal((await refresh.json()).signedIn,true);assert.equal(refresh.headers.getSetCookie().length,2);
  assert.ok(providers.some(u=>u.endsWith('/v1/token')));
  mail=other;
  assert.equal((await(await account(env,'session',{},cookies)).json()).signedIn,false);
  assert.equal((await identity712(new Request('https://example.test/api/forum',{headers:{cookie:cookies}}),env)).state,'expired');
  const health=await(await worker.fetch(req('/api/health'),env)).json();
  assert.equal(health.accountMode,'pilot');assert.doesNotMatch(JSON.stringify(health),/pilot@example/);
 }finally{globalThis.fetch=prev}
});

test('7.20: rankat spel kräver gästprofil, verifierar score server-side och avvisar andras omgångar',async()=>{
 const {createHockey720}=await import('./hockeyEngine720.js');
 const db=new DatabaseSync(':memory:'),oldNow=Date.now;
 let now=Date.now();Date.now=()=>now;
 const room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}});
 const env={FORUM:{idFromName:t=>t,get:t=>({fetch:(u,o)=>room.fetch(new Request(u,o))})}};
 const forum=(cookie,payload)=>worker.fetch(new Request('https://example.test/api/forum?team=Grupper',{method:payload?'POST':'GET',headers:{origin:'https://example.test','content-type':'application/json',cookie,'cf-connecting-ip':'127.0.0.1'},body:payload?JSON.stringify(accepted717(payload)):undefined}),env);
 const hockey=(cookie,payload,origin='https://example.test')=>worker.fetch(new Request('https://example.test/api/hockey-score',{method:payload?'POST':'GET',headers:{origin,'content-type':'application/json',cookie,'cf-connecting-ip':'127.0.0.1'},body:payload?JSON.stringify(payload):undefined}),env);
 const getCookie=r=>r.headers.get('set-cookie').split(';')[0];
 const play=(seed,goal)=>{const e=createHockey720(seed),g=e.g,moves=[];for(let i=0;i<15&&g.phase!=='over'&&g.goals<goal;i++){
  const aim=g.keeper>180?110:250;assert.ok(e.action('s',aim,850));moves.push([g.tick,'s',aim,850]);while(g.phase!=='result')e.step();if(g.goals>=goal)break;while(g.phase!=='ready'&&g.phase!=='over')e.step();for(let n=0;n<18;n++)e.step()
 }return {tick:g.tick,moves,goals:g.goals,assists:g.assists}};
 try{
  assert.equal((await(await hockey('',{op:'start',team:'FBK'})).json()).ranked,false);
  assert.equal((await hockey('',{op:'start',team:'FBK'},'https://evil.test')).status,403);
  const a=getCookie(await forum('')),b=getCookie(await forum(''));
  assert.equal((await forum(a,{action:'register25',nick:'Puckkung'})).status,200);
  assert.equal((await forum(b,{action:'register25',nick:'Bortaspelare'})).status,200);
  const started=await(await hockey(a,{op:'start',team:'FBK'})).json();
  assert.equal(started.ranked,true);assert.equal(started.profile,'Puckkung');assert.ok(started.run);assert.equal(started.personal,null);
  assert.equal((await hockey(b,{op:'save',run:started.run,tick:1,moves:[]})).status,409);
  const fake=await(await hockey(a,{op:'save',run:started.run,tick:1,moves:[],goals:99999})).json();
  assert.equal(fake.goals,0);assert.equal(fake.personal,null);assert.equal(fake.leaders.length,0);
  assert.equal((await hockey(a,{op:'save',run:started.run,tick:43200,moves:[]})).status,400);
  const valid=play(started.seed,1);assert.equal(valid.goals,1);now+=20000;
  const saved=await(await hockey(a,{op:'save',run:started.run,tick:valid.tick,moves:valid.moves})).json();
  assert.equal(saved.newPersonal,true);assert.equal(saved.newHighscore,true);assert.equal(saved.personal.goals,1);assert.equal(saved.leaders[0].nick,'Puckkung');
  assert.equal((await(await hockey('',null)).json()).leaders[0].goals,1);
  assert.equal((await(await hockey(b,null)).json()).personal,null);
  assert.equal((await(await hockey(a,{op:'save',run:started.run,tick:valid.tick,moves:valid.moves})).json()).newPersonal,false);
  const fresh=await(await hockey(a,{op:'start',team:'FBK'})).json(),next=play(fresh.seed,2);assert.ok(next.goals>=1);
  now+=20000;
  const best=await(await hockey(a,{op:'save',run:fresh.run,tick:next.tick,moves:next.moves})).json();assert.equal(best.personal.goals,next.goals);
  assert.equal((await forum(a,{action:'resign25'})).status,200);
  assert.equal((await(await hockey('',null)).json()).leaders.length,0);
  assert.equal((await hockey(a,{op:'save',run:fresh.run,tick:next.tick,moves:next.moves})).status,403);
 }finally{Date.now=oldNow;db.close()}
});

test('7.20: levererad spelvy accepterar pekning, pass och visar verifierat nytt rekord',async()=>{
 const {HOCKEY_ENGINE_SOURCE720}=await import('./hockeyEngineSource720.js'),{replayHockey720}=await import('./hockeyScores720.js');
 const js=page66.match(/<script>([\s\S]*?)<\/script>/)[1],game=js.slice(js.indexOf('function shoot21('),js.indexOf('function rulesPayload717('));
 let time=0,raf=null,doc={activeElement:null,hidden:false},savedResult=null;
 const make=(tag,txt='')=>({
  tag,textContent:txt,children:[],dataset:{},isConnected:true,hidden:false,append(x){this.children.push(x)},replaceChildren(){this.children=[]},get childNodes(){return this.children},
  focus(){doc.activeElement=this},getContext(){return new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})})},
  getBoundingClientRect(){return {top:0,bottom:224,width:360,height:224,left:0}},setPointerCapture(){}
 });
 const host=make('section'),seed=0x76543210,run='00000000-0000-4000-8000-000000000001';
 const e=(tag,t,parent)=>{const x=make(tag,t);parent.append(x);return x},button=(p,t,fn)=>{const b=e('button',t,p);b.onclick=fn;return b};
 const base={profile:'Testpucken',personal:null,leaders:[]};
 const api=async(url,o)=>{if(!o?.body)return Response.json(base);const p=JSON.parse(o.body);
  if(p.op==='start')return Response.json({...base,ranked:true,run,seed});
  if(p.op==='save'){const r=replayHockey720(seed,p.moves,p.tick);assert.ok(r);assert.ok(r.goals>0);savedResult=r;
    return Response.json({...base,personal:{goals:r.goals,assists:r.assists},leaders:[{nick:'Testpucken',team:'FBK',goals:r.goals,assists:r.assists}],goals:r.goals,assists:r.assists,newPersonal:true,newHighscore:true});
  }
  throw Error('unexpected api');
 };
 Function('host','E','btn','clear','TEAMS','document','innerHeight','requestAnimationFrame','cancelAnimationFrame','performance','localStorage','fetch','nav22','confirm',HOCKEY_ENGINE_SOURCE720+'\n'+game+'\nshoot21(host,"FBK");')(host,e,button,x=>x.replaceChildren(),{FBK:['005038','e7c56d']},doc,800,f=>{raf=f;return 1},()=>{}, {now:()=>time},{},api,()=>{},()=>true);
 const find=(node,p)=>p(node)?node:node.children.map(x=>find(x,p)).find(Boolean);
 const play=find(host,x=>x.tag==='button'&&x.textContent==='Starta · topplista');
 await play.onclick();
 const cv=find(host,x=>x.tag==='canvas');
 function advance(n){for(let i=0;i<n;i++){time+=17;raf(time)}}
 // Move and pass to nr 26, then tap the open corner for an assist.
 cv.onkeydown({key:'ArrowLeft',shiftKey:true,preventDefault(){}});
 for(let i=0;i<4;i++)cv.onkeydown({key:'ArrowLeft',shiftKey:true,preventDefault(){}});
 advance(25);
 cv.onkeydown({key:'3',preventDefault(){}});
 cv.onpointerdown({isPrimary:true,clientX:248,clientY:28,pointerId:1});
 advance(150);
 await new Promise(r=>setImmediate(r));
 assert.ok(savedResult?.goals>=1);
 assert.ok(find(host,x=>String(x.textContent).includes('NY HIGHSCORE!')));
 assert.ok(find(host,x=>String(x.textContent).includes('Testpucken · FBK')));
});

test('Drift: verifieringsmejl kan misslyckas efter ett lyckat konto; användaren kan skicka om',async()=>{
 const {handleAccount712}=await import('./auth712.js');
 const old=globalThis.fetch,project='insider-test',email='pilot@example.test',password='password-test1';
 const env={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PILOT_EMAIL:email,FORUM:{idFromName:t=>t,get:()=>({fetch:async()=>new Response('ok')})}};
 let mailFails=true,created=0,sent=0;
 globalThis.fetch=async (url,opt)=>{
  const path=String(url).split('?')[0];
  if(path.endsWith(':signUp')){created++;return Response.json({idToken:'fake-id',refreshToken:'fake-token'})}
  if(path.endsWith(':signInWithPassword'))return Response.json({idToken:'fake-id',refreshToken:'fake-token'});
  if(path.endsWith(':sendOobCode')){sent++;return mailFails?Response.json({error:{message:'TOO_MANY_ATTEMPTS_TRY_LATER'}},{status:429}):Response.json({email})}
  throw Error('unexpected provider call');
 };
 const call=action=>handleAccount712(new Request('https://example.test/api/account',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json'},body:JSON.stringify({action,email,password})}),env,async()=>{});
 try{
  const result=await call('signup'),data=await result.json();assert.equal(result.status,200);assert.equal(data.verificationPending,true);assert.match(data.message,/Kontot skapades, men verifieringsmejlet kunde inte skickas/);assert.equal(result.headers.getSetCookie().length,0);
  assert.equal((await call('resend')).status,429);
  mailFails=false;const retry=await call('resend');assert.equal(retry.status,200);assert.equal((await retry.json()).verificationPending,true);assert.equal(retry.headers.getSetCookie().length,0);assert.equal(created,1);assert.equal(sent,3);
 }finally{globalThis.fetch=old}
});

test('Drift: medlemskap återhämtar nätverksfel och serialiserar sessioner före in- och utloggning',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 const start=js.indexOf('let account712='),end=js.indexOf('function accountPage712(',start),requests=[];let cookie='';
 const context={AbortSignal,Date,JSON,fetch:(_,options)=>new Promise(resolve=>{const action=JSON.parse(options.body).action;requests.push({action,respond:(body,newCookie)=>{if(newCookie!==undefined)cookie=newCookie;resolve(body)}})})};
 const f=new Script(js.slice(start,end)+';({syncAccount712,accountRequest712,info:()=>({account712,accountError712}),apply:d=>account712=d})').runInNewContext(context);
 const tick=()=>new Promise(r=>setImmediate(r));
 let loading=f.syncAccount712();await tick();requests.shift().respond(new Response('bad response',{status:503}));await loading;
 assert.match(f.info().accountError712,/svarar inte/);assert.equal(f.info().account712.available,false);
 loading=f.syncAccount712();await tick();requests.shift().respond(Response.json({available:true,signedIn:false,pilot:true}));await loading;
 assert.equal(f.info().accountError712,'');assert.equal(f.info().account712.pilot,true);
 loading=f.syncAccount712();await tick();const login=f.accountRequest712('login',{email:'test@example.test',password:'fake-password'});await tick();
 assert.deepEqual(requests.map(r=>r.action),['session']);
 requests.shift().respond(Response.json({available:true,signedIn:false}),'');await loading;await tick();
 assert.deepEqual(requests.map(r=>r.action),['login']);
 requests.shift().respond(Response.json({available:true,signedIn:true,email:'test@example.test'}),'token-new');f.apply(await login);
 assert.equal(f.info().account712.signedIn,true);assert.equal(cookie,'token-new');
 loading=f.syncAccount712();await tick();const logout=f.accountRequest712('logout');await tick();
 assert.deepEqual(requests.map(r=>r.action),['session']);
 requests.shift().respond(Response.json({available:true,signedIn:true,email:'test@example.test'}),'token-refreshed');await loading;await tick();
 assert.deepEqual(requests.map(r=>r.action),['logout']);
 requests.shift().respond(Response.json({available:true,signedIn:false}),'');f.apply(await logout);
 assert.equal(cookie,'');assert.equal(f.info().account712.signedIn,false);assert.equal(f.info().accountError712,'');
 assert.match(js,/Kontrollerar medlemskap…/);assert.match(js,/Kontot är tillfälligt otillgängligt/);assert.match(js,/email.value=emailDraft/);
});

test('Drift: matchbandet hämtar inte odds på andra flikar; reseinformation hämtas först när den öppnas',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 const start=js.indexOf('let checked=0,scheduledAt=0;'),end=js.indexOf('\n}',start),wrap={hidden:true};let matches=0,odds=0,time=1,interval;
 new Script(js.slice(start,end)).runInNewContext({wrap,document:{hidden:false,addEventListener(){}},Date:{now:()=>time,parse:Date.parse},quotes9:null,update:()=>matches++,prices9:()=>odds++,setInterval:f=>{interval=f}});
 assert.equal(matches,0);assert.equal(odds,0);
 wrap.hidden=false;wrap.refresh721();assert.equal(matches,1);assert.equal(odds,1);
 interval();assert.equal(matches,1);assert.equal(odds,1);
 wrap.hidden=true;time+=600000;interval();assert.equal(matches,1);assert.equal(odds,1);
 wrap.hidden=false;wrap.refresh721();assert.equal(matches,2);assert.equal(odds,2);
 assert.match(js,/trip.ontoggle=\(\)=>\{if\(trip.open&&trip.children.length===1\)nextGame\(future\[0\],trip\)\}/);
 assert.match(js,/pic.loading='lazy';pic.src='\/shortcut\/713\//);
});

test('Drift: moderatorn behöver rätt nyckel och ett beslut påverkar bara valt lags forum',async()=>{
 const rooms=new Map(),key='test-key-'.repeat(5);
 const env={MODERATOR_SECRET:key,FORUM:{idFromName:t=>t,get:t=>{
  if(!rooms.has(t)){const db=new DatabaseSync(':memory:'),room=new HockeyForum({storage:{sql:{exec(q,...args){if(q.startsWith('CREATE'))return db.exec(q);return {toArray:()=>db.prepare(q).all(...args)}}}}});rooms.set(t,{db,fetch:(u,o)=>room.fetch(new Request(u,o))})}
  return rooms.get(t)
 }}};
 const call=(team,cookie='',data,secret)=>worker.fetch(new Request('https://example.test/api/forum?team='+encodeURIComponent(team),{method:data?'POST':'GET',headers:{origin:'https://example.test','content-type':'application/json',cookie,...(secret?{authorization:'Bearer '+secret}:{})},body:data?JSON.stringify(accepted717(data)):undefined}),env);
 const A='Färjestad BK',B='Frölunda HC';
 const cookie=async()=> (await call(A)).headers.get('set-cookie').split(';')[0];
 try{
  const author=await cookie(),reader=await cookie();
  for(const team of [A,B]){
   const p={action:'post',topic:'Matchsnack',nick:'Test',body:'Testinlägg i '+team};assert.equal((await call(team,author,p)).status,200);
   assert.equal((await call(team,reader,{action:'flag',id:1,reason:'Test'})).status,200);
  }
  assert.equal((await call(A,'',{action:'moderate'},'wrong')).status,403);
  const a=await(await call(A,'',{action:'moderate'},key)).json(),b=await(await call(B,'',{action:'moderate'},key)).json();
  assert.equal(a.reports.length,1);assert.equal(b.reports.length,1);
  assert.equal((await call(A,'',{action:'moderate',ticket:a.reports[0].ticket,decision:'remove'},key)).status,200);
  assert.equal((await(await call(A,author)).json()).posts.length,0);
  assert.equal((await(await call(B,author)).json()).posts.length,1);
  assert.equal((await(await call(B,'',{action:'moderate'},key)).json()).reports[0].state,'open');
 }finally{for(const r of rooms.values())r.db.close()}
});

test('Kontot: Min forumprofil öppnar egen dialog, hämtar och sparar namnet utan forumnavigering',async()=>{
 const h=await (await worker.fetch(req('/'))).text(),js=h.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.match(js,/btn\(actions,'Min forumprofil',openForumProfile722,true\)/);
 assert.doesNotMatch(js,/btn\(actions,'Öppna forumprofil',\(\)=>nav22\('Forum'\)/);
 let calls=[],stored='Iskungen';
 const all=(root,match)=>[...(match(root)?[root]:[]),...root.children.flatMap(n=>all(n,match))];
 const make=(tag,text='',parent)=>{const n={tag,textContent:text,children:[],isConnected:true,open:false,setAttribute(){},showModal(){this.open=true},close(){this.open=false;this.onclose?.()},remove(){this.isConnected=false;if(parent)parent.children=parent.children.filter(x=>x!==this)},reportValidity(){return true},querySelector(selector){return all(this,el=>el.tag==='dialog'&&selector==='dialog.profile722'&&el.className?.includes('profile722')||selector.startsWith('.')&&el.className?.split(' ').includes(selector.slice(1)))[0]||null}};parent?.children.push(n);return n};
 const body=make('body'),email='test@example.test',session={signedIn:true,available:true,email};
 const ctx={document:{body,querySelector:s=>body.querySelector(s)},E:make,row:p=>make('div','',p),btn:(p,t,action)=>{const b=make('button',t,p);b.onclick=action;return b},text:(p,t)=>make('p',t,p),clear:p=>p.children=[],account712:session,accountError712:'',localStorage:{},syncAccount712:async()=>session,
  rulesPayload717:p=>({...p,rulesVersion:'2026-12-22b'}),
  accountRequest712:async(action,fields)=>{calls.push({action,fields});if(fields.nick)stored=fields.nick;return {...session,nick:stored}},
  nav22:()=>{throw Error('Profilen ska inte navigera till forumet')}
 };
 const begin=js.indexOf('function openForumProfile722('),end=js.indexOf('function accountPage712(',begin);
 const open=new Script(js.slice(begin,end)+';openForumProfile722').runInNewContext(ctx);open();
 await new Promise(setImmediate);
 const dialog=body.children[0];assert.equal(dialog.open,true);
 assert.equal(all(dialog,n=>n.tag==='h2')[0].textContent,'Min forumprofil');
 const input=all(dialog,n=>n.tag==='input')[0];assert.equal(input.value,'Iskungen');
 input.value='Puckkung';await all(dialog,n=>n.tag==='form')[0].onsubmit({preventDefault(){}});
 assert.equal(stored,'Puckkung');assert.equal(ctx.localStorage.fanName,'Puckkung');
 assert.equal(dialog.querySelector('.profileStatus722').textContent,'Forumprofilen är sparad.');
 assert.deepEqual(JSON.parse(JSON.stringify(calls)),[{action:'forumProfile',fields:{expectedEmail:email}},{action:'forumProfile',fields:{expectedEmail:email,nick:'Puckkung',rulesVersion:'2026-12-22b'}}]);
});


test('7.20: the owner can explicitly configure one verified moderator UID; credentials and cross-origin checks stay separate',async()=>{
 const previous=globalThis.fetch,project='insider-test',uid='uid-moderator',other='uid-member',email='admin@example.test';let verified=true,requests=0;
 const jwt=id=>['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:id,exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'test'].join('.');
 globalThis.fetch=async (url,options)=>{
  assert.match(String(url),/accounts:lookup/);const token=JSON.parse(options.body).idToken;const id=JSON.parse(Buffer.from(token.split('.')[1],'base64url')).sub;
  return Response.json({users:[{localId:id,email,emailVerified:verified}]});
 };
 const env={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PUBLIC_ACCOUNTS:'1',FORUM:{idFromName:t=>t,get:t=>({fetch:async(url,o)=>{requests++;const p=JSON.parse(o.body);assert.equal(p.payload.action,'moderate');return Response.json({reports:[]})}})}};
 const cookie=id=>'__Host-insiderId='+jwt(id);
 const call=(e,c='',origin='https://example.test',body={action:'moderate'})=>worker.fetch(new Request('https://example.test/api/forum?team=Grupper',{method:'POST',headers:{origin,'content-type':'application/json',cookie:c},body:JSON.stringify(body)}),e);
 const session=(e,c)=>worker.fetch(new Request('https://example.test/api/account',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json',cookie:c},body:JSON.stringify({action:'session'})}),e);
 try{
  const admin={...env,MODERATOR_FIREBASE_UID:uid};
  assert.equal((await call(env,cookie(uid))).status,400);
  assert.equal((await call(admin)).status,403);
  assert.equal((await call(admin,cookie(other),'https://example.test',{action:'moderate',admin:true,uid,account712:true})).status,400);
  assert.equal((await call(admin,cookie(uid),'https://attacker.test')).status,403);
  verified=false;assert.equal((await call(admin,cookie(uid))).status,401);verified=true;
  assert.equal(requests,0);
  assert.equal((await call(admin,cookie(uid))).status,200);assert.equal(requests,1);
  assert.equal((await(await session(env,cookie(uid))).json()).moderator,undefined);
  assert.equal((await(await session(admin,cookie(other))).json()).moderator,undefined);
  assert.equal((await(await session(admin,cookie(uid))).json()).moderator,true);
  const h=await (await worker.fetch(req('/moderator'),admin)).text();assert.doesNotMatch(h,/uid-moderator|admin@example.test/);assert.match(h,/credentials:credential\?'omit':'same-origin'/);
 }finally{globalThis.fetch=previous}
});

test('7.20: contact details remain private until explicit publication; no trust statement until valid package fingerprint',async()=>{
 const address='private-contact@example.test',env={INSIDER_PRIVACY_CONTACT:address};
 for(const path of ['/integritet','/radera-konto']){
  const hidden=await worker.fetch(req(path),env);assert.doesNotMatch(await hidden.text(),/private-contact@example\.test/);
  const visible=await worker.fetch(req(path),{...env,INSIDER_PUBLISH_CONTACT:'1'});assert.match(await visible.text(),/private-contact@example\.test/);
  assert.match(visible.headers.get('cache-control'),/no-store/);
 }
 assert.doesNotMatch(await(await worker.fetch(req('/integritet'),{INSIDER_PRIVACY_CONTACT:'<script>bad</script>@example.test',INSIDER_PUBLISH_CONTACT:'1'})).text(),/bad<\/script>/);
 const p='/.well-known/assetlinks.json';
 for(const cfg of [{},{ANDROID_RELEASE_CERT_SHA256:'placeholder'}])assert.equal((await worker.fetch(req(p),cfg)).status,404);
 const fingerprint=Array(32).fill('AB').join(':');
 const r=await worker.fetch(req(p),{ANDROID_RELEASE_CERT_SHA256:fingerprint});assert.equal(r.status,200);assert.deepEqual(await r.json(),[{relation:['delegate_permission/common.handle_all_urls'],target:{namespace:'android_app',package_name:'se.shlinsider.app',sha256_cert_fingerprints:[fingerprint]}}]);
});
