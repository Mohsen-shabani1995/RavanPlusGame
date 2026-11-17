import json, hashlib
from pathlib import Path

root=Path('docs/game-design/phase-4-adult-individual')
cases=['PAR','SAM','NEG','MAH','HAM','MAR']
protected={'id','guard','guards','effects','effect','effectIfAccepted','durationMinutes','day','time','conditional','eligibility','predecessor','variantBinding'}
def index(x,out=None):
 out={} if out is None else out
 if isinstance(x,dict):
  if 'id'in x:out[x['id']]={k:v for k,v in x.items() if k in protected}
  for v in x.values():index(v,out)
 elif isinstance(x,list):
  for v in x:index(v,out)
 return out
rows=[]
for cid in cases:
 before=json.loads((root/'authored-r233'/f'{cid}.json').read_text(encoding='utf8'))
 path=root/'authored-r236'/f'{cid}.json'
 after=json.loads(path.read_text(encoding='utf8'))
 a,b=index(before),index(after)
 assert a==b, f'Protected clinical/scheduling fields changed: {cid}'
 assert len(after['sessions'])==len(before['sessions'])
 for s in after['sessions']:
  assert s['playerFocus'] and s['durationMinutes']==45
  assert set(s['taskAgreement']['playerChoices'])=={'accepted','modify','declined'}
  assert s['taskAgreement']['playerChoices']['modify']['followup']
  assert s['taskAgreement']['playerChoices']['declined']['followup']
  for t in s['turns']:
   if not t.get('choices'):continue
   best=next(c for c in t['choices'] if c['quality']=='appropriate')
   assert all(c['supervisorAlternative']==best['text']for c in t['choices']),t['id']
   assert all(c['reply']!='می‌خواهم درباره انجام این بخش تصمیم بگیرم.'for c in t['choices'])
 rows.append({'caseId':cid,'sessions':len(after['sessions']), 'turns':sum(len(s['turns'])for s in after['sessions']), 'decisions':sum(bool(t.get('choices'))for s in after['sessions']for t in s['turns']), 'protectedFieldsPreserved':True,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
Path('reports/round-236/dialogue-b-verification.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps(rows,ensure_ascii=False,indent=2))
