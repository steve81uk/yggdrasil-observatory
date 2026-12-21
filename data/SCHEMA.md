# Data published by the observatory

Both files are rebuilt by `collect.py` about three times an hour and served by GitHub Pages with
`Access-Control-Allow-Origin: *`, so any page, game or bot can read them directly.

| File | Size | For |
|---|---|---|
| `data/feeds.js` | about 1 MB | the pages: history, maps, fleets (`window.SKOLL_DATA=…;`) |
| `data/space.json` | about 1 KB | anything that only needs **now**: games, bots, lamps |

## `data/space.json` (`yggdrasil.space/1`)

Every field below is always present. A field is `null` when its feed failed this hour, never missing.

| Field | Shape | Meaning |
|---|---|---|
| `schema` | `"yggdrasil.space/1"` | bump on any breaking change |
| `made` | int | unix time the data was collected |
| `kp` | `{now, at, forecast_max_24h, storm, storm_forecast, nowcast, nowcast_at}` | last **observed** 3-hour planetary Kp (0–9); `nowcast` is NOAA's measured 1-minute estimated Kp (null if unavailable). NOAA's 'e' row for the period in progress is a forecast, so it is not used as now; the highest forecast in the next 24 h, NOAA G-scale for each |
| `wind` | `{speed_kms, density_cc, at}` | solar wind at L1 |
| `mag` | `{bt_nt, bz_nt, at}` | interplanetary magnetic field; Bz below about −5 nT opens the door to aurora |
| `xray` | `{flux, class, at}` | GOES long-channel flux in W/m², and its flare class (`B1.9`, `M2.0`, …) |
| `aurora` | `{max_pct, here_pct, loc, at}` | OVATION probability: highest anywhere, and at the grid cell nearest `loc` (Greenwich) |
| `sunspots` | `{month, number}` | latest monthly sunspot number |
| `quakes` | `{count, count_m5, biggest:{mag, place, lat, lon, depth_km}}` | the last day of USGS quakes |
| `neo` | `{name, date, lunar_distances, km_s}` | the closest listed near-Earth-object approach |

```js
const s = await (await fetch('https://steve81uk.github.io/yggdrasil-observatory/data/space.json')).json();
if (s.kp && s.kp.now >= 5) console.log(`Storm ${s.kp.storm}: look north`);
```

`digest.check()` enforces this shape, and CI runs it after every collection, so a change that would
break a reader fails the build instead of reaching it.

## `data/feeds.js` fields other projects read

Rows are arrays to keep the file small. These are relied on outside this repo (relicmix, neon-drifter):

| Path | Row |
|---|---|
| `space.kp` | `[time, kp, 'o' observed \| 'e' estimated (a forecast for the period in progress) \| 'p' predicted]` |
| `space.kpnow` | `[time, estimated_kp]`, NOAA 1-minute estimated planetary Kp, last 6 h at 10-minute steps |
| `space.wind` | `[time, speed_kms, density_cc]` |
| `space.mag` | `[time, bt, bz_gsm, by_gsm]` |
| `quakes` | `[mag, lat, lon, depth_km, time_ms, place, …]` |
| `neo` | `[name, date, distance_au, velocity_kms, H]` |
| `xray` | `[time, flux]` |
| `cycle` | `[month, sunspot_number]` |
