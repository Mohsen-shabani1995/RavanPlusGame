"""Bounded authoring-only pairing of the longitudinal team's current dialogue edits."""
import copy, hashlib, json
from pathlib import Path

R = Path(__file__).resolve().parents[2]
B = R / 'docs/content-revision/round-239'
O = B / 'longitudinal/rewrites'
sources = {}

def read(rel):
    if rel not in sources:
        sources[rel] = json.loads((R / rel).read_text(encoding='utf-8'))
    return sources[rel]

def resolve(obj, pointer):
    for key in pointer.strip('/').split('/'):
        obj = obj[int(key)] if isinstance(obj, list) else obj[key]
    return obj

changes = []
for patch in json.loads((O / 'EARLY-EXACT-PATCHES.json').read_text(encoding='utf-8'))['patches']:
    for v in patch['before_variants']:
        changes.append({'source': v['source'], 'pointer': v['pointer'], 'before': v['before'], 'after': patch['after'], 'encounter_id': patch['encounter_id'], 'change_id': patch['change_id']})
p4file = 'docs/content-revision/round-239/current-text/chapter-04.json'
p4 = read(p4file)
for index, patch in enumerate(json.loads((O / 'HAM-MAR-EARLY-REVIEW.json').read_text(encoding='utf-8'))['patches']):
    matches = [(ci, si) for ci, case in enumerate(p4['cases']) for si, s in enumerate(case['data']['sessions']) if s['id'] == patch['encounter_id']]
    assert len(matches) == 1, patch['encounter_id']
    ci, si = matches[0]
    for pointer in patch['pointers']:
        changes.append({'source': p4file, 'pointer': f'/cases/{ci}/data/sessions/{si}'+pointer, 'before': patch['before_exact'], 'after': patch['after'], 'encounter_id': patch['encounter_id'], 'change_id': f'HM-{index+1:03}'})

groups = {}
for ch in changes:
    assert resolve(read(ch['source']), ch['pointer']) == ch['before'], ch
    pointer = ch['pointer'].split('/choices/')[0] if '/choices/' in ch['pointer'] else ch['pointer'].rsplit('/', 1)[0]
    groups.setdefault((ch['source'], pointer), []).append(ch)

paired, previews, nodechecks = [], [], []
for (source, pointer), group in groups.items():
    old = resolve(read(source), pointer)
    new = copy.deepcopy(old)
    for ch in group:
        local = ch['pointer'][len(pointer):]
        parent, key = local.rsplit('/', 1)
        dest = resolve(new, parent) if parent else new
        dest[int(key) if isinstance(dest, list) else key] = ch['after']
    count = 0
    for ci, choice in enumerate(new.get('choices', [])):
        for field in ['feedback', 'supervisorAlternative', 'supervisorReason', 'clinicalReason', 'reason']:
            before = choice.get(field)
            if not isinstance(before, str):
                continue
            after = before
            for ch in group:
                after = after.replace(ch['before'], ch['after'])
            if after != before:
                paired.append({'source': source, 'json_pointer': pointer+f'/choices/{ci}/{field}', 'encounter_id': group[0]['encounter_id'], 'node_id': new.get('id'), 'before': before, 'after': after, 'cause_change_ids': sorted(set(ch['change_id'] for ch in group)), 'apply_after': 'matching R239 longitudinal dialogue proposals; exact text guard required', 'reason': 'Update only the same-node quoted wording. Preserve quality, score, method, dose, safety and actual-history version.'})
                choice[field] = after
                count += 1
        previews.append({'source': source, 'json_pointer': pointer+f'/choices/{ci}', 'encounter_id': group[0]['encounter_id'], 'node_id': new.get('id'), 'choice_id': choice.get('id'), 'cue': new.get('clientLine', new.get('cue', new.get('patientText'))), 'selected_option': choice.get('text'), 'actual_reply_if_selected': choice.get('response', choice.get('reply')), 'quality_unchanged': choice.get('quality', choice.get('preferred')), 'feedback': choice.get('feedback', choice.get('reason', choice.get('supervisorReason'))), 'clinical_rationale': choice.get('clinicalReason'), 'better_options_for_review_only': [c.get('text') for c in new.get('choices', []) if c.get('preferred') is True or c.get('quality') == 'appropriate'], 'display_guard': 'Only if this exact revision, node, option and reply occurred; alternatives are suggestions, never actual statements. Keep historical saves unchanged.', 'ownership': 'Use the encounter case ID and originating chapter; do not merge P1-MAH/Mahtab with Mahin or P1-KIA/Kian with Kiarash.'})
    nodechecks.append({'source': source, 'node_pointer': pointer, 'node_id': new.get('id'), 'changed_fields': len(group), 'paired_quote_fields': count, 'status': 'quoted references paired' if count else 'no stale exact quote in inspected feedback fields; unchanged rationale retained', 'limits': 'Exact quoted wording pairing; not an exhaustive semantic or clinical revalidation.'})

out = {'status': 'authoring_proposals_not_applied_to_runtime', 'scope': '33 targeted current dialogue field edits across our five cases; exported variants are alternatives, not separate sessions.', 'input_field_proposals': 33, 'export_variant_field_locations': len(changes), 'node_variant_locations': len(groups), 'paired_feedback_fields': len(paired), 'choice_previews': len(previews), 'patches': paired, 'node_checks': nodechecks, 'source_hashes': {p: hashlib.sha256((R/p).read_bytes()).hexdigest() for p in sources}, 'protected': ['runtime unchanged', 'root paired feedback unchanged', 'methods/dose/safety unchanged', 'past player choices and replies unchanged']}
(O/'CURRENT-SUPERVISION-PAIRED.json').write_text(json.dumps(out, ensure_ascii=False, indent=2)+'\n', encoding='utf-8', newline='\n')
(O/'CURRENT-SUPERVISION-PREVIEW.json').write_text(json.dumps({'status': 'conditional previews_not_actual_play', 'items': previews}, ensure_ascii=False, indent=2)+'\n', encoding='utf-8', newline='\n')
print(json.dumps({k: out[k] for k in ['input_field_proposals','export_variant_field_locations','node_variant_locations','paired_feedback_fields','choice_previews']}))
