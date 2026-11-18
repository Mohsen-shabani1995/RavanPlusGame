from pathlib import Path
import json
base=Path('docs/game-design/phase-4-adult-individual/authored-r237');edits=json.loads(Path('reports/round-237/c-edits.json').read_text(encoding='utf-8'))
def setf(obj,key,val,path):
 old=obj.get(key)
 if old!=val:obj[key]=val;edits.append({'path':path+'.'+key,'before':old,'after':val})
for fn in ['NEG','MAH','HAM','MAR']:
 p=base/(fn+'.json');d=json.loads(p.read_text(encoding='utf-8'))
 for s in d['sessions']:
  sid=s['id'];by={t['id'].rsplit('-',1)[-1]:t for t in s['turns']}
  if sid=='P4-HAM-04':
   a=next(t for t in s['turns'] if t['phase']=='agenda');s['turns'].remove(a);s['turns'].insert(1,a)
   b=by['E02'];s['turns'].remove(b);i=next(i for i,t in enumerate(s['turns']) if t['id'].endswith('D02'));s['turns'].insert(i+1,b)
  if sid=='P4-W1-MAH-05':
   a={'id':sid+'-AGENDA-R237','kind':'exchange','phase':'agenda','therapistText':'امروز اول ببینیم در این مدت حال و زندگی شما چطور بوده، بعد راهی برای ادامه پیدا کنیم که با وقت و شرایطتان جور باشد. موضوع مهم‌تری هست که لازم باشد اول بگویید؟','patientText':'همین را می‌خواهم؛ هنوز بی‌حوصله‌ام و می‌ترسم دوباره مانعی پیش بیاید و از آمدن خجالت بکشم.','guard':'always','recordPolicy':'هدف مشترک همین گفت‌وگو پس از نمایش ثبت می‌شود؛ پذیرش تکلیف یا بهبود از آن نتیجه نمی‌شود.'}
   i=next(i+1 for i,t in enumerate(s['turns']) if t['id'].endswith('E02'));s['turns'].insert(i,a)
  if sid=='P4-HAM-ACTIVE-D53':
   setf(by['E03'],'therapistText','برای آماده‌شدن پاسخ به مشتری عجله‌دار، مایلید همین موقعیت را یک بار اینجا تمرین کنیم؟',sid+'.E03')
   setf(by['E03'],'patientText','بله؛ می‌خواهم جمله‌ام شبیه حرف خودم باشد، نه اینکه فقط کلمه‌های شما را حفظ کنم.',sid+'.E03')
  if sid=='P4-HAM-01':
   c=next(c for c in by['D01']['choices'] if c['quality']=='appropriate')
   setf(c,'text','می‌خواهم درد و اثری را که بر زندگی‌تان گذاشته بفهمم؛ کار ما جای پیگیری پزشکی را نمی‌گیرد. برای شروع بگویید درد از چه زمانی و چطور آغاز شد؟',sid+'.D01-A')
   setf(c,'reply','حدود بیست ماه پیش، بعد از جابه‌جایی یک وسیله سنگین شروع شد.',sid+'.D01-A')
   setf(by['D02'],'cue','از آن موقع کم و زیاد شده؛ نگرانی از حرکت‌کردن هم با من مانده است.',sid+'.D02')
   c=next(c for c in by['D02']['choices'] if c['quality']=='appropriate')
   setf(c,'text','در این مدت الگوی درد چه تغییری کرده و کدام کارهای روزمره برایتان سخت‌تر شده است؟',sid+'.D02-A')
  if sid=='P4-W3-NEG-03':
   c=next(c for c in by['D07']['choices'] if c['quality']=='appropriate');setf(c,'text','برای همان موقعیت کوتاه کلاس، بنویسید از چه اتفاقی می‌ترسیدید، با نگاه دوم چه کردید و چقدر توانستید حرف شاگرد را بشنوید. کدام قسمت را می‌خواهید روشن‌تر کنیم؟',sid+'.D07-A')
  if sid=='P4-W4-NEG-04':
   c=next(c for c in by['D06']['choices'] if c['quality']=='appropriate');setf(c,'text','وقتی از خواهرتان جواب نمی‌گیرید، دوست دارید گفت‌وگو را به کدام موضوع واقعی زندگی‌تان برگردانید، در حالی که هنوز کمی نگران هستید؟',sid+'.D06-A');setf(c,'reply','می‌توانم از کلاس و اتفاق‌های روزم بگویم؛ سخت است که هنوز کمی نگران باشم و دوباره درباره صورتم نپرسم.',sid+'.D06-A')
  # Keep supervisor alternatives tied to the suitable spoken answer after every targeted rewrite.
  for t in s['turns']:
   if t.get('choices'):
    good=next((c for c in t['choices'] if c.get('quality')=='appropriate'),None)
    if good:
     for c in t['choices']:
      if c.get('quality')!='appropriate':c['supervisorAlternative']=good['text']
 p.write_bytes((json.dumps(d,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
Path('reports/round-237/c-edits.json').write_bytes((json.dumps(edits,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
print('Final targeted sequence and reply corrections complete')
