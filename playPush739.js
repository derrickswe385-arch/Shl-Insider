// Device opt-in, Play beta only. No Firebase credentials or email addresses are stored here.
// RFC 8291 aes128gcm + RFC 8292 VAPID, with a persistent signing key in a dedicated DO.
import {identity712,accountHash712} from './auth712.js';
import {bounded724,reply724} from './safety724.js';
import {crossSite718} from './safety718.js';
import {latestDigest,filterDigest} from './playNews.js';
import {todayGames738,reports} from './playLive738.js';
import {clubs} from './playClubs739.js';
const enc=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const concat=(...a)=>{const b=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let n=0;for(const x of a){b.set(x,n);n+=x.length}return b};
const DAY=86400000,MIN=60000,MAX_DEVICES=12;
const validKey=(s,n)=>typeof s==='string'&&/^[A-Za-z0-9_-]+$/.test(s)&&s.length<100&&decode(s).length===n;
export function validateSubscription739(s){
 try{
  if(typeof s?.endpoint!=='string'||s.endpoint.length>1600)return null;
  const u=new URL(s.endpoint);
  const known=(u.hostname==='fcm.googleapis.com'&&/^\/fcm\/send\/[A-Za-z0-9_:\-]+$/.test(u.pathname))||(u.hostname==='updates.push.services.mozilla.com'&&/^\/wpush\/v[12]\/[A-Za-z0-9_\-]+$/.test(u.pathname))||(u.hostname==='web.push.apple.com'&&/^\/[A-Za-z0-9_\-\/]+$/.test(u.pathname));
  if(!known||u.protocol!=='https:'||u.port||u.username||u.password||u.search||u.hash||!validKey(s.keys?.p256dh,65)||decode(s.keys.p256dh)[0]!==4||!validKey(s.keys?.auth,16))return null;
  return {endpoint:u.href,keys:{p256dh:s.keys.p256dh,auth:s.keys.auth}};
 }catch{return null}
}
const hkdf=async(secret,salt,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await crypto.subtle.importKey('raw',secret,'HKDF',false,['deriveBits']),n*8));
export async function encrypt739(s,payload){
 const ua=decode(s.keys.p256dh),auth=decode(s.keys.auth),ephemeral=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const as=new Uint8Array(await crypto.subtle.exportKey('raw',ephemeral.publicKey)),remote=await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const shared=await crypto.subtle.deriveBits({name:'ECDH',public:remote},ephemeral.privateKey,256);
 const ikm=await hkdf(shared,auth,concat(enc.encode('WebPush: info\0'),ua,as),32),salt=crypto.getRandomValues(new Uint8Array(16));
 const cek=await hkdf(ikm,salt,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(ikm,salt,enc.encode('Content-Encoding: nonce\0'),12);
 const raw=concat(enc.encode(JSON.stringify(payload)),new Uint8Array([2]));if(raw.length>3000)throw Error('Large push');
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']),raw));
 return concat(salt,new Uint8Array([0,0,16,0,as.length]),as,ciphertext);
}
async function newKey(){const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);return {public:b64(await crypto.subtle.exportKey('raw',kp.publicKey)),private:await crypto.subtle.exportKey('jwk',kp.privateKey)}}
async function deliver(s,payload,key,fetcher=fetch){
 const url=new URL(s.endpoint),header=b64(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'}))),claims=b64(enc.encode(JSON.stringify({aud:url.origin,exp:Math.floor(Date.now()/1000)+3600,sub:'https://hockey-insider-play.derrickswe385.workers.dev/'}))),unsigned=header+'.'+claims;
 const signer=await crypto.subtle.importKey('jwk',key.private,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const token=unsigned+'.'+b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signer,enc.encode(unsigned)));
 const r=await fetcher(s.endpoint,{method:'POST',headers:{Authorization:'vapid t='+token+', k='+key.public,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'300',Urgency:payload.tag?.startsWith('match-')||payload.tag==='test-push'?'high':'normal'},body:await encrypt739(s,payload),redirect:'error',signal:AbortSignal.timeout(8000)});
 return r.status===404||r.status===410?'gone':r.ok?'ok':'retry';
}
const goalID=x=>typeof x==='string'&&/^\d{7}$/.test(x);
export function watchPrefs739(body,clubs){
 const goals=Array.isArray(body.goals)?[...new Set(body.goals.filter(goalID))].slice(0,12):[];
 const watches=Array.isArray(body.watches)?body.watches.filter(w=>w&&typeof w.q==='string'&&w.q.length<=100&&(w.team===null||Object.hasOwn(clubs,w.team))&&[1,7,30,90].includes(w.days)).slice(0,10).map(({q,team,days})=>({q:q.trim(),team,days})):[];
 return {goals,watches,...(body.device===true?{device:true}:{})}
}
export function goalUpdate739(prior,g){
 if(!g||!Number.isInteger(g.hs)||!Number.isInteger(g.as)||!Number.isFinite(Date.parse(g.reportedAt)))return {prior};
 const score=[g.hs,g.as],next={score,reportedAt:g.reportedAt};
 const matching=g.events?.find(e=>e.kind==='goal'&&e.hs===g.hs&&e.as===g.as);
 if(!['playing','break','stopped','final'].includes(g.phase)&&!matching)return {prior};
 if(!prior||Date.parse(g.reportedAt)<Date.parse(prior.reportedAt))return {prior:prior||next};
 if(score[0]<prior.score[0]||score[1]<prior.score[1]||score[0]+score[1]===prior.score[0]+prior.score[1])return {prior:next};
 const make=(a,b,e)=>({title:'Mål · '+g.home.name+' – '+g.away.name,body:a+' – '+b+(e?.player?' · '+e.player+(e.clock?' · '+e.clock:''):''),tag:'match-'+g.matchId+'-'+a+'-'+b,url:'/?match='+g.matchId});
 // Recover each newly recorded goal when the report includes a complete progression.
 const events=(g.events||[]).filter(e=>e.kind==='goal'&&e.hs>=prior.score[0]&&e.as>=prior.score[1]&&e.hs<=score[0]&&e.as<=score[1]).sort((a,b)=>a.hs+a.as-b.hs-b.as);
 let cursor=prior.score,messages=[];
 for(const e of events){if(e.hs>=cursor[0]&&e.as>=cursor[1]&&e.hs+e.as===cursor[0]+cursor[1]+1){messages.push(make(e.hs,e.as,e));cursor=[e.hs,e.as]}}
 if(cursor[0]!==score[0]||cursor[1]!==score[1])messages=[make(...score,matching)];
 return {prior:next,message:messages.at(-1),messages};
}
const putPending=(r,message,kind,now,matchId=null,delay=0)=>{
 r.pending||=[];if(r.pending.some(x=>x.message.tag===message.tag))return;
 r.pending.push({message,kind,matchId,created:now,notBefore:now+delay,attempts:0});
};
const activeDevice=r=>r.device===true||r.goals.length>0||r.watches.length>0;
const permitted=(r,p)=>p.kind==='test'&&activeDevice(r)||p.kind==='watch'&&r.watches.length||p.kind==='goal'&&(r.goals.includes(p.matchId)||r.finished?.includes(p.matchId));
// One dedicated object, bounded to the closed beta. Alarms only while opted-in devices exist.
export class PlayPush739{
 constructor(ctx,env,deps={}){this.storage=ctx.storage;this.env=env;this.fetcher=deps.fetcher||fetch;this.now=deps.now||Date.now;this.ready=ctx.blockConcurrencyWhile(async()=>{this.key=await this.storage.get('vapid');if(!this.key){this.key=await newKey();await this.storage.put('vapid',this.key)}})}
 async wake(at){const alarm=await this.storage.getAlarm();if(!alarm||alarm>at)await this.storage.setAlarm(at)}
 async fetch(req){
  await this.ready;const data=await req.json(),device=await accountHash712(data.sub?.endpoint||''),now=this.now();
  if(data.action==='key')return reply724({publicKey:this.key.public});
  const k='device:'+device,old=await this.storage.get(k);
  if(data.action==='remove'){if(old?.owner===data.owner)await this.storage.delete(k);return reply724({ok:true})}
  if(!['sync','status','test','receipt'].includes(data.action)||!validateSubscription739(data.sub)||typeof data.owner!=='string')return reply724({error:'Ogiltig prenumeration'},400);
  if(old&&old.owner!==data.owner)return reply724({error:'Notisen tillhör ett annat konto på enheten.'},409);
  if(data.action!=='sync'){
   if(!old||old.expires<=now)return reply724({error:'Enheten är inte registrerad. Aktivera notiser först.'},409);
   if(data.action==='status')return reply724({ok:true,registered:activeDevice(old),device:old.device===true,goals:old.goals,watches:old.watches.length,pending:old.pending?.length||0,lastDelivery:old.lastDelivery||null,test:old.testAt?{queuedAt:old.testAt,result:old.testResult||'queued',receivedAt:old.testReceivedAt||null}:null});
   if(data.action==='receipt'){
    if(!activeDevice(old)||typeof data.receipt!=='string'||data.receipt!==old.testId||!old.testAt||now-old.testAt>5*MIN)return reply724({error:'Testnotisen är inte aktuell.'},409);
    old.testReceivedAt=old.testReceivedAt||now;await this.storage.put(k,old);return reply724({ok:true});
   }
   if(!activeDevice(old))return reply724({error:'Aktivera mobilnotiser eller målnotis först.'},409);
   if(old.testAt&&now-old.testAt<MIN)return reply724({error:'Vänta en minut mellan testnotiser.'},429);
   old.testAt=now;old.testResult='queued';old.testId=crypto.randomUUID();old.testReceivedAt=null;old.revision=crypto.randomUUID();
   putPending(old,{title:'Hockeysurr · Testnotis',body:'Bakgrundsnotiser från Hockeysurr. Du behöver inte ha appen öppen.',tag:'test-push',url:'/?watches=1',receipt:old.testId},'test',now,null,15000);
   await this.storage.put(k,old);await this.wake(now+15000);return reply724({ok:true,delaySeconds:15});
  }
  const all=await this.storage.list({prefix:'device:'});
  if(!old&&(all.size>=MAX_DEVICES||[...all.values()].filter(x=>x.owner===data.owner).length>=4))return reply724({error:'Testgränsen för notiser är nådd.'},429);
  const {watches,goals}=data.prefs;const deviceEnabled=data.prefs.device===true;
  if(!deviceEnabled&&!watches.length&&!goals.length){await this.storage.delete(k);return reply724({ok:true})}
  const record={owner:data.owner,sub:data.sub,watches,goals,device:deviceEnabled,expires:now+30*DAY,revision:crypto.randomUUID(),seen:old?.seen||[],newsReady:old?.newsReady||false,goalDeadline:Object.fromEntries(goals.map(id=>[id,old?.goalDeadline?.[id]||now+6*3600000])),goalSince:Object.fromEntries(goals.map(id=>[id,old?.goalSince?.[id]||now])),goalState:Object.fromEntries(Object.entries(old?.goalState||{}).filter(([id])=>goals.includes(id))),registered:old?.registered||now,pending:old?.pending||[],testAt:old?.testAt,testResult:old?.testResult,testId:old?.testId,testReceivedAt:old?.testReceivedAt,lastDelivery:old?.lastDelivery};
  if(JSON.stringify(old?.watches)!==JSON.stringify(watches)){record.newsReady=false;record.pending=record.pending.filter(p=>p.kind!=='watch')}
  record.pending=record.pending.filter(p=>permitted(record,p));
  // Establish a baseline right when the viewer opts in. A fixture registered
  // before face-off may safely start at 0–0 even if the first report contains a goal.
  const fresh=goals.filter(id=>!old?.goals?.includes(id));
  if(fresh.length&&(this.env.BETA_SWEHOCKEY==='true'||this.env.PLAY_SPORT_DATA_APPROVED==='true')){
   try{const day=await todayGames738(clubs,this.fetcher,now,true);
    await Promise.all(day.filter(g=>fresh.includes(g.matchId)).map(async g=>{
     if(Date.parse(g.date)>=now){record.goalState[g.matchId]={score:[0,0],reportedAt:new Date(now).toISOString()};return}
     try{const report=await reports(g,this.fetcher,now);const u=goalUpdate739(null,report);if(u.prior)record.goalState[g.matchId]=u.prior}catch{}
    }));
   }catch{}
  }
  await this.storage.put(k,record);await this.wake(watches.length||goals.length||record.pending.length?this.now()+1000:record.expires);
  return reply724({ok:true});
 }
 async alarm(){
  await this.ready;const now=this.now(),all=await this.storage.list({prefix:'device:'});let next=Infinity;
  // Install a watchdog before any network call. Pending deliveries survive errors.
  if([...all.values()].some(r=>r.expires>now&&(r.goals.length||r.watches.length||r.pending?.length)))await this.storage.setAlarm(now+MIN);
  const records=[...all].filter(([,r])=>r.expires>now);
  const needGoals=records.some(([,r])=>r.goals.length),needNews=records.some(([,r])=>r.watches.length);
  const lastNews=await this.storage.get('newsCheck')||0,newsDue=needNews&&now-lastNews>=5*MIN;
  const [day,digest]=await Promise.all([
   needGoals&&(this.env.BETA_SWEHOCKEY==='true'||this.env.PLAY_SPORT_DATA_APPROVED==='true')?todayGames738(clubs,this.fetcher,now,true).catch(()=>null):null,
   newsDue?latestDigest(this.env).catch(()=>null):null
  ]);
  if(newsDue&&digest?.updatedAt)await this.storage.put('newsCheck',now);
  const ids=new Set(records.flatMap(([,r])=>r.goals)),games=new Map();
  await Promise.all((day||[]).filter(g=>ids.has(g.matchId)&&Date.parse(g.date)<=now&&now-Date.parse(g.date)<5*3600000).map(async g=>{try{games.set(g.matchId,{...g,...await reports(g,this.fetcher,now)})}catch{}}));
  for(const [k,r] of all){
   if(r.expires<=now){const current=await this.storage.get(k);if(current?.expires===r.expires)await this.storage.delete(k);continue}
   r.pending||=[];r.goalState||={};r.finished||=[];
   if(r.device===true)next=Math.min(next,r.expires);
   for(const id of r.goals){
    const fixture=day?.find(g=>g.matchId===id),since=r.goalSince?.[id]||now;
    if(!r.goalState[id]&&fixture&&since<=Date.parse(fixture.date))r.goalState[id]={score:[0,0],reportedAt:new Date(since).toISOString()};
    const game=games.get(id);if(!game)continue;
    const update=goalUpdate739(r.goalState[id],game);if(update.prior)r.goalState[id]=update.prior;
    for(const message of update.messages||[])putPending(r,message,'goal',now,id);
    if(game.phase==='final'){r.finished.push(id);r.goals=r.goals.filter(x=>x!==id)}
   }
   r.goals=r.goals.filter(id=>now<(r.goalDeadline?.[id]||r.registered+6*3600000)&&!day?.some(g=>g.matchId===id&&now-Date.parse(g.date)>=5*3600000));
   if(r.goals.length){const live=r.goals.some(id=>!day||day.some(g=>g.matchId===id&&Date.parse(g.date)<=now));next=Math.min(next,now+(live?15000:MIN))}
   if(digest?.updatedAt&&r.watches.length){
    const items=[...new Map(r.watches.flatMap(w=>filterDigest(digest.items,{team:w.team||'',query:w.q,days:w.days,now})).filter(a=>Date.parse(a.date)>=now-DAY).map(a=>[a.url,a])).values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
    const fresh=items.filter(a=>!r.seen.includes(a.url));
    if(r.newsReady&&fresh.length)putPending(r,{title:'Hockeysurr · Bevakningar',body:String(fresh[0].title).slice(0,150)+(fresh.length>1?' · +'+(fresh.length-1)+' nya':''),tag:'watch-'+Date.parse(fresh[0].date),url:'/?watches=1'},'watch',now);
    r.seen=[...new Set([...items.map(a=>a.url),...r.seen])].slice(0,300);r.newsReady=true;
   }
   if(r.watches.length)next=Math.min(next,now+5*MIN);
   const latest=await this.storage.get(k);if(!latest||latest.revision!==r.revision||latest.expires!==r.expires)continue;
   r.pending=r.pending.filter(p=>permitted(r,p)&&now-p.created<5*MIN&&p.attempts<5);
   await this.storage.put(k,r);
   for(const p of [...r.pending]){
    if(p.notBefore>now){next=Math.min(next,p.notBefore);continue}
    const current=await this.storage.get(k);if(!current||current.revision!==r.revision||current.expires!==r.expires)break;
    let result='retry';try{result=await deliver(r.sub,p.message,this.key,this.fetcher)}catch{}
    const currentAfter=await this.storage.get(k);if(!currentAfter||currentAfter.revision!==r.revision||currentAfter.expires!==r.expires)break;
    r.lastDelivery={at:this.now(),result,kind:p.kind};
    if(p.kind==='test'){r.testResult=result;if(currentAfter.testId===r.testId&&currentAfter.testReceivedAt)r.testReceivedAt=currentAfter.testReceivedAt;}
    if(result==='gone'){await this.storage.delete(k);break}
    if(result==='ok')r.pending=r.pending.filter(x=>x!==p);
    else{p.attempts++;p.notBefore=this.now()+Math.min(MIN,15000*2**(p.attempts-1));next=Math.min(next,p.notBefore);if(p.attempts>=5)r.pending=r.pending.filter(x=>x!==p)}
    await this.storage.put(k,r);
   }
   const current=await this.storage.get(k);if(current&&current.revision===r.revision&&current.expires===r.expires&&!activeDevice(current)&&!current.pending.length)await this.storage.delete(k);
  }
  if(Number.isFinite(next)){const due=await this.storage.getAlarm();if(due===now+MIN||!due||due>next)await this.storage.setAlarm(Math.max(this.now()+1000,next))}
  else if((await this.storage.list({prefix:'device:'})).size===0&&this.storage.deleteAlarm)await this.storage.deleteAlarm();
 }
}

export async function pushRoute739(req,env,clubs){
 if(!env.PLAY_PUSH739)return reply724({error:'Bakgrundsnotiser är inte aktiverade på servern.'},503);
 if(crossSite718(req))return reply724({error:'Ogiltig källa.'},403);
 const action=new URL(req.url).pathname.split('/').pop();
 if(!['key','sync','remove','test','status','receipt'].includes(action)||req.method!==(action==='key'?'GET':'POST'))return reply724({error:'Ogiltig metod.'},405);
 const user=await identity712(req,env).catch(()=>null);if(user?.state!=='account')return reply724({error:'Logga in med ditt verifierade betakonto först.'},401);
 const stub=env.PLAY_PUSH739.get(env.PLAY_PUSH739.idFromName('beta-devices-v1'));
 if(action==='key')return stub.fetch('https://push.internal/',{method:'POST',body:JSON.stringify({action})});
 let body;try{body=JSON.parse(await bounded724(req,14000))}catch{return reply724({error:'Ogiltiga notisinställningar.'},400)}
 const sub=validateSubscription739(body.sub);if(!sub)return reply724({error:'Notistjänsten stöds inte på den här enheten.'},400);
 return stub.fetch('https://push.internal/',{method:'POST',body:JSON.stringify({action,sub,owner:await accountHash712(user.key),prefs:watchPrefs739(body,clubs),receipt:typeof body.receipt==='string'&&/^[a-f0-9-]{36}$/i.test(body.receipt)?body.receipt:null})});
}
export const serviceWorker739=String.raw`
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('push',e=>{let d;try{d=e.data.json()}catch{return}if(typeof d.title!=='string'||typeof d.body!=='string')return;e.waitUntil((async()=>{await self.registration.showNotification(d.title.slice(0,120),{body:d.body.slice(0,180),tag:d.tag,icon:'/icon.svg',data:{url:/^\/\?(?:watches=1|match=\d{7})$/.test(d.url)?d.url:'/'}});if(d.tag==='test-push'&&typeof d.receipt==='string'&&/^[a-f0-9-]{36}$/i.test(d.receipt)){try{const sub=await self.registration.pushManager.getSubscription();if(sub)await fetch('/api/push739/receipt',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),receipt:d.receipt}),signal:AbortSignal.timeout(6000)})}catch{}}})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const path=e.notification.data?.url||'/?watches=1';e.waitUntil(clients.openWindow(path))});
`;
