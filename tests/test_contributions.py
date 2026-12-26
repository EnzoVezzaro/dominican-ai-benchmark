import copy,json,unittest
from pathlib import Path
from contribute import prepare,check
ROOT=Path(__file__).resolve().parents[1]
class Community(unittest.TestCase):
    def setUp(self): self.raw=json.loads((ROOT/"docs/evidence/aba/headless-perf-3x.json").read_text())
    def test_valid(self):
        d=prepare(self.raw,"test-user");self.assertEqual(d["review_status"],"submitted_unverified");self.assertEqual(len(d["battles"]),3)
        self.assertNotIn("score",d);self.assertNotIn("vote",d["battles"][0])
    def test_prompt(self):
        r=copy.deepcopy(self.raw);r["battles"][0]["prompt"]="private prompt";self.assertRaises(ValueError,prepare,r,"test-user")
    def test_key(self):
        r=copy.deepcopy(self.raw);r["battles"][0]["results"][0]["apiKey"]="example";self.assertRaises(ValueError,prepare,r,"test-user")
    def test_duplicate(self):
        r=copy.deepcopy(self.raw);r["battles"].append(r["battles"][0]);self.assertRaises(ValueError,prepare,r,"test-user")
    def test_repo(self):
        self.assertGreaterEqual(len(check()),1)
