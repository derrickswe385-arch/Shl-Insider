# SHL Insider 6.2 · GitHub
Denna kopia har inga inbyggda nycklar. Lägg ODDS_API_KEY och ODDSPAPI_API_KEY i Cloudflare Workers → Settings → Variables and Secrets som Secret för att använda odds. Det äldre namnet OODS_API_KEY fungerar också. ODDS_API_KEY prioriteras vid byte. Byt tidigare delade nycklar.

## Uppdatera
1. Extrahera paketet på datorn.
2. Välj Add file → Upload files och dra in de sju filerna direkt i projektets rot på main. Välj Commit changes.
3. I Cloudflare Workers & Pages → shl-insider → Deployments väntar du på Ready. Öppna Visit och tryck Ctrl+F5. Kontrollera version 6.2 och workersAI på /api/health.
4. Om Cloudflare inte ger ditt byggkonto rättighet till Workers AI, kontrollera byggloggen och behörigheterna. För att köra utan AI kan du ta bort hela ai-egenskapen ur wrangler.jsonc och föregående kommatecken.

## Nytt i 6.2
- Laget visar femmorna på en rink. Tryck på ett tröjnummer för att öppna säsongsstatistiken. Anpassa visar inga anslutningsinställningar.
- Ett tryck på en prissiffra visar källan och en länk till Svenska Spels SHL-sida. Inga spel eller förval skickas. Länken överför inga API-nycklar.
- Tätare uppdatering av serverodds från The Odds API sker när någon match är inom tidsfönstret 15 minuter före till 3 timmar och 15 minuter efter utsatt start. Matchstatus är inte bekräftad. Varje kontroll kan dra API-krediter.
- Startsidan har AI-sök för valt lag. Frågor skickas till Cloudflare Workers AI med underlag från klubbarkivet och Swehockey. Kontrollera svaren mot källorna. Nyheter och bevakningar finns under Nyheter och Anpassa.
- Matchodds visar ett spelbolag åt gången med möjlighet att jämföra. 1 X 2 och tvåvägsodds visas separat. Serverodds hämtas ungefär var femte minut när startsidan är synlig. Priser kan vara fördröjda. Ändringspilar avser tidigare visat pris i samma flik.
- Öppna matchbandet med pilarna eller svep. Välj match för detaljer.
- Nyheter visar Hockeybladet med fem artiklar per sida. AI-analys och webbsökning finns under ämnesknapparna. Vid tomt modellsvar försöker appen med ytterligare en modell. Utdrag vid modellfel märks separat.
- Laget visar publicerade femmor, spelarkort och nio valbara topplistor. Spelare hämtas ur Swehockeys grundseriestatistik 2026/27. Historiken avser SHL 2025/26 där namnet matchar. Namndubbletter kan ge fel och historiken täcker inte hela karriären. Matchuppställningar kräver en publicerad matchrapport.
- Kontrollera /api/health efter publicering. workersAI gäller anslutningen till Cloudflare. aiConfigured gäller separat OpenAI-sökning. oddsConfigured visar om någon oddsnyckel finns. oddsBinding visar namnet för The Odds API och oddsPapiConfigured gäller OddsPapi. Bekräfta resultat i appen eftersom status bara visar om inställningar finns.
- Spara nycklar i den aktiva Workerns inställningar, inte under Builds. Välj Secret, ange namn och värde separat och publicera ändringen med Deploy. Nycklar behövs bara för respektive tjänst.

Alla 14 lag har egna färger. Märken hämtas från Sportality med appikonen som reserv. Åren räknas vid premiärdagen 5 oktober 1975. I Statistik markerar färger och linjer platserna 1–6, 7–10, 11–12 och 13–14. Placeringarna visas utan medaljer. Poängavstånd visar inte målskillnad eller matcher till godo. Läs mer på https://www.shl.se/article/83gato1-403dd/view och https://www.shl.se/article/w05at1q-403dd/view

Nästa match använder ordinarie hemmaarena. Kontrollera spelplats och starttid hos arrangören, särskilt vid specialmatcher. Biljettlänkar kommer från https://www.shl.se/biljetter. Fyra matchspecifika FBK-länkar kommer från https://www.farjestadbk.se/article/j25atoa-23h01/view. Övriga länkar går till hemmaklubbens försäljning. Frölundas prisexempel kommer från https://www.frolundahockey.com/biljetter. Ingen livekontroll av pris eller platstillgång. Kalkylatorn använder ditt angivna pris.

Prognos för arenans område från Open-Meteo (https://open-meteo.com/, CC BY 4.0, kontrollera villkor vid kommersiell drift), reserv MET Norway (https://api.met.no/doc/License, CC BY 4.0). Närmaste prognos visas med klockslag, upp till tre timmars avvikelse för MET. Trafikverkets karta öppnas separat för aktuellt väglag. Resvägen öppnas i Google Maps.

Nyheter → välj period och ämne i AI-rutan → Analysera klubbens nyheter. Workers AI använder ett urval av högst åtta klubbnyheter, med separat ämnesval från fritextsökningen. Resultatet kan innehålla fel. Länkar till underlaget visas. AI körs först vid klick, kontots gratiskvot gäller och användning utöver kvoten kan debiteras på betalplan. Skydda appen med Cloudflare Access om du vill begränsa andras åtkomst till din kvot. Den separata webbsökningen med OpenAI kräver OPENAI_API_KEY och AI_ACCESS_TOKEN (egen lång slumpmässig kod) som Secrets i Workers → Settings → Variables and Secrets. Ange endast åtkomstkoden i appen.

Socialt → Instagram använder Meta Business Discovery. För automatisk hämtning behövs ett behörigt professionellt konto, Facebook Login med nödvändiga rättigheter och Cloudflare Secrets IG_TOKEN samt IG_USER_ID (numeriskt Instagram-konto-ID). IG_VERSION är valfri, standard v24.0. Kontonamn i TEAMS kan behöva justeras. Endast offentliga poster med synligt antal över 100 inom 30 dagar, högst fem av de senaste 40, visas. Utan behörighet visas en profillänk. Meta har inte liveverifierats.

Matchodds använder The Odds API och OddsPapi som tidigare. Nyckelstatus visas separat från priser. Inga odds konstrueras. The Odds API gav odds på sex SHL-matcher vid testet. Tillgången varierar. Samma region kan återanvända ett svar i fem minuter per Worker-instans. Cachning garanterar ingen kostnadsgräns.

## Verifiering
Kör npm test med Node 22+. 36 automatiska tester godkända lokalt. Mobiltest i Chromium med simulerade API-svar. MET Norway levererade ett verkligt prognossvar. Workers AI och The Odds API testades på den publicerade appen. Separat OpenAI-sökning och Instagram har inte verifierats.

## Bildkrediter

- Välkomstfoto: “Färjestad BK vs Brynäs IF.jpg” av Bene Riobó, 19 september 2015, Wikimedia Commons, CC BY-SA 4.0. WebP-konverterad; visas med toning och beskärning i gränssnittet. https://commons.wikimedia.org/wiki/File:F%C3%A4rjestad_BK_vs_Bryn%C3%A4s_IF.jpg
- Ikon: “Ericsson Globe Stockholm.jpg” av Alexandar Vujadinovic, 17 april 2018, Wikimedia Commons, CC BY-SA 4.0. Skalad till 512×512; verkligt flygfoto av Avicii Arena (Globen), inga tillskapade köer. https://commons.wikimedia.org/wiki/File:Ericsson_Globe_Stockholm.jpg
- Bildlicens: https://creativecommons.org/licenses/by-sa/4.0/ . De två fotofilerna och deras skalade versioner i Worker omfattas av CC BY-SA 4.0.
- Klubbmärken hämtas från SHL:s officiella Sportality-CDN för att identifiera respektive lag; märkena tillhör respektive rättighetshavare. Inofficiell app, inget samarbete med SHL. Kontrollera rättigheter innan offentlig kommersiell distribution.
- Lagintroduktionen är en egen design och animeras vid start; kan hoppas över och respekterar inställning för minskad rörelse.

