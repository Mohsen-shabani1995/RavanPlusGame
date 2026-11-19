import json,re,sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf8')
B=Path('docs/content-revision/round-239')
for p in sorted((B/'dialogue/root').glob('CASE*.json')):
 d=json.loads(p.read_text(encoding='utf8'));packet=json.loads((B/'consultation-inputs'/p.name).read_text(encoding='utf8'))
 print('\n'+p.name)
 for i,x in enumerate(d['patches']):
  ptr=x['json_pointer'];parts=ptr.strip('/').split('/');o=packet;parents=[]
  try:
   for k in parts:parents.append(o);o=o[int(k)] if isinstance(o,list) else o[k]
  except Exception as e:print(i,'POINTER_ERROR',str(e));continue
  if not ptr.endswith('/text') and not ptr.endswith('/cue') and not ptr.endswith('/clientLine'):continue
  ch=parents[-1];turn=next((v for v in reversed(parents) if isinstance(v,dict) and ('choices' in v or 'cue' in v)),{})
  cue=turn.get('cue',turn.get('clientLine',turn.get('therapistLine','')))
  print(i,'CUE',cue,'\nAFTER',x['after'],'\nREPLY',ch.get('reply',ch.get('response','')))
