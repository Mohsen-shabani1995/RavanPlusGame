"""Reproduce the round-250 identity, candidate-key and Soroush quotation checks."""
from collections import Counter
from difflib import SequenceMatcher
import json
from pathlib import Path
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs/content-revision"
PREV = DOCS / "round-249"
OUT = DOCS / "round-250"


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def fold(text):
    text = unicodedata.normalize("NFKC", text).translate(str.maketrans("يكۀؤ", "یکهو"))
    return "".join(c for c in text if unicodedata.category(c)[0] in "LN")


def counts(rows):
    return dict(sorted(Counter(rows).items()))


def review_route(row):
    """An editorial disposition for this matched field; never replaces its clinical grade."""
    n = row["index"]
    if n in {1, 3, 5, 6, 12, 21, 40, 51, 53, 73, 116, 126, 138, 156, 160, 171}:
        return "retain_qualification_warning_or_negation"
    if n == 104:
        return "lexical_false_match"
    if n in {2, 43, 118}:
        return "attribute_report_and_keep_its_scope"
    if n == 142:
        return "retain_chart_evidence_of_actual_choice"
    if "clinical_release_allowed" in row["normalized_match"]:
        return "rewrite_player_visible_metadata_only"
    if n in {15, 44, 45, 46}:
        return "check_history_or_differential_in_context"
    if n in {48, 49, 77, 78, 80, 88, 93, 94, 96, 97, 98, 101, 106, 143, 144, 145, 147, 150}:
        return "specialist_or_local_review_with_exact_branch"
    if row["classification_code"].startswith(("intentional_pitfall", "pitfall_with")):
        return "check_exact_choice_response_and_feedback_together"
    return "second_read_before_wording_or_grade_change"


def main():
    first, second = [read(next((OUT / "incoming").glob(f"028-PACK-{num}-*.json"))) for num in ("01", "02")]
    prior_ids = read(PREV / "EARLY-ADULT-IDS.json")["adultSameNameComparison"]
    received_ids = first["priority_1b_25_adult_same_name_provenance"]
    identity_keys = [(x["case_id"], x["name"], x["campaign_source"], x["earlier_id"]) for x in received_ids]
    expected_ids = [(x["campaign"], x["name"], x["campaignSource"], x["earlierSourceId"]) for x in prior_ids]
    baseline = read(PREV / "CLINICAL-CANDIDATES.json")["candidates"]
    clinical = second["part_1_clinical_candidates"]
    keys = ["candidate_rule", "turn_id", "source_ref", "choice_or_null", "quality_or_null", "display_field", "normalized_match"]
    received = [tuple(r[k] for k in keys) for r in clinical]
    expected = list(map(tuple, baseline))
    manual = first["priority_1a_15_manual_clinical_findings"]
    manual_rows = [l.split("|")[1] for l in (PREV / "CLINICAL-REVIEW.md").read_text(encoding="utf-8-sig").splitlines()
                   if l.startswith("|") and re.search(r"(?:AD|CP|CH)-\d+-S\d+", l.split("|")[1])]
    soroush = second["part_2_soroush_ad21_turns"]
    raw = read(ROOT / "prototypes/phase-01-foundation/public/campaign-data/adult/AD-21.json")
    by_turn = {t["id"]: t for s in raw["sessions"] for t in s["turns"]}
    scenes = {s["turn"]: s for s in read(PREV / "MISSING-REPLIES.json")["scenes"] if s["case"] == "AD-21"}
    archive = (DOCS / "gemini-intake-2026-11-23/text/F064.txt").read_text(encoding="utf-8-sig").splitlines()
    source_rows, option_mismatches, scene_mismatches, incomplete, status, new_matches = [], [], [], [], [], []
    for s in soroush:
        tid = s["turn_id"]
        exp = scenes[tid]
        if [s[k] for k in ("source_ref", "session_id", "opening", "previous_opening")] != [exp[k] for k in ("source", "session", "opening", "previousOpening")]:
            scene_mismatches.append(tid)
        if set(x["choice_id"] for x in s["choices"]) != {x[0] for x in exp["missing"]} or len(s["choices"]) != len(exp["missing"]):
            option_mismatches.append(tid)
        for op in s["choices"]:
            k = op["choice_id"]
            expected_t = next(x for x in exp["missing"] if x[0] == k)
            if [k, op["therapist_text"], op["quality"]] != expected_t:
                option_mismatches.append(tid + "/" + k)
            if not all(str(op.get(f) or "").strip() for f in ("client_reply", "chart_evidence", "supervisor_feedback")):
                incomplete.append(tid + "/" + k)
            status.append(op["source_status"])
        quote = fold(s["f064_unattributed_client_line"])
        local = by_turn[tid]
        session = [t for t in by_turn.values() if t["id"].startswith(s["session_id"] + "-")]
        candidates = [(SequenceMatcher(None, quote, fold(r), autojunk=False).ratio(), t, r) for t in session for r in t.get("unassignedSourceReactions", [])]
        score, best_turn, best_text = max(candidates, key=lambda x: x[0])
        low, high = map(int, re.search(r":(\d+)-(\d+)", best_turn["source"]).groups())
        anchors = [i for i in range(low, high + 1) if fold(best_text) in fold(archive[i - 1])]
        location = "same" if best_turn["id"] == tid else ("next" if best_turn["id"] == tid[:-2] + f"{int(tid[-2:]) + 1:02d}" else "other")
        own_match = any(quote == fold(r) for r in local.get("unassignedSourceReactions", []))
        if quote and quote not in fold(next(op["client_reply"] for op in s["choices"] if op["choice_id"] == "A")):
            new_matches.append(tid)
        source_rows.append({"turn": tid, "claimedLine": s["f064_client_line_number"], "ownRange": local["source"],
                            "ownUnassignedQuoteExactNormalized": own_match, "nearestTurn": best_turn["id"],
                            "nearestF064Lines": anchors, "similarity": round(score, 3), "nearestLocation": location})
    result = {
        "clinicalReleaseAllowed": False,
        "manual": {"baselineRows": len(manual_rows), "received": len(manual), "dispositions": counts(x["status"] for x in manual),
                   "malformedSupervisorKeys": [i for i, r in enumerate(manual, 1) if any(chr(92) in k for k in r)],
                   "proposedEditUsedAsSourceStatus": [i for i, r in enumerate(manual, 1) if r["source_status"] == "proposed_edit"]},
        "identity": {"orderedProvenanceKeysExact": identity_keys == expected_ids, "missing": list((Counter(expected_ids) - Counter(identity_keys)).elements()),
                     "extra": list((Counter(identity_keys) - Counter(expected_ids)).elements()), "statuses": counts(x["identity_match"] for x in received_ids)},
        "candidates": {"expected": len(expected), "received": len(received), "unique": len(set(received)), "orderedSevenKeyMatch": received == expected,
                       "missing": list((Counter(expected) - Counter(received)).elements()), "extra": list((Counter(received) - Counter(expected)).elements()),
                       "submittedDispositions": counts(x["classification_code"] for x in clinical),
                       "localRoutingFields": ["submittedIndex", "turn", "choice", "field", "editorialRoute"],
                       "localRouting": [[r["index"], r["turn_id"], r["choice_or_null"], r["display_field"], review_route(r)] for r in clinical]},
        "soroush": {"sceneKeyMismatch": scene_mismatches, "missingTurns": sorted(set(scenes) - {s["turn_id"] for s in soroush}),
                    "choiceKeyOrWordingMismatch": option_mismatches, "missingProposedFields": incomplete, "sourceClaims": counts(status),
                    "aReplyDoesNotContainClaimedText": new_matches, "nearestTextIsFrom": counts(x["nearestLocation"] for x in source_rows),
                    "canonicalOwnUnlabelledMatches": sum(x["ownUnassignedQuoteExactNormalized"] for x in source_rows),
                    "quoteLocations": source_rows},
    }
    (OUT / "CLINICAL-IDENTITY-CHECK.json").write_bytes((json.dumps(result, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))


if __name__ == "__main__":
    main()
