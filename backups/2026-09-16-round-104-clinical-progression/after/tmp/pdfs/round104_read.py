"""Read-only KB inspection; all optional render outputs stay in the game workspace."""
from pathlib import Path
from pypdf import PdfReader
import hashlib
import sys

root = Path(r'D:\work\پایگاه دانش')
sources = {
    'mbt': root / 'شخصیت، الگوهای مزمن، و اختلالات شخصیت/منابع/Mentalization-Based Treatment for Personality Disorders A Practical Guide.pdf',
    'assessment': root / 'کتاب‌های مرجع بالینی و آموزشی/سنجش و مصاحبه بالینی/Gary Groth-Marnat Handbook of Psychological Assessment 4th ed  2003.pdf',
}
key = sys.argv[1]
path = sources[key]
reader = PdfReader(path)
print(f'{key}: {path.relative_to(root)}; pages={len(reader.pages)}; sha256={hashlib.sha256(path.read_bytes()).hexdigest()}')
if sys.argv[2] == 'find':
    terms = sys.argv[3:]
    counts = {t: 0 for t in terms}
    for n, page in enumerate(reader.pages, 1):
        flat = ' '.join((page.extract_text() or '').split())
        for t in terms:
            p = flat.lower().find(t.lower())
            if p >= 0 and counts[t] < 3:
                print(f'PDF {n}; {t}: {flat[max(0,p-80):p+200]}')
                counts[t] += 1
        if all(v >= 3 for v in counts.values()):
            break
else:
    pages = [int(n) for n in sys.argv[2].split(',')]
    for n in pages:
        print(f'\nPDF PAGE {n}\n{reader.pages[n-1].extract_text()}')
    if '--render' in sys.argv:
        import pypdfium2 as pdfium
        dest = Path(r'D:\work\RavanPlusGame\tmp\pdfs\round104')
        dest.mkdir(parents=True, exist_ok=True)
        pdf = pdfium.PdfDocument(str(path))
        for n in pages:
            output = dest / f'{key}-{n}.png'
            pdf[n-1].render(scale=1.2).to_pil().save(output)
            print(f'RENDER: {output}')
