"""Compare the received editorial return with the order, without importing it into gameplay."""
from collections import Counter
import csv
import json
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[2] / "docs/content-revision"
ORDER = ROOT / "round-262"
AUDIT = ROOT / "round-263"
authoring = ORDER / "authoring"
manifest = json.loads((authoring / "manifest.json").read_text(encoding="utf-8"))
sent = {}
for descriptor in manifest["batches"]:
    batch = json.loads((authoring / descriptor["file"]).read_text(encoding="utf-8"))
    for slot in batch["slots"]:
        options = (slot.get("reference") or {}).get("optionIndexes", [])
        sent[slot["id"]] = (slot, [batch["options"][n]["key"] for n in options])
protected = {r["id"] for r in manifest["protectedSpoken"] + manifest["correctedCharts"]}
assert len(sent) == 513 and len(protected) == 44 and set(sent).isdisjoint(protected)

def read_lines(archive, filename):
    return [json.loads(line) for line in archive.read(filename).splitlines() if line.strip()]

def trimmed(value):
    return str(value).rstrip(' »”"').endswith("…")

counts = Counter()
ids = set()
why_patterns = Counter()
rows = []
changed_choices = []
with ZipFile(AUDIT / "incoming/033-GEMINI-COMPLETE-PACKAGE.zip") as answer, ZipFile(ORDER / "033-RavanPlus-Gemini-review-261.zip") as order:
    assert answer.testzip() is None
    receipt = json.loads(answer.read("receipt.json"))
    assert receipt == json.loads((AUDIT / "incoming/033-GEMINI-RECEIPT.json").read_text(encoding="utf-8-sig"))
    catalog = json.loads(order.read("reference/catalog.json"))["cases"]
    curriculum = json.loads(order.read("reference/curriculum.json"))
    issues = read_lines(answer, "issues-and-decisions.jsonl")
    for filename in sorted(answer.namelist()):
        if not filename.startswith(("dialogue/", "chart/")) and filename != "protected-and-corrected.jsonl":
            continue
        for item in read_lines(answer, filename):
            key = item["slot_id"]
            assert key not in ids, key
            ids.add(key)
            kind, status = item["kind"], item["status"]
            counts[kind + "_" + status] += 1
            signals = []
            if key in protected:
                assert status == "reviewed_keep"
                signals.append("retain_existing_261_record")
            else:
                slot, runtime_keys = sent[key]
                assert kind == slot["type"] and slot["ref"] in item["evidence"], key
                if status == "clinical_review":
                    signals.append("preserve_existing_safety_hold")
                elif kind == "dialogue":
                    choices = item["choices"]
                    keys = [o["id"] for o in choices]
                    counts["dialogue_options"] += len(choices)
                    counts["runtime_keys_differ"] += set(keys) != set(runtime_keys)
                    if set(keys) != set(runtime_keys):
                        signals.append("needs_explicit_runtime_key_mapping")
                    src = {o[0]: o for o in slot["source"]["choices"]}
                    for opt in choices:
                        assert opt["grade_change"] is None
                        option_id = opt["id"]
                        why = opt["supervision"]["why"].replace(key, "{slot}").replace("انتخاب " + option_id, "انتخاب {option}")
                        why_patterns[why] += 1
                        same_line = option_id in src and opt["therapist"] == src[option_id][1]
                        same_reply = option_id in src and opt["reaction"][0]["text"] == src[option_id][2]
                        counts["therapist_text_equal_to_sent_source_option"] += same_line
                        counts["first_reaction_equal_to_sent_source_reply"] += same_reply
                        if not (same_line and same_reply):
                            changed_choices.append((key, option_id, int(not same_line), int(not same_reply),
                                                    "check_against_full_source_and_runtime_before_use"))
                        counts["therapist_text_ends_in_ellipsis"] += trimmed(opt["therapist"])
                    counts["all_choices_same_next"] += len({o["next"] for o in choices}) == 1
                    signals.append("supervision_uses_position_template")
                    if any(trimmed(o["therapist"]) for o in choices):
                        signals.append("check_abbreviated_option_against_full_source")
                elif kind == "chart":
                    chart = item["chart"]
                    triggers = set(chart["trigger_ids"])
                    counts["chart_triggers_equal_all_current_options"] += triggers == {key + "/" + k for k in runtime_keys}
                    counts["chart_multiple_triggers"] += len(triggers) > 1
                    signals.append("verify_evidence_for_each_selected_option")
            rows.append((key, kind, status, filename, ",".join(signals)))
    assert ids == set(sent) | protected
    case_rows = read_lines(answer, "case-paths.jsonl")
    sessions = read_lines(answer, "sessions.jsonl")
    chapters = read_lines(answer, "chapters.jsonl")
    expected_sessions = {s["id"]: (c["track"], s["calendar_if_open"]) for c in catalog for s in c["sessions"]}
    assert len(case_rows) == len(catalog) and {c["case_id"] for c in case_rows} == {c["case_id"] for c in catalog}
    assert len(sessions) == len(expected_sessions) and {s["session_id"] for s in sessions} == set(expected_sessions)
    assert all(s["calendar_if_open"] == expected_sessions[s["session_id"]][1] for s in sessions)
    assert len(chapters) == sum(map(len, curriculum.values()))
    assert {(c["track"], c["chapter_number"], c["title"]) for c in chapters} == {(track, n, c["title"]) for track, cs in curriculum.items() for n, c in enumerate(cs, 1)}
    missing = {}
    for c in chapters:
        expected = {s for s, (track, slot) in expected_sessions.items() if (track, slot["chapter"]) == (c["track"], c["chapter_number"])}
        actual = set(c["sessions_in_calendar"])
        if actual != expected:
            missing[c["chapter_id"]] = {"missing": sorted(expected-actual), "unexpected": sorted(actual-expected)}
    structure = {
        "cases": len(case_rows), "sessions": len(sessions), "chapters": len(chapters),
        "distinct_session_open_questions": len({s["open_question"] for s in sessions}),
        "distinct_session_homework_rules": len({s["homework_if_agreed"] for s in sessions}),
        "distinct_case_differential_statements": len({c["differentials_and_boundaries"] for c in case_rows}),
        "distinct_chapter_decisions": len({c["meaningful_decision"] for c in chapters}),
        "distinct_chapter_end_reports": len({c["end_report"] for c in chapters}),
        "chapter_list_differences": missing, "supervision_rows": len(read_lines(answer,"supervision.jsonl")),
        "experience_rows": len(read_lines(answer,"experience.jsonl")), "issues_rows": len(issues),
    }
with (AUDIT/"slot-audit.tsv").open("w", encoding="utf-8", newline="") as out:
    writer = csv.writer(out, delimiter="\t", lineterminator="\n")
    writer.writerow(["slot_id","kind","returned_status","return_file","audit_action"])
    writer.writerows(sorted(rows))
with (AUDIT/"changed-choices.tsv").open("w", encoding="utf-8", newline="") as out:
    writer = csv.writer(out, delimiter="\t", lineterminator="\n")
    writer.writerow(["slot_id","source_option_id","therapist_text_changed","first_reaction_changed","disposition"])
    writer.writerows(sorted(changed_choices))
report = {"base":"review-261", "matched_unique":len(ids), "counts":dict(counts),
          "normalized_supervision_reasons":dict(why_patterns), "structure":structure}
(AUDIT/"audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
print(json.dumps(counts))
