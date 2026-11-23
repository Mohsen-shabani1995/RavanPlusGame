"""Read a supplied archive without executing its code or replacing game files."""
import hashlib
import io
import json
import sys
import zipfile
from collections import Counter
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'docs/content-revision/gemini-intake-2026-11-23'

def main():
    archives = list(ROOT.glob('*.zip'))
    if len(archives) != 1:
        raise RuntimeError('Specify the intended archive; found multiple or none.')
    archive = archives[0]
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'text').mkdir(exist_ok=True)
    records = []
    with zipfile.ZipFile(archive) as source:
        for index, info in enumerate(source.infolist(), 1):
            if info.is_dir():
                continue
            data = source.read(info)
            record = {'id': f'F{index:03}', 'source': info.filename,
                      'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
            suffix = Path(info.filename).suffix.lower()
            text = None
            if suffix == '.docx':
                with zipfile.ZipFile(io.BytesIO(data)) as document:
                    xml = ET.fromstring(document.read('word/document.xml'))
                    ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
                    text = '\n'.join(
                        ''.join(t.text or '' for t in p.findall('.//w:t', ns))
                        for p in xml.findall('.//w:p', ns))
            elif suffix in {'.json', '.txt', '.md'}:
                text = data.decode('utf-8-sig')
                if suffix == '.json':
                    try:
                        parsed = json.loads(text)
                        record['json_valid'] = True
                        record['top_level_keys'] = list(parsed) if isinstance(parsed, dict) else 'array'
                    except ValueError as error:
                        record['json_valid'] = False
                        record['json_error'] = str(error)
            elif suffix == '.zip':
                with zipfile.ZipFile(io.BytesIO(data)) as nested:
                    record['nested_entries'] = [{'name': n.filename, 'bytes': n.file_size}
                                                for n in nested.infolist() if not n.is_dir()]
            if text is not None:
                target = Path('text') / (record['id'] + ('.json' if suffix == '.json' else '.txt'))
                (OUT / target).write_text(text, encoding='utf-8')
                record['extracted_text'] = target.as_posix()
                record['characters'] = len(text)
            records.append(record)
    manifest = {'archive_name': archive.name, 'archive_bytes': archive.stat().st_size,
                'archive_sha256': hashlib.file_digest(archive.open('rb'), 'sha256').hexdigest(),
                'policy': 'Source proposals only; no source code executed; no canonical replacement.',
                'entries': records}
    (OUT / 'MANIFEST.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
    lines = ['# Gemini intake source index', '', 'Text extraction preserves paragraph text only; visual DOCX layout was not reviewed.', '']
    lines += [f"- {r['id']} · {r['source']} · {r.get('characters', 0)} text characters" for r in records]
    (OUT / 'INDEX.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
    print(json.dumps({'entries': len(records), 'extensions': dict(Counter(Path(r['source']).suffix for r in records)),
                      'text_characters': sum(r.get('characters', 0) for r in records),
                      'top_level_documents': [{k:r[k] for k in ('id','source','characters') if k in r}
                       for r in records if r['source'].count('/') == 1 and 'characters' in r]}, ensure_ascii=False))

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
