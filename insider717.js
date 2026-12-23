// 7.17: preparatory launch safeguards, without changing the home's layout or data feeds.
export const RULES_VERSION717='2026-12-22b';
const css717=String.raw`
.legal717{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 14px;padding:12px 0;color:var(--muted);font-size:12px;text-align:center}
.legal717 a,.rules717{color:inherit;text-decoration:underline;text-underline-offset:2px;font-weight:650}
.rink18 .rules717{display:inline-block;margin:7px 0 0;color:inherit;font-size:12px}
`;
const client717=String.raw`
function rulesPayload717(p){
 if(!p||!['post','register25'].includes(p.action))return p
 let accepted=false;
 try{accepted=localStorage.getItem('insiderRules717')==='2026-12-22b'}catch{}
 if(!accepted){
  if(!confirm('FORUMREGLER · 22 december 2026\n\nHåll god ton. Inga hot, hat, trakasserier, olagligt innehåll, bedrägerier, kontaktuppgifter eller otillåtna länkar. Du får köpa och sälja egna matchbiljetter i biljettforumet. Följ biljettutgivarens villkor och använd en säker överlåtelse; dela aldrig biljettkoder. Skriv inte lösenord eller betaluppgifter. Inlägg kan anmälas, tas bort och deltagare stängas av.\n\nGodkänner du reglerna och vill fortsätta?'))return null;
  try{localStorage.setItem('insiderRules717','2026-12-22b')}catch{}
 }
 return {...p,rulesVersion:'2026-12-22b'}
}
function legalLink717(p,label,path){const a=E('a',label,p);a.href=path;a.target='_blank';a.rel='noopener noreferrer';return a}
function legalLinks717(p){const box=E('div','',p);box.className='legal717';box.setAttribute('aria-label','Information och villkor');legalLink717(box,'Forumregler','/forumregler');legalLink717(box,'Integritetsinformation','/integritet');legalLink717(box,'Radera konto','/radera-konto')}
`;
const bet717=String.raw`function betInfo(g,x,label,val){
 let dialog=E('dialog','',document.body);dialog.className='betInfo';dialog.onclose=()=>dialog.remove()
 let close=btn(dialog,'Stäng ×',()=>dialog.close());close.style.float='right'
 if(g.commence_time)E('small',date(g.commence_time),dialog)
 E('h2',g.home_team+' – '+g.away_team,dialog)
 let ticket=E('div','',dialog);ticket.className='ticketPrice'
 E('strong',label+' · '+(label==='X'?'Oavgjort':label==='1'?g.home_team:g.away_team),ticket)
 E('b',val.toFixed(2).replace('.',','),ticket)
 E('p','Odds från '+x.name+(x.time?' · '+date(x.time):'')+'.',dialog)
 text(dialog,'Visas enbart som information. Odds kan vara fördröjda och kan ändras. Ingen spel- eller betaltjänst finns i SHL Insider.')
 E('small','18+ · Spela ansvarsfullt',dialog);dialog.showModal()
}
`;
export function enhance717(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.17: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css717+'</style>');
 replace('Version 7.16','Version 7.17');
 const a=html.indexOf('const shlBetURL='),b=html.indexOf('function teamHero62(',a);
 if(a<0||b<0)throw Error('Oddsmarkör saknas');
 html=html.slice(0,a)+bet717+html.slice(b);
 replace("price.name+' · 18+'+(price.rank<2?' ↗':'')","price.name+' · 18+'");
 replace("link(board,'SHL hos Unibet · 18+ ↗',unibet12).className='betLink';","");
 replace("link(board,'SHL hos Svenska Spel ↗',shlBetURL).className='betLink'","");
 replace("link(board,'SHL hos Unibet ↗',unibet12).className='betLink';E('small','18+ · Kontrollera priset på spelbolagets sida. Inga val förs över.',board)","E('small','18+ · Odds visas som information och kan vara fördröjda.',board)");
 replace('Ange match, datum, antal, sektion och pris. Dela aldrig QR-kod, biljettnummer eller kontaktuppgifter offentligt. Använd arrangörens officiella överlåtelse eller vidareförsäljning. Insider verifierar inte biljetterna och hanterar inga betalningar.','Du får köpa och sälja egna matchbiljetter här. Ange match, datum, antal, sektion och pris. Svara på annonsen för att komma överens. Följ biljettutgivarens villkor och välj en säker överlåtelse. Dela aldrig QR-kod, biljettnummer eller kontaktuppgifter offentligt. Insider verifierar inte biljetter och hanterar inga betalningar.');
 replace('Beskriv biljetten. Överlåtelse och betalning görs via arrangörens officiella tjänst, om den finns.','Beskriv din biljett och ange pris. Köpare kan svara på annonsen. Använd en säker överlåtelse enligt biljettutgivarens villkor.');
 replace('Tillgång, priser och regler bestäms av arrangören. Köp och försäljning sker hos leverantören, inte i Insider.','Du kan också lägga ut egna biljetter till försäljning i forumet. Betalning sker utanför Insider; följ biljettutgivarens villkor.');
 replace('function forum9(){',client717+'function forum9(){');
 replace("const intro=E('p','',top)","const intro=E('p','',top);legalLink717(top,'Forumregler','/forumregler').className='rules717'");
 replace("async function send(t,p,done,err=notice){\n  if(sending)return","async function send(t,p,done,err=notice){\n  if(sending)return;const permitted=rulesPayload717(p);if(!permitted){err.textContent='Godkänn forumreglerna innan du publicerar.';return}p=permitted");
 replace("const r=await fetch(endpoint(neutral),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,nick:name.value})})","const payload=rulesPayload717({action,nick:name.value});if(!payload){feedback.textContent='Godkänn forumreglerna innan du skapar profil.';return}const r=await fetch(endpoint(neutral),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})");
 replace("async function load(data){\n  if(busy)return","async function load(data){\n  if(busy)return;if(data?.action==='post'){data=rulesPayload717(data);if(!data){status.textContent='Godkänn forumreglerna innan du publicerar.';return}}");
 replace("body:JSON.stringify({action:'post',nick:nick.value,body:msg.value})","body:JSON.stringify(payload717)");
 replace("send.disabled=true;try{await api('after-match?match='+selected","const payload717=rulesPayload717({action:'post',nick:nick.value,body:msg.value});if(!payload717){feedback.textContent='Godkänn forumreglerna innan du publicerar.';return}send.disabled=true;try{await api('after-match?match='+selected");
 replace("Konto:accountPage712}[p])()}","Konto:accountPage712}[p])();if(p==='Hem'||p==='Konto')legalLinks717(main)}");
 return html
}
const escape717=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rules717=[
 ['Respektera andra','Diskutera hockey och håll god ton. Kritik mot prestationer är tillåten, men inte hot, hat, mobbning, trakasserier, diskriminering eller sexuellt kränkande innehåll.'],
 ['Skriv ansvarsfullt','Publicera inte någon annans personuppgifter, privata meddelanden, olagligt innehåll, skyddade artiklar, falska påståenden, spam, reklam eller länkar till spel om pengar. Använd aldrig forumet för lösenord, känsliga uppgifter eller betalningsuppgifter.'],
 ['Biljettforum','Privatpersoner får köpa och sälja sina egna oanvända matchbiljetter i biljettforumet. Ange match, datum, antal, sektion och pris. Intresserade kan svara på annonsen för att komma överens med säljaren. Följ biljettutgivarens villkor och använd den officiella överlåtelsen när den finns, eller en annan säker och tillåten överlåtelse. Dela inte QR-koder, biljettnummer, privata kontaktuppgifter eller betalningsuppgifter offentligt. SHL Insider hanterar inga betalningar och verifierar inte biljetter.'],
 ['Anmäl och blockera','Använd Anmäl vid ett inlägg eller en användare och Blockera för att slippa se dennes innehåll. Moderering kan innebära att innehåll tas bort eller deltagare stängs av. Vid akut hot, kontakta 112.'],
 ['Offentliga kommentarer','Inlägg, trådar, grupper, annonser och matchkommentarer kan ses av andra. Ta bort dina egna inlägg via forumet. Regelgodkännandet gäller denna version; nya regler kan kräva nytt godkännande.']
];
const privacy717=[
 ['Integritetsinformation för testperioden','SHL Insider är en fristående, inofficiell hockeytjänst under utveckling. Informationen gäller den nuvarande webbappen och Android-testversionen. E-postkonton är fortfarande begränsade till pilotläget. En slutlig policy och bekräftade leverantörs- och lagringsuppgifter behövs före en publik öppning.'],
 ['Inställningar på din enhet','Valt lag, tema, bevakningar, lokala sök- och appinställningar samt regelgodkännande sparas i webbläsaren. Du kan rensa lokala uppgifter i webbläsaren, men då kan åtkomst till en gästprofil och dess egna inlägg gå förlorad.'],
 ['Forum och säkerhet','Gästforumet använder en säker teknisk identitetskaka och sparar smeknamn, inlägg, grupptillhörighet, röster, anmälningar och blockeringar hos tjänsten. Kortlivade pseudonyma identifierare för anropsbegränsning används för att motverka missbruk. Äldre avslutade anmälningar rensas vid fortsatt användning; avstängningsärenden kan behöva behållas längre. Inlägg kan vara offentliga. Om du startar en rankad omgång i Straffjakten sparas ditt bästa resultat, tidpunkt, valt lag och forumsnamn på den offentliga topplistan. Spelhändelser verifieras på servern. Omgångens identifierare, slumpfrö, lag, starttid och senast godkända speltick sparas tillfälligt; den inskickade listan av spelhändelser lagras inte i rekordregistret. Träningsrekord sparas bara på enheten.'],
 ['Konto med e-post','E-postkonton använder Firebase Authentication: e-post, lösenord, verifieringsmejl, inloggning och lösenordsåterställning. Insider behandlar kontots e-postadress och verifierade konto-ID samt använder säkra sessionskakor. Lösenord lagras inte i Insiders forumdatabas. Medlemskapet är i ett slutet testläge och är inte öppet för allmänheten. Kontot används för inloggning, profil och funktioner som behöver samma identitet på flera enheter.'],
 ['AI och externa källor','Frågor och begränsad konversationshistorik behandlas på servern för att ge hockeyrelaterade svar. Lägg inte in känsliga personuppgifter. När externa artikelsidor, videor, poddar eller logotyper laddas kan externa leverantörer ta emot tekniska anslutningsuppgifter enligt sina egna villkor.'],
 ['Lagring och rensning','Gästkakan och gästprofilen kan gälla i upp till 180 dagar; ett registrerat forumsnamn kan gälla i upp till tio år innan det löper ut om det inte raderas eller förnyas. Inloggningskakan gäller i 55 minuter och förnyelsekakan i upp till 30 dagar. Spelomgångar upphör efter 30 minuter. Vissa äldre anmälningar och nyhetsröster rensas efter 90 dagar vid fortsatt användning; avstängningsärenden och öppet publicerade inlägg kan behållas längre. Automatisk rensning sker inte nödvändigtvis direkt när en tidsgräns passerar. Leverantörernas loggar och säkerhetskopior har separata villkor som behöver verifieras inför publik lansering.'],
 ['Leverantörer och överföringar','Cloudflare används för webbserver, appdata och AI-funktioner. Firebase Authentication används för e-postkonton. Om den separata AI-söktjänsten är aktiverad används även OpenAI. Vissa leverantörer kan behandla uppgifter utanför Sverige och EU/EES; de faktiska överföringsvillkoren, lagringsplatserna och biträdesavtalen ska kontrolleras innan allmän registrering aktiveras.'],
 ['Dina rättigheter','Du kan kontakta den personuppgiftsansvarige för att fråga om behandling, begära tillgång till eller rättelse av uppgifter, radering, begränsning, dataportabilitet eller invända när reglerna ger rätt till det. Du kan också lämna klagomål till Integritetsskyddsmyndigheten (IMY).'],
 ['Radering','Du kan radera egna foruminlägg i forumet. Se sidan Radera konto för den förberedda kontofunktionen. Att avsluta en gästprofil tar bort ditt spelrekord från topplistan men innebär inte automatiskt att tidigare inlägg tas bort.']
];
const deletion717=[
 ['Om du har ett verifierat konto','Öppna Mitt konto i webbläsaren, logga in och välj Radera mitt konto. Bekräfta med lösenordet. Åtgärden tar bort kontot, dess spelrekord och egna forumdata, inklusive trådar du startat och svaren i dem. Åtgärden går inte att ångra.'],
 ['Om du använder gästprofil','Radera först egna inlägg och annonser via forumet. Om du avslutar gästprofilen tas ditt spelrekord bort från topplistan. Om du avslutar gästprofilen eller rensar kakorna kan du förlora möjligheten att komma åt dina tidigare inlägg.'],
 ['Status','E-postkonton är i en begränsad testperiod. Om du har ett verifierat testkonto kan du radera det från Mitt konto. Om du inte kan logga in, använd kontaktuppgiften nedan när den finns publicerad. Ange vilket konto eller vilken gästprofil det gäller och vilka uppgifter du vill radera. Din identitet kan behöva verifieras innan uppgifterna tas bort.']
];
export function launchPage717(path,env={}){
 const pages={'/forumregler':['Forumregler',rules717,''], '/integritet':['Integritetsinformation',privacy717,'<p><a href="/radera-konto">Information om radering</a></p>'], '/radera-konto':['Radera konto',deletion717,'<p><a href="/#konto">Öppna Mitt konto</a></p><p><a href="/#forum">Öppna forumet</a></p>']};
 if(!Object.hasOwn(pages,path))return null;
 const [title,sections,extra]=pages[path];
 // A contact address is public only after a deliberate owner-approved publication toggle.
 const contact=typeof env.INSIDER_PRIVACY_CONTACT==='string'?env.INSIDER_PRIVACY_CONTACT.trim():'';
 const published=env.INSIDER_PUBLISH_CONTACT==='1'&&contact.length<=254&&/^[A-Za-z0-9._+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(contact);
 const controller=typeof env.INSIDER_PRIVACY_CONTROLLER==='string'?env.INSIDER_PRIVACY_CONTROLLER.trim():'';
 const ownerPublished=published&&path==='/integritet'&&controller.length>0&&controller.length<=100&&!/[<>\r\n]/.test(controller);
 const content=ownerPublished?[...sections.slice(0,1),['Personuppgiftsansvarig',controller+' ansvarar för personuppgiftsbehandlingen i SHL Insider.'],...sections.slice(1)]:sections;
 const contactSection=published&&path!=='/forumregler'?'<section><h2>Kontakt för integritet och kontoradering</h2><p>Kontakta <a href="mailto:'+escape717(contact)+'">'+escape717(contact)+'</a> om du behöver hjälp med ditt konto eller vill begära radering. Skicka inte lösenord, matchbiljettkoder eller betaluppgifter.</p></section>':'';
 const body=content.map(([h,p])=>'<section><h2>'+escape717(h)+'</h2><p>'+escape717(p)+'</p></section>').join('')+contactSection;
 return new Response('<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape717(title)+' · SHL Insider</title><style>:root{color-scheme:light dark}body{font:16px/1.6 system-ui,sans-serif;max-width:680px;margin:auto;padding:20px}a{color:inherit;text-underline-offset:3px}h1{line-height:1.15}h2{font-size:18px}section{border-bottom:1px solid #8885;padding:6px 0}nav{display:flex;flex-wrap:wrap;gap:12px;font-size:14px}small{opacity:.8}</style><main><a href="/">← SHL Insider</a><h1>'+escape717(title)+'</h1><small>Version 23 december 2026</small>'+body+extra+'</main><nav><a href="/forumregler">Forumregler</a><a href="/integritet">Integritetsinformation</a><a href="/radera-konto">Radera konto</a></nav></html>',{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"}});
}
