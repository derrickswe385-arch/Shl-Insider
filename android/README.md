# Android · förberedelse (inte en signerad eller testad butiksversion)

Appen öppnar den befintliga webbappen som Trusted Web Activity (TWA) genom Android Browser Helper. Samma backend, konton, innehåll och design; vanliga koduppdateringar på Cloudflare behöver därför inte en ny AAB. Android-specifika förändringar måste fortfarande byggas och distribueras på nytt. En kompatibel webbläsare krävs; innan domänverifiering visas webbläsarens adressfält. Ingen osäker kringgång av verifieringen. Webbaviseringar fungerar bara där webbläsaren stöder dem; native push/aviseringar i bakgrunden har inte byggts.

## Bygg/test (Android Studio eller Gradle)

GitHub Actions-workflowet (`Hockey Insider Play – kandidatbygge`) skapar test-APK och osignerad AAB som artefakter i sju dagar. Befintliga automatiska byggtriggers är kvar; workflowet har endast läsrättighet till repo och saknar publiceringsnycklar. Emulatorn körs vid manuellt startat test med startup_smoke eller en uttryckligt markerad commit [android-smoke]. Starta endast inom godkänd byggminutskostnad. Byggsteget validerar APK/AAB och debug-signatur, kör Android-lint och kan testa start och omstart på en API 35-emulator. Emulatorn verifierar inte hela webbappens innehåll eller alla telefoner.

1. Installera Android SDK Platform 36 och Build Tools 35.0.0, JDK 17 och Gradle 8.13 från officiella källor. Öppna `android/` som projekt i Android Studio. Projektet har AGP 8.13.2, Android Browser Helper 2.8.0 och targetSdk 36. Runnern i utvecklingsmiljön saknar Android SDK/Gradle; se resultatet från den specifika GitHub Actions-körningen för bygg- och teststatus.
2. Kör `gradle :app:assembleDebug` från `android/` för en test-APK (`app/build/outputs/apk/debug/app-debug.apk`). Paketet har suffix `.dev` för att inte konkurrera med butiksversionen. Testa på fysisk Android, företrädesvis med Chrome. Ingen signing-nyckel levereras eller skapas.
3. Kör `gradle :app:bundleRelease` för en **osignerad** AAB (`app/build/outputs/bundle/release/app-release.aab`). Använd Android Studios Generate Signed Bundle/APK för en verklig uppladdningsnyckel, som ägaren skapar och sparar privat. Signera och ladda inte upp innan rättigheter, integritet och testkonton är genomgångna. Kontrollera alltid aktuella Google Play-krav.
4. Paketnamn `se.hockeyinsider.app`, appnamn Hockeysurr, version 7.36.2, versionCode 11. Behåll paket-ID för Play-uppladdningen; versionCode måste höjas för senare Android-byggen.
5. Efter Play App Signing: verifiera korrekt app-signeringens **SHA-256-fingeravtryck** i Play Console (inte upload-nyckeln), konfigurera `ANDROID_RELEASE_CERT_SHA256` i Worker Variables. `/.well-known/assetlinks.json` är avsiktligt 404 tills ett giltigt certifikatfingeravtryck konfigurerats. Verifiera Digital Asset Links och fullskärmsupplevelsen. Lita inte på debugcertifikat eller annat certifikat på produktionsdomänen.
6. Testa inloggning på två enheter, verifierings- och återställningsmejl, konto-/forumprofil, radering av ett avsett testkonto, forum, poddar/video, spel/topplista, in-/utlänkar och systemnära bakåtknapp, delning, mörkt läge, offline/felmeddelanden och tillgänglighet på minst två Android-versioner. Kontrollera också att moderatorvyn är låst för vanliga konton, och att samtliga skärmar fungerar när en extern källa är otillgänglig. Första Android-bygget ska inte lämnas in för distribution utan dessa tester.

Ingen ny tillgång till kamera, mikrofon, plats, kontakter eller filer begärs av skalet. Anslutningarna och webbkakorna hanteras av kompatibel webbläsare. Data safety måste omfatta hela den inbäddade webbtjänstens faktiska behandling, inte bara det lilla Android-skalet.

### Dokumentation
- https://developer.chrome.com/docs/android/trusted-web-activity/
- https://github.com/GoogleChrome/android-browser-helper
- https://developer.android.com/google/play/requirements/target-sdk
- https://developer.android.com/build/releases/agp-8-13-0-release-notes
- https://developer.android.com/studio/publish/app-signing

## Medlemskap vid sluten beta

FIREBASE_PILOT_EMAIL och FIREBASE_PILOT_EMAIL_SECOND behåller befintliga testkonton. Lägg vid behov till upp till 48 andra verkliga testares verifierade e-postadresser som en komma- eller radseparerad Worker Secret FIREBASE_BETA_EMAILS. Lämna FIREBASE_PUBLIC_ACCOUNTS avstängd. Inga adresser eller lösenord ska hamna i GitHub. Simulerade samtidiga inloggningar är inte ett verkligt belastningstest; kontrollera Firebase-planens kvoter och gemensamma IP-gränser innan större testomgångar. Betalmedlemskap aktiveras inte.
