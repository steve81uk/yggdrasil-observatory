"""Export a 4K gallery and check viewport geometry. Run from the repository root.

python tests/render.py /tmp/observatory [planet.html ...]
Set CHROMIUM_PATH to use a system browser. Only local files are requested.
"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from smoke import serve, PORT

WIDTH, HEIGHT = 3840, 2160
GEOMETRY = """() => {
 const e=document.documentElement, nav=document.querySelector('.skbar');
 const screen=document.querySelector('.stagefill,body>#c,body>#stage:not(.stage),body>#wrap');
 return { overflow:e.scrollWidth-innerWidth, bar:nav?nav.scrollWidth-innerWidth:0,
   stage:screen?[screen.clientWidth,screen.clientHeight]:null,
   canvases:[...document.querySelectorAll('canvas')].filter(c=>c.clientWidth).map(c=>[c.id,c.width,c.height]) };
}"""


def chambers(page, folder):
    """Export the interactive instruments below the World Tree overview."""
    folder.mkdir(exist_ok=True)
    titles = page.locator(".tabs [data-tab]").evaluate_all(
        "nodes=>nodes.map(b=>[b.dataset.tab,b.textContent])")
    manifest = []
    for key, title in titles:
        page.evaluate("""key=>{
          window.tab(key);
          document.querySelector('.tgrp').scrollIntoView();
        }""",key)
        page.locator("#p-"+key).wait_for()
        page.wait_for_timeout(450)
        name = key + ".jpg"
        page.screenshot(path=folder / name,quality=94)
        manifest.append([name,title])
        print("Chamber", title, flush=True)
    (folder / "titles.json").write_text(json.dumps(manifest))


def main(folder, files):
    folder.mkdir(parents=True, exist_ok=True)
    errors = []
    server = serve()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),
                args=["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
            for name in files:
                page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT},
                                        service_workers="block")
                page.set_default_timeout(180000)
                page.add_init_script("localStorage.setItem('ygg-detail','4k')")
                page.route("https://**/*", lambda route: route.abort())
                page.on("pageerror", lambda err, key=name: errors.append((key, str(err))))
                print(name, flush=True)
                try:
                    page.goto(f"http://127.0.0.1:{PORT}/{name}", timeout=180000)
                    if name != "genesis.html":
                        page.evaluate("SK.fullscreen()")
                        page.wait_for_function("!!document.fullscreenElement")
                    page.evaluate("document.fonts.ready.then(()=>true)")
                    if name == "world.html":
                        page.evaluate("document.getElementById('ccok').click()")
                    if name == "satview.html":
                        # Include the horizon even when the station is over an unlit ocean.
                        page.evaluate("""document.querySelector('[data-m="chase"]').click()""")
                    if name == "genesis.html":
                        page.click("#skip")
                    page.wait_for_timeout(1500)
                    if name == "index.html":
                        page.wait_for_function("window.hubReady === true")
                        page.wait_for_timeout(350)
                    info = page.evaluate(GEOMETRY)
                    print(info, flush=True)
                    if info["overflow"] > 2 or info["bar"] > 2:
                        errors.append((name, "horizontal overflow"))
                    if info["stage"] and name not in ("aurora.html","menagerie.html"):
                        if info["stage"] != [WIDTH,HEIGHT]:
                            errors.append((name, "stage does not fill viewport"))
                    page.screenshot(path=folder / (Path(name).stem+".jpg"),quality=94, timeout=180000)
                    if name == "tree.html":
                        chambers(page,folder / "chambers")
                except Exception as err:
                    print("Render error", name, err, flush=True)
                    errors.append((name,str(err)))
                finally:
                    page.close()
            browser.close()
    finally:
        server.shutdown()
    for item in errors:
        print("FAIL", *item)
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1]), sys.argv[2:] or sorted(p.name for p in Path().glob("*.html"))))
