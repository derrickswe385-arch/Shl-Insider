# SHL Insider 7.4 · GitHub
Denna kopia har inga inbyggda nycklar. Lägg ODDS_API_KEY och ODDSPAPI_API_KEY i Cloudflare Workers → Settings → Variables and Secrets som Secret för att använda odds. Det äldre namnet OODS_API_KEY fungerar också. ODDS_API_KEY prioriteras vid byte. Byt tidigare delade nycklar.

## Uppdatera
1. Extrahera paketet på datorn.
2. Välj Add file → Upload files och dra in de sju filerna direkt i projektets rot på main. Välj Commit changes.
3. I Cloudflare Workers & Pages → shl-insider → Deployments väntar du på Ready. Öppna Visit och tryck Ctrl+F5. Kontrollera version 6.7 och workersAI på /api/health.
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
