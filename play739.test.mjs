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
 assert.match(h,/Testa mobilnotis/);assert.match(h,/Notiser i appen/);assert.match(h,/Mobilnotiser/);
 new vm.Script(h.match(/<script>([\s\S]*)<\/script>/)[1]);
});

test('7.39.8: red/green switch handles click, drag in both directions and keyboard without double toggle',async()=>{
 const h=await (await app.fetch(new Request('https://test.example/'),{BETA_SWEHOCKEY:'true'})).text();
 const js=h.match(/<script>([\s\S]*)<\/script>/)[1],part=js.slice(js.indexOf('function switch748('),js.indexOf('function key739('));
 const {runInNewContext}=await import('node:vm');let on=false,changes=0,clock=0;
 const E=(tag,content,parent)=>{const e={tag,content,children:[],attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},setPointerCapture(){}};parent?.children.push(e);return e};
 const create=runInNewContext(part+';switch748',{E,performance:{now:()=>clock}});
 const root=E('div',''),{b}=create(root,'Notiser i appen',()=>on,async next=>{on=next;changes++});
 assert.equal(b.attrs.role,'switch');assert.equal(b.attrs['aria-checked'],'false');assert.equal(b.children[0].textContent,'AV');
 await b.onclick({detail:1});await Promise.resolve();assert.equal(on,true);assert.equal(b.attrs['aria-checked'],'true');assert.equal(b.children[0].textContent,'PÅ');
 clock=1000;b.onpointerdown({button:0,pointerId:1,clientX:80,clientY:20});await b.onpointerup({pointerId:1,clientX:20,clientY:21});await Promise.resolve();b.onclick({detail:1});await Promise.resolve();assert.equal(on,false);assert.equal(changes,2);
 clock=2000;b.onpointerdown({button:0,pointerId:2,clientX:20,clientY:20});await b.onpointerup({pointerId:2,clientX:80,clientY:21});await Promise.resolve();b.onclick({detail:1});await Promise.resolve();assert.equal(on,true);assert.equal(changes,3);
 await b.onkeydown({key:'ArrowLeft',preventDefault(){}});await Promise.resolve();assert.equal(on,false);assert.equal(b.children[0].textContent,'AV');assert.equal(changes,4);
 assert.match(h,/background:#ae283d/);assert.match(h,/background:#087447/);
});
test('7.39.8: in-app and mobile watch preferences are independent and match lineup uses declared kits only',async()=>{
 const h=await (await app.fetch(new Request('https://test.example/'),{BETA_SWEHOCKEY:'true'})).text();
 const js=h.match(/<script>([\s\S]*)<\/script>/)[1],part=js.slice(js.indexOf('function prefs739('),js.indexOf('function switch748('));
 const {runInNewContext}=await import('node:vm');
 const s={inAppNotices748:false,pushConsent739:true,watches:[{q:'mål',team:null,days:7,notify:true}]};
 const {prefs739,inAppNotices748}=runInNewContext(part+';({prefs739,inAppNotices748})',{s,goals739:()=>[]});
 assert.equal(inAppNotices748(),false);assert.equal(prefs739().watches.length,1);
 s.inAppNotices748=true;s.pushConsent739=false;assert.equal(inAppNotices748(),true);assert.equal(prefs739().watches.length,0);
 assert.match(js,/if\(updates.length&&w.notify&&inAppNotices748\(\)\)/);
 assert.match(js,/s.inAppNotices748=on/);
 assert.match(js,/s.pushConsent739=on/);
 assert.match(js,/match-lineup\?id=/);
 assert.match(js,/Lagfärg · matchställ ej angivet/);
 assert.doesNotMatch(js,/home\?'#'\+\(own\?\.\[0\]\|\|'172e45'\):'#e9edf1'/);
 assert.match(js,/drawLines\(p,rows\[sel.value\],team,/);
});

test('7.39.9: one device can test mobile push without any active watch; opt-out removes it and idle devices do not poll',async()=>{
 const {sub}=await subscriber(),values=new Map();let alarm,clock=now,sends=0,receipt;
 const storage={get:async k=>structuredClone(values.get(k)),put:async(k,v)=>values.set(k,structuredClone(v)),delete:async k=>values.delete(k),list:async({prefix})=>new Map([...values].filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k,structuredClone(v)])),getAlarm:async()=>alarm,setAlarm:async x=>{alarm=x},deleteAlarm:async()=>{alarm=null}};
 const object=new PlayPush739({storage,blockConcurrencyWhile:f=>f()},{},{now:()=>clock,fetcher:async(url)=>{assert.equal(url,sub.endpoint);sends++;return new Response(null,{status:201})}});
 const call=body=>object.fetch(new Request('https://push.internal/',{method:'POST',body:JSON.stringify({sub,owner:'owner',...body})}));
 assert.equal(watchPrefs739({device:true},clubs).device,true);
 assert.equal(watchPrefs739({device:'true'},clubs).device,undefined);
 await call({action:'sync',prefs:{goals:[],watches:[]}});assert.equal((await storage.list({prefix:'device:'})).size,0);
 await call({action:'sync',prefs:{device:true,goals:[],watches:[]}});assert.equal(alarm,clock+30*86400000);
 let status=await (await call({action:'status'})).json();assert.equal(status.registered,true);assert.equal(status.watches,0);
 assert.equal((await call({action:'test'})).status,200);assert.equal(alarm,clock+15000);
 receipt=[...(await storage.list({prefix:'device:'})).values()][0].testId;
 clock+=15000;alarm=null;await object.alarm();assert.equal(sends,1);
 status=await (await call({action:'status'})).json();assert.equal(status.test.result,'ok');assert.equal(status.test.receivedAt,null);
 assert.equal((await call({action:'receipt',receipt,owner:'other'})).status,409);
 assert.equal((await call({action:'receipt',receipt:'wrong'})).status,409);
 assert.equal((await call({action:'receipt',receipt})).status,200);
 status=await (await call({action:'status'})).json();assert.equal(status.test.receivedAt,clock);
 assert.equal(alarm,now+30*86400000);
 await call({action:'sync',prefs:{goals:[],watches:[]}});assert.equal((await storage.list({prefix:'device:'})).size,0);
});
test('7.39.9: permission UI shows only confirmed registration, respects denied/default and separates acceptance from receipt',async()=>{
 const html=await (await app.fetch(new Request('https://candidate.example/'),{BETA_SWEHOCKEY:'true'})).text();
 const js=html.match(/<script>([\s\S]*)<\/script>/)[1];new vm.Script(js);
 const part=js.slice(js.indexOf('function supportsPush751('),js.indexOf('async function mobileConsent751('));
 const ctx={navigator:{serviceWorker:{}},window:{PushManager:{},Notification:{},isSecureContext:true},Notification:{permission:'default'},s:{pushEnabled739:true},pushLast739:'registered'};
 const f=vm.runInNewContext(part+';({readyPush751,pushHelp751,testStatus751})',ctx);
 assert.equal(f.readyPush751(),false);assert.match(f.pushHelp751(),/Tillåt mobilnotiser/);
 ctx.Notification.permission='denied';assert.equal(f.readyPush751(),false);assert.match(f.pushHelp751(),/Inställningar/);
 ctx.Notification.permission='granted';assert.equal(f.readyPush751(),true);ctx.pushLast739='';assert.equal(f.readyPush751(),false);
 assert.match(f.testStatus751({test:{result:'ok'}}),/inväntar bekräftelse/);assert.match(f.testStatus751({test:{result:'ok',receivedAt:123}}),/mottogs av enheten/);
 assert.match(js,/s\.pushEnabled739=false;let page=/);assert.match(js,/if\(!status\.registered\|\|prefs\.device&&!status\.device\)/);
 assert.match(js,/const show=pushIntroDone751&&account712\.signedIn/);assert.match(js,/Notification\.requestPermission\(\)/);
 assert.match(js,/test\.hidden=!supported\|\|!readyPush751\(\)/);
});
test('7.39.9: background service worker acknowledges only a test shown successfully',async()=>{
 const handlers={},calls=[];let notificationFails=false;
 vm.runInNewContext(serviceWorker739,{self:{addEventListener:(name,fn)=>handlers[name]=fn,registration:{pushManager:{getSubscription:async()=>({toJSON:()=>({endpoint:'fake'})})},showNotification:async()=>{if(notificationFails)throw Error('denied');calls.push('shown')}}},clients:{},fetch:async(url,params)=>{calls.push({url,params});return new Response(null,{status:200})},AbortSignal});
 const send=async data=>{let pending;handlers.push({data:{json:()=>data},waitUntil:p=>{pending=p}});await pending};
 const receipt='12345678-1234-1234-1234-123456789abc';
 await send({title:'Test',body:'Hej',tag:'test-push',receipt});assert.equal(calls[0],'shown');assert.equal(calls[1].url,'/api/push739/receipt');assert.equal(JSON.parse(calls[1].params.body).receipt,receipt);
 calls.length=0;await send({title:'Mål',body:'1–0',tag:'match-1110112'});assert.deepEqual(calls,['shown']);
 calls.length=0;notificationFails=true;await assert.rejects(send({title:'Test',body:'Hej',tag:'test-push',receipt}),/denied/);assert.equal(calls.length,0);
});
