"""Keep proposed dialogue and quoted supervisor feedback together, without runtime edits."""
import copy,json
from pathlib import Path
R=Path(__file__).resolve().parents[2];B=R/'docs/content-revision/round-239';O=B/'dialogue/root'
result=[];checks=[]
for f in sorted(O.glob('CASE-*.json')):
 d=json.loads(f.read_text(encoding='utf-8'));cid=d['case_id']
 source=json.loads((B/'consultation-inputs'/f'{cid}.json').read_text(encoding='utf-8'))
 candidate=copy.deepcopy(source);changes=d['patches']
 def resolve(obj,ptr):
  for k in ptr.strip('/').split('/'):obj=obj[int(k)] if isinstance(obj,list) else obj[k]
  return obj
 for ch in changes:
  ptr=ch['json_pointer'];parent,last=ptr.rsplit('/',1);obj=resolve(candidate,parent)
  assert obj[last]==ch['before'],(f.name,ptr)
  obj[last]=ch['after']
 # Replacement only inside the same affected node's feedback. Never borrow another
 # choice's actual response as evidence that the player heard it.
 node_groups={}
 for ch in changes:
  ptr=ch['json_pointer'];nodeptr=ptr.split('/choices/')[0] if '/choices/' in ptr else ptr.rsplit('/',1)[0]
  node_groups.setdefault(nodeptr,[]).append(ch)
 for np,group in node_groups.items():
  oldnode=resolve(source,np);newnode=resolve(candidate,np)
  if not isinstance(newnode,dict) or not isinstance(newnode.get('choices'),list):continue
  alternatives=[c for c in newnode['choices'] if c.get('preferred') is True or c.get('quality')=='appropriate']
  for ci,c in enumerate(newnode['choices']):
   oldc=oldnode['choices'][ci]
   for field in ['feedback','supervisorAlternative','supervisorReason','clinicalReason']:
    if field not in c:continue
    before=c[field];after=before
    for ch in group:
     if ch['json_pointer'].split('/')[-1] in ['text','response','reply','clientLine','cue']:
      after=after.replace(ch['before'],ch['after'])
    if after!=before:
     result.append({'case_id':cid,'node_id':newnode.get('id'),'json_pointer':np+f'/choices/{ci}/{field}',
       'before':before,'after':after,'reason':'Synchronize exact quoted wording within this node; no assessment, score, method, safety or history change.',
       'apply_after':'root case patches, on authoring candidate only','status':'paired_editorial_proposal'})
     c[field]=after
   checks.append({'case_id':cid,'node_id':newnode.get('id'),'choice_index':ci,
      'source_pointer':np+f'/choices/{ci}',
      'question':newnode.get('clientLine',newnode.get('cue')),
      'selected_option_preview':c.get('text'),'patient_reply_preview':c.get('response',c.get('reply')),
      'quality_unchanged':c.get('quality',c.get('preferred')),
      'source_rationale':c.get('clinicalReason',newnode.get('objective',c.get('feedback'))),
      'better_options_for_review_only':[a.get('text') for a in alternatives],
      'delivery':'Only show this record if this exact option and reply occurred. Review during scheduled supervision; preserve separately required safety action.',
      'clinical_note_rule':'Use actual disclosed findings and uncertainty; never copy an unchosen reply or a proposed action as a fact.',
      'limit':'Paired wording verification, not proof that the source rationale is independently clinically validated.'})
(O/'PAIRED-SUPERVISION-PATCHES.json').write_text(json.dumps({'status':'draft_not_runtime','patches':result},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(O/'SUPERVISION-REVIEW-PREVIEW.json').write_text(json.dumps({'status':'choice_previews_not_actual_player_records','items':checks},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'paired_feedback_edits':len(result),'choice_previews':len(checks)}))
