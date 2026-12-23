import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';
const req=path=>new Request('https://example.test'+path);

test('Lansering: ansvarig och kontakt publiceras bara på avsedda sidor med explicit flagga',async()=>{
 const email='public-support@example.test',controller='Testansvarig Ägare',config={INSIDER_PRIVACY_CONTACT:email,INSIDER_PRIVACY_CONTROLLER:controller};
 for(const path of ['/integritet','/radera-konto','/forumregler']){
  const hidden=await(await worker.fetch(req(path),config)).text();assert.ok(!hidden.includes(email));assert.ok(!hidden.includes(controller));
  const r=await worker.fetch(req(path),{...config,INSIDER_PUBLISH_CONTACT:'1'}),visible=await r.text();
  assert.equal(visible.includes('mailto:'+email),path!=='/forumregler');
  assert.equal(visible.includes(controller),path==='/integritet');
  assert.match(r.headers.get('cache-control'),/no-store/);
 }
 const invalid=await(await worker.fetch(req('/integritet'),{...config,INSIDER_PUBLISH_CONTACT:'1',INSIDER_PRIVACY_CONTROLLER:'<img src=x onerror=alert(1)>'})).text();assert.doesNotMatch(invalid,/<img src=x/);
 const invalidMail=await(await worker.fetch(req('/radera-konto'),{...config,INSIDER_PUBLISH_CONTACT:'1',INSIDER_PRIVACY_CONTACT:'fake@example.test?body=oops'})).text();assert.doesNotMatch(invalidMail,/mailto:/);
});

test('Lansering: exakt andra pilotadress behåller första, kräver verifiering och ger inte moderatorrätt automatiskt',async()=>{
 const {handleAccount712,accountMode712,identity712}=await import('./auth712.js');
 const project='insider-test',first='first@example.test',second='second@example.test',other='other@example.test',password='test-password-123';
 const base={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PILOT_EMAIL:first,FORUM:{idFromName:t=>t,get:()=>({fetch:async()=>new Response('ok')})}};
 const env={...base,FIREBASE_PILOT_EMAIL_SECOND:second};
 const old=globalThis.fetch,requests=[];
 let verified=false,mail=first,uid='first-uid';
 const token=()=>['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:uid,exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'test'].join('.');
 globalThis.fetch=async (u,o)=>{
  const path=String(u).split('?')[0];requests.push(path);
  if(path.endsWith(':signUp')||path.endsWith(':signInWithPassword')){mail=JSON.parse(o.body).email.toLowerCase();uid=mail===first?'first-uid':'second-uid';return Response.json({idToken:token(),refreshToken:'fake-refresh'});}
  if(path.endsWith(':sendOobCode'))return Response.json({});
  if(path.endsWith(':lookup'))return Response.json({users:[{localId:uid,email:mail,emailVerified:verified}]});
  throw Error('Oväntat testanrop');
 };
 const call=(cfg,action,email=second,cookie='')=>handleAccount712(new Request('https://example.test/api/account',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json',cookie},body:JSON.stringify({action,email,password})}),cfg,async()=>{});
 try{
  assert.equal(accountMode712(env),'pilot');
  assert.equal(accountMode712({...env,FIREBASE_PILOT_EMAIL:''}),'disabled');
  assert.equal((await call(base,'signup')).status,403);
  assert.equal((await call({...env,FIREBASE_PILOT_EMAIL_SECOND:'*@example.test'},'signup',other)).status,403);
  assert.equal((await call({...env,FIREBASE_PILOT_EMAIL_SECOND:'second@example.test,other@example.test'},'signup',other)).status,403);
  for(const action of ['signup','login','resend'])assert.equal((await call(env,action,other)).status,403);
  assert.equal(requests.length,0);
  assert.equal((await call(env,'signup')).status,200);
  assert.equal((await call(env,'login')).status,403);
  verified=true;
  const r=await call(env,'login',second.toUpperCase());assert.equal(r.status,200);
  assert.deepEqual(await r.json(),{available:true,signedIn:true,pilot:true,email:second});
  const cookie=r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
  assert.equal((await identity712(new Request('https://example.test/api/forum',{headers:{cookie}}),env)).uid,'second-uid');
  assert.equal((await identity712(new Request('https://example.test/api/forum',{headers:{cookie}}),base)).state,'expired');
  const firstLogin=await call(env,'login',first);assert.equal(firstLogin.status,200);assert.equal((await firstLogin.json()).email,first);
  const admin=await call({...env,MODERATOR_FIREBASE_UID:'second-uid'},'login',second);assert.equal((await admin.json()).moderator,true);
 }finally{globalThis.fetch=old}
});
