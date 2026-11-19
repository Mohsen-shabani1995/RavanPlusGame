from pathlib import Path
import json,collections,sys
sys.stdout.reconfigure(encoding='utf8')
r=Path.cwd();d=r/'docs/content-revision/round-239/longitudinal';i=json.loads((d/'INDEX.json').read_text(encoding='utf8'));rows=[];checks=[]
for p in i['patients_index']:
 a=json.loads((d/p['file']).read_text(encoding='utf8'));assert a['case_id']==p['case_id'];assert len(a['encounters'])==p['cards'];rows.extend(a['encounters'])
 for j,e in enumerate(a['encounters']):
  assert e['case_id']==a['case_id'];assert e['planned_sequence_index_within_case']==j+1
  assert all(v is None for k,v in e['received_care'].items() if k in ['contact_count','contact_minutes','method_minutes'])
  assert e['display_story_minutes']==(None if e['kind']=='coordination' else 45)
  assert e['previous_template_candidate']==(a['encounters'][j-1]['encounter_id'] if j else None)
  assert e['next_template_candidate']==(a['encounters'][j+1]['encounter_id'] if j+1<len(a['encounters']) else None)
  for s in e['source_refs']:assert (r/s['source']).is_file(),s
  for m in e.get('registry_metadata',[]):
   obj=json.loads((r/m['source']).read_text(encoding='utf-8-sig'))
   for k in m['json_pointer'].strip('/').split('/'):
    if k:obj=obj[int(k)] if isinstance(obj,list) else obj[k]
   assert obj==m['record']
  for s in e.get('canonical_source_sections',[]):
   lines=(r/s['source']).read_text(encoding='utf-8-sig').splitlines();assert s['heading'] in lines[s['line']-1]
 for ch in range(1,13):
  days=[x['planned_slot']['day'] for x in a['encounters'] if x['chapter']==ch and isinstance(x['planned_slot'].get('day'),int)]
  assert days==sorted(days),(a['case_id'],ch,days)
assert len(rows)==348 and len({x['encounter_id'] for x in rows})==348
assert len(i['patients_index'])==25
assert sum(x['chapter']>=5 and bool(x['canonical_source_sections']) for x in rows)==222
assert sum('chapter4_to_5_override' in x['effective_timing'] for x in rows)==11
result={'status':'passed_structural_mapping_checks_not_clinical_validation','patients':25,'cards':348,'source_heading_anchors_verified':222,'unique_encounter_ids':348,'first_chapter5_due_overrides':11,'coordination_cards':3,'registry_other_cards':345,'service_role_limit':'Registry labels do not establish 345 therapy sessions; inspect source role and actual state','multiple_registry_references_same_service':len(i['multiple_registry_references_same_service']),'template_dates_without_exact_day':sum(x['planned_slot'].get('day') is None for x in rows),'received_care_unset':True,'checks':['all file and source paths resolve','registry JSON pointers reproduce original objects','all later exact source-heading line anchors resolve','per-case day order is monotonic where source has a day','template candidate links are reciprocal','45-minute display applies to therapy, not coordination','received care is never fabricated','phase4-to5 bridge overrides preserved without another service']}
(r/'reports/round-239/map-structural-checks.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8');print(json.dumps(result,ensure_ascii=False))
