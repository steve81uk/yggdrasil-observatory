# Yggdrasil: an open-data Earth and space observatory

**Live:** https://steve81uk.github.io/yggdrasil-observatory/ · **Android:** [latest APK](https://github.com/steve81uk/yggdrasil-observatory/releases/latest) · installable as a web app on any phone

![The new observatory hub, with sunlight on Earth and five illustrated destinations](docs/screens/observatory.jpg)

- **A real data pipeline.** A GitHub Action requests updates to 23 public feeds on a schedule (space weather, earthquakes, satellites, aircraft, wildfires, weather, oceans, asteroids, launches), checks each one's shape, retries when a provider is busy, falls back to the last good copy, writes a health report, and deploys the site.
- **47 destinations.** A 3D globe, a walkable planet with the real sky, an aurora forecast with an in-browser neural network, a data lab with real statistics, an exoplanet atlas, an impact physics lab and games share the latest available snapshot.
- **Offline core.** GitHub Pages serves static files. The app caches the shell and most data for offline visits. Live lookups and the Studio video encoder need a connection.

## Start exploring

- Select the fullscreen icon, then **Explore** or **/** to travel between places. **Back** returns to the starting scene. In Midgard, the player stays where you left them. The small chevron folds the controls away. Long articles still scroll inside the view.
- Choose **Explore → 4K detail** to prioritise sharpness over frame rate. A full 16∶9 map or game on a 1280 × 720 screen can render internally at 3840 × 2160. Smaller devices use up to 3× supersampling. Auto mode adapts the games to the device.
- Drag the Earth, use the arrow keys on it or press **Sunlight** to move through 24 hours. **Track ISS** shows a calculated ground track for 16 minutes either side of the selected time. **↺** returns to the present.
- **Guided trips** connect nine short predictions to instruments and simulations. Take a trip through the solar wind, an orbit or a moving planet. Return from an activity with **← Trip**. Completion marks stay on this device.
- Find the original globe under **ASCII terminal** or walk to Signal Station in Midgard.

For rendering instructions, known limits and proposed experiments, see [the 4K guide](docs/OBSERVATORY-4K.md).

## What this demonstrates

| Skill | Where to look |
|---|---|
| Hourly ETL from many providers, with schema validation, retries with backoff, last-good fallback and a health report | `collect.py`, `.github/workflows/pages.yml`, `data/health.json` (live: [credits.html](https://steve81uk.github.io/yggdrasil-observatory/credits.html)) |
| CI/CD: collect, deploy, then a data-health gate that goes red if critical feeds are missing; Android build on every push | `.github/workflows/` |
| Statistics on live data: Aki maximum-likelihood b-value with Shi–Bolt error, observing-window scoring, asteroid ranking | `lab.html`, `quake.html` |
| Machine learning in the browser: a small NumPy-trained ensemble for 3-hour Kp, run client-side | `aurora.html`, `data/model.js` |
| Orbital mechanics and astronomy: SGP4 satellite passes, planet positions, sky charts | `orbit.html`, `sky.html`, `flight.html` |
| Rendering and interaction: WebGL (three.js), Canvas, glass UI, Web Audio, touch, motion sensors, PWA | `world.html`, `planet.html`, `core.js` |
| Honest data use: every number labelled with its source and licence; myth content is a separate, switchable layer | `credits.html`, `DATA-LICENSES.md` |

## How it fits together

```mermaid
flowchart LR
  P[23 public feeds<br/>NOAA, USGS, NASA, CelesTrak,<br/>adsb.lol, Open-Meteo, JPL...] -->|hourly| C[collect.py<br/>validate · retry · fallback]
  L[last published data.js] --> C
  C --> F[data/feeds.js<br/>one snapshot]
  C --> H[data/health.json]
  F --> S[47 static pages<br/>core.js shared nav, sound, sensors]
  S --> B((Browser / PWA / APK))
  H --> G{health gate in CI}
```

| Path | What lives there |
|---|---|
| `collect.py` | The collector: one function per feed, `VALID` schema checks, `get()` with retries, health report, licences |
| `core.js`, `core.css` | Shared navigation, Warp menu, location, sound engine, sensors, panels, transitions, Norse layer |
| `*.html` | One self-contained page per module |
| `data/` | Static catalogues (stars, plates, exoplanets) plus the hourly `feeds.js` and `health.json` (generated, not committed) |
| `vendor/` | Pinned, self-hosted three.js r128, satellite.js 6.0.2 and d3 7.8.5 |
| `android-app/` | Capacitor wrapper built into an APK by CI |

| ![Midgard](docs/screens/midgard.jpg) | ![Mímir's Lab](docs/screens/lab.jpg) |
|---|---|
| ![Bifröst Flight](docs/screens/flight.jpg) | ![Neon Drift](docs/screens/drift.jpg) |

## Modules

| Module | What it does | Drawn with |
|---|---|---|
| index.html | Sunlight and ISS explorer, current readings and guided trips | WebGL and Canvas |
| terminal.html | Classic hub with the ASCII globe, aurora oval and data tiles | ASCII terminal |
| planet.html | Yesterday's real NASA VIIRS photo of Earth, with global waves, winds, sea and air temperature, quake pillars, hazards, ships, aircraft and aurora; tap to probe anywhere | WebGL particle streams |
| links.html | Sun-to-your-sky cause and effect map with live values, GOES flares, 275 years of sunspots, DONKI CMEs, and a plain-English Oracle | SVG systems map |
| sky.html | Real sky over you (5,044 stars, constellations, Milky Way, planets, Moon phase, Greek and Norse myths) and a solar-system orrery with time travel, light-time cards, asteroid flybys, launches and the UFO behind Mercury | Canvas planisphere + orrery |
| aurora.html | 3D aurora oval, solar wind particles, Northern Lights verdict, Sköll neural Kp forecast, Gannon storm replay | WebGL + in-browser ML |
| orbit.html | 1,100+ real satellites propagated with SGP4, ISS orbit and passes over you | WebGL |
| radar.html | Real aircraft (ADS-B) on a phosphor radar scope, beeps by altitude | Canvas 2D + WebAudio |
| sea.html | Wave flow field (Open-Meteo marine), Baltic AIS ships, rubber ducks | Canvas flow field |
| quake.html | A week of USGS quakes replayed as rings and music, NASA EONET hazards | SVG + WebAudio |
| outbreak.html | Silly zombie agent model: real flights and ships spread it, real night speeds it up | Canvas agent sim |
| world.html | Midgard: a small cel-shaded planet with wind grass and sky islands, to walk round with your companion. Touch joystick, tap or hold to walk, sky mode that follows your phone. Every landmark opens a module. The sky follows the real Sun at your location, clouds follow real cloud cover, the aurora follows real Kp, and the real ISS crosses overhead when it is really above you. Nine runes to collect | WebGL toon shading |
| mimir.html | Mímir's Well: ask questions about life, the sky and the future. Calculators run on live data (aurora odds, ISS passes, travel with relativity, impacts, Moon, daylight) and a checked knowledge base answers the big questions with confidence labels and sources | Question engine |
| deeptime.html | Earth from 750 million years ago to now on real plate reconstructions (GPlates, Merdith 2021): Snowball Earth, Pangaea, the Great Dying, the Chicxulub impact replayed, where your crust was, day length from fossil growth bands, and where the Sun was in the galaxy | Canvas orthographic globe (d3-geo) |
| voyage.html | All 6,476 confirmed exoplanets (NASA Exoplanet Archive) on a star map; two-sun systems, temperate rocky worlds, Earth Similarity Index, "could anything live there", lightspeed travel with real time dilation and 1 g ship time, and a two-suns sky simulator for five real circumbinary planets | Canvas star map + simulator |
| ragnarok.html | Worst-case lab: asteroid impacts anywhere using the Collins, Melosh and Marcus (2005) equations; Carrington and Miyake-class solar storms on today's real Kp, Sun and satellites; supervolcano ash riding today's real winds; dangerous stars overhead now. Each paired with its line from the Eddas | Canvas map, physics |
| drift.html | Neon Drift: Midnight. A rainy neon city drive; top speed is the real solar wind, underglow the real Kp | WebGL game |
| flight.html | Bifröst Flight: arcade space flight past planets at real positions (astronomy-engine), time warp, asteroid run named after this week's real close approaches, 3D invaders made of real satellites, a rainbow tube | WebGL game |
| lab.html | Mímir's Lab: glass charts with hover and table views: tonight's observing window, Gutenberg–Richter b-value, asteroid follow-up ranker, sky layer cake, sunspots since 1749, X-ray flares, star colour–magnitude diagram | Canvas charts |
| drift86.html | The original synthwave Neon Drift | WebGL game |
| studio.html | Mission Rehearsal: block out a rocket launch or asteroid fly-by shot by shot with real lenses and true sizes; grey-box 3D, director's view, frame-exact MP4 render, contact sheet | WebGL tool |

## Use it

Online: the GitHub Pages site refreshes its data every hour and can be installed as an app (Add to Home Screen on a phone, or the install icon in Chrome or Edge).

For a local copy, run `python collect.py` and serve the repository using `python -m http.server 3000`. Open `http://localhost:3000`. For offline use, wait for the service worker to finish installing while connected. File URLs work for many pages but browser restrictions can affect frames, textures and offline caching.


## Known limitations

- Most pages contain inline scripts. The app has no build step. Browser and data tests live in `tests/`.
- three.js is pinned at r128 (2021) so every page shares one renderer API; moving to a current release is planned.
- Free AIS ship data only covers the Baltic; there is no free, keyless global source.
- The aircraft layer samples 12 busy airspace hubs (adsb.lol rate limits), not the whole world.
- Asteroid sizes come from brightness with an assumed albedo, so they can be off by a factor of two.

## Refresh the data

```
python collect.py              # once
python collect.py --loop 10    # every 10 minutes
python collect.py --lat 55.95 --lon -3.19   # centre flights and weather elsewhere
```

Standard library only. It writes `data/feeds.js`, which the pages load with a plain script tag, so everything runs by double-clicking the HTML files. No server, no installs.

## Rebuild the slow datasets

```
python build_worlds.py --exo     # exoplanets, about 30 seconds
python build_worlds.py --deep    # plate reconstructions, a few minutes
```

## Outbreak stories

Wherever you click, Outbreak looks up real places nearby (OpenStreetMap via Overpass, Wikipedia geosearch, Nominatim) and writes a different story each time: bridges closed, hospitals overwhelmed, roads gridlocked. Some events change the simulation: closed bridges and cordons slow the spread. Needs an internet connection; without one the story stays general.

## Hidden things

Turn Silly on, then try typing a few names from the Eddas on any page. Clicking the rune next to Yggdrasil gives a hint.

## The model

`train_skoll.py` (kept outside this repo; model card below) trains the Sköll Kp-3h ensemble (4 small neural networks, pure NumPy) on 246,000 hours of NASA OMNI data (1998 to 2020), validates on 2021 to 2022 and tests on 2023 to 2026. Test error 0.78 Kp against 0.89 for persistence; 67% of storm hours caught. Weights live in `data/model.js` and run in the browser.

## Sources

NOAA SWPC, CelesTrak, adsb.lol, USGS, NASA EONET, Open-Meteo, Fintraffic Digitraffic AIS, NASA OMNI via Hugging Face (CC BY 4.0), Natural Earth via world-atlas, NASA Blue and Black Marble via three-globe, NASA Exoplanet Archive (Caltech/IPAC), GPlates Web Service (EarthByte, University of Sydney), JPL Sentry, the Elder and Younger Eddas trans. Thorpe and Blackwell via Project Gutenberg #14726 (public domain).

## Privacy

The public build is centred on Greenwich. The browser saves your selected location locally. Forecast Lab sends rounded coordinates to Open-Meteo for model comparisons. Outbreak only sends a location to OpenStreetMap, Wikipedia and Nominatim when you click the map.

## Licence

Code: MIT. Data belongs to its providers and keeps their licences (NASA and NOAA public domain, OpenStreetMap ODbL, NASA OMNI via Hugging Face CC BY 4.0, Natural Earth public domain, GPlates and Exoplanet Archive terms of use). The Eddas text is public domain.
