# Data licences

The code in this repository is MIT licensed (see `LICENSE`). The data it collects is not ours: each feed keeps its provider's terms. `collect.py` writes the same list into every snapshot (`SKOLL_DATA.licences`), and `credits.html` shows it next to a live health report.

| Feed key | Provider | Licence or terms | What it means here |
|---|---|---|---|
| `space`, `xray` | NOAA Space Weather Prediction Center | US Government work, public domain | Free to use; credit given |
| `quakes` | USGS Earthquake Hazards Program | Public domain | Free to use; credit given |
| `eonet`, `donki` | NASA EONET, NASA CCMC DONKI | Public domain | Free to use; credit given |
| `neo`, `sentry` | NASA JPL SBDB close-approach API, JPL Sentry | Public domain | Free to use; credit given |
| `fires` | NASA FIRMS (VIIRS NOAA-20) | No restrictions; acknowledgement requested | FIRMS acknowledgement text is on `credits.html` |
| `exo` | NASA Exoplanet Archive (Caltech/IPAC, funded by NASA) | Free to use; acknowledgement requested | Host-star radius, temperature, orbit size for ten named worlds |
| `f107` | NOAA SWPC (Penticton DRAO measurement) | Public domain (US Government work) | Daily 10.7 cm solar radio flux |
| `alerts` | NOAA SWPC alerts, watches and warnings | Public domain (US Government work) | Headlines only |
| `gdacs` | GDACS (European Commission JRC, UN OCHA) | Free use with credit | Event name, country, alert level and position |
| `today` | NASA GIBS / Worldview imagery | Public domain | Free to use; credit given |
| `sats` | CelesTrak (Dr T.S. Kelso) | Free use with credit; please download at most every 2 hours | The collector reuses orbits for 6 hours |
| `flights`, `gflights` | adsb.lol | Open Database License (ODbL 1.0) | Attribution and share-alike apply to derived databases: the snapshot in `feeds.js` is offered under ODbL |
| `sky`, `marine`, `gmarine`, `gweather` | Open-Meteo | CC BY 4.0 | Attribution required; free tier limits respected |
| `ships` | Fintraffic Digitraffic (Baltic AIS) | CC BY 4.0 | Attribution required |
| `launches` | The Space Devs, Launch Library 2 | Free tier with credit | Attribution given |
| `cycle` | SILSO, Royal Observatory of Belgium | CC BY-NC 4.0 | Non-commercial use only. If this project were ever used commercially, this feed would have to go |

Static catalogues in `data/`:

| File | Source | Licence |
|---|---|---|
| `sky.js` | d3-celestial star and constellation data (from the Yale Bright Star and Hipparcos catalogues) | BSD 3-Clause |
| `exo.js` | NASA Exoplanet Archive | Public domain, credit requested |
| `deep.js` | GPlates / Merdith et al. (2021) plate model | CC BY 4.0 |
| `land.js` | Natural Earth | Public domain |
| `textures.js` | NASA Blue Marble and Black Marble | Public domain |
| `edda.js` | Poetic Edda translations by Thorpe (1866) and Bellows (1923) | Public domain |
| `astronomy.js` | astronomy-engine by Don Cross | MIT |

Vendored libraries in `vendor/`: three.js r128 (MIT), satellite.js 6.0.2 (MIT), d3 7.8.5 (ISC). Mediabunny (MPL-2.0) is loaded from jsDelivr only when the Mission Rehearsal renders a video.

Not used: the OpenSky Network, whose data licence forbids public redistribution.

| Natural Earth populated places (outbreak.html city populations) | Public domain | https://www.naturalearthdata.com |
| Open-Meteo grids (wind, marine) used by hazards.html | CC BY 4.0, non-commercial | https://open-meteo.com |
| NOAA NCEI, HYSPLIT, HMS; Copernicus CAMS and Marine; PlasticParcels (cited as method and background only, no data redistributed) | US public domain / Copernicus licence / CC BY 4.0 | see credits.html |

| Folklore lines (lore) | Paraphrased from published myth and folklore, attributed by tradition | Original wording |

| Open-Meteo multi-model forecasts (Forecast Lab) | ECMWF IFS, NOAA GFS and DWD ICON runs via Open-Meteo, fetched in the visitor browser | CC BY 4.0, non-commercial use |
| Reality Lab / Connections | original simulation, standard celestial mechanics | n/a |
| Compare Worlds / Earth X-Ray | NASA Planetary Fact Sheet, USGS | public domain |

## Globe and fonts

[Earth day, night and cloud maps by Solar System Scope](https://www.solarsystemscope.com/textures/) are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original files are served locally as `data/earth-day.jpg` (8k_earth_daymap.jpg), `data/earth-night.jpg` (8k_earth_nightmap.jpg) and `data/clouds.jpg` (2k_earth_clouds.jpg). The browser combines and shades them for the viewing time. The cloud texture is illustrative. The dated VIIRS mosaic in Planet is a separate product.

Inter and Sora are distributed via Fontsource under the SIL Open Font License 1.1. The copyright notices and licence texts are in `vendor/fonts/`.
