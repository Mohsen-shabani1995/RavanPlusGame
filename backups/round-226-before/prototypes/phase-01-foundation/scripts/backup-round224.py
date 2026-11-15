"""Create a new, bounded, checksum-verified R224 checkpoint; never replace one."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib
import json
import shutil

root = Path(__file__).resolve().parents[3]
destination = root / 'backups' / 'round-224-after'
if destination.exists():
    raise SystemExit('Checkpoint already exists; refusing to overwrite it.')

sources = [
    'docs',
    'prototypes/phase-01-foundation/src',
    'prototypes/phase-01-foundation/public',
    'prototypes/phase-01-foundation/scripts',
    'prototypes/phase-01-foundation/qa/round-224',
    'prototypes/phase-01-foundation/qa/round-223/completed-phase3-fictional.json',
    'prototypes/phase-01-foundation/qa/round-218/cdp.mjs',
    'artifacts/qa/round224-farhad',
]
files = set()
for relative in sources:
    source = root / relative
    if not source.exists():
        raise SystemExit(f'Missing source: {relative}')
    files.update(p for p in source.rglob('*') if p.is_file()) if source.is_dir() else files.add(source)
prototype = root / 'prototypes/phase-01-foundation'
files.update(p for p in prototype.iterdir() if p.is_file())
for name in ['AGENTS.md', 'README.md']:
    if (root / name).is_file():
        files.add(root / name)

def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()

destination.mkdir(parents=True)
manifest = []
for source in sorted(files):
    relative = source.relative_to(root)
    target = destination / relative
    source.resolve().relative_to(root.resolve())
    target.resolve().relative_to(destination.resolve())
    target.parent.mkdir(parents=True, exist_ok=True)
    source_hash = digest(source)
    shutil.copy2(source, target)
    if digest(target) != source_hash:
        raise SystemExit(f'Checksum mismatch: {relative}')
    manifest.append({'path': relative.as_posix(), 'bytes': target.stat().st_size, 'sha256': source_hash})

result = {
    'createdAt': datetime.now(timezone.utc).isoformat(),
    'scope': 'Complete docs, prototype source/public/scripts/config, R224 QA and required historical fixtures',
    'excluded': ['node_modules', 'dist', 'user browser save data', 'read-only knowledge base', 'older backups'],
    'files': manifest,
    'fileCount': len(manifest),
    'bytes': sum(entry['bytes'] for entry in manifest),
    'checksumVerified': True,
}
(destination / 'MANIFEST.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
(destination / 'README.md').write_text('''# R224 recoverable checkpoint

Contains the full project documentation plus prototype source, public assets, scripts,
package/config files and R224 QA evidence. Paths mirror the game workspace.
Every copied file was compared to its source using SHA-256; see MANIFEST.json.
Restore only into a separate workspace first, and compare before replacing any work.
Dependencies and built output are reproducible from the copied package files; they
are not included. No knowledge-base file or user browser save was accessed/copied.
Negative QA JSON files are intentionally invalid test inputs, not player backups.
The previous checkpoints and source images remain untouched.
''', encoding='utf-8')
print(json.dumps({key: result[key] for key in ['fileCount', 'bytes', 'checksumVerified']}, ensure_ascii=False))
