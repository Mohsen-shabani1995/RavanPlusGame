"""Read selected knowledge PDFs. No writes and no imports from the knowledge tree."""
import argparse, hashlib, json, re
from pathlib import Path
from pypdf import PdfReader

ROOT = Path('D:/work/پایگاه دانش')
SOURCES = {
 'ghqform': 'منابع روان‌سنجی و غربال‌گری/ابزارهای عمومی/GHQ-Questionnaire.pdf',
 'phq': 'منابع روان‌سنجی و غربال‌گری/ابزارهای عمومی/PHQ-9_English.pdf',
 'gad7': 'منابع روان‌سنجی و غربال‌گری/ابزارهای عمومی/GAD-7_English.pdf',
 'ghq': 'منابع روان‌سنجی و غربال‌گری/ابزارهای عمومی/پرسشنامه سلامت عمومي GHQ-12.pdf',
 'interview': 'کتاب‌های مرجع بالینی و آموزشی/سنجش و مصاحبه بالینی/John Sommers-Flanagan, Rita Sommers-Flanagan Clinical Interviewing, 4th edition  2008.pdf',
 'anxiety': 'اضطراب، پانیک، و نگرانی/منابع/David A. Clark Phd, Aaron T. Beck MD Cognitive Therapy of Anxiety Disorders Science and Practice  2009.pdf',
 'sleep': 'خواب و insomnia/منابع/Sleep - A Comprehensive Handbook.pdf',
 'dbt': 'DBT — تنظیم هیجان و بحران/منابع اصلی/Marsha-Linehan.pdf',
 'ba': 'افسردگی، فرسودگی، و بی‌انگیزگی/منابع/Christopher R. Martell PhD, Sona Dimidjian PhD, Ruth Herman-Dunn Behavioral Activation for Depression A Clinicians Guide  2010.pdf',
 'depression': 'افسردگی، فرسودگی، و بی‌انگیزگی/منابع/NICE_NG222_Depression_in_Adults_Treatment_and_Management.pdf',
 'sad': 'اضطراب، پانیک، و نگرانی/منابع/Debra A. Hope, Richard  G. Heimberg, Harlan R.  Juster ,Cynthia L.  Turk Managing Social Anxiety A Cognitive-Behavioral Therapy Approach Treatmen.pdf',
 'panic': 'اضطراب، پانیک، و نگرانی/منابع/panicmanual.pdf',
}
p=argparse.ArgumentParser(); p.add_argument('source', choices=SOURCES); p.add_argument('--pages', default=''); p.add_argument('--find', default=''); p.add_argument('--limit',type=int,default=8); a=p.parse_args()
path=ROOT/SOURCES[a.source]; reader=PdfReader(path)
with path.open('rb') as stream: digest=hashlib.file_digest(stream,'sha256').hexdigest()
print(json.dumps(dict(source=a.source,relative_path=SOURCES[a.source],pages=len(reader.pages),sha256=digest,bytes=path.stat().st_size,metadata=str(reader.metadata)),ensure_ascii=False))
if a.find:
 count=0
 for i,page in enumerate(reader.pages,1):
  text=page.extract_text() or ''; m=re.search(a.find,text,re.I)
  if m:
   print(f'PDF {i}: '+text[max(0,m.start()-100):m.end()+350].replace('\n',' ')); count+=1
   if count>=a.limit: break
for group in filter(None,a.pages.split(',')):
 nums=list(map(int,group.split('-')))
 for i in range(nums[0],nums[-1]+1): print(f'\nPDF {i}\n'+(reader.pages[i-1].extract_text() or '[no text]'))
