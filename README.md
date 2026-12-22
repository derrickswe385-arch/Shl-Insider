# SHL Insider 7.20 · GitHub
Denna kopia har inga inbyggda nycklar. Lägg ODDS_API_KEY och ODDSPAPI_API_KEY i Cloudflare Workers → Settings → Variables and Secrets som Secret för att använda odds. Det äldre namnet OODS_API_KEY fungerar också. ODDS_API_KEY prioriteras vid byte. Byt tidigare delade nycklar.

## Lanseringsförberedelse (23 december 2026)
- `Mitt konto` har en knapp för lösenordsbyte via verifieringsadress. Kontoradering kontrollerar även den e-postadress användaren såg när åtgärden begärdes, så ett byte av session i en annan flik inte av misstag kan radera fel konto. Inga verkliga konton har raderats eller återställts i utvecklingstestet.
- Moderering kan konfigureras med ett enda verifierat Firebase-UID (`MODERATOR_FIREBASE_UID`). Endast serververifierad identitet med exakt UID och same-origin POST får denna behörighet; tidigare separata moderatornyckel fungerar som förut. Behörighet är **inte aktiverad enligt ägarens val**. Det är ingen automatisk upphöjning av gästprofil, testadress, medlem eller forumsnamn. Följ driftplanen i `LANSERING_723.md`.
- Integritets- och raderingssidor beskriver nu den aktiva Firebase-piloten och spelets metadata. Kontakt kan konfigureras i `INSIDER_PRIVACY_CONTACT`, men visas endast om ägaren uttryckligen godkänner och `INSIDER_PUBLISH_CONTACT=1`. Ingen adress publicerad eller incheckad. Policyn är fortfarande preliminär. Registrering för allmänheten ska förbli avstängd.
- Android-projektet i `android/` är en Trusted Web Activity för samma webbapp, med targetSdk 36. Projektet är förberett men inte byggt i denna miljö (SDK/Gradle saknas), inte signerat eller inlämnat. Digital Asset Links returnerar 404 tills rätt Play-appsigneringscertifikats SHA-256 konfigurerats. Paketnamn/ikon är preliminära tills rättigheter bekräftats.

## Driftuppdatering av 7.20
- Mitt konto → Min forumprofil öppnar en egen dialog där ett verifierat konto kan läsa, skapa och ändra sitt forumsnamn utan att navigera bort till forumet. Samma befintliga profilregister används, med kontoverifiering och forumregler. 97 lokala tester godkända.
- Medlemskapet visar laddning, tydliga tillfälliga fel och en knapp för nytt försök. E-postadressen följer med mellan registrering, inloggning och återställning. Om kontot skapades men verifieringsmejlet misslyckades går det att skicka om i stället för att skapa ett nytt konto.
- Matchbandets anrop görs först när Hem är synligt, med samma intervall nära matchstart och i övrigt. Fotogenvägar laddas behovsstyrt; arena-, biljett- och väderdetaljer på Hem hämtas först när de fälls ut. Daglig API-gräns och datakällor är oförändrade.
- För privat medlemskapstest är FIREBASE_PILOT_EMAIL nu konfigurerad som hemlighet i Cloudflare; endast ägarens valda testadress är tillåten via appen. Hälsokontrollen visade accountMode=pilot och registreringsformuläret har verifierats. Verklig e-postleverans, lösenordsåterställning och tvåenhetstest/radering måste fortfarande genomföras med ett avsett testkonto. Publicera inte registreringen för alla ännu.
- Modereringsflödet, behörighet och rätt klubb samt kostnadsskyddet testas automatiskt. 96 lokala tester godkända på Node 24, inklusive simulerade Firebase-svar. Aktiv produktionsmoderering kräver fortfarande MODERATOR_SECRET och ett ansvarigt arbetssätt.

## Nytt i 7.20
- Straffjakten: tre missar avslutar omgången, fler backar vid 1/3/6/10 mål och snabbare målvakt. Medspelarna söker fria passningslägen. Vid fem mål kastar en motståndarspelare hjälmen i en kort animation.
- Rankade omgångar knyts till befintlig gästprofil eller verifierat kontos forumsnamn. Målarrekord och assist sparas i den globala topp 10-listan, med verifiering av den deterministiska spelomgången på servern. Träningsläge utan profil sparar bara lokalt. Spelomgången har ett säkerhetstak på 12 minuters aktiv speltid.
- Spelrekord tas bort vid avslutad gästprofil eller kontoradering. Rankings kräver aktiv profil.
- Kontroll av spelhändelserna motverkar enkla falska scorevärden; automatiserad spelning kan inte uteslutas.

## Nytt i 7.19
- Firebase Authentication på gratisplan, privat pilotläge med en enda godkänd e-postadress. Inga nya betalplaner.

## Nytt i 7.18
- /moderator visar öppna ärenden från alla klubbar och grupper eller ett valt lag, med sökning och statusfilter. Beslut skickas till rätt klubb. Redaktionens Hockeytelegram finns kvar (välj klubb först). Moderatornyckeln förvaras fortsatt endast i sidans fält medan man använder den. Aktiv tillsyn behöver bemannas och MODERATOR_SECRET konfigureras av ägaren.
- API-skydd: faktiska leverantörsanrop reserverar anropsbudget i ett separat, befintligt Durable Object (via FORUM-bindningen). Konton, nyheter, poddar och matchdata är oförändrade. Webbläsaranrop från främmande ursprung avvisas för AI- och odds-API:er. Vid fel på det gemensamma skyddet stoppas betalande leverantörsanrop. Utan bindningen (lokal utveckling) används enbart ett begränsat minnesskydd.
- Standardgränser i UTC: Workers AI 300 modellförsök/dygn och 12 per klient/10 min; OpenAI 30/dygn och 4 per klient/10 min; The Odds API 500 HTTP-anrop/dygn och 20/min; OddsPapi 8/dygn. Detta är inte ett tak i kronor eller leverantörskrediter. Finjustera via Worker Variables INSIDER_WORKERS_AI_DAILY, INSIDER_OPENAI_DAILY, INSIDER_ODDS_DAILY, INSIDER_PAPI_DAILY; valfritt INSIDER_ODDS_MONTHLY för månadstak i anrop (UTC-kalendermånad). Värden måste vara positiva heltal. Begränsningsdata är kortlivade pseudonyma hashade klientidentifierare, inte sparade IP-adresser. Utgångna rader rensas vid nästa reservation.
- Primär odds-cache delas av Worker-instanser inom respektive Cloudflare-datacenter: 5 min normalt, 1 min nära start som tidigare, 30 s vid fel. Cacheträffar förbrukar ingen leverantörsbudget. Det globala skyddet begränsar försök även mellan datacenter. Om gränsen nås kan odds/AI visa tillfälligt fel tills gränsen återställs. Kontrollera faktisk plan och leverantörens debitering innan kommersiell drift.
- Utvecklingsunderlag: se RATTIGHETER_718.md för inventering, kontakter och oskickade mejlutkast. Inga rättigheter har beviljats av detta arbete.

## Nytt i 7.17 – Förberedelse inför butikslansering
- Förtydligade biljettregler (revision b): privatpersoner får annonsera, köpa och sälja egna matchbiljetter via forumet. Använd säker överlåtelse enligt biljettutgivarens villkor; appen hanterar inte betalningar. Nytt godkännande av forumreglerna krävs.
- Inga direkta spellänkar: odds öppnar ett neutralt informationskort och 1/X/2, värden och källor finns kvar. Ingen spel- eller betaltjänst. Neutral oddsvisning är ännu inte godkänd av Google Play.
- Forumregler, godkännande innan publicering eller skapande av forumprofil, och serverkontroll av regelversion. Anmälan och blockering finns kvar. Moderering kräver utsedd ansvarig och aktiv drift.
- Offentliga, preliminära sidor för forumregler, integritetsinformation och radering. Kontaktadress och slutlig policy behöver godkännas innan konton och butikslansering. Konton är fortsatt oaktiverade.
- Utkast till butikssida, integritetspolicy och rättighetsinventering i LANSERING_717.md. Ingen Android-paketering eller ny betalning.

## Nytt i 7.16
- Mindre oddsbrickor i matchbanderollen, med fortsatt separata 1/X/2-markeringar och värden. Matchkortens bredd är oförändrad; klubbmärken, tid och lagmöte framhävs. Oförändrad oddsdata och funktionalitet.

## Nytt i 7.15
- Några pixlar extra luft mellan matchbanderollen, AI-sökningen och snabbvalen. Bildkorten ligger något glesare i rutnätet.
- Diskret 190 ms tryckanimation på alla snabbval: en liten skalning och vridning, sedan öppnas funktionen. Reducerad rörelse ger direkt navigering utan animation. Inga ändringar av nyhetsgruppering eller datakällor.

## Nytt i 7.14
- Korrigerar produktionsfelet där Cloudflares paketering infogade en saknad `__name`-hjälpfunktion i den serialiserade nyhetsgrupperingen. Den fristående webbläsarkoden levereras nu som rå text. Gruppindelning finns kvar; vid fel visas artiklar med ett enklare dubblettfilter i stället för en tom lista.
- Nyhetsvyn bygger den nya listan innan den ersätter den gamla, och visar ett felmeddelande om en uppdatering inte kan genomföras. Inga nyhetskällor har tagits bort.
- Tydligt avskilda 1/X/2-markeringar och odds, bredare matchkort som fyller banderollen samt extra avstånd runt AI-sökfältet.

## Nytt i 7.13
- Matchbanderollen har kompakta matchkort och tätare oddsrad (samma matchfunktioner och bookmakeretiketter). Loggan är något mindre. Favoritlagets röda slinga gör ett varv på 1,65 sekunder och avslutas automatiskt; reducerad rörelse respekteras.
- Samtliga elva snabbval och Outsiders sidhuvud visar riktiga arkivfotografier från Wikimedia Commons, beskurna och konverterade till WebP. Källor, fotografer och licenser visas via **Fotokällor** på Hem, i den relevanta sidvyn och i THIRD-PARTY-NOTICES.txt. Bilderna illustrerar funktionen, inte dagens aktuella matcher eller laguppställningar. CC BY-SA-derivat behåller respektive originallicens.
- Nyheter grupperas konservativt efter normaliserad länk, liknande rubrik, händelsetyp, person, lag och tidsfönster. Övriga ursprungsartiklar om samma händelse kan öppnas under **Fler källor**. Separata händelser och tydliga uppföljningar ska fortsatt synas. Regeln är heuristisk, inte en garanti; olika formuleringar kan fortfarande ge enstaka dubbletter. Bevakningar undviker även en ny avisering vid byte av huvudkälla om gruppen redan är känd.

## Nytt i 7.12
- Alla elva snabbval är tillbaka som kompakta fotokort, med egen genererad hockeygrafik. AI-fältet är mindre. Matchcenter visar nästa match, därefter tre kommande matcher och tre resultat i expanderbara vyer. Arena, väder och resedetaljer finns under nästa match.
- Tabellen visar V och F inklusive förlängning och straffar, baserat på Swehockeys W/L, OTW/OTL och GWSW/GWSL. Om fördelningen är ofullständig visas inga påhittade värden.
- Outsider har ny bild och tydliga ligalänkar. Uttagningen från december är fortfarande ett daterat urval, inte en livepoängliga.
- Forum → Logga in / Skapa konto har färdig kontovy för e-post, lösenord, verifieringsmejl, återställning, utloggning och kontoradering. Konton får stabilt forum-ID mellan enheter; tidigare gästprofiler flyttas inte automatiskt.

### Aktivera riktiga konton (inte aktiverade från början)
1. Skapa ett eget projekt i [Firebase Console](https://console.firebase.google.com/). Under Authentication → Sign-in method välj Email/Password. Konfigurera e-postmallarna, lösenordspolicy (minst 8 tecken) och skydd mot e-postuppräkning. Välj en lämplig projektdataplats och kontrollera egna personuppgiftsvillkor innan lansering.
2. Spara projektets web API-nyckel som `FIREBASE_API_KEY` och projekt-ID som `FIREBASE_PROJECT_ID` i Cloudflare Worker → Settings → Variables and Secrets. Lägg dem inte i GitHub. Behåll FORUM-bindningen. Spara godkänd testadress som hemlig variabel `FIREBASE_PILOT_EMAIL`; utan den eller uttrycklig `FIREBASE_PUBLIC_ACCOUNTS=1` förblir medlemskapet stängt. Öppna inte publik registrering innan kontaktinformation, test och moderering är klara.
3. Kontrollera `/api/health`: `accountConfigured: true` betyder att konfigurationen finns, inte att e-postleveransen är testad. Testa skapa konto, verifiera e-post, logga in på två olika enheter, registrera forumsnamn, återställ lösenord, logga ut och radera ett **testkonto** innan riktiga användare bjuds in. Konton är kostnadsfria profiler, inte en betald prenumeration.
4. Den egna Workern lagrar inga lösenord; verifiering via Firebase REST, HttpOnly Secure-kakor och serverkontrollerad identitet. Kontofunktionerna är testade med simulerad Firebase, inte med en riktig projektanslutning. Publicera inte kontofunktionen för riktiga användare innan den här kontrollen samt integritetsinformation och modereringsrutiner är klara.

## Nytt i 7.11
- Bred ringlogga, synlig etikett Färgtema och större bottennavigation.
- Fyra fotografiska genvägar (egen AI-genererad grafik, lokala optimerade WebP-bilder). Övriga befintliga funktioner nås via navigationen och hockeyspel på Hem.
- Biljettforum med egen kategori och genväg från Biljett & shop. Privatannonser använder befintlig inläggsmodell, anmälan, blockering och moderering. Inga betalningar, biljettverifieringar eller privata kontaktuppgifter hanteras i Insider; använd en säker överlåtelse enligt biljettutgivarens villkor.

## Nytt i 7.10
- Samma elva snabbval med lokalt hostade Fluent Emoji 3D-ikoner (MIT; se THIRD-PARTY-NOTICES.txt).
- Ikväll är en separat sida via snabbvalet; det extra kortet på Hem är borttaget. Matchcenter och banderollen bevaras.
- Öppet skrivfält längst ner i klubbtrådar, diskussioner och grupper. Gästnamn, rubrik, kategori och medlemskap följer forumets befintliga regler och API.
- Samma ringlogga i introt och sidhuvudet. Laginformation, färgtema och Dela har en tydlig egen kontrollrad.

## Nytt i 7.9
- Mörkt/ljust/automatiskt färgtema sparas lokalt. Ny ordlogga med ring och tydligare kontraster.
- Kompakt funktionsöversikt på Hem, dagens samtliga SHL-matcher, matchform, inbördes möten och lagstatistik.
- Biljett & shop: officiella klubb-/leverantörslänkar. MyTickster vidareförsäljning och överlåtelse fungerar bara där arrangören aktiverat alternativet. Ingen betalning sker i Insider.
- Skitbraket är ett separat matchrum i hemmalagets befintliga forumobjekt. En serverkontrollerad tiominutersgräns utgår från Swehockeys bekräftade Final Score och Last update; den kan inte förlängas efter att rummet först verifierats. Tidsstämpeln kan skilja sig från själva slutsignalen; utan bekräftelse hålls rummet stängt. Inlägg kan rapporteras, blockeras och modereras i befintliga moderatorvyn. Forumobjektet FORUM måste vara aktivt.
- Outsider: daterat urval från förbundets decembertrupp och internationella käll-/statistiklänkar. Ingen komplett aktuell internationell spelarstatistik utlovas utan licensierad data.
- Originalfunktioner, odds och klubbval är oförändrade. Version 7.9 använder den nya modulen insider79.js i samma katalog som worker.js.

## Uppdatera
1. Extrahera paketet på datorn.
2. Välj Add file → Upload files och dra in projektfilerna direkt i projektets rot på main. Välj Commit changes.
3. I Cloudflare Workers & Pages → shl-insider → Deployments väntar du på Ready. Öppna Visit och tryck Ctrl+F5. Kontrollera version 7.20 och workersAI på /api/health.
4. Om Cloudflare inte ger ditt byggkonto rättighet till Workers AI, kontrollera byggloggen och behörigheterna. För att köra utan AI kan du ta bort hela ai-egenskapen ur wrangler.jsonc och föregående kommatecken.

## Nytt i 6.7
Forumet har 401 valbara spelartröjor från Swehockeys grundserie 2026/27, urval den 21 december. Tidigare inlägg behåller sin avatar. Matchcenter visar klubbmärken och färgmarkerade resultat. Anpassa har egna linjeikoner.

Telegrammet redovisar varje Meta-källa separat. För Facebook används numeriskt sid-id i FB_PAGE_FBK per klubb, med FRO, VAX och OHK för klubbar med diakritiska tecken. Inget lösenord eller token i GitHub. Behörighet till egna sidor ger inte automatiskt åtkomst till klubbarnas sidor.

## Nytt i 6.6
- Matchbandet syns bara på Hem. Matchcenter visar kommande matcher och tidigare resultat i utökbara listor. Vald flik får en puckmarkering.
- Svenska odds i region se. Svenska Spel visas först, därefter Unibet Sverige. Tryck på ett av deras odds för att öppna bolagets SHL-sida. Inga spel eller val skickas.
- Socialt har klubblänkar och lagfiltrerade videor. Telegrammet prioriterar anslutna Meta-flöden och visar övriga källor när Meta saknar inlägg.

## Nytt i 6.5
- Laget visar spelares statistik från Swehockey och SHL 2026/27. Neutral zon räknas fram från totala tekningar minus anfallszon och försvarszon. Tidigare säsong bygger på Swehockey. Målvakter visas separat enligt markeringen i laguppställningen.
- Statistik/Tabell visar tabellen först. Hockeybladet har sidvändning och svep.
- Valfria Meta-flöden visas bara med riktiga inlägg. För Instagram krävs IG_USER_ID och IG_TOKEN med åtkomst till Business Discovery. För Facebook behövs FB_TOKEN med godkänd sidåtkomst och FB_PAGE_FBK eller motsvarande klubbkod med sidans numeriska id. Spara åtkomstnycklar som Cloudflare-hemligheter. FB_VERSION och IG_VERSION kan sättas separat.

## Nytt i 6.4
- Hem har en chatt som skickar de senaste tre turerna till Workers AI. Historiken rensas vid sidbyte eller Ny chatt. Skicka inte personuppgifter.
- Socialt visar ett telegram med offentliga textinlägg från Bluesky och Mastodon från senaste tre veckorna. Nyheter söker även i Google Nyheter utan fritext samt i Radiosporten, Hockeyresultat, Hockeybladet.nu, VF och NWT när flödena svarar.
- Forumets frågor kan sorteras i sex ämnen. Äldre inlägg ligger i Allmänt. Odds visar tecken och pris på separata rader.

## Nytt i 6.3
- Gemensamt forum per lag med SQLite Durable Objects. Behåll FORUM och migreringen i wrangler.jsonc. Smeknamn är offentliga och overifierade. En säker kaka i 180 dagar styr röster och radering. Ett byte av webbläsare ger ny identitet. Tre anmälningar döljer ett inlägg. Varje rum behåller högst 50 frågor med högst 50 svar per fråga.
- Matchband med odds per lagpar och starttid, lagfärgat matchcenter samt pausbara YouTube-rubriker.
- Ett sökfält på Hem med längre svar. Workers AI har delad daglig kvot.

## Nytt i 6.2
- Laget visar femmorna på en rink. Tryck på ett tröjnummer för att öppna säsongsstatistiken. Anpassa visar inga anslutningsinställningar.
- Ett tryck på en prissiffra visar källan och en länk till Svenska Spels SHL-sida. Inga spel eller förval skickas. Länken överför inga API-nycklar.
- Tätare uppdatering av serverodds från The Odds API sker när någon match är inom tidsfönstret 15 minuter före till 3 timmar och 15 minuter efter utsatt start. Matchstatus är inte bekräftad. Varje kontroll kan dra API-krediter.
- Startsidan har AI-sök för valt lag. Frågor skickas till Cloudflare Workers AI med underlag från klubbarkivet och Swehockey. Kontrollera svaren mot källorna. Nyheter och bevakningar finns under Nyheter och Anpassa.
- Matchodds visar ett spelbolag åt gången med möjlighet att jämföra. 1 X 2 och tvåvägsodds visas separat. Serverodds hämtas ungefär var femte minut när startsidan är synlig. Priser kan vara fördröjda. Ändringspilar avser tidigare visat pris i samma flik.
- Öppna matchbandet med pilarna eller svep. Välj match för detaljer.
- Nyheter visar Hockeybladet. Sök och analys finns på Hem.
- Laget visar publicerade femmor, spelarkort och nio valbara topplistor. Spelare hämtas ur Swehockeys grundseriestatistik 2026/27. Historiken avser SHL 2025/26 där namnet matchar. Namndubbletter kan ge fel och historiken täcker inte hela karriären. Matchuppställningar kräver en publicerad matchrapport.
- Kontrollera /api/health efter publicering. workersAI gäller anslutningen till Cloudflare. aiConfigured gäller separat OpenAI-sökning. oddsConfigured visar om någon oddsnyckel finns. oddsBinding visar namnet för The Odds API och oddsPapiConfigured gäller OddsPapi. Bekräfta resultat i appen eftersom status bara visar om inställningar finns.
- Spara nycklar i den aktiva Workerns inställningar, inte under Builds. Välj Secret, ange namn och värde separat och publicera ändringen med Deploy. Nycklar behövs bara för respektive tjänst.

Alla 14 lag har egna färger. Märken hämtas från Sportality med appikonen som reserv. Åren räknas vid premiärdagen 5 oktober 1975. I Statistik markerar färger och linjer platserna 1–6, 7–10, 11–12 och 13–14. Placeringarna visas utan medaljer. Poängavstånd visar inte målskillnad eller matcher till godo. Läs mer på https://www.shl.se/article/83gato1-403dd/view och https://www.shl.se/article/w05at1q-403dd/view

Nästa match använder ordinarie hemmaarena. Kontrollera spelplats och starttid hos arrangören, särskilt vid specialmatcher. Biljettlänkar kommer från https://www.shl.se/biljetter. Fyra matchspecifika FBK-länkar kommer från https://www.farjestadbk.se/article/j25atoa-23h01/view. Övriga länkar går till hemmaklubbens försäljning. Frölundas prisexempel kommer från https://www.frolundahockey.com/biljetter. Ingen livekontroll av pris eller platstillgång. Kalkylatorn använder ditt angivna pris.

Prognos för arenans område från Open-Meteo (https://open-meteo.com/, CC BY 4.0, kontrollera villkor vid kommersiell drift), reserv MET Norway (https://api.met.no/doc/License, CC BY 4.0). Närmaste prognos visas med klockslag, upp till tre timmars avvikelse för MET. Trafikverkets karta öppnas separat för aktuellt väglag. Resvägen öppnas i Google Maps.

Hem → skriv en fråga om valt lag. Källor finns i svarsrutan. Om modellen saknar stöd visas i stället utdrag ur källorna.

Socialt → Instagram använder Meta Business Discovery. För automatisk hämtning behövs ett behörigt professionellt konto, Facebook Login med nödvändiga rättigheter och Cloudflare Secrets IG_TOKEN samt IG_USER_ID (numeriskt Instagram-konto-ID). IG_VERSION är valfri, standard v24.0. Kontonamn i TEAMS kan behöva justeras. Endast offentliga poster med synligt antal över 100 inom 30 dagar, högst fem av de senaste 40, visas. Utan behörighet visas en profillänk. Meta har inte liveverifierats.

Matchodds använder The Odds API och OddsPapi som tidigare. Nyckelstatus visas separat från priser. Inga odds konstrueras. The Odds API gav odds på sex SHL-matcher vid testet. Tillgången varierar. Samma region kan återanvända ett svar i fem minuter per Worker-instans. Cachning garanterar ingen kostnadsgräns.

## Verifiering
Kör npm test med Node 24+. 50 automatiska tester godkända lokalt. Mobiltest i Chromium med simulerade API-svar. MET Norway levererade ett verkligt prognossvar. Workers AI och The Odds API testades på den publicerade appen. Separat OpenAI-sökning och Instagram har inte verifierats.

## Bildkrediter

- Välkomstfoto: “Färjestad BK vs Brynäs IF.jpg” av Bene Riobó, 19 september 2015, Wikimedia Commons, CC BY-SA 4.0. WebP-konverterad; visas med toning och beskärning i gränssnittet. https://commons.wikimedia.org/wiki/File:F%C3%A4rjestad_BK_vs_Bryn%C3%A4s_IF.jpg
- Ikon: “Ericsson Globe Stockholm.jpg” av Alexandar Vujadinovic, 17 april 2018, Wikimedia Commons, CC BY-SA 4.0. Skalad till 512×512; verkligt flygfoto av Avicii Arena (Globen), inga tillskapade köer. https://commons.wikimedia.org/wiki/File:Ericsson_Globe_Stockholm.jpg
- Bildlicens: https://creativecommons.org/licenses/by-sa/4.0/ . De två fotofilerna och deras skalade versioner i Worker omfattas av CC BY-SA 4.0.
- Klubbmärken hämtas från SHL:s officiella Sportality-CDN för att identifiera respektive lag; märkena tillhör respektive rättighetshavare. Inofficiell app, inget samarbete med SHL. Kontrollera rättigheter innan offentlig kommersiell distribution.
- Lagintroduktionen är en egen design och animeras vid start; kan hoppas över och respekterar inställning för minskad rörelse.


## 6.8
Forumet har lagvisa trådar, populära svar och hockeyavatarer. Offentliga Instagramtips sparas i respektive lags forum i upp till 30 dagar. Röster gäller i appen. Bevakningar jämför nyhetsflöden på enheten medan appen är öppen och vid återkomst. Första hämtningen skapar en jämförelsegrund. Webbläsarnotiser kräver aktivt medgivande. Inga privata konton eller meddelanden hämtas.

## 6.9
Hockeytelegram visar direktlänkar. Publika tips är stängda. Plusknappen öppnar ett formulär med valfritt sökord. Tabellförklaringar står under tabellen.

### Moderering och redaktion
Skapa en slumpmässig hemlighet med minst 32 tecken i en lösenordshanterare och spara den som MODERATOR_SECRET i Cloudflare Workers under Settings → Variables and Secrets → Secret i produktion. Distribuera ändringen. Dela aldrig värdet i chatt, källkod eller skärmbilder. Besök /moderator över HTTPS på den egna domänen och välj lag. Utan nyckeln är administrationen låst.
- Hockeytelegram sparar privata utkast. Bara ett separat bekräftat publiceringsval visar länken och texten för övriga, utan administratörens användarnamn. Avpublicera vid behov.
- Anmälningar kan avfärdas eller leda till radering eller avstängning. Granska samtliga lag regelbundet. Anmälningar behålls i upp till 90 dagar med rensning vid åtkomst, pågående avstängningar längre. Radering av en tråd tar också bort svar.
- Blockering och avstängning gäller per lag och webbläsarkaka. Byte av enhet eller rensade kakor kan kringgå detta. Bedöm kontobaserat skydd, integritet och rutiner för moderering före butiksdistribution.

## 7.0
Veckans kommentarer visar upp till 40 aktuella svar och nyhetskommentarer per lag från måndag svensk tid. Veckoskiftet raderar inga trådar. Hockeybladet har gemensamma gillningar per artikel och lag under 90 dagar och en forumtråd per kommenterad artikel. Första kommentaren startar tråden och omfattas av samma regler som andra trådar.

Inkorgen på enheten sparar upp till 40 nya eller ändrade träffar. Öppning markerar raden som läst. Samma länk samlas på en rad. Aviseringar kräver att bevakningens notiser är på. Alla träffar kan visas direkt i Bevakningar. Rörelsen följer enhetens inställning för minskad rörelse.

## 7.1
Notisinställningar finns i inkorgen. Nya bevakningar öppnar sina träffar automatiskt. Resultatrader landar nerifrån och upp. Videokort krymper lätt nära skärmkanterna, utom när spelaren är öppen. Minskad rörelse stänger av effekterna. Forum och nyhetskommentarer har inget separat regelgodkännande. Moderering, anmälan och blockering finns kvar.

## 7.2
Läktaren visar inlägg och svar från alla lag i en gemensam lista, med 30 träffar åt gången. Välj en klubbtråd eller grupp i menyn. Grupper är offentliga. Medlemskap krävs för att skriva i gruppen och sparas per lag via samma webbläsarkaka som forumprofilen. Om gruppens skapare tar bort startinlägget tas hela gruppen med svar bort. Klubbtrådarna är permanenta.

Senaste sorterar på tid. Mest relevanta väger samman valt favoritlag, medlemskap, röster, svar och ålder. Sorteringsmenyn ersätter den aktuella ordningen tills en flik väljs igen. Det tidigare taket på 50 trådar och 50 svar tas bort för framtida inlägg. Redan raderad historik kan inte återställas.

## 7.3 · Läktaren och Matchcenter

Klubbar öppnar alla klubbtrådar med valt lag först. Matchcenter kan visa senast sparade spelschema för samma säsong i upp till ett dygn vid avbrott. Tidpunkten visas i appen.

### Matchbilder bakom AI-sökningen

Fotografens namn under varje bild länkar till originalet. Bilderna har skalats till WebP, beskärs efter skärmstorlek och visas med toning. Bearbetade CC BY-SA-bilder delas under samma [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

* Rolandhino1, Djurgården–Färjestad 2019, CC BY-SA 4.0. [01](https://commons.wikimedia.org/wiki/File:Djurg%C3%A5rden-F%C3%A4rjestad_20190129_01.jpg), [24](https://commons.wikimedia.org/wiki/File:Djurg%C3%A5rden-F%C3%A4rjestad_20190129_24.jpg), [30](https://commons.wikimedia.org/wiki/File:Djurg%C3%A5rden-F%C3%A4rjestad_20190129_30.jpg).
* Mats_faldt, [Craig Schira and Sebastian Stålberg](https://commons.wikimedia.org/wiki/File:Craig_Schira_and_Sebastian_St%C3%A5lberg.jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
* Bene Riobó, [Färjestad–Brynäs](https://commons.wikimedia.org/wiki/File:F%C3%A4rjestad_BK_vs_Bryn%C3%A4s_IF.jpg), CC BY-SA 4.0.

## 7.4 · Klubbilder och Läktaren

Nya öppna grupper ligger i Grupper i moderatorvyn. Äldre grupper ligger kvar under ursprungsklubben. Fästa rum, täthet och startsortering sparas på enheten.

Matchbilderna är skalade till WebP och beskärs i vyn. Varje bearbetad bild har samma licens som originalet.

* [Tekning · Björklöven–Rögle, Allsvenskan](https://commons.wikimedia.org/wiki/File:Bj%C3%B6rkl%C3%B6ven-R%C3%B6gle_08.jpg) · Giåm · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
* [Örebro–Rögle · Kvalserien 2014](https://commons.wikimedia.org/wiki/File:Shl_%C3%96rebro_%2880285833%29.jpeg) · Daniel · CC0
* [Malmö–Frölunda 2025](https://commons.wikimedia.org/wiki/File:Malm%C3%B6_Redhawks_-_Fr%C3%B6lunda_HC_28-12-2025_SHL.jpg) · DenSportgladeSkåningen · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
* [Växjö firar SM-guldet 2015](https://commons.wikimedia.org/wiki/File:Sm_guld_2015.jpg) · PutteA · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
* [Lakers Lakejer · Växjö–Luleå 2013](https://commons.wikimedia.org/wiki/File:STR131024JL060.jpg) · Jonas Ljungdahl / PutteA · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
* [SM-final · Skellefteå–Luleå 2013](https://commons.wikimedia.org/wiki/File:SAIK_-_LHF_SM-final_2013_Match_1.jpg) · P.Lindgren · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
* [Brynäs–Timrå · Matchkväll i Gävle](https://commons.wikimedia.org/wiki/File:Game_photo_%288257311712%29.jpg) · Johan Hansson · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
* [HV71 firar SM-guld](https://commons.wikimedia.org/wiki/File:HV71_SM-Guld.jpg) · Yakealb · CC0
* [Björklöven i båset](https://commons.wikimedia.org/wiki/File:Bj%C3%B6rkl%C3%B6ven_08.JPG) · Egon Eagle · Public domain
* [Skellefteås segertåg 2014](https://commons.wikimedia.org/wiki/File:NortPowerSkellefte2014.jpg) · Enar Nordvik · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
* [Örebro–Modo 2013](https://commons.wikimedia.org/wiki/File:2013-10-05_Action_02.jpg) · Calle Eklund/V-wolf · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
* [Brynäs–Färjestad 2026](https://commons.wikimedia.org/wiki/File:Bryn%C3%A4s_-_F%C3%A4rjestad_27.jpg) · Mikael Hervestad · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
* [Frölunda–HV71 2012](https://commons.wikimedia.org/wiki/File:Fr%C3%B6lunda_HC-HV_71_18_februari_2012_%284%29.jpg) · J 1982 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
* [AIK–Linköping 2012](https://commons.wikimedia.org/wiki/File:AIK_-_Link%C3%B6ping_2012.jpg) · Anders Henrikson · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
* [Jakub Vrána · Linköping 2014](https://commons.wikimedia.org/wiki/File:Jakub_Vr%C3%A1na_2014.jpg) · LHC1976 · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
* [Mika Pyörälä · Timrå](https://commons.wikimedia.org/wiki/File:MikaPy%C3%B6r%C3%A4l%C3%A4Timr%C3%A5.jpg) · Hans Lindqvist · Public domain
* [David Liffiton · Malmö 2015](https://commons.wikimedia.org/wiki/File:2015-03-21_Leksands_IF%E2%80%93Malm%C3%B6_Redhawks_David_Liffiton_01.jpg) · Calle Eklund/V-wolf · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## 7.5 · Media och straffjakt

Poddlistan använder offentliga RSS-flöden och visar även avsnitt från TV4 Hockey och Klubben Hockey när lagets namn nämns. Ljudet spelas direkt från utgivaren. Utrikesrubriker hämtas från Hockeysverige.

Extra foton från Wikimedia Commons visas som miniatyrer med beskärning i vyn. Fotolänken visar original, fotograf och licens.

* [BIF · Johan Harju](https://commons.wikimedia.org/wiki/File:Johan_Harju_AIK-Bryn%C3%A4s_2013-12-15.jpg) · Anders H Foto · CC BY 2.0
* [BIF · Jörgen Sundqvist](https://commons.wikimedia.org/wiki/File:J%C3%B6rgen_Sundqvist_AIK-Bryn%C3%A4s_2013-11-24.jpg) · Anders H Foto · CC BY 2.0
* [BIF · Sebastian Lauritzen](https://commons.wikimedia.org/wiki/File:Sebastian_Lauritzen.jpg) · Anders H Foto · CC BY 2.0
* [BIF · TommySjödin](https://commons.wikimedia.org/wiki/File:TommySj%C3%B6dinBryn%C3%A4s.jpg) · Bamsefar75 · Public domain
* [Brynäs i Löfbergs Arena](https://commons.wikimedia.org/wiki/File:Bryn%C3%A4s_IF_no_L%C3%B6fbergs_Arena.jpg) · Bene Riobó · CC BY-SA 4.0
* [FBK · Joakim Hillding](https://commons.wikimedia.org/wiki/File:2013-12-30_Joakim_Hillding.jpg) · Calle Eklund/V-wolf · CC BY-SA 3.0
* [FBK · Niklas Arell](https://commons.wikimedia.org/wiki/File:2013-12-30_Niklas_Arell_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 3.0
* [FRÖ · Alexander Wennberg](https://commons.wikimedia.org/wiki/File:Alexander_Wennberg.jpg) · Anders H Foto · CC BY 2.0
* [FRÖ · Anton Axelsson](https://commons.wikimedia.org/wiki/File:Anton_Axelsson.JPG) · Benj05 · CC BY-SA 4.0
* [FRÖ · Anton Blidh](https://commons.wikimedia.org/wiki/File:Anton_Blidh.JPG) · Benj05 · CC BY-SA 4.0
* [FRÖ · Christoffer Ehn](https://commons.wikimedia.org/wiki/File:Christoffer_Ehn.JPG) · Benj05 · CC BY-SA 4.0
* [LHF · Anton Hedman](https://commons.wikimedia.org/wiki/File:Anton_Hedman.jpg) · Anders H Foto · CC BY 2.0
* [LHF · Daniel Gunnarsson](https://commons.wikimedia.org/wiki/File:Daniel_Gunnarsson.jpg) · Anders H Foto · CC BY 2.0
* [LHF · David Rautio](https://commons.wikimedia.org/wiki/File:David_Rautio_2013.jpg) · Anders Henrikson · CC BY 2.0
* [LHF · Emil Sylvegård](https://commons.wikimedia.org/wiki/File:Emil_Sylveg%C3%A5rd.jpg) · Anders H Foto · CC0
* [Luleå i Kinnarps Arena](https://commons.wikimedia.org/wiki/File:Lule%C3%A5_Hockey_Kinnarps.jpg) · Boivie · Public domain
* [Skellefteå mot AIK](https://commons.wikimedia.org/wiki/File:AIK_-_Skellefte%C3%A5_2010_bild_10.JPG) · Egon Eagle · Public domain
* [SKE · Erik Andersson](https://commons.wikimedia.org/wiki/File:Erik_Andersson_2013.jpg) · Anders H Foto · CC BY 2.0
* [SKE · Hadelöv Andreas  AIK](https://commons.wikimedia.org/wiki/File:Hadel%C3%B6v_Andreas_Skellefte%C3%A5_AIK.jpg) · Saruwine · CC BY-SA 3.0,2.5,2.0,1.0
* [SKE · MagnusWernblom](https://commons.wikimedia.org/wiki/File:MagnusWernblomSAIK.jpg) · Hans Lindqvist · Public domain
* [SKE ·  - Markus Svensson](https://commons.wikimedia.org/wiki/File:SAIK_-_Markus_Svensson.jpg) · P.Lindgren · CC BY-SA 3.0
* [Rögle på isen](https://commons.wikimedia.org/wiki/File:R%C3%B6gle_spelare.JPG) · Egon Eagle · Public domain
* [Rögles hemmaarena](https://commons.wikimedia.org/wiki/File:Lindab_Arena_2.jpg) · Jakez · CC BY-SA 3.0
* [Matcharena i Ängelholm](https://commons.wikimedia.org/wiki/File:Lindab_Arena.jpg) · Jakez · CC BY-SA 3.0
* [Granitpucken i Ängelholm](https://commons.wikimedia.org/wiki/File:%C3%84ngelholm%2C_Granitpucken.jpg) · Kigsz · CC BY-SA 4.0
* [Växjö mot AIK](https://commons.wikimedia.org/wiki/File:AIK_-_V%C3%A4xj%C3%B6_2012_bild_15.JPG) · Egon Eagle · CC BY-SA 3.0
* [VÄX · Alexander Johansson](https://commons.wikimedia.org/wiki/File:Alexander_Johansson_2013.jpg) · Anders Henrikson · CC BY 2.0
* [VÄX · Liam Reddox](https://commons.wikimedia.org/wiki/File:Liam_Reddox_AIK-V%C3%A4xj%C3%B6_2014-01-16.jpg) · Anders H Foto · CC BY 2.0
* [VÄX · Niclas Lundgren](https://commons.wikimedia.org/wiki/File:Niclas_Lundgren.jpg) · Anders H Foto · CC BY 2.0
* [Örebro mot Modo](https://commons.wikimedia.org/wiki/File:2013-10-05_Action_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 3.0
* [ÖHK · Bobbo Petersson](https://commons.wikimedia.org/wiki/File:2013-10-05_Bobbo_Petersson_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 3.0
* [ÖHK · Christoffer Norgren](https://commons.wikimedia.org/wiki/File:2013-10-05_Christoffer_Norgren_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 3.0
* [ÖHK · Conny Strömberg](https://commons.wikimedia.org/wiki/File:2013-10-05_Conny_Str%C3%B6mberg_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 3.0
* [ÖHK · Daniel Sondell](https://commons.wikimedia.org/wiki/File:2013-10-05_Daniel_Sondell_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 3.0
* [TIK · AndreasMolinder](https://commons.wikimedia.org/wiki/File:AndreasMolinderTimr%C3%A5.jpg) · Hans Lindqvist · CC BY-SA 4.0
* [TIK · AntonAxelsson](https://commons.wikimedia.org/wiki/File:AntonAxelssonTimr%C3%A5.jpg) · Hans Lindqvist · Public domain
* [TIK · BjörnSvensson](https://commons.wikimedia.org/wiki/File:Bj%C3%B6rnSvenssonTimr%C3%A5.jpg) · Hans Lindqvist · Public domain
* [TIK · DanielBellissimo](https://commons.wikimedia.org/wiki/File:DanielBellissimo.jpg) · Anders H Foto · CC BY 2.0
* [TIK · FransNielsen](https://commons.wikimedia.org/wiki/File:FransNielsenTimr%C3%A5.jpg) · Hans Lindqvist · Public domain
* [MIF · 2015-03-21 Leksands IF–Malmö Redhawks Andreas Hadelöv](https://commons.wikimedia.org/wiki/File:2015-03-21_Leksands_IF%E2%80%93Malm%C3%B6_Redhawks_Andreas_Hadel%C3%B6v_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 4.0
* [MIF · 2015-03-21 Leksands IF–Malmö Redhawks Niko Hovinen](https://commons.wikimedia.org/wiki/File:2015-03-21_Leksands_IF%E2%80%93Malm%C3%B6_Redhawks_Niko_Hovinen_01.jpg) · Calle Eklund/V-wolf · CC BY-SA 4.0
* [Malmö Redhawks](https://commons.wikimedia.org/wiki/File:Spelare_i_Malm%C3%B6_Red_hawks.JPG) · Egon Eagle · Public domain
* [Djurgården–Malmö](https://commons.wikimedia.org/wiki/File:Djurgarden_vs_Malmo_Nov06.jpg) · nenyaki · CC BY 2.0
* [Malmö–Stavanger · CHL](https://commons.wikimedia.org/wiki/File:2017-08-31_Malm%C3%B6_vs_Stavanger_CHL.jpg) · DenSportgladeSkåningen · CC BY-SA 4.0
* [HV71 på isen](https://commons.wikimedia.org/wiki/File:HV71_spelare.jpg) · Boivie · Public domain
* [Tröjorna i taket · HV71](https://commons.wikimedia.org/wiki/File:HV71_Tr%C3%B6jor_Taket_2019.jpg) · Yakealb · CC0
* [HV71 · Oscar-Sundh-2012](https://commons.wikimedia.org/wiki/File:Oscar-Sundh-2012.jpg) · Armigo · CC BY-SA 3.0
* [Frölunda–HV71](https://commons.wikimedia.org/wiki/File:Fr%C3%B6lunda_HC-HV_71_18_februari_2012_%285%29.jpg) · J 1982 · CC BY-SA 4.0
* [LHC · Christian Engstrand](https://commons.wikimedia.org/wiki/File:Christian_Engstrand_2012.jpg) · Anders Henrikson · CC BY 2.0
* [LHC · Erik Lindhagen](https://commons.wikimedia.org/wiki/File:Erik_Lindhagen_2012.jpg) · Anders H Foto · CC BY 2.0
* [LHC · Jeff Taffe](https://commons.wikimedia.org/wiki/File:Jeff_Taffe_2015.jpg) · LHC1976 · CC BY-SA 4.0
* [Linköpings hyllade tröjor](https://commons.wikimedia.org/wiki/File:Linkoping_HC_retired_jerseys.jpg) · Impromptu · CC BY-SA 4.0
* [Djurgården–Färjestad 2019](https://commons.wikimedia.org/wiki/File:Djurg%C3%A5rden-F%C3%A4rjestad_20190129_08.jpg) · Rolandhino1 · CC BY-SA 4.0
* [Djurgården–Färjestad 2019](https://commons.wikimedia.org/wiki/File:Djurg%C3%A5rden-F%C3%A4rjestad_20190129_19.jpg) · Rolandhino1 · CC BY-SA 4.0
* [Djurgården–Färjestad 2019](https://commons.wikimedia.org/wiki/File:Djurg%C3%A5rden-F%C3%A4rjestad_20190129_33.jpg) · Rolandhino1 · CC BY-SA 4.0
* [Djurgården–Malmö](https://commons.wikimedia.org/wiki/File:Djurgarden_vs_Malmo_Nov06.jpg) · nenyaki · CC BY 2.0
* [IFB · Alex Hutchings](https://commons.wikimedia.org/wiki/File:Alex_Hutchings_AIK-IF_Bj%C3%B6rkl%C3%B6ven_2015-11-15.jpg) · Anders H Foto · CC BY 2.0
* [IFB · Johan Wikström](https://commons.wikimedia.org/wiki/File:Johan_Wikstr%C3%B6m_02.jpg) · Floozy Jesters · CC BY-SA 3.0
* [IFB · Kim Karlsson](https://commons.wikimedia.org/wiki/File:Kim_Karlsson_AIK-IF_Bj%C3%B6rkl%C3%B6ven_2015-11-15.jpg) · Anders H Foto · CC BY 2.0
* [IFB · Mike Banwell](https://commons.wikimedia.org/wiki/File:Mike_Banwell_AIK-IF_Bj%C3%B6rkl%C3%B6ven_2015-11-15.jpg) · Anders H Foto · CC BY 2.0
* [Green Devils · Björklöven](https://commons.wikimedia.org/wiki/File:Tifo_staplats_h.jpg) · Green Devils · Public domain

## 7.6 · Gruppadresser och spel på Hem

Öppna grupper har egna delbara adresser med parametern `grupp`. Bakåt och framåt byter vy. Läktaren öppnar alla inlägg, med valfri trådlista och utfällbar sökning. Utblick visas även i Hockeybladet.

Straffjakten ligger sist på Hem. Dra pucken i sidled och svep mot ett hörn. Med tangentbord flyttar skift och vänster/höger pucken, pilarna siktar och mellanslag skjuter. Målvakten reagerar snabbare för varje mål. Efter första målet kan en back blockera och efter det andra försvarar backen varje försök.
Färjestad har även ett eget val för VF Hockey i poddspelaren. Utblick använder första svar med aktuella internationella rubriker från Hockeyresultat, SVT eller Hockeysverige.

## 7.7 · Läktaren och Straffjakten

Läktaren visar trådstartare, antal svar och senaste inlägg. Utblick finns bara i Hockeybladet.
Tryck på en medspelare för att passa. Dra pucken i sidled för att dribbla. Håll minst en halv sekund och svep mot målet för slagskott. På tangentbord passar 1–3 till spelarna från vänster i startformationen och S ger slagskott.

## 7.8 · Forum, passningsspel och kompakt Media

Forum öppnas med klubbar, hockeyämnen och grupper. Trådar kan hittas både via ämnet och via laget. Äldre trådar utan egen kategori visas under Allmänt hockeysnack.

Medlemskap är frivilligt. Den här webbläsarens forumkaka kopplar profilen till ett smeknamn i 180 dagar. När profilen sparas förnyas tiden. Att rensa kakorna bryter åtkomsten. Det finns ingen inloggning från andra enheter. Avsluta medlemskapet via Profil. Tidigare inlägg och deras medlemsmarkering ligger kvar.

Passa genom att trycka på en medspelare eller använda tangenterna 1 och 3. Välj hörn genom att trycka i målet eller använda piltangenterna under passningen. Mottagaren åker framåt och skjuter själv efter 0,9 sekunder om du inte gör något. Du kan passa vidare när passningen kommit fram. En bruten passning förbrukar ett försök.

I Media finns avsnittslistan, VF Hockey och de extra ljudreglagen under Avsnitt och spelval. Telegrammen visar två rader och länkar till originalinlägget.
