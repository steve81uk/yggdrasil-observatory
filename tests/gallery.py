"""Package the complete output of render.py as a self-contained 4K gallery."""
import json
from pathlib import Path
import sys
from zipfile import ZipFile
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def package(source, destination):
    core = (ROOT / "core.js").read_text()
    groups = json.loads(core.split("const GROUPS=")[1].split(";")[0])
    home = json.loads(core.split("const MODS=")[1].split(".concat")[0])
    pages = home + [row for _, _, group in groups for row in group]
    entries = [(Path(file).stem + ".jpg", title) for file, title, *_ in pages]
    if sorted(source.glob("*.jpg")) != sorted(source / name for name, _ in entries):
        raise ValueError("Render each destination once before packaging.")
    manifest = source / "chambers" / "titles.json"
    if manifest.exists():
        i = next(i for i, (file, _) in enumerate(entries) if file == "tree.jpg") + 1
        chambers = []
        for name, title in json.loads(manifest.read_text()):
            if Path(name).name != name or Path(name).suffix != ".jpg":
                raise ValueError("Invalid chamber filename")
            chambers.append(("chambers/" + name, "Tree · " + title))
        entries[i:i] = chambers
    for file, _ in entries:
        with Image.open(source / file) as image:
            if image.size != (3840, 2160):
                raise ValueError(f"{file} is {image.size}")
            image.load()
    template = Path(__file__).with_name("gallery.html.in").read_text()
    html = template.replace("/*PAGES*/[]", json.dumps(entries).replace("<", r"\u003c"))
    with ZipFile(destination, "w") as archive:
        archive.writestr("index.html", html)
        archive.write(ROOT / "DATA-LICENSES.md", "DATA-LICENSES.md")
        archive.writestr("Read me.txt", """Yggdrasil Earth & Space Observatory
Extract the entire archive and open index.html in your browser.
Browse the 4K stills with the left and right arrow keys, the menu or a swipe.
F toggles fullscreen on supported browsers. Tap an image to hide or show controls.
These are single-viewport snapshots. Some destinations use an offline data snapshot.
For the interactive project visit https://github.com/steve81uk/yggdrasil-observatory
Earth texture credits and other data sources are in DATA-LICENSES.md.
""")
        for file, _ in entries:
            archive.write(source / file, file)
    print(f"Verified and packaged {len(entries)} UHD captures in {destination}")


if __name__ == "__main__":
    package(Path(sys.argv[1]), Path(sys.argv[2]))
