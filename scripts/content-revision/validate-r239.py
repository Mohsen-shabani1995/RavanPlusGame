"""Structural/source-anchor checks. Not clinical validation or gameplay testing."""
import copy,hashlib,json
from collections import Counter
from pathlib import Path
R=Path(__file__).resolve().parents[2];B=R/'docs/content-revision/round-239'
errors=[];checks=Counter();cache={}
def read(f):
 f=Path(f)
 if f not in cache:cache[f]=json.loads(f.read_text(encoding='utf-8'))
 return cache[f]
def at(obj,ptr):
 for key in ptr.strip('/').split('/'):
  key=key.replace('~1','/').replace('~0','~')
  obj=obj[int(key)] if isinstance(obj,list) else obj[key]
 return obj
def anchor(obj,ptr,before,label):
 try:
  value=at(obj,ptr)
  if value!=before:errors.append({'type':'anchor_mismatch','label':label,'pointer':ptr})
  else:checks['exact_pointer_anchors']+=1
 except Exception as exc:errors.append({'type':'pointer_error','label':label,'pointer':ptr,'error':str(exc)})
for f in list(B.rglob('*.json'))+list((R/'reports/round-239/deepseek').glob('*.json')):
 try:read(f);checks['json_files']+=1
 except Exception as exc:errors.append({'type':'json','path':f.relative_to(R).as_posix(),'error':str(exc)})
idx=read(B/'longitudinal/INDEX.json');ids=[];bychapter=Counter()
for item in idx['patients_index']:
 case=read(B/'longitudinal'/f"{item['case_id']}.json")
 for e in case['encounters']:ids.append(e['encounter_id']);bychapter[str(e['chapter'])]+=1
checks['cases']=len(idx['patients_index']);checks['unique_templates']=len(set(ids))
if len(ids)!=len(set(ids)):errors.append({'type':'duplicate_encounter_id'})
if len(set(ids))!=348 or checks['cases']!=25:errors.append({'type':'unexpected_inventory'})
for row in idx['source_manifest']:
 f=R/row['path']
 if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest()!=row['sha256']:
  errors.append({'type':'source_changed','path':row['path']})
 else:checks['unchanged_source_hashes']+=1
root_candidates={}
for f in sorted((B/'dialogue/root').glob('CASE-*.json')):
 d=read(f);source=read(B/'consultation-inputs'/f"{d['case_id']}.json")
 candidate=copy.deepcopy(source)
 for p in d['patches']:
  anchor(source,p['json_pointer'],p['before'],f.name)
  parent,last=p['json_pointer'].rsplit('/',1);at(candidate,parent)[last]=p['after']
 root_candidates[d['case_id']]=candidate
for p in read(B/'dialogue/root/PAIRED-SUPERVISION-PATCHES.json')['patches']:
 anchor(root_candidates[p['case_id']],p['json_pointer'],p['before'],'paired_root_supervision')
paired_map=B/'longitudinal/rewrites/CURRENT-SUPERVISION-PAIRED.json'
if paired_map.exists():
 for p in read(paired_map)['patches']:anchor(read(R/p['source']),p['json_pointer'],p['before'],'paired_map_supervision')
shared=read(B/'longitudinal/rewrites/CURRENT-SUPERVISION-SHARED-PATCHES.json')
for p in shared['patches']:
 count=(R/p['source']).read_text(encoding='utf-8').count(p['before_exact'])
 if count!=1:errors.append({'type':'shared_supervision_anchor','id':p['id'],'count':count})
 else:checks['exact_text_anchors']+=1
sup=read(B/'sources/rewrites/SUPERVISION-5-12-BOUNDED-REVIEW.json')
for p in sup['source_patches']:
 count=(R/p['source_file']).read_text(encoding='utf-8').count(p['before'])
 if count!=1:errors.append({'type':'late_supervision_anchor','id':p['change_id'],'count':count})
 else:checks['exact_text_anchors']+=1
for p in sup['rationale_patches']:anchor(read(R/p['source_file']),p['json_pointer'],p['before'],p['change_id'])
for name in ['NIMA-SAMAN-SHIVA-TARGETED-PATCHES.json','PARISA-NEGAR-TARGETED-PATCHES.json']:
 d=read(B/'sources/rewrites'/name)
 for p in d['combined_pointer_patches']:
  anchor(read(B/'consultation-inputs'/f"{p['case_id']}.json"),p['json_pointer'],p['before'],name)
for p in read(B/'longitudinal/rewrites/EARLY-EXACT-PATCHES.json')['patches']:
 for v in p['before_variants']:anchor(read(R/v['source']),v['pointer'],v['before'],p['change_id'])
d=read(B/'longitudinal/rewrites/HAM-MAR-EARLY-REVIEW.json')
for p in d['patches']:
 found=[]
 for cid in ['P4-NEW-01','P4-NEW-02']:
  packet=read(B/'consultation-inputs'/f'{cid}.json')
  found.extend(s for s in packet['current_chapter4_dialogue']['data']['sessions'] if s['id']==p['encounter_id'])
 if len(found)!=1:errors.append({'type':'ham_mar_session','id':p['encounter_id']});continue
 for ptr in p['pointers']:anchor(found[0],ptr,p['before_exact'],p['target_id'])
usage=Counter();statuses=Counter();model_reports=[]
for f in sorted((R/'reports/round-239/deepseek').glob('*.json')):
 d=read(f)
 if 'usage' not in d or 'inputSha256' not in d:continue
 statuses[d.get('status','unknown')]+=1
 for k in ['prompt_tokens','completion_tokens','total_tokens']:usage[k]+=d.get('usage',{}).get(k,0)
 model_reports.append({'file':f.name,'status':d.get('status'),'inputSha256':d['inputSha256'],'usage':d.get('usage')})
token_report={'scope':'Only fresh DeepSeek consultations with stored provider usage in round239; not Codex/chat tokens and not provider billing.',
 'no_new_requests_after_user_token_management_instruction':True,'requests':len(model_reports),
 'statuses':dict(statuses),'reported_usage':dict(usage),'actual_currency_charge':'unknown_not_inferred','reports':model_reports}
(R/'reports/round-239/TOKEN-USAGE.json').write_text(json.dumps(token_report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
result={'status':'pass' if not errors else 'fail','checks':dict(checks),'templates_by_chapter':dict(bychapter),
 'errors':errors,'clinical_validation':False,'runtime_end_to_end_test':False,
 'limits':['Checks exact anchors, inventory, JSON and preservation of mapped sources.','Does not prove all branches rendered correctly, treatment adequacy, legal approval or actual received care.']}
(R/'reports/round-239/FINAL-STRUCTURAL-VALIDATION.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'status':result['status'],'checks':dict(checks),'error_count':len(errors),'errors':errors[:8]},ensure_ascii=False))
raise SystemExit(bool(errors))
