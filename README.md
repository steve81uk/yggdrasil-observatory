# Yggdrasil

The world tree, rebuilt from open data. Fifteen modules in three realms (Earth, Space, What if), one shared look, one shared location, one data feed. Every page works on its own and they all follow each other. Sköll, the wolf that chases the Sun, is the space-weather forecasting engine inside.

| Module | What it does | Drawn with |
|---|---|---|
| index.html | Hub: ASCII globe lit by the real Sun with the live aurora oval, live tiles | ASCII terminal |
| planet.html | Yesterday's real NASA VIIRS photo of Earth, with global waves, winds, sea and air temperature, quake pillars, hazards, ships, aircraft and aurora; tap to probe anywhere | WebGL particle streams |
| links.html | Sun-to-your-sky cause and effect map with live values, GOES flares, 275 years of sunspots, DONKI CMEs, and a plain-English Oracle | SVG systems map |
| sky.html | Real sky over you (5,044 stars, constellations, Milky Way, planets, Moon phase, Greek and Norse myths) and a solar-system orrery with time travel, light-time cards, asteroid flybys, launches and the UFO behind Mercury | Canvas planisphere + orrery |
| aurora.html | 3D aurora oval, solar wind particles, Northern Lights verdict, Sköll neural Kp forecast, Gannon storm replay | WebGL + in-browser ML |
| orbit.html | 1,100+ real satellites propagated with SGP4, ISS orbit and passes over you | WebGL |
| radar.html | Real aircraft (ADS-B) on a phosphor radar scope, beeps by altitude | Canvas 2D + WebAudio |
| sea.html | Wave flow field (Open-Meteo marine), Baltic AIS ships, rubber ducks | Canvas flow field |
| quake.html | A week of USGS quakes replayed as rings and music, NASA EONET hazards | SVG + WebAudio |
| outbreak.html | Silly zombie agent model: real flights and ships spread it, real night speeds it up | Canvas agent sim |
| world.html | Midgard: a small cel-shaded planet to walk round with Sköll the wolf. Every landmark opens a module. The sky follows the real Sun at your location, clouds follow real cloud cover, the aurora follows real Kp, and the real ISS crosses overhead when it is really above you. Nine runes to collect | WebGL toon shading |
| mimir.html | Mímir's Well: ask questions about life, the sky and the future. Calculators run on live data (aurora odds, ISS passes, travel with relativity, impacts, Moon, daylight) and a checked knowledge base answers the big questions with confidence labels and sources | Question engine |
| deeptime.html | Earth from 750 million years ago to now on real plate reconstructions (GPlates, Merdith 2021): Snowball Earth, Pangaea, the Great Dying, the Chicxulub impact replayed, where your crust was, day length from fossil growth bands, and where the Sun was in the galaxy | Canvas orthographic globe (d3-geo) |
| voyage.html | All 6,476 confirmed exoplanets (NASA Exoplanet Archive) on a star map; two-sun systems, temperate rocky worlds, Earth Similarity Index, "could anything live there", lightspeed travel with real time dilation and 1 g ship time, and a two-suns sky simulator for five real circumbinary planets | Canvas star map + simulator |
| ragnarok.html | Worst-case lab: asteroid impacts anywhere using the Collins, Melosh and Marcus (2005) equations; Carrington and Miyake-class solar storms on today's real Kp, Sun and satellites; supervolcano ash riding today's real winds; dangerous stars overhead now. Each paired with its line from the Eddas | Canvas map, physics |
| drift.html | Synthwave racer: speed is the real solar wind, mountains are real Kp | WebGL game |
| flight.html | Bifröst Flight: arcade space flight past planets at real positions (astronomy-engine), time warp, asteroid run named after this week's real close approaches, 3D invaders made of real satellites, a rainbow tube | WebGL game |
| lab.html | Mímir's Lab: glass charts with hover and table views: tonight's observing window, Gutenberg–Richter b-value, asteroid follow-up ranker, sky layer cake, sunspots since 1749, X-ray flares, star colour–magnitude diagram | Canvas charts |
| drift86.html | The original synthwave Neon Drift | WebGL game |
| studio.html | Film Studio: shot list with lenses in mm and true sizes in metres, grey-box 3D animatic, director's view, records video in the browser, contact sheet, prompt pack | WebGL tool |
| world.html | Midgard: walk a tiny planet; touch joystick, tap-to-walk, sky mode that follows your phone, shake for hints | WebGL game |

## Use it

Online: the GitHub Pages site refreshes its data every hour and can be installed as an app (Add to Home Screen on a phone, or the install icon in Chrome or Edge).

Offline: download the repo, run `python collect.py` once, then double-click `index.html`.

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

`F:\Skoll\train_skoll.py` trains the Sköll Kp-3h ensemble (4 small neural networks, pure NumPy) on 246,000 hours of NASA OMNI data (1998 to 2020), validates on 2021 to 2022 and tests on 2023 to 2026. Test error 0.78 Kp against 0.89 for persistence; 67% of storm hours caught. Weights live in `data/model.js` and run in the browser.

## Sources

NOAA SWPC, CelesTrak, adsb.lol, USGS, NASA EONET, Open-Meteo, Fintraffic Digitraffic AIS, NASA OMNI via Hugging Face (CC BY 4.0), Natural Earth via world-atlas, NASA Blue and Black Marble via three-globe, NASA Exoplanet Archive (Caltech/IPAC), GPlates Web Service (EarthByte, University of Sydney), JPL Sentry, the Elder and Younger Eddas trans. Thorpe and Blackwell via Project Gutenberg #14726 (public domain).

## Privacy

The public build is centred on Greenwich. Your own location is chosen in the browser and stays on your device. Outbreak only sends a location to OpenStreetMap, Wikipedia and Nominatim when you click the map.

## Licence

Code: MIT. Data belongs to its providers and keeps their licences (NASA and NOAA public domain, OpenStreetMap ODbL, NASA OMNI via Hugging Face CC BY 4.0, Natural Earth public domain, GPlates and Exoplanet Archive terms of use). The Eddas text is public domain.
