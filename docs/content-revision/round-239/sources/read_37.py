import json,sys
from pathlib import Path
case=sys.argv[1];start=int(sys.argv[2]);end=int(sys.argv[3]); mode=sys.argv[4]if len(sys.argv)>4 else 'main'
d=json.loads(Path('docs/content-revision/round-239/consultation-inputs/'+case+'.json').read_text(encoding='utf-8'))
for e in d['planned_encounters'][start:end]:
 id=e['encounter_id'];print('\n###',id)
 early=next((x['base']for x in d['current_early_dialogue']if x['id']==id),None)
 p4=next((x for x in d['current_chapter4_dialogue']['data']['sessions']if x['id']==id),None)
 if early:
  print('OPEN',early.get('opening')); print('CONT',json.dumps(early.get('continuity'),ensure_ascii=False))
  for t in early['turns']:
   print(t['id'],'CUE',t.get('cue'))
   for c in t['choices']:print(c['id'],c.get('text'),'=>',c.get('response'),'OK',c.get('preferred'))
 elif p4:
  if mode=='meta':print(json.dumps({k:v for k,v in p4.items()if k not in ['dialogue']},ensure_ascii=False))
  else:
   dialogs=p4.get('turns',[]);print('KEYS',list(p4)) if not dialogs else None
   for t in dialogs:
    print(t.get('id'),t.get('therapistText'),t.get('patientText'),t.get('prompt'),t.get('cue'))
    for c in t.get('options',t.get('choices',[])):print(c.get('id'),c.get('text',c.get('therapistText')),'=>',c.get('reply',c.get('response',c.get('patientReply',c.get('patientText')))),'QUALITY',c.get('quality'))
 else:
  for sec in e.get('canonical_source_sections',[]):print(sec.get('context',''))
