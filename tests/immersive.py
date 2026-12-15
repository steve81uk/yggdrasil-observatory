"""Check fullscreen travel, detail, quiz feedback, deep links and offline assets."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from smoke import serve, PORT, ROOT

HOME = f"http://127.0.0.1:{PORT}/"


def main():
    errors = []
    server = serve()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"),
                args=["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
            page = browser.new_page(viewport={"width": 1280, "height": 720})
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.set_default_timeout(90000)
            page.goto(HOME)
            page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
            page.wait_for_function("navigator.serviceWorker.controller !== null")
            assert sorted(page.evaluate("SK.modules.map(m=>m[0])")) == sorted(p.name for p in Path(ROOT).glob("*.html"))
            page.click("#skfull")
            page.wait_for_function("!!document.fullscreenElement")
            page.click("#all")
            page.click('[data-tg="detail"]')
            assert page.evaluate("SK.ultra && SK.pixelRatio()===3")
            page.fill("#skwq","Earth Alive")
            page.click("#skwl button:first-child")
            page.wait_for_function("document.querySelector('#skportal')?.contentWindow.SK?.page==='earth.html'")
            frame=page.frame_locator("#skportal")
            frame.locator(".stagefill").wait_for()
            page.wait_for_function("document.querySelector('#skportal').contentDocument.querySelector('#cv')?.width === 3840")
            dimensions=frame.locator("#cv").evaluate("c=>[c.width,c.height,c.clientWidth,c.clientHeight,window.SK.land.length>0]")
            assert dimensions == [3840,2160,1280,720,True], dimensions
            page.click("#skclean")
            assert not frame.locator(".hud").first.is_visible()
            page.click("#skclean")
            page.click("#skback")
            assert page.evaluate("!!document.fullscreenElement && !window.SKPORTAL")
            print("Fullscreen, 4K map, panels and return passed",flush=True)

            page.click("#field")
            page.locator("#trip .route").first.click()
            page.locator("#choices button").first.click()
            assert page.locator("#choices .answer").count()==1
            page.click("#next")
            page.click("#visit")
            frame.locator("#p-shield").wait_for()
            assert frame.locator("#tb-shield").get_attribute("aria-selected")=="true"
            for name in ("bridge","skiff","tower","relay","tsunami","lantern","iss","compass","shield","tide"):
                frame.locator("body").evaluate("(el,t)=>window.tab(t)", name)
                assert frame.locator("#p-"+name).is_visible(),name
            page.click("#skback")
            page.locator("#trip[open]").wait_for()
            page.click("#trip .dismiss")
            assert page.evaluate("!!document.fullscreenElement")
            print("Guided trip and all ten World Tree chambers passed",flush=True)

            page.context.set_offline(True)
            page.evaluate("SK.portal('tree.html?tab=compass')")
            frame.locator("#p-compass").wait_for()
            page.click("#skback")
            page.evaluate("SK.portal('deeptime.html')")
            frame.locator("#g").wait_for()
            assert frame.locator("body").evaluate("()=>!!window.d3")
            print("Offline chamber link and local D3 passed",flush=True)
            page.click("#skback")
            page.click("#skfs")
            page.wait_for_function("!document.fullscreenElement")
            page.close()

            # Verify the non-WebGL path actually draws an interactive Earth.
            phone=browser.new_page(viewport={"width": 390, "height": 844},service_workers="block")
            phone.on("pageerror", lambda e: errors.append(str(e)))
            phone.set_default_timeout(90000)
            phone.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
              HTMLCanvasElement.prototype.getContext=function(type,...args){
                return type.includes('webgl')?null:original.call(this,type,...args);
              }""")
            phone.goto(HOME)
            phone.wait_for_function("window.hubReady && document.querySelector('#orb.atlas')")
            sample="""() => {
                const c=document.getElementById('earth');
                const d=c.getContext('2d').getImageData(c.width/2-20,c.height/2-20,40,40).data;
                return d.reduce((n,x)=>n+x,0);
            }"""
            before=phone.evaluate(sample)
            assert before > 40*40*255
            phone.locator("#earth").press("ArrowRight")
            phone.wait_for_function("("+sample+")()!=="+str(before))
            phone.click("#sun")
            phone.wait_for_function("document.querySelector('#lesson').textContent.includes('Sun height')")
            phone.click("#reset")
            phone.click("#skwb")
            assert phone.locator(".skrealms a").count() == len(list(Path(ROOT).glob("*.html")))
            phone.get_by_role("button",name="Version & updates").click()
            phone.locator("#skver").wait_for()
            phone.click("#skver [data-close]")
            phone.click("#skwb")
            phone.get_by_role("button",name="Explain this page").click()
            phone.locator(".sktoast.on").wait_for()
            print("Software globe, mobile directory, updates and explanations passed",flush=True)
            browser.close()
    finally:
        server.shutdown()
    assert not errors, errors


if __name__ == "__main__":
    main()
