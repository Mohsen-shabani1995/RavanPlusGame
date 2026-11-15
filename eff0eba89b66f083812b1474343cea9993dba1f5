"""Read selected knowledge sources; output/render only in the game workspace."""
from pathlib import Path
import sys
import hashlib
from pypdf import PdfReader

KB = Path(r'D:\work\پایگاه دانش')
SOURCES = {
    'ocd': KB / 'OCD و وسواس/منابع/Psychological Treatment of Obsessive-Compulsive Disorder Fundamentals And Beyond.pdf',
    'trauma': KB / 'تروما، PTSD، و مداخلات حساس به تروما/منابع اصلی/Nick Grey-A Casebook Of Cognitive Therapy For Traumatic Stress Reactions (2009).pdf',
    'health': KB / 'اضطراب، پانیک، و نگرانی/منابع/Treating Health Anxiety.pdf',
    'depression': KB / 'افسردگی، فرسودگی، و بی‌انگیزگی/منابع/NICE_NG222_Depression_in_Adults_Treatment_and_Management.pdf',
}
key = sys.argv[1]
path = SOURCES[key]
reader = PdfReader(path)
print(f'SOURCE={key}; PATH={path.relative_to(KB)}; PAGES={len(reader.pages)}; BYTES={path.stat().st_size}; SHA256={hashlib.sha256(path.read_bytes()).hexdigest()}')
if len(sys.argv) > 2 and sys.argv[2] == '--find':
    needles = sys.argv[3:]
    counts = {v: 0 for v in needles}
    for i, page in enumerate(reader.pages, 1):
        txt = page.extract_text() or ''
        flat = ' '.join(txt.split())
        for term in needles:
            pos = flat.lower().find(term.lower())
            if pos >= 0 and counts[term] < 4:
                print(f'PDF {i} | {term} | {flat[max(0,pos-70):pos+220]}')
                counts[term] += 1
        if all(c >= 4 for c in counts.values()):
            break
    sys.exit(0)
pages = [int(v) for v in sys.argv[2].split(',')] if len(sys.argv) > 2 else list(range(1, 13))
for n in pages:
    print(f'\nPDF PAGE {n}\n{reader.pages[n-1].extract_text()}')
if '--render' in sys.argv:
    import pypdfium2 as pdfium
    out = Path(r'D:\work\RavanPlusGame\tmp\pdfs\round101')
    out.mkdir(parents=True, exist_ok=True)
    doc = pdfium.PdfDocument(str(path))
    for n in pages:
        dest = out / f'{key}-{n}.png'
        doc[n-1].render(scale=1.25).to_pil().save(dest)
        print(f'RENDER={dest}')
