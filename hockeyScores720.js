import {identity712,accountHash712} from './auth712.js';
import {createHockey720} from './hockeyEngine720.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export function createHockeyTables720(sql){
 sql.exec('CREATE TABLE IF NOT EXISTS hockeyScores720(who TEXT PRIMARY KEY,goals INTEGER NOT NULL,assists INTEGER NOT NULL,team TEXT NOT NULL,achieved INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS hockeyRuns720(who TEXT PRIMARY KEY,run TEXT NOT NULL,seed INTEGER NOT NULL,team TEXT NOT NULL,created INTEGER NOT NULL,savedTick INTEGER NOT NULL);');
}
export async function hockeyRoute720(req,env,validTeam){
 if(!env.FORUM)return json({error:'Topplistan är tillfälligt otillgänglig.'},503);
 const url=new URL(req.url);
 if(!['GET','POST'].includes(req.method))return json({error:'Ogiltig metod.'},405);
 const cookie=(req.headers.get('cookie')||'').match(/(?:^|; *)__Host-fan=([a-f0-9-]{36})(?:;|$)/)?.[1];
 const identity=await identity712(req,env);
 if(identity.state==='expired')return json({error:'Sessionen har upphört. Logga in igen i Mitt konto.'},401);
 const owner=identity.state==='account'?identity.key:cookie,who=owner?await accountHash712('Grupper'+owner):'';
 let payload={action:'hockey720',op:'board'};
 if(req.method==='POST'){
  if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Öppna spelet i SHL Insider.'},403);
  if(Number(req.headers.get('content-length'))>65536)return json({error:'För lång omgång.'},413);
  let p;try{const raw=await req.text();if(raw.length>65536)return json({error:'För lång omgång.'},413);p=JSON.parse(raw)}catch{return json({error:'Ogiltig begäran.'},400)}
  if(p?.op==='start'&&typeof p.team==='string'&&validTeam(p.team))payload={action:'hockey720',op:'start',team:p.team};
  else if(p?.op==='save'&&typeof p.run==='string'&&/^[a-f0-9-]{36}$/.test(p.run)&&Number.isInteger(p.tick)&&p.tick>=1&&p.tick<=43200&&Array.isArray(p.moves)&&p.moves.length<=2200)payload={action:'hockey720',op:'save',run:p.run,tick:p.tick,moves:p.moves};
  else return json({error:'Ogiltig omgång.'},400);
 }
 const bucket=req.method==='POST'?await accountHash712('hockey720:'+Math.floor(Date.now()/60000)+':'+(req.headers.get('cf-connecting-ip')||'unknown')):'';
 const room=env.FORUM.get(env.FORUM.idFromName('Grupper'));
 return room.fetch('https://forum.internal/',{method:'POST',body:JSON.stringify({team:'Grupper',who,bucket,payload})});
}
// Only internal Durable Object calls can enter this function. Public clients never supply who.
export function hockeyBoard720(run,p,who,bucket,now){
 const profile=who?run('SELECT nick FROM profiles25 WHERE who=? AND expires>? AND NOT EXISTS(SELECT 1 FROM suspended WHERE author=?)',who,now,who)[0]?.nick||'':'';
 const leaderboard=()=>run('SELECT p.nick,s.goals,s.assists,s.team,s.achieved FROM hockeyScores720 s JOIN profiles25 p ON p.who=s.who WHERE p.expires>? AND NOT EXISTS(SELECT 1 FROM suspended WHERE author=s.who) ORDER BY s.goals DESC,s.assists DESC,s.achieved ASC LIMIT 10',now);
 const personal=()=>profile?run('SELECT goals,assists,team,achieved FROM hockeyScores720 WHERE who=?',who)[0]||null:null;
 const board=(extra={})=>json({profile:profile||null,personal:personal(),leaders:leaderboard(),...extra});
 if(p.op==='board')return board();
 if(!profile)return p.op==='start'?board({ranked:false}):json({error:'En aktiv gästprofil eller ett forumsnamn krävs för topplistan.'},403);
 // Bound start/submit traffic and clean up expired registrations.
 if(!bucket)return json({error:'Ogiltig begäran.'},400);
 run('DELETE FROM limits WHERE ts<?',now-120000);
 const b='hockey720:'+bucket;
 run('INSERT INTO limits VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET n=n+1',b,now);
 if(run('SELECT n FROM limits WHERE bucket=?',b)[0].n>45)return json({error:'För många försök, vänta en minut.'},429);
 if(p.op==='start'){
  run('DELETE FROM hockeyRuns720 WHERE created<?',now-30*60000);
  run('DELETE FROM hockeyScores720 WHERE who NOT IN (SELECT who FROM profiles25 WHERE expires>?)',now);
  const old=run('SELECT created FROM hockeyRuns720 WHERE who=?',who)[0];
  if(old&&now-old.created<1000)return json({error:'Vänta en sekund innan nästa omgång.'},429);
  const token=crypto.randomUUID(),seed=crypto.getRandomValues(new Uint32Array(1))[0];
  run('INSERT OR REPLACE INTO hockeyRuns720 VALUES(?,?,?,?,?,0)',who,token,seed,p.team,now);
  return board({ranked:true,run:token,seed});
 }
 if(p.op!=='save')return json({error:'Ogiltig åtgärd.'},400);
 const saved=run('SELECT * FROM hockeyRuns720 WHERE who=? AND run=?',who,p.run)[0];
 if(!saved||saved.created<now-30*60000)return json({error:'Omgången är inte längre aktiv. Starta en ny.'},409);
 if(p.tick<=saved.savedTick)return board({saved:true,newPersonal:false,newHighscore:false});
 if(p.tick>Math.floor((now-saved.created)*.06)+120)return json({error:'Omgången gick för snabbt för att verifieras.'},400);
 const replay=replayHockey720(saved.seed,p.moves,p.tick);
 if(!replay)return json({error:'Omgången kunde inte verifieras.'},400);
 const {goals,assists}=replay;
 const previous=personal(),top=leaderboard()[0];
 const newPersonal=goals>0&&(!previous||goals>previous.goals||goals===previous.goals&&assists>previous.assists);
 const newHighscore=newPersonal&&(!top||goals>top.goals||goals===top.goals&&assists>top.assists);
 if(newPersonal)run('INSERT OR REPLACE INTO hockeyScores720 VALUES(?,?,?,?,?)',who,goals,assists,saved.team,now);
 run('UPDATE hockeyRuns720 SET savedTick=? WHERE who=? AND run=?',p.tick,who,p.run);
 return board({saved:true,newPersonal,newHighscore,goals,assists});
}
export function replayHockey720(seed,moves,tick){
 if(!Number.isInteger(tick)||tick<1||tick>43200||!Array.isArray(moves)||moves.length>2200)return null;
 const e=createHockey720(seed);let last=-1,idx=0;
 for(const a of moves){
  if(!Array.isArray(a)||a.length!==3&&a.length!==4||!Number.isInteger(a[0])||a[0]<last||a[0]<0||a[0]>=tick||!['m','p','s'].includes(a[1])||!Number.isInteger(a[2])||(a[1]==='s'?(a.length!==4||!Number.isInteger(a[3])):a.length!==3))return null;
  last=a[0];
 }
 while(e.g.tick<tick){
  if(e.g.phase==='over')return null;
  while(idx<moves.length&&moves[idx][0]===e.g.tick){const [,kind,a,b]=moves[idx++];if(!e.action(kind,a,b))return null}
  e.step();
 }
 if(idx!==moves.length)return null;
 return {goals:e.g.goals,assists:e.g.assists,misses:e.g.misses,phase:e.g.phase};
}
