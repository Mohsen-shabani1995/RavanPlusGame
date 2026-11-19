"""Content-only assembly; never imported by the game. Source capture is not approval."""
import json, re, hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
IDS = ['P5-NEW-01','P5-NEW-02','P6-NEW-01','P6-NEW-02','P7-NEW-01','P8-NEW-01','P10-NEW-01','P11-NEW-01']

def read(path): return json.loads(Path(path).read_text(encoding='utf-8'))
def write(name, data): (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

def extract(section):
    text=section['context']; nodes=[]
    # Earlier chapter-five files use a separate three-column table under each
    # node heading; the row begins A:/B:/C:, not a node ID.
    for nid,body in re.findall(r'###\s+([A-Z]+\d+-N\d+)[^\n]*\n(.*?)(?=\n###|\Z)',text,re.S):
        rows=[]
        for row in body.splitlines():
            cells=[x.strip() for x in row.strip().strip('|').split('|')]
            if len(cells)!=3 or not re.match(r'^[ABC]:',cells[0]):continue
            key=cells[0][0];t=re.findall('«([^»]*)»',cells[0]);p=re.findall('«([^»]*)»',cells[1])
            rows.append({'choice_id':key,'before_cell':row,'canonical_therapist_candidate':t[0] if t else None,'canonical_reply_candidate':p[0] if len(p)==1 else None,'quoted_spans':t+p,'branch_parse_status':'single_pair' if len(t)==len(p)==1 else 'explicit_branch_review_required','decision_semantics':cells[2],'authoring_status':'captured_not_reviewed'})
        if rows:nodes.append({'node_id':nid,'source_cue_context':body.split('|')[0].strip(),'choices':rows})
    if nodes:return nodes
    for row in text.splitlines():
        cells=[x.strip() for x in row.strip().strip('|').split('|')]
        if not re.match(r'^[A-Z]+\d+-N\d+$',cells[0]): continue
        if len(cells)!=4: raise ValueError(row)
        choices=[]
        for key,cell in zip('ABC',cells[1:]):
            quotes=re.findall('«([^»]*)»',cell)
            choices.append({'choice_id':key,'before_cell':cell,'canonical_therapist_candidate':quotes[0] if quotes else None,'canonical_reply_candidate':quotes[1] if len(quotes)==2 else None,'quoted_spans':quotes,'branch_parse_status':'multiple_spans_require_explicit_branch_read' if len(quotes)>2 else 'single_pair' if len(quotes)==2 else 'reply_in_companion_or_missing','decision_semantics':'PRESERVE_FULL_CELL_NOT_INFERRED_FROM_POSITION','authoring_status':'captured_not_reviewed'})
        nodes.append({'node_id':cells[0],'original_row':row,'choices':choices})
    if nodes:return nodes
    for nid in dict.fromkeys(re.findall(r'\*\*([A-Z]+\d+-N\d+)-[ABC]\*\*',text)):
        choices=[]
        for key in 'ABC':
            m=re.search(r'\*\*'+nid+'-'+key+r'\*\*(.*?)(?=\*\*|\n###|\nحد پایان|\Z)',text,re.S)
            if not m:raise ValueError(nid+key)
            cell=m.group(0).strip();t=re.search(r'درمانگر:\s*(.*)',cell);p=re.search(r'مراجع:\s*(.*)',cell)
            choices.append({'choice_id':key,'before_cell':cell,'canonical_therapist_candidate':t.group(1) if t else None,'canonical_reply_candidate':p.group(1) if p else None,'branch_parse_status':'single_pair_with_guard','decision_semantics':'PRESERVE_FULL_CELL_NOT_INFERRED_FROM_POSITION','authoring_status':'captured_not_reviewed'})
        nodes.append({'node_id':nid,'choices':choices})
    return nodes

def assemble():
    index=[]
    for cid in IDS:
        m=read(ROOT/'docs/content-revision/round-239/longitudinal'/f'{cid}.json')
        encounters=[]
        for e in m['encounters']:
            sections=e['canonical_source_sections'];section=next((s for s in sections if 'R226' in s['source']),sections[0])
            nodes=extract(section)
            encounters.append({'encounter_id':e['encounter_id'],'chapter':e['chapter'],'registry_metadata':e['registry_metadata'],'source':section,'alternative_sources': [s for s in sections if s!=section],'nodes':nodes,'entry_contract':{'actual_history_required':True,'template_predecessor_is_not_attendance':True,'unanswered_or_unperformed_not_inferred':True,'source_guards_preserved':True,'safety_and_method_unchanged':True},'authoring_status':'captured_not_reviewed'})
        data={'schema':'R239-candidate-dialogue-2','case_id':cid,'display_name':m['display_name'],'status':'DRAFT_NOT_APPLIED_NOT_CLINICALLY_VALIDATED','method_and_dose':'UNCHANGED; 45 minute display is not evidence of full protocol receipt','source_map':f'../longitudinal/{cid}.json','encounters':encounters,'review_limit':'This captures all source nodes, including deliberate poor options. Only explicit patches and review decisions elsewhere are authored/reviewed. No automatic import.'}
        write(cid+'-SOURCE-BASIS.json',data)
        index.append({'case_id':cid,'encounters':len(encounters),'nodes':sum(len(e['nodes']) for e in encounters),'source_capture_only':True})
    write('LATE-CASES-SOURCE-INDEX.json',index)

if __name__=='__main__': assemble()
