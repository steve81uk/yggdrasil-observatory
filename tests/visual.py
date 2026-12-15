"""Visual regression and layout test.

Run from the repo root:
  python tests/visual.py            compare every page with the saved baseline
  python tests/visual.py --update   save new baselines (do this after a design change you meant to make)

Two checks per page and size (desktop 1280 and phone 412 wide):
1. Overflow: the page must not scroll sideways. This is a hard failure.
2. Look: a tiny 48 by 32 grey picture of the page is compared with the baseline. A big change is a warning,
   because many pages show live data and moving things. Baselines are in tests/visual-baseline.json.
"""
import glob, http.server, os, sys, threading, functools, json, io
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, "tests", "visual-baseline.json")
PORT = 8766
SIZES = [("desk", 1280, 800), ("phone", 412, 800)]
LIMIT = 28  # mean grey difference out of 255 before we warn


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def tiny(png):
    im = Image.open(io.BytesIO(png)).convert("L").resize((48, 32))
    return list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())


def main():
    update = "--update" in sys.argv
    old = {} if update or not os.path.exists(BASE) else json.load(open(BASE))
    new, hard, soft = {}, [], []
    pages = sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, "*.html")))
    srv = serve()
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        for name in pages:
            for tag, w, h in SIZES:
                pg = br.new_page(viewport={"width": w, "height": h}, service_workers="block")
                print(name, tag, flush=True)
                pg.on("pageerror", lambda err: hard.append(f"{name} {tag}: {err}"))
                if os.getenv("YGG_LOCAL_ONLY"):
                    pg.route("https://**/*", lambda route: route.abort())
                try:
                    pg.goto(f"http://127.0.0.1:{PORT}/{name}", wait_until="load", timeout=90000)
                    pg.wait_for_timeout(1500)
                    if not pg.query_selector(".skbar,html[data-nonav]"):
                        hard.append(f"{name} {tag}: no navigation")
                    over = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                    if over > 2:
                        hard.append(f"{name} {tag}: scrolls sideways by {over}px")
                    key = f"{name}@{tag}"
                    new[key] = tiny(pg.screenshot(timeout=90000))
                    if key in old:
                        d = sum(abs(a - b) for a, b in zip(new[key], old[key])) / len(new[key])
                        if d > LIMIT:
                            soft.append(f"{key}: looks different (score {d:.0f})")
                except Exception as e:
                    hard.append(f"{name} {tag}: {e}")
                finally:
                    pg.close()
        br.close()
    srv.shutdown()
    if update or not os.path.exists(BASE):
        json.dump(new, open(BASE, "w"), separators=(",", ":"))
        print(f"Saved baselines for {len(new)} page views.")
    for s in soft:
        print("WARN", s)
    for s in hard:
        print("FAIL", s)
    if hard:
        sys.exit(1)
    print(f"Layout ok on {len(new)} page views. {len(soft)} look warnings.")


if __name__ == "__main__":
    main()
