"""Compare Gemini's five packets with the independent case and source inventories."""
import argparse
import hashlib
import json
import re
from collections import Counter
from pathlib import Path

base = Path(__file__).resolve().parents[2] / "docs/content-revision"
here = base / "round-254"


def read(path):
    return json.loads(path.read_bytes())


def index_source(name, field):
    scenes = read(base / "round-249" / name)["scenes"]
    return {s["turn"] + "/" + opt[0]: (s["source"], opt[1]) for s in scenes for opt in s[field]}


def compare(rows, expected):
    seen = {}
    for row in rows:
        key = row["turn_id"] + "/" + row["choice_id"]
        assert key not in seen, key
        seen[key] = (row["source_ref"], row["therapist_text"])
    assert seen == expected, (seen.keys() ^ expected.keys(), [key for key in seen.keys() & expected.keys() if seen[key] != expected[key]][:10])
    return len(seen)


incoming = sorted((here / "incoming").glob("030-PACK-*.json"))
assert len(incoming) == 5
packs = [read(f) for f in incoming]
assert all(p["gameEdition"] == 248 and p["clinicalReleaseAllowed"] is False for p in packs)
first = packs[0]
mahshid = first["part_2_cp31_mahshid_90_corrected"]["choices"]
soroush = first["part_3_ad21_soroush_132_realigned"]["turns"]
replies = list(mahshid)
for turn in soroush:
    for opt in turn["choices"]:
        replies.append({**opt, "turn_id": turn["turn_id"], "source_ref": turn["source_ref"]})
reasons = []
for pack in packs[1:4]:
    for field, rows in pack.items():
        if isinstance(rows, list):
            (reasons if "supervision" in field else replies).extend(rows)

counter_ids = first["part_1_counter_screen_284"]["all_284_choice_ids_by_case"]
expected_counters = read(base / "round-253/COUNTER-SCREEN.json")["tracks"]["couples"]["cases"]
assert {k: sorted(v) for k,v in counter_ids.items()} == {k: sorted(v) for k,v in expected_counters.items()}
def template(text):
    return re.sub(r"\(«[^»]*»\)", "(…)", text)

source_map = read(base / "round-249/EARLY-ADULT-IDS.json")["adultSameNameComparison"]
identity = {r["campaign"]: r for r in source_map}
decisions = packs[4]["identity_decisions"]
assert [d["case_id"] for d in decisions] == [f"AD-{n}" for n in range(18,26)]
for d in decisions:
    s = identity[d["case_id"]]
    assert (s["name"], s["campaignSource"], s["earlierSourceId"]) == (
        d["name"], d["campaign_source"].partition(" ")[0], d["earlier_id"].partition(" ")[0])

checks = {
    "edition": 248,
    "files": [{"name": f.name, "bytes": f.stat().st_size, "sha256": hashlib.sha256(f.read_bytes()).hexdigest()} for f in incoming],
    "uniqueReplyIdsSourceAndChoiceExact": compare(replies, index_source("MISSING-REPLIES.json","missing")),
    "uniqueSupervisionIdsSourceAndChoiceExact": compare(reasons, index_source("SUPERVISION-GAPS.json","choices")),
    "counterLocationsExact": sum(map(len, counter_ids.values())),
    "identitySourceAndEarlierIdsExact": len(decisions),
    "numberOfContinuityDirectives": len(packs[4]["continuity_decisions"]),
    "soroushClaimedLineOutsideCitedTurn": sum(not (int(t["source_ref"].split(":")[1].split("-")[0]) <= t["f064_exact_turn_reply_line"] <= int(t["source_ref"].split("-")[-1])) for t in soroush),
    "largestReplyPatternAfterMaskingParenthesizedOptionQuote": {},
    "clinicalReleaseAllowed": False,
}
for cid in ("CP-31","CP-14","CP-19"):
    texts = [r["playable_client_reply"] for r in replies if r["turn_id"].startswith(cid+"-")]
    counts = Counter(map(template, texts))
    checks["largestReplyPatternAfterMaskingParenthesizedOptionQuote"][cid] = {"rows":len(texts), "distinct":len(counts), "largest":max(counts.values())}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
path = here / "RECEIPT.json"
encoded = (json.dumps(checks, ensure_ascii=False, indent=2) + "\n").encode()
if args.check:
    assert path.read_bytes() == encoded
else:
    path.write_bytes(encoded)
print({k:v for k,v in checks.items() if k not in ("files", "edition")})
