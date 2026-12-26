"""Read-only model inventory refresh. Never invoke inference or modify a registry automatically."""
import argparse, datetime as dt, json, os, urllib.request, urllib.error
from pathlib import Path
from dab_runner import NoRedirect,read_json,write_json
ROOT=Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument("--output",required=True)
p.add_argument("--allow-network",action="store_true")
a=p.parse_args();providers=read_json(ROOT/"configs/providers.json")
rows=[]
for name,c in providers.items():
    key_env=c.get("key_env")
    if not a.allow_network:
        rows.append({"provider":name,"status":"not_checked_network_disabled"});continue
    if not key_env: # local server availability is not implied
        rows.append({"provider":name,"status":"local_runner_not_selected"});continue
    key=os.environ.get(key_env)
    if not key:
        rows.append({"provider":name,"status":"no_credential"});continue
    headers={"Accept":"application/json"}
    if c["catalog_format"]=="anthropic":headers.update({"x-api-key":key,"anthropic-version":"2023-06-01"})
    elif c["catalog_format"]=="gemini":headers["x-goog-api-key"]=key
    else:headers["Authorization"]="Bearer "+key
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect()).open(urllib.request.Request(c["catalog"],headers=headers),timeout=15) as res:
            raw=res.read(2_000_001)
        if len(raw)>2_000_000:raise ValueError
        obj=json.loads(raw)
        entries=obj.get("models" if c["catalog_format"]=="gemini" else "data",[])
        keyfield="name" if c["catalog_format"]=="gemini" else "id"
        ids=sorted({x[keyfield] for x in entries if isinstance(x,dict) and isinstance(x.get(keyfield),str)})
        rows.append({"provider":name,"status":"catalog_page_received","model_ids":ids,"pagination_not_followed":bool(obj.get("nextPageToken") or obj.get("has_more"))})
    except urllib.error.HTTPError as e:rows.append({"provider":name,"status":f"http_{e.code}"})
    except (OSError,ValueError,TypeError,urllib.error.URLError):rows.append({"provider":name,"status":"unavailable"})
write_json(Path(a.output),{"protocol":"dab-model-inventory/v1","checked_at":dt.datetime.now(dt.timezone.utc).isoformat(),"providers":rows})
