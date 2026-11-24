"""Index our clinical scenes by fictional case and people attending the visit.

The room art lives in the repository. The November 24 import remains available
as a historical reference; its portraits are not used as clinical scene art.
"""
import argparse
import json
from pathlib import Path


PUBLIC = Path(__file__).resolve().parents[2] / "prototypes/phase-01-foundation/public"


def scene(name):
    image = PUBLIC / "campaign-art/rooms" / (name + ".jpg")
    if not image.is_file():
        raise FileNotFoundError(image)
    return "../" + image.relative_to(PUBLIC).as_posix()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    cases = {"AD-02": "../visuals/phase1-arash-session-states-v1.png"}
    for number in range(1, 7):
        key = f"CP-{number:02}"
        cases[key] = scene(key)
    # F204, F202 and the corresponding detailed case files identify the two partners.
    # In CP-04 and CP-05, visits two and three are individual interviews.
    # F107 (CH-01) and F182 (CH-02) distinguish intake with parents, observation
    # of the child, and a joint review. A case's art may change with attendance.
    overrides = {
        "CP-04": {2: "CP-04-farhad", 3: "CP-04-bahareh"},
        "CP-05": {2: "CP-05-mehrdad", 3: "CP-05-elham"},
        "CH-01": {1: "CH-01-parent", 2: "CH-01-child", 3: "CH-01-parent", 4: "CH-01-joint"},
        "CH-02": {1: "CH-02-parents", 2: "CH-02-parents", 3: "CH-02-child", 4: "CH-02-parents", 5: "CH-02-joint"},
        "CH-03": {1: "CH-03-parents", 2: "CH-03-parents", 3: "CH-03-joint", 4: "CH-03-joint", 5: "CH-03-joint"},
        "CH-04": {1: "CH-04-parent", 2: "CH-04-child", 3: "CH-04-parent", 4: "CH-04-child", 5: "CH-04-joint", 6: "CH-04-joint"},
    }
    manifest = {
        "room": scene("empty"),
        "supervisor": "../visuals/dr-mohsen-shabani-canonical.png",
        "cases": cases,
        "sessions": {
            case: {str(visit): scene(image) for visit, image in visits.items()}
            for case, visits in overrides.items()
        },
    }
    content = json.dumps(manifest, indent=2) + "\n"
    output = PUBLIC / "campaign-art/manifest.json"
    if args.check:
        if output.read_bytes() != content.encode():
            raise SystemExit("Scene manifest differs from its source mapping")
    else:
        output.write_text(content, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
