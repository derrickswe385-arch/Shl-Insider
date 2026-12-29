import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {parseDaily738,parseReport738,live738,after738,matchLineupData748,matchLineups748} from './playLive738.js';
import app,{HockeyForum} from './play725.js';
const clubs={'Färjestad BK':['FBK'],'IF Björklöven':['IFB'],'Rögle BK':['RBK']};
const now=Date.parse('2026-12-26T17:39:10Z'),url='https://candidate.example';
const game={matchId:'1110112',id:'1110112',date:'2026-12-26T17:00:00.000Z',home:{name:'Färjestad BK',id:'FBK'},away:{name:'IF Björklöven',id:'IFB'},hs:null,as:null};
const daily=(d='2026-12-26')=>'<table><tr><th>Games By Date</th><th>'+d+'</th></tr><tr><td colspan="4"><a href="/ScheduleAndResults/Overview/20961">SHL</a></td></tr><tr><td>18:00</td><td>Färjestad BK &nbsp;-&nbsp; IF Björklöven</td><td><a href="javascript:openonlinewindow(\'/Game/Events/1110112\',\'\')">&nbsp;</a></td><td>Löfbergs Arena</td></tr><tr><td colspan="4"><a href="/ScheduleAndResults/Overview/987">Other league</a></td></tr><tr><td>18:00</td><td>Färjestad BK - Rögle BK</td><td><a href="/Game/Events/1234567">1 - 0</a></td><td>Test</td></tr></table>';
const report=(status='1st period ended',t='18:38:56',score='1&nbsp;-&nbsp;0')=>'<table><tr><th><h2>Färjestad BK - IF Björklöven</h2></th></tr><tr><td><h3>SHL</h3></td></tr><tr><td class="tdInfoArea" rowspan="4"><div>'+score+'</div><div>(1-0)</div><div>'+status+'</div><div>16:31</div></td></tr><tr><th><h2>Last update:&nbsp;2026-12-26 '+t+'</h2></th></tr></table>';
test('daily match IDs are available before a score, only SHL, date and teams validated',()=>{
 assert.deepEqual(parseDaily738(daily(),'2026-12-26',clubs),[game]);
 assert.throws(()=>parseDaily738(daily(),'2026-12-27',clubs));
});
test('real report shape maps playing, period ended, final; stale/unknown data does not become live',()=>{
 const playing=parseReport738(report('1st period'),game,now);
 assert.equal(playing.phase,'playing');assert.equal(playing.hs,1);assert.equal(playing.as,0);assert.equal(playing.clock,'16:31');assert.equal(playing.period,1);
 assert.equal(parseReport738(report(),game,now).phase,'break');
 assert.equal(parseReport738(report('Final Score'),game,now).phase,'final');
 assert.equal(parseReport738(report('1st period','18:20:00'),game,now).phase,'unknown');
 assert.equal(parseReport738(report('1st period ended','18:10:00'),game,now).phase,'unknown');
 assert.equal(parseReport738(report('1st period','18:38:56','0 - 0'),game,now).hs,0);
 assert.throws(()=>parseReport738(report().replace('Färjestad BK','Rögle BK'),game,now));
});
test('live route validates known clubs and uses only actual timed daily and event reports',async()=>{
 const paths=[];const fetcher=async u=>{paths.push(u);return new Response(u.includes('/Events/')?report():daily())};
 let r=await live738(new Request(url+'/api/match-live?team='+encodeURIComponent('Färjestad BK')),clubs,fetcher,now);
 assert.equal(r.status,200);let d=await r.json();assert.equal(d.games[0].phase,'break');assert.equal(d.games[0].hs,1);assert.equal(d.games[0].matchId,'1110112');assert.ok(paths.every(x=>x.startsWith('https://stats.swehockey.se/')));
 assert.equal((await live738(new Request(url+'/api/match-live?team=invalid'),clubs,fetcher,now)).status,400);
 assert.equal((await app.fetch(new Request(url+'/api/match-live'))).status,403);
});
test('actual forum storage permits the verified period lease only, preserves posts and final window',async()=>{
 const db=new DatabaseSync(':memory:');const sql={exec(q,...args){if(args.length||/^\s*(SELECT|PRAGMA)/i.test(q))return {toArray:()=>db.prepare(q).all(...args)};db.exec(q);return {toArray:()=>[]}}};
 const forum=new HockeyForum({storage:{sql}}),clock=Date.now(),mid='1110999';
 const send=(payload)=>forum.fetch(new Request('https://forum.internal/',{method:'POST',body:JSON.stringify({team:'Färjestad BK',who:'fan-test',bucket:'test',payload})}));
 let r=await send({action:'list',afterMatch79:{id:mid,phase:'break',period:1,breakUntil:clock+25000}});
 assert.equal(r.status,200);let d=await r.json();assert.equal(d.phase,'break');assert.ok(d.closeAt>clock);
 assert.equal(db.prepare('SELECT count(*) AS n FROM matchWindows79 WHERE mid=?').get(mid).n,0);
 r=await send({action:'post',nick:'Test',body:'Pauschat',afterMatch79:{id:mid,phase:'playing'}});
 assert.equal(r.status,403);
 r=await send({action:'post',nick:'Test',body:'Pauschat',afterMatch79:{id:mid,phase:'break',breakUntil:Date.now()+25000}});
 assert.equal(r.status,200,await r.clone().text());
 r=await send({action:'list',afterMatch79:{id:mid,phase:'playing'}});
 d=await r.json();assert.equal(d.closeAt,0);assert.ok(d.posts.some(p=>p.body==='Pauschat'));
 const final=Date.now();r=await send({action:'list',afterMatch79:{id:mid,phase:'final',final}});d=await r.json();assert.equal(d.closeAt,final+600000);db.close();
});
test('match room route passes trusted source phase to existing forum and ignores a forged client lease',async()=>{
 const payloads=[];const env={FORUM:{idFromName:t=>t,get:t=>({fetch:async(_,opts)=>{const b=JSON.parse(opts.body);payloads.push(b);return Response.json(b.team==='Grupper'?{nick:''}:{posts:[],closeAt:0})}})}};
 const fetcher=async u=>new Response(u.includes('/Events/')?report():daily(u.includes('2026-12-25')?'2026-12-25':'2026-12-26'));
 const req=new Request(url+'/api/after-match?match=1110112',{method:'POST',headers:{Origin:url,'Content-Type':'application/json',Cookie:'__Host-fan=11111111-2222-3333-4444-555555555555'},body:JSON.stringify({action:'post',nick:'Test',body:'Paus',rulesVersion:'2026-12-22b',afterMatch79:{id:'7654321',breakUntil:now+99999999,phase:'break'}})});
 let r=await after738(req,env,clubs,fetcher,now);
 assert.equal(r.status,200,await r.clone().text());const p=payloads.find(x=>x.team==='Färjestad BK').payload;
 assert.equal(p.afterMatch79.id,'1110112');assert.equal(p.afterMatch79.phase,'break');assert.equal(p.afterMatch79.breakUntil,now+25000);
});

test('raw Swedish HTML entities are decoded before comparing club identity',()=>{
 const raw=daily().replaceAll('Färjestad','F&#228;rjestad').replaceAll('Björklöven','Bj&#xF6;rkl&ouml;ven');
 assert.deepEqual(parseDaily738(raw,'2026-12-26',clubs),[game]);
 assert.equal(parseReport738(report().replace('Färjestad','F&#228;rjestad').replace('Björklöven','Bj&ouml;rkl&#246;ven'),game,now).phase,'break');
});

test('7.39.6: countdown source includes the nearest upcoming favorite game without pretending it is live',async()=>{
 const before=Date.parse('2026-12-26T16:50:00Z');
 const fetcher=async u=>{assert.ok(!u.includes('/Events/'),'no report fetch before start');return new Response(daily())};
 const res=await live738(new Request(url+'/api/match-live?team='+encodeURIComponent('Färjestad BK')),clubs,fetcher,before);
 assert.equal(res.status,200);const data=await res.json();
 assert.deepEqual(data.games,[]);assert.equal(data.next.matchId,game.matchId);assert.equal(data.next.date,game.date);
 assert.equal(data.checkedAt,new Date(before).toISOString());
});

test('7.39.6: verified schedule allows pregame room at ten minutes, denies earlier and ignores forged lease',async()=>{
 const start=Date.parse(game.date),payloads=[];
 const env={FORUM:{idFromName:t=>t,get:t=>({fetch:async(_,opts)=>{const b=JSON.parse(opts.body);payloads.push(b);return Response.json(b.team==='Grupper'?{nick:''}:{posts:[],closeAt:0})}})}};
 const fetcher=async u=>{assert.ok(!u.includes('/Events/'),'pregame needs no live report');return new Response(daily(u.includes('2026-12-25')?'2026-12-25':'2026-12-26'))};
 const post=()=>new Request(url+'/api/after-match?match=1110112',{method:'POST',headers:{Origin:url,'Content-Type':'application/json',Cookie:'__Host-fan=11111111-2222-3333-4444-555555555555'},body:JSON.stringify({action:'post',nick:'Test',body:'Försnack',rulesVersion:'2026-12-22b',afterMatch79:{id:'7654321',preUntil:start+99999999,phase:'prematch'}})});
 let res=await after738(post(),env,clubs,fetcher,start-600001);
 assert.equal(res.status,404);assert.equal(payloads.length,0);
 res=await after738(post(),env,clubs,fetcher,start-600000);assert.equal(res.status,200,await res.clone().text());
 assert.deepEqual(payloads.find(x=>x.team==='Färjestad BK').payload.afterMatch79,{id:game.matchId,final:null,phase:'prematch',preUntil:start});
});

test('7.39.6: forum enforces the real pregame deadline and existing pause/final windows separately',async()=>{
 const db=new DatabaseSync(':memory:');const sql={exec(q,...args){if(args.length||/^\s*(SELECT|PRAGMA)/i.test(q))return {toArray:()=>db.prepare(q).all(...args)};db.exec(q);return {toArray:()=>[]}}};
 const forum=new HockeyForum({storage:{sql}}),clock=Date.now(),mid='1110998';
 const send=(payload)=>forum.fetch(new Request('https://forum.internal/',{method:'POST',body:JSON.stringify({team:'Färjestad BK',who:'fan-test',bucket:'test',payload})}));
 const lease={id:mid,phase:'prematch',preUntil:clock+550000};
 let res=await send({action:'list',afterMatch79:lease}),data=await res.json();assert.equal(data.phase,'prematch');assert.equal(data.closeAt,lease.preUntil);
 assert.equal(db.prepare('SELECT count(*) AS n FROM matchWindows79 WHERE mid=?').get(mid).n,0);
 res=await send({action:'post',nick:'Test',body:'Inför matchen',afterMatch79:lease});assert.equal(res.status,200,await res.clone().text());
 res=await send({action:'post',nick:'Test',body:'För tidigt',afterMatch79:{id:mid,phase:'prematch',preUntil:Date.now()+620000}});assert.equal(res.status,403);
 res=await send({action:'post',nick:'Test',body:'Efter start',afterMatch79:{id:mid,phase:'prematch',preUntil:Date.now()-1}});assert.equal(res.status,403);
 res=await send({action:'post',nick:'Test',body:'Under spel',afterMatch79:{id:mid,phase:'playing'}});assert.equal(res.status,403);
 res=await send({action:'list',afterMatch79:{id:mid,phase:'break',breakUntil:Date.now()+25000}});data=await res.json();assert.ok(data.closeAt>Date.now());assert.ok(data.posts.some(p=>p.body==='Inför matchen'));
 const final=Date.now();res=await send({action:'list',afterMatch79:{id:mid,phase:'final',final}});assert.equal((await res.json()).closeAt,final+600000);db.close();
});

test('7.39.6: compact local second-timer, exact ten-minute boundaries and prematch room are rendered',async()=>{
 const {prematchSeconds746,nextScheduled746}=await import('./prematch746.js');
 const t=Date.parse(game.date);
 assert.equal(prematchSeconds746(t,t-600001),0);
 assert.equal(prematchSeconds746(t,t-600000),600);
 assert.equal(prematchSeconds746(t,t-599000),599);
 assert.equal(prematchSeconds746(t,t-1),1);
 assert.equal(prematchSeconds746(t,t),0);
 assert.equal(prematchSeconds746(t,t+1),0);
 assert.equal(prematchSeconds746('invalid',t),0);
 assert.equal(nextScheduled746([{...game,hs:1,as:0},game],game.home.name,t-10000).matchId,game.matchId);
 const r=await app.fetch(new Request(url+'/'),{PLAY_SPORT_DATA_APPROVED:'true'});assert.equal(r.status,200);const h=await r.text();
 for(const x of ['preMatch746','Matchstart om','Skitbraket · Försnack är öppet','prematchSeconds746','verifiedUpcoming746','Försnack · ','role\',\'timer'])assert.ok(h.includes(x),x);
 assert.match(h,/const seconds746=setInterval\([^\n]*1000\)/);
 assert.match(h,/clearInterval\(seconds746\)/);
});

test('7.39.6: real Swehockey Game Finished status and TO event are recognized, never a fake ticking clock',()=>{
 const raw=report('Game Finished').replace('<div>16:31</div>','<div>Spectators: 6310</div>');
 const final=parseReport738(raw,game,now);
 assert.equal(final.phase,'final');assert.equal(final.clock,null);
 const live=report('3rd period').replace('<div>16:31</div>','')+'<table><tr><th><h3>3rd period</h3></th></tr><tr><td>59:14</td><td>TO</td><td>FBK</td><td></td><td>Timeout</td></tr></table>';
 const event=parseReport738(live,game,now);assert.equal(event.clock,null);assert.equal(event.events[0].kind,'stoppage');assert.equal(event.events[0].clock,'59:14');
});

test('7.39.6: saved comments are readable even if the event report is temporarily unavailable; writing remains gated',async()=>{
 const t=Date.parse('2026-12-26T19:00:00Z'),payloads=[];
 const env={FORUM:{idFromName:t=>t,get:t=>({fetch:async(_,opts)=>{const b=JSON.parse(opts.body);payloads.push(b);return Response.json(b.team==='Grupper'?{nick:''}:{team:b.team,posts:[{id:1,body:'Tidigare sparat'}],closeAt:0})}})}};
 const fetcher=async u=>{if(u.includes('/Events/'))throw Error('Källan nere');return new Response(daily(u.includes('2026-12-25')?'2026-12-25':'2026-12-26'))};
 const res=await after738(new Request(url+'/api/after-match?match=1110112'),env,clubs,fetcher,t);
 assert.equal(res.status,200);assert.equal((await res.json()).posts[0].body,'Tidigare sparat');assert.equal(payloads.at(-1).payload.afterMatch79.phase,'unknown');
 const write=await after738(new Request(url+'/api/after-match?match=1110112',{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:'{}'}),env,clubs,fetcher,t);
 assert.equal(write.status,503);
});

test('7.39.6: chat UI preserves stored write during an old GET and schedule outage',async()=>{
 const {chat746}=await import('./playChat746.js'),vm=await import('node:vm');
 class Node {
  constructor(tag,txt='',parent){this.tag=tag;this.textContent=txt;this.children=[];this.isConnected=true;this.value='';this.hidden=false;this.style={};this.className='';if(parent)parent.children.push(this)}
 }
 const nodes=[],main=new Node('main'),E=(tag,txt,p)=>{const n=new Node(tag,txt,p);nodes.push(n);return n},card=p=>E('section','',p),clear=n=>{n.children=[];n.textContent=''},btn=(p,label,click)=>{const n=E('button',label,p);n.click=click;return n},deep=(n)=>[n.textContent,...n.children.flatMap(deep)];
 const t=Date.parse(game.date)+3600000,roomData={team:game.home.name,serverNow:t,closeAt:t+10000,phase:'break',posts:[]},saved={...roomData,posts:[{id:10,nick:'Test',body:'Sparad kommentar',ts:t,mine:true}]};
 const options=new Map();let seq=0,down=false,oldResolve,polls=0;
 function api(path,opts){if(path==='match-live')return down?Promise.reject(Error('offline')):Promise.resolve({games:[game]});if(opts?.method==='POST')return Promise.resolve(saved);if(++polls===1)return Promise.resolve(roomData);return new Promise(r=>oldResolve=r)}
 const context={E,card,clear,btn,text:(p,v)=>E('p',v,p),row:p=>E('div','',p),date:v=>String(v),main,s:{team:game.home.name},brakWanted79:game.matchId,api,apiRequest739:api,schedule:()=>down?Promise.reject(Error('offline')):Promise.resolve({games:[game]}),sessionStorage:{getItem:()=>'',setItem(){}},Date:{now:()=>context.time,parse:Date.parse},time:t,document:{hidden:false},setInterval:(cb,ms)=>{options.set(++seq,{cb,ms});return seq},clearInterval:id=>options.delete(id),rulesPayload717:p=>p,confirm:()=>true};
 vm.runInNewContext(chat746+'\nbrak79()',context);await new Promise(r=>setImmediate(r));
 assert.ok(deep(main).includes('Inga kommentarer ännu.'));
 context.time+=6000;const roomPoll=[...options.values()].find(x=>x.ms===1000);roomPoll.cb();await new Promise(r=>setImmediate(r));assert.equal(typeof oldResolve,'function');
 nodes.find(n=>n.tag==='textarea').value='Sparad kommentar';nodes.find(n=>n.tag==='input').value='Test';await nodes.find(n=>n.textContent==='Skicka').click();
 assert.ok(deep(main).includes('Sparad kommentar'));assert.ok(deep(main).includes('Kommentar sparad.'));
 oldResolve(roomData);await new Promise(r=>setImmediate(r));assert.ok(deep(main).includes('Sparad kommentar'),'older GET cannot erase committed comment');
 down=true;[...options.values()].find(x=>x.ms===30000).cb();await new Promise(r=>setImmediate(r));assert.ok(deep(main).includes('Sparad kommentar'),'schedule failure cannot clear the room');
});

test('7.39.8: official lineup supplies both jersey colours, including non-white away and duplicate reported colours',async()=>{
 const html='<h2>Färjestad BK &nbsp;-&nbsp; IF Björklöven</h2><h3>SHL</h3><h3>Färjestad BK&nbsp;(Green)</h3><strong>Goalies</strong><div class="lineUpPlayer red">1. Test, Home</div><h3>IF Björklöven (Yellow)</h3><strong>Goalies</strong><div class="lineUpPlayer red">2. Test, Away</div>';
 const data=matchLineupData748(html,clubs);
 assert.equal(data.home,'Färjestad BK');assert.equal(data.away,'IF Björklöven');
 assert.equal(data.kits['Färjestad BK'].label,'grön');assert.equal(data.kits['IF Björklöven'].label,'gul');
 assert.equal(data.sameColor,false);
 const same=matchLineupData748(html.replace('Yellow','Green'),clubs);
 assert.equal(same.sameColor,true);assert.equal(same.kits['IF Björklöven'].hex,same.kits['Färjestad BK'].hex);
 assert.equal(matchLineupData748(html.replace('Yellow','Unknown'),clubs).kits['IF Björklöven'],undefined);
 assert.throws(()=>matchLineupData748(html.replace('SHL','Other league'),clubs));
 const r=await matchLineups748(new Request(url+'/api/match-lineup?id=1110112'),clubs,async path=>{assert.equal(path,'https://stats.swehockey.se/Game/LineUps/1110112');return new Response(html)},now);
 assert.equal(r.status,200);const payload=await r.json();assert.equal(payload.matchId,'1110112');assert.equal(payload.kits['IF Björklöven'].label,'gul');
 assert.equal((await matchLineups748(new Request(url+'/api/match-lineup?id=invalid'),clubs)).status,400);
 assert.equal((await app.fetch(new Request(url+'/api/match-lineup?id=1110112'))).status,403);
});
