# SHL Insider 5.5 – arkivsökning, video och odds

Inofficiell personlig hockeyapp. Samma Worker-namn och Swehockey-statistik som version 5.3. Favoritlag och bevakningar ligger kvar i webbläsaren.

## Installera uppdateringen

1. Extrahera ZIP-filen.
2. Öppna ditt befintliga GitHub-repository Shl-Insider, välj Add file → Upload files.
3. Dra in alla sju filer (inte ZIP-filen eller mappen) och ersätt de gamla. Commit changes till main.
4. Cloudflare Workers & Pages → shl-insider → Deployments: vänta på Ready. Öppna Visit och tryck Ctrl+F5.
5. Kontrollera /api/health: version ska vara 5.5. Om den gamla ikonen ligger kvar i hemskärmens genväg, ta bort genvägen och lägg till den igen.

## Nyheter och bevakningar

Nyhetskällor: 14 klubbars officiella RSS-flöden, SHL, HockeyNews, Sportbladet, SVT Sport, HockeySverige. Tre andra RSS-källor och alla 14 klubbkällor var nåbara vid provhämtning 21 december 2026 (SHL, HockeyNews, Sportbladet samt klubbkällorna; SVT och HockeySverige kan variera). Nyheterna visas allt eftersom källorna svarar. Uppdatera-knappen begär nytt flöde, och öppna vyer förnyas var tredje minut. Sökningar med ett sökord kompletterar RSS-flödena med HockeyNews arkivsökning och två öppna nyhetsindex (Google och Bing). HockeyNews hämtar två resultatsidor för längre perioder. Nyhetsindexens träffar kontrolleras mot sökord, valt lag och vald tidsperiod; resultatet är inte en fullständig genomsökning av internet. Källor kan tillfälligt blockera Cloudflare. Sökningen visar rubriker och de korta utdrag som utgivarna eller indexen tillhandahåller. Välj Mitt lag eller Hela SHL/hockey och period. Den breda sökningen tar med alla klubbflöden. Teman som ”nya förvärv”, ”nyförvärv”, ”nya spelare” och ”värvningar” använder riktiga övergångssignaler och synonymer. Klubbens besked, rapporterade värvningar och uppgifter/rykten märks separat. Resultatet visar en träffräkning och vald tidsperiod. Färjestaden och vanliga matchreferat filtreras bort. Uppdateringen är inte en automatisk faktagranskning; vid tveksamma träffar kontrollera originalkällan. En tom träfflista visar inte orelaterade artiklar. Egna bevakningar syns på startsidan och under Anpassa, med matchande artiklar. Ingen bakgrundsbevakning/push när appen är stängd. Artikelvyn visar beskrivningen som källan delar i RSS och länkar till artikeln; fullständiga artiklar kan inte garanteras.

## Socialt

Offentliga YouTube-flöden från SHL (alla lag) och Färjestad BK (när FBK är valt) med publiceringstid, förhandsbild och visningsantal när angivet. Prioriteras efter lagrelevans, senaste veckan och visningar. Båda kanalerna provhämtades (15 videoinlägg vardera). YouTube-fel 153 (saknad Referer) åtgärdas genom sidans och spelarens referrer-policy strict-origin-when-cross-origin. Uppspelningen avbryts inte längre av den periodiska förnyelsen av socialvyn. Vissa klipp blockerar ändå inbäddning; använd då länken till YouTube. Inga Instagram-/Facebook-gruppinlägg hämtas; godkänd åtkomst till sådana flöden saknas.

## Matchodds – viktigt

På den befintliga produktionsservern version 5.3 kontrollerades /api/health: oddsConfigured:false. /api/odds svarade configured:false. Det innebär att Worker inte fick någon nyckel, inte att nyckeln har bevisats ogiltig.

I Cloudflare: Workers & Pages → shl-insider → Settings → Variables and Secrets (inte Builds → Variables and secrets) → Add. Välj Secret, ange variabelnamn ODDS_API_KEY och själva nyckeln från The Odds API som värde. Välj Deploy. Lägg aldrig nyckeln i GitHub eller i en skärmbild.

Alternativ från terminalen i projektmappen om Wrangler är installerat och du är inloggad:
npx wrangler secret put ODDS_API_KEY
Klistra in värdet när Wrangler ber om det. Ingen nyckel i kommandoraden. Detta skapar en ny Worker-version.

NYTT: På Hem, välj Anslut oddsnyckel, eller Anpassa → Anslutningar → Matchodds – anslut egen nyckel. Klistra in egen nyckel i lösenordsfältet och välj Anslut och testa. Nyckeln skickas endast direkt från webbläsaren till The Odds API över HTTPS. Den sparas inte på appservern, i GitHub eller i webbläsarens lagring. Den finns i flikens minne tills fliken laddas om, stängs eller kopplas från. Använd endast din privata enhet. Den direkta anslutningen rekommenderas som test; permanent drift sker med Cloudflare Secret. Ett faktiskt anrop med avsiktligt ogiltig nyckel bekräftade HTTP 401 och CORS access-control-allow-origin: *. En giltig personlig nyckel har inte testats.

Konfigurationen har keep_vars:true så tidigare dashboard-variabler inte tas bort vid GitHub-deploy. Servern accepterar ODDS_API_KEY samt THE_ODDS_API_KEY, ODDSAPI_KEY och ODDS_KEY. Den rekommenderade variabeln är ODDS_API_KEY. /api/health visar oddsConfigured och namnet på hittad binding (aldrig värdet). När oddsConfigured:true, testa Matchodds via Anpassa. Om 401/403 visas: kontrollera nyckeln och åtkomsten hos leverantören. Om inga odds returneras kan SHL-marknaden sakna aktuella odds. Nyckeln måste fortfarande läggas in på rätt Worker. Oddsen hämtas från leverantören, kan vara fördröjda och kan förbruka API-kvot.

## Bildkrediter

- Välkomstfoto: “Färjestad BK vs Brynäs IF.jpg” av Bene Riobó, 19 september 2015, Wikimedia Commons, CC BY-SA 4.0. WebP-konverterad; visas med toning och beskärning i gränssnittet. https://commons.wikimedia.org/wiki/File:F%C3%A4rjestad_BK_vs_Bryn%C3%A4s_IF.jpg
- Ikon: “Ericsson Globe Stockholm.jpg” av Alexandar Vujadinovic, 17 april 2018, Wikimedia Commons, CC BY-SA 4.0. Skalad till 512×512; verkligt flygfoto av Avicii Arena (Globen), inga tillskapade köer. https://commons.wikimedia.org/wiki/File:Ericsson_Globe_Stockholm.jpg
- Bildlicens: https://creativecommons.org/licenses/by-sa/4.0/ . De två fotofilerna och deras skalade versioner i Worker omfattas av CC BY-SA 4.0.
- Klubbmärken hämtas från SHL:s officiella Sportality-CDN för att identifiera respektive lag; märkena tillhör respektive rättighetshavare. Inofficiell app, inget samarbete med SHL. Kontrollera rättigheter innan offentlig kommersiell distribution.
- Lagintroduktionen är en egen design och animeras vid start; kan hoppas över och respekterar inställning för minskad rörelse.

## Test

npm test (Node 22+ rekommenderas) kör 14 automatiska tester utan API-nyckel. Tester verifierar nyhets- och socialflödesrutter, sök- och bevakningsfilter, oddsdiagnostik, statistikparser, bilder, version och JavaScript-syntax. Därutöver provhämtades 14 officiella klubbflöden med 50 poster vardera, SHL 50, HockeyNews 20, Sportbladet 39 och två YouTube-flöden med 15 poster vardera. Alla 19 svar testades genom Worker-rutterna lokalt med de sparade svaren. Ingen riktig nyckel testades; version 5.5 är inte live ännu. Full visuell webbläsartestning kunde inte göras här. Källor kan blockera Cloudflare eller ändras i framtiden.


### 5.5 kontroll med aktuella källsvar

Provhämtning 21 december 2026: HockeyNews arkivsökning för Färjestad värvar och Linus Johansson gav publicerade artiklar; Google och Bing RSS-sökningar svarade med aktuella träffar. Med sparade verkliga provsvar gav Färjestad BK + nya förvärv 1 träff för 7 dagar och 8 för 30 dagar. Siffrorna avser testunderlaget, inte garanti för samma träffantal i produktion. YouTube-header och iframe verifierades i koden, inte faktisk uppspelning. Odds direktanrop testades med simulerat korrekt svar och verkligt ogiltigt nyckelsvar, inte användarens nyckel. Hemsideslayout, lagstatistik och bilder behålls.
