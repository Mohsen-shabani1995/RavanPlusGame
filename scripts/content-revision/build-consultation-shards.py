"""Loss-aware compact views for editorial consultation; full inputs remain canonical."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE=ROOT/'docs/content-revision/round-239'
OUT=BASE/'consultation-inputs/shards'
OUT.mkdir(exist_ok=True)
OMIT={'feedback','reason','reasonWithoutPriorPlan','visual','recordSuggestion','supervisor','tools','assessment','authoringContext'}
def thin(x):
    if isinstance(x,dict):return {k:thin(v) for k,v in x.items() if k not in OMIT}
    if isinstance(x,list):return [thin(v) for v in x]
    return x
index=[]
for path in (BASE/'consultation-inputs').glob('*.json'):
    if path.name=='INDEX.json':continue
    p=json.loads(path.read_text(encoding='utf-8'))
    header={k:p[k] for k in ['case_id','display_name','clinical_scope_existing','source_specific_continuity_rule','ending_rule_existing','dose_review_limit_existing','canonical_case_bible','read_contract']}
    header['limits']='Supervision feedback is omitted from this compact consultation and remains a separate full-source audit. All current response fields and alternative effects/guards remain. This is not an exhaustive rendered branch simulation.'
    units=[]
    for i,e in enumerate(p['current_early_dialogue']):
        base=thin(e['base'])
        changes=[{**v,'changes':[thin(c) for c in v['changes'] if not any('/'+k in c['path'] for k in OMIT)]} for v in e['variants_from_base']]
        units.append({'pointer':f'/current_early_dialogue/{i}','chapter':e['chapter'],'id':e['id'],'base':base,'variants_from_base':changes})
    if 'initial_niloufar' in p:units.insert(0,{'pointer':'/initial_niloufar','id':'P1-NIL-01','chapter':1,'data':thin(p['initial_niloufar'])})
    if 'current_chapter4_dialogue' in p:
        for i,e in enumerate(p['current_chapter4_dialogue']['data']['sessions']):
            units.append({'pointer':f'/current_chapter4_dialogue/data/sessions/{i}','id':e['id'],'chapter':4,'data':thin(e)})
    for i,e in enumerate(p['planned_encounters']):
        if e['chapter']>=5:units.append({'pointer':f'/planned_encounters/{i}','id':e['encounter_id'],'chapter':e['chapter'],'data':e})
    groups=[];group=[];size=0
    for unit in units:
        length=len(json.dumps(unit,ensure_ascii=False))
        if group and size+length>65000:groups.append(group);group=[];size=0
        group.append(unit);size+=length
    if group:groups.append(group)
    for number,group in enumerate(groups,1):
        shard={**header,'full_input':path.name,'units':group}
        file=f'{path.stem}-{number:02}.json'
        text=json.dumps(shard,ensure_ascii=False,separators=(',',':'))+'\n'
        (OUT/file).write_text(text,encoding='utf-8')
        index.append({'file':file,'case_id':p['case_id'],'ids':[u['id'] for u in group],'characters':len(text)})
(OUT/'INDEX.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'shards':len(index),'max_characters':max(i['characters'] for i in index),'total_characters':sum(i['characters'] for i in index),'by_case':{p:sum(i['case_id']==p for i in index) for p in sorted(set(i['case_id'] for i in index))}},ensure_ascii=False))
