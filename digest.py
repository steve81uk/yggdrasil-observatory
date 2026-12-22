"""data/space.json: the space weather in one small file, for anything that only needs "now".

feeds.js is about 1 MB because the pages draw history, maps and fleets. A game, a bot or a lamp only
needs the current Kp, wind, Bz and a few headlines, so collect.py also writes this digest (about 1 KB)
from the same data. Its shape is yggdrasil.space/1, documented in data/SCHEMA.md and checked by
check(); any field whose feed is missing is null rather than absent, so readers never guess.

    python digest.py data/feeds.js            # print the digest of an existing feeds.js
"""
import json
import sys

SCHEMA = "yggdrasil.space/1"
LD_PER_AU = 149597870.7 / 384400   # lunar distances in one astronomical unit
FLARE = [(1e-4, "X"), (1e-5, "M"), (1e-6, "C"), (1e-7, "B"), (0, "A")]
STORM = [(9, "G5"), (8, "G4"), (7, "G3"), (6, "G2"), (5, "G1"), (0, "G0")]
FIELDS = ("kp", "wind", "mag", "xray", "aurora", "sunspots", "quakes", "neo")


def _try(fn):
    try:
        return fn()
    except (KeyError, IndexError, TypeError, ValueError, ZeroDivisionError):
        return None


def flare_class(flux):
    """GOES long-channel X-ray flux (W/m^2) as a flare class, e.g. 1.9e-07 -> B1.9."""
    for floor, letter in FLARE:
        if flux >= floor:
            return f"{letter}{flux / (floor or 1e-8):.1f}"
    return None


def storm_scale(kp):
    return next(g for floor, g in STORM if kp >= floor)


def kp_digest(rows, nowcast=None):
    """NOAA's 3-hour Kp rows are 'o' observed, 'e' estimated or 'p' predicted. In the forecast product the
    'e' row for the period in progress is a forecast, not a measurement (it ran 1-2.7 Kp high on 2026-12-21),
    so "now" is the last observed period. The measured live value is the 1-minute estimated Kp: nowcast."""
    observed = [r for r in rows if r[2] == "o"]
    now = observed[-1] if observed else rows[0]
    later = [r[1] for r in rows if r[0] > now[0]][:8]   # 3-hour steps: the next 24 hours
    peak = max(later) if later else None
    out = {"now": round(now[1], 2), "at": now[0],
           "forecast_max_24h": round(peak, 2) if peak is not None else None,
           "storm": storm_scale(now[1]), "storm_forecast": storm_scale(peak) if peak is not None else None,
           "nowcast": None, "nowcast_at": None}
    if nowcast:
        out["nowcast"], out["nowcast_at"] = round(nowcast[-1][1], 2), nowcast[-1][0]
    return out


def aurora_digest(ov, loc):
    """OVATION probability: the highest anywhere, and at the grid cell nearest the observatory."""
    grid = ov["p"]
    lat, lon = loc
    lon360 = lon % 360
    near = min(grid, key=lambda c: (c[1] - lat) ** 2 + min(abs(c[0] - lon360), 360 - abs(c[0] - lon360)) ** 2)
    return {"max_pct": max(c[2] for c in grid), "here_pct": near[2], "loc": [lat, lon], "at": ov.get("fc") or ov.get("obs")}


def make_space(data):
    space = data.get("space", {})
    loc = data.get("loc", [51.4769, -0.0005])
    out = {"schema": SCHEMA, "made": data.get("made"),
           "source": "https://steve81uk.github.io/yggdrasil-observatory/data/feeds.js"}
    out["kp"] = _try(lambda: kp_digest(space["kp"], space.get("kpnow")))
    out["wind"] = _try(lambda: {"speed_kms": round(space["wind"][-1][1], 1), "density_cc": round(space["wind"][-1][2], 2),
                                "at": space["wind"][-1][0]})
    out["mag"] = _try(lambda: {"bt_nt": round(space["mag"][-1][1], 2), "bz_nt": round(space["mag"][-1][2], 2),
                               "at": space["mag"][-1][0]})
    out["xray"] = _try(lambda: {"flux": data["xray"][-1][1], "class": flare_class(data["xray"][-1][1]), "at": data["xray"][-1][0]})
    out["aurora"] = _try(lambda: aurora_digest(space["ovation"], loc))
    out["sunspots"] = _try(lambda: {"month": data["cycle"][-1][0], "number": data["cycle"][-1][1]})

    def quakes():
        q = data["quakes"]
        big = max(q, key=lambda r: r[0])
        return {"count": len(q), "count_m5": sum(1 for r in q if r[0] >= 5),
                "biggest": {"mag": big[0], "place": big[5], "lat": big[1], "lon": big[2], "depth_km": big[3]}}
    out["quakes"] = _try(quakes)

    def neo():
        n = min(data["neo"], key=lambda r: r[2])
        return {"name": n[0], "date": n[1], "lunar_distances": round(n[2] * LD_PER_AU, 2), "km_s": round(n[3], 2)}
    out["neo"] = _try(neo)
    return out


def check(d):
    """Problems with a space.json. Empty means readers can trust its shape."""
    errs = []
    if d.get("schema") != SCHEMA:
        errs.append(f"schema must be {SCHEMA}")
    if not isinstance(d.get("made"), int):
        errs.append("made must be a unix time (int)")
    for f in FIELDS:
        if f not in d:
            errs.append(f"{f} missing (use null when its feed failed)")
        elif d[f] is not None and not isinstance(d[f], dict):
            errs.append(f"{f} must be an object or null")
    kp = d.get("kp") or {}
    if kp and not (0 <= kp.get("now", -1) <= 9):
        errs.append("kp.now must be within 0..9")
    if kp and kp.get("storm") not in {g for _, g in STORM}:
        errs.append("kp.storm must be G0..G5")
    wind = d.get("wind") or {}
    if wind and not (0 < wind.get("speed_kms", 0) < 3000):
        errs.append("wind.speed_kms out of range")
    aur = d.get("aurora") or {}
    if aur and not (0 <= aur.get("here_pct", -1) <= 100 and 0 <= aur.get("max_pct", -1) <= 100):
        errs.append("aurora percentages must be within 0..100")
    if len(json.dumps(d)) > 4096:
        errs.append("space.json must stay under 4 KB")
    return errs


def read_feeds(path):
    with open(path, encoding="utf-8") as f:
        line = f.readline()
    return json.loads(line[len("window.SKOLL_DATA="):].rstrip().rstrip(";"))


if __name__ == "__main__":
    d = make_space(read_feeds(sys.argv[1] if len(sys.argv) > 1 else "data/feeds.js"))
    print(json.dumps(d, indent=1))
    problems = check(d)
    if problems:
        sys.exit("space.json problems: " + "; ".join(problems))
