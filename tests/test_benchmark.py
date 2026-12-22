import json, subprocess, sys, unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
class BenchmarkTests(unittest.TestCase):
    def test_dataset_has_twenty_unique_challenges(self):
        data = json.loads((ROOT / "challenges.json").read_text(encoding="utf-8"))
        self.assertEqual(len(data["challenges"]), 20)
        ids = [c["id"] for c in data["challenges"]]
        self.assertEqual(len(ids), len(set(ids)))
    def test_cli_lists_all_challenges(self):
        result = subprocess.run([sys.executable, str(ROOT / "dab.py"), "list"], capture_output=True, text=True, check=True)
        self.assertEqual(len(result.stdout.strip().splitlines()), 20)
    def test_cli_show_prints_prompt(self):
        result = subprocess.run([sys.executable, str(ROOT / "dab.py"), "show", "DAB-001"], capture_output=True, text=True, check=True)
        self.assertIn("Klk", result.stdout)
if __name__ == "__main__": unittest.main()
