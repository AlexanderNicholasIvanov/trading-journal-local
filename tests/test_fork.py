from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ForkSmokeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")

    def test_no_upstream_analytics_or_remote_fonts(self):
        self.assertNotIn("goatcounter", self.html.lower())
        self.assertNotIn("fonts.googleapis.com", self.html)
        self.assertNotIn("fonts.gstatic.com", self.html)

    def test_backup_shortcut(self):
        self.assertIn('class="store-pill backup-link" href="#config"', self.html)
        self.assertIn("Back up in Settings", self.html)

    def test_license_retained(self):
        self.assertIn("MIT License", (ROOT / "LICENSE").read_text(encoding="utf-8"))

if __name__ == "__main__":
    unittest.main()
