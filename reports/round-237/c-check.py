from pathlib import Path
import json,hashlib
new=Path('docs/game-design/phase-4-adult-individual/authored-r237');old=new.with_name('authored-r236');rows=[]
def structural(d):
 out={}
 def walk(x,path=''):
  if isinstance(x,dict):
   for k,v in x.items():
    if k in ['guard','effects','eligibility','predecessor','predecessorPolicy','durationMinutes','day','time','conditional']:out[path+'.'+k]=v
    walk(v,path+'.'+k)
  elif isinstance(x,list):
   for i,v in enumerate(x):walk(v,path+'['+(v.get('id',str(i)) if isinstance(v,dict) else str(i))+']')
 walk(d);return out
for fn in ['NEG','MAH','HAM','MAR']:
 p=new/(fn+'.json');a=json.loads((old/p.name).read_text(encoding='utf-8'));b=json.loads(p.read_text(encoding='utf-8'));oa=structural(a);nb=structural(b)
 assert all(k in nb and nb[k]==v for k,v in oa.items()),[k for k,v in oa.items() if k not in nb or nb[k]!=v]
 assert len(a['sessions'])==len(b['sessions'])
 for sa,s in zip(a['sessions'],b['sessions']):
  oldIds={t['id'] for t in sa['turns']};ids=[t['id'] for t in s['turns']];assert oldIds.issubset(ids);assert len(ids)==len(set(ids));assert s['durationMinutes']==45
  added=[x for x in ids if x not in oldIds]
  rows.append({'caseId':fn,'sessionId':s['id'],'turns':len(ids),'addedAgendaIds':added,'oldIdsGuardsEffectsDoseSchedulePreserved':True,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'newPhysicalChangeBeforeOldHomework':s['id']!='P4-W6-NEG-05' or ids.index(s['id']+'-D04')<ids.index(s['id']+'-E02')})
report={'passed':True,'sessions':len(rows),'addedAgendaExchanges':sum(len(r['addedAgendaIds']) for r in rows),'rows':rows,'limits':'Structural and authoring review; no independent clinical validation or browser execution.'}
Path('reports/round-237/c-verification.json').write_bytes((json.dumps(report,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
# Synchronize inventory counts/facts after the separate finishing passes.
audit=json.loads(Path('reports/round-237/c-audit.json').read_text(encoding='utf-8'))
for r in audit:
 v=next(x for x in rows if x['sessionId']==r['sessionId']);r['newExchangeIds']=v['addedAgendaIds'];r['reviewedBaseTurns']=v['turns']
 if r['sessionId']=='P4-HAM-04':r['findings'].append('Feedback about burden heard before prior exercise review')
 if r['sessionId']=='P4-HAM-ACTIVE-D53':r['findings'].append('Rehearsal invitation no longer implies a round already happened')
Path('reports/round-237/c-audit.json').write_bytes((json.dumps(audit,ensure_ascii=False,indent=2)+'\n').encode('utf-8'))
print('PASS',len(rows),'sessions; unchanged old IDs/guards/effects/dose/schedule;',report['addedAgendaExchanges'],'added agenda exchanges')
