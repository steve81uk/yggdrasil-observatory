# Yggdrasil 2.0 roadmap (saved 12 Dec 2026)

Everything from the four review documents, condensed so nothing is lost. Tick items off as they ship.

## 0. Principles
- Four certainty levels on every claim: **Known** (observed), **Thought** (supported, not settled), **Possible** (testable hypothesis), **Imagined** (speculative, labelled).
- Rendering is not simulation. Physics comes from a validated model, visuals come second.
- Every question can become an experiment. Say "we don't know" and name the observation that would help.
- Correlation is never shown as cause.
- Beautiful never disguises poor data: source, observed at, retrieved at, resolution, units, status, method, confidence, licence.
- Colour code: teal observed, amber forecast, violet simulated, grey historical, coral warning. Never colour alone.
- No React migration. Do not copy Sköll source (internal licence); reuse patterns only.

## 1. Mímir, the Discovery Engine
- Question Engine: pick disciplines, gather evidence, choose a model, run, compare, present.
- Investigation card: Hypothesis, plausibility level, environments, major unknowns, next experiment.
- Example investigations: life without sunlight; exploded planet (asteroid belt as formation experiment, vary Jupiter); life on a hypothetical belt planet; Chicxulub and survival (impact did not create life, it changed conditions); Big Bang stages; Carrington reconstruction and a modern equivalent; Krakatoa, Tunguska, St Helens, Chicxulub replays.
- Fidelity selector: Educational, Scientific, Research.
- Explain this chart action on every chart.

## 2. Reality Engine (shared)
Physics (gravity, collisions, orbits, fluids), Biology (evolution, ecosystems), Environment (climate, ocean, geology), Cosmology (expansion, galaxies, planet formation). Three.js for live, Blender for cinematic, same dataset for both. Heavy work in Python, WASM or workers.

## 3. New systems
Mímir Discovery, Reality Engine, Cosmic Origins, Exobiology Lab, Historical Replay, Future Worlds. Order: framework, solar system lab, historical replay, cosmic origins, exobiology, Mímir automation.

## 4. GENESIS (8-bit opening) and THE WORLD TREE (hub)
- Stages: black pixel, INITIALISING, TIME: UNDEFINED, expansion, galaxies, Solar System found, Earth, arrival at Yggdrasil.
- Humour lines: "Loading existence...", "Storage requirements increasing.", "Some assembly required.", "Eight planets. One star. Several problems.", "Life support: apparently enabled.", "Welcome. Please don't break physics."
- Pixels turn into 3D at Earth. Skippable and replayable. 60 to 90 seconds.
- World Tree branches: Sun, Earth, Cosmos, Origins, Unknown, Archives, Laboratory. Tree grows as modules grow. Roots are origins, trunk is shared knowledge, branches are fields.
- Palette: Void #090D1D, Nebula #142B46, Aurora #36D9C5, Violet #A58BFF, Solar #FFB86B, Life #C6F27B, Coral #F38BA8, Starlight #DCE8F5.

## 5. Companions with jobs
Mímir (archivist), Tock (physics), Neri (oceans), Cirrus (weather), Zyra (xenobiology), Sol (exploration). One character, three forms: pixel, 3D (GLB), hologram. React to real conditions. Open missions from live events (new comet, geomagnetic storm, ocean anomaly, weather system, new exoplanet).

## 6. EARTH ALIVE
Layers: clouds, wind, pressure, temperature, SST, currents, sea ice, quakes, volcanoes, fires, vegetation, soil moisture, air quality, lightning, solar radiation. Each with timestamp, source, resolution, freshness. Zoom global, regional, local, below the surface.

## 7. THALASSA (ocean)
Surface (SST, waves, currents, tides, sea level, surge, chlorophyll), underwater (bathymetry, vents, temperature, salinity, oxygen, ecosystems), circulation (Gulf Stream, AMOC, El Nino, upwelling). Follow a parcel of water.

## 8. Forecast Lab
Observe, assimilate, numerical prediction, ensemble, post-process, verify. Compare ECMWF, GFS, ICON, blend. Record every prediction and verify later. Open-Meteo free tier is non-commercial; ECMWF open data is CC BY 4.0.

## 9. Planetary Connections Engine
Ocean heat to evaporation to rain; volcano aerosols to sunlight; solar activity to upper atmosphere. Show relationships, never assert cause from correlation.

## 10. Question library and ideas board
Cosmic: cosmic web, habitable moons, black hole approach. Earth: field reversal, Earth in 250 My, deep ocean life. Weather and ocean: current collapse, jet stream shift, hurricane before it forms. Ideas: Earth X-Ray, Sky Machine, Follow the Journey, Time Traveller, What-If Machine, Knowledge Constellation, Discovery Archaeology. Observatories: Biology, Geological Archive, Humanity, Energy, Water Cycle, Invisible Universe, Moving Planet.

## 11. Visual identity (Project Aurora)
Cosmic naturalism. Design tokens file, one icon family, type, buttons, cards, chart theme, map theme, motion timing, responsive layout. Eight-bit only for Genesis, companions and missions. Chart kit: time series, heatmaps, vector fields, contours, scatter, flows, small multiples, forecast fan charts, depth-time diagrams, event fingerprints. Libraries: ECharts, MapLibre, deck.gl, Cesium (only where needed), Three.js. Module page template: what am I looking at, what is happening, what does the data show, how has it changed, what next, what can I investigate. Living backgrounds, soft optional sound.

## 12. Time Machine and Compare Worlds
One timeline across modules (1859, 1883, 66 Ma, +100 My). Earth now vs ice age, Mars now vs early, actual vs forecast, actual vs simulated belt.

## 13. Foundation fixes (priority 1)
- Radar aircraft Greenwich default.
- Android offline server.url and release keystore (never commit keys).
- Feed validation: freshness and range per provider; lazy-load big datasets.
- Feed-count doc drift.
- Scientific reference tests; smoke tests.
- Typed data contracts, provider adapters, event bus.
- Licence notes: SILSO CC BY-NC; Open-Meteo non-commercial.
- Design Observatory (dev gallery) and visual regression screenshots.
- Quality dashboard: freshness, success rate, completeness, load time, mobile perf, forecast accuracy, visual consistency, accessibility, traceability.

## 14. Done so far (12 Dec)
Hazards sim, ships and ducks, worldwide outbreak, friends, units chooser, many-tradition lore, hub settings, daily Midgard finds.

## 15. Daily Discovery
One event a day: what happened, why it matters, what we know, what is unknown, which companion explains, an experiment.

## 16. Progress log
- 12 Dec: shipped design tokens, certainty chips, provenance panel (SK.cert, SK.src, SK.prov), Genesis intro, six companions, Earth Alive (earth.html), Thalassa with water parcels (thalassa.html), Forecast Lab with a prediction log and scoreboard (forecast.html), Daily Discovery with five Mimir investigations and a timeline (discover.html), radar notice when aircraft data is far from the chosen place.
- Not yet built: Compare Worlds, Reality Engine sandbox (N-body belt experiment), Planetary Connections Engine, Earth X-Ray, Sky Machine, Knowledge Constellation, ECharts/deck.gl/MapLibre migration, visual regression tests, 3D companion models, Blender renders, Android release signing, per-layer time scrubbing and NetCDF/Zarr tiles.

## 17. Progress log, session 3 (12 Dec 2026)
Built: Reality Lab (asteroid belt, honest about timescales), Connections (cause and effect chains with live numbers), Earth Alive land contrast fix, Thalassa speed.
Smoke test: 30 pages, no script errors, desktop and phone sizes.
Still not built: Compare Worlds, Earth X-Ray, Sky Machine, Knowledge Constellation, time scrubbing Time Machine, ECharts/deck.gl migration, visual regression tests, 3D companion models, Android signing, NetCDF/Zarr tiles, quality dashboard, canvas unit labels.

## 18. Progress log, session 4 (12 Dec 2026)
Built: Compare Worlds, Earth X-Ray, Knowledge Constellation. Smoke test: 33 pages, no script errors.
Still not built: Sky Machine, time scrubbing Time Machine, ECharts/deck.gl migration, visual regression tests, 3D companion models, Android signing, NetCDF/Zarr tiles, quality dashboard, canvas unit labels.

## 19. Progress log, session 5 (12 Dec 2026)
Built: Sky Machine (any date, Sun, Moon, planets, rise and set). Smoke test: 34 pages, no script errors.
Git history rewritten with owner approval to remove the old home-city default coordinates and name; a bundle backup is kept off the repo. Old commit hashes may stay reachable on GitHub for a while until it garbage-collects.
Still not built: ECharts/deck.gl migration, visual regression tests, 3D companion models, Android signing, NetCDF/Zarr tiles, quality dashboard, canvas unit labels.

## 20. Progress log, session 6 (12 Dec 2026)
Built: Data Quality page (feed freshness), visual and layout regression test (tests/visual.py, runs in CI, sideways scroll is a hard failure, look changes are warnings), canvas text now follows the unit chooser (fillText wrapper in core.js).
Decisions, not built on purpose:
- ECharts or deck.gl migration: the hand-drawn canvas charts are small, load fast offline and have no dependency. A library would add weight and a licence to track for no new feature.
- NetCDF or Zarr tiles: the site is static on GitHub Pages and each feed is a small table. Tiles would only matter if we moved to high resolution grids, which would break the size limit.
- Android release signing: needs a keystore and secrets, which the owner has ruled out. The debug build keeps working.
- 3D companion models: parked until there is an art source with a clear licence.

## 21. Companions, games, signing (12 Dec, later)
- companions.js and companions.html: six original vector companions (sprig, auri, cairn, tidal, lumo, nova). Vectors stay sharp on any screen. Kling was not used because it spends credits.
- accretion.html: swipe merge game, dust to blue giant, with a fact on each new body.
- slingshot.html: five gravity levels. A brute-force check found winning shots exist on every level (0.8 to 4 percent of aimed shots), so none is impossible. Target ring widened after that check.
- Android: workflow signs a release if the four secrets exist, otherwise debug. Untested until secrets are added. See docs/ANDROID-SIGNING.md.

## 22. Family round: portal home, creatures, satellites, skimming, guardians

- Midgard (world.html) is now the home screen. Landmarks open other pages in a full-screen portal with Back to world, Refresh and Fullscreen. The walker's position is saved (localStorage midgard-pos) and restored.
- New pages: satview.html (view from any satellite, live CelesTrak elements), creatures.html (12 Japanese year animals plus lion and unicorn, original art), unicornbus.html (3-lane driving game, passengers are the year animals), skim.html (stone skipping, about 20 degrees teaches the best angle), protect.html (live graphs of Sun, quakes, temperature, waves and natural events, with a pledge ring).
- Not built yet: build mode in the world, skimming stones in the 3D water, in-world quests tied to live data, Zelda/Bioshock/Portal style challenge zones.

## 23. One world: Atlas, wandering zodiac, Cosmos Library (12 Dec, evening)

- Data audit: every page now has a landmark in Midgard (43 places). 17 were added, among them the Cosmos Library, Weather Tower, Orrery Hill, Mimir's Workshop and the Drop Pool. See docs/DATA-IDEAS.md for which feeds are used where.
- worldplus.js: the 14 zodiac animals wander the hills as friends. Each carries one live number from a feed and a short myth plus science line. Walk close to meet one, ask it to walk with you (up to three), or visit the page its number comes from. Met friends are saved in `midgard-friends`, followers in `midgard-follow`.
- Atlas (button or M key): Places (search, warp, open), Friends (call a met friend, hint for unmet ones), Today (one line from every feed with its age), Journey (rank and three next steps).
- Rank: Wanderer, Stargazer, Wayfarer, Navigator, Cosmographer, Keeper of Yggdrasil. Points come from runes, places, friends, chapters read and daily finds.
- Landmark cards carry one lore line each, written in our own words.
- reader.html (Cosmos Library): 11 chapters of myth and science with live numbers from today's feeds. Short version, easy reading, text size and read aloud controls. Progress in `ygg-read`.
- Still not built: build mode, stone skimming on the 3D water, in-world quests tied to live data, challenge zones in the Zelda, Bioshock or Portal spirit.

## 24. 3D friends, abilities, Menagerie, build mode (12 Dec, night)

- creatures3d.js: 14 original low-poly toon animals plus 8 props, built from spheres, cones and cylinders with an ink outline (no outside models, no credits spent). Each has idle, walk, hop, sleep, cheer and fly poses, a blink, a wave along the body for the snake and dragon, six accessories and six colour variants.
- menagerie.html: drag to turn, pinch or scroll to zoom (the page does not move). Views: full body, face, side, top, spin. Parade of all 14 at real size. Photo button saves a PNG. Also a landmark (Menagerie Tent) and in the nav.
- worldplus.js and worldfriends.js: the friends in Midgard are now 3D animals up close and flat pictures far away (distance levels, at most one new model built per frame). They face where they walk, face you when idle, sleep by a campfire at night.
- Abilities (friends who walk with you, up to three, buttons on the side or keys 1 to 3): rat scout, ox flower trail, tiger night light, rabbit moon leap, dragon flight, snake glow trail, horse gallop, sheep cloud float, monkey big swing, rooster dawn crow (beam to nearest unvisited place), dog sniff (beam to nearest rune), boar charge, lion roar (calls friends), unicorn rainbow dash. Each has a cooldown.
- Build mode (Build button or B key): eight props, up to 16, saved in `midgard-built`. Solid ones block you. Friends gather round a campfire.
- Not yet: flying over the sea (the sea rule still blocks flight), friends who sit and talk in a circle, quests that use the abilities, custom colours saved per friend.

## 25. The World Tree (12 Dec 2026)
- tree.html: one tree built from open data. Roots are quakes and tides, the trunk is the Space Station, the canopy is the solar wind. Two pressure tubes (xylem from the last 24 h of quake energy, phloem from wind speed, Kp and southward Bz) with hysteresis: fail at 85, recover at 78, strain from 70. Cavitation (xylem over) locks the Solar Sail; pooling (phloem over) turns off the station relay bonus and preloads the fuse.
- worldstate.js (WS): cleaning and range checks for quakes, wind, Kp; compute(); rehearse() for calm, storm and big quake (never saved); soil in IndexedDB (30 days, public numbers only, pins kept, rehearsals and dead-feed days never saved); seed vault in localStorage `ygg-tree-vault`; moon, tide and bridge models. Live top-up from USGS 2.5_day and NOAA Kp, falling back to the CI snapshot.
- orbit.js (ORB): ISS state, ground track, cylindrical Earth shadow, and a pass finder (10 s scan, bisection for rise and set, visible only if the sky is dark AND the station is sunlit; unknown if the orbit data is over 10 days old). It reads the OMM that collect.py already stores, so nothing from CelesTrak is fetched in the browser.
- collect.py: quakes now keep only `type == earthquake` and carry a 7th field, the USGS tsunami flag (indices 0 to 5 unchanged).
- Chambers: Quake Bridge, Solar Skiff, Aurora Lanterns, Space Station panel, Tide Gate. Daily three-step quest pays 3 seeds.
- Honest models: the bridge is a qualitative resonance model (ground period grows with magnitude, depth only weakens shaking, a middle stiffness can be a resonance trap). The pasted claim that deep quakes need springs and shallow ones need pillars was wrong, so it was not used. The slip proxy is a game-balance rule, not geophysics. The tide is a semidiurnal teaching clock, not a harbour table. The magnetopause uses Chapman-Ferraro scaling. Station shadow is a cylinder (no penumbra).
- Dead endpoints found: NOAA `products/solar-wind/plasma-2-hour.json` and `plasma-5-minute.json` return 404; the `json/rtsw/rtsw_wind_1m.json` feed that collect.py uses is alive.
- Not yet: Tsunami Warning Chain, Day-Night Relay, Magnetic Shield, ISS Postbox, tree in the Midgard sky, friends' abilities that read the tubes.

### 25b. Review follow-ups (12 Dec 2026, late)
- Done: the xylem tube is now labelled "tension" (real xylem water is under tension, pulled by leaf evaporation; roots mostly absorb). The 85 and 78 lines are labelled as game balance. Each chamber has a model note (real, simplified, not claimed).
- Rejected from the review: "shallow quakes need stiff pillars, deep ones need springs" (same wrong claim as before; surface waves come mainly from shallow quakes and depth mostly weakens shaking). The review's list of `plasma-2-hour` style SWPC files is stale: those return 404; the live feed is `json/rtsw/rtsw_wind_1m.json`.
- Ideas kept for later: Transpiration Tower (leaves pull, humidity slider, tension crosses into cavitation), Cavitation Snap (bubble at 85, repair only below 78), Kp Aurora Compass (probability, never yes or no).

### 25c. Transpiration Tower (12 Dec 2026)
- New chamber: humidity slider pulls tension; three pipes snap at points on a vulnerability curve (P12, P50, P88 for an illustrative thirsty tree and a drought-tough tree); refill needs near-zero evaporative tension for 3 s with water nearby; stomata brake; sun, wind and dry-soil events every 20 s; gravity adds 0.01 MPa per metre. Science check after each round. Roots strained on the tubes start the soil dry.
- Fixed: the roots readout wrongly said USGS issued a tsunami message. The USGS tsunami property only marks large oceanic events and says nothing about whether a tsunami happened.
- Pasted design said most tall trees cannot refill; the 2026 synthesis it cites says many species refill some conduits, species dependent. The page says "species dependent".

### 25d. Aurora Compass, Tsunami Chain, Day-Night Relay (12 Dec 2026, night)
- Aurora Compass: tap up to three places on a world map. Each shows the nearest NOAA OVATION forecast cell (within about 2 degrees), whether the Sun is below -12 degrees (dark), and a score of forecast times darkness. It never says yes or no, and it says clouds, Moon and city lights are not included. Needed data/land.js on tree.html.
- Tsunami Warning Chain: a wave front spreads at sqrt(g*h) for 4 km of water (about 713 km/h) over ten coastal towns by great-circle distance. One relay rings one bell at a time and each ring costs 3 wave hours (game rule), so not everyone can be saved. Towns closer than 3 hours are marked "too close", with the real-world point that the shaking is the warning. Today's biggest quake can be the source (the USGS flag is shown as a flag, not a warning) or a what-if. Ordering by arrival time is not always the best score: lead time earns a bonus.
- Day-Night Relay: the next 93 minutes of the station's real light and shadow (ORB.track at 60 s steps, cylinder shadow), a battery that charges in sunlight and drains with a science slider, safe mode at 10 percent until 25 percent. Rates are made-up. If the orbit data is missing or over 10 days old it uses a typical lap and says so. The planned link to pooling was dropped: there is no real science that ties a solar-wind pooling number to station battery charge, so the game would have been inventing physics.
- Midgard link: world.html loads orbit.js and worldstate.js and the World Tree landmark tag now reads the tubes ("xylem N, phloem N"). Nothing is sent anywhere. sw.js is ygg-v32.
- Not built: Magnetic Shield (overlaps Aurora Lanterns), Cavitation Snap as a separate game (the tower already covers it), Midgard sky tint.

### 25e. Less tabs, more world, a new explorer (13 Dec 2026)
- Hint boxes in Midgard (key help, touch hint, Journey log) close when tapped. Controls has a switch to bring them back. Toasts now close on tap too (a global pointer-events rule had made that handler dead).
- The green ground arrow pointed back at the explorer (shape mapped to -z). Fixed to point away.
- Find a friend: a Friend button in the Midgard card names the nearest friend not yet met, its distance and direction, with a Walk there button, plus a one-time nudge. Friends were always there, but easy to miss.
- Explorer customiser: build (slim, standard, broad, round, tall, small), skin tone, hair style (7) and colour (8), outfit shape (cloak, tunic, robe) and colour, head (beanie and band added), face (glasses, goggles, beard, moustache), back (cape, scarf), carried item (staff, lantern, book, umbrella, rod, telescope), accent colour, companion wear (collar, bandana, tiny hat). Every choice is separate and none is tied to a gender. Saved on the device only. Old saves load with defaults.
- Read here: landmark cards can open the real page inside Midgard in a closable reader. core.js hides the nav bar when a page is embedded.
- tree.html: ten chamber tabs became four parts of the tree (Roots, Trunk, Canopy, Tree), each showing only its own chambers, and remembering the last one used.
- Wording: Tsunami note now says real centres send a first message in about 5 minutes; Tower note says P50 depends on the measuring method.
- Not built: a 3D mirror preview in the creator, companion outfits beyond one item, hair physics. tree.html stays on 2D canvas because the chambers are diagrams, not scenes; Midgard is already full three.js.
- sw.js is ygg-v33.

### 25f. Mirror and landmark stats (13 Dec 2026, afternoon)
- Creator mirror: a small second canvas in the explorer card shows the wanderer and companion from the front, swaying, and updates on every change. Tested at phone size with Playwright.
- Landmark cards now say how far away the place is and whether you have visited it.
- Found while checking: the Midgard sky already follows the feeds (Kp aurora, real cloud, rain, snow, fog, storms), so "feed-driven sky" is done and is removed from the next list.
- Laptop copy brought up to date by hand on 13 Dec (the old copy was at ygg-v25).
- Companion outfits: three slots mixed freely (neck: collar, bandana, bell; head: tiny hat, bow, flowers; back: pack, cape). Old saved "hat" setting still works. Checked on wolf, fox and raven in the mirror.
- Daily Discovery day streak: counts consecutive local days, shows best run, stored in localStorage only (ygg-streak).
- Daily quest (worldfriends.js): feed picks the place (Kp 4 or more: aurora, quake M5 or more in 2 days: quake, else sea), the day picks one of your met friends' abilities, completion stored per day in midgard-dq. Event ygg-ability fires from use().
- Magnetic Shield chamber: real Shue 1997 magnetopause from live speed, density and Bz; gusts scaled to storm size (stated in the model note); GPS, weather satellite and probe go to safe mode. Best score stored as V.best.shield.
- Version chip (core.js SK.ver): compares the newest cache name on the device with a no-store fetch of sw.js; dialog offers Update and reload (unregisters workers, clears caches).
