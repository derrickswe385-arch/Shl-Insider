# SHL Insider 5.1

En inofficiell, mobilanpassad hockeyapp för personligt bruk. Färjestad BK är förvalt favoritlag. Appen och serverfunktionerna ligger i samma Worker, så ingen separat webbserver eller installation på mobilen krävs.

## Installera från Android (utan att klistra in kod)

1. Ladda ner ZIP-paketet. Öppna Samsung **Mina filer → Hämtade filer**, tryck på ZIP-filen och välj **Extrahera**. Öppna den extraherade mappen.
2. Logga in på https://github.com och öppna ditt repository `shl-insider` (skapa annars ett privat repo på https://github.com/new; lägg gärna till README så att main-grenen skapas).
3. I repot: **Add file → Upload files**. Välj filerna `worker.js`, `wrangler.jsonc`, `package.json`, `test.mjs`, `README.md` och gärna `app-icon.png`. Lägg dem direkt i repots rot, inte i en undermapp. Ladda inte upp själva ZIP-filen. Om GitHub redan har en README kan den ersättas.
4. Välj **Commit changes** på grenen `main`. Kontrollera att worker.js och wrangler.jsonc syns i repots huvudlista.
5. Öppna https://dash.cloudflare.com → **Workers & Pages → shl-insider → Settings → Builds → Connect**.
6. Välj GitHub, ge Cloudflare åtkomst till just ditt repo och välj `shl-insider`. Produktionsgren: `main`. Root directory: repots rot (tomt eller `/`). Build command: lämna tomt; alternativt `npm test` om du vill köra tester före publicering. Deploy command: `npx wrangler deploy`. Spara. Worker-namnet måste vara `shl-insider` som i konfigurationsfilen.
7. Om inget bygge startar, gör en liten commit i README via GitHub eller använd Cloudflares funktion för att starta om bygget. Vänta tills deployment är lyckad.
8. Tryck **Visit** på din befintliga Worker. Öppna appens URL i Chrome och välj **Lägg till på startskärmen** (eller **Installera app** om webbläsaren erbjuder det).

Officiell guide: https://developers.cloudflare.com/workers/ci-cd/builds/

## Testa utan API-nyckel efter publicering

Under Anpassa → Anslutningar finns testknappar.
- `/api/health`: ska visa version 5.1, aktuell säsong och om odds är konfigurerade.
- `/api/table`: försöker hämta SHL:s tabell via servern. HTTP 403 innebär att SHL inte tillåter anropet från den miljön; ett formatfel betyder att svaret inte kunde tolkas. Inga påhittade värden används.
- `/api/games`: samma princip för matcher och resultat.
- `/api/news?q=Färjestad`: nyhetsflöde i XML, utan nyckel. SVT:s RSS hämtas också separat.
- `/api/odds`: ska visa configured=false tills en nyckel lagts till. Det hindrar inte övriga delar.

## Valfria odds

The Odds API stöder SHL. Skapa en egen API-nyckel om du vill ansluta tjänsten.
https://the-odds-api.com/sports/shl-odds.html
I Cloudflare, välj Workerns **Settings → Variables and Secrets → Add**. Skapa en *Secret* med namnet `ODDS_API_KEY` och nyckeln som värde. Publicera ändringen. Nyckeln ska aldrig klistras i GitHub, worker.js, chatten eller frontend.
Odds visas för valt lag, tillsammans med datakällans tidsstämplar. Data kan vara fördröjd och kvoter kan begränsa uppdateringar. Appen begär uppdatering varannan minut när startsidan är synlig, med begärd servercache på fem minuter för odds. Den är inte avsedd för spelrekommendationer. En publikt åtkomlig Worker med oddsnyckel kan belasta din kvot; lägg till åtkomstkontroll innan större publik användning.

## Vad ingår och vad återstår?

- Personligt favoritlag, nyhetskategorier, tidsfilter, sökning och sparade bevakningar (lokalt på enheten).
- Matchcenter med senaste och kommande matcher från SHL:s dokumenterade men inofficiella webb-API; endast grundserien.
- Automatisk lagjämförelse med radar, baserat på tabellvärden (poäng, mål, insläppta mål, måldifferens och vinster per match). Relativ min/max-skala över tillgängliga lag. Ingen manuell inmatning. Statistik är villkorad av faktisk åtkomst och korrekt payload.
- Traditionell SHL-tabell. Avancerade mått såsom xG, powerplay, boxplay och spelarstatistik kräver ytterligare verifierade dataanslutningar.
- Nyhetsläsare med tillgänglig text från flödena. SVT Sport ger vissa ingresser; för SVT-länkar kan appen försöka visa originalet i en inbäddad vy om sajten tillåter det. Google News RSS innehåller ofta bara en rubrik. Hela artiklar kan inte garanteras; ingen betalvägg eller teknisk blockering kringgås. AI-sammanfattning är inte ansluten.
- Supporterflöde: sökbara matchreaktioner i medier samt sparade länkar till Facebook-grupper. Ingen automatisk hämtning/rankning av Facebook-inlägg (åtkomst saknas).
- Exakt senaste genererade appikon, både inbyggd i Worker och separat PNG i paketet. Ingen officiell koppling till SHL eller klubbarna. Kontrollera rättigheter till namn, klubbmärken och spelaravbildningar före publik distribution eller Google Play-publicering.
- Ingen offline-datacache eller pushnotiser. All extern information kräver anslutning.

## Testresultat (20 december 2026)

- Node.js: 6 automatiska tester godkända: tabelltolkning, noll i matchresultat, okänd data, Worker-startsidans JavaScript-syntax + exakt ikonhash, odds utan nyckel och mockade API-anrop inklusive HTTP-fel.
- Live HTTP-kontroller från utvecklingsmiljön: Google News RSS 200; SVT Sport RSS 200; SHL tabell 403; SHL matchschema 403. SHL-data och liveodds har därför **inte** verifierats. Cloudflare-deployment och faktisk Android-rendering har inte testats.
- Testvärden finns endast i test.mjs och används aldrig i appen.
- Ingen extern API-nyckel finns i paketet.

## Utveckla på dator

Node 22+ rekommenderas.
```sh
npm install
npm test
npm run dev
# För egen publicering med Wrangler:
npm run deploy
```

Referenser:
- https://py.sportsdataverse.org/docs/shl/reference/shl/other
- https://py.sportsdataverse.org/docs/shl/reference/shl/other-2
- https://developers.cloudflare.com/workers/ci-cd/builds/
- https://the-odds-api.com/sports/shl-odds.html
Version 5.1
