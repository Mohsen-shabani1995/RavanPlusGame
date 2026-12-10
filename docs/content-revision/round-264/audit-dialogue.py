"""Reproduce the 033 V1/V2 dialogue counts using only the archived project inputs."""
import json
import re
from collections import Counter
from pathlib import Path
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
V1 = ROOT / "round-263/incoming/033-GEMINI-COMPLETE-PACKAGE.zip"
V2 = ROOT / "round-264/incoming/033-GEMINI-COMPLETE-PACKAGE-V2.zip"
SENT = ROOT / "round-262/033-RavanPlus-Gemini-review-261.zip"


def dialogue(path):
    with ZipFile(path) as archive:
        items = [json.loads(line) for name in archive.namelist() if name.startswith("dialogue/")
                 for line in archive.read(name).splitlines() if line.strip()]
    rows = {item["slot_id"]: item for item in items}
    assert len(rows) == len(items), "Duplicate dialogue slot in archive"
    return rows


def normal(text):
    return " ".join(text.translate(str.maketrans("يك", "یک")).replace("\u200c", " ").strip('«»" ').split())


def main():
    before, after = dialogue(V1), dialogue(V2)
    with ZipFile(SENT) as archive:
        source = {s["id"]: s for name in archive.namelist()
                  if name.startswith("authoring/") and name.endswith(".json") and not name.endswith("manifest.json")
                  for s in json.loads(archive.read(name))["slots"]}
    files = {}
    count, endorsement = Counter(), Counter()
    for ident, slot in after.items():
        count[slot["status"]] += 1
        if slot["status"] != "proposed":
            continue
        old = {o["id"]: o for o in before[ident]["choices"]}
        assert set(old) == {o["id"] for o in slot["choices"]} == {"A","B","C","D"}
        file_id, numbers = source[ident]["ref"].split(":", 1)
        if file_id not in files:
            path = ROOT / "gemini-intake-2026-11-23/text" / (file_id + ".txt")
            files[file_id] = path.read_text(encoding="utf-8-sig").splitlines()
        bounds = [int(x) for x in re.findall(r"[0-9]+", numbers)]
        # View the referenced source with one neighbouring line on either side.
        passage = normal(" ".join(files[file_id][max(0,bounds[0]-2):bounds[-1]+1]))
        for choice in slot["choices"]:
            previous = old[choice["id"]]
            reactions = choice["reaction"]
            reaction = reactions[0]
            why = choice["supervision"]["why"]
            count["choices"] += 1
            count["multiple_reactions"] += len(reactions) > 1
            count["two_names_or_roles"] += " و " in reaction["who"]
            count[reaction["mode"]] += 1
            count["unchanged_reaction_text"] += reaction["text"] == previous["reaction"][0]["text"]
            count["unchanged_therapist"] += choice["therapist"] == previous["therapist"]
            count["positive_frame"] += "نشان می‌دهد این پاسخ شنیده‌شدن و مسیر کارِ قابل‌ادامه ساخته است" in why
            count["corrective_frame"] += "همین گسست را نشان می‌دهد" in why
            if choice["supervision"]["alternative"] is None:
                endorsement[choice["id"]] += 1
            if previous["therapist"].rstrip(' »"').endswith("…"):
                count["previously_clipped"] += 1
                count["full_text_found"] += normal(choice["therapist"]) in passage
    print(json.dumps({"counts":dict(count), "endorsement":dict(endorsement)}, indent=2))


if __name__ == "__main__":
    main()
