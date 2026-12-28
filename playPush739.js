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
 const url=new URL(s.endpoint),header=b64(enc.encode(JSON.stringify({typ:'JWT',alg:'ES256'}))),claims=b64(enc.encode(JSON.stringify({aud:url.origin,exp:Math.floor(Date.now()/1000)+3600,sub:'mailto:haggdigital.support@gmail.com'}))),unsigned=header+'.'+claims;
 const signer=await crypto.subtle.importKey('jwk',key.private,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const token=unsigned+'.'+b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signer,enc.encode(unsigned)));
 const r=await fetcher(s.endpoint,{method:'POST',headers:{Authorization:'vapid t='+token+', k='+key.public,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'300',Urgency:'normal'},body:await encrypt739(s,payload),redirect:'error',signal:AbortSignal.timeout(8000)});
 return r.status===404||r.status===410?'gone':r.ok?'ok':'retry';
}
const goalID=x=>typeof x==='string'&&/^\d{7}$/.test(x);
export function watchPrefs739(body,clubs){
 const goals=Array.isArray(body.goals)?[...new Set(body.goals.filter(goalID))].slice(0,12):[];
 const watches=Array.isArray(body.watches)?body.watches.filter(w=>w&&typeof w.q==='string'&&w.q.length<=100&&(w.team===null||Object.hasOwn(clubs,w.team))&&[1,7,30,90].includes(w.days)).slice(0,10).map(({q,team,days})=>({q:q.trim(),team,days})):[];
 return {goals,watches}
}
export function goalUpdate739(prior,g){
 if(!g||!['playing','break','stopped','final'].includes(g.phase)||!Number.isInteger(g.hs)||!Number.isInteger(g.as)||!g.reportedAt)return {prior};
 const score=[g.hs,g.as],next={score,reportedAt:g.reportedAt};
 if(!prior||Date.parse(g.reportedAt)<=Date.parse(prior.reportedAt))return {prior:prior||next};
 if(score[0]<prior.score[0]||score[1]<prior.score[1]||score[0]+score[1]===prior.score[0]+prior.score[1])return {prior:next};
 const e=g.events?.find(e=>e.kind==='goal'&&e.hs===g.hs&&e.as===g.as);
 const name=e&&e.player?e.player+' · '+e.clock:'';
 return {prior:next,message:{title:'Mål · '+g.home.name+' – '+g.away.name,body:score.join(' – ')+(name?' · '+name:''),tag:'match-'+g.matchId+'-'+score.join('-'),url:'/?match='+g.matchId}}
}
// One dedicated object, bounded to the closed beta. Alarms only while opted-in devices exist.
export class PlayPush739{
 constructor(ctx,env){this.storage=ctx.storage;this.env=env;this.ready=ctx.blockConcurrencyWhile(async()=>{this.key=await this.storage.get('vapid');if(!this.key){this.key=await newKey();await this.storage.put('vapid',this.key)}})}
 async fetch(req){
  await this.ready;const data=await req.json(),device=await accountHash712(data.sub?.endpoint||'');
  if(data.action==='key')return reply724({publicKey:this.key.public});
  const k='device:'+device,old=await this.storage.get(k);
  if(data.action==='remove'){if(old?.owner===data.owner)await this.storage.delete(k);return reply724({ok:true})}
  if(data.action!=='sync'||!validateSubscription739(data.sub)||typeof data.owner!=='string')return reply724({error:'Ogiltig prenumeration'},400);
  const all=await this.storage.list({prefix:'device:'});
  if(!old&&(all.size>=MAX_DEVICES||[...all.values()].filter(x=>x.owner===data.owner).length>=4))return reply724({error:'Testgränsen för notiser är nådd.'},429);
  if(old&&old.owner!==data.owner)return reply724({error:'Notisen tillhör ett annat konto på enheten.'},409);
  const {watches,goals}=data.prefs;
  if(!watches.length&&!goals.length){await this.storage.delete(k);return reply724({ok:true})}
  const record={owner:data.owner,sub:data.sub,watches,goals,expires:Date.now()+30*DAY,seen:old?.seen||[],newsReady:old?.newsReady||false,goalDeadline:Object.fromEntries(goals.map(id=>[id,old?.goalDeadline?.[id]||Date.now()+6*3600000])),goalState:Object.fromEntries(Object.entries(old?.goalState||{}).filter(([id])=>goals.includes(id))),registered:old?.registered||Date.now()};
  // New watch definitions establish a fresh baseline rather than replaying old stories.
  if(JSON.stringify(old?.watches)!==JSON.stringify(watches))record.newsReady=false;
  await this.storage.put(k,record);const alarm=await this.storage.getAlarm();if(!alarm||alarm>Date.now()+MIN)await this.storage.setAlarm(Date.now()+5000);
  return reply724({ok:true});
 }
 async alarm(){
  await this.ready;const now=Date.now(),all=await this.storage.list({prefix:'device:'});let active=false,fast=false;
  const records=[...all].filter(([,r])=>r.expires>now);
  const needGoals=records.some(([,r])=>r.goals.length),needNews=records.some(([,r])=>r.watches.length);
  const lastNews=await this.storage.get('newsCheck')||0,newsDue=needNews&&now-lastNews>=5*MIN;
  const [day,digest]=await Promise.all([
   needGoals&&(this.env.BETA_SWEHOCKEY==='true'||this.env.PLAY_SPORT_DATA_APPROVED==='true')?todayGames738(clubs,fetch,now,true).catch(()=>null):null,
   newsDue?latestDigest(this.env):null
  ]);
  if(newsDue&&digest?.updatedAt)await this.storage.put('newsCheck',now);
  const ids=new Set(records.flatMap(([,r])=>r.goals)),games=new Map();
  await Promise.all((day||[]).filter(g=>ids.has(g.matchId)&&Date.parse(g.date)<=now&&now-Date.parse(g.date)<5*3600000).map(async g=>{try{games.set(g.matchId,{...g,...await reports(g,fetch,now)})}catch{}}));
  for(const [k,r] of all){
   if(r.expires<=now){await this.storage.delete(k);continue}
   let messages=[];
   for(const id of r.goals){
    const game=games.get(id);if(!game)continue;
    const update=goalUpdate739(r.goalState[id],game);r.goalState[id]=update.prior;
    if(update.message)messages.push(update.message);
    if(game.phase==='final')r.goals=r.goals.filter(x=>x!==id);else fast=true;
   }
   r.goals=r.goals.filter(id=>now<(r.goalDeadline?.[id]||r.registered+6*3600000)&&!day?.some(g=>g.matchId===id&&now-Date.parse(g.date)>=5*3600000));
   if(r.goals.length)fast=true;
   if(digest?.updatedAt&&r.watches.length){
    const items=[...new Map(r.watches.flatMap(w=>filterDigest(digest.items,{team:w.team||'',query:w.q,days:w.days,now})).filter(a=>Date.parse(a.date)>=now-DAY).map(a=>[a.url,a])).values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
    const fresh=items.filter(a=>!r.seen.includes(a.url));
    if(r.newsReady&&fresh.length)messages.push({title:'Hockeysurr · Bevakningar',body:String(fresh[0].title).slice(0,150)+(fresh.length>1?' · +'+(fresh.length-1)+' nya':''),tag:'watch-'+Date.parse(fresh[0].date),url:'/?watches=1'});
    r.seen=[...new Set([...items.map(a=>a.url),...r.seen])].slice(0,300);r.newsReady=true;
   }
   // Re-read to avoid reviving a removed subscription after asynchronous source calls.
   const latest=await this.storage.get(k);if(!latest||latest.expires!==r.expires)continue;
   if(!r.goals.length&&!r.watches.length&&!messages.length){await this.storage.delete(k);continue}
   // Persist before delivery; do not emit duplicate alerts on automatic alarm retries.
   await this.storage.put(k,r);let gone=false;
   for(const message of messages.slice(0,4)){try{if(await deliver(r.sub,message,this.key)==='gone'){gone=true;break}}catch{}}
   if(gone){await this.storage.delete(k);continue}
   active=true;
  }
  if(active)await this.storage.setAlarm(Date.now()+(fast?MIN:5*MIN));
 }
}
export async function pushRoute739(req,env,clubs){
 if(!env.PLAY_PUSH739)return reply724({error:'Bakgrundsnotiser är inte aktiverade på servern.'},503);
 if(crossSite718(req))return reply724({error:'Ogiltig källa.'},403);
 const action=new URL(req.url).pathname.split('/').pop();
 if(!['key','sync','remove'].includes(action)||req.method!==(action==='key'?'GET':'POST'))return reply724({error:'Ogiltig metod.'},405);
 const user=await identity712(req,env).catch(()=>null);if(user?.state!=='account')return reply724({error:'Logga in med ditt verifierade betakonto först.'},401);
 const stub=env.PLAY_PUSH739.get(env.PLAY_PUSH739.idFromName('beta-devices-v1'));
 if(action==='key')return stub.fetch('https://push.internal/',{method:'POST',body:JSON.stringify({action})});
 let body;try{body=JSON.parse(await bounded724(req,14000))}catch{return reply724({error:'Ogiltiga notisinställningar.'},400)}
 const sub=validateSubscription739(body.sub);if(!sub)return reply724({error:'Notistjänsten stöds inte på den här enheten.'},400);
 return stub.fetch('https://push.internal/',{method:'POST',body:JSON.stringify({action,sub,owner:await accountHash712(user.key),prefs:watchPrefs739(body,clubs)})});
}
export const serviceWorker739=String.raw`
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('push',e=>{let d;try{d=e.data.json()}catch{return}if(typeof d.title!=='string'||typeof d.body!=='string')return;e.waitUntil(self.registration.showNotification(d.title.slice(0,120),{body:d.body.slice(0,180),tag:d.tag,icon:'/icon.svg',data:{url:/^\/\?(?:watches=1|match=\d{7})$/.test(d.url)?d.url:'/'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const path=e.notification.data?.url||'/?watches=1';e.waitUntil(clients.openWindow(path))});
`;
