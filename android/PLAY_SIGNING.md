# Hockeysurr 7.36.2 – signering och intern Play-testning

Paket: **se.hockeyinsider.app**, versionCode **11**, versionName **7.36.2**, targetSdk **36**. Detta paket är en ny app om den aldrig registrerats tidigare. Bekräfta paket-ID i Play Console före uppladdningen; det är inte samma ID som originalet.

1. Driftsätt endast grenen `release/hockey-insider-play` till Cloudflare Worker `hockey-insider-play`. Välj antingen Cloudflare Git integration med den grenen som production branch eller manuella arbetsflödet Deploy Hockey Insider Play. Vid GitHub Actions behövs ägarens `CLOUDFLARE_API_TOKEN` och `CLOUDFLARE_ACCOUNT_ID` som **GitHub Secrets**, aldrig i koden eller chatten. Kontrollera att https://hockey-insider-play.derrickswe385.workers.dev/ och /api/health faktiskt fungerar före installation.
2. Hämta senaste Android-artefakten från GitHub Actions på releasegrenen. Kontrollera att versionCode är 11. ZIP-filen innehåller en debug-APK för enhetstest (separat .dev-paket) och ett **osignerat release-AAB**. APK:n är inte avsedd för Play-uppladdning.
3. Använd befintlig uppladdningsnyckel om appen redan registrerats. För en helt ny app kan du skapa en separat upload key i Android Studio (Build → Generate Signed Bundle / APK → Android App Bundle → Create new). För det redan byggda osignerade AAB-paketet kan ägaren använda Java JDK lokalt:
   
   ```bash
   # Endast om du INTE redan har en upload key:
   keytool -genkeypair -v -keystore hockey-insider-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   # Signera den byggda filen, lösenord efterfrågas lokalt:
   jarsigner -keystore hockey-insider-upload.jks -signedjar Hockeysurr-7.36.2-signed.aab app-release.aab upload
   jarsigner -verify -verbose -certs Hockeysurr-7.36.2-signed.aab
   ```
   
   Spara och säkerhetskopiera nyckeln och lösenorden privat. Lägg dem inte i GitHub, i ChatGPT eller bland APK-filer. Skapa inte en ny nyckel om en befintlig registrerad nyckel ska användas.
4. I Play Console, skapa appen om det behövs, aktivera Play App Signing, ladda upp det **signerade** AAB-paketet till internt test. Använd det SHA-256-fingeravtryck som Play Console visar för appens signeringscertifikat (inte nödvändigtvis upload key) som Worker-variabel `ANDROID_RELEASE_CERT_SHA256`: 32 kolonseparerade hexpar. Bekräfta att /.well-known/assetlinks.json innehåller rätt paket och fingeravtryck. Det möjliggör verifierad Trusted Web Activity utan adressfält i den Play-signerade appen.
5. Installera via intern testlänk och prova lansering, nyheter, tillbaka-knappen, spel, forum, konton, moderering, radering, tillgänglighet och nätverksfel. Godkänn inte produktionspublicering innan bilders rättigheter, nyheter, statistik, integritetspolicy, Data safety, målgrupp och övriga Play-krav har kontrollerats. Den gamla Worker-adressen ska inte ändras.

Officiell vägledning: https://developer.android.com/studio/publish/app-signing och https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/
