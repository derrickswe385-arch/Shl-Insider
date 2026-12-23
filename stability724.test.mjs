import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker,{HockeyForum} from './stability724.js';
import {receipt724,ROOM724} from './safety724.js';
import {photoHold724} from './photoHold724.js';
const origin='https://example.test';
const request=(path,body,headers={})=>new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{origin,'content-type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});
function rooms(){
 const objects=new Map();
 return {objects,env:{FORUM:{idFromName:t=>t,get:t=>{
  if(!objects.has(t)){
   const db=new DatabaseSync(':memory:'),sql={exec(q,...args){if(q.startsWith('CREATE')){db.exec(q);return {toArray:()=>[]}}return {toArray:()=>db.prepare(q).all(...args)}}};
   const inst=new HockeyForum({storage:{sql}});objects.set(t,{db,fetch:(u,o)=>inst.fetch(new Request(u,o))});
  }return objects.get(t)
 }}},close(){for(const o of objects.values())o.db.close()}};
}
test('7.24: photos awaiting license confirmation are excluded and the report UI is valid',async()=>{
 const h=await (await worker.fetch(request('/'))).text();
 assert.match(h,/\<small\>Version 7\.24\<\/small\>/);assert.doesNotMatch(h,/Version 7\.20<\/small>/);
 assert.match(h,/reportButton724\(turn,d\)/);assert.match(h,/reportButton724\(out,d\)/);
 assert.match(h,/Endast godkända testadresser/);assert.match(h,/Ingen internetanslutning/);
 for(const name of ['archive20','more21']){
  const raw=h.match(new RegExp('const '+name+'=([^\\n]+)'))[1];
  for(const item of JSON.parse(raw))assert.ok(!photoHold724.map(decodeURIComponent).includes(decodeURIComponent(item[3])));
 }
 for(const id of ['56','70','72'])assert.equal((await worker.fetch(request('/ice19/'+id+'.webp'))).status,404);
 for(const match of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(match[1]);
 assert.match(await(await worker.fetch(request('/integritet'))).text(),/Anmäl AI-svar/);
 assert.match(await(await worker.fetch(request('/moderator'))).text(),/moderator-ai/);
});
test('7.24: reports need a matching receipt, private moderator, duplicate and spam protection',async()=>{
 const r=rooms(),env=r.env;
 try{
  async function getReceipt(answer){const d=await(await receipt724(Response.json({answer,sources:[]}),env)).json();return d.aiReport}
  const a=await getReceipt('Första svaret'),room=r.objects.get(ROOM724);
  assert.equal(room.db.prepare('SELECT count(*) n FROM aiReports724').get().n,0);
  assert.equal(room.db.prepare('SELECT count(*) n FROM aiReceipts724').get().n,1);
  assert.ok(!JSON.stringify(room.db.prepare('SELECT * FROM aiReceipts724').all()).includes('Första svaret'));
  const post=(body,headers={})=>worker.fetch(request('/api/ai-report',body,headers),env);
  assert.equal((await post({...a,reason:'felaktigt',excerpt:'förfalskat'})).status,400);
  assert.equal((await post({...a,reason:'felaktigt'},{origin:'https://evil.test'})).status,403);
  assert.equal((await post({...a,reason:'felaktigt'})).status,200);
  assert.equal((await(await post({...a,reason:'annat'})).json()).duplicate,true);
  assert.equal((await worker.fetch(request('/api/ai-moderate',{action:'list'}),env)).status,403);
  const items=room.db.prepare('SELECT * FROM aiReports724').all();assert.equal(items.length,1);assert.equal(items[0].excerpt,'Första svaret');assert.ok(!Object.hasOwn(items[0],'ip'));
  for(const n of [2,3])assert.equal((await post({...await getReceipt('Svar '+n),reason:'annat'})).status,200);
  assert.equal((await post({...await getReceipt('Svar 4'),reason:'annat'})).status,429);
  room.db.prepare('UPDATE aiReceipts724 SET expires=0').run();
  assert.equal((await post({...a,reason:'annat'},{'cf-connecting-ip':'another'})).status,400);
 }finally{r.close()}
});
test('7.24: verifieringsmejl är begränsade separat; normal inloggning använder befintligt skydd',async()=>{
 const r=rooms();
 try{
  const room=r.env.FORUM.get('Grupper'),payload={action:'rate712',ipKey:'ip',mailKey:'mail',mailAction:true};
  const call=p=>room.fetch('https://forum.internal/',{method:'POST',body:JSON.stringify({team:'Grupper',payload:p})});
  for(let i=0;i<3;i++)assert.equal((await call(payload)).status,200);
  assert.equal((await call(payload)).status,429);
  assert.equal((await call({...payload,mailAction:false})).status,200);
 }finally{r.close()}
});
test('7.24: simulated purge removes one account’s profile, scores and game runs, not other accounts',async()=>{
 const r=rooms();
 try{
  const room=r.env.FORUM.get('Grupper'),db=room.db;
  for(const [who,nick] of [['owner','Ägare'],['other','Annan']]){
   db.prepare('INSERT INTO profiles25 VALUES(?,?,?,?)').run(who,nick,nick,Date.now()+10000);
   db.prepare('INSERT INTO hockeyScores720 VALUES(?,?,?,?,?)').run(who,2,1,'FBK',Date.now());
   db.prepare('INSERT INTO hockeyRuns720 VALUES(?,?,?,?,?,?)').run(who,'test-token-'+who,1,'FBK',Date.now(),0);
  }
  assert.equal((await room.fetch('https://forum.internal/',{method:'POST',body:JSON.stringify({team:'Grupper',who:'owner',payload:{action:'purge712'}})})).status,200);
  for(const table of ['profiles25','hockeyScores720','hockeyRuns720'])assert.deepEqual(db.prepare('SELECT who FROM '+table).all().map(row=>row.who),['other']);
 }finally{r.close()}
});
test('7.24: health confirms new entrypoint, oversized request rejected before AI',async()=>{
 const health=await(await worker.fetch(request('/api/health'))).json();assert.equal(health.stability,'7.24');
 assert.equal((await worker.fetch(request('/api/ask',{q:'a'.repeat(17000)}))).status,413);
});
test('7.24: shared table cache coalesces requests; stale table survives a short outage',async()=>{
 const originalFetch=globalThis.fetch,oldCaches=globalThis.caches,cache=new Map();
 globalThis.caches={default:{match:async key=>cache.get(key.url)?.clone(),put:async(key,r)=>cache.set(key.url,r.clone())}};
 const teams=['Färjestad BK','Frölunda HC','Skellefteå AIK','Örebro HK','IF Malmö Redhawks','Rögle BK','Växjö Lakers HC','Brynäs IF','Timrå IK','Luleå HF','Djurgårdens IF','IF Björklöven','Linköping HC','HV 71'];
 const h='<title>SHL | stats.swehockey.se</title>'+teams.map((x,i)=>'<tr>'+[i+1,x,10,5,0,5,'20:20 (0)',0,15,0,0,0,0].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
 let calls=0,broken=false;
 globalThis.fetch=async url=>{calls++;return !broken&&String(url).includes('/Standings/')?new Response(h):new Response('Error',{status:503})};
 try{
  const path='/api/table?season=2027',a=await Promise.all(Array.from({length:30},()=>worker.fetch(request(path))));
  for(const response of a){assert.equal(response.status,200);assert.equal((await response.json()).rows.length,14)}assert.equal(calls,3);
  const warm=await Promise.all(Array.from({length:20},()=>worker.fetch(request(path))));
  for(const response of warm){assert.equal(response.status,200);assert.equal((await response.json()).rows.length,14)}assert.equal(calls,3);
  const [key,record]=[...cache.entries()][0];const data=await record.json();data.at-=100000;cache.set(key,Response.json(data));broken=true;
  const stale=await(await worker.fetch(request(path))).json();assert.equal(stale.stale,true);assert.equal(stale.rows.length,14);
  data.at=Date.now()-16*60_000;cache.set(key,Response.json(data));
  const expired=await(await worker.fetch(request(path))).json();assert.notEqual(expired.stale,true);
 }finally{globalThis.fetch=originalFetch;if(oldCaches===undefined)delete globalThis.caches;else globalThis.caches=oldCaches}
});
test('7.24: exact verified Firebase moderator sees and removes a reported response',async()=>{
 const r=rooms(),old=globalThis.fetch,project='report-pilot',email='admin@example.test',uid='admin-uid';
 const env={...r.env,FIREBASE_API_KEY:'fake-test-key-123456789',FIREBASE_PROJECT_ID:project,FIREBASE_PILOT_EMAIL:email,MODERATOR_FIREBASE_UID:uid};
 const token=['e30',Buffer.from(JSON.stringify({aud:project,iss:'https://securetoken.google.com/'+project,sub:uid,exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'test'].join('.');
 globalThis.fetch=async url=>{
  if(String(url).includes('accounts:signInWithPassword'))return Response.json({idToken:token,refreshToken:'fake-refresh'});
  if(String(url).includes('accounts:lookup'))return Response.json({users:[{localId:uid,email,emailVerified:true}]});
  throw Error('Unexpected request');
 };
 try{
  const auth=await worker.fetch(request('/api/account',{action:'login',email,password:'test-password'}),env);
  assert.equal(auth.status,200);const cookie=auth.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ');
  const a=(await(await receipt724(Response.json({answer:'Testad anmälan'}),env)).json()).aiReport;
  assert.equal((await worker.fetch(request('/api/ai-report',{...a,reason:'felaktigt'}),env)).status,200);
  const call=(action,id,config=env)=>worker.fetch(request('/api/ai-moderate',{action,id},{cookie}),config);
  assert.equal((await call('list',undefined,{...env,MODERATOR_FIREBASE_UID:'other'})).status,403);
  const items=(await(await call('list')).json()).reports;assert.equal(items.length,1);assert.equal(items[0].excerpt,'Testad anmälan');
  assert.equal((await call('dismiss',items[0].id)).status,200);
  assert.equal((await(await call('list')).json()).reports.length,0);
 }finally{globalThis.fetch=old;r.close()}
});

test('7.24: AI reporting rejects invalid methods, origins, media types and malformed or oversized bodies without storage',async()=>{
 const r=rooms();
 try{
  const path='/api/ai-report', bad=(body,headers)=>new Request(origin+path,{method:'POST',headers,body});
  assert.equal((await worker.fetch(request(path),r.env)).status,405);
  assert.equal((await worker.fetch(bad('{}',{'content-type':'application/json'}),r.env)).status,403);
  assert.equal((await worker.fetch(bad('{}',{origin,'content-type':'text/plain'}),r.env)).status,403);
  assert.equal((await worker.fetch(bad('{',{origin,'content-type':'application/json'}),r.env)).status,400);
  assert.equal((await worker.fetch(bad(' '.repeat(10001),{origin,'content-type':'application/json'}),r.env)).status,413);
  assert.equal((await worker.fetch(request(path,{id:'fake',reason:'annat',excerpt:'test'}),r.env)).status,400);
  assert.equal(r.objects.size,0);
 }finally{r.close()}
});
test('7.24: an hour-wide reporting cap stops 31st distinct simulated reporter; duplicates do not spend quota',async()=>{
 const r=rooms();
 try{
  for(let i=0;i<31;i++){
   const a=(await(await receipt724(Response.json({answer:'Test answer '+i}),r.env)).json()).aiReport;
   const headers={'cf-connecting-ip':'192.0.2.'+(i+1)};
   assert.equal((await worker.fetch(request('/api/ai-report',{...a,reason:'annat'},headers),r.env)).status,i<30?200:429);
   if(i===2)assert.equal((await(await worker.fetch(request('/api/ai-report',{...a,reason:'annat'},headers),r.env)).json()).duplicate,true);
  }
  const db=r.objects.get(ROOM724).db;
  assert.equal(db.prepare('SELECT count(*) n FROM aiReports724').get().n,30);
 }finally{r.close()}
});
test('7.24: AI moderator renders reported excerpts as text, not markup',async()=>{
 const html=await(await worker.fetch(request('/moderator-ai'))).text();
 assert.match(html,/pre\.textContent=x\.excerpt/);
 assert.doesNotMatch(html,/\.innerHTML\s*=/);
});
