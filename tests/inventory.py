"""Check every local destination has a route and is bundled for offline visits."""
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
PAGES = {p.name for p in ROOT.glob("*.html")}
SHELL = set(json.loads((ROOT / "sw.js").read_text().split("const SHELL = ")[1].split(";")[0]))


class Inventory(unittest.TestCase):
    def test_cached_files_exist(self):
        self.assertFalse([path for path in SHELL if not (ROOT / path).exists()])
        self.assertFalse(PAGES - SHELL)

    def test_local_dependencies(self):
        for name in PAGES:
            deps = re.findall(r'<(?:script|link) [^>]*?(?:src|href)="([^"]+)"', (ROOT / name).read_text())
            for dep in deps:
                if not dep.startswith("https:") and dep not in ("data/feeds.js","data/today.js"):
                    self.assertIn(dep, SHELL, name)

    def test_land_maps(self):
        for name in PAGES:
            html = (ROOT / name).read_text()
            if "SK.drawLand(" in html or "SK.landPath(" in html:
                self.assertIn('src="data/land.js"',html,name)
                self.assertLess(html.index('src="data/land.js"'), html.index('src="core.js"'),name)

    def test_every_landmark(self):
        world = (ROOT / "world.html").read_text()
        sites = world.split("const SITE=")[1].split("for(const s of SITE)")[0]
        rows = re.findall(r'\["([\w]+\.html)","[^"]+","([a-z]+)",-?\d+,-?\d+,',sites)
        self.assertCountEqual((name for name, _ in rows), PAGES - {"world.html"})
        for name, kind in rows:
            self.assertIn('t==="'+kind+'"',world,name)

    def test_trails(self):
        tree = (ROOT / "tree.html").read_text()
        trips = (ROOT / "trails.js").read_text()
        for page,tab in re.findall(r'"(\w+\.html)(?:\?tab=(\w+))?"',trips):
            self.assertIn(page,PAGES)
            if tab:
                self.assertIn('data-tab="'+tab+'"',tree)


if __name__ == "__main__":
    unittest.main()
