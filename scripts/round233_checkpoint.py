"""Checkpoint authored/source/review outputs inside the game workspace only."""
from pathlib import Path
import json,hashlib,zipfile

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'backups/round-233-after-content-repair-20261116'
OUT.mkdir(parents=True,exist_ok=True)
roots=['docs','prototypes/phase-01-foundation/src','prototypes/phase-01-foundation/dist',
       'prototypes/phase-01-foundation/qa/round-233','scripts']
files=[]
for folder in roots:
    for p in (ROOT/folder).rglob('*'):
        # Static visuals did not change in this round and remain versioned.
        # Keep the checkpoint focused on authored content and executable output.
        if p.is_relative_to(ROOT/'prototypes/phase-01-foundation/dist/visuals'):
            continue
        if p.is_file() and '__pycache__' not in p.parts and p.suffix not in {'.pyc','.tsbuildinfo'}:
            files.append(p)
for name in ['AGENTS.md','.gitignore','prototypes/phase-01-foundation/package.json','prototypes/phase-01-foundation/package-lock.json']:
    p=ROOT/name
    if p.exists():files.append(p)
files=sorted(set(files))
archive=OUT/'CONTENT-SOURCE-REVIEW-CHECKPOINT.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for p in files:z.write(p,p.relative_to(ROOT).as_posix())
manifest={'round':233,'kind':'after_content_and_prototype_targeted_repairs','archive':archive.name,
          'fileCount':len(files),'bytes':archive.stat().st_size,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),
          'scope':roots,'unchangedAssets':'Existing versioned asset files remain in the private repository and earlier checkpoints; no assets generated in round233.',
          'excluded':['unchanged dist/visuals assets (preserved in private Git history)','knowledge-base source PDFs','raw extraction and authoring scratch files','browser profiles','real player saves','credentials/tokens','dependency caches','build caches','recursive backups'],
          'notClaims':['browser end-to-end acceptance','independent clinical validation','chapter4 runtime implementation']}
(OUT/'MANIFEST.json').write_bytes((json.dumps(manifest,ensure_ascii=False,indent=2)+'\n').encode())
print(json.dumps(manifest))
