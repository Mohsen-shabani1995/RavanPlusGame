"""Join findings by story case in the stable, independently rerunnable R248 audit."""
import argparse
import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[2] / "docs" / "content-revision"


def load(round_number, filename):
    return json.loads((BASE / f"round-{round_number}" / filename).read_bytes())


def by_case(ids, case_id):
    return [value for value in ids if value.startswith(case_id + "-")]


def build():
    clinic = {c["id"]: c for c in load(249, "CLINIC-SURFACES.json")["cases"]}
    flow = load(249, "FLOW-TRACES.json")["tracks"]
    pairs = load(249, "ADJACENCY-INDEX.json")["candidateLocations"]
    flags = load(249, "CLINICAL-CANDIDATES.json")
    repeats = load(249, "REPEATED-TEXT.json")["groups"]
    reply_scenes = load(249, "MISSING-REPLIES.json")["scenes"]
    supervision_scenes = load(249, "SUPERVISION-GAPS.json")["scenes"]
    cases = []
    for track in ("adult", "couples", "child"):
        for item in load(249, f"DIALOGUE-{track}.json")["cases"]:
            cid = item["id"]
            counts = item["counts"]
            surface = clinic[cid]
            case = {
                "case": cid, "name": item["title"], "track": track,
                "sessions": counts["sessions"], "turns": counts["turns"], "choices": counts["options"],
                "missingReplies": [s["turn"] + "/" + o[0] for s in reply_scenes if s["case"] == cid for o in s["missing"]],
                "missingSupervision": [s["turn"] + "/" + o[0] for s in supervision_scenes if s["case"] == cid for o in s["choices"]],
                "sharedExplanationOnly": counts.get("S", 0), "ungradedChoices": counts.get("Q", 0),
                "clinicalScreen": [dict(zip(flags["fields"], row, strict=True)) for row in flags["candidates"]
                                   if row[1].startswith(cid + "-")],
                "adjacencyCandidates": {kind: by_case(ids, cid) for kind, ids in pairs.items()},
                "repeatGroupsToRead": [{"group": i, "field": group["field"], "locations": locations}
                                       for i, group in enumerate(repeats, 1)
                                       if (locations := by_case(group["locations"], cid))],
                "noIntakeProfileLine": surface["noProfileLine"],
                "usesOnlyEmptyRoom": all("empty.jpg" in path for path in surface["roomByVisit"]),
                "calendarDisagreements": [day for day in surface["explicitDates"] if day["sourceWeek"] != day["calendarWeek"]],
                "comparableCalendarDays": len(surface["explicitDates"]),
                "histories": {mode: {
                    "outcome": history["endingByCase"][cid],
                    "noAutomaticObservation": by_case(history["chartEntriesAbsent"], cid),
                    "noSelectedGrade": by_case(history["allDecisionsUngraded"], cid),
                    "repeatedFirstReport": by_case(history["repeatedFirstReport"], cid),
                } for mode, history in flow[track]["histories"].items()},
            }
            assert len(case["missingReplies"]) == counts.get("R", 0)
            assert len(case["missingSupervision"]) == counts.get("N", 0)
            cases.append(case)
    assert len({c["case"] for c in cases}) == 85
    for field, total in (("missingReplies", 955), ("missingSupervision", 148), ("clinicalScreen", 184), ("calendarDisagreements", 19)):
        assert sum(len(c[field]) for c in cases) == total, field
    assert sum(c["usesOnlyEmptyRoom"] for c in cases) == 59
    return {"edition": 248, "scope": "reference campaign path from round 249; prior detailed adult chapters separately indexed in EARLY-ADULT-IDS",
            "reading": "Lists may overlap. Clinical matches and repetition groups are candidates. Missing automatic notes do not disable manual notes. An absent source calendar week cannot be compared.", "cases": cases}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    path = BASE / "round-253" / "CASE-REGISTER.json"
    output = (json.dumps(build(), ensure_ascii=False, indent=2) + "\n").encode()
    if args.check:
        assert path.read_bytes() == output
    else:
        path.write_bytes(output)
    print("85 case records and cross-checks verified")
