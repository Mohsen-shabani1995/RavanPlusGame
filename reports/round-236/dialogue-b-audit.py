import json,re
from pathlib import Path
B=Path('docs/game-design/phase-4-adult-individual/authored-r236')
def walk(x,p=''):
 if isinstance(x,dict):
  for k,v in x.items():
   if isinstance(v,str) and k in ['text','reply','cue','therapistText','patientText'] and re.search('می‌خواهم درباره انجام این بخش|داده|ثبت دوز|guard|توافق‌نشده|مفروض|شاخه|پروتکل|جزء|تکلیف قطعی|مداخله|نگهداری',v): print(p+'/'+k+': '+v)
   walk(v,p+'/'+k)
 elif isinstance(x,list):
  for i,v in enumerate(x):walk(v,p+'/'+str(i))
for cid in ['PAR','SAM','NEG','MAH','HAM','MAR']:
 print(cid)
 walk(json.loads((B/(cid+'.json')).read_text(encoding='utf8')))
