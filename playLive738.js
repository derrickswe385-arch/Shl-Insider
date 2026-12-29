// Play beta only. Live facts come from the already enabled Swehockey beta source.
// Daily rows supply match IDs before the season schedule publishes results.
import {forumRoute,localIso,lineups} from './worker.js';
import {prematchSeconds746,nextScheduled746,PREMATCH_MS746} from './prematch746.js';
const source='https://stats.swehockey.se';
const hour=3600000;
const dayfmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'});
const localDay=t=>dayfmt.format(new Date(t));
const entities={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",auml:'ä',ouml:'ö',aring:'å',Auml:'Ä',Ouml:'Ö',Aring:'Å',ndash:'–',mdash:'—'};
const text=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&#(x[0-9a-f]+|[0-9]+);/gi,(_,v)=>{const n=v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):+v;return n>0&&n<=0x10ffff?String.fromCodePoint(n):''}).replace(/&([A-Za-z]+);/g,(whole,k)=>entities[k]??whole).replace(/\s+/g,' ').trim();
const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const idOK=id=>/^\d{7}$/.test(id||'');
const teamPair=(home,away)=>home+' - '+away;
const dateStamp=(day,time)=>{try{return Date.parse(localIso(day,time))}catch{return NaN}};
const matchUrl=id=>source+'/Game/Events/'+id;
export function parseDaily738(html,day,clubs){
 if(!new RegExp('Games By Date[\\s\\S]{0,800}'+day).test(html))throw Error('Fel matchdag');
 const games=[];let league=false,sawLeague=false;
 for(const {1:row} of html.matchAll(/<tr\b[^>]*>((?:(?!<tr\b)[\s\S])*?)<\/tr>/gi)){
  const cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>text(m[1]));
  if(cells.length===1){league=/\/ScheduleAndResults\/Overview\/20961\b/.test(row)&&cells[0]==='SHL';sawLeague||=league;continue}
  if(!league||cells.length<3||!/^\d{2}:\d{2}$/.test(cells[0]))continue;
  const [home,away]=cells[1].split(' - '),id=row.match(/\/Game\/Events\/(\d{7})\b/)?.[1],t=dateStamp(day,cells[0]);
  if(!Object.hasOwn(clubs,home)||!Object.hasOwn(clubs,away)||home===away||!idOK(id)||!Number.isFinite(t))continue;
  if(/postpon|cancel|inställd|uppskjut|abandon|walk[ -]?over/i.test(cells.slice(2).join(' ')))continue;
  const score=cells[2].match(/^(\d+)\s*-\s*(\d+)$/);
  games.push({matchId:id,id,date:new Date(t).toISOString(),home:{id:clubs[home][0],name:home},away:{id:clubs[away][0],name:away},hs:score?+score[1]:null,as:score?+score[2]:null});
 }
 if(sawLeague&&!games.length)throw Error('SHL-matchrader kunde inte läsas');
 return [...new Map(games.map(g=>[g.matchId,g])).values()];
}
const seconds739=t=>{const m=String(t||'').match(/^(\d{1,2}):([0-5]\d)$/);return m?+m[1]*60+ +m[2]:null};
export function events739(html,g){
 const teams=new Set([g.home.id,g.away.id]),rows=[];let period=null;
 for(const {1:row} of html.matchAll(/<tr\b[^>]*>((?:(?!<tr\b)[\s\S])*?)<\/tr>/gi)){
  const heading=text(row.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)?.[1]);
  if(heading){period=Number(heading.match(/^([1-3])(?:st|nd|rd) period$/i)?.[1])||(/^Overtime$/i.test(heading)?4:null);continue}
  if(!period)continue;
  const raw=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>m[1]);
  if(raw.length!==5)continue;
  const [clock,action,team,player,detail]=raw.map(text),at=seconds739(clock);
  if(at===null||!teams.has(team))continue;
  const goal=action.match(/^(\d+)\s*-\s*(\d+)\s*\(([A-Z0-9]+)\)$/i);
  const penalty=action.match(/^(2|4|5|10|20|25) min$/i);
  const interval=detail.match(/\((\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\)/);
  const name=text(raw[3].split(/<span\b/i)[0]).replace(/^\d+\.\s*/,'').slice(0,100);
  if(goal)rows.push({kind:'goal',period,clock,team,player:name,hs:+goal[1],as:+goal[2],strength:goal[3]});
  else if(penalty)rows.push({kind:'penalty',period,clock,team,player:name,minutes:+penalty[1],reason:detail.split('(')[0].trim().slice(0,100),start:interval?.[1]||null,end:interval?.[2]||null});
  else if(/^(?:TO|Time[ -]?out|Game interrupted|Play stopped)$/i.test(action))rows.push({kind:'stoppage',period,clock,team,player:name});
 }
 return rows.sort((a,b)=>seconds739(b.clock)-seconds739(a.clock)).slice(0,80)
}
export function advantage739(events,period,clock){
 const at=seconds739(clock);if(at===null||!period||period>3||at<(period-1)*1200||at>period*1200)return null;
 const penalties=events.filter(e=>e.kind==='penalty'&&[2,4,5].includes(e.minutes));
 // Do not infer simultaneous/offsetting penalties, unknown duration or ambiguous strength.
 if(penalties.some(e=>seconds739(e.clock)<=at&&at-seconds739(e.clock)<e.minutes*60&&(!e.start||!e.end)))return null;
 const active=penalties.filter(e=>{const start=seconds739(e.start),end=seconds739(e.end);return start!==null&&end!==null&&start<=at&&at<end});
 return active.length===1?{penalized:active[0].team,until:active[0].end}:null;
}
export function parseReport738(html,g,now=Date.now()){
 const h2=[...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(m=>text(m[1]));
 if(!h2.includes(teamPair(g.home.name,g.away.name))||!/<h3\b[^>]*>\s*SHL\s*<\/h3>/i.test(html))throw Error('Fel matchrapport');
 const cell=html.match(/<td\b[^>]*class=["'][^"']*\btdInfoArea\b[^"']*["'][^>]*>([\s\S]*?)<\/td>/i)?.[1];
 if(!cell)throw Error('Matchstatus saknas');
 const lines=[...cell.matchAll(/<div\b[^>]*>([\s\S]*?)<\/div>/gi)].map(m=>text(m[1])).filter(Boolean);
 const result=lines[0]?.match(/^(\d+)\s*-\s*(\d+)$/);
 const stamp=h2.map(x=>x.match(/^Last update:\s*(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}):(\d{2})$/i)).find(Boolean);
 const at=stamp?dateStamp(stamp[1],stamp[2])+1000*Number(stamp[3]):NaN;
 const base={matchId:g.matchId,hs:null,as:null,phase:'unknown',period:null,clock:null,reportedAt:Number.isFinite(at)?new Date(at).toISOString():null,sourceUrl:matchUrl(g.matchId),events:[],advantage:null};
 if(!result||!Number.isFinite(at)||at<Date.parse(g.date)||at>now+30000)return base;
 let phase='unknown',period=null,clock=null;
 const tag=lines.find(x=>/^(?:Final Score|Game Finished|(?:[1-3](?:st|nd|rd) period|Overtime|Shootout)|(?:[1-3](?:st|nd|rd) )?(?:period break|intermission)|(?:[1-3](?:st|nd|rd) period (?:ended|end|over))|(?:End of [1-3](?:st|nd|rd) period)|Time[ -]?out|Game interrupted|Play stopped)$/i.test(x));
 if(tag){
  period=Number(tag.match(/([1-3])(?:st|nd|rd)/i)?.[1])||null;
  if(/^(?:Final Score|Game Finished)$/i.test(tag))phase='final';
  else if(/Time[ -]?out|Game interrupted|Play stopped/i.test(tag))phase='stopped';
  else if(/break|intermission|ended|\bend\b|\bover$/i.test(tag))phase='break';
  else phase='playing';
  clock=lines[lines.indexOf(tag)+1]?.match(/^\d{1,2}:\d{2}$/)?.[0]||null;
  // Some event reports retain the period label at the exact end of a period.
  // Elapsed clock alone isn't a confirmed break, so do not open chat from it.
 }
 // Source timestamps are allowed to age naturally during a confirmed intermission,
 // but never advertise a paused/live match indefinitely if the report stops updating.
 if(phase==='break'&&now-at>20*60000||['playing','stopped'].includes(phase)&&now-at>90*1000)phase='unknown';
 const events=events739(html,g);
 if(phase==='unknown')return {...base,hs:+result[1],as:+result[2],events};
 return {...base,hs:+result[1],as:+result[2],phase,period,clock,events,advantage:phase==='playing'?advantage739(events,period,clock):null};
}
const memo=new Map(),pending=new Map();
async function read(path,ttl,fetcher,now){
 const stored=memo.get(path);
 if(stored&&now>=stored.at&&now-stored.at<ttl*1000)return stored.html;
 if(!pending.has(path))pending.set(path,(async()=>{
  const r=await fetcher(source+path,{headers:{Accept:'text/html'},signal:AbortSignal.timeout(7000),cf:{cacheTtl:ttl,cacheEverything:true}});
  if(!r.ok)throw Error('Matchkällan svarar inte');
  const html=await r.text();if(html.length<100)throw Error('Tom matchrapport');
  if(memo.size>60)memo.clear();memo.set(path,{at:now,html});return html;
 })().finally(()=>pending.delete(path)));
 return pending.get(path);
}
// Match-specific colours are published alongside the official lineup. They
// are source declarations, not an inference from home/away or jersey photos.
const colors748=Object.freeze({
 red:['röd','#a91e33'],green:['grön','#006a48'],white:['vit','#f4f3ef'],
 black:['svart','#202126'],blue:['blå','#174a91'],'dark blue':['mörkblå','#142b53'],
 'light blue':['ljusblå','#79bce8'],navy:['marinblå','#142b53'],
 yellow:['gul','#f3c82c'],orange:['orange','#e76e26'],grey:['grå','#9097a1'],
 gray:['grå','#9097a1'],purple:['lila','#65358b'],brown:['brun','#664437'],
 pink:['rosa','#e874a6'],gold:['guld','#d2a849']
});
export function matchLineupData748(html,clubs){
 const headers=[...html.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/gi)].map(m=>text(m[1]));
 if(!headers.includes('SHL'))throw Error('Fel serie');
 const display=[...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(m=>text(m[1]));
 const pair=display.map(x=>x.split(' - ')).find(x=>x.length===2&&x[0]!==x[1]&&x.every(t=>Object.hasOwn(clubs,t)));
 if(!pair)throw Error('Matchens lag saknas');
 const roster=lineups(html),teams={},kits={};
 for(const name of pair){
  if(Object.hasOwn(roster,name))teams[name]=roster[name];
  const titles=headers.filter(x=>x===name||x.startsWith(name+' ('));
  if(titles.length!==1)continue;
  const raw=titles[0].slice(name.length).trim().match(/^\(([a-z ]{2,24})\)$/i)?.[1]?.trim().toLowerCase();
  if(raw&&Object.hasOwn(colors748,raw)){const [label,hex]=colors748[raw];kits[name]={label,hex,raw}}
 }
 return {teams,kits,home:pair[0],away:pair[1],sameColor:!!kits[pair[0]]&&!!kits[pair[1]]&&kits[pair[0]].hex===kits[pair[1]].hex};
}
export async function matchLineups748(req,clubs,fetcher=fetch,now=Date.now()){
 const id=new URL(req.url).searchParams.get('id');if(!idOK(id))return response({error:'Ogiltig match'},400);
 if(req.method!=='GET')return response({error:'Ogiltig metod'},405);
 try{
  const data=matchLineupData748(await read('/Game/LineUps/'+id,120,fetcher,now),clubs);
  return response({...data,matchId:id,source:'Swehockey',sourceUrl:source+'/Game/LineUps/'+id});
 }catch{return response({error:'Matchuppställningen kunde inte hämtas.'},503)}
}
async function daily(day,clubs,fetcher,now,allowStale=false){
 const path='/GamesByDate/'+day+'/ByGroup/90';
 try{return parseDaily738(await read(path,60,fetcher,now),day,clubs)}catch(e){
  // Previously validated fixture identity can locate a read-only chat during a
  // source outage; never use a stale schedule to authorize a new comment.
  const saved=memo.get(path);if(!allowStale||!saved||now<saved.at||now-saved.at>48*hour)throw e;
  return parseDaily738(saved.html,day,clubs);
 }
}
export async function reports(g,fetcher=fetch,now=Date.now()){
 return parseReport738(await read('/Game/Events/'+g.matchId,10,fetcher,now),g,now);
}
export async function todayGames738(clubs,fetcher=fetch,now=Date.now(),previous=false,allowStale=false){
 const dates=[localDay(now)];
 const nextDay=localDay(now+PREMATCH_MS746);if(!dates.includes(nextDay))dates.push(nextDay);
 if(previous||new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',hour:'2-digit',hourCycle:'h23'}).format(new Date(now))<'05')dates.push(localDay(now-24*hour));
 const list=await Promise.allSettled(dates.map(d=>daily(d,clubs,fetcher,now,allowStale)));
 if(list.every(x=>x.status==='rejected'))throw Error('Dagens matcher kunde inte hämtas.');
 return list.flatMap(x=>x.status==='fulfilled'?x.value:[]);
}
export async function live738(req,clubs,fetcher=fetch,now=Date.now()){
 const params=new URL(req.url).searchParams,team=params.get('team'),match=params.get('match');
 if(match!==null&&(!idOK(match)||team!==null))return response({error:'Ogiltig match'},400);
 if(team!==null&&!Object.hasOwn(clubs,team))return response({error:'Okänt lag'},400);
 try{
  let games=await todayGames738(clubs,fetcher,now,team===null);
  if(match!==null){
   const g=games.find(x=>x.matchId===match);if(!g)return response({error:'Matchen hittades inte i dagens matchkälla.'},404);
   if(Date.parse(g.date)>now)return response({game:{...g,phase:'scheduled'},source:'Swehockey',checkedAt:new Date(now).toISOString()});
   const report=await reports(g,fetcher,now);
   return response({game:{...g,...report},source:'Swehockey',checkedAt:new Date(now).toISOString()});
  }
  if(team===null)return response({games,source:'Swehockey'});
  const next=nextScheduled746(games,team,now);
  games=games.filter(g=>[g.home.name,g.away.name].includes(team)&&Date.parse(g.date)<=now&&now-Date.parse(g.date)<5*hour);
  games=await Promise.all(games.map(async g=>{
   let report;
   try{report=await reports(g,fetcher,now)}catch{report={phase:'unknown',hs:null,as:null,reportedAt:null,sourceUrl:matchUrl(g.matchId)}}
   return {...g,...report};
  }));
  return response({games,next,source:'Swehockey',checkedAt:new Date(now).toISOString()});
 }catch{return response({error:'Liverapporteringen är tillfälligt otillgänglig.'},503)}
}
export async function after738(req,env,clubs,fetcher=fetch,now=Date.now()){
 const u=new URL(req.url),id=u.searchParams.get('match');
 if(!idOK(id))return response({error:'Ogiltig match.'},400);
 if(!['GET','POST'].includes(req.method))return response({error:'Ogiltig metod.'},405);
 try{
  const games=await todayGames738(clubs,fetcher,now,true,req.method==='GET'),g=games.find(x=>x.matchId===id);
  const starts=Date.parse(g?.date);
  if(!g||!Number.isFinite(starts)||starts-now>PREMATCH_MS746||now-starts>48*hour)return response({error:'Matchrummet är inte tillgängligt.'},404);
  // Before puck drop, an actual scheduled daily match authorizes only the ten-minute
  // pregame window, with an exact server-side cutoff and no persistent final lease.
  if(starts>now){
   if(g.hs!=null||g.as!=null||!prematchSeconds746(starts,now))return response({error:'Försnacket är inte tillgängligt.'},404);
   u.searchParams.set('team',g.home.name);
   return forumRoute(req,env,u,{id,final:null,phase:'prematch',preUntil:starts});
  }
  let report;try{report=await reports(g,fetcher,now)}catch(e){
   if(req.method!=='GET')throw e;
   // Match identity is known. The event feed must not be a dependency for reading saved posts.
   u.searchParams.set('team',g.home.name);
   return forumRoute(req,env,u,{id,final:null,phase:'unknown',period:null});
  }
  // Only trusted server-derived phase may authorize writing; no client-supplied time.
  const final=report.phase==='final'?Date.parse(report.reportedAt):null;
  const breakUntil=report.phase==='break'&&(report.period!==3||report.hs===report.as)?Math.min(now+25000,Date.parse(report.reportedAt)+20*60000):null;
  u.searchParams.set('team',g.home.name);
  return forumRoute(req,env,u,{id,final,breakUntil,phase:report.phase,period:report.period});
 }catch{return response({error:'Matchstatus kunde inte bekräftas just nu.'},503)}
}
