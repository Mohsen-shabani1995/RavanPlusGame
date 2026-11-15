from pathlib import Path
import pdfplumber
import sys
root=Path('D:/work/پایگاه دانش'); out=Path('D:/work/RavanPlusGame/tmp/pdfs')
sources=[('خواب و insomnia/منابع/Sleep - A Comprehensive Handbook.pdf',153,'round094-sleep-153.png'),('کتاب‌های مرجع بالینی و آموزشی/سنجش و مصاحبه بالینی/John Sommers-Flanagan, Rita Sommers-Flanagan Clinical Interviewing, 4th edition  2008.pdf',345,'round094-interview-345.png')]
for rel,n,name in sources:
 if len(sys.argv)>1: continue
 with pdfplumber.open(root/rel) as pdf: pdf.pages[n-1].to_image(resolution=100).save(out/name)
 print(out/name)
if len(sys.argv)>1:
 with pdfplumber.open(root/'منابع روان‌سنجی و غربال‌گری/ابزارهای عمومی/پرسشنامه سلامت عمومي GHQ-12.pdf') as pdf: pdf.pages[0].to_image(resolution=115).save(out/'round094-ghq-1.png')
 print(out/'round094-ghq-1.png')
