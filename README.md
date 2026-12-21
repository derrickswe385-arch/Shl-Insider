# SHL Insider 5.8 – PRIVAT VERSION med inbyggda API-nycklar

Inofficiell personlig hockeyapp. Samma Worker-namn och Swehockey-statistik som version 5.3. Favoritlag och bevakningar ligger kvar i webbläsaren.

## Installera uppdateringen

1. Gör först GitHub-repositoryt privat (Settings → General → Danger Zone → Change visibility). Dela inte detta ZIP-paket: det innehåller API-nycklar i Worker-källkoden. Extrahera ZIP-filen.
2. Öppna ditt befintliga GitHub-repository Shl-Insider, välj Add file → Upload files.
3. Dra in alla sju filer (inte ZIP-filen eller mappen) och ersätt de gamla. Commit changes till main.
4. Cloudflare Workers & Pages → shl-insider → Deployments: vänta på Ready. Öppna Visit och tryck Ctrl+F5.
5. Kontrollera /api/health: version ska vara 5.8. Om den gamla ikonen ligger kvar i hemskärmens genväg, ta bort genvägen och lägg till den igen.

## Nytt i 5.8: klubbarkiv, läsvy och AI-sökning

- Utöver RSS och sökindex används den officiella klubbwebbens artikelarkiv (samma offentliga sökvägar som klubbens nyhetssida använder). Perioden och laget avgränsar hämtningen. Det hämtas upp till tre arkivsidor med 100 poster och riktade ämnessökningar. Upp till 16 artiklar kontrolleras för matchstatistik eller intervjuer/uttalanden, spridda över längre intervall. Detta är inte ett fullständigt historiskt index.
- Frölundas damartiklar filtreras bort när klubben märker dem FHC DAM eller texten uttryckligen gäller SDHL. Samma filter används för övriga lag.
- En matchartikel som faktiskt innehåller statistik kan visa skott, utvisningsminuter och publik direkt i appen. Uttalanden är märkta som sådana, inte som en hel intervju.
- Läs i appen visar utgivarens egen sida i en inbäddad läsvy när adressen är direkt och utgivaren tillåter det. Betalväggar eller inbäddningsspärrar kringgås inte. Ingen artikeltext kopieras i sin helhet till appen.
- Status för båda oddsleverantörernas serveranslutningar visas i Anpassa. Reservens tomma oddslista har kortare servercache än en lista med publicerade odds.

### AI-sökning (valfri, separat från hockey- och odds-API)

Nyheter → välj lag och period → skriv en fråga, t.ex. ”Vilka intervjuer har Frölunda publicerat senaste månaden?” → Sök och analysera med AI. Detta använder OpenAI Responses API med web_search, inte Googles interna sök-API. Svaret visas i appen på svenska med länkar till källor. AI kan ha fel: kontrollera datum, källor och uppgifter. Funktionen körs enbart när du själv klickar och har inte testats med en riktig OpenAI-nyckel.

Aktivera en gång:
1. Skapa en separat API-nyckel via https://platform.openai.com/api-keys och kontrollera fakturering samt eventuella krediter på OpenAI Platform. ChatGPT-abonnemang och API debiteras separat.
2. Cloudflare → Workers & Pages → shl-insider → Settings → Variables and Secrets. Lägg till två Secret-variabler: OPENAI_API_KEY (nyckeln), AI_ACCESS_TOKEN (en lång slumpmässig privat åtkomstkod som du själv skapar). Deploy.
3. I appen, under Nyheter, ange åtkomstkoden i AI-panelen och klicka på AI-sökning. Koden sparas endast i flikens minne. API-nyckeln ligger på servern, inte i GitHub eller HTML. Utan båda hemligheterna görs inga betalda AI-anrop. Dela inte åtkomstkoden.
4. Normala nyhetssökningar, matcher och statistik behöver inte OpenAI. AI-sökningen begränsar verktygsanrop och svarslängd, men varje sökning kan kosta pengar. Se https://openai.com/api/pricing/.

## Nyheter och bevakningar

Nyhetskällor: 14 klubbars officiella RSS-flöden, SHL, HockeyNews, Sportbladet, SVT Sport, HockeySverige. Tre andra RSS-källor och alla 14 klubbkällor var nåbara vid provhämtning 21 december 2026 (SHL, HockeyNews, Sportbladet samt klubbkällorna; SVT och HockeySverige kan variera). Nyheterna visas allt eftersom källorna svarar. Uppdatera-knappen begär nytt flöde, och öppna vyer förnyas var tredje minut. Sökningar med ett sökord kompletterar RSS-flödena med HockeyNews arkivsökning och två öppna nyhetsindex (Google och Bing). HockeyNews hämtar två resultatsidor för längre perioder. Nyhetsindexens träffar kontrolleras mot sökord, valt lag och vald tidsperiod; resultatet är inte en fullständig genomsökning av internet. Källor kan tillfälligt blockera Cloudflare. Sökningen visar rubriker och de korta utdrag som utgivarna eller indexen tillhandahåller. Välj Mitt lag eller Hela SHL/hockey och period. Den breda sökningen tar med alla klubbflöden. Teman som ”nya förvärv”, ”nyförvärv”, ”nya spelare” och ”värvningar” använder riktiga övergångssignaler och synonymer. Klubbens besked, rapporterade värvningar och uppgifter/rykten märks separat. Resultatet visar en träffräkning och vald tidsperiod. Färjestaden och vanliga matchreferat filtreras bort. Uppdateringen är inte en automatisk faktagranskning; vid tveksamma träffar kontrollera originalkällan. En tom träfflista visar inte orelaterade artiklar. Egna bevakningar syns på startsidan och under Anpassa, med matchande artiklar. Ingen bakgrundsbevakning/push när appen är stängd. Artikelvyn visar beskrivningen som källan delar i RSS och länkar till artikeln; fullständiga artiklar kan inte garanteras.

### Bevarat från 5.6 – strikt ämnesmatchning
Skador, intervjuer, statistik, kontrakt, matcher och övergångsrykten har egna filter. Ett ord som ”borta” räcker inte längre för att klassas som skada; rubriken eller nyhetsutdragets inledning måste innehålla en konkret skadesignal. Ämnet ska dessutom kunna kopplas till valt lag; osäkra träffar med flera lag filtreras bort. Träffkort visar den relevanta rubriken eller meningen. Tidsfiltret gäller publiceringsdatum, och arkivfrågor byggs med ämnessynonymer och vald klubb. Bevakningar använder samma filter. Det är avsiktligt strikt: en relevant artikel kan saknas om källan inte delar tillräckligt med text, och 7/30 dagar kan ibland ge samma träffantal.
 
## Socialt

Offentliga YouTube-flöden från SHL (alla lag) och Färjestad BK (när FBK är valt) med publiceringstid, förhandsbild och visningsantal när angivet. Prioriteras efter lagrelevans, senaste veckan och visningar. Båda kanalerna provhämtades (15 videoinlägg vardera). YouTube-fel 153 (saknad Referer) åtgärdas genom sidans och spelarens referrer-policy strict-origin-when-cross-origin. Uppspelningen avbryts inte längre av den periodiska förnyelsen av socialvyn. Vissa klipp blockerar ändå inbäddning; använd då länken till YouTube. Inga Instagram-/Facebook-gruppinlägg hämtas; godkänd åtkomst till sådana flöden saknas.

## Matchodds – viktigt

Användarens test av version 5.5 visar att direktnyckeln godkänns men att leverantören returnerar 0 SHL-matcher med odds. Detta är inte samma sak som en ogiltig nyckel. Version 5.8 skiljer mellan lista över tillgängliga matcher, förekomst av verkliga odds och återstående API-krediter.

I Cloudflare: Workers & Pages → shl-insider → Settings → Variables and Secrets (inte Builds → Variables and secrets) → Add. Välj Secret, ange variabelnamn ODDS_API_KEY och själva nyckeln från The Odds API som värde. Välj Deploy. Lägg aldrig nyckeln i GitHub eller i en skärmbild.

Alternativ från terminalen i projektmappen om Wrangler är installerat och du är inloggad:
npx wrangler secret put ODDS_API_KEY
Klistra in värdet när Wrangler ber om det. Ingen nyckel i kommandoraden. Detta skapar en ny Worker-version.

NYTT: På Hem, välj Anslut oddsnyckel, eller Anpassa → Anslutningar → Matchodds – anslut egen nyckel. Klistra in egen nyckel i lösenordsfältet och välj Anslut och testa. Nyckeln skickas endast direkt från webbläsaren till The Odds API över HTTPS. Den sparas inte på appservern, i GitHub eller i webbläsarens lagring. Den finns i flikens minne tills fliken laddas om, stängs eller kopplas från. Använd endast din privata enhet. Den direkta anslutningen rekommenderas som test; permanent drift sker med Cloudflare Secret. Ett faktiskt anrop med avsiktligt ogiltig nyckel bekräftade HTTP 401 och CORS access-control-allow-origin: *. En giltig personlig nyckel har inte testats.

Konfigurationen har keep_vars:true så tidigare dashboard-variabler inte tas bort vid GitHub-deploy. Servern accepterar ODDS_API_KEY samt THE_ODDS_API_KEY, ODDSAPI_KEY och ODDS_KEY. Den rekommenderade variabeln är ODDS_API_KEY. /api/health visar oddsConfigured och namnet på hittad binding (aldrig värdet). När oddsConfigured:true, testa Matchodds via Anpassa. Om 401/403 visas: kontrollera nyckeln och åtkomsten hos leverantören. Om inga odds returneras kan SHL-marknaden sakna aktuella odds. Nyckeln måste fortfarande läggas in på rätt Worker. Oddsen hämtas från leverantören, kan vara fördröjda och kan förbruka API-kvot.

### Diagnostik och reservleverantör i 5.8

Öppna Anpassa → Anslutningar, anslut nyckeln om det behövs och välj Diagnostisera Europa. Om inga odds levereras hämtar appen även leverantörens matchlista och sportstatus. Om Europa saknar odds kan du manuellt välja Prova Storbritannien (kan använda 1 kredit vid träff). Enligt leverantörens dokumentation är /events och /sports kostnadsfria; /odds förbrukar normalt en kredit per region och marknad som returnerar odds. Appen visar bara verkliga vinnarodds; den visar aldrig siffror som inte har levererats. Övriga SHL-matcher med odds visas separat när favoritlaget saknar priser. Inga odds kan garanteras, inte heller realtidsuppdatering. https://the-odds-api.com/liveapi/guides/v4/

### Nytt – OddsPapi som reserv

The Odds API används först. När den inte levererar några odds försöker appen automatiskt med OddsPapi, om en nyckel är ansluten. Du kan välja båda nycklarna direkt i appen under Anpassa → Anslutningar, eller lägga in dem permanent i Cloudflare som separata hemligheter (typ Secret):

- ODDS_API_KEY = din The Odds API-nyckel
- ODDSPAPI_API_KEY = din OddsPapi-nyckel

På uttrycklig begäran har båda nycklarna bäddats in på serversidan i worker.js för den befintliga domänen shl-insider.derrickswe385.workers.dev. Inga manuella anslutningar krävs för den domänen. Cloudflare-hemligheter har företräde vid framtida rotation. Nycklarna ingår i källkoden, inte i HTML eller i API-svaret. Gör repositoryt privat innan uppladdning. Om den här koden läggs ut offentligt kan alla läsa nycklarna och förbruka din kvot; borttagning i en senare commit rensar inte historiken. Också den publika Worker-rutten kan belastas av andra; en privat repo är inte autentisering av appen. Vid test av OddsPapi:s fixtures-endpoint godkändes även CORS.

OddsPapi använder den svenska ligans turnerings-ID 261 och en matchlista två veckor framåt. Bara matcher som leverantören markerar med odds kontrolleras; maximalt sex oddsbrädor från närmaste matcher per hämtning. Marknaderna Winner (inklusive förlängning/straffar, ID 151) och Regular Time Result (1–X–2, ID 153) hålls isär. Inaktiva eller ofullständiga marknader visas inte. ID:n och utfallsnummer har verifierats via leverantörens faktiska marknadskatalog. OddsPapi:s gratisplan har 250 anrop per månad och odds före match, inte liveodds. Reservhämtningen sparas i 24 timmar per servercache/flik; en full hämtning använder som mest sju anrop. Flera cacheplatser, omstarter, privata flikar och manuella nyckeltester kan förbruka mer. Vid offentlig drift behöver en central cache eller kvotbegränsning införas. Använd inte detta som en obegränsad publikt åtkomlig oddstjänst med privat nyckel.

https://oddspapi.io/en/docs
https://oddspapi.io/en/pricing

## Bildkrediter

- Välkomstfoto: “Färjestad BK vs Brynäs IF.jpg” av Bene Riobó, 19 september 2015, Wikimedia Commons, CC BY-SA 4.0. WebP-konverterad; visas med toning och beskärning i gränssnittet. https://commons.wikimedia.org/wiki/File:F%C3%A4rjestad_BK_vs_Bryn%C3%A4s_IF.jpg
- Ikon: “Ericsson Globe Stockholm.jpg” av Alexandar Vujadinovic, 17 april 2018, Wikimedia Commons, CC BY-SA 4.0. Skalad till 512×512; verkligt flygfoto av Avicii Arena (Globen), inga tillskapade köer. https://commons.wikimedia.org/wiki/File:Ericsson_Globe_Stockholm.jpg
- Bildlicens: https://creativecommons.org/licenses/by-sa/4.0/ . De två fotofilerna och deras skalade versioner i Worker omfattas av CC BY-SA 4.0.
- Klubbmärken hämtas från SHL:s officiella Sportality-CDN för att identifiera respektive lag; märkena tillhör respektive rättighetshavare. Inofficiell app, inget samarbete med SHL. Kontrollera rättigheter innan offentlig kommersiell distribution.
- Lagintroduktionen är en egen design och animeras vid start; kan hoppas över och respekterar inställning för minskad rörelse.

## Test

npm test (Node 22+ rekommenderas) kör 25 automatiska tester utan API-nyckel. Samtliga 25 godkändes. De omfattar bland annat statistikparser, Worker-rutter, version, nyhetsfiltrering, felaktiga nyhetsträffar i användarens skärmbilder, tidsperioder, oddsdiagnos, automatisk reservväxling, marknadsformat, inaktiva priser, cache, direktnyckel och YouTube-konfiguration.

Provhämtning 21 december 2026 inför version 5.6: 155 nyhetsposter från SHL, Brynäs, SVT och nyhetsindex (Google och Bing) testades med den faktiska söklogiken. Alla fyra orelaterade skaderubriker i skärmbilden filtrerades bort. Grundfiltren är bevarade; 5.8 kompletterar dem med verifierade arkivträffar.

I föregående version 5.7.1 har Worker-rutten /api/odds testats lokalt med giltig OddsPapi-nyckel: HTTP 200, 25 kommande SHL-matcher, 0 markerade med odds, 0 matchodds och inget anslutningsfel. Marknadskatalogens faktiska utfalls-ID 151/152 och 153/154/155 verifierades. Visning av odds med priser testades med simulerade svar, eftersom verkliga SHL-priser saknades i källsvaret. Den nya versionens produktionsmiljö har inte testats eller uppdaterats. Bilder, layout, statistik och YouTube-inställningar är bevarade. Du kan uppgradera direkt från 5.5 eller tidigare utan att installera 5.6 först.

Provhämtning 21 december 2026 med version 5.8: Frölunda, 30 dagar, 49 klubbrelevanta arkivposter och sex belagda uttalanden (inte sex hela intervjuer). Frölunda, 90 dagar, 146 arkivposter och 15 verifierade statistikartiklar med datum från 22 september till 19 december. Hämtningen kördes lokalt mot klubbens riktiga källor. Modellanrop och produktionsdeploy är inte live-testade.
