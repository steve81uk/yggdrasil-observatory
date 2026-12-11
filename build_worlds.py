#!/usr/bin/env python3
"""Yggdrasil world builder. Standard library only.

Rebuilds the two heavy datasets that change slowly:
  data/exo.js   every confirmed exoplanet from the NASA Exoplanet Archive (TAP, pscomppars),
                with a computed Earth Similarity Index and catalogue-wide insights
  data/deep.js  coastlines reconstructed by plate tectonics (GPlates web service, Merdith 2021 model)
                at 18 moments from 750 million years ago to now, plus where key places were

Usage:  python build_worlds.py            # both
        python build_worlds.py --exo      # exoplanets only (about 30 s)
        python build_worlds.py --deep     # deep time only (a few minutes)
"""
import csv, io, json, math, statistics as st, sys, time, urllib.parse, urllib.request
HERE = __file__.rsplit("/", 1)[0] if "/" in __file__ else "."
HERE = HERE.replace("\\", "/")
def get(url, tries=3, timeout=90):
    err = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Yggdrasil/1.0 (personal observatory)"})
            return urllib.request.urlopen(req, timeout=timeout).read()
        except Exception as e:
            err = e; time.sleep(2 + i * 3)
    raise err

def build_exo():
    q = "select pl_name,hostname,sy_snum,sy_pnum,sy_dist,pl_orbsmax,pl_rade,pl_bmasse,pl_eqt,pl_insol,pl_orbper,st_teff,st_rad,st_spectype,disc_year,discoverymethod,ra,dec,cb_flag from pscomppars"
    raw = get("https://exoplanetarchive.ipac.caltech.edu/TAP/sync?" + urllib.parse.urlencode({"query": q, "format": "csv"}), timeout=180).decode()
    r = list(csv.DictReader(io.StringIO(raw)))
    M=sorted({x['discoverymethod'] for x in r})
    f=lambda s:float(s) if s not in ('',None) else None
    rows=[]
    for x in r:
        S=f(x['pl_insol']);R=f(x['pl_rade']);a=f(x['pl_orbsmax']);T=f(x['st_teff']);Rs=f(x['st_rad'])
        if S is None and a and T and Rs: S=Rs**2*(T/5772)**4/a**2
        esi=None
        if S and R: esi=1-math.sqrt(.5*(((S-1)/(S+1))**2+((R-1)/(R+1))**2))
        rnd=lambda v,k=3:None if v is None else round(v,k)
        rows.append([x['pl_name'],x['hostname'],int(x['sy_snum'] or 1),int(x['sy_pnum'] or 1),rnd(f(x['sy_dist']),3),rnd(a,4),rnd(R,2),rnd(f(x['pl_bmasse']),2),rnd(f(x['pl_eqt']),0),rnd(S,3),rnd(f(x['pl_orbper']),3),rnd(T,0),rnd(Rs,3),x['st_spectype'] or None,int(x['disc_year'] or 0),M.index(x['discoverymethod']),rnd(f(x['ra']),3),rnd(f(x['dec']),3),int(x['cb_flag'] or 0),rnd(esi,3)])
    # insights computed from the data
    ly=3.26156
    hz=[p for p in rows if p[9] and .35<p[9]<1.7 and p[6] and p[6]<1.8]
    near=sorted([p for p in hz if p[4]],key=lambda p:p[4])
    by=lambda m:sum(1 for p in rows if M[p[15]]==m)
    dists=[p[4]*ly for p in rows if p[4]]
    top=sorted([p for p in rows if p[19]],key=lambda p:-p[19])[:10]
    ins={"n":len(rows),"methods":{m:by(m) for m in M},"transitShare":by("Transit")/len(rows),"medianLy":st.median(dists),"within50":sum(1 for p in near if p[4]*ly<50),"hz":len(hz),"nearestHZ":[near[0][0],near[0][4]*ly],"twoSun":sum(1 for p in rows if p[2]>1),"circumbinary":sum(1 for p in rows if p[18]),"topESI":[[p[0],p[19],round(p[4]*ly,1) if p[4] else None] for p in top],"firstYear":min(p[14] for p in rows if p[14]),"thisYear":sum(1 for p in rows if p[14]==2026),"farthestLy":max(dists)}
    open(HERE + "/data/exo.js", "w", encoding="utf-8").write("window.SKOLL_EXO=" + json.dumps({"cols": "name host snum pnum distPc a rade masse eqt insol per teff srad spec year method ra dec cb esi".split(), "methods": M, "rows": rows, "insight": ins}, separators=(",", ":")) + ";")
    print(f"exo: {len(rows)} planets, {ins['hz']} temperate rocky, top ESI {ins['topESI'][0][0]}")

T = [0, 20, 50, 66, 100, 150, 200, 252, 300, 350, 400, 445, 500, 541, 600, 650, 700, 750]
PLACES = {"Chicxulub": (-89.5, 21.4), "England": (-0.0005, 51.4769), "Siberian Traps": (88.2, 69.3), "Deccan Traps": (73.8, 19.0), "Yellowstone": (-110.6, 44.4)}
def build_deep(model="MERDITH2021"):
    times, pts = {}, {n: {} for n in PLACES}
    for t in T:
        d = json.loads(get(f"https://gws.gplates.org/reconstruct/coastlines/?time={t}&model={model}"))
        polys = []
        for f in d["features"]:
            g = f["geometry"]; rings = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
            for poly in rings:
                q, last = [], None
                for x, y in poly[0]:
                    p = (round(x * 2), round(y * 2))
                    if p != last: q.append(p); last = p
                if len(q) >= 4: polys.append([c for p in q for c in p])
        times[t] = polys
        lo = ",".join(f"{a},{b}" for a, b in PLACES.values())
        c = json.loads(get(f"https://gws.gplates.org/reconstruct/reconstruct_points/?points={lo}&time={t}&model={model}"))["coordinates"]
        for (n, _), xy in zip(PLACES.items(), c):
            pts[n][t] = None if abs(xy[0]) > 900 else [round(xy[0], 2), round(xy[1], 2)]
        print(f"deep: {t:>4} Ma, {len(polys)} coastline polygons", flush=True)
    open(HERE + "/data/deep.js", "w", encoding="utf-8").write("window.SKOLL_DEEP=" + json.dumps({"model": model, "times": times, "pts": pts}, separators=(",", ":")) + ";")

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or "--exo" in a: build_exo()
    if not a or "--deep" in a: build_deep()
