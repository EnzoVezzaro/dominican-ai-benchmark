import copy,json,unittest
from pathlib import Path
from contribute import prepare,check,clean_receipt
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
    def test_native_receipt(self):
        r={"protocol":"dab-ollama-perf/v1","transport":"ollama-native-chat","runtime":"0.40.25","model_digest":"a"*64,"quantization":"Q4_K_M","device":{"os":"darwin","arch":"arm64","memory_gib":16},"warm_policy":"observe_only_no_forced_unload","resident_before":False,"options":{"temperature":0,"seed":42},"duration_unit":"ns","phases":{"total_duration":1000000000,"load_duration":100000000,"prompt_eval_duration":200000000,"eval_duration":500000000,"prompt_eval_count":50,"eval_count":20}}
        x=copy.deepcopy(self.raw);x["battles"][0]["results"][0]["performance_receipt"]=r
        d=prepare(x,"test-user");self.assertEqual(d["battles"][0]["results"][0]["performance_receipt"],r)
        r["device"]["hostname"]="private";self.assertRaises(ValueError,clean_receipt,r)
    def test_repo(self):
        self.assertGreaterEqual(len(check()),1)
