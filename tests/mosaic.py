"""Exercise VIIRS image selection without requesting a live snapshot."""
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase, main
from unittest.mock import patch
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import collect

JPEG = b"\xff\xd8" + bytes(105000) + b"\xff\xd9"


class Mosaic(TestCase):
    def setUp(self):
        root = TemporaryDirectory()
        self.addCleanup(root.cleanup)
        location = patch.object(collect, "HERE", root.name)
        location.start()
        self.addCleanup(location.stop)
        self.out = Path(root.name) / "data" / "today.js"
        self.out.parent.mkdir()
        self.out.write_text("previous")

    @patch("urllib.request.urlopen")
    def test_high_resolution(self, fetch):
        fetch.return_value = BytesIO(JPEG)
        collect.gibs_today()
        self.assertIn("WIDTH=4096&HEIGHT=2048", fetch.call_args.args[0].full_url)
        self.assertIn("width:4096", self.out.read_text())

    @patch("urllib.request.urlopen")
    def test_fallback(self, fetch):
        fetch.side_effect = [TimeoutError(), BytesIO(JPEG)]
        collect.gibs_today()
        self.assertIn("WIDTH=2048&HEIGHT=1024", fetch.call_args.args[0].full_url)
        self.assertIn("width:2048", self.out.read_text())

    @patch("urllib.request.urlopen")
    def test_keep_last_good(self, fetch):
        fetch.side_effect = lambda *args, **kwargs: BytesIO(JPEG[:-20])
        with self.assertRaises(RuntimeError):
            collect.gibs_today()
        self.assertEqual(self.out.read_text(), "previous")


if __name__ == "__main__":
    main()
