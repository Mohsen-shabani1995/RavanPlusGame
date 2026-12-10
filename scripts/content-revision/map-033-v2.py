"""Compare every returned dialogue decision to the frozen *actual* 261 replay keys."""
import csv
import json
import re
from pathlib import Path
from zipfile import ZipFile

base = Path(__file__).resolve().parents[2] / "docs/content-revision"
result = base / "round-264"
decisions = {}
with ZipFile(base / "round-262/033-RavanPlus-Gemini-review-261.zip") as source:
    for name in source.namelist():
        if re.search(r"(?:^|/)reference/(AD|CP|CH)-\d{2}\.json$", name):
            case = json.loads(source.read(name))
            for session in case["sessions"]:
                decisions.update({t["turn_id"]: t["options"] for t in session["turns"]})

pilot_keys = {
    "AD-05-S05-T01": ["mahtab-listen", "mahtab-start-with-scale", "mahtab-assume-medication", "mahtab-push-work"],
    "CH-05-S06-T01": ["helia-defer-sleep", "helia-explore-bedtime", "helia-force-separation", "helia-switch-parent"],
    "CP-01-S03-T01": ["couple-compare-experiences", "couple-focus-missed", "couple-assume-done", "couple-perfect-score"],
}

def words(s):
    return " ".join(s.strip().strip("«»\"“”").split())

with ZipFile(result / "incoming/033-GEMINI-COMPLETE-PACKAGE-V2.zip") as delivery, \
        (result / "dialogue-key-map.tsv").open("w", encoding="utf-8", newline="") as out:
    writer = csv.writer(out, delimiter="\t", lineterminator="\n")
    writer.writerow(["turn", "gemini_choice", "baseline_keys_preserved", "matching_261_wording", "candidate_key", "disposition"])
    count = 0
    for name in sorted(delivery.namelist()):
        if not re.search(r"(?:^|/)dialogue/[^/]+\.jsonl$", name):
            continue
        for raw in delivery.read(name).decode("utf-8-sig").splitlines():
            row = json.loads(raw)
            turn = row["slot_id"]
            baseline = decisions.get(turn, [])
            for choice in row.get("choices", []):
                key = choice["id"]
                matches = [o["id"] for o in baseline if words(o["text"]) == words(choice["therapist"])]
                candidate = matches[0] if len(matches) == 1 else "author-033-" + key.lower()
                status = "text-match-only" if len(matches) == 1 else "editorial-reservation-only"
                if turn in pilot_keys:
                    candidate = pilot_keys[turn]["ABCD".index(key)]
                    status = "individually-rewritten-264"
                writer.writerow([turn, key, ",".join(o["id"] for o in baseline), ",".join(matches), candidate, status])
                count += 1
    assert count == 1412, count
