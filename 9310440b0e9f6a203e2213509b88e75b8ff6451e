"""Read selected KB PDFs without altering them; all optional outputs stay here."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from pypdf import PdfReader

ROOT = Path('D:/work/پایگاه دانش')
SOURCES = {
    'gad': 'اضطراب، پانیک، و نگرانی/منابع/gadmanual.pdf',
    'sad': 'اضطراب، پانیک، و نگرانی/منابع/Debra A. Hope, Richard  G. Heimberg, Harlan R.  Juster ,Cynthia L.  Turk Managing Social Anxiety A Cognitive-Behavioral Therapy Approach Treatmen.pdf',
    'panic': 'اضطراب، پانیک، و نگرانی/منابع/panicmanual.pdf',
    'sleep': 'خواب و insomnia/منابع/NHLBI_Healthy_Sleep_Guide.pdf',
    'depression': 'افسردگی، فرسودگی، و بی‌انگیزگی/منابع/NICE_NG222_Depression_in_Adults_Treatment_and_Management.pdf',
    'ba': 'افسردگی، فرسودگی، و بی‌انگیزگی/منابع/Christopher R. Martell PhD, Sona Dimidjian PhD, Ruth Herman-Dunn Behavioral Activation for Depression A Clinicians Guide  2010.pdf',
    'cases': 'کتاب‌های مرجع بالینی و آموزشی/روان‌پزشکی، تشخیص و آموزش/100 Cases in Psychiatry, Second Edition.pdf',
}
p = argparse.ArgumentParser()
p.add_argument('source', choices=[*SOURCES, 'manifest'])
p.add_argument('--pages', default='')
p.add_argument('--find', default='')
p.add_argument('--limit', type=int, default=8)
a = p.parse_args()
if a.source == 'manifest':
    entries = []
    for key, relative in SOURCES.items():
        path = ROOT / relative
        reader = PdfReader(path)
        with path.open('rb') as handle:
            digest = hashlib.file_digest(handle, 'sha256').hexdigest()
        entries.append(dict(id=key, relative_path=relative, bytes=path.stat().st_size,
                            sha256=digest, pdf_pages=len(reader.pages),
                            pdf_metadata={str(k): str(v) for k,v in (reader.metadata or {}).items()}))
    print(json.dumps(entries, ensure_ascii=False, indent=2))
else:
    reader = PdfReader(ROOT / SOURCES[a.source])
    if a.find:
        found = 0
        for i, page in enumerate(reader.pages, 1):
            text = page.extract_text() or ''
            match = re.search(a.find, text, re.IGNORECASE)
            if match:
                print(f'PDF PAGE {i}: ' + text[max(0, match.start()-160):match.end()+650].replace('\n', ' '))
                found += 1
                if found >= a.limit:
                    break
    for group in filter(None, a.pages.split(',')):
        edges = list(map(int, group.split('-')))
        for number in range(edges[0], edges[-1]+1):
            print(f'\nPDF PAGE {number}\n' + (reader.pages[number-1].extract_text() or '[no extracted text]'))
