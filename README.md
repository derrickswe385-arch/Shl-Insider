# SHL Insider 5.3

Inofficiell, mobilanpassad hockeyapp med svensk text, ljus sportdesign och en illustrerad matchbild (AI-genererad). Favoritlag, bevakningar och grupplänkar sparas lokalt i webbläsaren.

## Uppdatera befintlig GitHub-anslutning

1. Extrahera ZIP-filen på datorn.
2. Öppna ditt GitHub-repository Shl-Insider, välj Add file → Upload files.
3. Dra in de sex filerna ur mappen, inte ZIP-filen eller mappen själv. De ersätter befintliga filer vid samma namn. Installationen har samma Worker-namn och samma ikon som förr.
4. Commit changes till main. Cloudflare Workers Builds kör npx wrangler deploy automatiskt.
5. Cloudflare Workers & Pages → shl-insider → Deployments: vänta på Ready. Öppna Visit och tryck Ctrl+F5.
6. Kontrollera /api/health: version ska vara 5.3.

## Nyheter

SVT Sport, HockeySverige och Google RSS (med en reservkälla) hämtas oberoende av varandra och visas så fort respektive källa svarar. Resultat sparas i webbläsarens minne i två minuter. Källor som inte svarar eller blockerar Worker-anrop kan ännu saknas. Läsaren visar text som källans RSS-flöde tillhandahåller. Hela artikeln kan inte garanteras; originalet är länkat. Facebooks privata gruppinnehåll hämtas inte automatiskt.

## Statistik och matcher

Svenska Ishockeyförbundets Swehockey används, med samma fungerande parser som version 5.2. Grundserien 2026/27 är konfigurerad. Radardiagrammet jämför tillgängliga mätvärden relativt ligan, inte manuellt inmatade siffror. Matchresultat är de senast publicerade uppgifterna, inte garanterad liveuppdatering. Nästa säsong kräver att rätt Swehockey-grupp konfigureras.

## Matchodds (valfritt)

I Cloudflare: Workers & Pages → shl-insider → Settings → Variables and Secrets (inte Builds → Variables and secrets) → Add. Välj Secret, ange variabelnamn ODDS_API_KEY och själva nyckeln från The Odds API som värde. Välj Deploy. Lägg aldrig nyckeln i GitHub eller i en skärmbild.

Kontrollera /api/health: oddsConfigured ska vara true. I appen: Anpassa → Anslutningar → Matchodds → Testa. Om nyckeln avvisas, kontrollera hos leverantören att den är aktiv, att SHL-marknaden ingår och att kvot finns. Om anslutningen fungerar men det inte finns odds visas ett tomt matchurval med förklaring. Oddsen kan vara fördröjda.

## Test utan API-nyckel

Node.js 22 eller senare rekommenderas. I mappen: npm test (inga paket eller nycklar behövs för testerna). För lokal Worker: npm install, npm run dev.

Sju automatiska tester kontrollerar parser, felaktiga källor, serverrutter, frontendens JavaScript-syntax, version, bild samt oddsdiagnostik med simulerade svar. Dessutom kontrollerades sparade Swehockey-svar med 14 lag och 364 matcher. Ny version har inte körts på produktionsservern eller visuellt verifierats i en webbläsare här.
