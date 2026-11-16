"""Recoverable chapter-four review checkpoint; never reads browser data or the KB."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[3]
destination = root / 'backups/round-234-after-prototype-20261116'
destination.mkdir(parents=True, exist_ok=True)
selected = set()
directories = [
    'prototypes/phase-01-foundation/src',
    'prototypes/phase-01-foundation/scripts',
    'prototypes/phase-01-foundation/qa/round-234',
    'prototypes/phase-01-foundation/dist/assets',
    'docs/game-design/phase-4-adult-individual/authored-r233',
    'reports/round-234',
]
for directory in directories:
    for path in (root / directory).rglob('*'):
        if path.is_file() and path.suffix not in {'.log', '.pyc', '.tsbuildinfo'}:
            selected.add(path)
for relative in [
    '.gitignore',
    'docs/00-project/CURRENT-STATE.md',
    'docs/discovery/mohsen/sessions/2026-11-16-ROUND-234-CHAPTER4-PROTOTYPE-AUTHORIZATION.md',
    'docs/implementation/prototypes/ROUND-234-CHAPTER4-REVIEW.md',
    'docs/handoff/ROUND-234-CHAPTER4-PLAYABLE-REVIEW.md',
    'prototypes/phase-01-foundation/README.md',
    'prototypes/phase-01-foundation/package.json',
    'prototypes/phase-01-foundation/package-lock.json',
    'prototypes/phase-01-foundation/index.html',
    'prototypes/phase-01-foundation/dist/index.html',
    'prototypes/phase-01-foundation/vite.config.ts',
    'prototypes/phase-01-foundation/tsconfig.json',
    'prototypes/phase-01-foundation/tsconfig.app.json',
    'prototypes/phase-01-foundation/tsconfig.node.json',
    'prototypes/phase-01-foundation/public/visuals/phase4-hamid-therapy-room-v1.png',
    'prototypes/phase-01-foundation/public/visuals/phase4-maryam-therapy-room-v1.png',
]:
    selected.add(root / relative)
assert all(path.is_relative_to(root) and path.is_file() for path in selected)
assert not any(part in {'.qa-browser-r234', 'node_modules', '__pycache__', '.git'} for path in selected for part in path.parts)
archive = destination / 'CHAPTER4-REVIEW-CHECKPOINT.zip'
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for path in sorted(selected):
        z.write(path, path.relative_to(root).as_posix())
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
manifest = {
    'round': 234,
    'baseCommit': '6339b2cc290032062a7f31f5844533d282466528',
    'archive': archive.name,
    'sha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
    'bytes': archive.stat().st_size,
    'fileCount': len(selected),
    'scope': 'Current prototype source, authored chapter4, generated text build, tests/evidence, two new visuals, source trace and handoff.',
    'restore': 'Restore into a copy of the private Git project at baseCommit or later; unchanged public visuals/brand/fonts/assets remain in Git. Rebuild with existing package lock. No player/browser data included.',
    'exclusions': ['Unchanged public and dist visual/brand/font assets (retained in Git)', 'node_modules/dependency caches', 'TypeScript build caches', 'browser profiles and authentication', 'live Vite logs', 'real player saves', 'full external knowledge-base books', 'other historical checkpoints'],
    'files': [path.relative_to(root).as_posix() for path in sorted(selected)],
}
(destination / 'MANIFEST.json').write_bytes((json.dumps(manifest, ensure_ascii=False, indent=2) + '\n').encode('utf-8'))
print(json.dumps({key: manifest[key] for key in ['archive', 'sha256', 'bytes', 'fileCount']}))
