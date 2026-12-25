"""Generate a single explicit direct text config; no network or paid calls here."""
import argparse,re
from pathlib import Path
from dab_runner import read_json,write_json,validate_config
ROOT=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument("--provider",required=True);p.add_argument("--model",required=True)
p.add_argument("--output",required=True);p.add_argument("--max-tokens",type=int,default=1024)
p.add_argument("--temperature",type=float,default=None)
a=p.parse_args()
providers=read_json(ROOT/"configs/providers.json")
if a.provider not in providers:p.error("Provider not listed")
if not re.fullmatch(r"[A-Za-z0-9_.:/-]{1,150}",a.model) or ".." in a.model:p.error("Invalid exact model identifier")
r=providers[a.provider]
settings={"max_tokens":a.max_tokens}
if a.temperature is not None:settings["temperature"]=a.temperature
conf={"name":f"{a.provider} {a.model}","provider":a.provider,"model":a.model,"harness":"direct-http","harness_version":"1","track":"model_only",
      "adapter":r["adapter"],"endpoint":r["endpoint"].replace("{model}",a.model),"capabilities":["text"],
      "system_prompt_reference":"provider-default","tools":[],"settings":settings,"timeout_seconds":120}
if r.get("key_env"):conf["api_key_env"]=r["key_env"]
validate_config(conf);write_json(Path(a.output),conf)
