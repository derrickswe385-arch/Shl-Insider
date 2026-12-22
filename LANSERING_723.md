# SHL Insider · lanseringsplan 23 december 2026

Detta är ett utvecklings- och testunderlag, inte en färdig juridisk policy eller Google Play-godkännande. Bevarar befintlig design och alla funktioner. Den aktuella webbversionen är 7.20.

## Medlemskap och administration

- Firebase är anslutet och användaren har bekräftat att det privata pilotkontot fungerar. Pilot har fortsatt en enda godkänd e-postadress; offentlig registrering är inte aktiverad. Gäster kan fortfarande läsa och delta enligt forumets regler. Inga nya Firebase-planer eller betalfunktioner.
- Kontosida har egen forumprofil, verifiering och lösenordsåterställning. Knapp för byte av lösenord skickar återställningsmejl efter att användaren bekräftat. Inga lösenord ska delas i vanlig chatt. E-post ska verifieras hos Firebase; Workern använder HttpOnly/Secure-kakor och serverkontrollerade identiteter.
- Radera konto: en inloggad användare återautentiseras med lösenord och den e-postadress som visades i kontovyn måste stämma. Kontoraderingen rensar eget forumdata och spelrekord i alla rum och raderar sedan Firebase-kontot. Den kan påverka hela trådar inklusive andras svar, vilket visas före bekräftelse. Om ett delsteg misslyckas måste data och konto följas upp; operationen är inte en gemensam transaktion över Firebase och Cloudflare. Kör om vid fel. Testa bara med separat avsett testkonto – inte ägarens fungerande konto.
- Slutför på två fysiska enheter: verifiering, ny inloggning, ändra forumsnamn och kontrollera att inlägg/rekord har samma ägare, utloggning, nytt lösenord och kontroll att det gamla inte fungerar, permanent radering med bekräftelse, kontroll av att ett raderat konto inte kan logga in och att dess post/rekord är borta. Simulerade tester räcker inte för att bekräfta verklig e-postleverans.
- För framtida administration: den separata moderatorvyn `/moderator` är förberedd med kontobaserad åtkomst. Lägg endast in det av ägaren valda kontots verifierade, oföränderliga Firebase UID under `MODERATOR_FIREBASE_UID` när ägaren explicit godkänner aktivering. Ingen e-postadress eller forumsnamn ger automatiskt rättigheter. Den äldre separata `MODERATOR_SECRET`-metoden fungerar om en egen stark nyckel tidigare har konfigurerats; lämna inte ut eller skriv in nycklar i repo. Nuvarande val: **förbered, aktivera inte**.
- Vid aktivering: testa vanlig medlem/gäst och moderator på samma enhet, verifiera att bara rätt konto kan läsa rapporter eller göra beslut, försök anrop från främmande ursprung, kontrollera all-klubb-kön, radering, avstängning och återställning med disponibla testinlägg. Utse ansvarig och rutin för rapporter, biljettbedrägerier, hot/trakasserier; granska alla klubbar/grupper regelbundet. Ingen moderation är bemannad bara för att vyn finns.

## Integritet och Data safety – behöver slutlig kontroll

Kontaktadress har föreslagits av ägaren men ägaren har uttryckligen avböjt att göra den offentlig ännu. Den ska inte stå i repo, skärmbilder, publika sidor eller butikstext. Förbered konfiguration `INSIDER_PRIVACY_CONTACT` och separat kontroll `INSIDER_PUBLISH_CONTACT`, men aktivera inte publicering utan ett nytt godkännande. Bekräfta även vem som är personuppgiftsansvarig, faktiska lagrings-/loggtider, avtal och eventuell internationell behandling. Först därefter slutförs policyn. Se `/integritet` och `/radera-konto` för förberedda webbsidor.

| Funktion | Uppgifter och faktisk disposition som ska kontrolleras | Före lansering |
|---|---|---|
| Medlemskap | E-post, verifiering, konto-ID, autentiseringstoken i säker kaka, Firebase-inloggning och lösenord. E-post visas för den inloggade användaren, inte i forumprofilen. | Verifiera behandling och leverantörsavtal; radering och återställning på realtestkonto. |
| Forum | Eget smeknamn, inlägg, gruppmedlemskap, röster, anmälningar, blockering och avstängning i Cloudflare Durable Objects. Forum kan vara offentligt. | Bekräfta retention, modereringsansvar, kontoradering och rutiner. |
| Straffjakten | Rekord, assist, lag, tid och forumsnamn på topplista; kortlivad omgångsmetadata, klientens händelser valideras på server, träningsrekord lokalt. | Testa rekord/radering och ranking. Ingen betalning. |
| Appinställningar | Favoritlag, färgtema, lokalt sparade bevakningar/inställningar, tidigare besökta lägen, godkännande av forumregler. | Inventera lokallagringen och vilka aviseringar som används. |
| AI | Hockeyfråga, valt lag och begränsat samtalsunderlag, Cloudflare Workers AI samt OpenAI endast om separat tjänst är konfigurerad. | Bekräfta faktiskt aktiva leverantörer, lagring, avtal och innehållslicenser. |
| Anropsskydd | Tekniska anslutningsuppgifter behandlas för säkerhet; kortlivade hashade klient-/kontobaserade begränsningsnycklar, räknare och tidsfönster. | Kontrollera verkliga Workers-, leverantörs- och säkerhetsloggar; ange inte påhittad exakt retention. |
| Externa data och media | Matchdata, rubriker, odds, externa media, poddar, videor, logotyper och res-/väderlänkar. Extern leverantör kan behandla tekniska anslutningsdata vid direkt laddning. | Kontrollera källvillkor, attribution, behörigheter, SDK:er, dataflöden och faktisk funktion i Android-paket. |

## Android och butik

Se `android/README.md` för byggförberedelse, SDK/Gradle, test-APK, osignerad AAB, signering och Digital Asset Links. Kontrollera namn och grafik, rättigheter, innehålls-/åldersklassning, oddsvisning, appåtkomst för granskare, Data safety, fullständig policy och kontoradering. Sätt inte produktionsregistrering till 1 bara för att testa Android. Utkast till butikstext finns i LANSERING_717.md. Ingen publicering till Google Play eller kostnadsförändring genom detta arbete.

Google Play Console: https://play.google.com/console/ . Se aktuella utvecklarkrav, inklusive slutet test om tillämpligt på kontot: https://support.google.com/googleplay/android-developer/answer/14151465 och kontoradering: https://support.google.com/googleplay/android-developer/answer/13327111 .

## Rättigheter

Arbetet ändrar inte innehållskällor eller odds. Följ existerande rättighetsregister RATTIGHETER_718.md och mejlbevakning. Skriftliga klartecken och eventuella licenser, villkor och avgifter är inte slutligt avklarade. Före butikslansering ska användning som inte får ingå avgränsas eller ersättas med tillåten funktion.
