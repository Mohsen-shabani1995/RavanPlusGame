"""Package the built static review site for a web server, using only built files."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[2]
site = ROOT / "prototypes/phase-01-foundation/dist"
destination = ROOT / "deliverables/RavanPlus-Web-Review.zip"

for required in ("index.html", "campaign/index.html", "campaign/model.mjs",
                 "campaign-data/index.json", "campaign-art/manifest.json"):
    if not (site / required).is_file():
        raise SystemExit(f"Build the review site first: {required}")

pending = destination.with_suffix(".partial")
with ZipFile(pending, "w", compression=ZIP_DEFLATED, compresslevel=6) as bundle:
    for file in sorted(site.rglob("*")):
        if file.is_file() and file.suffix != ".map":
            bundle.write(file, file.relative_to(site).as_posix())
with ZipFile(pending) as bundle:
    failed = bundle.testzip()
    if failed is not None:
        raise SystemExit(f"Damaged archive entry: {failed}")
pending.replace(destination)
print(destination)
