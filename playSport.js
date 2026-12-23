// SportStatsAPI: prepare a non-commercial beta with the original match UI.
// The owner's key must be stored as a Worker secret. No payment or x402 requests.
const origin='https://api.sportstatsapi.com/api/v1/hockey';
const hour=3600000, day=24*hour;
const names={'Färjestad BK':'FBK','Brynäs IF':'BIF','Frölunda HC':'FRÖ','Luleå HF':'LHF','Skellefteå AIK':'SKE','Rögle BK':'RBK','Växjö Lakers HC':'VÄX','Örebro HK':'ÖHK','Timrå IK':'TIK','IF Malmö Redhawks':'MIF','Linköping HC':'LHC','HV 71':'HV71','Djurgårdens IF':'DIF','IF Björklöven':'IFB'};
const key=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const aliases={farjestad:'FBK',farjestadsbk:'FBK',farjestadbk:'FBK',brynas:'BIF',frolunda:'FRÖ',frolundaindians:'FRÖ',lulea:'LHF',luleahockey:'LHF',skelleftea:'SKE',rogle:'RBK',vaxjo:'VÄX',vaxjolakers:'VÄX',orebro:'ÖHK',orebrohockey:'ÖHK',timra:'TIK',malmo:'MIF',malmoredhawks:'MIF',malmoif:'MIF',linkoping:'LHC',linkopingshc:'LHC',hv71:'HV71',djurgarden:'DIF',djurgardensif:'DIF',djurgardensifhockey:'DIF',bjorkloven:'IFB',ifbjorkloven:'IFB'};
function club(t){let n=key(t?.display_name||t?.name||t),id=aliases[n]||Object.entries(names).find(([name,id])=>key(name)===n||key(id)===n)?.[1];return id?{id,name:Object.keys(names).find(n=>names[n]===id)}:null}
function num(v){return v===null||v===undefined||v===''?null:Number.isFinite(Number(v))?Number(v):null}
export function mapMatch(m){const home=club(m.home_team),away=club(m.away_team),d=Date.parse(m.start_at);if(!home||!away||home.id===away.id||!Number.isFinite(d)||/cancel|postpon|abandon/i.test(m.status_code+' '+m.status))return null;
 const finished=/^(finished|final|ended|completed|after overtime|after shootout|after penalties)$/i.test(String(m.status_code||m.status||''))||/^(finished|after overtime|after shootout)$/i.test(String(m.status||''));
 const hs=finished?num(m.home_team?.score):null,as=finished?num(m.away_team?.score):null;
 // Provider IDs are not Swehockey match IDs; never send them to legacy line-up APIs.
 return {id:String(m.id||m.match_id||home.id+away.id+d),date:new Date(d).toISOString(),home,away,hs:hs!=null&&as!=null?hs:null,as:hs!=null&&as!=null?as:null}}
const credit=(data)=>[...new Set([data?.meta?.attribution,data?.data?.attribution,...(data?.meta?.sources||[]).map(s=>s.attribution)].filter(x=>typeof x==='string'&&x.trim()))].join(' · ').slice(0,500);
function displaySource(data){let c=credit(data);return 'SportStatsAPI'+(c?' · '+c:'')}
export function mapStandings(data){let root=data?.data?.standings;let rows=Array.isArray(root)?root:root?.rows||root?.table||root?.standings||root?.overall;if(!Array.isArray(rows))return null;
 const mapped=rows.map((r,i)=>{let t=club(r.team||r.team_name||r.name),q=r.overall||r;if(!t)return null;return {...t,rank:num(r.position??r.rank??i+1),gp:num(q.played??q.games_played??q.games??q.matches),wins:num(q.wins??q.won??q.win),losses:num(q.losses??q.lost??q.loss),w:num(q.regulation_wins),p:num(q.points??q.pts),gf:num(q.goals_for??q.goals_scored??q.gf),ga:num(q.goals_against??q.goals_conceded??q.ga)}});
 if(mapped.length!==14||mapped.some(x=>!x||x.rank==null||x.p==null||x.gp==null)||new Set(mapped.map(x=>x.id)).size!==14)return null;return mapped.sort((a,b)=>a.rank-b.rank)}
const iso=d=>new Date(d).toISOString().slice(0,10);
function season(now){let d=new Date(now);return d.getUTCFullYear()+Number(d.getUTCMonth()>=6)}
async function request(path,env,fetcher){let r=await fetcher(origin+path,{headers:{Authorization:'Bearer '+env.SPORTSTATS_KEY,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('SportStatsAPI '+r.status);let d=await r.json();if(!d.success)throw Error('Datakällan svarade inte');return d}
export async function refreshSportSnapshot(storage,env,fetcher=fetch,now=Date.now()){
 if(!env.SPORTSTATS_KEY||env.PLAY_SPORTSTATS_ENABLED!=='true')return;
 // One request/2h for matches + one/6h for table: max 16/day, below 30/day after Dec 31.
 const meta=await storage.get('sportAttempts')||{};
 for(const [kind,interval] of [['games',2*hour],['table',6*hour]]){
  if(now-(meta[kind]||0)<interval)continue;meta[kind]=now;await storage.put('sportAttempts',meta);
  try{const d=await request(kind==='games'?'/matches?'+new URLSearchParams({league_id:'l49d',date_from:iso(now-3*day),date_to:iso(now+3*day),limit:'100'}):'/leagues/l49d/standings',env,fetcher);
   const base={source:displaySource(d),sourceUrl:'https://sportstatsapi.com/',updatedAt:new Date(now).toISOString(),season:season(now),partial:true};
   if(kind==='games'){if(!Array.isArray(d.data)||d.meta?.has_more)throw Error('Ofullständigt spelschema');let games=d.data.map(mapMatch).filter(Boolean);if(d.data.length&&!games.length)throw Error('Okända lag eller saknade tider');await storage.put('sportGames',{...base,games});}
   else{let rows=mapStandings(d);if(!rows)throw Error('Tabellformat behöver kontrolleras');await storage.put('sportTable',{...base,rows});}
  }catch{/* preserve previous validated snapshot; do not loop or spend additional quota */}
 }
}
export async function readSportSnapshot(storage,kind,now=Date.now()){let d=await storage.get(kind==='games'?'sportGames':'sportTable');if(!d||now-Date.parse(d.updatedAt)>24*hour)return null;return {...d,stale:now-Date.parse(d.updatedAt)>(kind==='games'?2:6)*hour}}
export async function sportResponse(env,kind){if(!env.SPORTSTATS_KEY||env.PLAY_SPORTSTATS_ENABLED!=='true'||!env.PLAY_NEWS)return null;try{let obj=env.PLAY_NEWS.get(env.PLAY_NEWS.idFromName('global-sport'));let r=await obj.fetch('https://news.internal/sport/'+kind);if(r.ok)return await r.json()}catch{}return null}
export async function refreshSport(env){if(!env.SPORTSTATS_KEY||env.PLAY_SPORTSTATS_ENABLED!=='true'||!env.PLAY_NEWS)return;let obj=env.PLAY_NEWS.get(env.PLAY_NEWS.idFromName('global-sport'));await obj.fetch('https://news.internal/sport/refresh',{method:'POST'})}
