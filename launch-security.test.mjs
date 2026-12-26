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

test('Sluten beta: 40 samtidiga verifierade konton får egna sessioner utan att öppna registrering',async()=>{
 const {handleAccount712,accountMode712,identity712}=await import('./auth712.js');
 const project='insider-test',emails=Array.from({length:40},(_,i)=>'tester'+i+'@example.test');
 const users=new Map(emails.map((email,i)=>['uid-'+i,{email,localId:'uid-'+i,emailVerified:true}]));
 const byEmail=new Map([...users.values()].map(u=>[u.email,u]));
 const env={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PILOT_EMAIL:emails[0],FIREBASE_PILOT_EMAIL_SECOND:emails[1],FIREBASE_BETA_EMAILS:emails.slice(2).join(',\n'),FORUM:{idFromName:t=>t,get:()=>({fetch:async()=>new Response('ok')})}};
 const old=globalThis.fetch;let calls=0,nextToken=0;
 const tokens=new Map();
 globalThis.fetch=async (url,options)=>{
  calls++;await new Promise(r=>setTimeout(r,1));
  const path=String(url).split('?')[0],body=JSON.parse(options.body);
  if(path.endsWith(':signInWithPassword')){
   const user=byEmail.get(body.email.toLowerCase());assert.ok(user);
   const id=['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:user.localId,exp:Math.floor(Date.now()/1000)+3600,nonce:++nextToken})).toString('base64url'),'test'].join('.');
   tokens.set(id,user);
   return Response.json({idToken:id,refreshToken:'fake-refresh-'+nextToken});
  }
  if(path.endsWith(':lookup'))return Response.json({users:[tokens.get(body.idToken)]});
  throw Error('Oväntat testanrop');
 };
 const call=(cfg,body,cookie='',i=0)=>handleAccount712(new Request('https://example.test/api/account',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json',cookie,'CF-Connecting-IP':'192.0.2.'+(i+1)},body:JSON.stringify(body)}),cfg,async()=>{});
 const login=(email,cfg=env,i=0)=>call(cfg,{action:'login',email,password:'fake-password-123'},'',i);
 const cookieFrom=r=>r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');
 try{
  assert.equal(accountMode712(env),'pilot');
  const results=await Promise.all(emails.map((email,i)=>login(email,env,i)));
  const sessions=await Promise.all(results.map(async (r,i)=>{
   assert.equal(r.status,200);assert.equal((await r.json()).email,emails[i]);
   for(const c of r.headers.getSetCookie())assert.match(c,/Secure; HttpOnly/i);
   return cookieFrom(r);
  }));
  assert.equal(new Set(sessions).size,40);
  const identities=await Promise.all(sessions.map(cookie=>identity712(new Request('https://example.test/api/forum',{headers:{cookie}}),env)));
  assert.equal(new Set(identities.map(x=>x.key)).size,40);
  identities.forEach((u,i)=>assert.equal(u.email,emails[i]));
  const secondDevice=await login(emails[2]);assert.equal(secondDevice.status,200);
  const secondCookie=cookieFrom(secondDevice);assert.notEqual(sessions[2],secondCookie);
  assert.equal((await identity712(new Request('https://example.test',{headers:{cookie:secondCookie}}),env)).key,identities[2].key);
  assert.equal((await call(env,{action:'forumProfile',expectedEmail:emails[3]},sessions[2])).status,409);
  const logout=await call(env,{action:'logout'},sessions[2]);
  assert.match(logout.headers.getSetCookie().join(';'),/Max-Age=0/);
  assert.equal((await call(env,{action:'session'},secondCookie)).status,200);
  const before=calls;
  for(const cfg of [env,{...env,FIREBASE_BETA_EMAILS:emails[2]+',*'},{...env,FIREBASE_BETA_EMAILS:Array.from({length:49},(_,i)=>'extra'+i+'@example.test').join(',')}]){
   assert.equal((await login('outsider@example.test',cfg)).status,403);
  }
  assert.equal((await login(emails[2],{...env,FIREBASE_BETA_EMAILS:emails[2]+',invalid'})).status,403);
  assert.equal(calls,before);
  assert.equal((await login(emails[0],{...env,FIREBASE_BETA_EMAILS:'invalid'})).status,200);
 }finally{globalThis.fetch=old}
});

test('Account request limit: rejects oversize streamed and UTF-8 data before contacting Firebase',async()=>{
 const {handleAccount712}=await import('./auth712.js');
 const env={FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:'insider-test',FIREBASE_PILOT_EMAIL:'tester@example.test',FORUM:{get(){throw Error('must not access storage')}}};
 const old=globalThis.fetch;globalThis.fetch=async()=>{throw Error('must not contact provider')};
 const headers={origin:'https://example.test','content-type':'application/json'};
 const encode=new TextEncoder();let cancelled=false,pulls=0;
 const stream=new ReadableStream({pull(controller){pulls++;controller.enqueue(encode.encode('x'.repeat(2048)))},cancel(){cancelled=true}});
 try{
  const r=await handleAccount712(new Request('https://example.test/api/account',{method:'POST',headers,body:stream,duplex:'half'}),env,async()=>{});
  assert.equal(r.status,413);assert.equal(cancelled,true);assert.ok(pulls<=4);
  const body=JSON.stringify({action:'session',padding:'å'.repeat(2200)});
  assert.ok(body.length<4096);assert.ok(encode.encode(body).length>4096);
  assert.equal((await handleAccount712(new Request('https://example.test/api/account',{method:'POST',headers,body}),env,async()=>{})).status,413);
  const valid=await handleAccount712(new Request('https://example.test/api/account',{method:'POST',headers,body:JSON.stringify({action:'session'})}),env,async()=>{});
  assert.equal(valid.status,200);assert.equal((await valid.json()).signedIn,false);
 }finally{globalThis.fetch=old}
});

test('Closed beta: 50 isolated accounts use the real SQLite rate limiter; shared IP, email and mail quotas stay enforced',async()=>{
 const {DatabaseSync}=await import('node:sqlite');
 const {HockeyForum}=await import('./play725.js');
 const {identity712}=await import('./auth712.js');
 const app=(await import('./play725.js')).default;
 const db=new DatabaseSync(':memory:'),sql={exec(q,...args){if(q.startsWith('CREATE')){db.exec(q);return {toArray:()=>[]}}return {toArray:()=>db.prepare(q).all(...args)}}};
 const room=new HockeyForum({storage:{sql}});
 const project='hockeysurr-qa',emails=Array.from({length:50},(_,i)=>'tester'+i+'@example.test');
 const byMail=new Map(emails.map((email,i)=>[email,{localId:'uid-'+i,email,emailVerified:true}]));
 const tokens=new Map();let calls=0,nonce=0;
 const env={FORUM:{idFromName:t=>t,get:t=>({fetch:(u,o)=>room.fetch(new Request(u,o))})},FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PILOT_EMAIL:emails[0],FIREBASE_PILOT_EMAIL_SECOND:emails[1],FIREBASE_BETA_EMAILS:emails.slice(2).join(',')};
 const old=globalThis.fetch,now=Date.now,clock=now();Date.now=()=>clock;
 globalThis.fetch=async (u,o)=>{
  const path=String(u).split('?')[0],body=JSON.parse(o.body);calls++;
  if(path.endsWith(':signInWithPassword')){const user=byMail.get(body.email);assert.ok(user);const token=['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:user.localId,exp:clock/1000+3600,nonce:++nonce})).toString('base64url'),'test'].join('.');tokens.set(token,user);return Response.json({idToken:token,refreshToken:'fake-refresh-'+nonce})}
  if(path.endsWith(':lookup'))return Response.json({users:[tokens.get(body.idToken)]});
  if(path.endsWith(':sendOobCode'))return Response.json({});
  throw Error('Unexpected mocked provider call');
 };
 const call=(action,email,ip,cookie='')=>app.fetch(new Request('https://example.test/api/account',{method:'POST',headers:{origin:'https://example.test','content-type':'application/json','CF-Connecting-IP':ip,cookie},body:JSON.stringify({action,email,password:'fake-test-password'})}),env);
 const cookie=r=>r.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ');
 try{
  const responses=await Promise.all(emails.map((email,i)=>call('login',email,'192.0.2.'+(i+1))));
  assert.equal(responses.filter(r=>r.status===200).length,50);
  const distinct=await Promise.all(responses.map(async(r,i)=>{assert.equal((await r.json()).email,emails[i]);return identity712(new Request('https://example.test/api/forum',{headers:{cookie:cookie(r)}}),env)}));
  assert.equal(new Set(distinct.map(u=>u.key)).size,50);
  const before=calls;assert.equal((await call('login','outsider@example.test','192.0.2.100')).status,403);assert.equal(calls,before);
  // Shared addresses have their own intentionally unchanged 30-request safety limit.
  const shared=await Promise.all(emails.slice(0,31).map(email=>call('login',email,'198.51.100.1')));
  assert.equal(shared.filter(r=>r.status===200).length,30);assert.equal(shared.filter(r=>r.status===429).length,1);
  // Repeated mail actions stay below the per-address and mail-specific limits.
  const mail=emails[49];for(let i=0;i<3;i++)assert.equal((await call('resend',mail,'203.0.113.1')).status,200);
  assert.equal((await call('resend',mail,'203.0.113.1')).status,429);
  for(let i=0;i<3;i++)assert.equal((await call('login',mail,'203.0.113.2')).status,200);
  assert.equal((await call('login',mail,'203.0.113.2')).status,429);
 }finally{globalThis.fetch=old;Date.now=now;db.close()}
});
