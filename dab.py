#!/usr/bin/env python3
"""Dependency-free CLI for the Dominican AI Benchmark."""
import argparse, json, pathlib, sys
from dab_runner import execute, read_json, write_json
from dab_score import blind_packet, evaluate
ROOT = pathlib.Path(__file__).resolve().parent
DATA = ROOT / "challenges.json"
def load():
    with DATA.open(encoding="utf-8") as f: data = json.load(f)
    ids = [c["id"] for c in data["challenges"]]
    if len(ids) != len(set(ids)): raise ValueError("Duplicate challenge IDs")
    return data
def main():
    p = argparse.ArgumentParser(description="Run the Dominican AI Benchmark challenge set.")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list", help="List challenge IDs and titles")
    show = sub.add_parser("show", help="Print one challenge prompt")
    show.add_argument("challenge_id")
    export = sub.add_parser("export", help="Export prompts only as JSONL (no scoring hints)")
    export.add_argument("--output", default="-")
    run = sub.add_parser("run", help="Execute a configured model/agent and capture artifacts")
    run.add_argument("--config", required=True); run.add_argument("--output", required=True)
    run.add_argument("--ids", help="Comma-separated explicit challenge IDs (subset)")
    run.add_argument("--repetitions", type=int, default=3); run.add_argument("--seed", type=int, default=42)
    run.add_argument("--allow-network", action="store_true", help="Explicit consent: remote/model calls may incur costs")
    blind = sub.add_parser("blind", help="Build reviewer packet and private coordinator mapping")
    blind.add_argument("--runs", nargs="+", required=True); blind.add_argument("--output",required=True)
    blind.add_argument("--seed",type=int,default=42)
    score = sub.add_parser("score", help="Compute coverage-aware metrics from independent ratings")
    score.add_argument("--run",required=True);score.add_argument("--ratings",required=True)
    score.add_argument("--mapping",required=True);score.add_argument("--output",required=True)
    args = p.parse_args(); data = load()
    if args.cmd == "list":
        for c in data["challenges"]: print(f'{c["id"]} [{c["difficulty"]}] {c["title"]}')
    elif args.cmd == "show":
        c = next((x for x in data["challenges"] if x["id"].lower() == args.challenge_id.lower()), None)
        if not c: p.error(f"Unknown challenge: {args.challenge_id}")
        print(c["prompt"])
    elif args.cmd == "run":
        config = pathlib.Path(args.config).resolve()
        m = execute(data, read_json(config), config.parent, pathlib.Path(args.output).resolve(),
                    repetitions=args.repetitions, ids=set(args.ids.split(",")) if args.ids else None,
                    seed=args.seed, allow_network=args.allow_network)
        print(f"Captured {len(m['records'])} trials. Quality requires independent review.")
    elif args.cmd == "blind":
        n = blind_packet(data, [pathlib.Path(x) for x in args.runs], pathlib.Path(args.output), args.seed)
        print(f"Prepared {n} blind cases. Keep PRIVATE-coordinator-map.json away from reviewers.")
    elif args.cmd == "score":
        r = evaluate(pathlib.Path(args.run), data, read_json(args.ratings), read_json(args.mapping))
        write_json(pathlib.Path(args.output), r)
        print(f"Coverage: {r['coverage']:.1%}; status: {r['score_status']}; fixed scope: {r['fixed_scope_platano_power']}")
    elif args.cmd == "export":
        lines = "".join(json.dumps({"id":c["id"],"category":c["category"],"prompt":c["prompt"],"output_mode":c.get("output_mode","text")}, ensure_ascii=False) + "\n" for c in data["challenges"])
        if args.output == "-": sys.stdout.write(lines)
        else: pathlib.Path(args.output).write_text(lines, encoding="utf-8")
if __name__ == "__main__": main()
