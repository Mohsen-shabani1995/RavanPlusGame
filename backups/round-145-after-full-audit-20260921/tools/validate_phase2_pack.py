"""Read-only consistency checks for the Stage 2 documentation, NOT clinical/game tests."""
from __future__ import annotations

import collections
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / 'docs/game-design/phase-2-adult-individual/complete-pack'
errors: list[str] = []

def check(condition: bool, message: str) -> None:
    if not condition:
        errors.append(message)

registry = json.loads((PACK / 'ENCOUNTER-REGISTRY.json').read_text(encoding='utf-8'))
rows = registry['encounters']
check(registry['status'] == 'product_content_locked_round_096', 'Stage 2 content lock status mismatch')
check(registry['scientific_content_owner_approval'] == 'approved_round_096', 'Scientific content owner approval missing')
check(registry['independent_clinical_release_validation'] == 'pending', 'Independent release validation must remain explicit')
check(len(rows) == 20, 'Expected twenty canonical encounters')
check(len({r['encounter_id'] for r in rows}) == 20, 'Duplicate encounter ID')
check(dict(collections.Counter(r['week'] for r in rows)) == {1: 4, 2: 5, 3: 6, 4: 5}, 'Weekly distribution mismatch')
case_counts = dict(collections.Counter(r['case_id'] for r in rows))
check(case_counts == {'CASE-P1-01-NILOUFAR': 3, 'CASE-P1-02-ARASH': 3, 'CASE-P2-01-ROZHAN': 3, 'CASE-P2-02-FARHAD': 3, 'CASE-P2-03-SHIVA': 2, 'CASE-P2-04-KAMRAN': 2, 'CASE-P2-05-MAHIN': 4}, 'Case count mismatch')
check(len({(r['week'], r['case_id']) for r in rows}) == 20, 'Two canonical contacts for a case in one story week')
check(max(collections.Counter(r['story_day'] for r in rows).values()) <= 2, 'Daily capacity exceeded')

seen: dict[str, dict] = {}
nodes: list[str] = []
slots: dict[int, list[int]] = collections.defaultdict(list)
for row in rows:
    rid = row['encounter_id']
    check((row['story_day'] - 1) // 7 + 1 == row['week'], f'{rid}: story week/day mismatch')
    hours, minutes = map(int, row['start_time'].split(':'))
    slots[row['story_day']].append(hours * 60 + minutes)
    previous = seen.get(row['case_id'])
    check(row['predecessor'] == (previous['encounter_id'] if previous else None), f'{rid}: predecessor mismatch')
    if previous:
        check(row['case_contact_number'] == previous['case_contact_number'] + 1, f'{rid}: contact numbering gap')
        check(row['story_day'] > previous['story_day'], f'{rid}: predecessor in future')
    else:
        check(row['case_contact_number'] == {'CASE-P1-01-NILOUFAR': 5, 'CASE-P1-02-ARASH': 3}.get(row['case_id'], 1), f'{rid}: inherited contact number mismatch')
        check(row['inherited_phase1_state_required'] == row['case_id'].startswith('CASE-P1-'), f'{rid}: missing inheritance contract')
    seen[row['case_id']] = row
    content = (PACK / row['case_file']).read_text(encoding='utf-8')
    check(f'## {rid} ' in content, f'{rid}: missing section')
    check(len(row['node_ids']) == 4, f'{rid}: expected four dedicated nodes')
    for node in row['node_ids']:
        table_rows = re.findall(r'^\| ' + re.escape(node) + r' \|.*$', content, re.M)
        check(len(table_rows) == 1, f'{node}: missing/duplicate dialogue row')
        if table_rows:
            check(len(table_rows[0].split('|')) == 7, f'{node}: expected node/P/C/N/reply columns')
        nodes.append(node)
    calendar = (PACK / 'CALENDAR-AND-PACING.md').read_text(encoding='utf-8')
    check(f'| {rid} |' in calendar, f'{rid}: missing human calendar entry')
    check(row['scheduled_fictional_minutes'] in (45, 60), f'{rid}: unsupported scheduled fictional duration in this stage')
check(len(nodes) == 80 and len(set(nodes)) == 80, 'Expected eighty unique dedicated nodes')
check(sum(r['scheduled_fictional_minutes'] == 60 for r in rows) == 4, 'Expected four method-specific 60-minute contacts in Stage 2')
check(registry['real_unlock_window_days'] == {'minimum': 15, 'maximum': 18, 'status': 'product_approved_round_095'}, 'Real-day decision mismatch')
check(registry['active_play_time_policy']['mandatory_minimum'] is False, 'Active hours must not be a mandatory minimum')
for day, starts in slots.items():
    ordered = sorted(starts)
    check(all(b - a >= 120 for a, b in zip(ordered, ordered[1:])), f'Day {day}: no room for a 90-minute visit plus preparation/notes')

checked_links = 0
for doc in PACK.rglob('*.md'):
    text = doc.read_text(encoding='utf-8')
    check(not re.search(r'[\u4e00-\u9fff]', text), f'{doc.name}: unexpected CJK glyph')
    for target in re.findall(r'\[[^\]\n]*\]\(([^)\n]+)\)', text):
        target = target.strip('<>').split('#', 1)[0]
        if not target or re.match(r'^[a-z]+://', target):
            continue
        checked_links += 1
        check((doc.parent / unquote(target)).resolve().exists(), f'{doc.relative_to(ROOT)}: missing link {target}')

shiva = (PACK / 'cases/SHIVA.md').read_text(encoding='utf-8')
diary = [tuple(map(int, m)) for m in re.findall(r'^\| ([1-7]) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|$', shiva, re.M)]
check(len(diary) == 7, 'Expected seven diary nights')
check(all(tib - latency - waking - final == tst for _, tib, latency, waking, final, tst in diary), 'Invalid TST row calculation')
check(sum(r[1] for r in diary) == 3180 and sum(r[5] for r in diary) == 2380, 'Sleep diary totals mismatch')
calendar_text = (PACK / 'CALENDAR-AND-PACING.md').read_text(encoding='utf-8')
budget_section = calendar_text.split('## بودجه محتوای پیشنهادی قابل آزمون', 1)[1].split('## پذیرش', 1)[0]
budget = [tuple(map(int, m)) for m in re.findall(r'^\| [^|]+ \| (\d+)–(\d+) \|', budget_section, re.M)]
check(len(budget) == 10 and budget[-1] == (1080, 1320), 'Time budget rows or declared total missing')
budget = budget[:-1]
check(sum(x for x,_ in budget) == 1080 and sum(y for _,y in budget) == 1320, 'Time planning total mismatch')

news_text = (PACK / 'NEWS-AND-TEAM-COPY.md').read_text(encoding='utf-8')
news_count = len(re.findall(r'^\| NEWS\d\d/W[1-4] \|', news_text, re.M))
article_count = len(re.findall(r'^### ART\d\d/W[1-4] ', news_text, re.M))
team_count = len(re.findall(r'^TEAM\d\d/W[1-4] ', news_text, re.M))
lab_count = len(re.findall(r'^## LAB\d\d ', (PACK / 'LEARNING-LABS.md').read_text(encoding='utf-8'), re.M))
check((news_count, article_count, team_count, lab_count) == (20, 8, 8, 8), 'Learning/editorial copy count mismatch')
branches = (PACK / 'OUTCOME-AND-BRANCH-COPY.md').read_text(encoding='utf-8')
for row in rows:
    check(f"| {row['encounter_id']} |" in branches, f"{row['encounter_id']}: outcome copy missing")

report = {'check_type':'documentation_consistency_only', 'encounters':len(rows), 'cases':len(case_counts), 'dedicated_nodes':len(nodes), 'dedicated_choices':len(nodes)*3, 'weekly_counts':dict(collections.Counter(r['week'] for r in rows)), 'local_links_checked':checked_links, 'diary_nights_checked':len(diary), 'news_cards':news_count, 'short_articles':article_count, 'team_messages':team_count, 'learning_labs':lab_count, 'errors':errors, 'passed':not errors, 'clinical_validation':False, 'runtime_game_test':False}
print(json.dumps(report, ensure_ascii=False, indent=2))
sys.exit(1 if errors else 0)
