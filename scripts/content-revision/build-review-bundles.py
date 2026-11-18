"""Prepare fictional authoring inputs; no book text, credentials or player saves."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / 'docs/content-revision/round-239'
OUT = BASE / 'consultation-inputs'
OUT.mkdir(exist_ok=True)

def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def write(p, data):
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')

def differences(a, b, path=''):
    if type(a) is not type(b): return [{'path':path,'value':b}]
    if isinstance(a, dict):
        changes=[]
        for key in b:
            if key not in a: changes.append({'path':path+'/'+key,'value':b[key]})
            else: changes += differences(a[key], b[key], path+'/'+key)
        for key in a.keys()-b.keys(): changes.append({'path':path+'/'+key,'remove':True})
        return changes
    if isinstance(a, list):
        if len(a)!=len(b):return [{'path':path,'value':b}]
        return [x for i,(u,v) in enumerate(zip(a,b)) for x in differences(u,v,path+'/'+str(i))]
    return [] if a==b else [{'path':path,'value':b}]

current = {ch:read(BASE/f'current-text/chapter-{ch:02}.json') for ch in range(1,5)}
index=[]
for file in sorted((BASE/'longitudinal').glob('*.json')):
    if file.name=='INDEX.json':continue
    case=read(file)
    name=case['display_name']
    packet={k:case[k] for k in ['case_id','display_name','clinical_scope_existing',
            'source_specific_continuity_rule','ending_rule_existing','dose_review_limit_existing',
            'chapter4_to_5_due_bridge','method_and_source_sections']}
    packet['scope']='fictional authoring; source maps are not proof of performed care; no runtime change'
    packet['canonical_case_bible']=(ROOT/case['canonical_case_bible']).read_text(encoding='utf-8-sig') if case.get('canonical_case_bible') and (ROOT/case['canonical_case_bible']).is_file() else None
    packet['planned_encounters']=[{k:e[k] for k in ['encounter_id','chapter','canonical_focus','source_predecessor',
       'canonical_entry_guard','method_component','canonical_source_sections','planned_slot','legacy_budget',
       'imported_proposal'] if k in e} for e in case['encounters']]
    packet['current_early_dialogue']=[]
    for ch in range(1,4):
        grouped={}
        for encounter in current[ch]['encounters']:
            if encounter.get('client')!=name:continue
            key=encounter.get('id',encounter.get('key'))
            grouped.setdefault(key,[]).append(encounter)
        for key, variants in grouped.items():
            item={'chapter':ch,'id':key,'source_export':f'current-text/chapter-{ch:02}.json','base':variants[0]}
            item['variants_from_base']=[{'context':v.get('authoringContext'),'path':v.get('path'),
                 'changes':differences(variants[0],v)} for v in variants[1:]]
            packet['current_early_dialogue'].append(item)
    if name=='نیلوفر':
        packet['initial_niloufar']=current[1]['initial']
    p4=next((c for c in current[4]['cases'] if c['data']['displayName']==name),None)
    if p4:packet['current_chapter4_dialogue']=p4
    packet['read_contract']={
        'current_dialogue_beats_imported_proposal':True,
        'preserve_method_dose_safety_diagnoses_calendar':True,
        'all_choice_branches_not_only_preferred':True,
        'history_or_task_consent_must_not_be_inferred_from_planned_slot':True,
        'full_dynamic_branch_execution_not_claimed_by_static_export':True}
    target=OUT/file.name
    write(target,packet)
    index.append({'case_id':case['case_id'],'name':name,'file':target.name,
        'characters':len(target.read_text(encoding='utf-8')),'planned_encounters':len(case['encounters'])})
write(OUT/'INDEX.json',index)
print(json.dumps(index,ensure_ascii=False))
