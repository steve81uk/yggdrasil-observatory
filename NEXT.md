# Next steps (from Perplexity review, 12 Dec 2026)
- Open-Meteo free tier is non-commercial: ads or affiliate links need a paid plan. Donations and grants are fine.
- Candidates: USGS PAGER/ShakeMap impact card, NASA FIRMS fire and smoke, GIBS before/after swipe, GloFAS flood context, per-layer credits panel.
- Aurora verdict already exists (aurora.html); add cloud cover and moon to it.
- Not yet verified: serpent path vs land mask; Mars view needs a visible Earth marker.

## 12 Dec 2026 session note
- Done: sea ships replay, drop-ducks, worldwide outbreak (1,503 cities, hospital incubation, weather), ragnarok card scroll, hazards.html (tsunami, smoke, plastic, dust), six friends (🐾 button in the bar), Wave Buoy in Midgard, credits rows. sw.js v18.
- Next: ash arrival times per city, tsunami with real bathymetry (NOAA ETOPO), more hints in Midgard, 3D render pass, Perplexity/Gemini review of hazards.html.
- Laptop sync is tracked privately, not in this repo.

## 12 Dec 2026, units, lore and daily finds
- core.js: SK.prefs (km or mi, C or F, m or ft and kg, myths all, Norse only or off) saved in localStorage key ygg-prefs. A text converter rewrites visible "km", "km/h", "°C", "m" and "kg" when imperial is chosen. Canvas labels stay metric. Settings button on every nav bar and a "Make it yours" card on the hub.
- Lore module SK.lore and SK.loreHTML: about 20 themes across Norse, Greek, Hindu, Japanese, Maori, Aboriginal, Yoruba, Egyptian and others. Shown in friend cards and in hazards, ragnarok and Midgard find cards. Three new friends: Anansi, Kitsune, Thoth.
- Midgard: landmarks spread by 1.7 times. Daily finds: quake crystals, weather lanterns, wave buoys, exoplanet orbs (lazy data/exo.js). Collection saved as midgard-finds.
- Next: unit toggle for canvas labels, lore on quake.html and aurora.html cards, Midgard biome colour shifts from data, laptop sync, ash arrival times.

## 12 Dec 2026, roadmap 2 and security pass
- All ideas from the four review documents are saved in docs/ROADMAP-2.md. Tick items off there.
- Security: removed the home city from public files (map keys now say England, aurora default is a neutral label). SECURITY.md added. .gitignore extended for keys and env files. Git history still holds the old default city in early commits; a history rewrite needs the owner's approval.
- Shipped slice: --yg design tokens and certainty/provenance classes in core.css, SK.cert, SK.src, SK.prov in core.js, six new companions (Mimir, Tock, Neri, Cirrus, Zyra, Sol), genesis.html 8-bit intro linked from the hub.
- Next: Daily Discovery with companion and experiment, Earth Alive layer explorer with freshness stamps, Thalassa ocean page, Forecast Lab with verification log, Mimir investigation cards, Time Machine, aircraft Greenwich default, Android offline and release build.

## 12 Dec 2026, one world round
- Done: Atlas, wandering zodiac friends with live numbers, 17 new landmarks, Cosmos Library (reader.html), rank and next steps. See docs/ROADMAP-2.md section 23 and docs/DATA-IDEAS.md.
- Next: feed-driven quests, weather and aurora in the world sky, build mode, stone skimming on the 3D water, challenge zones.

## 12 Dec 2026, 3D friends round
- Done: creatures3d.js, menagerie.html, worldfriends.js (3D friends, 14 abilities, build mode). See docs/ROADMAP-2.md section 24.
- Next: feed-driven quests that need an ability, weather and aurora in the world sky, stone skimming on the 3D water, challenge zones, friends' quizzes.

## 12 Dec 2026, World Tree round
- Done: tree.html, worldstate.js, orbit.js, quake filter and tsunami flag in collect.py. See docs/ROADMAP-2.md section 25.
- Next: Tsunami Warning Chain from the tsunami flag, Day-Night Relay, Magnetic Shield, feed-driven Midgard sky, abilities that read the tubes. Needs one CI run before the tsunami flag shows in live data.

- Remaining for the tree: Transpiration Tower, Cavitation Snap and Kp Aurora Compass mini-games; Tsunami Warning Chain; Day-Night Relay; Magnetic Shield; Midgard sky driven by the tubes; friend abilities that read the tubes; a real phone, pad and TV beta test; Android signing (you run docs/ANDROID-SIGNING.md).

## 12 Dec 2026, night: three more chambers
- Done: Aurora Compass, Tsunami Warning Chain, Day-Night Relay, Midgard tube tag. See docs/ROADMAP-2.md section 25d.
- Next: feed-driven Midgard sky, abilities that read the tubes, Atlas links from the tree, real-device beta test (phone, pad, TV) and Android signing (these need you).

## 13 Dec 2026
- Done: closable hints, Friend finder, explorer customiser, Read here sheet, four-part tree tabs. See docs/ROADMAP-2.md 25e.
- Next: 3D mirror preview in the creator, companion outfits beyond one item, more stats on landmark cards, test on a real phone and TV.

## 13 Dec 2026, afternoon
- Done: creator mirror preview, distance and visited line on landmark cards (sw ygg-v37). Midgard sky was already feed-driven.
- Done later: companion can wear a neck item (collar, bandana, bell), a head item (tiny hat, bow, flowers) and a back item (pack, cape) together (sw ygg-v38).
- Done: Daily Discovery shows a day-streak chip kept on the device (sw ygg-v39). Lore already shows on quake and aurora via the page friend.
- Done: Daily quest in the journey log. Live Kp, quakes or seas pick the landmark, a followed friend's ability must be used within 40 steps (sw ygg-v40).
- Done: Magnetic Shield chamber in tree.html (Shue 1997 boundary from live wind, density and Bz; satellites to safe mode; sw ygg-v41). Canvas unit labels were already converted by the fillText wrapper.
- Done: version chip on every page bar (v number, ⟳ when a newer build is published, tap for details and Update now). sw ygg-v42.
- Next: abilities that read the tubes, challenge zones, real phone, pad and TV beta test and Android signing (these two need you). Laptop: use git clone or pull, not hand copying.
