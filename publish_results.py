"""Build static public data from reviewed reports and explicit exploratory pilots."""
from __future__ import annotations
import collections,datetime as dt,json
from pathlib import Path
from dab_runner import canonical, sha, read_json, write_json
ROOT=Path(__file__).resolve().parent

def build(root=ROOT):
    data=read_json(root/"challenges.json"); registry=read_json(root/"registry/models.json")
    mode=collections.Counter(c.get("output_mode","text") for c in data["challenges"])
    inputs=collections.Counter(i["kind"] for c in data["challenges"] for i in c.get("inputs",[]))
    reports=[];history=[];pilots=[]
    for p in sorted((root/"results"/"reviewed").rglob("*.json")):
        r=read_json(p)
        if r.get("protocol")!="dab-score/v1" or r.get("synthetic_fixture"):continue
        if r.get("score_status")!="reviewed" or r.get("fixed_scope_platano_power") is None:
            raise ValueError(f"Reviewed directory contains unfinished report: {p.name}")
        if not 0<=r["fixed_scope_platano_power"]<=100 or not 0<=r["coverage"]<=1:
            raise ValueError("Invalid public result")
        for k in ("dataset_sha256","benchmark_version","scope_ids","config","mode_breakdown","history_date"):
            if k not in r:raise ValueError(f"Reviewed report missing {k}")
        if r["dataset_sha256"]==sha(canonical(data)):
            if set(r["scope_ids"])-{c["id"] for c in data["challenges"]}:raise ValueError("Unknown scope id")
        r["evidence_path"]=str(p.relative_to(root))
        reports.append(r)
        history.append({"date":r["history_date"],"model":r["config"]["model"],"track":r["config"]["track"],
                        "score":r["fixed_scope_platano_power"],"coverage":r["coverage"],"dataset_sha256":r["dataset_sha256"]})
    for p in sorted((root/"results"/"pilots").glob("*.json")):
        item=read_json(p)
        for row in item["pilots"]:
            if row["completed"]>row["assigned"] or row["status"] not in {"pending_review","unavailable","error"}:
                raise ValueError("Invalid pilot")
            if row.get("answers") and set(row["answers"])!=set(item["ids"]):raise ValueError("Pilot case mismatch")
            clean={k:v for k,v in row.items() if k!="answers"}
            clean.update(date=item["date"],evidence_path=str(p.relative_to(root)))
            pilots.append(clean)
    groups=collections.defaultdict(list)
    for r in reports:
        if not r.get("ranking_eligible"):continue
        c=r["config"]
        protocol={"dataset_sha256":r["dataset_sha256"],"scope_ids":sorted(r["scope_ids"]),"track":c["track"],
                  "repetitions":r["repetitions"],"tools":sorted(c.get("tools",[])),"settings":c.get("settings",{}),
                  "timeout_seconds":c.get("timeout_seconds",120),"network_access":c.get("network_access",False)}
        key=sha(canonical(protocol))
        groups[key].append(r)
    comparison_groups=[]
    for key,rows in groups.items():
        rows.sort(key=lambda x:x["fixed_scope_platano_power"],reverse=True)
        comparison_groups.append({"scope_key":key,"track":rows[0]["config"]["track"],"challenge_count":len(rows[0]["scope_ids"]),
            "rows":[{"model":x["config"]["model"],"provider":x["config"]["provider"],"harness":x["config"]["harness"],
                     "score":x["fixed_scope_platano_power"],"coverage":x["coverage"]} for x in rows]})
    return {"benchmark_version":data["version"],"challenge_count":len(data["challenges"]),"generated_at":dt.datetime.now(dt.timezone.utc).isoformat(),
            "dataset_sha256":sha(canonical(data)),"coverage_by_mode":dict(mode),"input_fixture_counts":dict(inputs),
            "reports":reports,"comparison_groups":comparison_groups,"pilots":pilots,"history":history,"registry":registry["models"],"harnesses":registry["harnesses"],
            "catalog_checked":registry["catalog_checked"],"scheduler":registry["schedule_policy"]}
if __name__=="__main__":
    out=ROOT/"site"/"data"/"results.json";out.parent.mkdir(parents=True,exist_ok=True)
    write_json(out,build())
    data=read_json(ROOT/"challenges.json")
    write_json(out.parent/"arena-challenges.json",{"version":data["version"],"challenges":data["challenges"]})
    from contribute import check
    submissions=check()
    write_json(out.parent/"community.json",{"protocol":"dab-community-feed/v1","submissions":submissions})
    print(f"Built {out.relative_to(ROOT)}")
