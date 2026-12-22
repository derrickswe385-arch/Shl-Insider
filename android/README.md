# Android · förberedelse (inte en signerad eller testad butiksversion)

Appen öppnar den befintliga webbappen som Trusted Web Activity (TWA) genom Android Browser Helper. Samma backend, konton, innehåll och design; vanliga koduppdateringar på Cloudflare behöver därför inte en ny AAB. Android-specifika förändringar måste fortfarande byggas och distribueras på nytt. En kompatibel webbläsare krävs; innan domänverifiering visas webbläsarens adressfält. Ingen osäker kringgång av verifieringen. Webbaviseringar fungerar bara där webbläsaren stöder dem; native push/aviseringar i bakgrunden har inte byggts.

## Bygg/test (Android Studio eller Gradle)

Det finns också ett förberett manuellt GitHub Actions-workflow (`Android – manuellt testbygge`) som skapar test-APK och osignerad AAB som artefakter i sju dagar. Det körs inte automatiskt, har endast läsrättighet till repo och saknar publiceringsnycklar. Starta det först efter godkännande av eventuell byggminutskostnad.

1. Installera Android SDK Platform 36 och Build Tools 35.0.0, JDK 17 och Gradle 8.13 från officiella källor. Öppna `android/` som projekt i Android Studio. Projektet har AGP 8.13.2, Android Browser Helper 2.8.0 och targetSdk 36. Runnern här saknar Android SDK/Gradle; bygget är inte verifierat ännu.
2. Kör `gradle :app:assembleDebug` från `android/` för en test-APK (`app/build/outputs/apk/debug/app-debug.apk`). Paketet har suffix `.dev` för att inte konkurrera med butiksversionen. Testa på fysisk Android, företrädesvis med Chrome. Ingen signing-nyckel levereras eller skapas.
3. Kör `gradle :app:bundleRelease` för en **osignerad** AAB (`app/build/outputs/bundle/release/app-release.aab`). Använd Android Studios Generate Signed Bundle/APK för en verklig uppladdningsnyckel, som ägaren skapar och sparar privat. Signera och ladda inte upp innan rättigheter, integritet och testkonton är genomgångna. Kontrollera alltid aktuella Google Play-krav.
4. Paketnamn `se.shlinsider.app` och appnamn/ikon är preliminära tills namn/rättigheter och tillgänglighet bekräftas. Ändra paket-ID innan första Play-uppladdningen om det behövs; därefter är paket-ID låst. Version code måste höjas för senare Android-byggen.
5. Efter Play App Signing: verifiera korrekt app-signeringens **SHA-256-fingeravtryck** i Play Console (inte upload-nyckeln), konfigurera `ANDROID_RELEASE_CERT_SHA256` i Worker Variables. `/.well-known/assetlinks.json` är avsiktligt 404 tills ett giltigt certifikatfingeravtryck konfigurerats. Verifiera Digital Asset Links och fullskärmsupplevelsen. Lita inte på debugcertifikat eller annat certifikat på produktionsdomänen.
6. Testa inloggning på två enheter, verifierings- och återställningsmejl, konto-/forumprofil, radering av ett avsett testkonto, forum, poddar/video, spel/topplista, in-/utlänkar och systemnära bakåtknapp, delning, mörkt läge, offline/felmeddelanden och tillgänglighet på minst två Android-versioner. Kontrollera också att moderatorvyn är låst för vanliga konton, och att samtliga skärmar fungerar när en extern källa är otillgänglig. Första Android-bygget ska inte lämnas in för distribution utan dessa tester.

Ingen ny tillgång till kamera, mikrofon, plats, kontakter eller filer begärs av skalet. Anslutningarna och webbkakorna hanteras av kompatibel webbläsare. Data safety måste omfatta hela den inbäddade webbtjänstens faktiska behandling, inte bara det lilla Android-skalet.

### Dokumentation
- https://developer.chrome.com/docs/android/trusted-web-activity/
- https://github.com/GoogleChrome/android-browser-helper
- https://developer.android.com/google/play/requirements/target-sdk
- https://developer.android.com/build/releases/agp-8-13-0-release-notes
- https://developer.android.com/studio/publish/app-signing
