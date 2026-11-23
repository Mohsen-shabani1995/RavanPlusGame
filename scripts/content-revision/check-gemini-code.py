"""Parse imported JavaScript without executing it or installing dependencies."""
import io
import json
import re
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/content-revision/gemini-intake-2026-11-23'
SCRATCH = ROOT / 'tmp/gemini-intake-static'

def main():
    manifest = json.loads((OUT / 'MANIFEST.json').read_text(encoding='utf-8'))
    results = []
    SCRATCH.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(ROOT / manifest['archive_name']) as outer:
        for entry in manifest['entries']:
            if 'nested_entries' not in entry:
                continue
            with zipfile.ZipFile(io.BytesIO(outer.read(entry['source']))) as nested:
                for name in nested.namelist():
                    if not name.endswith(('.html', '.js', '.py')):
                        continue
                    source = nested.read(name).decode('utf-8-sig')
                    if name.endswith('.py'):
                        import ast
                        try:
                            ast.parse(source)
                            results.append({'source_id': entry['id'], 'member': name, 'python_syntax': 'pass'})
                        except SyntaxError as exc:
                            results.append({'source_id': entry['id'], 'member': name, 'python_syntax': str(exc)})
                        continue
                    if name.endswith('.html'):
                        snippets = [body for attrs, body in re.findall(r'<script\b([^>]*)>([\s\S]*?)</script>', source, re.I)
                                    if body.strip() and 'application/json' not in attrs]
                    else:
                        snippets = [source]
                    for index, body in enumerate(snippets, 1):
                        target = SCRATCH / f"{entry['id']}-{Path(name).stem}-{index}.js"
                        target.write_text(body, encoding='utf-8')
                        check = subprocess.run(['node', '--check', str(target)], cwd=ROOT, capture_output=True,
                                               text=True, encoding='utf-8', errors='replace', timeout=60)
                        results.append({'source_id': entry['id'], 'member': name, 'script': index,
                                        'syntax_exit_code': check.returncode, 'output': (check.stdout + check.stderr)[:3000]})
    report = {'scope': 'Syntax parsing only. No imported program executed; no dependencies installed; no browser playthrough.',
              'checks': results}
    (OUT / 'CODE-SYNTAX-CHECK.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False))

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
