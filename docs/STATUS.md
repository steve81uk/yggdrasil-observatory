
## Restart note, 12 Dec 2026 (World Tree)
- Built tree.html, worldstate.js, orbit.js; wired nav (Play group), Midgard landmark (8,4), sw.js ygg-v31, credits rows. collect.py quake filter and tsunami flag take effect on the next CI run.
- Tests: node checks on orbit and worldstate (26 passes), Playwright on tree.html at 412 and 1280 with no page errors, all five chambers exercised with the clock stepped.
- To resume: git pull, run tests/smoke.py and tests/visual.py, then pick from NEXT.md.

## Restart note, 12 Dec 2026 (night, chambers)
- Added three chambers to tree.html (Aurora Compass, Tsunami Chain, Day-Night Relay), the Midgard tube tag in world.html, sw.js ygg-v32. data/land.js now loads on tree.html.
- Tests: node wstest 26 passes; Playwright scripts for each chamber with the clock stepped (no page errors); smoke and visual refreshed.
- To resume: git pull, check CI for the latest push, run tests/smoke.py and tests/visual.py, then pick from NEXT.md.

## Restart note, 13 Dec 2026 (explorer and tabs)
- world.html: closable hint boxes, arrow fix, Friend button, explorer customiser, reader sheet. worldfriends.js: findFriend. core.js: embed mode for nav. core.css: toast close. tree.html: four part groups. sw.js ygg-v33.
- Tests: node wstest 26 passes; Playwright on world (custom look, two variants, hint close, friend toast) and tree (group switching) with no page errors; smoke and visual refreshed.
- To resume: git pull, check CI, then pick from NEXT.md.

## Restart note, 13 Dec 2026 (refresh reliability)
- Scheduled data refresh had stopped after 01:15 UTC (GitHub drops some scheduled runs), so the site showed 12 h old data. Ran a manual dispatch (REST: gh api -X POST repos/OWNER/REPO/actions/workflows/pages.yml/dispatches -f ref=main; plain gh workflow run fails here because it uses GraphQL).
- pages.yml: cron now 11,31,51 past each hour, queue instead of cancel, layout check skipped on scheduled runs. core.js: pages older than 2 h ask for a newer feeds.js and reload once. sw.js ygg-v34.

## Restart note, 13 Dec 2026 (service worker fix)
- Found: sw.js listed data/astronomy.js twice, so cache.addAll rejected and the service worker never installed (checked with Playwright: installing then redundant). Install now adds files one by one and skips failures (sw.js ygg-v36).
- Pages, scripts and styles are now network first (6 s timeout, then the saved copy), so a new push shows on the next open. big vendor/ and data/ files stay cache first. core.js reloads once when a new worker takes over.
- Tests: Playwright confirmed install, activate, control, and that a hung server still serves the page from the saved copy after 6 s.

## Restart note, 13 Dec 2026 (mirror, laptop sync)
- world.html: front-view mirror canvas in the explorer creator (second WebGL renderer, runs only while the card is open); landmark cards show distance and visited. sw.js ygg-v37.
- Laptop F:\Skoll\observatory refreshed from origin/main by copying files (old copy was ygg-v25, backed up in the cloud workspace). The .github/workflows files on the laptop are still old because remote writes to them are blocked. The home location default is kept in the laptop core.js only.
- To resume: git pull, check CI, run tests/smoke.py and tests/visual.py, then pick from NEXT.md.


## Restart note: companion outfits, streak, laptop sync
- Live sw ygg-v39. Companion wears neck, head and back items together (checked on wolf, fox, raven). Daily Discovery has a day-streak chip (localStorage only).
- Laptop F:\Skoll\observatory matched to the repo for world.html, sw.js, discover.html, NEXT.md and docs (core.js keeps the laptop Home location). Laptop git cannot fetch from GitHub, workflows and screenshots there are older.
- Next: feed-driven quests needing an ability, abilities that read the tubes, Magnetic Shield chamber, challenge zones, stone skimming on 3D water, friends' quizzes, canvas unit labels, ash arrival times. Real phone, pad and TV test and Android signing need the owner.

## Restart note: shield, quest, version chip
- Live: daily quest (Midgard), Magnetic Shield chamber (tree.html), version chip in the bar (sw ygg-v42).
- Left to build: abilities that read the tubes, challenge zones, stone skimming on 3D water, friends' quizzes, ash arrival times (needs an open data source). Left for the owner: real phone, pad and TV test, Android signing, run F:\Skoll\sync-ygg.ps1 on the laptop.
