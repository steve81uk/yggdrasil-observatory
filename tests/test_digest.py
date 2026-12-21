"""Unit tests for digest.py (space.json). Run: python tests/test_digest.py"""
import json, os, sys, unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import digest  # noqa: E402

FEED = {
    "made": 1797875429, "loc": [51.4769, -0.0005],
    "space": {
        "kp": [["2026-12-21T09:00", 2.0, "o"], ["2026-12-21T12:00", 4.0, "o"], ["2026-12-21T15:00", 5.33, "e"],
               ["2026-12-21T18:00", 6.0, "e"], ["2026-12-21T21:00", 4.0, "p"]],
        "kpnow": [["2026-12-21T17:40", 4.33], ["2026-12-21T17:50", 4.67]],
        "wind": [["2026-12-21T17:35", 400.0, 2.0], ["2026-12-21T17:40", 612.4, 8.31]],
        "mag": [["2026-12-21T17:40", 12.0, -9.5, 1.0]],
        "ovation": {"obs": "x", "fc": "2026-12-21T18:56:00Z", "p": [[0, 50, 3], [0, 52, 40], [180, 70, 90]]},
    },
    "xray": [["2026-12-21T17:44", 2.4e-05]],
    "cycle": [["2026-11", 67.0]],
    "quakes": [[4.9, 0, 0, 10, 0, "A"], [7.1, 44.0, 147.6, 79.7, 0, "East of Hokkaido, Japan"], [5.0, 1, 1, 5, 0, "B"]],
    "neo": [["far", "2026-Dec-21", 0.02, 9.3, 27], ["2026 YP", "2026-Dec-27 10:05", 0.00362, 2.32, 28]],
}


class DigestTests(unittest.TestCase):
    def test_full_feed(self):
        s = digest.make_space(FEED)
        self.assertEqual(digest.check(s), [])
        self.assertEqual(s["kp"]["now"], 4.0)             # last observed: the 'e' rows are a forecast
        self.assertEqual((s["kp"]["nowcast"], s["kp"]["nowcast_at"]), (4.67, "2026-12-21T17:50"))
        self.assertEqual(s["kp"]["storm"], "G0")              # Kp 4 is below storm level
        self.assertEqual(s["kp"]["forecast_max_24h"], 6.0)
        self.assertEqual(s["kp"]["storm_forecast"], "G2")
        self.assertEqual(s["wind"]["speed_kms"], 612.4)
        self.assertEqual(s["mag"]["bz_nt"], -9.5)
        self.assertEqual(s["xray"]["class"], "M2.4")
        self.assertEqual(s["aurora"], {"max_pct": 90, "here_pct": 40, "loc": [51.4769, -0.0005], "at": "2026-12-21T18:56:00Z"})
        self.assertEqual(s["quakes"]["biggest"]["place"], "East of Hokkaido, Japan")
        self.assertEqual(s["quakes"]["count_m5"], 2)
        self.assertEqual(s["neo"]["name"], "2026 YP")
        self.assertAlmostEqual(s["neo"]["lunar_distances"], 1.41, places=2)
        self.assertLess(len(json.dumps(s)), 1500)

    def test_failed_feeds_become_null_not_missing(self):
        s = digest.make_space({"made": 1, "space": {"kp": []}, "quakes": "garbage"})
        self.assertEqual(digest.check(s), [])
        for f in digest.FIELDS:
            self.assertIn(f, s)
            self.assertIsNone(s[f])

    def test_flare_classes(self):
        self.assertEqual(digest.flare_class(1.9e-07), "B1.9")
        self.assertEqual(digest.flare_class(3.0e-04), "X3.0")
        self.assertEqual(digest.flare_class(5e-09), "A0.5")

    def test_check_catches_bad_files(self):
        bad = digest.make_space(FEED); bad["kp"]["now"] = 11; del bad["neo"]; bad["schema"] = "x"
        errs = " ".join(digest.check(bad))
        for phrase in ("schema", "kp.now", "neo missing"):
            self.assertIn(phrase, errs)


if __name__ == "__main__":
    unittest.main()
