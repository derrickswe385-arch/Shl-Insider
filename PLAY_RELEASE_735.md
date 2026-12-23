# Hockeysurr 7.35 – Snacka hockey
- The existing home chat now sends the last four bounded turns to a working Workers AI model (Mistral). Follow-up questions inherit the relevant club/subject; explicit club names override the chosen favorite.
- Retrieves dated evidence from existing news summaries, public RSS teasers and actual source headlines, plus existing match, table and player-statistics adapters on relevant questions. General hockey questions and clearly labeled analysis are possible without pretending to have new facts or a live web search.
- Straightforward next-match questions use the verified match adapter directly. Source URLs are server-owned and numbered; invalid model citation numbers fall back rather than inventing links.
- Existing protective limits (30 shared model calls/day, per-client rate limit), no new API account or paid web search. Visible useful fallback when AI is unavailable/limited.
- No changes to news list, media, odds, forum, navigation, logos or images; only the home chat and its /api/ask endpoint.
