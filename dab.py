#!/usr/bin/env python3
"""Dependency-free CLI for the Dominican AI Benchmark."""
import argparse, json, pathlib, sys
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
    args = p.parse_args(); data = load()
    if args.cmd == "list":
        for c in data["challenges"]: print(f'{c["id"]} [{c["difficulty"]}] {c["title"]}')
    elif args.cmd == "show":
        c = next((x for x in data["challenges"] if x["id"].lower() == args.challenge_id.lower()), None)
        if not c: p.error(f"Unknown challenge: {args.challenge_id}")
        print(c["prompt"])
    elif args.cmd == "export":
        lines = "".join(json.dumps({"id":c["id"],"category":c["category"],"prompt":c["prompt"]}, ensure_ascii=False) + "\\n" for c in data["challenges"])
        if args.output == "-": sys.stdout.write(lines)
        else: pathlib.Path(args.output).write_text(lines, encoding="utf-8")
if __name__ == "__main__": main()
