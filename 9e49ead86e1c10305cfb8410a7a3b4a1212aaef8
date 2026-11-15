"""Check the R225 report package without executing gameplay or writing to the KB."""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
AUDIT = ROOT / "docs/quality/clinical-readiness/round-225"
BEFORE = ROOT / "backups/round-225-before"
AFTER = ROOT / "backups/round-225-after"
RECEIPT = AUDIT / "VERIFICATION.json"
SRC = Path("prototypes/phase-01-foundation/src")
ENTRY_POINTS = [
    Path("docs/00-project/CURRENT-STATE.md"),
    Path("docs/game-design/phase-3-adult-individual/README.md"),
    Path("docs/content/scientific/EVIDENCE-AND-REVIEW.md"),
]
EXTRA = [
    ROOT / "docs/handoff/ROUND-225-SCIENTIFIC-READINESS-AUDIT.md",
    ROOT / "docs/discovery/mohsen/sessions/2026-11-14-ROUND-225-SCIENTIFIC-READINESS-PRIORITY.md",
]


def digest(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def inventory(base: Path) -> dict[str, str]:
    return {p.relative_to(base).as_posix(): digest(p)
            for p in sorted(base.rglob("*")) if p.is_file()}


def main() -> None:
    old_src, new_src = inventory(BEFORE / SRC), inventory(ROOT / SRC)
    source_diff = [name for name in sorted(set(old_src) | set(new_src))
                   if old_src.get(name) != new_src.get(name)]
    assert old_src and not source_diff, f"Unexpected source changes: {source_diff}"

    new_docs = inventory(ROOT / "docs")
    old_docs = inventory(BEFORE / "docs")
    changed_docs = [name for name in old_docs if old_docs[name] != new_docs.get(name)]
    allowed_docs = {str(p.relative_to("docs")).replace("\\", "/") for p in ENTRY_POINTS}
    unexpected = sorted(set(changed_docs) - allowed_docs)
    assert not unexpected, f"Unexpected changes to existing content: {unexpected}"

    checked_links = 0
    bad_links: list[dict[str, str]] = []
    texts = [(p, p.read_text(encoding="utf-8-sig")) for p in sorted(AUDIT.glob("*.md")) + EXTRA]
    texts += [(ROOT / p, (ROOT / p).read_text(encoding="utf-8-sig").split("\n\n", 1)[0])
              for p in ENTRY_POINTS]
    for path, text in texts:
        for target in re.findall(r"\]\(([^\n)]+)\)", text):
            target = target.strip().strip("<>")
            if re.match(r"(?:https?://|mailto:|#)", target):
                continue
            target = unquote(target.split("#", 1)[0])
            if not target:
                continue
            checked_links += 1
            resolved = (path.parent / target).resolve()
            if resolved == RECEIPT.resolve():
                continue
            if not resolved.exists():
                bad_links.append({"file": path.relative_to(ROOT).as_posix(), "target": target})
    assert not bad_links, json.dumps(bad_links, ensure_ascii=True)

    json_files = sorted(p for p in AUDIT.glob("*.json") if p != RECEIPT)
    for path in json_files:
        json.loads(path.read_text(encoding="utf-8-sig"))
    late = json.loads((AUDIT / "CHAPTERS-05-12.findings.json").read_text(encoding="utf-8-sig"))
    evidence_files = {e["file"] for item in late["findings"] for e in item.get("evidence", [])}
    assert all((ROOT / item).is_file() for item in evidence_files)

    report = {
        "round": 225,
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "checks": {
            "source_files_compared": len(new_src),
            "source_changed_files": source_diff,
            "existing_document_changes": sorted(changed_docs),
            "unexpected_existing_content_changes": unexpected,
            "markdown_documents_checked": len(texts),
            "local_links_checked": checked_links,
            "missing_local_links": bad_links,
            "json_documents_parsed_excluding_this_receipt": len(json_files),
            "late_chapter_finding_evidence_files_checked": len(evidence_files),
        },
        "independent_agent_review": {
            "reviewer": "/root/phase3_audit",
            "scope": "README and handoff claims against shared-system audit evidence",
            "result": "no material discrepancy reported",
            "human_clinical_review": False,
        },
        "limits": [
            "This checks files, links and unchanged source; it is not a gameplay test.",
            "Clinical review sampled selected dialogue paths; not all branches or all books were read.",
            "No independent human clinical validation, instrument release or learning-effectiveness study was completed.",
            "This verifier never reads or writes the knowledge-base directory.",
        ],
        "backup": {"before": "backups/round-225-before", "after": "backups/round-225-after",
                   "status": "not_sealed_by_this_run"},
    }
    if "--seal-backup" in sys.argv:
        assert not AFTER.exists(), "Backup already exists; never silently replace a checkpoint."
        assert AFTER.parent.resolve() == (ROOT / "backups").resolve()
        AFTER.mkdir()
        sources = [p for base in (ROOT / "docs", ROOT / SRC)
                   for p in sorted(base.rglob("*")) if p.is_file() and p != RECEIPT]
        sources.append(Path(__file__).resolve())
        manifest = []
        for path in sources:
            relative = path.relative_to(ROOT)
            destination = AFTER / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, destination)
            checksum = digest(path)
            assert digest(destination) == checksum, str(relative)
            manifest.append({"path": relative.as_posix(), "sha256": checksum, "bytes": path.stat().st_size})
        report["backup"].update({"status": "verified_sha256",
                                 "copied_files_including_receipt": len(manifest) + 1,
                                 "manifest": "backups/round-225-after/MANIFEST.json"})
        RECEIPT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        copied_receipt = AFTER / RECEIPT.relative_to(ROOT)
        shutil.copy2(RECEIPT, copied_receipt)
        assert digest(RECEIPT) == digest(copied_receipt)
        manifest.append({"path": RECEIPT.relative_to(ROOT).as_posix(),
                         "sha256": digest(RECEIPT), "bytes": RECEIPT.stat().st_size})
        (AFTER / "MANIFEST.json").write_text(json.dumps({"round": 225, "files": manifest},
                                                      ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    else:
        print("Check only: no checkpoint or receipt written.")
    print(json.dumps(report, ensure_ascii=True, indent=2))


if __name__ == "__main__":
    main()
