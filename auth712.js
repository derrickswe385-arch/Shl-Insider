// Passwords and tokens are passed only to Firebase Authentication over HTTPS.
// The Worker never persists a password or returns an authentication token to browser JavaScript.
import { RULES_VERSION717 } from './insider717.js';
const ID='__Host-insiderId',REF='__Host-insiderRefresh';
const state=(signedIn=false,extra={})=>({available:true,signedIn,...extra});
const emailValid712=email=>typeof email==='string'&&email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const public712=env=>env?.FIREBASE_PUBLIC_ACCOUNTS==='1';
const pilotEmail712=env=>typeof env?.FIREBASE_PILOT_EMAIL==='string'?env.FIREBASE_PILOT_EMAIL.trim().toLowerCase():'';
// The secondary address is one exact, independently configured pilot identity, not a wildcard or public registration.
const secondPilotEmail712=env=>typeof env?.FIREBASE_PILOT_EMAIL_SECOND==='string'?env.FIREBASE_PILOT_EMAIL_SECOND.trim().toLowerCase():'';
// Additional closed-beta addresses are explicit identities only. A malformed or
// oversized list fails closed without affecting the two existing pilot accounts.
function betaEmails712(env){
 const raw=env?.FIREBASE_BETA_EMAILS;
 if(typeof raw!=='string'||!raw.trim()||raw.length>13000)return [];
 const emails=[...new Set(raw.split(/[,\r\n]+/).map(x=>x.trim().toLowerCase()).filter(Boolean))];
 return emails.length<=48&&emails.every(x=>emailValid712(x)&&!/[*;,]/.test(x))?emails:[];
}
const allowed712=(env,email)=>public712(env)||(emailValid712(pilotEmail712(env))&&emailValid712(email)&&[pilotEmail712(env),secondPilotEmail712(env),...betaEmails712(env)].filter(emailValid712).includes(email.trim().toLowerCase()));
export function accountConfigured712(env){return !!(env?.FORUM&&typeof env.FIREBASE_API_KEY==='string'&&env.FIREBASE_API_KEY.length>15&&typeof env.FIREBASE_PROJECT_ID==='string'&&/^[a-z0-9][a-z0-9-]{3,63}$/.test(env.FIREBASE_PROJECT_ID)&&(public712(env)||emailValid712(pilotEmail712(env))))}
export function accountMode712(env){return accountConfigured712(env)?public712(env)?'public':'pilot':'disabled'}
function cookies712(req){const values={};for(const part of (req.headers.get('cookie')||'').split(';')){const [key,...v]=part.trim().split('=');if(key===ID||key===REF)try{values[key]=decodeURIComponent(v.join('='))}catch{}}return values}
function response(data,status=200,session=null){const headers=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});if(session!==null)for(const [key,value,age] of [[ID,session.id,3300],[REF,session.refresh,2592000]])headers.append('Set-Cookie',key+'='+encodeURIComponent(value||'')+'; Path=/; Max-Age='+(value?age:0)+'; Secure; HttpOnly; SameSite=Lax');return new Response(JSON.stringify(data),{status,headers})}
class AuthError extends Error{constructor(code,status=400){super(code);this.code=code;this.status=status}}
async function provider(env,action,body){
 const refresh=action==='refresh',url=(refresh?'https://securetoken.googleapis.com/v1/token':'https://identitytoolkit.googleapis.com/v1/accounts:'+action)+'?key='+encodeURIComponent(env.FIREBASE_API_KEY);
 let result;
 try{result=await fetch(url,{method:'POST',headers:{'Content-Type':refresh?'application/x-www-form-urlencoded':'application/json'},body:refresh?new URLSearchParams(body):JSON.stringify(body),signal:AbortSignal.timeout(8000)})}catch{throw new AuthError('SERVICE',503)}
 let data;try{data=await result.json()}catch{throw new AuthError('SERVICE',503)}
 if(!result.ok)throw new AuthError(String(data?.error?.message||'SERVICE').split(' : ')[0],result.status===429?429:result.status>=500?503:400);
 return data;
}
function claims(token){try{const p=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p),c=>c.charCodeAt(0))))}catch{return {}}}
async function verified(env,id){
 if(typeof id!=='string'||id.length>7000)return null;
 const claim=claims(id),project=env.FIREBASE_PROJECT_ID,now=Date.now()/1000;
 if(claim.aud!==project||claim.iss!=='https://securetoken.google.com/'+project||typeof claim.sub!=='string'||!claim.sub||!(claim.exp>now))return null;
 let data;try{data=await provider(env,'lookup',{idToken:id})}catch(e){if(e.status===400&&['INVALID_ID_TOKEN','TOKEN_EXPIRED','USER_DISABLED','USER_NOT_FOUND','INVALID_USER_TOKEN','CREDENTIAL_TOO_OLD_LOGIN_AGAIN'].includes(e.code))return null;throw e}
 const user=data.users?.[0];
 if(!user?.emailVerified||user.disabled||user.localId!==claim.sub||typeof user.email!=='string'||!allowed712(env,user.email))return null;
 return {state:'account',key:'firebase712:'+project+':'+user.localId,email:user.email,uid:user.localId}
}
export async function identity712(req,env){
 const c=cookies712(req);
 if(!c[ID]&&!c[REF])return {state:'guest'};
 if(!accountConfigured712(env))return {state:'expired'};
 const user=await verified(env,c[ID]);
 return user||{state:'expired'}
}
// An administrator is identified by the immutable Firebase UID, never by a client field or email.
export function isModerator723(env,user){return user?.state==='account'&&typeof env?.MODERATOR_FIREBASE_UID==='string'&&env.MODERATOR_FIREBASE_UID.length>0&&env.MODERATOR_FIREBASE_UID===user.uid}
export async function accountHash712(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).join('-')}
async function rate(env,req,email,mailAction=false){
 const window=Math.floor(Date.now()/600000),ip=req.headers.get('CF-Connecting-IP')||'unknown';
 const [ipKey,mailKey]=await Promise.all([accountHash712('auth712ip:'+window+':'+ip),accountHash712('auth712mail:'+window+':'+email.toLowerCase())]);
 const stub=env.FORUM.get(env.FORUM.idFromName('Grupper'));
 const r=await stub.fetch('https://forum.internal/',{method:'POST',body:JSON.stringify({team:'Grupper',who:'',bucket:'',payload:{action:'rate712',ipKey,mailKey,mailAction}})});
 if(!r.ok)throw new AuthError('RATE',r.status===429?429:503)
}
const authFailure=e=>{
 if(e.status===429||['TOO_MANY_ATTEMPTS_TRY_LATER','QUOTA_EXCEEDED'].includes(e.code))return response({error:'För många försök. Vänta en stund.'},429);
 if(e.status===503)return response({error:'Inloggningstjänsten är tillfälligt otillgänglig. Försök igen.'},503);
 if(['EMAIL_EXISTS','INVALID_LOGIN_CREDENTIALS','INVALID_PASSWORD','EMAIL_NOT_FOUND','USER_DISABLED','INVALID_EMAIL'].includes(e.code))return response({error:'Kunde inte fortsätta. Kontrollera e-post och lösenord. Om du redan skapat ett konto: logga in, återställ lösenordet eller välj Skicka verifieringsmejl igen.'},400);
 return response({error:'Kontot kunde inte uppdateras. Försök igen.'},400);
};
// Enforce the byte limit before buffering a request, even with no Content-Length.
async function readAccountBody712(req,max=4096){
 if(Number(req.headers.get('content-length'))>max)throw new RangeError('Body limit');
 const reader=req.body?.getReader();if(!reader)return '';
 let size=0,raw='';const decoder=new TextDecoder('utf-8',{fatal:true});
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
   if(size>max){try{await reader.cancel()}catch{}throw new RangeError('Body limit')}
   raw+=decoder.decode(value,{stream:true});
  }
  return raw+decoder.decode();
 }finally{reader.releaseLock()}
}
export async function handleAccount712(req,env,purge){
 if(req.method!=='POST')return response({error:'Endast POST.'},405);
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.startsWith('application/json'))return response({error:'Ogiltig begäran.'},403);
 let p;try{p=JSON.parse(await readAccountBody712(req))}catch(e){return e instanceof RangeError?response({error:'För lång begäran.'},413):response({error:'Ogiltig begäran.'},400)}
 if(!p||!['session','logout','login','signup','reset','resend','delete','forumProfile'].includes(p.action))return response({error:'Okänd åtgärd.'},400);
 if(!accountConfigured712(env))return response({available:false,signedIn:false});
 const accountState=(signedIn=false,extra={})=>state(signedIn,{...(!public712(env)?{pilot:true}:{}),...extra});
 const signedState=user=>accountState(true,{email:user.email,...(isModerator723(env,user)?{moderator:true}:{})});
 try{
  if(p.action==='logout')return response(accountState(),200,{});
  if(p.action==='session'){
   const c=cookies712(req),user=await verified(env,c[ID]);
   if(user&&(!c[REF]||claims(c[ID]).exp>Date.now()/1000+2400))return response(signedState(user));
   if(c[REF]){
    try{
     const refreshed=await provider(env,'refresh',{grant_type:'refresh_token',refresh_token:c[REF]});
     const user=await verified(env,refreshed.id_token);
     if(user&&typeof refreshed.refresh_token==='string')return response(signedState(user),200,{id:refreshed.id_token,refresh:refreshed.refresh_token});
    }catch(e){if(user&&(e.status===503||e.status===429))return response(signedState(user));if(e.status===503||e.status===429)throw e}
   }
   if(user)return response(signedState(user));
   return response(accountState(),200,c[ID]||c[REF]?{}:null)
  }
  if(p.action==='forumProfile'){
   // Resolve the same registered profile as Forum, never a guest profile or another user's name.
   const current=await identity712(req,env);
   if(current.state!=='account')return response({error:'Logga in igen för att öppna din forumprofil.'},401);
   if(p.expectedEmail!==current.email)return response({error:'Din session har ändrats. Logga in igen.'},409);
   const team='Grupper',save=Object.hasOwn(p,'nick');
   if(save){
    if(typeof p.nick!=='string'||p.nick.length>80)return response({error:'Använd 2–20 bokstäver, siffror, mellanslag, bindestreck eller understreck.'},400);
    if(p.rulesVersion!==RULES_VERSION717)return response({error:'Godkänn de aktuella forumreglerna innan du sparar profil.'},403)
   }
   const who=await accountHash712(team+current.key);
   const bucket=save?await accountHash712(team+Math.floor(Date.now()/60000)+req.headers.get('cf-connecting-ip')):'';
   const room=env.FORUM.get(env.FORUM.idFromName(team));
   const r=await room.fetch('https://forum.internal/',{method:'POST',body:JSON.stringify({team,who,bucket,payload:save?{action:'register25',nick:p.nick,account712:true}:{action:'lookup25'}})});
   const data=await r.json();
   if(!r.ok)return response({error:data.error||'Forumprofilen kunde inte sparas.'},r.status);
   if(typeof data.nick!=='string')throw new AuthError('SERVICE',503);
   return response(accountState(true,{email:current.email,nick:data.nick}))
  }
  if(p.action==='delete'){
   const current=await identity712(req,env);if(current.state!=='account')return response({error:'Logga in igen för att radera kontot.'},401);
   if(p.expectedEmail!==current.email)return response({error:'Din session har ändrats. Logga in igen innan du raderar kontot.'},409);
   if(typeof p.password!=='string'||!p.password||p.password.length>128)return response({error:'Ange ditt lösenord.'},400);
   await rate(env,req,current.email);
   const auth=await provider(env,'signInWithPassword',{email:current.email,password:p.password,returnSecureToken:true}),user=await verified(env,auth.idToken);
   if(!user||user.key!==current.key)return response({error:'Kontot kunde inte bekräftas.'},403);
   await purge(user.key);
   await provider(env,'delete',{idToken:auth.idToken});
   return response(accountState(false,{message:'Kontot har raderats.'}),200,{})
  }
  const email=typeof p.email==='string'?p.email.trim():'',password=p.password;
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||p.action!=='reset'&&(typeof password!=='string'||password.length<1||password.length>128||p.action==='signup'&&password.length<8))return response({error:'Kontrollera e-postadressen och lösenordet.'},400);
  if(!allowed712(env,email)){
   // In the private pilot, never contact Firebase for non-allowlisted addresses.
   if(p.action==='reset')return response(accountState(false,{message:'Om ett konto är registrerat skickas ett mejl med instruktioner.'}));
   return response({error:'Konton testas just nu och är inte öppna för allmänheten.'},403)
  }
  await rate(env,req,email,['signup','resend','reset'].includes(p.action));
  if(p.action==='reset'){
   try{await provider(env,'sendOobCode',{requestType:'PASSWORD_RESET',email})}catch(e){if(e.status===503||e.status===429||!['EMAIL_NOT_FOUND','USER_DISABLED','INVALID_EMAIL'].includes(e.code))throw e}
   return response(accountState(false,{message:'Om ett konto är registrerat skickas ett mejl med instruktioner.'}))
  }
  const auth=await provider(env,p.action==='signup'?'signUp':'signInWithPassword',{email,password,returnSecureToken:true});
  if(p.action==='signup'||p.action==='resend'){
   try{await provider(env,'sendOobCode',{requestType:'VERIFY_EMAIL',idToken:auth.idToken})}
   catch(e){
    // Registration may already have succeeded. Do not make the user register again.
    if(p.action==='signup')return response(accountState(false,{verificationPending:true,message:'Kontot skapades, men verifieringsmejlet kunde inte skickas just nu. Välj Skicka verifieringsmejl igen.'}));
    if(e.status===429)throw e;
    return response({error:'Verifieringsmejlet kunde inte skickas just nu. Kontot finns kvar. Försök igen om en stund.'},503);
   }
   return response(accountState(false,{verificationPending:true,message:'Kontrollera din e-post och bekräfta adressen. Titta även i skräpposten. Logga sedan in.'}))
  }
  const user=await verified(env,auth.idToken);
  if(!user)return response({error:'Bekräfta först din e-postadress. Du kan be om ett nytt verifieringsmejl.'},403);
  if(typeof auth.refreshToken!=='string'||!auth.refreshToken)throw new AuthError('SERVICE',503);
  return response(signedState(user),200,{id:auth.idToken,refresh:auth.refreshToken})
 }catch(e){return authFailure(e instanceof AuthError?e:new AuthError('SERVICE',503))}
}
