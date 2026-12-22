# SHL Insider 7.18 – rättighetsregister och kontaktutkast
**22 december 2026. Internt arbetsunderlag, ej juridiskt godkännande. Inget nytt mejl har skickats.**

Appen: https://shl-insider.derrickswe385.workers.dev/ . Appen är fristående och under utveckling; en framtida butiksversion kan vara kommersiell. Tillstånd behöver omfatta faktisk behandling och funktion, inte bara ett allmänt godkännande av länkar. Spara avtal/svar, rättighetsinnehavare, omfattning, attribution, eventuella avgifter, giltighet, återkallelse och kontakt. Skicka inte hemliga nycklar eller användardata.

## 1. Källor och prioritering

| Källa i appen | Användning idag | Kontakt/underlag | Status/åtgärd |
|---|---|---|---|
| SHL, klubbar, Sportality/Statnet | Namn, märken, officiella artiklar, grafik, detaljerad spelarstatistik | Befintlig mejltråd med Peter Allvin, SHL | Väntar på svar om varumärken. Be separat om rättigheter för data, logotyper i app/butik och klubbmaterial; vem äger respektive rätt? |
| Svenska Ishockeyförbundet (stats.swehockey.se) | Spelschema, tabell, resultat, laguppställningar och statistik | [Officiell kontakt](https://swehockey.se/svensk-ishockey/kontakt/) · info@swehockey.se | Utkast A. Begär visnings- och inhämtningsvillkor och officiell datafeed. |
| HockeyNews | RSS, sökarkiv, rubriker och utdrag | [Om HockeyNews](https://hockeynews.se/om-hockeynews) · redaktion@hockeynews.se | Utkast B |
| Hockeysverige | RSS, rubriker och utdrag | [Kontakta oss](https://hockeysverige.se/kontakta-oss/) · redaktionen@hockeysverige.se | Utkast B |
| Hockeyresultat | RSS, rubriker och utdrag | [Om oss](https://hockeyresultat.se/om-oss/) · info@sportnyhet.com | Utkast B |
| Hockeybladet | RSS, rubriker och utdrag | [Tipsa oss](https://hockeybladet.nu/tipsa-oss/) · silly@hockeybladet.nu (tipsadress, be om rätt kontakt) | Utkast B |
| Värmlands Folkblad | RSS, rubriker och utdrag; VF Hockey | VF:s officiella kontaktväg/NWT-gruppen; adress inte verifierad | Utkast B och C |
| NWT | RSS, rubriker och utdrag | [Redaktionell kontakt](https://kundservice.nwt.se/fragor-och-svar/redaktionellt/var-skickar-jag-in-insandare/) · redaktion@nwt.se | Utkast B |
| SVT Sport | Hockey-RSS, rubriker och utdrag | [Kontakta SVT Sport](https://www.svt.se/sport/artikel/sa-kontaktar-du-svt-sport) · svtsport@svt.se | Utkast B |
| Sportbladet/Aftonbladet | Hockey-RSS, rubriker och utdrag; extra poddflöde | [Om Sportbladet](https://www.aftonbladet.se/a/zpKAO/om-sportbladet), [kontakt](https://support.aftonbladet.se/) | Be om licensansvarig, utkast B och C |
| Sveriges Radio | RSS-program 179, rubriker och utdrag | [Kontakta SR](https://om.sverigesradio.se/kontakta-oss), [förändringar av SR:s öppna API](https://www.sverigesradio.se/artikel/sveriges-radios-oppna-api-avvecklas) | Utkast B. SR anger att öppna API:t avvecklas; verifiera framtida RSS-adress och villkor. Ingen feed ändrad i 7.18. |
| Google News, Bing News | Sök/RSS | Officiell tjänste- och användningsvillkorskontroll, ursprungsutgivare | Utred separat. Sökresultat innebär inte rätt att kopiera utgivarens innehåll. |
| Klubbarnas egna arkiv/RSS | Direkt klubbnytt, artikelsökning, utdrag, AI-frågor | Officiella klubbsajter: farjestadbk.se, brynas.se, frolundahockey.com, luleahockey.se, skellefteaaik.se, roglebk.se, vaxjolakers.se, orebrohockey.se, timraik.se, malmoredhawks.com, lhc.eu, hv71.se, difhockey.se, bjorkloven.com | Be SHL samordna. Om inte gemensamt tillstånd finns, utkast B till respektive klubb. |
| The Odds API | Neutral visning av oddsvärden, när nyckeln är ansluten | [Villkor](https://the-odds-api.com/terms-and-conditions.html) · team@the-odds-api.com | Villkoren medger integrering i kommersiella användargränssnitt, men begränsar fristående spridning av rådata. Bekräfta vår JSON-endpoint till appen, kvot och visningsvillkor. Utkast D. |
| OddsPapi | Reservleverantör (inte ansluten vid kontroll) | [Villkor](https://oddspapi.io/us/legal/terms) · officiell kontaktväg via webbplatsen | Bekräfta appvisning och att rådata inte vidareförmedlas som en självständig tjänst. Utkast D, anpassat. |
| Poddar | RSS-metadata och direkt strömning från enclosure-länk i spelaren | Individuell utgivare, se register nedan | Utkast C. Publiceringsplattformen är inte nödvändigtvis rättighetsinnehavaren. |
| YouTube, Meta, Bluesky/Mastodon | Officiella kanaler, inbäddade klipp och sociala länkar/flöden | Respektive plattforms officiella API-/inbäddningsvillkor samt upphovsrättsinnehavare | Kontrollera inbäddning, appdistribution, caching, källmärkning och eventuella nya begränsningar. Ingen ny nedladdningsfunktion. |
| Open-Meteo och MET Norway | Arenaväder | Respektive tjänsts officiella licens- och planvillkor | Kontrollera kommersiellt användningsområde, attribution och abonnemang. |
| Fotografier | Intro, matchbilder, snabbval | THIRD-PARTY-NOTICES.txt och appens fotokrediter | Kontrollera varje licens, ändringar och attribution; separat kontroll för märken/personer. |

Alla källors rättigheter och avtal är ännu inte slutligt granskade. Ingen källfunktion har tagits bort i 7.18. Om uttryckligt tillstånd saknas inför butikslansering, välj efter bedömning begränsade länkkort/originalspelare i stället för otillåten återpublicering. Ingen kringgång av betalväggar. För AI: begär specifikt rätt att behandla underlag och visa självständigt formulerade källbelagda sammanfattningar; begränsa utdrag om tillstånd saknas. Kontrollera Google Plays oddsregler separat även om dataleverantören godkänner visning.

### Poddregister – de 18 flödena i koden

| Lag/grupp | RSS-flöde (identifierare) |
|---|---|
| FBK | https://feed.pod.space/nedslappfarjestad |
| FBK | https://feed.pod.space/vfhockey |
| BIF | https://feed.pod.space/nedslappbrynas |
| FRÖ | https://feeds.acast.com/public/shows/66e180b0f684e0b7598c7de6 |
| LHF | https://feed.pod.space/ingethalvvags |
| SKE | https://feed.pod.space/snacketpaschtaan |
| RBK | https://feed.pod.space/roglepodden |
| VÄX | https://feed.pod.space/lakerspodden |
| ÖHK | https://feed.pod.space/nedslapporebro |
| TIK | https://feed.pod.space/nedslapptimra |
| MIF | https://feed.pod.space/redhawkspodden |
| LHC | https://feed.pod.space/paandrasidanan |
| LHC | https://anchor.fm/s/6a71f3e4/podcast/rss |
| HV71 | https://feed.pod.space/nedslapphv71 |
| DIF | https://feed.pod.space/difnews |
| IFB | https://rss.libsyn.com/shows/486924/destinations/4703878.xml |
| Extra | https://feeds.acast.com/public/shows/61e686d28ed56f0012193bd5 |
| Extra | https://podcast.stream.schibsted.media/ab/1168?podcast |

Bekräfta aktuell poddtitel, producent och rättighetskontakt i officiell feed/programwebbplats före utskick. Samordna flera poddar per utgivare när det går.

## 2. Mejlautkast (oskickade)

### A – Svenska Ishockeyförbundet
Till: info@swehockey.se  
Ämne: Förfrågan om match- och statistikdata i SHL Insider

Hej!

Jag utvecklar SHL Insider, en fristående hockeyapp där supportrar kan följa sitt lag. Appen är under utveckling inför en eventuell publicering på Google Play, med möjlighet till framtida kommersiell användning.

Jag använder idag offentligt tillgängliga uppgifter från stats.swehockey.se för bland annat spelschema, resultat, tabell, laguppställningar och spelarstatistik. Jag skulle vilja säkerställa att appens användning är tillåten, även automatisk inhämtning och tillfällig caching av uppgifterna.

Finns det en licens eller ett officiellt API/dataflöde för sådan användning? Vilka uppgifter får visas i appen, hur vill ni att källan anges och finns det kostnader, begränsningar eller delar som kräver tillstånd från SHL eller annan leverantör?

Jag visar gärna appen och fler exempel: https://shl-insider.derrickswe385.workers.dev/

Tack på förhand!

Med vänlig hälsning  
Johannes Hägg

### B – nyhetsutgivare/klubb (en kopia per utgivare)
Till: respektive verifierad adress ovan  
Ämne: Förfrågan om nyhetsvisning och länkning i SHL Insider

Hej!

Jag utvecklar SHL Insider, en fristående hockeyapp som samlar information om användarens favoritlag. Målet är att göra det lättare för supportrar att upptäcka era nyheter och klicka vidare till originalartikeln hos er.

Jag vill försäkra mig om att vi följer era villkor inför en eventuell publicering på Google Play och framtida kommersiell användning. Skulle ni kunna ange vilka delar av följande som är tillåtna, och eventuella avgifter eller begränsningar?

- Visning av artikelrubrik, datum, tydlig källangivelse och länk till originalet.
- Eventuellt ett kort utdrag från ert RSS-flöde, samt automatiserad hämtning och temporär caching.
- Bearbetning av tillåtet artikelunderlag för korta AI-svar med källhänvisningar och egna formuleringar.

Jag avser inte att återpublicera hela artiklar eller kringgå betalväggar. Om ni föredrar enbart rubriker och länkar kan appen anpassas. Jag tar gärna emot information om godkända flöden, gränser och den person som ansvarar för sådana rättigheter.

Appen finns här: https://shl-insider.derrickswe385.workers.dev/

Med vänlig hälsning  
Johannes Hägg

### C – poddproducent/rättighetsinnehavare
Ämne: Tillstånd för poddvisning och uppspelning i SHL Insider

Hej!

Jag utvecklar hockeyappen SHL Insider och vill gärna göra det enkelt för supportrar att hitta och lyssna på er podd. Appen kan komma att publiceras på Google Play och bli kommersiell.

I appens mediasida hämtas idag uppgifter från publika poddflöden och ljudet strömmas från den ursprungliga ljudadressen. Jag vill gärna kontrollera med er om vi får visa poddens namn, avsnittstitel, datum, längd och länk, samt spela upp ljudet direkt från ert RSS-flöde i appen. Ljudet ska inte kopieras eller laddas upp till en egen server.

Har ni krav på attribution, statistik/annonser, godkänd inbäddning eller vilka funktioner vi får erbjuda? Om direkt uppspelning inte är tillåten, finns en officiell spelare eller föredrar ni att vi bara länkar till er egen sida?

Här är appen: https://shl-insider.derrickswe385.workers.dev/

Med vänlig hälsning  
Johannes Hägg

### D – The Odds API
To: team@the-odds-api.com  
Subject: Clarification of display rights and usage limits for hockey fan app

Hello,

I am developing an independent Swedish ice hockey fan app, SHL Insider, which may be published on Google Play and monetized in the future. The app displays pre-match odds from multiple bookmakers as information, without links to bookmakers or betting functionality. It does not sell an odds data feed.

We retrieve odds on the server, cache the result briefly (normally 5 minutes, 1 minute near a match), and serve the data through a same-origin JSON endpoint for the app's visual match cards. Could you confirm whether this implementation is permissible under your current terms, including commercial display, bookmaker names, caching, and the app-facing endpoint? If you require changes to the endpoint, please let me know.

I am also adding application-side cost safeguards. Could you clarify which calls consume plan credits, how regions and markets affect billing, and how to set a suitable daily and monthly cap for my plan? I would like to avoid unexpected charges.

App: https://shl-insider.derrickswe385.workers.dev/

Kind regards,  
Johannes Hägg

For OddsPapi: adapt the provider name and caching to the actual alternative setup (fixture list and individual fixture odds, cached for 24 hours normally, 6 hours when no events have odds); request that provider's approved delivery model and plan limits. Do not send until the correct contact has been verified.

## 3. Next steps
1. Confirm recipients and send A and separate B messages to verified editorial contacts; coordinate SHL/club rights through the existing conversation.
2. Confirm current podd titles/producers; group and send C only to rights holders.
3. Confirm odds plan allowance and written interpretation of delivery using D. Set monthly requests if suitable; application limits are not a monetary guarantee.
4. Save replies and revise the source-specific implementation only where necessary. Finish private contact address, controller identity, active moderation, account setup, privacy policy and store checklist before packaging. See LANSERING_717.md.
