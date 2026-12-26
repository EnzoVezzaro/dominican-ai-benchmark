"""Synthetic transport fixture only — NOT a language model or a benchmark result."""
import json,sys
from pathlib import Path
req=json.load(sys.stdin)
assert set(req)=={"protocol","challenge_id","prompt","output_mode","repetition","seed","inputs"}
if req["output_mode"]!="text":
    print(json.dumps({"status":"unsupported","error_code":"fixture_text_only"}))
else:
    print(json.dumps({"status":"completed","text":"TRANSPORT FIXTURE ONLY; no cultural judgment or model output."}))
