// Beta room UI: the stored write result is authoritative. A failed schedule poll or
// a response that started before a write must never replace a visible room.
export const chat746=String.raw`
function brak79(){
 E('h2','Skitbraket',main);const c=card(main);c.className+=' brak79';text(c,'Försnack från 10 minuter före matchstart, snack i periodpauserna och i upp till tio minuter efter slutsignalen.');
 const m=E('select','',c);m.id='brakMatch79';m.ariaLabel='Välj match';m.style.width='100%';
 const listNotice=E('small','',c);listNotice.role='status';const out=E('div','Hämtar matcher…',c);
 let ticket=0,selected='',timer,listBusy=false;const known746=new Map();
 const window746=(g,now)=>Date.parse(g.date)>=now-48*3600000&&Date.parse(g.date)<=now+600000;
 async function updateList(){
  if(listBusy||!c.isConnected)return;listBusy=true;
  try{
   const [season,day]=await Promise.allSettled([schedule(),api('match-live')]);if(!c.isConnected)return;
   if(season.status==='rejected'&&day.status==='rejected')throw Error('Kunde inte hämta matcher');
   const now=Date.now(),verifiedUpcoming746=new Set((day.value?.games||[]).filter(g=>g.hs==null&&g.as==null&&Date.parse(g.date)>now&&Date.parse(g.date)<=now+600000).map(g=>String(g.matchId)));
   for(const g of [...(season.value?.games||[]),...(day.value?.games||[])])if(g.matchId&&window746(g,now)&&(Date.parse(g.date)<=now||verifiedUpcoming746.has(String(g.matchId))))known746.set(String(g.matchId),g);
   for(const [id,g] of known746)if(!window746(g,now))known746.delete(id);
   const list=[...known746.values()].sort((a,b)=>{const x=Date.parse(a.date),y=Date.parse(b.date);return x>now&&y>now?x-y:x>now?-1:y>now?1:y-x});
   if(!list.length){if(selected){listNotice.textContent='Matchlistan uppdateras · det öppna rummet finns kvar.';return}m.hidden=true;out.textContent='Inget matchrum öppet ännu. Försnack öppnar tio minuter före matchstart.';return}
   listNotice.textContent='';m.hidden=false;clear(m);for(const g of list)E('option',date(g.date)+' · '+g.home.id+' – '+g.away.id,m).value=g.matchId;
   if(list.some(x=>String(x.matchId)===brakWanted79)){m.value=brakWanted79;brakWanted79=''}else if(list.some(x=>String(x.matchId)===selected))m.value=selected;else m.value=list.find(g=>[g.home.name,g.away.name].includes(s.team))?.matchId||list[0].matchId;
   if(selected!==m.value)choose();
  }catch{listNotice.textContent='Matchlistan kunde inte uppdateras. Försöker igen automatiskt.';if(!selected)out.textContent='Väntar på matcher…'}finally{listBusy=false}
 }
 function choose(){
  clearInterval(timer);selected=m.value;const room=selected,gen=++ticket;clear(out);
  const status=E('p','Kontrollerar matchstatus…',out);status.role='status';
  const form=E('div','',out),nick=E('input','',form);nick.placeholder='Smeknamn';nick.ariaLabel='Smeknamn';nick.maxLength=20;try{nick.value=sessionStorage.getItem('brakNick79')||''}catch{}
  const msg=E('textarea','',form);msg.maxLength=400;msg.placeholder='Vad tycker du om matchen?';msg.ariaLabel='Kommentar';const send=btn(form,'Skicka',()=>write(),true);form.hidden=true;
  const feedback=E('small','',out);feedback.role='status';const sync=E('small','',out);sync.role='status';
  E('h3','Matchsnack',out);const posts=E('div','Hämtar kommentarer…',out);
  let home='',closeAt=0,offset=0,busy=false,phase738=null,mutating=false,revision=0,loaded=false;
  const current=()=>c.isConnected&&gen===ticket&&selected===room;
  const endpoint='after-match?match='+encodeURIComponent(room);
  const tick=()=>{const left=Math.max(0,Math.ceil((closeAt-Date.now()-offset)/1000));if(closeAt){status.textContent=left?(phase738==='break'?'Periodpaus · chatten är öppen':(phase738==='prematch'?'Försnack · ':'Eftersnack · ')+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' kvar'):'Stängt för nya kommentarer';status.className='clock79';form.hidden=!left}};
  function apply(data){
   if(!current())return;if(!Array.isArray(data?.posts)||typeof data.team!=='string')throw Error('Kommentarerna kunde inte bekräftas.');
   home=data.team;offset=Number.isFinite(data.serverNow)?data.serverNow-Date.now():0;closeAt=data.closeAt||0;phase738=data.phase;
   if(closeAt)tick();else{status.textContent=phase738==='playing'?'Matchen pågår · chatten öppnar i periodpausen':phase738==='unknown'?'Matchstatus väntar på källan · kommentarerna finns kvar':'Chatten öppnar vid försnack, periodpaus eller slutsignal.';form.hidden=true}
   sync.textContent='';loaded=true;clear(posts);if(!data.posts.length)text(posts,'Inga kommentarer ännu.');
   for(const item of data.posts){const node=E('div','',posts);node.className='post79';E('b',item.nick+(item.member25?' · Medlem':''),node);text(node,item.body);E('small',date(item.ts),node);const actions=row(node);for(const [action,label] of item.mine?[['delete','Ta bort']]:[['flag','Rapportera'],['block','Blockera']])btn(actions,label,()=>moderate(item,action))}
  }
  function failed(e){if(!current())return;closeAt=0;phase738=null;status.textContent='Matchstatus kunde inte uppdateras.';form.hidden=true;sync.textContent=(loaded?'Senast hämtade kommentarer visas. ':'Kommentarerna kunde inte hämtas. ')+'Försöker igen automatiskt.';if(!loaded)posts.textContent='Väntar på kommentarer…'}
  async function refresh(){
   if(!current()||busy||mutating)return;busy=true;const rev=revision;
   try{const data=await api(endpoint);if(current()&&rev===revision&&!mutating)apply(data)}catch(e){if(current()&&rev===revision&&!mutating)failed(e)}finally{busy=false}
  }
  async function write(){
   if(!current()||mutating)return;if(!msg.value.trim()||!nick.value.trim()){feedback.textContent='Ange smeknamn och kommentar.';return}
   const payload717=rulesPayload717({action:'post',nick:nick.value,body:msg.value});if(!payload717){feedback.textContent='Godkänn forumreglerna innan du publicerar.';return}
   const sent=msg.value,roomNick=nick.value;mutating=true;revision++;send.disabled=true;feedback.textContent='Sparar kommentaren…';
   try{const data=await api(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload717)});if(!current())return;
    // The DO sends its just-committed list, not an optimistic local copy.
    apply(data);try{sessionStorage.setItem('brakNick79',roomNick)}catch{}if(msg.value===sent)msg.value='';feedback.textContent='Kommentar sparad.';
   }catch(e){if(current())feedback.textContent=e.message||'Kunde inte spara kommentaren. Texten finns kvar.'}finally{mutating=false;send.disabled=false}
  }
  async function moderate(item,action){if(!current()||mutating)return;if(action==='delete'&&!confirm('Ta bort din kommentar?'))return;mutating=true;revision++;
   try{await api('forum?team='+encodeURIComponent(home),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id:item.id,reason:'Skitbraket'})});if(current())apply(await apiRequest739(endpoint))}catch(e){if(current())feedback.textContent=e.message}finally{mutating=false}
  }
  refresh();let last=Date.now();timer=setInterval(()=>{if(!current()){clearInterval(timer);return}tick();if(Date.now()-last>=(closeAt&&Date.now()+offset>=closeAt?15000:5000)&&!document.hidden){last=Date.now();refresh()}},1000);
 }
 m.onchange=choose;updateList();const poll=setInterval(()=>{if(!c.isConnected){clearInterval(poll);clearInterval(timer)}else if(!document.hidden)updateList()},30000);
}
`;
