"""Sköll Earth OS data collector.
Pulls free live feeds and writes data/feeds.js, which every page loads with a
plain <script> tag (works straight from disk, no server needed).
Standard library only. Run:  python collect.py            (once)
                             python collect.py --loop 10  (every 10 min)
Optional: python collect.py --lat 51.48 --lon 0.0
"""
import json, gzip, urllib.parse, urllib.request, urllib.error, time, sys, os, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "data", "feeds.js")
args = sys.argv[1:]
def arg(name, default):
    return type(default)(args[args.index(name) + 1]) if name in args else default
LAT, LON = arg("--lat", 51.4769), arg("--lon", -0.0005)
UA = {"User-Agent": "SkollEarthOS/1.0 (personal hobby dashboard)", "Accept-Encoding": "gzip"}

class Transient(Exception):
    """Provider down, slow or rate-limiting: worth a retry."""

def get(url, timeout=25, tries=3):
    """GET JSON with retries and exponential backoff (1 s, 3 s) for timeouts, 5xx and 429.
    A 4xx other than 429 is the provider telling us the request is wrong, so it is not retried."""
    for k in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout)
            b = r.read()
            if r.headers.get("Content-Encoding") == "gzip" or b[:2] == b"\x1f\x8b":
                b = gzip.decompress(b)
            return json.loads(b)
        except urllib.error.HTTPError as e:
            if e.code != 429 and e.code < 500:
                raise
            err = e
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            err = e
        if k < tries - 1:
            time.sleep((1, 3, 9)[k] * (3 if getattr(err, "code", 0) == 429 else 1))
    raise Transient(f"{type(err).__name__}: {err}")

# ---- schema checks: a feed that answers but has changed shape is caught here, not in the browser ----
def _rows(n, width=None, cols=None):
    def check(v):
        if not isinstance(v, list): return "expected a list"
        if len(v) < n: return f"only {len(v)} rows (expected at least {n})"
        if width and any(not isinstance(r, list) or len(r) < width for r in v[:50]): return f"rows shorter than {width} fields"
        if cols:
            for i, t in cols.items():
                if any(not isinstance(r[i], t) for r in v[:50] if r[i] is not None): return f"field {i} is not {t.__name__}"
    return check
def _keys(*ks, sub=None):
    def check(v):
        if not isinstance(v, dict): return "expected an object"
        miss = [k for k in ks if k not in v]
        if miss: return "missing " + ", ".join(miss)
        if sub: return sub(v)
    return check
NUM = (int, float)
VALID = {
    "space": _keys("kp", "wind", sub=lambda v: None if len(v.get("wind") or []) > 10 else "solar wind series is empty"),
    "sats": _keys("stations", sub=lambda v: None if sum(len(x or []) for x in v.values()) > 50 else "fewer than 50 orbits"),
    "quakes": _rows(20, 6, {0: NUM, 1: NUM, 2: NUM}),
    "sky": _keys("hourly"),
    "neo": _rows(1, 5),
    "sentry": _rows(5, 5),
    "xray": _rows(50, 2),
    "launches": _rows(1, 4),
    "cycle": _rows(1000, 2),
    "fires": _rows(10, 4, {0: NUM, 1: NUM}),
    "gflights": _keys("ac", "n", sub=lambda v: None if v["n"] > 100 else f"only {v['n']} aircraft"),
    "gmarine": _rows(50), "gweather": _rows(100),
    "exo": _rows(4, 7, {2: NUM, 3: NUM, 4: NUM}), "f107": _rows(5, 2, {1: NUM}), "alerts": _rows(0, 3), "gdacs": _rows(5, 7, {5: NUM, 6: NUM}),
}
CRITICAL = ["space", "quakes", "sats", "sky"]
LICENCES = {"space": "NOAA SWPC, public domain", "sats": "CelesTrak (T.S. Kelso), free use with credit", "flights": "adsb.lol, ODbL 1.0",
    "gflights": "adsb.lol, ODbL 1.0", "quakes": "USGS, public domain", "eonet": "NASA EONET, public domain", "marine": "Open-Meteo, CC BY 4.0",
    "gmarine": "Open-Meteo, CC BY 4.0", "gweather": "Open-Meteo, CC BY 4.0", "sky": "Open-Meteo, CC BY 4.0", "ships": "Fintraffic Digitraffic, CC BY 4.0",
    "donki": "NASA CCMC DONKI, public domain", "xray": "NOAA SWPC, public domain", "launches": "The Space Devs Launch Library 2, free tier with credit",
    "neo": "NASA JPL SBDB close-approach API, public domain", "sentry": "NASA JPL Sentry, public domain", "cycle": "SILSO, Royal Observatory of Belgium, CC BY-NC 4.0",
    "fires": "NASA FIRMS, no restrictions, credit requested", "today": "NASA GIBS / Worldview, public domain",
    "exo": "NASA Exoplanet Archive (Caltech/IPAC), free use with acknowledgement", "f107": "NOAA SWPC, public domain", "alerts": "NOAA SWPC, public domain", "gdacs": "GDACS (European Commission JRC, UN OCHA), free use with credit"}
HEALTH = {}

def safe(name, fn):
    t = time.time()
    try:
        v = fn()
        bad = VALID[name](v) if name in VALID else None
        if bad:
            raise ValueError("schema: " + bad)
        n = len(v) if isinstance(v, (list, dict)) else 1
        HEALTH[name] = {"status": "ok", "seconds": round(time.time() - t, 1), "records": n}
        print(f"  ok   {name:<10} {time.time()-t:4.1f}s  {n} records"); return v
    except Exception as e:
        kind = "down" if isinstance(e, Transient) else "schema" if str(e).startswith("schema") else "error"
        HEALTH[name] = {"status": "failed", "kind": kind, "reason": f"{type(e).__name__}: {str(e)[:120]}", "seconds": round(time.time() - t, 1)}
        print(f"  skip {name:<10} [{kind}] {type(e).__name__}: {str(e)[:80]}"); return None

def swpc():
    B = "https://services.swpc.noaa.gov/"
    ov = get(B + "json/ovation_aurora_latest.json")
    kp = get(B + "products/noaa-planetary-k-index-forecast.json")
    def series(rows, keys):
        rows = sorted([r for r in rows if r.get("active")], key=lambda r: r["time_tag"])
        out, seen = [], set()
        last = dt.datetime.fromisoformat(rows[-1]["time_tag"][:19])
        for r in rows:
            t = dt.datetime.fromisoformat(r["time_tag"][:19])
            k = (t.day, t.hour, t.minute // 10)
            if (last - t).total_seconds() > 86400 or k in seen: continue
            seen.add(k); out.append([r["time_tag"][:16]] + [r.get(x) for x in keys])
        return out
    return {"ovation": {"obs": ov["Observation Time"], "fc": ov["Forecast Time"], "p": [c for c in ov["coordinates"] if c[2] > 0]},
            "kp": [[r["time_tag"][:16], r["kp"], r["observed"][0]] for r in kp],
            # measured nowcast: NOAA's 1-minute estimated planetary Kp, last 6 hours at 10-minute steps
            "kpnow": [[r["time_tag"][:16], r["estimated_kp"]] for r in get(B + "json/planetary_k_index_1m.json")
                      if r["time_tag"][15] == "0"][-36:],
            "wind": series(get(B + "json/rtsw/rtsw_wind_1m.json"), ["proton_speed", "proton_density"]),
            "mag": series(get(B + "json/rtsw/rtsw_mag_1m.json"), ["bt", "bz_gsm", "by_gsm"])}

def sats():
    keep = ["OBJECT_NAME", "NORAD_CAT_ID", "EPOCH", "MEAN_MOTION", "ECCENTRICITY", "INCLINATION", "RA_OF_ASC_NODE",
            "ARG_OF_PERICENTER", "MEAN_ANOMALY", "BSTAR", "MEAN_MOTION_DOT", "MEAN_MOTION_DDOT"]
    out = {}
    for g in ["stations", "visual", "gps-ops", "weather", "starlink"]:
        rows = get(f"https://celestrak.org/NORAD/elements/gp.php?GROUP={g}&FORMAT=json", 40)
        if g == "starlink": rows = rows[:900]
        out[g] = [{k: r[k] for k in keep if k in r} for r in rows]
    return out

def flights():
    d = get(f"https://api.adsb.lol/v2/lat/{LAT}/lon/{LON}/dist/250")
    ac = []
    for a in d.get("ac", []):
        if a.get("lat") is None: continue
        ac.append([a.get("flight", "").strip() or a.get("hex"), round(a["lat"], 4), round(a["lon"], 4),
                   a.get("alt_baro") if isinstance(a.get("alt_baro"), (int, float)) else 0,
                   round(a.get("gs") or 0), round(a.get("track") or 0), a.get("t") or "", a.get("r") or ""])
    return {"t": int(time.time()), "ac": ac}

def quakes():
    d = get("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson")
    # The feed also lists explosions, quarry blasts and other non-earthquake events: keep earthquakes only.
    # Field 6 is USGS's own tsunami flag (1 = a tsunami message exists for this event), kept so the tsunami warning chain is real.
    return [[f["properties"]["mag"], f["geometry"]["coordinates"][1], f["geometry"]["coordinates"][0],
             f["geometry"]["coordinates"][2], f["properties"]["time"], f["properties"]["place"], 1 if f["properties"].get("tsunami") == 1 else 0]
            for f in d["features"] if f["properties"].get("type", "earthquake") == "earthquake" and f["properties"].get("mag") is not None]

def eonet():
    d = get("https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=30&limit=300")
    out = []
    for e in d["events"]:
        g = e["geometry"][-1]; c = g["coordinates"]
        if g["type"] != "Point": continue
        out.append([e["categories"][0]["id"], e["title"], c[1], c[0], g["date"][:10]])
    return out

def marine():
    lats = [x / 2 for x in range(94, 132, 3)]        # 47N..65N
    lons = [x / 2 for x in range(-24, 60, 4)]        # 12W..29E
    pts = [(a, b) for a in lats for b in lons]
    la = ",".join(str(p[0]) for p in pts); lo = ",".join(str(p[1]) for p in pts)
    d = get(f"https://marine-api.open-meteo.com/v1/marine?latitude={la}&longitude={lo}&current=wave_height,wave_direction,ocean_current_velocity,ocean_current_direction,sea_surface_temperature")
    d = d if isinstance(d, list) else [d]
    out = []
    for p, r in zip(pts, d):
        c = r.get("current", {})
        if c.get("wave_height") is None: continue
        out.append([p[0], p[1], c.get("wave_height"), c.get("wave_direction"), c.get("ocean_current_velocity"), c.get("ocean_current_direction"), c.get("sea_surface_temperature")])
    return out

def ships():
    since = int((time.time() - 20 * 60) * 1000)
    d = get(f"https://meri.digitraffic.fi/api/ais/v1/locations?from={since}", 40)
    out = []
    for f in d.get("features", [])[:3000]:
        p = f["properties"]; c = f["geometry"]["coordinates"]
        out.append([f.get("mmsi") or p.get("mmsi"), round(c[1], 4), round(c[0], 4), p.get("sog"), p.get("cog"), p.get("navStat")])
    return out

def sky():
    d = get(f"https://api.open-meteo.com/v1/forecast?latitude={LAT}&longitude={LON}&current=cloud_cover,temperature_2m,wind_speed_10m,is_day,precipitation,weather_code,relative_humidity_2m,visibility&hourly=cloud_cover&forecast_hours=18")
    return {"now": d.get("current"), "hourly": d.get("hourly")}

def previous():
    try:
        s = open(OUT, encoding="utf-8").read().strip()
        return json.loads(s[len("window.SKOLL_DATA="):].rstrip(";"))
    except Exception:
        return {}


def gibs_today():
    """NASA GIBS VIIRS true colour mosaic of yesterday's whole Earth -> data/today.js (data URI so WebGL can use it from disk)."""
    import base64
    for back in (1, 2, 3):
        d = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=back)).strftime("%Y-%m-%d")
        url = ("https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&LAYERS=VIIRS_NOAA20_CorrectedReflectance_TrueColor"
               f"&CRS=EPSG:4326&TIME={d}&BBOX=-90,-180,90,180&FORMAT=image/jpeg&WIDTH=2048&HEIGHT=1024")
        b = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA["User-Agent"]}), timeout=90).read()
        if len(b) > 100000:
            p = os.path.join(HERE, "data", "today.js")
            with open(p + ".tmp", "w") as f:
                f.write('window.SKOLL_TODAY={date:"%s",img:"data:image/jpeg;base64,%s"};\n' % (d, base64.b64encode(b).decode()))
            os.replace(p + ".tmp", p)
            return d
    raise RuntimeError("no usable mosaic")

def donki():
    start = (dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=30)).strftime("%Y-%m-%d")
    rows = get(f"https://api.nasa.gov/DONKI/CME?startDate={start}&api_key=DEMO_KEY", 60)
    out = []
    for c in rows:
        an = next((a for a in (c.get("cmeAnalyses") or []) if a.get("isMostAccurate")), (c.get("cmeAnalyses") or [None])[0])
        if not an: continue
        hit = any((e.get("isEarthGB") or False) for e in ((an.get("enlilList") or [{}])[0] or {}).get("impactList") or []) if an.get("enlilList") else False
        eta = (an.get("enlilList") or [{}])[0].get("estimatedShockArrivalTime") if an.get("enlilList") else None
        out.append([c.get("startTime"), an.get("speed"), an.get("type"), an.get("latitude"), an.get("longitude"), an.get("halfAngle"), eta, (c.get("note") or "")[:160]])
    return out

def xray():
    rows = get("https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json", 40)
    rows = [r for r in rows if r.get("energy") == "0.1-0.8nm"]
    return [[r["time_tag"][:16], r["flux"]] for r in rows[::5]]

def launches():
    d = get("https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=12&mode=list", 40)
    return [[l.get("name"), l.get("net"), (l.get("pad") or "") if isinstance(l.get("pad"), str) else l.get("location"), l.get("status") and l["status"].get("abbrev") if isinstance(l.get("status"), dict) else l.get("status"), l.get("lsp_name") or ""] for l in d.get("results", [])]

def neo():
    d = get("https://ssd-api.jpl.nasa.gov/cad.api?dist-max=0.05&date-min=now&date-max=%2B60&sort=date", 40)
    f = d.get("fields", []); ix = {k: f.index(k) for k in ["des", "cd", "dist", "v_rel", "h"] if k in f}
    return [[r[ix["des"]], r[ix["cd"]], float(r[ix["dist"]]), float(r[ix["v_rel"]]), float(r[ix["h"]]) if r[ix["h"]] else None] for r in d.get("data", [])]

def sentry():
    d = get("https://ssd-api.jpl.nasa.gov/sentry.api", 40)
    rows = sorted(d.get("data", []), key=lambda r: -float(r.get("ps_cum") or -99))[:15]
    return [[r.get("des"), r.get("fullname"), float(r.get("ip") or 0), float(r.get("ps_cum") or -99), int(r.get("ts_max") or 0), r.get("range"), float(r.get("diameter") or 0), r.get("n_imp"), r.get("last_obs")] for r in rows]

# 12 busy-airspace hubs, 250 nm each: 12 calls an hour is 288 a day, well inside adsb.lol's 500/day.
HUBS = [(51.5,-0.5),(48.9,8.5),(41.5,-74),(34,-118),(41.9,-87.9),(33.6,-84.4),(25.2,55.3),
        (35.6,139.7),(22.3,114.1),(1.35,103.9),(-33.9,151.2),(-23.5,-46.6)]

def gflights():
    """Airborne aircraft around 12 world hubs from adsb.lol (community feeders, ODbL 1.0, redistribution allowed with credit).
    OpenSky's licence forbids public redistribution, so it is not used."""
    seen = {}
    for la, lo in HUBS:
        try:
            d = get(f"https://api.adsb.lol/v2/point/{la}/{lo}/250", 30, 1)
        except Exception:
            continue
        for a in d.get("ac") or []:
            alt = a.get("alt_baro")
            if a.get("lat") is None or alt in (None, "ground"):
                continue
            seen[a.get("hex")] = [(a.get("flight") or "").strip(), round(a["lat"], 3), round(a["lon"], 3),
                                  int(float(alt) * 0.3048), int((a.get("gs") or 0) * 0.5144), int(a.get("track") or 0)]
        time.sleep(1.5)
    out = sorted(seen.values(), key=lambda r: -r[3])
    return {"t": int(time.time()), "ac": out[:9000], "n": len(out), "src": "adsb.lol"}

def fires():
    """NASA FIRMS VIIRS (NOAA-20) active fires, last 24 h, merged to 0.1 degree cells."""
    req = urllib.request.Request("https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Global_24h.csv", headers=UA)
    txt = urllib.request.urlopen(req, timeout=90).read().decode()
    cells = {}
    for i, line in enumerate(txt.splitlines()):
        if i == 0 or not line:
            continue
        f = line.split(",")
        try:
            la, lo, conf, frp = float(f[0]), float(f[1]), f[8], float(f[11] or 0)
        except (ValueError, IndexError):
            continue
        if conf == "low":
            continue
        k = (round(la, 1), round(lo, 1))
        c = cells.setdefault(k, [0.0, 0])
        c[0] += frp; c[1] += 1
    rows = sorted(([k[0], k[1], round(v[0]), v[1]] for k, v in cells.items()), key=lambda r: -r[2])
    return rows[:7000]

def exo():
    """NASA Exoplanet Archive: host-star radius, temperature and orbit size for a few well-known worlds."""
    names = ["TRAPPIST-1 e", "TRAPPIST-1 f", "Proxima Cen b", "Kepler-452 b", "Kepler-186 f", "TOI-700 d", "LHS 1140 b", "55 Cnc e", "Kepler-62 f", "GJ 1214 b"]
    q = "select pl_name,hostname,st_rad,st_teff,pl_orbsmax,sy_dist,pl_rade from ps where default_flag=1 and pl_name in (" + ",".join("'%s'" % n for n in names) + ")"
    d = get("https://exoplanetarchive.ipac.caltech.edu/TAP/sync?format=json&query=" + urllib.parse.quote(q), 40)
    out = [[r["pl_name"], r["hostname"], r["st_rad"], r["st_teff"], r["pl_orbsmax"], r["sy_dist"], r["pl_rade"]] for r in d
           if r.get("st_rad") and r.get("st_teff") and r.get("pl_orbsmax")]
    return sorted(out, key=lambda r: names.index(r[0]))

def f107():
    """NOAA 10.7 cm solar radio flux (F10.7): heats and puffs up the thermosphere, so it drives satellite drag."""
    rows = get("https://services.swpc.noaa.gov/json/f107_cm_flux.json")
    out = sorted({r["time_tag"][:10]: [r["time_tag"][:16], round(float(r["flux"]), 1)] for r in rows if r.get("flux") and int(r.get("frequency", 2800)) == 2800}.values())
    return out[-60:]

def alerts():
    """NOAA SWPC watches, warnings and alerts from the last 3 days: first line of each, plus its code."""
    now = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)
    out = []
    for r in get("https://services.swpc.noaa.gov/products/alerts.json"):
        t = dt.datetime.fromisoformat(r["issue_datetime"][:19])
        if (now - t).total_seconds() > 3 * 86400: continue
        lines = [l.strip() for l in r["message"].replace("\r", "").split("\n") if l.strip()]
        head = next((l for l in lines if l.split(":")[0] in ("ALERT", "WARNING", "WATCH", "CONTINUED ALERT", "SUMMARY", "EXTENDED WARNING", "CANCEL WARNING")), lines[2] if len(lines) > 2 else "")
        out.append([r["issue_datetime"][:16], r["product_id"], head[:160]])
    return sorted(out, reverse=True)[:30]

def gdacs():
    """GDACS (European Commission JRC and UN OCHA) current disaster events: quakes, cyclones, floods, volcanoes, droughts, wildfires."""
    d = get("https://www.gdacs.org/gdacsapi/api/events/geteventlist/EVENTS4APP", 40)
    out = []
    for f in d.get("features", []):
        p, g = f.get("properties", {}), f.get("geometry", {})
        if g.get("type") != "Point": continue
        lo, la = g["coordinates"][:2]
        out.append([p.get("eventtype"), p.get("alertlevel"), (p.get("name") or "")[:80], (p.get("country") or "")[:60], (p.get("fromdate") or "")[:16], round(la, 2), round(lo, 2), p.get("severitydata", {}).get("severitytext", "")[:80] if isinstance(p.get("severitydata"), dict) else ""])
    return out

def cycle():
    d = get("https://services.swpc.noaa.gov/json/solar-cycle/observed-solar-cycle-indices.json", 40)
    return [[r["time-tag"], r.get("ssn")] for r in d if r.get("ssn") is not None]

def grid_fetch(base, fields, step=10):
    pts = [(la, lo) for la in range(-70, 81, step) for lo in range(-180, 180, step)]
    out = []
    for i in range(0, len(pts), 90):
        ch = pts[i:i + 90]
        la = ",".join(str(p[0]) for p in ch); lo = ",".join(str(p[1]) for p in ch)
        d = get(f"{base}?latitude={la}&longitude={lo}&current={fields}", 60)
        d = d if isinstance(d, list) else [d]
        for p, r in zip(ch, d):
            c = r.get("current", {}); vals = [c.get(k) for k in fields.split(",")]
            if vals[0] is None: continue
            out.append([p[0], p[1]] + vals)
        time.sleep(2.5)
    return out

def gmarine():
    return grid_fetch("https://marine-api.open-meteo.com/v1/marine", "wave_height,wave_direction,sea_surface_temperature,ocean_current_velocity,ocean_current_direction", 12)

def gweather():
    return grid_fetch("https://api.open-meteo.com/v1/forecast", "temperature_2m,wind_speed_10m,wind_direction_10m,cloud_cover", 15)

def run():
    print(time.strftime("%H:%M:%S"), "collecting for", LAT, LON)
    old = previous()
    data = {"made": int(time.time()), "loc": [LAT, LON], "stamps": old.get("stamps", {})}
    for name, fn in [("space", swpc), ("sats", sats), ("flights", flights), ("quakes", quakes), ("eonet", eonet),
                     ("marine", marine), ("ships", ships), ("sky", sky), ("donki", donki), ("xray", xray),
                     ("launches", launches), ("neo", neo), ("sentry", sentry), ("cycle", cycle), ("gmarine", gmarine), ("gweather", gweather), ("gflights", gflights), ("fires", fires), ("exo", exo), ("f107", f107), ("alerts", alerts), ("gdacs", gdacs), ("today", gibs_today)]:
        # Slow-changing feeds are kept for a few hours (CelesTrak asks for no more than one download every two hours)
        slow = {"sats": 6, "today": 6, "cycle": 24, "launches": 3, "neo": 12, "sentry": 12, "donki": 2, "gmarine": 1, "gweather": 1, "gflights": 0, "fires": 2, "exo": 168, "f107": 6, "gdacs": 1}
        if name in slow and old.get(name) and time.time() - data["stamps"].get(name, 0) < slow[name] * 3600:
            data[name] = old[name]; HEALTH[name] = {"status": "cached", "age_min": int((time.time()-data["stamps"].get(name,0))/60)}; print(f"  keep {name:<10} (fetched {HEALTH[name]['age_min']} min ago)"); continue
        v = safe(name, fn)
        if v is not None:
            data[name] = v; data["stamps"][name] = int(time.time())
        elif name in old:
            data[name] = old[name]; HEALTH[name]["status"] = "stale"; HEALTH[name]["age_min"] = int((time.time()-data["stamps"].get(name,0))/60); print(f"       {name:<10} kept the last good copy ({HEALTH[name]['age_min']} min old)")
    crit = [c for c in CRITICAL if HEALTH.get(c, {}).get("status") == "failed" and c not in data]
    health = {"made": data["made"], "feeds": HEALTH, "critical_missing": crit,
              "summary": {k: sum(1 for h in HEALTH.values() if h["status"] == k) for k in ("ok", "cached", "stale", "failed")}}
    data["health"] = health; data["licences"] = LICENCES
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(os.path.join(HERE, "data", "health.json"), "w", encoding="utf-8") as f:
        json.dump(health, f, indent=1)
    print("  health", health["summary"], "critical missing:", crit or "none")
    gh = os.environ.get("GITHUB_OUTPUT")
    if gh:
        with open(gh, "a") as f:
            f.write(f"critical={len(crit)}\nfailed={health['summary']['failed']+health['summary']['stale']}\n")
    tmp = OUT + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write("window.SKOLL_DATA=" + json.dumps(data, separators=(",", ":")) + ";\n")
    os.replace(tmp, OUT)
    print("  wrote", OUT, f"{os.path.getsize(OUT)//1024} KB")
    # the small "now" digest for games, bots and lamps (yggdrasil.space/1, see data/SCHEMA.md)
    import digest
    space = digest.make_space(data)
    problems = digest.check(space)
    if problems:
        print("  space.json problems:", "; ".join(problems))
    space_out = os.path.join(HERE, "data", "space.json")
    with open(space_out + ".tmp", "w", encoding="utf-8") as f:
        json.dump(space, f, separators=(",", ":"))
    os.replace(space_out + ".tmp", space_out)
    print("  wrote", space_out, f"{os.path.getsize(space_out)} bytes")

if "--loop" in args:
    mins = arg("--loop", 10)
    while True:
        run(); time.sleep(mins * 60)
else:
    run()
