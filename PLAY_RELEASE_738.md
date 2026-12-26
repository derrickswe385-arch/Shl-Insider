# Hockeysurr beta 7.38.0 – kompaktare startsida och matchlive

- Introt finns kvar. En ljusslinga går ett varv runt klubbmärket efter introt; användarens val sparas och dialogen stängs efter ett tryck eller tryck utanför. Även tangentbord och minskad rörelse stöds.
- Sökfältet och källhänvisningarna tar mindre plats, nästa match har egen rad. Hockeytelegram sorterar de mottagna publicerade inläggen efter datum, senaste först.
- Befintliga Swehockey-betaanslutningen används. Dagens matchlista ger match-ID före slutresultatet; matchrapporterna ger faktiska mål, klocka, period, periodslut och slutresultat. Aktuell match kontrolleras var 25:e sekund i en öppen app. Matchrapporten kan vara fördröjd och okänd eller gammal status visas inte som live. Ingen ny oddskvot eller betaltjänst.
- Skitbraket öppnas under bekräftad periodpaus och stänger för nya kommentarer när spel återupptas; slutresultatets befintliga tio-minutersfönster behålls. Servern verifierar match och status, inte klientens uppgifter. Befintliga forumprofiler, konton, moderering och sparade matchkommentarer behålls. Ingen ändring av Firebase eller Google Play Console.
- Matchrapport 26 december verifierade fälten "1st period" respektive "1st period ended". Testsviten kontrollerar en match med 0–0, spel, periodpaus, slut, inaktuella uppgifter och serverbaserad behörighet utan att skriva i det publika forumet.

7.38.1: källans HTML-kodade svenska bokstäver avkodas också före jämförelse av lagnamnen. En ofullständig SHL-tabell betraktas inte som en tom matchdag.
