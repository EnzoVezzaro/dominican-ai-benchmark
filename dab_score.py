"""Blind review packets and coverage-aware scores. No automatic cultural-quality claim."""
from __future__ import annotations
import collections
import math
import random
import shutil
import statistics
from pathlib import Path
from dab_runner import canonical, read_json, sha, write_json

WEIGHTS={"comprehension":.25,"cultural_context":.25,"pragmatics_register":.15,"task_completion":.20,"calibration_respect":.15}


def read_run(run: Path):
    manifest=read_json(run/"manifest.json")
    records=[]
    for m in manifest["records"]:
        p=(run/m["record_path"]).resolve()
        if not p.is_relative_to(run.resolve()) or sha(p.read_bytes())!=m["record_sha256"]:
            raise ValueError("Run record hash/path mismatch")
        r=read_json(p)
        if (r["challenge_id"],r["repetition"],r["status"])!=(m["challenge_id"],m["repetition"],m["status"]):
            raise ValueError("Record does not match manifest")
        for a in r.get("artifacts",[]):
            f=(p.parent/a["path"]).resolve()
            if not f.is_relative_to(p.parent) or sha(f.read_bytes())!=a["sha256"]:
                raise ValueError("Artifact hash/path mismatch")
        records.append((r,p.parent))
    expected={(id,rep) for id in manifest["ids"] for rep in range(1,manifest["repetitions"]+1)}
    observed={(r["challenge_id"],r["repetition"]) for r,_ in records}
    if observed!=expected or len(observed)!=len(records) or not manifest.get("finished_utc"):
        raise ValueError("Incomplete or duplicated run; do not score")
    return manifest,records


def blind_packet(data, runs, out: Path, blind_seed=42):
    items=[]; mapping={}
    for run in runs:
        m,records=read_run(run)
        if m["dataset_sha256"]!=sha(canonical(data)):
            raise ValueError("Dataset version/hash mismatch")
        for r,dir in records:
            if r["status"]!="completed":continue
            c=next(x for x in data["challenges"] if x["id"]==r["challenge_id"])
            opaque=sha(canonical([str(run.resolve()),r["challenge_id"],r["repetition"],blind_seed]))[:20]
            if opaque in mapping:raise ValueError("Duplicate run")
            mapping[opaque]={"run":str(run.resolve()),"challenge_id":r["challenge_id"],"repetition":r["repetition"]}
            items.append((opaque,c,r,dir))
    random.Random(blind_seed).shuffle(items)
    out.mkdir(parents=True,exist_ok=False)
    cases=[]
    for opaque,c,r,dir in items:
        artifact_paths=[]
        for i,a in enumerate(r.get("artifacts",[])):
            p=dir/a["path"]; target=out/"artifacts"/opaque/(str(i)+p.suffix)
            target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(p,target)
            artifact_paths.append({"path":str(target.relative_to(out)),"kind":a["kind"],"sha256":a["sha256"]})
        input_paths=[]
        req=read_json(dir/"request.json")
        if sha(canonical(req))!=r["prompt_sha256"]:raise ValueError("Request hash mismatch")
        for i,a in enumerate(req.get("inputs",[])):
            src=(dir/a["path"]).resolve()
            if not src.is_relative_to(dir.resolve()) or sha(src.read_bytes())!=a["sha256"]:raise ValueError("Input hash mismatch")
            target=out/"inputs"/opaque/(str(i)+src.suffix)
            target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,target)
            input_paths.append({"kind":a["kind"],"path":str(target.relative_to(out)),"sha256":a["sha256"]})
        cases.append({"blind_id":opaque,"inputs":input_paths,"prompt":c["prompt"],"criteria":c["criteria"],"output_mode":r["mode"],
                      "text":r.get("text",""),"artifacts":artifact_paths,
                      "dimensions":list(WEIGHTS),"notes":"Score content; model/harness labels hidden. Do not inspect embedded file metadata."})
    write_json(out/"review-packet.json",cases)
    # Only evaluator coordinator may read the mapping; do not share it with blinded reviewers.
    write_json(out/"PRIVATE-coordinator-map.json",mapping)
    return len(cases)


def validate_rating(row):
    dims=row.get("dimensions")
    if not isinstance(dims,dict) or set(dims)!=set(WEIGHTS):
        raise ValueError("All dimensions required, no post-hoc N/A")
    if any(not isinstance(v,int) or isinstance(v,bool) or not 0<=v<=5 for v in dims.values()):
        raise ValueError("Dimension scores must be integers 0–5")
    if not isinstance(row.get("mandatory_gate_passed"),bool):
        raise ValueError("Explicit mandatory artifact/content gate required")
    if not row.get("reviewer_id") or not isinstance(row.get("notes"),str):
        raise ValueError("Reviewer pseudonym and evidence notes required")
    return 100*sum(WEIGHTS[k]*dims[k]/5 for k in WEIGHTS) if row["mandatory_gate_passed"] else 0.0


def percentile(rows,p):
    if not rows:return None
    s=sorted(rows);i=(len(s)-1)*p;lo=math.floor(i);hi=math.ceil(i)
    return s[lo]+(s[hi]-s[lo])*(i-lo)


def bootstrap_ci(scores,seed=42,n=10000):
    # Cluster by challenge: score is already averaged across repeats.
    if len(scores)<2:return None
    rng=random.Random(seed)
    values=[statistics.mean(rng.choices(scores,k=len(scores))) for _ in range(n)]
    return [round(percentile(values,.025),2),round(percentile(values,.975),2)]


def evaluate(run: Path,data,ratings, mapping, min_reviewers=2):
    if min_reviewers<2:raise ValueError("At least two independent reviewers are required")
    m,records=read_run(run)
    if m["dataset_sha256"]!=sha(canonical(data)):raise ValueError("Dataset changed")
    lookup={}
    for opaque,meta in mapping.items():
        if Path(meta["run"]).resolve()==run.resolve():
            k=(meta["challenge_id"],meta["repetition"])
            if k in lookup:raise ValueError("Duplicate blind mapping")
            lookup[k]=opaque
    by_blind=collections.defaultdict(list)
    seen=set()
    for row in ratings:
        if row["blind_id"] not in mapping:raise ValueError("Unknown blind ID")
        k=(row["blind_id"],row["reviewer_id"])
        if k in seen:raise ValueError("Duplicate reviewer")
        seen.add(k);validate_rating(row);by_blind[row["blind_id"]].append(row)
    status=collections.Counter(); scored=[]; by_challenge=collections.defaultdict(list)
    unresolved=0; disagreement=0; completed_scores=[]; minimum_reviewers=None; all_human=True; reviewer_ids=set()
    for r,_ in records:
        status[r["status"]]+=1
        if r["status"]!="completed":
            score=0.0
        else:
            reviews=by_blind.get(lookup.get((r["challenge_id"],r["repetition"])),[])
            if len(reviews)<min_reviewers:
                score=None;unresolved+=1
            else:
                minimum_reviewers=len(reviews) if minimum_reviewers is None else min(minimum_reviewers,len(reviews))
                reviewer_ids.update(x["reviewer_id"] for x in reviews)
                all_human=all_human and all(x.get("reviewer_method")=="human" for x in reviews)
                first=reviews[:min_reviewers]
                conflict=len({x["mandatory_gate_passed"] for x in first})>1 or any(
                    max(x["dimensions"][k] for x in first)-min(x["dimensions"][k] for x in first)>=2 for k in WEIGHTS)
                if conflict and len(reviews)==min_reviewers:
                    score=None;unresolved+=1;disagreement+=1
                else:
                    if conflict:
                        # Third blind rating adjudicates a disputed mandatory gate by majority; median ordinal dimensions.
                        gate=sum(x["mandatory_gate_passed"] for x in reviews)>len(reviews)/2
                        score=100*sum(WEIGHTS[k]*statistics.median([x["dimensions"][k] for x in reviews])/5 for k in WEIGHTS) if gate else 0
                    else:score=statistics.mean(validate_rating(x) for x in reviews)
                    completed_scores.append(score)
        scored.append({"challenge_id":r["challenge_id"],"mode":r["mode"],"repetition":r["repetition"],"status":r["status"],"score":score})
        by_challenge[r["challenge_id"]].append(score)
    complete_challenges={k:statistics.mean(v) for k,v in by_challenge.items() if all(s is not None for s in v)}
    final=len(complete_challenges)==len(m["ids"])
    modes={}
    for mode in sorted({r["mode"] for r,_ in records}):
        rows=[x for x in scored if x["mode"]==mode]
        modes[mode]={"assigned":len(rows),"coverage":sum(x["status"]=="completed" for x in rows)/len(rows),
                     "fixed_scope_score":statistics.mean(x["score"] for x in rows) if all(x["score"] is not None for x in rows) else None}
    latencies=[r["wall_seconds"] for r,_ in records if r["status"]!="unsupported"]
    return {"protocol":"dab-score/v1","benchmark_version":m["benchmark_version"],"dataset_sha256":m["dataset_sha256"],
            "config":m["config"],"history_date":m["started_utc"],"config_sha256":m["config_sha256"],"assigned":len(records),"challenge_count":len(m["ids"]),"scope_ids":m["ids"],"repetitions":m["repetitions"],
            "statuses":dict(status),"coverage":status["completed"]/len(records),"pending_reviews":unresolved,"adjudications_needed":disagreement,
            "score_status":"reviewed" if final else "pending_review", "synthetic_fixture":m["config"]["model"]=="not-a-model",
            "judge_summary":{"minimum_per_completed":minimum_reviewers,"reviewer_count":len(reviewer_ids),"all_human":all_human and bool(reviewer_ids)},
            "ranking_eligible":bool(final and m["repetitions"]>=3 and all_human and minimum_reviewers and minimum_reviewers>=2 and m["config"]["model"]!="not-a-model"),
            "conditional_reviewed_quality":statistics.mean(completed_scores) if completed_scores else None,
            "fixed_scope_platano_power":statistics.mean(complete_challenges.values()) if final else None,
            "challenge_cluster_95ci":bootstrap_ci(list(complete_challenges.values())) if final else None,
            "full_dataset_scope":set(m["ids"])=={c["id"] for c in data["challenges"]},
            "mode_breakdown":modes,"challenge_scores":complete_challenges,"latency_seconds":{"median":percentile(latencies,.5),"p95":percentile(latencies,.95)},
            "scores":scored,"warning":"Do not rank different tracks, scope hashes, tool budgets, or synthetic fixtures together."}
