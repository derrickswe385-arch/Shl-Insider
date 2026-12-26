import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {parseDaily738,parseReport738,live738,after738} from './playLive738.js';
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
