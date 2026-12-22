# SHL Insider – lanseringsunderlag, version 7.17 (UTKAST)
Datum: 22 december 2026. Historiskt utkast – se även LANSERING_723.md för aktuell status 23 december 2026. Ej godkänd butiksversion, ej färdig juridisk granskning.

## Integritetspolicy – kontrollera och komplettera före publicering
Ansvarig: [bekräfta utvecklarens namn eller juridiska person]. Kontakt: [separat offentlig SHL Insider-adress, ägaren vill skapa en sådan]. Publicera inte detta utkast som slutlig policy innan ansvar och kontakt har bekräftats.

- Ändamål: hockeyinformation, personliga inställningar, forum, moderering, konton om aktiverade och användarsäkerhet.
- Lokalt: lag, tema, bevakningar/inställningar, lokalt forumsnamn, tidigare sök-/svarsinformation där tillämpligt, och godkänd forumregelversion. En del finns i lokalt webbläsarlager; exakt datainventering inför Data safety.
- Cloudflare Workers och Durable Objects: användarfrågor, nödvändiga tekniska uppgifter, gästidentitetskaka, hashade forumidentiteter, profil, inlägg, grupper, röster, anmälningar, blockeringar, moderering och missbruksbegränsning. Inlägg kan visas offentligt. Verifiera Workers-loggning, olika retentionstider, dataplats och personuppgiftsbiträdesvillkor före lansering.
- Firebase Authentication (ansluten i stängd pilot sedan 22 december): e-post, lösenord, verifiering och återställning behandlas hos tjänsten; autentiseringskakor, kontokoppling och forumdata i Insider. Kontrollera villkor, dataplats, faktisk funktion och personuppgiftsbiträdesavtal innan aktivering. Ingen betalningshantering.
- AI: hockeyfrågan, valt lag och begränsad historik kan behandlas via Cloudflare AI, och OpenAI endast om separat tjänst konfigureras. Frågor bör inte innehålla känsliga uppgifter. Kontrollera leverantörernas lagring och överföringar.
- Externa källor: statistik, nyheter, poddar, videor, logotyper, socialt material, väder och odds. Direkta laddningar/inbäddningar kan lämna anslutningsdata till leverantörer; externa länkar omfattas av respektive utgivares policy. Inventera exakt vilka SDK och direkta anrop den faktiska Android-versionen hanterar.
- Lagring: nuvarande gästprofil och kaka upp till 180 dagar, vissa äldre rapporter rensas efter 90 dagar, innehåll kan finnas kvar tills borttaget. Bekräfta retention för alla tabeller, bearbetningar, loggar och backuper. Fyll i vad som faktiskt gäller, inklusive eventuella motiverade undantag när data måste behållas.
- Radering: egna publika inlägg i forumet; /radera-konto och /#konto är förberedda webbvägar. När konton aktiveras testas permanent radering av konto och tillhörande data på två enheter. Verifiera kompletterande kontaktväg för den som inte kan logga in.
- Rättigheter och rättslig grund: bekräfta ansvarig, ändamål, faktisk behandling, rättslig grund, integritetsrättigheter, eventuell internationell överföring och hur användaren begär registerutdrag, rättelse, radering, invändning eller lämnar klagomål till IMY; anpassa till verksamheten. Ingen exakt lagringstid eller rättslig grund får anges utan kontroll.

## Google Play – butikstext (utkast)
**Appnamn:** SHL Insider (arbetsnamn; förutsätter erforderliga rättigheter och att eventuell förväxlingsrisk är åtgärdad).

**Kort beskrivning:** Hockeynyheter, matcher, statistik och snack om ditt favoritlag.

**Lång beskrivning:**
Följ svensk ishockey med ett personligt hockeycenter. Välj favoritlag för matchinformation, resultat, tabell, laguppställningar och statistik. Hitta nyheter från olika källor, poddar och videor, spara bevakningar och diskutera hockey med andra supportrar. Anpassa appens ljusa eller mörka läge.

SHL Insider är en fristående och inofficiell tjänst under utveckling. Statistik, nyheter och matchinformation kan vara fördröjda och externa källor kan tillfälligt vara otillgängliga.

**Kontroll före publicering:** Verifiera namn och grafik, aktuella rättigheter, funktioner, åldersklassning, Data safety och integritetspolicy. Förbered slutliga skärmbilder när butiksversionen stabiliserats. Utelämna odds från butikstext tills deras tillåtlighet är klarlagd; om odds inte tillåts måste funktionen faktiskt tas bort från den distribuerade versionen, inte bara döljas under granskning. Visa inget påstående om officiellt samarbete. Inga annonser eller premiumlöften som inte finns.

## Rättigheter – inventering och beslut
- SHL, klubbar och Sportality: invänta skriftligt klartecken och kontrollera vilka märken, namn och bilder tillståndet faktiskt omfattar; även ikon, intro och butiksskärmbilder.
- Matchstatistik och spelardata: Swehockey, respektive liga/förbund och övriga dataleverantörer. Utred villkor för kommersiell återpublicering, automatiserad hämtning och caching.
- Nyhetsflöden, arkivsökning, original och utdrag: kontrollera varje utgivares användningsvillkor/rättigheter. En RSS eller en länk innebär inte i sig fri återpubliceringsrätt. Dokumentera tillåtet användningsområde, villkor för AI-behandling och länkning. Övergå till länkkort/källor där återpublicering inte är tillåten; inga betalväggar kringgås.
- Poddar: dokumentera rättigheter för RSS, direkt ljudströmning, tillåtna inbäddningar och varumärken. Om okänt, överväg enbart originallänkar i butiksversionen. Ingen ny nedladdning eller kopiering av ljud införs.
- Odds: kontrollera The Odds API/OddsPapi-avtalen, rätt att vidarevisa värden och källnamn, samt Google Plays regler. Spellänkar borttagna i 7.17, neutral oddsvisning är ännu inte ett godkännandebesked.
- Foton: befintliga källor/CC-licenser finns i THIRD-PARTY-NOTICES.txt; granska alla ytterligare bild-, varumärkes- och personlighetsrättigheter.
- Biljettforum: privatpersoner får annonsera, köpa och sälja egna matchbiljetter i forumet. Följ biljettutgivarens villkor och rekommendera officiell överlåtelse när den finns. Moderator behöver hantera misstänkta annonser. Inga betalningar i tjänsten.
- Utvecklare: besluta kontaktadress, aktiv moderering, dataskydd och ansvar; verifiera Firebase-pilotens kontoflöden och stäng inte upp registrering innan test och policy. Android-projekt finns förberett; signerad AAB senare.

## Moderering – driftrutin som behöver bemannas
Befintlig moderatorvy /moderator: använd en egen lång MODERATOR_SECRET i Worker Secret, aldrig i GitHub eller i vanlig chatt. Utse ansvarig, kontrollera inkomna rapporter regelbundet, prioritera hot och bedrägerier, dokumentera beslut (ta bort, avvisa, stäng av eller återställ), testa blockering/anmälan i verklig drift. Gästkakor kan kringgås, så aktiv moderering och kontobaserat skydd behövs före butikslansering.
