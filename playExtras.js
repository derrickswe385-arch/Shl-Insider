// Fixed first-party shared endpoint: reuse the existing provider account and its quota, never its secret.
export const ORIGINAL_ODDS='https://shl-insider.derrickswe385.workers.dev/api/odds?region=se';
export const ODDS_INTERVAL=2*60*60*1000;
const day=86400000;
const clean=(v,n=100)=>typeof v==='string'?v.replace(/[<>\u0000-\u001f]/g,'').slice(0,n):'';
const when=(v)=>Number.isFinite(Date.parse(v))?new Date(v).toISOString():null;
const teamPattern=/färjestad|farjestad|brynäs|brynas|frölunda|frolunda|luleå|lulea|skellefteå|skelleftea|rögle|rogle|växjö|vaxjo|lakers|örebro|orebro|timrå|timra|malmö|malmo|redhawks|linköping|linkoping|\bhv\s?71\b|djurgården|djurgarden|björklöven|bjorkloven/i;
export function normalizeOdds(data,now=Date.now()){
 const provider=['The Odds API','OddsPapi'].includes(data?.provider)?data.provider:'Befintlig oddskälla';
 const base={configured:data?.configured===true,provider,region:'se',updatedAt:when(data?.updatedAt),games:[],informationOnly:true};
 if(data?.error){const quotaReached=/skyddsgräns|kvot|quota|rate.?limit/i.test(String(data.error));return {...base,quotaReached,error:quotaReached?'Oddskällans skyddsgräns är nådd. Försök igen senare.':'Oddskällan är tillfälligt begränsad. Försök igen senare.'}}
 if(!base.configured)return base;
 for(const g of (Array.isArray(data.games)?data.games:[]).slice(0,100)){
  const ts=Date.parse(g.commence_time),home=clean(g.home_team),away=clean(g.away_team);
  if(!Number.isFinite(ts)||ts<now-4*3600000||ts>now+21*day||home===away||!teamPattern.test(home)||!teamPattern.test(away))continue;
  const bookmakers=[];
  for(const b of (Array.isArray(g.bookmakers)?g.bookmakers:[]).slice(0,30)){
   const key=clean(b.key,60),title=clean(b.title,60);if(!key&&!title)continue;
   const markets=[];
   for(const m of (Array.isArray(b.markets)?b.markets:[])){
    if(!['h2h','h2h_3_way'].includes(m.key)||!Array.isArray(m.outcomes)||![2,3].includes(m.outcomes.length))continue;
    const outcomes=m.outcomes.map(o=>({name:clean(o.name),price:Number(o.price)}));
    if(outcomes.some(o=>!o.name||!Number.isFinite(o.price)||o.price<=1||o.price>1000))continue;
    markets.push({key:m.key,last_update:when(m.last_update),outcomes});
   }
   if(markets.length)bookmakers.push({key,title,last_update:when(b.last_update),markets});
  }
  if(bookmakers.length)base.games.push({home_team:home,away_team:away,commence_time:new Date(ts).toISOString(),bookmakers});
 }
 return base;
}
export function originalOddsFetcher(env){return env.ORIGINAL_ODDS?.fetch?((url,options)=>env.ORIGINAL_ODDS.fetch(url,{method:'GET',headers:{Accept:'application/json'}})):fetch}
export async function sharedOddsSnapshot(storage,fetcher=fetch,now=Date.now()){
 const cached=await storage.get('betaOdds729');
 if(cached&&now-cached.checked<(cached.data?.error?15*60000:ODDS_INTERVAL))return cached.data;
 const empty={configured:false,games:[],provider:'Befintlig oddskälla',informationOnly:true,updatedAt:null,region:'se'};
 // Record each attempt (including errors); shared across all users, no manual bypass.
 await storage.put('betaOdds729',{checked:now,data:cached?.data||empty});
 let data;
 try{
  const r=await fetcher(ORIGINAL_ODDS,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(24000)});
  if(!r.ok){let v;try{v=await r.json()}catch{}data=r.status===429||v?.error&&/skyddsgräns|kvot|quota/i.test(String(v.error))?normalizeOdds({configured:true,provider:'The Odds API',error:'Oddsens skyddsgräns är nådd.'},now):{...empty,error:'Oddskällan svarar inte just nu.',sourceStatus:r.status}}
  else data=normalizeOdds(await r.json(),now);
 }catch{data={...empty,error:'Oddskällan svarar inte just nu.'}}
 if((data.error||!data.configured)&&cached?.data?.games?.length&&now-Date.parse(cached.data.updatedAt)<4*3600000){
  data={...cached.data,games:cached.data.games.filter(g=>Date.parse(g.commence_time)>now),stale:true};
 }
 await storage.put('betaOdds729',{checked:now,data});return data;
}
export function socialPermalink(value,domain){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.port||u.username||u.password||!(u.hostname===domain||u.hostname==='www.'+domain)||u.pathname==='/')return null;if(domain==='instagram.com'&&!/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(u.pathname))return null;u.hash='';if(domain==='instagram.com')u.search='';return u.href}catch{return null}
}
export function videoTelegram(xml,team,now=Date.now()){
 const result=[];
 for(const m of String(xml||'').matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)){
  const id=m[1].match(/<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/)?.[1],date=when(m[1].match(/<published>([^<]+)<\/published>/)?.[1]);
  if(!id||!date||Date.parse(date)>now||Date.parse(date)<now-14*day)continue;
  result.push({url:'https://www.youtube.com/watch?v='+id,source:'YouTube',text:'Officiellt videoklipp från '+team+'.',date,kind:'social'});
 }
 return result.slice(0,5);
}

// Short independent descriptions; never reproduce the source caption or infer unreported claims.
export function describeSocialPost(caption,team){
 const t=clean(caption,240).toLocaleLowerCase('sv-SE');
 if(/cam abbott/.test(t)&&/förläng/.test(t))return team+' meddelar att huvudtränaren Cam Abbott fått ett längre avtal.';
 if(/cam abbott/.test(t)&&/fortsätter|kontrakt/.test(t))return team+' meddelar nytt om huvudtränaren Cam Abbotts avtal.';
 if(/löfbergs/.test(t)&&/förläng|samarbete|partner/.test(t))return team+' berättar om fortsatt samarbete med Löfbergs.';
 if(/på plats.*tierp/.test(t))return 'Laget delar en uppdatering från Tierp.';
 if(/gammaldags|retro/.test(t)&&/fot|kamera|bild/.test(t))return 'Klubben delar hockeybilder med retrokänsla.';
 if(/match igen|matchdag|matchdags|match i dag|match idag/.test(t))return 'Klubben uppmärksammar matchdagen.';
 if(/förläng|nytt avtal|kontrakt/.test(t))return 'Klubben informerar om ett avtals- eller kontraktsbesked.';
 if(/värvning|nyförvärv|ny spelare|välkommen/.test(t))return 'Klubben delar en uppdatering som kan handla om laget eller ett nyförvärv.';
 if(/biljett|slutsålt|publik/.test(t))return 'Klubben informerar om publik eller biljetter.';
 if(/presskonferens|intervju/.test(t))return 'Klubben delar en intervju eller pressuppdatering.';
 if(/träning|träningspass/.test(t))return 'Klubben uppdaterar om träningen.';
 if(/god jul|julhälsning|gott nytt/.test(t))return 'Klubben skickar en jul- eller helghälsning.';
 if(/mål|seger|vinst|vann|förlust|resultat/.test(t))return 'Klubben uppmärksammar matchhändelser eller resultat.';
 return 'Klubben har publicerat ett inlägg. Öppna originalet för att läsa vad som skrivits.';
}
// Instagram provides captions, not an article title. Display a brief first meaningful
// line as a labeled excerpt without mirroring the full caption, hashtags or mentions.
export function socialHeadline(value){
 if(typeof value!=='string')return '';
 const lines=value.slice(0,240).split(/\r?\n/).map(x=>x.replace(/[<>\u0000-\u001f]/g,'').replace(/https?:\/\/\S+/gi,'').replace(/(?:^|\s)[#@][\p{L}\p{N}_.-]+/gu,' ').replace(/\s+/g,' ').trim());
 let line=lines.find(x=>/\p{L}{2,}/u.test(x)&&!/^Instagram$/i.test(x));if(!line)return '';
 const sentence=line.match(/^.{4,110}?[.!?](?=\s|$)/u)?.[0];if(sentence)line=sentence;
 const words=line.split(/\s+/);let excerpt=words.slice(0,16).join(' ');if([...excerpt].length>92){const cut=[...excerpt].slice(0,92).join('');excerpt=cut.replace(/\s+\S*$/,'')||cut}
 return excerpt!==line?excerpt.replace(/[,:;–-]$/,'')+'…':excerpt;
}
export function normalizeSocialPosts(posts,source,team,now=Date.now()){
 const domain=source==='Instagram'?'instagram.com':'facebook.com',seen=new Set(),out=[];
 for(const a of Array.isArray(posts)?posts:[]){
  const url=socialPermalink(a.url,domain),date=when(a.date),likes=Number(a.likes);
  if(!url||!date||Date.parse(date)>now+60000||Date.parse(date)<now-30*day||seen.has(url))continue;
  if(source==='Instagram'&&Number.isFinite(likes)&&likes<101)continue;
  const headline=socialHeadline(a.title||a.caption||a.message);
  seen.add(url);out.push({url,source,...(headline?{headline}:{}),text:describeSocialPost(a.title||a.caption||a.message,team),date,kind:'social',...(Number.isFinite(likes)&&likes>=0?{likes}:{}),by:team});
 }
 return out.slice(0,8);
}
