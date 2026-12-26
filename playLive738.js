// Play beta only. Live facts come from the already enabled Swehockey beta source.
// Daily rows supply match IDs before the season schedule publishes results.
import {forumRoute,localIso} from './worker.js';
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
  const score=cells[2].match(/^(\d+)\s*-\s*(\d+)$/);
  games.push({matchId:id,id,date:new Date(t).toISOString(),home:{id:clubs[home][0],name:home},away:{id:clubs[away][0],name:away},hs:score?+score[1]:null,as:score?+score[2]:null});
 }
 if(sawLeague&&!games.length)throw Error('SHL-matchrader kunde inte läsas');
 return [...new Map(games.map(g=>[g.matchId,g])).values()];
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
 const base={matchId:g.matchId,hs:null,as:null,phase:'unknown',period:null,clock:null,reportedAt:Number.isFinite(at)?new Date(at).toISOString():null,sourceUrl:matchUrl(g.matchId)};
 if(!result||!Number.isFinite(at)||at<Date.parse(g.date)||at>now+30000)return base;
 let phase='unknown',period=null,clock=null;
 const tag=lines.find(x=>/^(?:Final Score|(?:[1-3](?:st|nd|rd) period|Overtime|Shootout)|(?:[1-3](?:st|nd|rd) )?(?:period break|intermission)|(?:[1-3](?:st|nd|rd) period (?:ended|end|over))|(?:End of [1-3](?:st|nd|rd) period))$/i.test(x));
 if(tag){
  period=Number(tag.match(/([1-3])(?:st|nd|rd)/i)?.[1])||null;
  if(/^Final Score$/i.test(tag))phase='final';
  else if(/break|intermission|ended|\bend\b|\bover$/i.test(tag))phase='break';
  else phase='playing';
  clock=lines[lines.indexOf(tag)+1]?.match(/^\d{1,2}:\d{2}$/)?.[0]||null;
  // Some event reports retain the period label at the exact end of a period.
  // Elapsed clock alone isn't a confirmed break, so do not open chat from it.
 }
 // Source timestamps are allowed to age naturally during a confirmed intermission,
 // but never advertise a paused/live match indefinitely if the report stops updating.
 if(phase==='break'&&now-at>20*60000||phase==='playing'&&now-at>5*60000)phase='unknown';
 if(phase==='unknown')return {...base,hs:+result[1],as:+result[2]};
 return {...base,hs:+result[1],as:+result[2],phase,period,clock};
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
async function daily(day,clubs,fetcher,now){
 return parseDaily738(await read('/GamesByDate/'+day+'/ByGroup/90',60,fetcher,now),day,clubs);
}
async function reports(g,fetcher,now){
 return parseReport738(await read('/Game/Events/'+g.matchId,15,fetcher,now),g,now);
}
export async function todayGames738(clubs,fetcher=fetch,now=Date.now(),previous=false){
 const dates=[localDay(now)];
 if(previous||new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Stockholm',hour:'2-digit',hourCycle:'h23'}).format(new Date(now))<'05')dates.push(localDay(now-24*hour));
 const list=await Promise.allSettled(dates.map(d=>daily(d,clubs,fetcher,now)));
 if(list.every(x=>x.status==='rejected'))throw Error('Dagens matcher kunde inte hämtas.');
 return list.flatMap(x=>x.status==='fulfilled'?x.value:[]);
}
export async function live738(req,clubs,fetcher=fetch,now=Date.now()){
 const team=new URL(req.url).searchParams.get('team');
 if(team!==null&&!Object.hasOwn(clubs,team))return response({error:'Okänt lag'},400);
 try{
  let games=await todayGames738(clubs,fetcher,now,team===null);
  if(team===null)return response({games,source:'Swehockey'});
  games=games.filter(g=>[g.home.name,g.away.name].includes(team)&&Date.parse(g.date)<=now&&now-Date.parse(g.date)<5*hour);
  games=await Promise.all(games.map(async g=>{
   let report;
   try{report=await reports(g,fetcher,now)}catch{report={phase:'unknown',hs:null,as:null,reportedAt:null,sourceUrl:matchUrl(g.matchId)}}
   return {...g,...report};
  }));
  return response({games,source:'Swehockey',checkedAt:new Date(now).toISOString()});
 }catch{return response({error:'Liverapporteringen är tillfälligt otillgänglig.'},503)}
}
export async function after738(req,env,clubs,fetcher=fetch,now=Date.now()){
 const u=new URL(req.url),id=u.searchParams.get('match');
 if(!idOK(id))return response({error:'Ogiltig match.'},400);
 if(!['GET','POST'].includes(req.method))return response({error:'Ogiltig metod.'},405);
 try{
  const games=await todayGames738(clubs,fetcher,now,true),g=games.find(x=>x.matchId===id);
  if(!g||Date.parse(g.date)>now||now-Date.parse(g.date)>48*hour)return response({error:'Matchrummet är inte tillgängligt.'},404);
  const report=await reports(g,fetcher,now);
  // Only trusted server-derived phase may authorize writing; no client-supplied time.
  const final=report.phase==='final'?Date.parse(report.reportedAt):null;
  const breakUntil=report.phase==='break'&&(report.period!==3||report.hs===report.as)?Math.min(now+25000,Date.parse(report.reportedAt)+20*60000):null;
  u.searchParams.set('team',g.home.name);
  return forumRoute(req,env,u,{id,final,breakUntil,phase:report.phase,period:report.period});
 }catch{return response({error:'Matchstatus kunde inte bekräftas just nu.'},503)}
}
