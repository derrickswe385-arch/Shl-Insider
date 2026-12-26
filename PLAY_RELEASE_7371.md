# Hockeysurr 7.37.1 – intro och kontopilot

- Återställer befintlig välkomstanimation. Första lagvalet visas efter animationen och stängs direkt vid val av lag; återkommande användare behåller sitt val. Reducerad rörelse respekteras.
- Behåller Visa/Dölj lösenord. Medlemskapets namn och bild är anpassade till Hockeysurr.
- Serialiserar kontobegäranden för att förhindra att försenade sessionssvar skriver över nya cookies. Begränsar kontobegäran till 4096 byte innan hela innehållet buffras. Driftstatus visar kontoläge och forumkonfiguration utan att avslöja uppgifter.
- Firebase är återanslutet i Cloudflare-betan som sluten pilot för exakt de två tidigare godkända kontona. Inga nya behörigheter, inga nya moderatorer, ingen öppen registrering och inga betaltjänster. Konton använder samma Firebase-projekt, men beta-forumets lagring är separat; inga gamla forumdata har kopierats. Radering av ett Firebase-konto gäller den gemensamma identiteten: samordnad radering av äldre forumdata över båda miljöerna måste hanteras före offentlig lansering.
- 181 lokala automatiserade tester godkända, inklusive autentisering med simulerad Firebase och verklig SQLite-forumlagring i betarutten, sessioner på flera enheter, blockerad extern registrering och introsekvens.
