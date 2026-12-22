#!/usr/bin/env python3
"""Dependency-free CLI for the Dominican AI Benchmark."""
import argparse
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
DATA = ROOT / "challenges.json"
PROFILES = ROOT / "benchmarks" / "evaluation_profiles.json"


def load():
    with DATA.open(encoding="utf-8") as f:
        data = json.load(f)
    ids = [c["id"] for c in data["challenges"]]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate challenge IDs")
    return data


def load_profiles():
    with PROFILES.open(encoding="utf-8") as f:
        return json.load(f)


def main():
    parser = argparse.ArgumentParser(description="Dominican AI Benchmark tools.")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list", help="List challenge IDs and titles")
    show = sub.add_parser("show", help="Print one challenge prompt")
    show.add_argument("challenge_id")
    export = sub.add_parser("export", help="Export prompts only as JSONL (no scoring hints)")
    export.add_argument("--output", default="-")
    sub.add_parser("profiles", help="List the evaluation profile assigned to each challenge")
    sub.add_parser("validate", help="Validate challenge/profile coverage and assignments")
    args = parser.parse_args()
    data = load()

    if args.cmd == "list":
        for challenge in data["challenges"]:
            print(f'{challenge["id"]} [{challenge["difficulty"]}] {challenge["title"]}')
    elif args.cmd == "show":
        challenge = next((c for c in data["challenges"] if c["id"].lower() == args.challenge_id.lower()), None)
        if not challenge:
            parser.error(f"Unknown challenge: {args.challenge_id}")
        print(challenge["prompt"])
    elif args.cmd == "export":
        lines = "".join(
            json.dumps({"id": c["id"], "category": c["category"], "prompt": c["prompt"]}, ensure_ascii=False) + "\\n"
            for c in data["challenges"]
        )
        if args.output == "-":
            sys.stdout.write(lines)
        else:
            pathlib.Path(args.output).write_text(lines, encoding="utf-8")
    elif args.cmd == "profiles":
        profile_data = load_profiles()
        for challenge_id, profile_name in sorted(profile_data["challenge_assignments"].items()):
            print(f"{challenge_id}  {profile_name}")
    elif args.cmd == "validate":
        profile_data = load_profiles()
        challenge_ids = {c["id"] for c in data["challenges"]}
        assigned_ids = set(profile_data["challenge_assignments"])
        unknown_profiles = {
            c.get("evaluation_profile") for c in data["challenges"]
        } - set(profile_data["profiles"])
        missing = challenge_ids - assigned_ids
        extra = assigned_ids - challenge_ids
        mismatched = [
            c["id"] for c in data["challenges"]
            if profile_data["challenge_assignments"].get(c["id"]) != c.get("evaluation_profile")
        ]
        if missing or extra or unknown_profiles or mismatched:
            print(json.dumps({
                "missing_assignments": sorted(missing),
                "unknown_challenges": sorted(extra),
                "unknown_profiles": sorted(unknown_profiles),
                "mismatched_assignments": sorted(mismatched),
            }, indent=2))
            return 1
        print(f"Valid: {len(challenge_ids)} challenges mapped to {len(profile_data['profiles'])} evaluation profiles.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
