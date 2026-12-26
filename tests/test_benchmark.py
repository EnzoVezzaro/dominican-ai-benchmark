import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class BenchmarkTests(unittest.TestCase):
    def test_dataset_has_at_least_ninety_unique_challenges(self):
        data = json.loads((ROOT / "challenges.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(data["challenges"]), 90)
        ids = [c["id"] for c in data["challenges"]]
        self.assertEqual(len(ids), len(set(ids)))

    def test_every_challenge_has_one_valid_profile(self):
        data = json.loads((ROOT / "challenges.json").read_text(encoding="utf-8"))
        profiles = json.loads((ROOT / "benchmarks/evaluation_profiles.json").read_text(encoding="utf-8"))
        known = set(profiles["profiles"])
        self.assertEqual(set(profiles["challenge_assignments"]), {c["id"] for c in data["challenges"]})
        for challenge in data["challenges"]:
            self.assertIn(challenge["evaluation_profile"], known)
            self.assertEqual(profiles["challenge_assignments"][challenge["id"]], challenge["evaluation_profile"])

    def test_new_modalities_are_represented(self):
        data = json.loads((ROOT / "challenges.json").read_text(encoding="utf-8"))
        modes = {c.get("output_mode", "text") for c in data["challenges"]}
        self.assertTrue({"text", "image", "audio", "image+audio", "document"}.issubset(modes))

    def test_creative_tasks_require_artifact_delivery(self):
        data = json.loads((ROOT / "challenges.json").read_text(encoding="utf-8"))
        for challenge in data["challenges"]:
            if challenge.get("output_mode") in {"image", "audio", "image+audio"}:
                self.assertTrue(any(
                    word in criterion.lower()
                    for criterion in challenge["criteria"]
                    for word in ("actual", "delivers", "playable")
                ), challenge["id"])

    def test_cli_lists_all_challenges(self):
        result = subprocess.run([sys.executable, str(ROOT / "dab.py"), "list"], capture_output=True, text=True, check=True)
        data = json.loads((ROOT / "challenges.json").read_text(encoding="utf-8"))
        self.assertEqual(len(result.stdout.strip().splitlines()), len(data["challenges"]))

    def test_cli_show_prints_prompt(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "dab.py"), "show", "DAB-001"],
            capture_output=True, text=True, check=True
        )
        self.assertIn("Klk", result.stdout)

    def test_export_is_valid_jsonl(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "dab.py"), "export"],
            capture_output=True, text=True, check=True
        )
        rows = [json.loads(line) for line in result.stdout.splitlines()]
        data = json.loads((ROOT / "challenges.json").read_text(encoding="utf-8"))
        self.assertEqual(len(rows), len(data["challenges"]))

    def test_validate_command_passes(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "dab.py"), "validate"],
            capture_output=True, text=True, check=True
        )
        self.assertIn("challenges mapped", result.stdout)


if __name__ == "__main__":
    unittest.main()
