// Independent Play candidate. Read-only shared odds snapshot uses the original provider account; original UI remains unchanged.
import original,{HockeyForum as BaseForum746} from './stability724.js';
import {prematchLease746} from './prematch746.js';
import {PlayNewsDigest,latestDigest,targetedNews736,collectTargetDaily736,refreshDigest,filterDigest,attribution,rssSources,articleDomains,sourceLinkTitle,isInternational} from './playNews.js';
import {normalizeSocialPosts,sharedOddsSnapshot,originalOddsFetcher} from './playExtras.js';
import {sportResponse,refreshSport} from './playSport.js';
import {editorialGames,editorialPlayers,editorialArticles} from './playEditorial.js';
import {players,answerText} from './worker.js';
import {bounded724,receipt724} from './safety724.js';
import {crossSite718,reserve718} from './safety718.js';
import {chatIntent735,chatTarget736,verifiedChatFacts736,mergeChatDiscovery736,rankChatNews735,chatSources735,directChat735,fallbackChat735,chatSystem735,chatModel735} from './playChat735.js';
import {shortcutCard713} from './shortcutCards713.js';
import {shortcutCard731,artKeys731} from './shortcutCards731.js';
import {mediaSnapshot737,enhance737} from './playReliability737.js';
import {live738,after738,matchLineups748} from './playLive738.js';
import {enhance738} from './playUI738.js';
import {enhance739} from './playUI739.js';
import {enhance747} from './playUI747.js';
import {enhance740} from './playUI740.js';
import {ICE_SPRITE_PATH743,iceSprite743} from './iceSprite743.js';
import {SLAP_SPRITE_PATH745,slapSprite745} from './slapSprite745.js';
import {SLAP_SPRITE_PATH746,slapSprite746} from './slapSprite746.js';
import {clubs} from './playClubs739.js';
import {PlayPush739,pushRoute739,serviceWorker739} from './playPush739.js';
import {accountMode712} from './auth712.js';
export {PlayNewsDigest,PlayPush739};
// Keep the deployed DO class name and underlying SQL unchanged. Before puck
// drop, translate a server-verified prematch deadline into the already supported
// short-lived write lease; other rooms and actions use the existing storage.
export class HockeyForum extends BaseForum746 {
 async fetch(req){
  const input=await req.clone().json(),after=input.payload?.afterMatch79;
  if(after?.phase!=='prematch')return super.fetch(req);
  const now=Date.now(),close=prematchLease746(after.preUntil,now);
  if(!close&&input.payload.action==='post')return json({error:'Matchrummet är stängt för nya kommentarer.'},403);
  const lease=close?Math.min(close,now+25000):null;
  input.payload.afterMatch79={...after,phase:close?'break':'unknown',breakUntil:lease,final:null};
  const result=await super.fetch(new Request(req.url,{method:req.method,headers:req.headers,body:JSON.stringify(input)}));
  if(!result.ok)return result;
  const data=await result.json();return json({...data,phase:close?'prematch':'unknown',closeAt:close&&data.closeAt===lease?close:data.closeAt});
 }
}
const shortcutPhotoKeys=new Set(['hockey','news','shirt','stats','media','forum','bell','ticket','fire','globe','goal','outsider']);
export const PACKAGE='se.hockeyinsider.app';
export const BETA_PACKAGE='se.hockeyinsider.app.beta';
// Separate, time-limited, exact signing certificate for a closed beta. Never
// authorize .dev packages, debug certificates, wildcards or the upload key.
export function androidLinks752(env,now=Date.now()){
 const result=[],valid=fp=>/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fp);
 const statement=(pkg,fp)=>({relation:['delegate_permission/common.handle_all_urls'],target:{namespace:'android_app',package_name:pkg,sha256_cert_fingerprints:[fp]}});
 const release=String(env.ANDROID_RELEASE_CERT_SHA256||'').trim().toUpperCase();
 if(valid(release))result.push(statement(PACKAGE,release));
 const beta=String(env.ANDROID_BETA_CERT_SHA256||'').trim().toUpperCase(),until=Date.parse(String(env.ANDROID_BETA_CERT_UNTIL||''));
 if(accountMode712(env)==='pilot'&&valid(beta)&&beta!==release&&Number.isFinite(until)&&until>now&&until-now<=31*86400000)result.push(statement(BETA_PACKAGE,beta));
 return result;
}
export const VERSION='7.39.9';

const sources={shl:['SHL','shl.se'],hockeynews:['HockeyNews','hockeynews.se'],hockeysverige:['Hockeysverige','hockeysverige.se'],bladet:['Hockeybladet','hockeybladet.nu'],resultat:['Hockeyresultat','hockeyresultat.se'],vf:['Värmlands Folkblad','vf.se'],nwt:['NWT','nwt.se'],svt:['SVT Sport','svt.se'],radio:['Sveriges Radio','sverigesradio.se'],sportbladet:['Sportbladet','aftonbladet.se']};
const sweBeta=env=>env.BETA_SWEHOCKEY==='true'||env.PLAY_SPORT_DATA_APPROVED==='true';
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function svg(body){return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'+body+'</svg>',{headers:{'Content-Type':'image/svg+xml','Cache-Control':'public,max-age=3600','X-Content-Type-Options':'nosniff'}})}
function badge(id){const club=Object.values(clubs).find(c=>c[2]===id);if(!club)return json({error:'Okänd lagkod'},404);return svg('<rect x="5" y="5" width="86" height="86" rx="25" fill="#263a50" stroke="#b6cadd" stroke-width="3"/><text x="48" y="55" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="#fff">'+esc(club[0])+'</text>')}
function icon(){return svg('<rect width="96" height="96" rx="20" fill="#142a40"/><path d="M20 24h8v20h16V24h8v48h-8V52H28v20h-8z" fill="#eaf4fb"/><path d="M58 45c0-6 7-10 14-10s14 4 14 10v12c0 6-7 10-14 10s-14-4-14-10z" fill="#08101b" stroke="#e9f4fc" stroke-width="2.5"/><ellipse cx="72" cy="45" rx="14" ry="10" fill="#40566d" stroke="#e9f4fc" stroke-width="2.5"/><ellipse cx="72" cy="45" rx="8" ry="5" fill="none" stroke="#9bb1c4" stroke-width="1.5"/><path d="M20 79h56" stroke="#f7c74d" stroke-width="3" stroke-linecap="round"/>')}
function sourceList(team){return [...(clubs[team]?[[team,clubs[team][1]]]:[]),...Object.values(sources)];}
export function safeURL(value,domain){try{let u=new URL(String(value));if(u.protocol!=='https:'||u.username||u.password||u.port||!(u.hostname===domain||u.hostname.endsWith('.'+domain)))return null;u.hash='';return u.href}catch{return null}}
function unxml(s){return String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,'').replace(/&(?:amp|lt|gt|quot|apos|#39);/g,m=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'"}[m])).trim()}
const terms=[['Kontraktsbesked',/kontrakt|förläng|avtal/i],['Värvningar',/värv|nyförvärv|övergång|silly/i],['Skadeläge',/skad|frånvaro/i],['Intervju',/intervju|presskonferens|berättar/i],['Matchnytt',/match|seger|vann|förlust|resultat/i],['Statistik',/statistik|poängliga|skott/i]];
// A short source heading serves only as a labeled article link. No source body or paywalled text is copied.
export function linkItems(xml,{name,domain,team='',days=7,query=''}){
 const cutoff=Date.now()-days*864e5, out=[];
 for(const m of String(xml).matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
  const field=k=>unxml(m[1].match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1]);
  const title=field('title'),url=safeURL(field('link'),domain),date=Date.parse(field('pubDate')||field('date'));
  if(!title||!url||!Number.isFinite(date)||date<cutoff||date>Date.now()+864e5)continue;
  const kind=terms.find(([,re])=>re.test(title))?.[0]||'Hockeynytt';
  if(query&&!title.toLocaleLowerCase('sv-SE').includes(query.toLocaleLowerCase('sv-SE'))&&!kind.toLocaleLowerCase('sv-SE').includes(query.toLocaleLowerCase('sv-SE')))continue;
  // Use only non-protectable league/club labels and our own category; no copied expression.
  const club=Object.keys(clubs).find(t=>title.toLocaleLowerCase('sv-SE').includes(t.split(' ')[0].toLocaleLowerCase('sv-SE')))||((clubs[name])?name:'');
  if(team&&club!==team)continue;
  out.push({title:sourceLinkTitle(title),titleOrigin:'source',source:name,url,date:new Date(date).toISOString(),kind,summary:'',mode:'link'});
 }
 return out;
}
function allowed(env){return new Set(String(env.PLAY_LINK_SOURCES||'').split(',').map(s=>s.trim()).filter(k=>k==='club'||Object.hasOwn(sources,k)))}
// Reviewed editorial material only. This static, server-side register is deliberately empty until a documented grant exists.
// A licensed item must be individually validated and placed here (including source, credit, URL and permissions).
export const LICENSED_ARTICLES=[];
function ownItems(team,days,q){let cutoff=Date.now()-days*864e5;return LICENSED_ARTICLES.filter(a=>a.permission==='fulltext'&&a.grant&&a.credit&&safeURL(a.url,a.domain)&&Date.parse(a.date)>=cutoff&&(!team||a.team===team)&&(!q||(a.title+' '+a.summary).toLowerCase().includes(q.toLowerCase()))).map(({grant,domain,permission,team:_,...a})=>({...a,mode:'fulltext'}))}
async function gameData(req,env,kind='games'){
 if(sweBeta(env)){try{let r=await original.fetch(new Request(new URL('/api/'+kind,req.url)),env);if(r.ok){let d=await r.json();return {...d,sourceUrl:'https://stats.swehockey.se/'+(kind==='games'?'ScheduleAndResults/Schedule/20961':'ScheduleAndResults/Standings/20961')}}}catch{}}
 let data=await sportResponse(env,kind);return data||(kind==='games'&&env.PLAY_EDITORIAL_SNAPSHOT==='true'?editorialGames():null);
}
const leaderSource='https://stats.swehockey.se/Teams/Info/PlayersByTeam/20961';
const validNum=x=>x==null||x===''||x==='-'?null:Number.isFinite(Number(String(x).replace('%','').replace(',','.')))?Number(String(x).replace('%','').replace(',','.')):null;
export function normalizeLeaders(list){return list.filter(x=>Object.hasOwn(clubs,x.team)&&validNum(x.gp)>0).map(x=>{
 const role=x.pos==='GK'?'goalie':'skater',gp=validNum(x.gp),goals=validNum(x.goals),assists=validNum(x.assists),points=validNum(x.points);
 const stat=role==='goalie'?{sv:validNum(x.sv),gaa:validNum(x.gaa),so:validNum(x.so),wins:validNum(x.wins)}:{goals,assists,points,ppg:points==null?null:Number((points/gp).toFixed(2)),pm:validNum(x.pm),pim:validNum(x.pim),shots:validNum(x.shots),fo:validNum(x.fo)};
 return {name:x.name,team:x.team,id:clubs[x.team][0],role,gp,...stat,source:'Swehockey',sourceUrl:leaderSource}
})}
let playerCache=null,playerPending=null,playerAttempt=0;
async function playerData(env){
 if(sweBeta(env)){
  if(playerCache&&Date.now()-Date.parse(playerCache.updatedAt)<20*60000)return playerCache;
  if(!playerPending&&Date.now()-playerAttempt>5*60000){playerAttempt=Date.now();playerPending=(async()=>{try{let r=await fetch(leaderSource,{signal:AbortSignal.timeout(9000),cf:{cacheTtl:1200,cacheEverything:true}});if(!r.ok)throw Error('Källa otillgänglig');let rows=normalizeLeaders(players(await r.text()));if(new Set(rows.map(x=>x.team)).size!==14||rows.length<150)throw Error('Ofullständig statistik');playerCache={rows,source:'Svenska Ishockeyförbundet · Swehockey',updatedAt:new Date().toISOString(),season:2027,allStatsUrl:leaderSource,partial:false}}catch{}finally{playerPending=null}})()}
  if(playerPending)await playerPending;if(playerCache&&Date.now()-Date.parse(playerCache.updatedAt)<86400000)return {...playerCache,stale:Date.now()-Date.parse(playerCache.updatedAt)>20*60000};
 }
 return env.PLAY_EDITORIAL_SNAPSHOT==='true'?editorialPlayers():null;
}
async function magazine(req,env){
 const u=new URL(req.url),t=u.searchParams.get('team')||'',team=Object.hasOwn(clubs,t)?t:'',days=Math.min(90,Math.max(1,Number(u.searchParams.get('days'))||7)),q=(u.searchParams.get('q')||'').trim().slice(0,100),scope=u.searchParams.get('scope')==='international'?'international':u.searchParams.get('scope')==='all'?'all':'team';
 if(scope==='international'){const digest=await latestDigest(env);const all=[...(env.PLAY_EDITORIAL_SNAPSHOT==='true'?editorialArticles:[]),...(digest.items||[])].filter(isInternational);const filtered=filterDigest(all,{days:Math.min(14,days),query:q});const seen=new Set(),items=filtered.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).filter(a=>!seen.has(a.url)&&seen.add(a.url)).slice(0,30);return json({scope,selectedTeam:null,items,linksOnly:[],updatedAt:digest.updatedAt})}
 if(scope==='team'&&t&&!team)return json({error:'Okänt lag'},400);
 const filterTeam=scope==='team'?team:'', approved=allowed(env);let tasks=[];
 for(const key of approved){if(key==='club'){let teams=filterTeam?[filterTeam]:Object.keys(clubs);for(const team of teams){const domain=clubs[team][1];tasks.push({key,team,name:team,domain})}}else{let [name,domain]=sources[key];tasks.push({key,team:'',name,domain})}}
 // Bound fan-out and never read article pages, descriptions, media, or paywalls.
 const digestPending=latestDigest(env);
 const entries=await Promise.allSettled(tasks.slice(0,20).map(async s=>{const url=new URL('/api/news',u.origin);url.searchParams.set('feed',s.key);if(s.team)url.searchParams.set('team',s.team);const r=await original.fetch(new Request(url),env);if(!r.ok)throw Error('Källa ej tillgänglig');return linkItems(await r.text(),{...s,team:filterTeam||s.team,days,query:q})}));
 const digest=await digestPending;
 let allItems=[...ownItems(filterTeam,days,q),...(env.PLAY_EDITORIAL_SNAPSHOT==='true'?filterDigest(editorialArticles.filter(a=>filterTeam||!isInternational(a)||a.teams?.length),{team:filterTeam,days,query:q}):[]),...filterDigest((digest.items||[]).filter(a=>filterTeam||!isInternational(a)||a.teams?.length),{team:filterTeam,days,query:q}),...entries.flatMap(r=>r.status==='fulfilled'?r.value:[])];
 const seen=new Set(),merged=[];for(const a of allItems){if(seen.has(a.url))continue;seen.add(a.url);for(const r of a.related||[])seen.add(r.url);merged.push(a)}merged.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 let items=merged.filter(a=>a.mode!=='link'),linksOnly=merged.filter(a=>a.mode==='link').slice(0,80);items.sort((a,b)=>Number(['editorial','ai-summary','fulltext','source-excerpt'].includes(b.mode))-Number(['editorial','ai-summary','fulltext','source-excerpt'].includes(a.mode))||Date.parse(b.date)-Date.parse(a.date));items=items.slice(0,100);
 return json({items,linksOnly,selectedTeam:filterTeam||null,scope,links:sourceList(team).map(([name,domain])=>({name,url:'https://'+domain+'/'})),updatedAt:digest.updatedAt,activeSources:[...new Set((digest.items||[]).map(a=>a.source))].sort(),rssSources:rssSources.filter(f=>env[f.enabled]==='true').map(({name,info})=>({name,info})),discovery:attribution,autoEnabled:!!env.PLAY_NEWS,approved:approved.size,failed:entries.filter(r=>r.status==='rejected').length,mode:'play'});
}
const readDomains=[...new Set([...articleDomains,...Object.values(sources).map(x=>x[1]),'matchkoll.com','ishockeytabellen.se','svenskpuck.se','nhl.com'])];
async function telegramFeed(req,env){
 const team=new URL(req.url).searchParams.get('team');if(!Object.hasOwn(clubs,team))return json({error:'Okänt lag'},400);const id=clubs[team][0];
 const data=await mediaSnapshot737('social',team,async()=>{
  // The original Worker owns the official Instagram/Facebook tokens. Only the two fixed endpoints are used.
  const read=async(path,label)=>{
   const uri=new URL('/api/'+path,'https://shl-insider.derrickswe385.workers.dev');uri.searchParams.set('club',id);
   let r;try{if(env.ORIGINAL_ODDS?.fetch)r=await env.ORIGINAL_ODDS.fetch(uri.href,{method:'GET',headers:{Accept:'application/json'}});else if((path==='instagram'&&env.IG_TOKEN&&env.IG_USER_ID)||(path==='facebook'&&env.FB_TOKEN))r=await original.fetch(new Request(uri),env);else return {label,configured:false,posts:[]};if(!r.ok)return {label,configured:null,posts:[]};const d=await r.json();return {label,configured:d.configured===true,posts:normalizeSocialPosts(d.posts,label,team)}}catch{return {label,configured:null,posts:[]}}
  };
  const feeds=await Promise.all([read('instagram','Instagram'),read('facebook','Facebook')]);const seen=new Set(),items=feeds.flatMap(x=>x.posts).filter(a=>!seen.has(a.url)&&seen.add(a.url));
  return {items,connected:feeds.some(x=>x.configured===true),socialConnected:feeds.some(x=>x.configured===true),sources:feeds.map(({label,configured,posts})=>({label,configured,count:posts.length})),team};
 });
 return json({...data,items:[...data.items].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.url.localeCompare(b.url))});
}
async function podcastFeed737(req,env,ctx){
 const team=new URL(req.url).searchParams.get('team');if(!Object.hasOwn(clubs,team))return json({error:'Okänt lag'},400);
 return json(await mediaSnapshot737('podcasts',team,async()=>{
  const r=await original.fetch(req,env,ctx);if(!r.ok)throw Error('Poddflödet svarar inte');return r.json();
 }));
}
let oddsFallbackPending=null,oddsFallbackMemory=new Map();
async function playOdds(env){
 const unavailable={configured:false,games:[],informationOnly:true,provider:'Befintlig oddskälla'};
 // The existing global-news object has the persistent shared cache. If temporarily
 // unavailable, the edge cache plus in-isolate single-flight still respect the
 // original Worker's separate persistent daily/monthly quota.
 try{if(env.PLAY_NEWS){let id=env.PLAY_NEWS.idFromName('global-news'),r=await env.PLAY_NEWS.get(id).fetch('https://news.internal/odds/read');if(r.ok){let data=await r.json();if(data.configured||!data.error||data.quotaReached)return json(data)}}}catch{}
 if(!oddsFallbackPending)oddsFallbackPending=(async()=>{
   const cacheKey=new Request('https://hockey-insider-play.derrickswe385.workers.dev/_internal/cache/odds729');
   const storage={async get(k){if(oddsFallbackMemory.has(k))return oddsFallbackMemory.get(k);try{const hit=await caches.default.match(cacheKey);if(hit){const d=await hit.json();oddsFallbackMemory.set(k,d);return d}}catch{}},async put(k,v){oddsFallbackMemory.set(k,v);try{await caches.default.put(cacheKey,new Response(JSON.stringify(v),{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=7200'}}))}catch{}}};
   try{return await sharedOddsSnapshot(storage,originalOddsFetcher(env))}catch{return {...unavailable,error:'Oddsdata är tillfälligt otillgänglig.'}}
 })().finally(()=>{oddsFallbackPending=null});
 return json(await oddsFallbackPending);
}
const client=String.raw`
function playSourceLinks(p,team,scope){let c=card(p);E('h3',scope==='team'?'Klubbens egna nyheter':'Hockeykällor',c);let rows=scope==='team'?[[team,'https://'+CLUBS[team][1]+'/']]:[['HockeyNews','https://hockeynews.se/'],['Hockeysverige','https://hockeysverige.se/'],['SVT Sport','https://www.svt.se/sport/ishockey'],['Sportbladet','https://www.aftonbladet.se/sportbladet/hockey']];for(let [n,u] of rows)link(c,n+' ↗',u)}
async function collectNews(team,fresh=false,onProgress=()=>{},scope='team',q='',days=7){
 const d=await api('magazine?'+new URLSearchParams({team,scope,q,days:String(days)}));
 if(d.scope!==scope||(scope==='team'&&d.selectedTeam!==team))throw Error('Fel nyhetsfilter');
 const results=[...(d.items||[]),...(d.linksOnly||[])].map(a=>({...a,description:a.summary||'',label:a.kind,datePrecision:['indexed','day'].includes(a.dateType)?'day':'',club:scope==='team'?team:null}));
 const out={results,errors:[],pending:0,total:1,linksOnly:[],updatedAt:d.updatedAt,activeSources:d.activeSources||[],rssSources:d.rssSources||[],discovery:d.discovery};onProgress(out);return out;
}
function selectNews(items){return items.filter(a=>a.url&&a.title)}
function playArticleCard(p,a){let c=card(p);E('small',a.source+' · '+(a.dateType==='indexed'?'Indexerad ':'')+articleDate(a),c);let b=btn(c,a.title,()=>read(a));b.className='article-title';let origin=a.titleOrigin==='source'?'Källrubrik · ':'';let label=a.mode==='link'?(a.shortPreview?'Kort källutdrag':'Läs hos källan'):a.mode==='source-excerpt'?'Originalutdrag från källan':a.mode==='ai-summary'?'AI-sammanfattning':a.mode==='editorial'?'Egen sammanfattning · källkontrollerad':a.mode==='ai-metadata'?'AI-notis från källrubrik':a.mode==='factual-metadata'?'Fakta från källuppgift':'';if(label)E('small',origin+label,c).className='newsKind731';let desc=a.mode==='link'?a.shortPreview:(a.summary||a.description||'');if(desc)text(c,desc);btn(c,a.mode==='link'?'Läs originalet →':'Läs nyheten →',()=>read(a)).className='tag';actions16(c,a)}
function readableOriginal(u){try{let x=new URL(u);return x.protocol==='https:'&&!x.port&&!x.username&&!x.password&&PLAY_READ_DOMAINS.some(d=>x.hostname===d||x.hostname.endsWith('.'+d))}catch{return false}}
function read(a){reading=true;rev++;clear(main);window.scrollTo(0,0);btn(main,'← Tillbaka till nyheterna',()=>show('Nyheter'));let c=card(main);c.className+=' playReader';E('small',a.source+' · '+articleDate(a),c);E('h2',a.title,c);actions16(c,a);if(a.mode==='ai-metadata'||a.mode==='factual-metadata')E('small',(a.mode==='ai-metadata'?'AI-notis':'Automatisk faktanotis')+' baserad på källrubriken – inte hela artikeln.',c);else if(a.mode==='ai-summary')E('small','Egen AI-bearbetad sammanfattning av offentliga källuppgifter.',c);else if(a.mode==='editorial')E('small','Rinkrapportens egen sammanfattning',c);else if(a.mode==='source-excerpt')E('small','Originalutdrag från '+a.source+' · återges med tillstånd',c);
 if(a.mode==='link'){if(a.shortPreview){E('small','Kort källutdrag',c);text(c,a.shortPreview)}else text(c,'Artikeln finns hos '+a.source+'. Du kan öppna den här i appen om utgivaren tillåter det.');}
 else{let body=String(a.summary||a.description||''),sentences=body.split(/(?<=[.!?])\s+(?=[A-ZÅÄÖ])/);for(let n=0;n<sentences.length;n+=2)if(sentences[n])E('p',sentences.slice(n,n+2).join(' '),c)}
 if(a.mode==='fulltext'&&a.credit){for(const p of String(a.fullText||'').split(/\n+/).filter(Boolean))text(c,p);E('small',a.credit,c)}
 const sourceLink=link(c,'Öppna originalet hos '+a.source+' ↗',a.url);if(sourceLink)sourceLink.className='tag';
 if(readableOriginal(a.url)){let origin=E('section','',c);origin.className='sourceReader';let toggle=btn(origin,'Dölj originalet',()=>{let existing=origin.querySelector('iframe');if(existing){existing.remove();toggle.textContent='Visa originalet i appen'}else showOriginal()});E('small','Original hos '+a.source+' · visas om utgivaren tillåter det. Om sidan är tom, öppna länken ovan.',origin);function showOriginal(){let frame=E('iframe','',origin);frame.title='Originalartikel hos '+a.source;frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms');frame.referrerPolicy='no-referrer';frame.src=a.url;toggle.textContent='Dölj originalet'}showOriginal()};for(const related of a.related||[])link(c,'Mer hos '+related.source+' ↗',related.url);if(a.discovery==='GDELT')link(c,'Nyhetsindex: GDELT Project','https://www.gdeltproject.org/');if(a.discovery==='SHL RSS')link(c,'SHL:s RSS-distribution','https://www.shl.se/RSS-och-distribution');if(a.discovery==='Sportbladet RSS')link(c,'Sportbladets RSS','https://www.aftonbladet.se/omaftonbladet/a/qny8vz/sa-latt-anvander-du-aftonbladets-rss');if(a.discovery==='HockeyNews RSS')link(c,'HockeyNews RSS','https://hockeynews.se/rss')}
async function playerStats727(){
 const r=rev,host=E('section','',main);host.className='playerStats729';let top=row(host);top.className='playerTitle729';E('h2','Spelarstatistik',top);btn(top,'← Hem',()=>nav22('Hem'));const status=E('small','Hämtar spelarstatistik…',host);
 try{const d=await api('player-leaders');if(r!==rev)return;
 status.className='compactData729';status.textContent=(d.partial?'Urval · ':'')+'SHL · '+(d.season?d.season-1+'/'+String(d.season).slice(-2):'')+(d.stale?' · Sparad':'')+' · '+date(d.updatedAt);if(d.allStatsUrl)link(status,d.partial?'Full statistik ↗':'Swehockey ↗',d.allStatsUrl);
 const modes={skater:{points:'Poäng',goals:'Mål',assists:'Assist',ppg:'Poäng/match',gp:'Matcher',pm:'+/-',pim:'Utvisningsminuter',shots:'Skott',fo:'Tekningsprocent'},goalie:{sv:'Räddningsprocent',gaa:'Insläppta mål/match',so:'Nollor',wins:'Vinster',gp:'Matcher'}};
 let role='skater',metric='points',view='rank',teamFilter='',chosen={skater:[],goalie:[]},limit=30;
 let roles=E('div','',host);roles.className='statToggle729';let views=E('div','',host);views.className='statToggle729 statView729';
 const U=btn(roles,'Utespelare',()=>switchRole('skater')),G=btn(roles,'Målvakter',()=>switchRole('goalie')),R=btn(views,'Topplista',()=>{view='rank';draw()}),C=btn(views,'Jämför spelare',()=>{view='compare';draw()});
 let panel=card(host);panel.className+=' statPanel729';
 const display=(v,k)=>v==null?'–':Number(v).toLocaleString('sv-SE',{maximumFractionDigits:2})+(['sv','fo'].includes(k)?' %':'');
 const pressed=(b,on)=>{b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))};
 function switchRole(next){role=next;metric=role==='skater'?'points':'sv';limit=30;draw()}
 function logo(p,v){if(!CLUBS[v.team])return;let img=E('img','',p);img.className='playerLogo729';img.alt='';img.src='/team/'+CLUBS[v.team][2]+'.svg';img.onerror=()=>img.remove()}
 function draw(){if(r!==rev)return;pressed(U,role==='skater');pressed(G,role==='goalie');pressed(R,view==='rank');pressed(C,view==='compare');clear(panel);
 let all=d.rows.filter(x=>x.role===role),fields=Object.entries(modes[role]).filter(([k])=>all.some(x=>x[k]!=null));if(!fields.length){text(panel,'Inga verifierade siffror i denna grupp.');return}if(!fields.some(([k])=>k===metric))metric=fields[0][0];
 const sorted=k=>all.filter(x=>x[k]!=null).sort((a,b)=>(k==='gaa'?a[k]-b[k]:b[k]-a[k])||a.name.localeCompare(b.name,'sv'));
 if(view==='rank'){
 let filters=E('div','',panel);filters.className='statFilter729';let ml=E('label','Statistik',filters),sel=E('select','',ml);sel.ariaLabel='Sortera efter statistik';for(const [k,l] of fields)E('option',l,sel).value=k;sel.value=metric;
 let fl=E('label','Lag',filters),ts=E('select','',fl);ts.ariaLabel='Filtrera lag';E('option','Alla lag',ts).value='';for(const t of [...new Set(all.map(x=>x.team))].sort((a,b)=>a.localeCompare(b,'sv')))E('option',t,ts).value=t;ts.value=teamFilter;
 sel.onchange=()=>{metric=sel.value;limit=30;paint()};ts.onchange=()=>{teamFilter=ts.value;limit=30;paint()};
 let list=E('div','',panel);list.className='playerRank729';function paint(){clear(list);const rows=sorted(metric).filter(x=>!teamFilter||x.team===teamFilter);let h=E('div','',list);h.className='rankRow729 rankHead729';E('span','#',h);E('span','Spelare',h);E('span','M',h);E('span',modes[role][metric],h);rows.slice(0,limit).forEach((v,i)=>{const line=E('div','',list);line.className='rankRow729'+(v.team===s.team?' mine729':'');E('span',String(i+1),line);let name=E('div','',line);name.className='rankName729';logo(name,v);let identity=E('div','',name);E('strong',v.name,identity);E('small',v.id,identity);E('span',display(v.gp,'gp'),line);E('strong',display(v[metric],metric),line)});if(!rows.length)text(list,'Ingen statistik för valt lag.');if(rows.length>limit)btn(list,'Visa fler spelare',()=>{limit+=30;paint()}).className='morePlayers729'}paint()
 }else{
 let first=sorted(metric),selectors=E('div','',panel);selectors.className='compareSelectors729';let picks=[];
 for(let i=0;i<2;i++){let label=E('label','Spelare '+(i+1),selectors);let select=E('select','',label);select.ariaLabel='Spelare '+(i+1);for(let [n,v] of all.entries()){let opt=E('option',v.name+' · '+v.id,select);opt.value=n}let remembered=chosen[role][i];select.value=String(remembered!=null&&all[remembered]?remembered:Math.max(0,all.indexOf(first[i]||first[0])));picks.push(select);select.onchange=compareNow}
 let comparison=E('div','',panel);comparison.className='playerComparison729';function compareNow(){clear(comparison);let [x,y]=picks.map(sel=>all[Number(sel.value)]);if(!x||!y)return;chosen[role]=picks.map(sel=>Number(sel.value));let header=E('div','',comparison);header.className='compareRow729 compareHead729';E('span','Mått',header);for(const v of [x,y]){let who=E('div','',header);logo(who,v);E('strong',v.name,who);E('small',v.id,who)}for(const [k,label] of fields){let line=E('div','',comparison);line.className='compareRow729';E('span',label,line);for(const v of [x,y]){let cell=E('span',display(v[k],k),line);if(k!=='gp'&&k!=='pim'&&v[k]!=null&&x[k]!=null&&y[k]!=null&&x[k]!==y[k]&&(k==='gaa'?v[k]===Math.min(x[k],y[k]):v[k]===Math.max(x[k],y[k])))cell.className='better729'}}}compareNow()
 }}
 draw();
 }catch(e){if(r===rev){status.textContent='Spelarstatistiken är tillfälligt otillgänglig.';link(host,'Swehockeys officiella statistik ↗','https://stats.swehockey.se/Teams/Info/PlayersByTeam/20961');btn(host,'Försök igen',()=>show('Spelarstatistik'))}}
}
function playMissingMatches(p){clear(p);E('small','NÄSTA MATCH',p);let c=card(p);E('strong',s.team,c);text(c,'Matchdata väntar på anslutning till en godkänd datakälla.');let tabs=row(p);tabs.className='tabs12';let list=E('div','',p);list.className='fixtures12';let draw=(future)=>{clear(list);a.classList.toggle('active',future);b.classList.toggle('active',!future);a.setAttribute('aria-pressed',String(future));b.setAttribute('aria-pressed',String(!future));text(list,future?'Kommande matcher kommer att visas här när datakällan är ansluten.':'Resultaten kommer att visas här när datakällan är ansluten.');link(list,future?'Officiellt spelschema ↗':'Officiella resultat ↗',future?'https://www.shl.se/game-schedule':'https://stats.swehockey.se/');btn(list,'Försök igen',()=>{scheduled=null;show('Hem')})};let a=btn(tabs,'Kommande',()=>draw(true)),b=btn(tabs,'Resultat',()=>draw(false));draw(true)}
async function playWire(parent){let wrap=E('aside','',parent);wrap.className='wire21';E('b','UTBLICK',wrap);let current=E('span','Hämtar internationella nyheter…',wrap);try{const d=await api('magazine?scope=international&days=7'),rows=d.items||[];if(!wrap.isConnected)return;current.remove();if(!rows.length){link(wrap,'Internationella hockeynyheter ↗','https://www.nhl.com/sv/news/');return}let i=0,a=link(wrap,rows[0].title,rows[0].url);a.onclick=e=>{e.preventDefault();read(rows[i])};const show=()=>{a.textContent=rows[i].title;a.href=rows[i].url;a.title=rows[i].source+' · '+rows[i].title};show();if(rows.length>1){let next=()=>{i=(i+1)%rows.length;show()};btn(wrap,'›',next).ariaLabel='Nästa nyhet';if(!matchMedia('(prefers-reduced-motion: reduce)').matches){let id=setInterval(()=>{if(!wrap.isConnected)clearInterval(id);else if(!document.hidden&&!wrap.matches(':hover,:focus-within'))next()},12000)}}}catch{if(wrap.isConnected){current.remove();link(wrap,'Internationella hockeynyheter ↗','https://www.nhl.com/sv/news/')}}}
`;
async function askPlay(req,env){
 if(crossSite718(req))return json({error:'Öppna Hockeysurr för att använda tjänsten.'},403);
 try{
  const input=JSON.parse(await bounded724(req,16384)),q=typeof input.q==='string'?input.q.trim().slice(0,300):'',team=Object.hasOwn(clubs,input.team)?input.team:'';
  if(!q||!team)return json({error:'Ange hockeyfråga och lag.'},400);
  const intent=chatIntent735(q,input.history,team,clubs);
  // Separate, shared public metadata search. Only preconfigured clubs/topics leave the app.
  const topic=chatTarget736(intent),targets=topic?(intent.preferred.length?intent.preferred.slice(0,2):['all']):[];
  const [index,games,table,leaders,discoveries]=await Promise.all([
   latestDigest(env),
   intent.matches?gameData(req,env,'games'):null,
   intent.table?gameData(req,env,'table'):null,
   intent.players?playerData(env):null,
   Promise.all(targets.map(t=>targetedNews736(env,t,topic)))
  ]);
  const articles=mergeChatDiscovery736([...(env.PLAY_EDITORIAL_SNAPSHOT==='true'?editorialArticles:[]),...(index.items||[]),...(topic==='injury'?verifiedChatFacts736:[])],discoveries);
  const relevant=rankChatNews735(articles,intent),context=chatSources735(intent,relevant,games,table,leaders);
  const discoveryStatus=discoveries.map(d=>({team:d.team,topic:d.topic,checked:d.checked,unavailable:d.unavailable,issues:d.issues||[],matches:d.items.length}));
  const direct=directChat735(intent,context);if(direct)return json(direct);
  // An empty search is not proof of an injury-free squad. Offer official club
  // pages rather than burning the model budget on invented current facts.
  if(topic==='injury'&&!relevant.length&&!intent.analysis&&!intent.follow){
   const checked=[...new Set(discoveries.flatMap(d=>d.checked||[]))],label=intent.preferred.join(' och ')||'SHL';
   const answer='Jag hittar inga användbara, aktuella skadebesked för '+label+' i '+(checked.length?(checked.length===1?'den riktade källa som svarade':'de '+checked.length+' riktade källor som svarade')+' och Hockeysurrs nyhetsunderlag':'det tillgängliga underlaget; den riktade sökningen svarade inte')+'. Det betyder inte att laget är skadefritt. Kontrollera de senaste trupp- och matchbeskeden hos klubben.';
   const sources=intent.preferred.slice(0,2).map(t=>({title:t+' · officiella nyheter',url:'https://www.'+clubs[t][1]+'/',detail:'Klubbens webbplats'}));
   if(!sources.length)sources.push({title:'SHL · senaste nytt',url:'https://www.shl.se/',detail:'Ligans webbplats'});
   return json({answer,sources,mode:'search',searchStatus:discoveryStatus,sourceUpdatedAt:index.updatedAt||null})
  }
  let reason='AI:n är tillfälligt otillgänglig, så jag kan inte resonera fritt just nu.';
  if(env.AI?.run&&env.FORUM){
   const denied=await reserve718(req,{...env,INSIDER_WORKERS_AI_DAILY:'30'},'cloudAI');
   if(!denied){try{
    const underlag=context.list.map((x,i)=>({nr:i+1,kalla:x.title,datum:x.detail,fakta:x.evidence,typ:x.kind}));
    const model=await env.AI.run(chatModel735,{messages:[{role:'system',content:chatSystem735},{role:'user',content:JSON.stringify({fraga:q,favoritlag:team,berordaLag:intent.preferred,tidigare:intent.previous,datum:new Date().toLocaleString('sv-SE',{timeZone:'Europe/Stockholm'}),sokstatus:discoveries.map(d=>({lag:d.team,amne:d.topic,kallor:d.checked,otillgangliga:d.unavailable,antal:d.items.length})),underlag})}],max_tokens:440,temperature:0.25});
    const answer=answerText(model).trim().slice(0,2400),references=[...answer.matchAll(/\[(\d+)\]/g)].map(m=>Number(m[1]));
    if(answer.length>=12&&references.every(n=>n>=1&&n<=context.list.length)){
     // Sources have server-created, validated URLs; never model-created links.
     return receipt724(json({answer,sources:context.list.map(({evidence,kind,...v})=>v),mode:'chat',searchStatus:discoveryStatus,sourceUpdatedAt:index.updatedAt||null}),env);
    }
   }catch{/* use actual underlying facts, never make an AI result up */}}
   else reason=denied.status===429?'AI:ns kostnadsfria skyddsgräns har nåtts. Försök igen senare.':'AI-skyddet är tillfälligt otillgängligt.';
  }
  const fallback=fallbackChat735(intent,context,reason);return json({...fallback,searchStatus:discoveryStatus,sources:fallback.sources.map(({evidence,kind,...v})=>v)});
 }catch(e){return json({error:e instanceof RangeError?'Frågan är för lång.':'Frågan kunde inte behandlas.'},e instanceof RangeError?413:400)}
}
const socialClient729=String.raw`
function telegram10(parent,team){
 const panel=E('section','',parent);panel.className='telegram';const bar=row(panel);E('strong','HOCKEYTELEGRAM',bar);
 let items=[],i=0,stopped=matchMedia('(prefers-reduced-motion: reduce)').matches,mode='Alla',ready=false,error=false,busy=false;
 const pause=btn(bar,'',()=>{stopped=!stopped;label()});function label(){pause.textContent=stopped?'Spela':'Pausa'}label();btn(bar,'↻',update).ariaLabel='Uppdatera Hockeytelegram';
 const meta=E('div','',panel);meta.className='socialMeta729';
 const page=E('a','Hämtar Instagram…',panel);page.className='postPage';page.target='_blank';page.rel='noopener noreferrer';
 const readArea=E('div','',panel);readArea.className='socialRead729';
 const foot=row(panel),before=btn(foot,'‹',()=>showPost(i-1));before.ariaLabel='Föregående inlägg';const count=E('span','',foot);const after=btn(foot,'›',()=>showPost(i+1));after.ariaLabel='Nästa inlägg';
 const favs=()=>{try{return JSON.parse(localStorage['fav14:'+team]||'[]')}catch{return []}};
 const rows=()=>mode==='Alla'?items:items.filter(x=>favs().includes(x.url));
 const like=btn(foot,'♡ Gilla',()=>{let x=rows()[i];if(!x)return;try{const a=favs();localStorage['fav14:'+team]=JSON.stringify(a.includes(x.url)?a.filter(y=>y!==x.url):[x.url,...a].slice(0,200));showPost(i)}catch{}});like.title='Spara på den här enheten';
 const switcher=btn(foot,'Gillade',()=>{mode=mode==='Alla'?'Gillade':'Alla';showPost(0)});
 function instagramEmbed(url){try{let u=new URL(url);if(u.hostname==='www.instagram.com'&&/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(u.pathname))return u.origin+u.pathname.replace(/\/?$/,'/')+'embed/'}catch{}return null}
 function showPost(n){
  const a=rows();clear(page);clear(readArea);pause.hidden=a.length<2;foot.hidden=!a.length&&mode==='Alla';for(const el of [before,after,count])el.hidden=a.length<2;like.hidden=!a.length;switcher.textContent=mode==='Alla'?'Gillade':'Alla inlägg';
  if(!a.length){page.removeAttribute('href');page.textContent=mode==='Gillade'?'Inga gillade inlägg ännu.':!ready?'Hämtar sociala medier…':error?'Sociala medier svarar inte just nu.':'Inga aktuella sociala inlägg för '+team+'.';return}
  i=(n+a.length)%a.length;let x=a[i];page.href=x.url;let slide=E('span','',page);E('small',[x.source,date(x.date),x.by,Number.isFinite(x.likes)?x.likes.toLocaleString('sv-SE')+' gilla-markeringar':''].filter(Boolean).join(' · '),slide);E('span',x.headline||x.text,slide);if(x.headline)E('small','Utdrag från inlägget',slide);E('b','Läs originalet ↗',slide);count.textContent=(i+1)+' / '+a.length;
  let embed=instagramEmbed(x.url);if(embed){btn(readArea,'Visa Instagram-inlägget här',()=>{let existing=readArea.querySelector('iframe');if(existing){existing.remove();return}stopped=true;label();let frame=E('iframe','',readArea);frame.title='Originalinlägg på Instagram';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms');frame.referrerPolicy='no-referrer';frame.src=embed;E('small','Om Instagram blockerar visningen, använd länken till originalet.',readArea)})}
  const liked=favs().includes(x.url);like.textContent=liked?'♥ Gillat':'♡ Gilla';like.setAttribute('aria-pressed',String(liked));
 }
 async function update(){if(busy)return;busy=true;try{
  const [base,selected]=await Promise.allSettled([api('telegram?team='+encodeURIComponent(team)),api('forum?tips=1&team='+encodeURIComponent(team))]);if(!panel.isConnected)return;
  const prior=rows()[i]?.url,d=base.value||{};const chosen=(selected.value?.tips||[]).filter(x=>['p','reel','tv'].includes(x.format)&&/^[A-Za-z0-9_-]+$/.test(x.code)).map(x=>({url:'https://www.instagram.com/'+x.format+'/'+x.code+'/',text:'Publikt Instagram-inlägg tipsat av Hockeysurr.',date:x.ts,source:'Instagram',by:'Tips'}));
  let seen=new Set();items=[...(base.status==='rejected'?items:d.items||[]),...chosen].filter(x=>x.text&&/^https:\/\//.test(x.url)&&!seen.has(x.url)&&seen.add(x.url));clear(meta);
  for(const z of d.sources||[])if(z.configured===true&&z.count>0)E('span',z.label+' · '+z.count+' inlägg',meta);else E('span',z.label+' · '+(z.stale?'sparade inlägg':z.configured==null?'tillfälligt otillgängligt':z.configured===false?'ej anslutet':'inga aktuella inlägg'),meta);if(base.status==='rejected')E('span','Uppdatering misslyckades · visar tidigare inlägg',meta);
  ready=true;error=base.status==='rejected'||(d.sources||[]).every(x=>x.configured==null);showPost(Math.max(0,rows().findIndex(x=>x.url===prior)));
 }finally{busy=false}}
 showPost(0);update();let t=0,timer=setInterval(()=>{if(!panel.isConnected)return clearInterval(timer);if(document.hidden||panel.contains(document.activeElement)||readArea.querySelector('iframe'))return;if(++t%120===0)update();else if(!stopped&&rows().length>1)showPost(i+1)},8000)
}
`;
const style733=String.raw`
#nav button,.shortcuts79 .photo711{touch-action:manipulation}
#nav button:active,.shortcuts79 .photo711:active{filter:brightness(.91)}
#nav button.navTap733{animation:navPress733 180ms ease-out both}
@keyframes navPress733{0%{scale:.95;filter:brightness(.93)}65%{scale:1.012}100%{scale:1;filter:none}}
#nav button.playerNav733{flex:1.16 1 0;overflow-wrap:normal}
@media(max-width:700px){nav#nav{grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;padding-inline:3px}nav#nav button{font-size:clamp(9px,2.25vw,12px);padding-inline:1px;min-width:0}nav#nav #watchTab{font-size:clamp(8px,2vw,11px)}nav#nav button.playerNav733{font-size:clamp(9px,2.2vw,12px)}}
@media(prefers-reduced-motion:reduce){#nav button.navTap733{animation:none}}
`;
const style729=String.raw`
.press .newsKind731{display:block;margin:4px 0 7px}.press .tag{display:inline-block;margin:4px 0 8px}

header .brand710 h1.wordmark730,.intro-wrap .wordmark730{display:block;text-align:center;white-space:nowrap;letter-spacing:-.055em;font-size:clamp(29px,11.8vw,68px);font-weight:950;line-height:1.04;color:white}
.intro-wrap .wordmark730{font-size:clamp(29px,10.5vw,68px)}
.wordmark730 .puckO730{position:relative;display:inline-block;vertical-align:-.005em;width:.78em;height:.69em;margin:0 .04em 0 .025em;box-sizing:border-box;color:transparent!important;font-size:1em;line-height:0;border:.045em solid #eaf3fa;border-radius:48% 48% 43% 43%/43% 43% 35% 35%;background:linear-gradient(180deg,#52667b 0%,#263849 52%,#091420 54%,#142535 100%);box-shadow:0 .04em .04em #0005;text-indent:-9999px}
.wordmark730 .puckO730::before{content:'';position:absolute;inset:-.015em -.015em auto;height:.40em;border:.04em solid #d5e4ef;border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#3e556a 0%,#263b4e 52%,#1a2b3d 58%)}
.wordmark730 .puckO730::after{content:'';position:absolute;inset:.085em .13em auto;height:.20em;box-sizing:border-box;border:.025em solid #96aebf;border-radius:50%}
header .playNote{text-align:center}

.band:not([hidden]){display:grid!important;grid-template-columns:22px minmax(0,1fr) 22px;gap:0;align-items:stretch;width:100%;box-sizing:border-box;overflow:hidden}
body:has(.clubHero) .band{display:none!important}.band[hidden]{display:none!important}
.band .rail{width:100%;min-width:0;max-width:100%;grid-column:2;grid-row:1;overflow-x:auto;overflow-y:hidden;scroll-behavior:auto}.band>button:first-child{grid-column:1;grid-row:1}.band>button:nth-of-type(2){grid-column:3;grid-row:1}
.band .bandSource{grid-column:1/-1;grid-row:2;margin:0 6px 1px;padding:0;justify-self:end;width:auto;max-width:100%;font-size:10px;line-height:1.15;opacity:.72;text-decoration:none}
.band .bandMessage{min-width:0;width:100%;padding:5px;text-align:center;font-size:12px}.band .bandMessage a{display:inline}
.band .game9{min-width:146px}.band .fixture .row{flex-wrap:nowrap}
@media(max-width:600px){.band .game9{width:50%;flex-basis:50%;min-width:142px;max-width:200px}.band .miniOdds:not([hidden]){max-width:166px}.bandSource{font-size:9px!important}}
.compactData729{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;color:var(--muted,#617288);font-size:11px!important;line-height:1.3;margin:3px 0 7px}.compactData729 a{display:inline!important;font-size:inherit!important;margin:0;padding:0;white-space:nowrap}
.tableNotes729{margin:6px 0;font-size:11px;line-height:1.4}.tableNotes729 summary{cursor:pointer;font-size:11px;font-weight:600;opacity:.85}
.tableNotes729 .zones{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin:6px 0}.tableNotes729 .zones span{font-size:11px;padding:4px;text-align:center}
.tableNotes729 p{margin:4px 0;font-size:11px}.tableNotes729 small{font-size:10.5px}
.playerStats729{max-width:920px;margin:0 auto;width:100%;min-width:0}.playerTitle729{display:flex;justify-content:space-between;align-items:center;margin:0 0 2px}.playerTitle729 h2{margin:0}.playerTitle729 button{font-size:12px;padding:6px 10px}
.statToggle729{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:8px 0;background:var(--line,#dce5ef);border-radius:11px;padding:4px}.statToggle729 button{width:100%;min-width:0;border:0;border-radius:8px;padding:10px 5px;font-weight:650;font-size:13px}.statView729{background:transparent;padding:0;margin:8px 0}.statView729 button{border:1px solid var(--line,#dce5ef)}
.statPanel729{padding:10px!important;overflow:hidden}.statFilter729,.compareSelectors729{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin:0 0 12px}.statFilter729 label,.compareSelectors729 label{display:grid;gap:4px;min-width:0;font-size:12px;font-weight:600}.statFilter729 select,.compareSelectors729 select{width:100%;min-width:0;max-width:100%;font-size:13px;padding:9px 5px}
.rankRow729{display:grid;grid-template-columns:24px minmax(0,1fr) 34px minmax(56px,auto);align-items:center;gap:5px;padding:10px 2px;border-bottom:1px solid var(--line,#dce5ef);font-size:13px;font-variant-numeric:tabular-nums;min-width:0}.rankRow729>span:first-child{font-size:12px;opacity:.75;text-align:center}.rankRow729>:nth-child(3),.rankRow729>:nth-child(4){text-align:right}.rankRow729>:last-child{white-space:normal}.rankHead729{font-size:11px;font-weight:650;padding:7px 2px;opacity:.82}.rankName729{display:flex;gap:8px;align-items:center;min-width:0}.rankName729>div{min-width:0}.rankName729 strong{display:block;font-size:13px;line-height:1.2;overflow-wrap:anywhere}.rankName729 small,.compareHead729 small{display:block;font-size:10px;opacity:.75}.playerLogo729{width:27px;height:27px;object-fit:contain;flex:0 0 27px}.mine729{background:color-mix(in srgb,var(--club) 8%,transparent);border-radius:5px}.morePlayers729{display:block;width:100%;margin-top:8px}
.compareRow729{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--line,#dce5ef);font-size:13px;font-variant-numeric:tabular-nums}.compareRow729>:not(:first-child){text-align:center;min-width:0}.compareHead729 strong{display:block;font-size:12px;overflow-wrap:anywhere;line-height:1.2}.compareHead729 .playerLogo729{width:32px;height:32px;margin:0 auto 3px}.compareRow729 .better729{font-weight:750;color:#197044;background:#b3e8c34d;border-radius:6px;padding:5px 0}.compareHead729{align-items:end}.compareRow729>span:first-child{overflow-wrap:anywhere}
:root[data-theme79=dark] .compareRow729 .better729{color:#c3ffe0;background:#19563a}
.telegram .socialMeta729{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:10px;line-height:1.2;margin:4px 0;opacity:.85}.telegram .socialRead729{margin:4px 0}.telegram .socialRead729 button{font-size:12px;padding:5px 8px}.telegram .socialRead729 iframe{width:100%;height:430px;border:0;border-radius:10px;background:#fff}.telegram .postPage span span{overflow-wrap:anywhere}
`;
function replaceBlock(h,a,b,next){let start=h.indexOf(a),end=h.indexOf(b,start+a.length);if(start<0||end<0)throw Error('7.24-kompatibilitet: '+a+' saknas');return h.slice(0,start)+next+'\n'+h.slice(end)}
function requireReplace(h,a,b){if(!h.includes(a))throw Error('7.24-kompatibilitet: '+a+' saknas');return h.replace(a,b)}
export function enhancePlay(h,dataApproved=false,oddsEnabled=false,telegramEnabled=false){
 h=h.replace(/<meta property="og:image"[^>]*>/g,'').replace(/<meta property="og:url"[^>]*>/g,'').replace('Se matcher, jämför odds och fråga om ditt favoritlag i SHL.','Nyheter och hockey för ditt favoritlag. Fristående hockeyapp.');
 h=h.replaceAll('SHL Insider','Hockeysurr').replaceAll('SHL <span','HOCKEY <span').replaceAll('Version 7.24','Version 7.39.9 · Play').replaceAll('https://sportality.cdn.s8y.se/team-logos/','/team/').replaceAll('/icon.png','/icon.svg');
 h=requireReplace(h,'</style><header>',` .playNote{font-size:.77rem;line-height:1.35;color:#62768b;margin:4px 0}${oddsEnabled?'.matchMiniOdds:not([hidden]){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;box-sizing:border-box;width:calc(75% + 32px);max-width:100%;margin:4px auto 10px;padding:0;align-items:stretch}.matchMiniOdds:not([hidden]):has(>button:nth-of-type(2):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}.matchMiniOdds>small{grid-column:1/-1;text-align:center}.matchMiniOdds>button{width:100%;min-width:0;margin:0;box-sizing:border-box}.oddsUnavailable{font-size:.68rem;opacity:.76;text-align:center;padding:3px}.miniOdds .book12{cursor:default}':'.miniOdds,.odds9{display:none!important}'}.playReader p{font-size:1.04rem;line-height:1.7;margin:12px 0}.sourceReader{display:grid;gap:8px;margin:12px 0}.sourceReader iframe{width:100%;height:75vh;min-height:320px;border:1px solid #8794a2;border-radius:8px;background:#fff}.video-card iframe{min-height:200px;min-width:200px}.playRights{padding:12px;color:inherit}</style><header>`);
 h=requireReplace(h,'<h1 aria-label="Hockeysurr">HOCKEY <span class="insiderText710"><i class="inside79" aria-hidden="true">I</i>NSIDER</span></h1>','<h1 class="wordmark730" aria-label="Hockeysurr">H<span class="puckO730" aria-hidden="true">O</span>CKEYSURR</h1>');
 h=h.replaceAll('HOCKEY <span class=\\"insiderText710\\"><i class=\\"inside79\\" aria-hidden=\\"true\\">I</i>NSIDER</span>','H<span class=\\"puckO730\\" aria-hidden=\\"true\\">O</span>CKEYSURR');
 h=requireReplace(h,"brand710.className='wordmark710'","brand710.className='wordmark710 wordmark730'");
 h=h.replaceAll('/icon.svg?v=54','/icon.svg?v=730');
 h=h.replaceAll('Ditt medlemskap i Insider.','Ditt medlemskap i Hockeysurr.').replaceAll('/shortcut/712/member.webp','/shortcut/731/forum.webp');
 h=requireReplace(h,'<small>Version 7.39.9 · Play</small>','<small>Version 7.39.9 · Play</small><p class="playNote">Fristående hockeyapp · inte officiell</p>');
 // Keep the original magazine, pages, search, watch list, inbox and notifications; replace only their content adapters.
 h=requireReplace(h,"E('h2','Hockeybladet',mast)","E('h2','Rinkrapporten',mast)");
 h=replaceBlock(h,'function selectNews(items,team,q,days,scope=','function archiveTerms(', '');
 h=replaceBlock(h,'async function collectNews(','function articleDate(','const PLAY_READ_DOMAINS='+JSON.stringify(readDomains)+';\n'+client.replace('function read(a){','function playRead(a){'));
 // Favoritlag is the default, and every explicit team change resets any league-wide filter.
 h=requireReplace(h,"s.team=$('team').value;theme();markTeam();", "s.team=$('team').value;activeScope='team';activeQuery='';theme();markTeam();");
 h=requireReplace(h,"[['team','Mitt lag'],['all','Hela SHL']]", "[['team',s.team],['all','Hela SHL']]");
 h=requireReplace(h,"if(!active())return;p.replaceChildren(stage)", "if(!active()||s.team!==team)return;p.replaceChildren(stage)");
 h=replaceBlock(h,'function articleCard(p,a){','async function loadNews(', 'function articleCard(p,a){playArticleCard(p,a)}');
 h=replaceBlock(h,'function read(a){reading=true;rev++;clear(main);btn(main,','async function stats(){', 'function read(a){playRead(a)}');
 h=requireReplace(h,"if(topicQuery(q))E('small','Ämnesfilter: stöd i rubrik, utdrag eller kontrollerad artikeltext. Matchkommentarer märks separat.',stage);","if(topicQuery(q))E('small','Ämnesfilter i det egna nyhetsindexet.',stage);");
 h=requireReplace(h,"if(transferIntent(q))E('small','Här visas övergångsnyheter. Uppgifter och rykten märks separat; inga vanliga matchreferat.',stage);","");
 h=requireReplace(h,"E('small',d.pending?'Hämtar fler källor…':(d.total-d.errors.length)+' av '+d.total+' källor svarade · kontrollerat '+date(new Date())+(d.errors.length?' · ej tillgängliga: '+d.errors.join(', '):''),stage).className='news-status';","E('small',d.updatedAt?'Nyhetsindex uppdaterat '+date(d.updatedAt):'Nyhetsindex väntar på första uppdateringen.',stage).className='news-status';let src=E('details','',stage);E('summary','Källor & nyhetsflöden',src);if(d.discovery)link(src,'Nyhetsindex: GDELT Project',d.discovery.url);if(d.activeSources?.length)E('small','Nyheter från '+d.activeSources.join(' · '),src);for(const f of d.rssSources||[])link(src,f.name+' · RSS',f.info);if(d.linksOnly?.length){let more=E('details','',stage);E('summary','Fler nyhetslänkar ('+d.linksOnly.length+')',more);for(const a of d.linksOnly){btn(more,a.title+' · '+a.source,()=>read(a)).className='tag'}}if(!items.length)playSourceLinks(stage,team,scope);");
 h=h.replaceAll('wire21(main)','playWire(main)').replaceAll('wire21(host)','void 0');
 h=requireReplace(h,"E('strong',s.team,mast);playWire(main);","let newsTeam=E('strong',activeScope==='all'?'Hela SHL':s.team,mast);playWire(main);");
 h=requireReplace(h,"activeScope=scope.value;s.days=days.value;save();loadNews","activeScope=scope.value;newsTeam.textContent=activeScope==='all'?'Hela SHL':s.team;s.days=days.value;save();loadNews");
 h=replaceBlock(h,'function pages(p,items){','s.topics=topics.slice()',`function pages(p,items){const grid=E('div','',p);grid.className='press';let n=0;function draw(){clear(grid);for(const x of items.slice(n*8,n*8+8))articleCard(grid,x);if(items.length>8){let bar=row(grid);btn(bar,'← Föregående',()=>{n--;draw()}).disabled=n===0;E('small','Sida '+(n+1)+' av '+Math.ceil(items.length/8),bar);btn(bar,'Nästa →',()=>{n++;draw()}).disabled=(n+1)*8>=items.length}}draw()}`);
 // Exact original graphical shortcut bar and credit links.
 h=requireReplace(h,"E('summary','Fotokällor',credit);","E('summary','Fotokällor',credit);E('p','Redaktionella arkivbilder. Ingen officiell anknytning eller rekommendation från avbildade personer, klubbar eller medier.',credit);");
 h=requireReplace(h,"r.append(document.createTextNode(' · beskuren/skalad till WebP.'));","r.append(document.createTextNode(' · beskuren/skalad till WebP. '));link(r,'Bildfil (samma licens)','/shortcut/713/'+a.key+'.webp');");
 // Use the original hero/search and slideshow layout, but only the already verified shortcut photo set until other individual credits are reviewed.
 h=replaceBlock(h,'function iceGallery(hero){','async function home(){',`function iceGallery(hero){hero.classList.add('search61');let images=[E('img','',hero),E('img','',hero)],keys=['hero','30','hockey','stats'],idx=0,front=0,timer,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;let foot;images[0].src='/hero.webp';images[0].alt='';images[0].className='lit';searchHome(hero);foot=E('div','',hero);foot.className='iceFoot';let credit=E('details','',foot);credit.className='galleryCredit715';E('summary','© Foto',credit);let info=E('div','',credit);info.className='galleryCreditPanel715';const srcs={hero:['/hero.webp','Färjestad–Brynäs · Bene Riobó','https://commons.wikimedia.org/wiki/File:F%C3%A4rjestad_BK_vs_Bryn%C3%A4s_IF.jpg'],'30':['/ice19/30.webp','Djurgården–Färjestad · Rolandhino1','https://commons.wikimedia.org/wiki/File:Djurg%C3%A5rden-F%C3%A4rjestad_20190129_30.jpg']};function photoCredit(){clear(info);let a=srcs[keys[idx]];if(a){link(info,a[1],a[2]);text(info,'Skalad/beskuren WebP · ');link(info,'CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/');link(info,'Bildfil (samma licens)',a[0])}else text(info,'Redaktionellt arkivfoto – källa och licens under Fotokällor i snabbbaren.')}photoCredit();let pause=btn(foot,'',()=>{paused=!paused;sync()});btn(foot,'›',advance).ariaLabel='Nästa matchbild';function sync(){clearTimeout(timer);pause.textContent=paused?'▶':'Ⅱ';pause.ariaLabel=paused?'Starta bildspel':'Pausa bildspel';if(!paused&&hero.isConnected)timer=setTimeout(()=>{if(!hero.isConnected)return;if(document.hidden||credit.open||hero.querySelector('input:focus'))sync();else advance()},7000)}function advance(){idx=(idx+1)%keys.length;let target=images[1-front];target.alt='';target.onload=()=>{images[front].classList.remove('lit');target.classList.add('lit');front=1-front;sync()};target.onerror=sync;photoCredit();target.src=srcs[keys[idx]]?.[0]||'/shortcut/713/'+keys[idx]+'.webp'}sync()}`);
 // Keep the original media players. Only publicly syndicated podcast audio and YouTube's standard embed player are permitted.
 h=requireReplace(h,"frame.allow='fullscreen; encrypted-media; picture-in-picture'","frame.allow='fullscreen; encrypted-media; picture-in-picture'");
 if(telegramEnabled)h=replaceBlock(h,'function telegram10(parent,team){','function match9(p,g){',socialClient729);
 if(!oddsEnabled){
 h=requireReplace(h,"let odds=E('details','',main);odds.className='odds9';E('summary','Jämför matchodds',odds);odds.ontoggle=()=>{if(odds.open&&odds.children.length===1){let od=E('section','',odds);od.className='marketBox';board61(od,r)}}",'');
 h=requireReplace(h,'if(!checked||now-checked>=(fast?60000:300000)){checked=now;prices9(!!fast)}','');
 }else{
 h=requireReplace(h,'if(!checked||now-checked>=(fast?60000:300000)){checked=now;prices9(!!fast)}','if(!checked||now-checked>=600000){checked=now;prices9(false)}');
 h=replaceBlock(h,'async function getOdds(fresh=false,region=oddsRegion){','function oddsMessage(', "async function getOdds(){if(serverOddsCache&&Date.now()-serverOddsCache.time<600000)return serverOddsCache.data;let data=await api('odds');serverOddsCache={time:Date.now(),data};return data}");
 h=requireReplace(h,"try{quotes9=await getOdds(fresh);paint9()}catch{quotes9=null;paint9()}","try{quotes9=await getOdds(fresh);paint9()}catch{quotes9={configured:false,games:[]};paint9()}");
 h=requireReplace(h,"if(!match){part.hidden=true;continue}","if(!match){part.hidden=g.hs!=null||Date.parse(g.date)<Date.now();if(!part.hidden){let status=E('small',!quotes9?'Hämtar odds…':quotes9.quotaReached?'Oddskvot nådd':quotes9.error||!quotes9.configured?'Odds ej tillgängliga':'Inga odds publicerade',part);status.className='oddsUnavailable'}continue}");
 h=requireReplace(h,"rows.find(x=>x.rank===rows[0].rank&&x.three)","rows.find(x=>x.rank===rows[0]?.rank&&x.three)");
 h=requireReplace(h,"side(g.home);E('strong',g.hs!=null?g.hs+' – '+g.as:'mot',c);side(g.away)","side(g.home);E('strong',g.hs!=null?g.hs+' – '+g.as:'mot',c);side(g.away);if(g.hs==null&&Date.parse(g.date)>Date.now()){let part=E('div','',p);part.className='miniOdds matchMiniOdds';part.game=g;paint9()}");
 h=requireReplace(h,"let parts=[...document.querySelectorAll('.miniOdds')]","let parts=[...document.querySelectorAll('.band .miniOdds')]");
 h=requireReplace(h,"if(!d.personal&&d.provider!=='OddsPapi'&&inWindow(g))E('b','Tätare uppdatering',info)","");
 h=requireReplace(h,"E('small',(d.provider||'The Odds API')+' · Hämtat '+date(d.updatedAt)+' · Kan vara fördröjt',board)","E('small',(d.provider||'Oddskälla')+(d.updatedAt?' · Hämtat '+date(d.updatedAt):'')+' · Delad, begränsad uppdatering · Inte live',board)");
 }
 h=requireReplace(h,"if(!d.games?.length)throw Error()","if(!Array.isArray(d.games))throw Error()");
 // Matchcenter and all original controls stay in place even while the old data source is awaiting approval.
 h=requireReplace(h,"api('games').then(d=>renderMatches(d,false)).catch(e=>{if(r===rev)fail(match,e)})","api('games').then(d=>renderMatches(d,false)).catch(e=>{if(r===rev)playMissingMatches(match)})");
 h=requireReplace(h,"if(!games.length)return text(match,'Inga matchuppgifter för valt lag.')","if(!games.length){if(d.partial){text(match,'Inga matcher i datakällans aktuella tidsfönster.');link(match,'Officiellt spelschema ↗','https://www.shl.se/game-schedule');return}return playMissingMatches(match)}");
 h=requireReplace(h,"rail.textContent='Spelschemat kunde inte hämtas.'","clear(rail);let message=E('div','',rail);message.className='bandMessage';E('small','Matchdata hämtas igen om en stund.',message);btn(message,'Försök igen',()=>{scheduled=null;update()});link(message,'Spelschema ↗','https://www.shl.se/game-schedule')");
 h=requireReplace(h,"E('small',d.source+' · '+date(d.updatedAt)+' · Resultat kan vara fördröjda',match)","E('small',d.source+' · '+date(d.updatedAt)+(d.editorial?' · Inte live':' · Resultat kan vara fördröjda'),match);if(d.sourceUrl)link(match,'Data: '+d.source,d.sourceUrl);if(d.partial)E('small','Begränsat tidsfönster: senaste och närmaste matchdagar.',match)");
 h=requireReplace(h,"E('small',d.source+' · Grundserie '+(d.season-1)+'/'+d.season+' · '+date(d.updatedAt),p).className='foot15';","let src=E('small','Grundserien '+(d.season-1)+'/'+String(d.season).slice(-2)+' · '+date(d.updatedAt),p);src.className='compactData729';if(d.sourceUrl)link(src,d.source.includes('Swehockey')?'Swehockey ↗':'Källa ↗',d.sourceUrl);");
 h=requireReplace(h,"foot=E('div','',p),legend=row(foot);foot.className='foot15';","foot=E('details','',p),title=E('summary','Streck & tabellförklaring',foot),legend=row(foot);foot.className='tableNotes729';");
 h=requireReplace(h,"M = matcher · V = vinster · F = förluster (inkl. förlängning och straffar). Målskillnad = gjorda minus insläppta mål.","M = matcher · V = vinster · F = förluster (inkl. övertid) · +/- = målskillnad.");
 h=requireReplace(h,"Visa målstatistik på mobil","Målstatistik");
 h=requireReplace(h,"Endast verifierbara värden från leverantören visas. Powerplay, boxplay, skotteffektivitet och räddningsprocent visas när Swehockeys data är tillgänglig.","Endast tillgängliga värden visas.");
 h=requireReplace(h,"if(r===rev)fail(p,e)}}\nfunction leagueTable","if(r===rev){fail(p,e);link(p,'Officiell tabell ↗','https://www.shl.se/standings');E('h2','Lagjämförelse & statistik',main);let c=card(main);text(c,'Diagram och lagjämförelser visas när datakällan är ansluten.')}}}\nfunction leagueTable");
 h=requireReplace(h,"else E('small','Swehockey · Resultat kan vara fördröjda',list)","else E('small',d.source+' · Resultat kan vara fördröjda',list);if(d.sourceUrl)link(list,'Data: '+d.source,d.sourceUrl)");
 h=requireReplace(h,"let {games,stale}=await schedule(),all=games.slice()","let data=await schedule(),{games,stale}=data,all=games.slice()");
 h=requireReplace(h,"rail.scrollLeft=offset||", "if(data.sourceUrl){let credit=wrap.querySelector('.bandSource');if(!credit){credit=link(wrap,'Swehockey ↗',data.sourceUrl);credit.className='bandSource'}credit.textContent=data.source.includes('Swehockey')?'Swehockey ↗':'Matchkälla ↗';credit.href=data.sourceUrl;credit.title=data.source}rail.scrollLeft=offset||");
  h=requireReplace(h,"['stats','Statistik',()=>nav22('Statistik')]","['stats','Statistik',()=>nav22('Statistik')],['playerstats','Spelarstatistik',()=>nav22('Spelarstatistik')]");
 h=requireReplace(h,"pic.src='/shortcut/713/'+icon+'.webp'","pic.src=['news','stats','playerstats','media','forum','ticket','fire','globe'].includes(icon)?'/shortcut/731/'+icon+'.webp':'/shortcut/713/'+icon+'.webp'");
 h=requireReplace(h,"E('summary','Fotokällor',credit);E('p','Redaktionella arkivbilder.","E('summary','Bildkällor',credit);E('p','Nyheter, Statistik, Spelarstatistik, Media, Forum, Biljett & shop, Skitbraket och Outsider: egna AI-genererade motivbilder. Arkivfotona och deras licenser finns nedan.',credit);E('p','Redaktionella arkivbilder.");
 h=requireReplace(h,"'Biljetter','Skitbraket','Outsider','Ikväll'].find","'Biljetter','Skitbraket','Outsider','Ikväll','Spelarstatistik'].find");
 h=requireReplace(h,'Statistik:stats,Media:fans','Statistik:stats,Spelarstatistik:playerStats727,Media:fans');
 h=requireReplace(h,'matchExtra79(d,g);if(g.matchId)',"if(g.matchId)matchExtra79(d,g);else if(g.sourceUrl)link(d,'Fler matchuppgifter ↗',g.sourceUrl);if(g.matchId)");
 // 7.33: internal forum views get their own browser-history entries.
 h=requireReplace(h,"window.addEventListener('popstate',()=>show(route22()))",`let forumHistory733=null;
window.addEventListener('popstate',()=>{
 const route=route22(),saved=history.state?.forum733;
 if(route==='Forum'&&page==='Forum'&&saved&&forumHistory733?.url===location.pathname+location.search+location.hash){forumHistory733.restore(saved);return}
 show(route)
})`);
 h=requireReplace(h,"function nav22(t){","function nav22(t){if(page==='Forum')forumHistory733?.save();");
 h=requireReplace(h,"function show(p){document.body", "function show(p){forumHistory733=null;document.body");
 h=requireReplace(h,"['Hem','Nyheter','Laget','Statistik','Media','Forum','Bevakningar'].forEach(t=>{let b=btn($('nav'),t,()=>nav22(t),p===t);",`['Hem','Nyheter','Laget','Spelarstatistik','Statistik','Media','Forum','Bevakningar'].forEach(t=>{
 let b=btn($('nav'),t,()=>{nav22(t);const active=$('nav').querySelector('.active');active?.classList.add('navTap733');active?.addEventListener('animationend',()=>active.classList.remove('navTap733'),{once:true})},p===t);
 if(t==='Spelarstatistik'){b.classList.add('playerNav733');b.textContent='Spelar';E('wbr','',b);b.append('statistik');b.ariaLabel=t}
 if(t==='Bevakningar'){b.textContent='Bevak';E('wbr','',b);b.append('ningar');b.ariaLabel=t}
 if(p===t)b.setAttribute('aria-current','page');`);
 h=requireReplace(h,"function openTicketForum711(){","function openTicketForum711(){if(page==='Forum')forumHistory733?.save();");
 h=requireReplace(h,"deep?(history.state?.fromForum?history.back():nav22('Forum')):home25()", "deep?(history.state?.fromForum?history.back():nav22('Forum')):history.state?.forum733?.fromForum?history.back():home25()");
 h=requireReplace(h,"if(!deep&&scope.includes('|')&&!roots.has(scope))scope=''", "if(!deep&&scope.includes('|')&&!roots.has(scope)&&!loading)scope=''");
 h=requireReplace(h,"if(!deep&&scope.includes('|')&&!roots.get(scope)?.isGroup)", "if(!deep&&scope.includes('|')&&roots.has(scope)&&!roots.get(scope)?.isGroup)");
 h=requireReplace(h,"if(!all.length){index();draw()}","if(!all.length&&!restoreScroll733){index();draw()}");
 h=requireReplace(h,"  index();draw()\n  if(failed.size)notice.textContent=", "  index();draw();restorePosition733()\n  if(failed.size)notice.textContent=");
 h=requireReplace(h," function go(next,overview=false){\n  if(!deep&&ticketForumRoute711()&&next!=='Biljetter')history.replaceState(null,'','/#forum');",` let restoreScroll733=null;
 function view733(){return {board,section:section25,scope,mode,threads,limit,sort:sort.value,search:search.value,scroll:window.scrollY,fromForum:!!history.state?.forum733?.fromForum}}
 function save733(){if(!top.isConnected)return;history.replaceState({...history.state,forum733:view733()},'')}
 function restorePosition733(){if(restoreScroll733===null)return;const y=restoreScroll733;restoreScroll733=null;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(top.isConnected)window.scrollTo(0,y)}))}
 function restore733(v,waiting=false){
  if(!v||typeof v.scope!=='string')return;
  board=!!v.board;section25=topics25.includes(v.section)||v.section==='Grupper'?v.section:'';scope=v.scope;mode=v.mode||'Senaste';threads=v.threads!==false;limit=Math.max(30,Math.min(500,Number(v.limit)||30));sort.value=v.sort||'standard';search.value=String(v.search||'');expand(false);prefs.open=false;restoreScroll733=Math.max(0,Number(v.scroll)||0);
  if(!waiting){index();draw();restorePosition733()}
 }
 function go(next,overview=false){
  const before=view733(),oldUrl=location.pathname+location.search+location.hash;
  save733();
  const nextUrl=!deep&&ticketForumRoute711()&&next!=='Biljetter'?'/#forum':oldUrl;`);
 h=requireReplace(h,"expand(false);prefs.open=false;scope=next;mode=styles[scope]?.mode||'Senaste';sort.value='standard';search.value='';index();reset();top.scrollIntoView({block:'start'})}",`expand(false);prefs.open=false;scope=next;mode=styles[scope]?.mode||'Senaste';sort.value='standard';search.value='';index();reset();top.scrollIntoView({block:'start'});
  const after={...view733(),scroll:0,fromForum:true};
  if(before.scope!==after.scope||before.board!==after.board||before.section!==after.section||oldUrl!==nextUrl){history.pushState({forum733:after},'',nextUrl);forumHistory733.url=nextUrl}
  else save733()
 }`);
 h=requireReplace(h," refresh();refreshView=()=>{if(!document.querySelector('.write18')",` const initial733=history.state?.forum733;
 if(initial733){restore733(initial733,true)}else save733();
 forumHistory733={url:location.pathname+location.search+location.hash,save:save733,restore:restore733};
 refresh();refreshView=()=>{if(!document.querySelector('.write18')`);
 // Shortcut taps retain their existing press-and-release animation; bottom tabs now animate too.
 h=requireReplace(h,"input.maxLength=180;input.required=true;input.placeholder='Vad undrar du om laget?';input.ariaLabel='Din fråga om '+team","input.maxLength=300;input.required=true;input.placeholder='Fråga om laget eller hockey…';input.ariaLabel='Din hockeyfråga'");
 h=requireReplace(h,"input.placeholder='Vad undrar du om laget?'","input.placeholder='Fråga om laget eller hockey…'");
 h=requireReplace(h,"history=[...history,{q,answer:d.answer.slice(0,800)}].slice(-3)","history=[...history,{q,answer:d.answer.slice(0,650)}].slice(-4)");
 h=requireReplace(h,"clear(turn);text(turn,d.error||d.answer)","clear(turn);let reply=text(turn,d.error||d.answer);reply.style.whiteSpace='pre-wrap'");
 h=requireReplace(h,'</style><header>',style729+style733+'</style><header>');
 return enhance747(enhance740(enhance739(enhance738(enhance737(h),telegramEnabled),dataApproved)),dataApproved);
}
const paused=new Set(['/api/odds','/api/ai-search','/api/digest','/api/news','/api/search','/api/club-archive','/api/instagram','/api/facebook','/api/telegram','/api/supporters']);
const sport=new Set(['/api/table','/api/games','/api/player-stats','/api/squad','/api/lines','/api/after-match']);
const csp="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com https://img.youtube.com; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.instagram.com "+readDomains.map(d=>'https://'+d+' https://*.'+d).join(' ')+"; media-src https:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
async function timed739(label,fn){const start=performance.now();const r=await fn();const headers=new Headers(r.headers);headers.set('Server-Timing',label+';dur='+Math.round(performance.now()-start));return new Response(r.body,{status:r.status,headers})}
export default {async scheduled(controller,env,ctx){ctx.waitUntil(refreshDigest(env));ctx.waitUntil(refreshSport(env));ctx.waitUntil(collectTargetDaily736(env))},async fetch(req,env={},ctx){
 const u=new URL(req.url),p=u.pathname,dataApproved=sweBeta(env),oddsEnabled=env.BETA_ODDS_DISPLAY==='true',telegramEnabled=env.PLAY_TELEGRAM_ENABLED==='true';
 if(p.startsWith('/api/push739/'))return pushRoute739(req,env,clubs);
 if(p==='/notice14.js'&&req.method==='GET')return new Response(serviceWorker739,{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache','Service-Worker-Allowed':'/'}});
 if(p==='/api/match-lineup')return dataApproved?timed739('lineup',()=>matchLineups748(req,clubs)):json({error:'Matchkälla ej tillgänglig.'},403);
 if(p==='/api/match-live')return req.method==='GET'&&dataApproved?timed739('live',()=>live738(req,clubs)):json({error:'Livekälla ej tillgänglig.'},dataApproved?405:403);
 if(p==='/api/after-match'&&dataApproved){const live=await after738(req,env,clubs);if(live.status!==404||req.method!=='GET')return live;return original.fetch(req,env,ctx)}
 if(p==='/api/odds'&&req.method==='GET'&&oddsEnabled)return playOdds(env);
 if(p==='/api/telegram'&&req.method==='GET'&&telegramEnabled)return telegramFeed(req,env);
 if(p==='/api/podcasts'&&req.method==='GET')return podcastFeed737(req,env,ctx);
 if(p==='/api/magazine'&&req.method==='GET')return magazine(req,env);
 if(p==='/api/health')return json({version:VERSION,edition:'play',accountMode:accountMode712(env),forumConfigured:!!env.FORUM,fullText:LICENSED_ARTICLES.some(a=>a.permission==='fulltext'&&a.grant),odds:oddsEnabled,oddsMode:oddsEnabled?'information-only':'disabled',telegram:telegramEnabled,swehockeyBeta:env.BETA_SWEHOCKEY==='true',sportData:dataApproved||Boolean(env.SPORTSTATS_KEY&&env.PLAY_SPORTSTATS_ENABLED==='true'),podcasts:true,youtube:true,linkSources:[...allowed(env)],automaticNews:!!env.PLAY_NEWS,backgroundPush:!!env.PLAY_PUSH739,clubLogos:env.BETA_CLUB_LOGOS==='true'});
 if(p==='/api/ask'&&req.method==='POST')return askPlay(req,env);
 if(p==='/api/player-leaders'&&req.method==='GET'){let d=await playerData(env);return d?json(d):json({error:'Spelarstatistik kunde inte hämtas.'},503)}
 if(['/api/games','/api/table'].includes(p)&&req.method==='GET'){return timed739('schedule',async()=>{let d=await gameData(req,env,p.split('/').pop());return d?json(d):json({error:'Matchdata väntar på en ansluten datakälla.'},503)})}
 if(p==='/api/social'&&(req.method!=='GET'||!Object.values(clubs).some(x=>x[0].toLowerCase()===u.searchParams.get('feed'))&&u.searchParams.get('feed')!=='shl'))return json({error:'Okänd videokälla.'},400);
 if(paused.has(p)||(sport.has(p)&&!dataApproved))return json({error:'Funktionen väntar på rättighetskontroll i denna butiksversion.'},403);
 if(p===SLAP_SPRITE_PATH746&&(req.method==='GET'||req.method==='HEAD'))return slapSprite746(req.method==='HEAD');
 if(p===SLAP_SPRITE_PATH745&&(req.method==='GET'||req.method==='HEAD'))return slapSprite745(req.method==='HEAD');
 if(p===ICE_SPRITE_PATH743&&(req.method==='GET'||req.method==='HEAD'))return iceSprite743(req.method==='HEAD');
 if(p==='/icon.svg'||p==='/icon.png')return icon();
 if(/^\/team\/[a-z0-9_]+\.svg$/i.test(p)){const id=p.slice(6,-4);if(env.BETA_CLUB_LOGOS==='true'&&Object.values(clubs).some(c=>c[2]===id))return new Response(null,{status:302,headers:{Location:'https://sportality.cdn.s8y.se/team-logos/'+id+'.svg','Cache-Control':'no-store'}});return badge(id)}
 if(/^\/play-art\//.test(p))return icon();
 const newArt=p.match(/^\/shortcut\/731\/([a-z]+)\.webp$/);if(newArt&&artKeys731.includes(newArt[1]))return shortcutCard731(newArt[1]);
 const shortcut=p.match(/^\/shortcut\/713\/([a-z]+)\.webp$/);if(shortcut&&shortcutPhotoKeys.has(shortcut[1]))return shortcutCard713(shortcut[1]);
 if(p==='/hero.webp'||p==='/ice19/30.webp')return original.fetch(req,env,ctx);
 if(/^\/(?:ice19\/|shortcut\/|hero\.webp)/.test(p))return json({error:'Grafiken väntar på rättighetskontroll.'},404);
 if(p==='/manifest.webmanifest')return json({name:'Hockeysurr',short_name:'Hockeysurr',start_url:'/',display:'standalone',background_color:'#f0f3f7',theme_color:'#132943',icons:[{src:'/icon.svg?v=730',sizes:'any',type:'image/svg+xml'}]});
 if(p==='/.well-known/assetlinks.json'){const links=androidLinks752(env);return json(links,links.length?200:404)}
 const r=await original.fetch(req,env,ctx);if(req.method!=='GET'||!r.ok||!r.headers.get('Content-Type')?.includes('text/html'))return r;
 const headers=new Headers(r.headers);headers.delete('Content-Length');headers.delete('ETag');headers.set('Cache-Control','no-store');headers.set('Content-Security-Policy',env.BETA_CLUB_LOGOS==='true'?csp.replace('img-src \'self\' data:',"img-src 'self' data: https://sportality.cdn.s8y.se"):csp);
 const html=await r.text();try{return new Response(p==='/'?enhancePlay(html,dataApproved,oddsEnabled,telegramEnabled):html.replaceAll('SHL Insider','Hockeysurr'),{status:r.status,headers})}catch(e){return new Response('Butiksversionens innehåll behöver kontrolleras. '+esc(e.message),{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
}};
