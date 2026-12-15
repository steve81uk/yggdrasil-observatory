"""Smoke test: open every page in headless Chromium and fail on any uncaught JavaScript error.

Run from the repo root:  python tests/smoke.py
Used by .github/workflows/pages.yml before the site is uploaded, so a broken page
blocks the deploy and the last good version stays live.
"""
import glob, http.server, os, sys, threading, functools
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.getenv("YGG_TEST_PORT","8765"))
# network noise from third-party services is not a page bug
IGNORE = ("Failed to load resource", "net::ERR", "429", "favicon", "Service worker", "WebGL", "GPU stall")


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def main():
    pages = sorted(os.path.basename(p) for p in glob.glob(os.path.join(ROOT, "*.html")))
    srv = serve()
    bad = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        for name in pages:
            for vp in ({"width": 1280, "height": 800}, {"width": 412, "height": 915}):
                ctx = b.new_context(viewport=vp, service_workers="block")
                pg = ctx.new_page()
                errs = []
                pg.on("pageerror", lambda e, errs=errs: errs.append("pageerror: " + str(e)))
                pg.on("console", lambda m, errs=errs: m.type == "error" and not any(i in m.text for i in IGNORE) and errs.append("console: " + m.text))
                try:
                    pg.goto(f"http://127.0.0.1:{PORT}/{name}", wait_until="load", timeout=45000)
                    pg.wait_for_timeout(2500)
                    if not pg.query_selector(".skbar") and not pg.query_selector("html[data-nonav]"):
                        errs.append("navigation bar missing (core.js did not run)")
                except Exception as e:  # a page that never loads is a failure too
                    errs.append("load: " + str(e)[:200])
                if errs:
                    bad[f"{name} @{vp['width']}"] = errs
                print(("FAIL " if errs else "ok   ") + f"{name:16} {vp['width']}px", flush=True)
                ctx.close()
        b.close()
    srv.shutdown()
    if bad:
        print("\nErrors:")
        for k, v in bad.items():
            for e in v[:5]:
                print(f"  {k}: {e[:300]}")
        sys.exit(1)
    print(f"\nAll {len(pages)} pages loaded without script errors on desktop and phone sizes.")


if __name__ == "__main__":
    main()
