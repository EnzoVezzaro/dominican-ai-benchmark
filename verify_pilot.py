"""Narrow objective checks of archived exploratory pilot, not cultural judging."""
import re
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parent
p=ROOT/"results/pilots/2026-12-25-codex-subagents.json"
data=json.loads(p.read_text())
for r in data["pilots"]:
    if not r.get("answers"):continue
    a=r["answers"]
    # Check requested calculations, not language/style or overall task score.
    math=all(re.search(r"RD\$\s*"+n+r"\b",a["DAB-049"]) for n in ("660","110","770","230"))
    s=a["DAB-086"]
    stamps=["9:00","9:08","9:28","9:46","10:11"]
    last=-1;chron=True
    for stamp in stamps:
        pos=s.find(stamp,last+1)
        if pos<0:chron=False;break
        last=pos
    details=[
      {"id":"DAB-049","check":"Order, delivery, total and change exact numeric evidence","passed":math},
      {"id":"DAB-086","check":"Library-first timeline matches all five supplied fixture times","passed":chron}
    ]
    r["objective_checks"]={"passed":sum(x["passed"] for x in details),"total":len(details),"details":details,"scope":"two narrow arithmetic/time checks, not overall cultural quality"}
    print(r["system"],r["objective_checks"]["passed"],"/",len(details))
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
