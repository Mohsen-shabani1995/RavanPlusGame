"""Build the single Drive handoff. Only the named project audit evidence is included."""
import argparse
import io
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

project = Path(__file__).resolve().parents[2]
base = project / "docs/content-revision"
current = base / "round-253"
files = {
    "START.fa.html": current / "REPORT.fa.html",
    "REPORT.fa.md": current / "README.md",
}
for name in ("CASE-REGISTER.json", "R3-PLAYABLE-TRACES.json", "SOURCE-CHAIN.json", "COUNTER-SCREEN.json",
             "CONTINUITY-CHECK.json", "RUNTIME-TRACES.json", "029-R3-GEMINI-OPEN-TRANSITIONS-AND-EDITS.json"):
    files["evidence/" + name] = current / name
for name in ("MISSING-REPLIES.json", "SUPERVISION-GAPS.json", "CLINICAL-CANDIDATES.json", "ADJACENCY-INDEX.json",
             "EARLY-ADULT-IDS.json", "SOURCE-TRIAGE.json", "REPEATED-TEXT.json", "DIALOGUE-adult.json",
             "DIALOGUE-couples.json", "DIALOGUE-child.json", "DIALOGUE-SUMMARY.json", "CLINIC-SURFACES.json"):
    files["baseline/" + name] = base / "round-249" / name
for name in ("CLINICAL-IDENTITY.md", "FLOW-TEXT.md", "REPLIES-REVIEW.md"):
    files["delivery-028/" + name] = base / "round-250" / name


def build_zip():
    stream = io.BytesIO()
    with ZipFile(stream, "w", compression=ZIP_DEFLATED) as archive:
        for name, path in files.items():
            info = ZipInfo(name, (2026, 11, 26, 0, 0, 0))
            info.compress_type = ZIP_DEFLATED
            archive.writestr(info, path.read_bytes())
    payload = stream.getvalue()
    with ZipFile(io.BytesIO(payload)) as archive:
        assert archive.testzip() is None
        assert all(archive.read(name) == path.read_bytes() for name, path in files.items())
    return payload


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    path = current / "030-CONSOLIDATED-REVIEW.zip"
    result = build_zip()
    if args.check:
        assert path.read_bytes() == result
    else:
        path.write_bytes(result)
    print(f"{len(files)} verified files, {len(result)} bytes")
