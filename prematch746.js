// Display and enforce the same ten-minute window without estimating actual live play.
export const PREMATCH_MS746=600000;
export function prematchSeconds746(start,now){
 const at=typeof start==='number'?start:Date.parse(start);
 const remaining=at-now;
 return Number.isFinite(remaining)&&remaining>0&&remaining<=600000?Math.ceil(remaining/1000):0;
}
export function prematchLease746(until,now){
 return typeof until==='number'&&Number.isFinite(until)&&until>now&&until-now<=600000?until:0;
}
export function nextScheduled746(games,team,now){
 return games.filter(g=>/^\d{7}$/.test(g.matchId||'')&&g.hs==null&&g.as==null&&[g.home?.name,g.away?.name].includes(team)&&Date.parse(g.date)>now).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))[0]||null;
}
