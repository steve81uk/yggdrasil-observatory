# Data points, where they are used, and what to try next

Feeds live in data/feeds.js (window.SKOLL_DATA). Counts are from the 12 Dec 2026 build.

| Key | Shape | Rows | Where it shows up now |
|---|---|---|---|
| quakes | mag, lat, lon, depth, time, place | 437 | quake, earth, Rat friend, Atlas Today, chapter "Fimbulwinter" |
| eonet | category, title, lat, lon, date | 42 | hazards, Atlas Today, chapter "Fimbulwinter" |
| gdacs | type, level, title, country, date, lat, lon, desc | 100 | hazards, Atlas Today |
| fires | lat, lon, ... | 7000 | hazards, Tiger friend |
| gmarine | lat, lon, wave, dir, sst, current, dir | 253 | sea, thalassa, Ox and Snake friends |
| gweather | lat, lon, temp, wind, dir, cloud | many | forecast, earth, Atlas Today |
| space | kp, wind, mag, ovation | live | aurora, links, Dragon friend, chapters "Dragon" and "Bifrost" |
| xray | time, flux | 288 | xray, links, Boar friend |
| cycle, f107 | sunspots, radio flux | 3335 | links, Lion friend, chapter "Sköll" |
| donki | time, id, class, text | 114 | links, Atlas Today |
| alerts | time, code, text | 6 | links, Atlas Today |
| neo, sentry | asteroid close approaches and watch list | 38, 15 | reality, Monkey friend, chapter "Starlight" |
| launches | name, time, pad, status, agency | 12 | voyage, Atlas Today |
| sats | CelesTrak element sets | 1181 | orbit, satview, Dog friend |
| exo | exoplanet catalogue (data/exo.js) | thousands | voyage, Unicorn friend |
| sky | now and hourly cloud, wind, temperature | live | sky, Horse and Sheep friends |
| health, licences | data quality and credits | objects | quality, credits |

## Used on the fewest pages (before this round)
health, licences, alerts, exo, marine, today, donki. The Atlas Today tab now shows one line from each, with its age, so they are visible from the world.

## Ideas not built yet
- Quests driven by feeds: "find the place where the biggest quake of the week hit" with a glowing marker on the minimap.
- Weather in the world: wind speed shakes the trees, cloud cover thickens the sky, Kp above 5 lights the aurora over Midgard.
- A moving Moon in the world sky using the same phase formula as the reader.
- Compare two feeds on one chart (Kp against sunspot number) with the Chain Obelisk as the host page.
- A daily Cosmos Library chapter picked by the date, with a streak.
- Friends' favourite places: each animal remembers where you met it and offers a short quiz about its number.
- Build mode and stone skimming on the 3D water.
