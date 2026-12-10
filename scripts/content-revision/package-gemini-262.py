"""Assemble and verify the portable authoring order. Run the two Node exporters first."""
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import quote
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[2]
ROUND = ROOT / "docs/content-revision/round-262"
REFERENCE = ROOT / "backups/round-262-exchange/reference"
DESTINATION = ROUND / "033-RavanPlus-Gemini-review-261.zip"
REPOSITORY = "https://github.com/Mohsen-shabani1995/RavanPlusGame"
BASELINE = "7712de2bdf1b7a7ef81b87ab1276d3c1c4e76d0d"
LINK = re.compile(r"\]\(([^\s()]+)\)")
files = {}


def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def json_bytes(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def portable_notes(path):
    def relocate(match):
        value = match.group(1)
        if value.startswith(("http:", "https:", "#", "mailto:")):
            return match.group(0)
        relative, separator, fragment = value.partition("#")
        target = (path.parent / relative).resolve()
        if not target.is_relative_to(ROOT):
            return match.group(0)
        name = target.relative_to(ROOT).as_posix()
        suffix = separator + fragment
        if path.parent == ROUND:
            if target.is_dir():
                target = target / "STAGE-SPECIFICATION.md"
            assert target.is_file(), str(target)
            export_name = "evidence/" + target.relative_to(ROOT).as_posix()
            if target.suffix == ".mjs":
                export_name += ".txt"
            files[export_name] = portable_notes(target) if target.suffix == ".md" else target.read_bytes()
            return "](" + export_name + suffix + ")"
        # Supporting notes preserve their original references in the private project.
        kind = "tree" if target.is_dir() else "blob"
        return f"]({REPOSITORY}/{kind}/{BASELINE}/{quote(name)}{suffix})"

    return LINK.sub(relocate, path.read_text(encoding="utf-8-sig")).encode("utf-8")


catalog = load(REFERENCE / "catalog.json")
curriculum = load(REFERENCE / "curriculum.json")
assert {k: len(v) for k, v in curriculum.items()} == {"adult": 12, "couples": 14, "child": 14}
cases = {c["case_id"]: c for c in catalog["cases"]}
sessions = {s["id"] for c in cases.values() for s in c["sessions"]}
assert len(cases) == 85 and len(sessions) == 813
for c in cases.values():
    detailed = load(REFERENCE / c["file"])
    assert [s["session_id"] for s in detailed["sessions"]] == [s["id"] for s in c["sessions"]]
    assert all(s["calendar_if_open"].get("time") and s["calendar_if_open"].get("day") for s in c["sessions"])
    assert detailed["case_id"] == c["case_id"]
for path in sorted(REFERENCE.glob("*.json")):
    assert path.stem in {*cases, "catalog", "curriculum"}
    files["reference/" + path.name] = path.read_bytes()

manifest = load(ROUND / "authoring/manifest.json")
files["authoring/manifest.json"] = (ROUND / "authoring/manifest.json").read_bytes()
ids = {r["id"] for r in manifest["protectedSpoken"] + manifest["correctedCharts"]}
assert len(ids) == 44
for batch in manifest["batches"]:
    path = ROUND / "authoring" / batch["file"]
    raw = path.read_bytes()
    assert sha(raw) == batch["sha256"]
    files["authoring/" + path.name] = raw
    for row in load(path)["slots"]:
        assert row["id"] not in ids and row["case"] in cases and row["session"] in sessions
        ids.add(row["id"])
assert len(ids) == 557

for name in ("README.md", "special-cases.fa.md", "track-review.fa.md"):
    files[name] = portable_notes(ROUND / name)
for name in ("example-return.jsonl", "return-format.json"):
    files[name] = (ROUND / name).read_bytes()
assert json.loads(files["example-return.jsonl"])["slot_id"] in ids
files["contents.json"] = json_bytes({
    "base_commit": BASELINE, "edition": 261, "order": "033", "start": "README.md",
    "case_counts": catalog["counts"], "authoring_scope": manifest["scope"],
    "excluded": ["external books and test items", "credentials and personal player saves",
                 "browser profiles", "runtime executables", "dependency caches"],
    "files": [{"path": n, "bytes": len(b), "sha256": sha(b)} for n, b in sorted(files.items())]
})
with ZipFile(DESTINATION, "w", compression=ZIP_DEFLATED) as archive:
    for name, content in sorted(files.items()):
        entry = ZipInfo(name, date_time=(2026, 12, 11, 0, 0, 0))
        entry.compress_type = ZIP_DEFLATED
        archive.writestr(entry, content)
with ZipFile(DESTINATION) as archive:
    assert archive.testzip() is None
    assert set(archive.namelist()) == set(files)
    assert all(sha(archive.read(f["path"])) == f["sha256"] for f in json.loads(archive.read("contents.json"))["files"])
print(f"{DESTINATION.name}: {len(files)} files, {DESTINATION.stat().st_size} bytes, SHA256 {sha(DESTINATION.read_bytes())}")
