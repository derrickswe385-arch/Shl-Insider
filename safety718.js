// Cost limits count actual attempted provider calls, including errors.
// The shared Durable Object is independent of the public/club forum rooms.
export const BUDGET_ROOM718='__api-budget718';
const DEFAULT718={cloudAI:300,openAI:30,odds:500,papi:8};
const ENV718={cloudAI:'INSIDER_WORKERS_AI_DAILY',openAI:'INSIDER_OPENAI_DAILY',odds:'INSIDER_ODDS_DAILY',papi:'INSIDER_PAPI_DAILY'};
const json718=(data,status=200,extra={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
const int718=(v,fallback,max=100000)=>{const n=Number(v);return Number.isSafeInteger(n)&&n>=1&&n<=max?n:fallback};
export function budgetPolicy718(kind,now,client,daily,monthly){
 if(!Object.hasOwn(DEFAULT718,kind))throw Error('Okänd API-budget');
 const day=Math.floor(now/86400000),d=(day+1)*86400000;
 const limit=int718(daily,DEFAULT718[kind]);
 const prefix=kind+':',buckets=[{key:prefix+'day:'+day,limit,expires:d}];
 if(kind==='cloudAI'||kind==='openAI'){
  const win=Math.floor(now/600000),ends=(win+1)*600000;
  buckets.push({key:prefix+'all10:'+win,limit:kind==='cloudAI'?60:12,expires:ends});
  buckets.push({key:prefix+'client10:'+win+':'+client,limit:kind==='cloudAI'?12:4,expires:ends});
 }else{
  const win=Math.floor(now/60000),ends=(win+1)*60000;
  buckets.push({key:prefix+'minute:'+win,limit:kind==='odds'?20:8,expires:ends});
 }
 if(kind==='odds'&&monthly!=null){
  const n=int718(monthly,0,10000000),at=new Date(now);
  if(n)buckets.push({key:'odds:month:'+at.getUTCFullYear()+'-'+at.getUTCMonth(),limit:n,expires:Date.UTC(at.getUTCFullYear(),at.getUTCMonth()+1,1)});
 }
 return buckets;
}
// Run synchronously inside one Durable Object; every bucket is checked before any is incremented.
export function budgetLedger718(run,{kind,client='',daily,monthly},now=Date.now()){
 if(!Object.hasOwn(DEFAULT718,kind))return json718({error:'Okänd API-budget.'},400);
 if((kind==='cloudAI'||kind==='openAI')&&!/^[a-f0-9]{64}$/.test(client))return json718({error:'Ogiltig anropsidentitet.'},400);
 const rules=budgetPolicy718(kind,now,client,daily,monthly);
 run('DELETE FROM apiBudget718 WHERE expires<=?',now);
 for(const b of rules){
  const row=run('SELECT n FROM apiBudget718 WHERE bucket=?',b.key)[0];
  if((row?.n||0)>=b.limit)return json718({error:'Tillfällig anropsgräns nådd. Försök igen senare.',retryAfter:Math.max(1,Math.ceil((b.expires-now)/1000))},429,{'Retry-After':String(Math.max(1,Math.ceil((b.expires-now)/1000)))});
 }
 for(const b of rules)run('INSERT INTO apiBudget718(bucket,expires,n) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET n=n+1',b.key,b.expires);
 return json718({ok:true});
}
const local718=new Map();
// If the binding is absent in a local/development environment, apply the same limits in memory.
// Production has FORUM; if that binding errors, fail closed instead of bypassing the shared budget.
function localBudget718(input,now=Date.now()){
 const rules=budgetPolicy718(input.kind,now,input.client,input.daily,input.monthly);
 for(const [k,v] of local718)if(v.expires<=now)local718.delete(k);
 for(const b of rules)if((local718.get(b.key)?.n||0)>=b.limit)return json718({error:'Tillfällig anropsgräns nådd. Försök igen senare.'},429,{'Retry-After':String(Math.max(1,Math.ceil((b.expires-now)/1000)))});
 if(local718.size>20000)return json718({error:'Tillfällig anropsgräns nådd.'},429);
 for(const b of rules)local718.set(b.key,{expires:b.expires,n:(local718.get(b.key)?.n||0)+1});
 return json718({ok:true});
}
export function crossSite718(req){
 const origin=req.headers.get('Origin');
 return (origin&&origin!==new URL(req.url).origin)||req.headers.get('Sec-Fetch-Site')==='cross-site';
}
async function clientHash718(req,env){
 const ip=req.headers.get('CF-Connecting-IP')||'unknown',day=Math.floor(Date.now()/86400000);
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('insider-budget:'+day+':'+(env.MODERATOR_SECRET||'')+':'+ip));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
export async function reserve718(req,env,kind){
 const client=kind==='cloudAI'||kind==='openAI'?await clientHash718(req,env):'';
 const input={kind,client,daily:int718(env[ENV718[kind]],DEFAULT718[kind]),monthly:kind==='odds'?env.INSIDER_ODDS_MONTHLY:undefined};
 try{
  const response=env.FORUM?await env.FORUM.get(env.FORUM.idFromName(BUDGET_ROOM718)).fetch('https://forum.internal/',{method:'POST',body:JSON.stringify({team:BUDGET_ROOM718,who:'',bucket:'',payload:{action:'budget718',...input}})}):localBudget718(input);
  if(response.ok)return null;
  if(response.status===429)return json718({error:kind==='odds'||kind==='papi'?'Oddsens skyddsgräns är nådd. Försök igen senare.':'Tillfällig AI-anropsgräns nådd. Försök igen senare.'},429,{'Retry-After':response.headers.get('Retry-After')||'60'});
 }catch{}
 return json718({error:'API-skyddet är tillfälligt otillgängligt. Försök igen senare.'},503);
}
export class BudgetError718 extends Error{
 constructor(status,message){super(message);this.status=status;this.name='BudgetError718'}
}
export async function requireBudget718(req,env,kind){
 if(!req||!env)return;
 const denied=await reserve718(req,env,kind);if(denied){const info=await denied.json();throw new BudgetError718(denied.status,info.error)}
}
