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
