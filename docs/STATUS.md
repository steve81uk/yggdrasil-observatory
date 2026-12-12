
## Restart note, 12 Dec 2026 (World Tree)
- Built tree.html, worldstate.js, orbit.js; wired nav (Play group), Midgard landmark (8,4), sw.js ygg-v31, credits rows. collect.py quake filter and tsunami flag take effect on the next CI run.
- Tests: node checks on orbit and worldstate (26 passes), Playwright on tree.html at 412 and 1280 with no page errors, all five chambers exercised with the clock stepped.
- To resume: git pull, run tests/smoke.py and tests/visual.py, then pick from NEXT.md.

## Restart note, 12 Dec 2026 (night, chambers)
- Added three chambers to tree.html (Aurora Compass, Tsunami Chain, Day-Night Relay), the Midgard tube tag in world.html, sw.js ygg-v32. data/land.js now loads on tree.html.
- Tests: node wstest 26 passes; Playwright scripts for each chamber with the clock stepped (no page errors); smoke and visual refreshed.
- To resume: git pull, check CI for the latest push, run tests/smoke.py and tests/visual.py, then pick from NEXT.md.
