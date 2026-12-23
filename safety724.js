// Private AI report queue. Unreported answer text is never persisted here.
import {identity712,isModerator723,accountHash712} from './auth712.js';
export const ROOM724='__insider_ai_reports_724';
const HOUR=3600000, DAY=24*HOUR, reasons=['felaktigt','olämpligt','annat'];
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
export const reply724=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const error=(msg,status)=>reply724({error:msg},status);
export const excerpt724=value=>typeof value==='string'?value.slice(0,2000):'';
export async function bounded724(req,max){
 if(Number(req.headers.get('content-length'))>max)throw new RangeError();
 const reader=req.body?.getReader();
 if(!reader)return '';
 let bytes=0,raw='',decoder=new TextDecoder();
 try{for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>max){await reader.cancel();throw new RangeError()}raw+=decoder.decode(value,{stream:true})}return raw+decoder.decode()}finally{reader.releaseLock()}
}
function invoke(env,payload){const room=env.FORUM.get(env.FORUM.idFromName(ROOM724));return room.fetch('https://forum.internal/',{method:'POST',body:JSON.stringify({team:ROOM724,payload})})}
const digest=async answer=>accountHash712('answer724:'+answer);
export async function receipt724(res,env){
 if(!res.ok||!env.FORUM)return res;
 let data;try{data=await res.clone().json()}catch{return res}
 const excerpt=excerpt724(data.answer);if(!excerpt.trim()||data.fallback)return res;
 try{
  const result=await invoke(env,{action:'receipt724',digest:await digest(excerpt),id:crypto.randomUUID()});
  if(result.ok){const {id}=await result.json();if(id)data.aiReport={id,excerpt}}
 }catch{} // reporting failure must not interrupt the AI answer
 if(!data.aiReport)return res;
 const h=new Headers(res.headers);h.set('Cache-Control','private, no-store');h.delete('content-length');
 return new Response(JSON.stringify(data),{status:res.status,headers:h});
}
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
export async function reportRoute724(req,env,moderator=false){
 if(req.method!=='POST')return error('Endast POST.',405);
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return error('Ogiltig begäran.',403);
 if(!env.FORUM)return error('Anmälningstjänsten är tillfälligt stängd.',503);
 try{
  const p=JSON.parse(await bounded724(req,10000));if(!p||typeof p!=='object')return error('Ogiltig begäran.',400);
  if(moderator){
   const user=await identity712(req,env);if(!isModerator723(env,user))return error('Logga in med behörigt moderatorkonto.',403);
   if(p.action==='list')return await invoke(env,{action:'list724'});
   if(p.action==='dismiss'&&validId(p.id))return await invoke(env,{action:'dismiss724',id:p.id});
   return error('Okänd åtgärd.',400);
  }
  if(!validId(p.id)||!reasons.includes(p.reason)||typeof p.excerpt!=='string'||p.excerpt.length>2000||!p.excerpt.trim())return error('Ogiltig anmälan.',400);
  // Rate key is kept only for a short window; the report itself has no user ID/email/IP.
  const window=Math.floor(Date.now()/HOUR),ip=req.headers.get('cf-connecting-ip')||'unknown';
  const bucket=await accountHash712('ai-report724:'+window+':'+ip);
  return await invoke(env,{action:'report724',id:p.id,excerpt:p.excerpt,digest:await digest(p.excerpt),reason:p.reason,bucket});
 }catch(e){return error(e instanceof RangeError?'För lång begäran.':e instanceof SyntaxError?'Ogiltig begäran.':'Anmälningstjänsten är tillfälligt otillgänglig.',e instanceof RangeError?413:e instanceof SyntaxError?400:503)}
}
export function queue724(sql,p,now=Date.now()){
 const run=(q,...args)=>sql.exec(q,...args).toArray();
 sql.exec('CREATE TABLE IF NOT EXISTS aiReceipts724(id TEXT PRIMARY KEY,digest TEXT UNIQUE,expires INTEGER); CREATE TABLE IF NOT EXISTS aiReports724(id TEXT PRIMARY KEY,digest TEXT UNIQUE,excerpt TEXT,reason TEXT,created INTEGER); CREATE TABLE IF NOT EXISTS aiRate724(bucket TEXT PRIMARY KEY,n INTEGER,expires INTEGER); CREATE TABLE IF NOT EXISTS aiUsed724(id TEXT PRIMARY KEY,expires INTEGER)');
 run('DELETE FROM aiReceipts724 WHERE expires<=?',now);run('DELETE FROM aiRate724 WHERE expires<=?',now);run('DELETE FROM aiUsed724 WHERE expires<=?',now);run('DELETE FROM aiReports724 WHERE created<=?',now-30*DAY);
 if(p.action==='receipt724'){
  if(!validId(p.id)||typeof p.digest!=='string')return error('Ogiltigt kvitto.',400);
  const old=run('SELECT id FROM aiReceipts724 WHERE digest=?',p.digest)[0];if(old)return reply724(old);
  if(run('SELECT count(*) AS n FROM aiReceipts724')[0].n>=2000)return error('Tillfälligt fullt.',429);
  run('INSERT INTO aiReceipts724 VALUES(?,?,?)',p.id,p.digest,now+HOUR);return reply724({id:p.id});
 }
 if(p.action==='report724'){
  const receipt=run('SELECT digest FROM aiReceipts724 WHERE id=?',p.id)[0];
  if(!receipt||receipt.digest!==p.digest)return error('Anmälan har gått ut. Ställ frågan igen.',400);
  if(run('SELECT id FROM aiUsed724 WHERE id=?',p.id).length||run('SELECT id FROM aiReports724 WHERE digest=?',p.digest).length)return reply724({ok:true,duplicate:true});
  if(run('SELECT count(*) AS n FROM aiReports724')[0].n>=300)return error('Anmälningskön är tillfälligt full.',429);
  const window=Math.floor(now/HOUR),until=(window+1)*HOUR;
  for(const [key,max] of [[p.bucket,3],['global:'+window,30]]){
   const n=run('SELECT n FROM aiRate724 WHERE bucket=?',key)[0]?.n||0;
   if(n>=max)return error('För många anmälningar. Försök igen senare.',429);
  }
  for(const key of [p.bucket,'global:'+window])run('INSERT INTO aiRate724 VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1',key,until);
  run('INSERT OR IGNORE INTO aiUsed724 VALUES(?,?)',p.id,now+HOUR);
  run('INSERT INTO aiReports724 VALUES(?,?,?,?,?)',p.id,p.digest,p.excerpt,p.reason,now);
  return reply724({ok:true});
 }
 if(p.action==='list724')return reply724({reports:run('SELECT id,excerpt,reason,created FROM aiReports724 ORDER BY created DESC LIMIT 300')});
 if(p.action==='dismiss724'){run('DELETE FROM aiReports724 WHERE id=?',p.id);return reply724({ok:true})}
 return error('Ogiltig begäran.',400);
}
export function aiModerator724(){
 return new Response(`<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI-anmälningar · SHL Insider</title><style>body{margin:auto;max-width:760px;padding:24px 16px;background:#0d1d30;color:#f1f7fe;font:16px/1.5 system-ui}a{color:#f4d184}button{padding:10px 16px;margin:6px 6px 6px 0;background:#254765;color:white;border:1px solid #6d849a;border-radius:10px;font:inherit;cursor:pointer}article{padding:16px;border:1px solid #34516d;background:#152b44;border-radius:16px;margin:14px 0;overflow-wrap:anywhere}pre{white-space:pre-wrap;font:inherit}button:disabled{opacity:.5}</style><a href="/moderator">← Forumets moderering</a><h1>AI-anmälningar</h1><p>Här visas enbart anmälda svar, inte hela AI-konversationer. Ta bort granskade ärenden.</p><button id="refresh">Uppdatera</button><p id="status" role="status"></p><div id="queue"></div><script>
 const q=document.getElementById('queue'),status=document.getElementById('status'),refresh=document.getElementById('refresh');
 async function api(action,id){const r=await fetch('/api/ai-moderate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id}),signal:AbortSignal.timeout(20000)}),d=await r.json();if(!r.ok)throw Error(d.error||'Något gick fel.');return d}
 async function load(){refresh.disabled=true;q.replaceChildren();status.textContent='Hämtar…';try{const d=await api('list');status.textContent=d.reports.length?d.reports.length+' anmälningar':'Inga anmälningar.';for(const x of d.reports){const a=document.createElement('article'),h=document.createElement('strong'),pre=document.createElement('pre'),b=document.createElement('button');h.textContent=new Date(x.created).toLocaleString('sv-SE')+' · '+x.reason;pre.textContent=x.excerpt;b.textContent='Markera granskad och radera';b.onclick=async()=>{if(!confirm('Radera denna anmälan?'))return;b.disabled=true;try{await api('dismiss',x.id);await load()}catch(e){status.textContent=e.message;b.disabled=false}};a.append(h,pre,b);q.append(a)}}catch(e){status.textContent=e.message}finally{refresh.disabled=false}}
 refresh.onclick=load;load();
 </script></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-ancestors 'none'"}});
}
