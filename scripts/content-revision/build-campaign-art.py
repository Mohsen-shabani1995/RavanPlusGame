"""Export the attributed static portraits from the reviewed Gemini handoff."""
import argparse
import base64
import hashlib
import json
import re
import zipfile
from pathlib import Path


HANDOFF_SHA = "fe41e6a52a42cf4c231c57cfe9121873a36f3694f5c4699f97e6ce2dc8b47a6c"
ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "prototypes/phase-01-foundation/public"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("handoff", type=Path)
    args = parser.parse_args()
    if hashlib.sha256(args.handoff.read_bytes()).hexdigest() != HANDOFF_SHA:
        parser.error("Expected the reviewed November 24 archive")
    with zipfile.ZipFile(args.handoff) as archive:
        html = archive.read("ravanplus-web-electron/ravanplus-full-game.html").decode("utf-8")
    start = re.search(r"const ASSETS\s*=\s*", html)
    images, _ = json.JSONDecoder().raw_decode(html[start.end():])
    folder = PUBLIC / "campaign-art"
    folder.mkdir(exist_ok=True)
    cases = {"AD-02": "../visuals/phase1-arash-session-states-v1.png"}
    # The runner selects the original personalized scenes for the first 16 adult cases.
    for prefix, numbers in (("AD", range(17, 26)), ("CP", range(1, 33)), ("CH", range(1, 29))):
        for number in numbers:
            key = f"{prefix}-{number:02}"
            mime, encoded = images[key].split(",", 1)
            data = base64.b64decode(encoded, validate=True)
            if mime != "data:image/jpeg;base64" or not data.startswith(b"\xff\xd8\xff"):
                raise ValueError(f"Invalid portrait: {key}")
            (folder / f"{key}.jpg").write_bytes(data)
            cases[key] = f"../campaign-art/{key}.jpg"
    manifest = {
        "room": "../visuals/orientation-player-room-v1.png",
        "supervisor": "../visuals/dr-mohsen-shabani-canonical.png",
        "cases": cases,
    }
    (folder / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
