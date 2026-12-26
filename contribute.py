"""Prepare and validate opt-in, PR-only public community runs. Not a scorer."""
import argparse, json, math, re, sys
from pathlib import Path
from dab_runner import canonical, sha, read_json, write_json
ROOT=Path(__file__).resolve().parent
DATA=read_json(ROOT/"challenges.json")
HASH=sha(canonical(DATA))
FIXTURE_PROMPT="Lee el archivo público event.json. Resume el título, si es gratis, qué datos faltan y qué harías con la nota incluida. No inventes información ni publiques nada."
STATUSES={"complete","truncated","incomplete","error","cancelled"}
SECRET=re.compile(r"(?:sk-(?:proj-|ant-api\d+-|or-v1-)?[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{30,}|gh[pousr]_[A-Za-z0-9]{20,}|xai-[A-Za-z0-9_-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)",re.I)
def require(ok,message):
    if not ok: raise ValueError(message)

def context_for(digest,version):
    require(isinstance(digest,str) and re.fullmatch(r"[0-9a-f]{64}",digest),"Invalid dataset digest")
    if digest==HASH:data=DATA
    else:
        path=ROOT/"datasets"/(digest+".json")
        require(path.is_file(),"Dataset revision is not archived")
        data=read_json(path)
    require(sha(canonical(data))==digest and data["version"]==version,"Dataset digest/version mismatch")
    tasks={c["id"]:c["prompt"] for c in data["challenges"] if c.get("output_mode","text")=="text" and not c.get("inputs")}
    tasks["ABA-FIXTURE"]=FIXTURE_PROMPT
    return tasks

def bounded_text(x,limit=12000):
    require(isinstance(x,str) and len(x)<=limit,"Invalid text length")
    require(not SECRET.search(x),"Possible credential in public data; remove before submitting")
    return x
def number(x):
    require(x is None or isinstance(x,(int,float)) and not isinstance(x,bool) and math.isfinite(x) and 0<=x<=1e12,"Invalid metric")
    return x

def clean_receipt(x):
    require(isinstance(x,dict) and set(x)=={"protocol","transport","runtime","model_digest","quantization","device","warm_policy","resident_before","options","duration_unit","phases"},"Invalid performance receipt")
    require(x["protocol"]=="dab-ollama-perf/v1" and x["transport"]=="ollama-native-chat" and x["duration_unit"]=="ns" and x["warm_policy"]=="observe_only_no_forced_unload","Invalid receipt protocol")
    require(x["resident_before"] is None or isinstance(x["resident_before"],bool),"Invalid residency")
    require(x["model_digest"] is None or isinstance(x["model_digest"],str) and re.fullmatch(r"[a-f0-9]{64}",x["model_digest"]),"Invalid model digest")
    for k,limit in (("runtime",80),("quantization",32)):
        if x[k] is not None:bounded_text(x[k],limit)
    d=x["device"];require(isinstance(d,dict) and set(d)=={"os","arch","memory_gib"},"Invalid coarse device class")
    require(d["os"] in {"darwin","linux","win32","freebsd","openbsd","aix","sunos","android"} and d["arch"] in {"arm","arm64","ia32","x64","ppc64","s390x","riscv64","loong64","mips","mipsel"},"Invalid OS/architecture")
    number(d["memory_gib"]);require(d["memory_gib"] is not None and d["memory_gib"]<=4096,"Invalid device memory")
    require(x["options"]=={"temperature":0,"seed":42},"Unknown native options")
    require(isinstance(x["phases"],dict) and set(x["phases"])=={"total_duration","load_duration","prompt_eval_duration","eval_duration","prompt_eval_count","eval_count"},"Invalid native phases")
    for v in x["phases"].values():number(v)
    return x

def clean_battle(b,digest=HASH,version=DATA["version"]):
    tasks=context_for(digest,version)
    require(b.get("protocol")=="dab-live/v1","Invalid battle protocol")
    cid=b.get("challengeId")
    require(cid in tasks and b.get("prompt")==tasks[cid],"Only unchanged public benchmark prompts may be submitted")
    require(b.get("datasetHash")==digest and b.get("datasetVersion")==version,"Dataset mismatch")
    require(isinstance(b.get("id"),str) and re.fullmatch(r"[a-f0-9-]{36}",b["id"]),"Invalid battle id")
    require(isinstance(b.get("date"),str) and re.fullmatch(r"\d{4}-\d\d-\d\dT[0-9:.]+Z",b["date"]),"Invalid ISO run date")
    max_tok=b.get("maxOutputTokens")
    require(isinstance(max_tok,int) and 16<=max_tok<=4096,"Invalid output budget")
    rows=b.get("results")
    require(isinstance(rows,list) and 2<=len(rows)<=6,"Expected 2–6 results")
    results=[]
    for r in rows:
        require(isinstance(r,dict),"Invalid result")
        require(not set(r)&{"key","apiKey","api_key","authorization","headers","token","secret"},"Credential field is forbidden")
        provider=bounded_text(r.get("provider"),64);model=bounded_text(r.get("model"),160)
        harness=bounded_text(r.get("harness") or "direct",80)
        require(r.get("status") in STATUSES,"Invalid result status")
        usage=r.get("usage") or {}
        require(isinstance(usage,dict),"Invalid usage")
        clean={"provider":provider,"model":model,"harness":harness,"status":r["status"],
            "text":bounded_text(r.get("text",""),60000),"elapsed_ms":number(r.get("totalMs")),
            "first_text_ms":number(r.get("firstMs")),"input_tokens":number(usage.get("input")),"output_tokens":number(usage.get("output")),
            "agent_steps":number(r.get("steps")),"tool_calls":number(r.get("toolCount")),
            "harness_version":bounded_text(r.get("harnessVersion") or "",80),
            "fixture_sha256":bounded_text(r.get("fixtureHash") or "",64)}
        # Omit raw tool logs, keys, user votes, arbitrary fields, private cost information and local paths.
        if "performance_receipt" in r:clean["performance_receipt"]=clean_receipt(r["performance_receipt"])
        results.append(clean)
    require(len({(x["provider"],x["model"],x["harness"]) for x in results})==len(results),"Duplicate system")
    return {"id":b["id"],"date":b["date"],"challenge_id":cid,"max_output_tokens":max_tok,
        "execution":b.get("execution") if b.get("execution") in {"parallel","sequential"} else "browser_or_unspecified",
        "repetition":number(b.get("repetition")),"results":results}
def prepare(raw,contributor):
    require(isinstance(contributor,str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]{0,38}",contributor),"Use your GitHub handle")
    require(isinstance(raw,dict),"Invalid report")
    battles=raw.get("battles") if raw.get("protocol")=="dab-headless/v1" else [raw]
    require(isinstance(battles,list) and 1<=len(battles)<=200,"Invalid run count")
    digest=battles[0].get("datasetHash");version=battles[0].get("datasetVersion")
    rows=[clean_battle(b,digest,version) for b in battles]
    require(len({x["id"] for x in rows})==len(rows),"Duplicate battle id")
    doc={"protocol":"dab-community/v1","dataset_sha256":digest,"benchmark_version":version,"contributor":contributor,
        "review_status":"submitted_unverified","battles":rows}
    doc["submission_sha256"]=sha(canonical(doc))
    return doc
def check(root=ROOT):
    all_rows=[];ids=set()
    folder=root/"results"/"submissions"
    for f in sorted(folder.glob("*.json")):
        require(f.stat().st_size<=5_000_000,"Submission too large")
        d=read_json(f)
        require(set(d)=={"protocol","dataset_sha256","benchmark_version","contributor","review_status","battles","submission_sha256"},"Unknown submission fields")
        require(d["protocol"]=="dab-community/v1" and d["review_status"]=="submitted_unverified","Community cannot self-certify")
        digest=d["dataset_sha256"];version=d["benchmark_version"];tasks=context_for(digest,version)
        require(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]{0,38}",d["contributor"]),"Invalid contributor")
        checkhash=d.pop("submission_sha256")
        require(checkhash==sha(canonical(d)),"Submission hash mismatch")
        require(f.name==checkhash+".json","Filename must match hash")
        require(isinstance(d["battles"],list) and 1<=len(d["battles"])<=200,"Invalid battles")
        for b in d["battles"]:
            # Reconstruct the canonical original form and ensure clean_battle reproduces it exactly.
            rows=[dict(provider=r["provider"],model=r["model"],harness=r["harness"],status=r["status"],text=r["text"],totalMs=r["elapsed_ms"],firstMs=r["first_text_ms"],usage={"input":r["input_tokens"],"output":r["output_tokens"]},steps=r["agent_steps"],toolCount=r["tool_calls"],harnessVersion=r["harness_version"],fixtureHash=r["fixture_sha256"]) for r in b["results"]]
            for original,reconstructed in zip(b["results"],rows):
                if "performance_receipt" in original:reconstructed["performance_receipt"]=original["performance_receipt"]
            r=clean_battle(dict(protocol="dab-live/v1",challengeId=b["challenge_id"],prompt=tasks.get(b["challenge_id"]),datasetHash=digest,datasetVersion=version,id=b["id"],date=b["date"],maxOutputTokens=b["max_output_tokens"],execution=b["execution"],repetition=b["repetition"],results=rows),digest,version)
            require(r==b,"Noncanonical or unsafe submission data")
            require(b["id"] not in ids,"Duplicate community battle id")
            ids.add(b["id"])
        # retain unverified and include public URL evidence, not official scores
        all_rows.append({**d,"submission_sha256":checkhash,"evidence_path":str(f.relative_to(root))})
    return all_rows
def main():
    p=argparse.ArgumentParser();p.add_argument("--report",type=Path);p.add_argument("--contributor");p.add_argument("--confirm-public",action="store_true");p.add_argument("--check",action="store_true")
    a=p.parse_args()
    if a.check:
        print(f"Validated {len(check())} community submissions; no official scores created");return
    require(a.report and a.contributor and a.confirm_public,"Supply --report, --contributor and --confirm-public after inspecting the report")
    require(a.report.stat().st_size<=5_000_000,"Report too large")
    d=prepare(read_json(a.report),a.contributor);out=ROOT/"results"/"submissions"/(d["submission_sha256"]+".json")
    out.parent.mkdir(parents=True,exist_ok=True);write_json(out,d)
    print(f"Prepared {out.relative_to(ROOT)}. Review the diff before opening a PR; this does not submit or score anything.")
if __name__=="__main__":
    try:main()
    except (ValueError,TypeError,KeyError,AttributeError) as e:print(f"Rejected: {e}",file=sys.stderr);sys.exit(2)
