"""Verify campaign imports against the original archive and classify pre-runtime gaps."""

import argparse
import hashlib
import io
import json
from collections import Counter
from pathlib import Path
import xml.etree.ElementTree as ET
import zipfile


ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / "docs/content-revision"
INTAKE = REVIEW / "gemini-intake-2026-11-23"
CAMPAIGN = ROOT / "prototypes/phase-01-foundation/public/campaign-data"
OUTPUT = REVIEW / "round-253/SOURCE-CHAIN.json"
NAMESPACE = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def read_json(path):
    return json.loads(path.read_bytes())


def verify_source(entry, original):
    assert hashlib.sha256(original).hexdigest() == entry["sha256"], entry["id"]
    with zipfile.ZipFile(io.BytesIO(original)) as doc:
        xml = ET.fromstring(doc.read("word/document.xml"))
    paragraphs = xml.findall(".//w:p", NAMESPACE)
    text = "\n".join("".join(t.text or "" for t in p.findall(".//w:t", NAMESPACE))
                     for p in paragraphs)
    assert text == (INTAKE / entry["extracted_text"]).read_text(encoding="utf-8-sig"), entry["id"]
    inside_tables = set(xml.findall(".//w:tbl//w:p", NAMESPACE))
    table_lines = set()
    next_line = 1
    for p in paragraphs:
        line_count = "".join(t.text or "" for t in p.findall(".//w:t", NAMESPACE)).count("\n") + 1
        if p in inside_tables:
            table_lines.update(range(next_line, next_line + line_count))
        next_line += line_count
    return {
        "paragraphs": len(paragraphs),
        "tables": len(xml.findall(".//w:tbl", NAMESPACE)),
        "embeddedBreaks": len(xml.findall(".//w:br", NAMESPACE)),
        "embeddedTabs": len(xml.findall(".//w:r/w:tab", NAMESPACE)),
    }, table_lines


def audit():
    manifest = read_json(INTAKE / "MANIFEST.json")
    records = {e["id"]: e for e in manifest["entries"]}
    source_map = read_json(REVIEW / "round-249/SOURCE-TRIAGE.json")
    index = read_json(CAMPAIGN / "index.json")
    tracks = {}
    implicated = {}
    source_cache = {}
    table_lines_by_source = {}
    with zipfile.ZipFile(ROOT / manifest["archive_name"]) as archive:
        for target in index["cases"]:
            case = read_json(CAMPAIGN / target["path"])
            track = case["trackId"]
            stats = tracks.setdefault(track, Counter())
            stats.setdefault("missingReplyChoicesWithEvidenceInOriginalTable", 0)
            assert case["clinicalReleaseAllowed"] is False
            stats["cases"] += 1
            stats["sessionsInCaseFiles"] += len(case["sessions"])
            for source in case["sourceFiles"] + case["alternateSources"]:
                if source in source_cache:
                    continue
                entry = records[source]
                layout, table_lines = verify_source(entry, archive.read(entry["source"]))
                source_cache[source] = layout
                table_lines_by_source[source] = table_lines
                kind = "preferred" if source in case["sourceFiles"] else "alternate"
                stats[kind + "Documents"] += 1
                for k in ("tables", "embeddedBreaks", "embeddedTabs"):
                    if layout[k]:
                        stats["documentsWith" + k[0].upper() + k[1:]] += 1
            for session in case["sessions"]:
                for turn in session["turns"]:
                    stats["turns"] += 1
                    stats["unassignedSourceLines"] += len(turn.get("unassignedSourceReactions", []))
                    for option in turn["options"]:
                        stats["choices"] += 1
                        if not option.get("reply", "").strip("-–— \t\r\n"):
                            stats["blankOrDashReplies"] += 1
                        if not option.get("quality"):
                            stats["noExplicitGrade"] += 1
                        if option.get("feedback"):
                            stats["directFeedback"] += 1
                        if option.get("replyKind") == "observation":
                            stats["labelledObservation"] += 1
                        if option.get("replyKind") == "speech":
                            stats["labelledSpeech"] += 1
            selected = next((c for c in source_map["cases"] if c["id"] == case["id"]), None)
            if selected:
                groups = implicated.setdefault(track, Counter())
                for item in selected["items"]:
                    groups[item["classification"]] += len(item["choices"])
                    fid = item["source"].split(":")[0]
                    if any(line in table_lines_by_source[fid] for line in item["evidenceLines"]):
                        stats["missingReplyChoicesWithEvidenceInOriginalTable"] += len(item["choices"])
    assert sum(sum(row.values()) for row in implicated.values()) == source_map["total"] == 955
    return {"edition": 248, "inputs": "Campaign case files before runtime overlays; imported document SHA-256 and paragraph equality checked against the actual archive. The gap distribution concerns only the 955 missing responses on the R249 fresh-visit route.",
            "uniqueWordSourcesVerified": len(source_cache), "tracks": tracks,
            "sourcePatternsForRuntimeGaps": implicated,
            "wordLayout": {k: sum(v[k] for v in source_cache.values())
                           for k in ("paragraphs", "tables", "embeddedBreaks", "embeddedTabs")}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    report = audit()
    if args.check:
        assert read_json(OUTPUT) == report, "source-chain report is out of date"
    else:
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        OUTPUT.write_bytes((json.dumps(report, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
    print(json.dumps(report, separators=(",", ":")))
