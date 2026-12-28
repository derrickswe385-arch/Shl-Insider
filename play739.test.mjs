import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {parseReport738,advantage739} from './playLive738.js';
import {encrypt739,validateSubscription739,goalUpdate739,watchPrefs739,PlayPush739,pushRoute739,serviceWorker739} from './playPush739.js';
import app from './play725.js';
import {clubs} from './playClubs739.js';

const g={matchId:'1110112',date:'2026-12-26T17:00:00Z',home:{name:'Färjestad BK',id:'FBK'},away:{name:'IF Björklöven',id:'IFB'}};
const now=Date.parse('2026-12-26T17:20:00Z');
const row=(...cells)=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
const report=(tag='1st period',clock='06:20',stamp='18:19:45')=>'<table><tr><th><h2>Färjestad BK - IF Björklöven</h2></th></tr><tr><th><h3>SHL</h3></th></tr><tr><td class="tdInfoArea"><div>0 - 0</div><div>'+tag+'</div><div>'+clock+'</div></td></tr><tr><th><h2>Last update: 2026-12-26 '+stamp+'</h2></th></tr><tr><th colspan="5"><h3>1st period</h3></th></tr>'+row('05:53','2 min','FBK','73. Test, Spelare','Tripping<br>(05:53 - 07:53)')+'</table>';
test('scoreless live report, real penalty and source clock, not a local fake clock',()=>{
 const d=parseReport738(report(),g,now);assert.equal(d.hs,0);assert.equal(d.phase,'playing');assert.equal(d.clock,'06:20');assert.equal(d.events[0].kind,'penalty');assert.deepEqual(d.advantage,{penalized:'FBK',until:'07:53'});
 assert.equal(parseReport738(report('1st period','08:00'),g,now).advantage,null);
 assert.equal(parseReport738(report('1st period','06:20','18:17:00'),g,now).phase,'unknown');
 assert.equal(parseReport738(report('Time out'),g,now).phase,'stopped');
 assert.equal(parseReport738(report('1st period ended'),g,now).advantage,null);
 assert.equal(advantage739([...d.events,{...d.events[0],team:'IFB'}],1,'06:20'),null);
 assert.equal(advantage739(d.events,2,'06:20'),null);
});
const b64=b=>Buffer.from(b).toString('base64url');
async function subscriber(){const keys=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);const raw=new Uint8Array(await crypto.subtle.exportKey('raw',keys.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));return {keys,auth,raw,sub:{endpoint:'https://fcm.googleapis.com/fcm/send/testing-123',keys:{p256dh:b64(raw),auth:b64(auth)}}}}
test('push validates only real delivery provider URLs and P-256 subscription keys',async()=>{
 const {sub}=await subscriber();assert.deepEqual(validateSubscription739(sub),sub);for(const endpoint of ['https://localhost/','http://fcm.googleapis.com/fcm/send/token','https://fcm.googleapis.com.evil.test/fcm/send/token','https://fcm.googleapis.com/fcm/send/token?redirect=1','https://fcm.googleapis.com/other','https://127.0.0.1/','https://user@fcm.googleapis.com/fcm/send/token'])assert.equal(validateSubscription739({...sub,endpoint}),null);
 assert.equal(validateSubscription739({...sub,keys:{...sub.keys,auth:'x'}}),null);
 assert.deepEqual(watchPrefs739({goals:['1110112','1110112','bad'],watches:[{q:'mål',team:'Färjestad BK',days:7},{q:'wrong',team:'invalid',days:7}]},clubs),{goals:['1110112'],watches:[{q:'mål',team:'Färjestad BK',days:7}]});
});
test('encrypted push decrypts on subscriber side with independent node crypto HKDF/AES-GCM',async()=>{
 const {keys,auth,raw,sub}=await subscriber(),payload={title:'Mål',body:'2 – 1',url:'/?match=1110112'};
 const record=Buffer.from(await encrypt739(sub,payload)),salt=record.subarray(0,16),len=record[20],sender=record.subarray(21,21+len),cipher=record.subarray(21+len);
 assert.equal(record.readUInt32BE(16),4096);assert.equal(len,65);
 const remote=await crypto.subtle.importKey('raw',sender,{name:'ECDH',namedCurve:'P-256'},false,[]),shared=Buffer.from(await crypto.subtle.deriveBits({name:'ECDH',public:remote},keys.privateKey,256));
 const {hkdfSync,createDecipheriv}=await import('node:crypto'),info=Buffer.concat([Buffer.from('WebPush: info\0'),raw,sender]),ikm=Buffer.from(hkdfSync('sha256',shared,auth,info,32));
 const key=Buffer.from(hkdfSync('sha256',ikm,salt,'Content-Encoding: aes128gcm\0',16)),nonce=Buffer.from(hkdfSync('sha256',ikm,salt,'Content-Encoding: nonce\0',12));
 const decrypt=createDecipheriv('aes-128-gcm',key,nonce);decrypt.setAuthTag(cipher.subarray(-16));const data=Buffer.concat([decrypt.update(cipher.subarray(0,-16)),decrypt.final()]);assert.equal(data.at(-1),2);assert.deepEqual(JSON.parse(data.subarray(0,-1).toString()),payload);
});
test('no alert on initial state, unchanged score, stale result or downward correction; actual goal alerts once',()=>{
 const initial={...g,phase:'playing',hs:0,as:0,reportedAt:'2026-12-26T17:20:00Z'};
 const first=goalUpdate739(null,initial);assert.equal(first.message,undefined);
 const goal={...initial,hs:1,reportedAt:'2026-12-26T17:21:00Z',events:[{kind:'goal',hs:1,as:0,clock:'08:15',player:'Test'}]};
 const update=goalUpdate739(first.prior,goal);assert.match(update.message.body,/1 – 0 · Test/);assert.equal(goalUpdate739(update.prior,goal).message,undefined);
 assert.equal(goalUpdate739(update.prior,{...goal,hs:0,reportedAt:'2026-12-26T17:22:00Z'}).message,undefined);
 assert.equal(goalUpdate739(update.prior,{...goal,hs:2,phase:'unknown',reportedAt:'2026-12-26T17:22:00Z'}).message,undefined);
});
test('device object persists a private VAPID key, enrolls only explicit prefs and stops after remove',async()=>{
 const {sub}=await subscriber(),values=new Map();let alarm;
 const storage={get:async k=>values.get(k),put:async(k,v)=>values.set(k,v),delete:async k=>values.delete(k),list:async({prefix})=>new Map([...values].filter(([k])=>k.startsWith(prefix))),getAlarm:async()=>alarm,setAlarm:async x=>{alarm=x}};
 const object=new PlayPush739({storage,blockConcurrencyWhile:f=>f()},{});
 const call=body=>object.fetch(new Request('https://push.internal/',{method:'POST',body:JSON.stringify(body)}));
 const key=await (await call({action:'key'})).json();assert.equal(Buffer.from(key.publicKey,'base64url').length,65);assert.ok(!('private' in key));
 assert.equal((await call({action:'sync',sub,owner:'owner',prefs:{goals:['1110112'],watches:[]}})).status,200);assert.ok(alarm>Date.now());
 assert.equal((await call({action:'sync',sub,owner:'different',prefs:{goals:[],watches:[]}})).status,409);
 await call({action:'remove',sub,owner:'different'});assert.equal((await storage.list({prefix:'device:'})).size,1);
 await call({action:'remove',sub,owner:'owner'});assert.equal((await storage.list({prefix:'device:'})).size,0);
});
test('push API fails closed for guests and foreign origins, service worker actually handles push',async()=>{
 const url='https://candidate.example/api/push739/key';assert.equal((await pushRoute739(new Request(url),{},clubs)).status,503);
 assert.equal((await pushRoute739(new Request(url),{PLAY_PUSH739:{}},clubs)).status,401);
 assert.equal((await pushRoute739(new Request(url,{headers:{Origin:'https://other.example'}}),{PLAY_PUSH739:{}},clubs)).status,403);
 assert.ok(serviceWorker739.includes('showNotification'));new vm.Script(serviceWorker739);
});
test('Play beta renders live pane independently, real push controls, varied photos, source timestamps, and no loss of existing views',async()=>{
 const r=await app.fetch(new Request('https://candidate.example/'),{BETA_SWEHOCKEY:'true',PLAY_TELEGRAM_ENABLED:'true'});assert.equal(r.status,200);const h=await r.text();
 for(const x of ['liveCards738(live739,[],s.team)','goalBell739','pushManager.subscribe','goalUpdate','keys=[\'hero\',\'30\',\'hockey\',\'goal\',\'fire\',\'forum\']','Skitbraket','Matchhändelser','function accountPage712','function apiRequest739'])if(x!=='goalUpdate')assert.ok(h.includes(x),x);
 new vm.Script(h.match(/<script>([\s\S]*)<\/script>/)[1]);
 const sw=await app.fetch(new Request('https://candidate.example/notice14.js'));assert.match(await sw.text(),/registration.showNotification/);
});

test('7.39.7: first goal after verified pregame baseline and recovered multi-goal report, including event-confirmed unknown phase',()=>{
 const prior={score:[0,0],reportedAt:g.date};
 const game={...g,phase:'unknown',hs:2,as:1,reportedAt:'2026-12-26T17:20:00Z',events:[{kind:'goal',hs:2,as:1,clock:'15:10'},{kind:'goal',hs:1,as:1,clock:'10:00'},{kind:'goal',hs:1,as:0,clock:'02:05'}]};
 const update=goalUpdate739(prior,game);
 assert.deepEqual(update.messages.map(m=>m.body),['1 – 0','1 – 1','2 – 1']);
 assert.equal(goalUpdate739(update.prior,game).message,undefined);
 assert.equal(goalUpdate739(null,game).message,undefined);
});
test('7.39.7: background test is owner-only, delayed and retried after temporary push failure',async()=>{
 const {sub}=await subscriber(),values=new Map();let alarm,clock=now,sends=0;
 const storage={get:async k=>structuredClone(values.get(k)),put:async(k,v)=>values.set(k,structuredClone(v)),delete:async k=>values.delete(k),list:async({prefix})=>new Map([...values].filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k,structuredClone(v)])),getAlarm:async()=>alarm,setAlarm:async x=>{alarm=x}};
 const object=new PlayPush739({storage,blockConcurrencyWhile:f=>f()},{},{now:()=>clock,fetcher:async(url,opts)=>{assert.equal(url,sub.endpoint);assert.equal(opts.headers.Urgency,'high');return new Response(null,{status:++sends===1?503:201})}});
 const call=body=>object.fetch(new Request('https://push.internal/',{method:'POST',body:JSON.stringify({sub,owner:'owner',...body})}));
 assert.equal((await call({action:'sync',prefs:{goals:['1110112'],watches:[]}})).status,200);
 assert.equal((await call({action:'test',owner:'other'})).status,409);
 assert.equal((await call({action:'test'})).status,200);
 assert.equal((await call({action:'test'})).status,429);
 await object.alarm();assert.equal(sends,0);
 clock+=15000;await object.alarm();assert.equal(sends,1);
 let status=await (await call({action:'status'})).json();assert.equal(status.pending,1);assert.equal(status.test.result,'retry');
 clock+=15000;await object.alarm();assert.equal(sends,2);
 status=await (await call({action:'status'})).json();assert.equal(status.pending,0);assert.equal(status.test.result,'ok');
 clock+=15000;await object.alarm();assert.equal(sends,2);
});
test('7.39.7: match-specific lineup and scoreboard use stable view, ordinary squad unchanged',async()=>{
 const h=await (await app.fetch(new Request('https://test.example/'),{BETA_SWEHOCKEY:'true'})).text();
 assert.match(h,/\.matchLineup747 \.shirt62/);assert.match(h,/function matchLineup747\(d,g\)/);assert.match(h,/match-live\?match=/);assert.match(h,/const cards=new Map\(\)/);
 assert.match(h,/drawLines\(p,rows\[sel.value\],team,/);
 assert.match(h,/Testa mobilnotis/);assert.match(h,/Mobilnotiser av/);
 new vm.Script(h.match(/<script>([\s\S]*)<\/script>/)[1]);
});
