"""Validate authoring coverage/contracts, not clinical efficacy or gameplay."""
from pathlib import Path
from collections import Counter,defaultdict
import json,re,hashlib,sys

ROOT=Path(__file__).resolve().parents[1]
PACK=ROOT/'docs/game-design/phase-4-adult-individual/authored-r233'
OUT=ROOT/'docs/quality/clinical-repairs/round-233'
EXPECTED={'آرش':5,'شیوا':7,'روژان':5,'فرهاد':7,'نیما':8,'پریسا':7,'سامان':7,'نگار':5,'مهین':8,'حمید':5,'مریم':4}
errors=[];notes=[];all_ids=set();slots=[];case_summary=[];repeat=defaultdict(list)

def require(ok,message):
 if not ok:errors.append(message)

for p in sorted(PACK.glob('*.json')):
 try:data=json.loads(p.read_text(encoding='utf-8-sig'))
 except Exception as e:errors.append(f'{p.name}: invalid JSON {e}');continue
 if 'caseId' not in data or 'sessions' not in data:continue
 name=data.get('displayName');sessions=data['sessions'];decision_count=exchange_count=choices_count=0
 require(name in EXPECTED,f'{p.name}: unknown display name {name}')
 require(data.get('routing')=='AUTHORED',f'{p.name}: runtime AI route')
 require(len(sessions)==EXPECTED.get(name),f'{name}: {len(sessions)} sessions expected {EXPECTED.get(name)}')
 require(bool(data.get('entryBridge')),f'{name}: missing longitudinal entry bridge')
 require(bool(data.get('sources')),f'{name}: missing sources')
 prev_day=0
 for s in sessions:
  sid=s.get('id'); require(sid not in all_ids,f'duplicate id {sid}');all_ids.add(sid)
  require(s.get('durationMinutes')==45,f'{sid}: therapy duration not45')
  require(1<=s.get('day',0)<=56,f'{sid}: day outside chapter')
  require(bool(s.get('eligibility')),f'{sid}: missing clinical eligibility')
  require(s.get('day',0)>=prev_day,f'{sid}: sessions not chronological');prev_day=s.get('day',0)
  require(bool(s.get('predecessor')) or bool(s.get('predecessorPolicy')),f'{sid}: missing predecessor policy')
  variants=s.get('entryVariants',{})
  intake=sid in {'P4-HAM-01','P4-MAR-01','P4-W1-MAH-05'}
  if intake:
   require(bool(variants.get('notApplicable',{}).get('patientText')),f'{sid}: first/return assessment entry missing')
  else:
   require(all(k in variants for k in ['completed','partial','notDone','notAgreed','unknown']),f'{sid}: incomplete between-session states')
  require(bool(s.get('exit')),f'{sid}: no shared closing/continuation')
  require(len(s.get('turns',[]))>=10,f'{sid}: only {len(s.get("turns",[]))} authored turns')
  per_decisions=0
  for t in s.get('turns',[]):
   tid=t.get('id');require(bool(tid) and tid not in all_ids,f'duplicate/missing turn {tid}');all_ids.add(tid)
   if t.get('kind')=='exchange':
    exchange_count+=1
    dynamic=t.get('patientTextFrom')=='entryVariants[selected].patientText'
    require(bool(t.get('therapistText')) and (bool(t.get('patientText')) or dynamic),f'{tid}: incomplete human exchange')
    if dynamic:
     require(all(bool(v.get('patientText')) for v in variants.values()),f'{tid}: unresolved entry patient text')
   else:
    decision_count+=1;per_decisions+=1
    require(bool(t.get('cue')),f'{tid}: no cue')
    choices=t.get('choices',[]);require(len(choices)==3,f'{tid}: need3authored choices')
    require(any(c.get('quality')=='appropriate' for c in choices),f'{tid}: no appropriate option')
    for c in choices:
     cid=c.get('id');require(bool(cid) and cid not in all_ids,f'duplicate/missing choice {cid}');all_ids.add(cid)
     for key in ['text','reply','supervisorReason']:
      require(bool(c.get(key)),f'{cid}: missing {key}')
     if c.get('quality')!='appropriate':require(bool(c.get('supervisorAlternative')),f'{cid}: no specific better alternative')
     if p.stem in {'PAR','SAM','NEG','MAH','HAM','MAR'} and c.get('quality')!='appropriate':
      require(bool(c.get('clinicalReason')),f'{cid}: no direct reason for this weak option')
     require(c.get('quality') in ['appropriate','partial','problematic'],f'{cid}: invalid quality')
     choices_count+=1
   for key in ['cue','patientText']:
    if t.get(key):repeat[t[key]].append(tid)
  require(per_decisions>=6,f'{sid}: incomplete interactive clinical work ({per_decisions}decisions)')
  slots.append({'id':sid,'case':name,'day':s['day'],'time':s['time'],'durationMinutes':45,'conditional':s.get('conditional'), 'eligibility':s['eligibility'],'focus':s.get('focus'),'source':p.name})
 text=p.read_text(encoding='utf-8-sig');require('\ufffd' not in text,f'{p.name}: corrupted Persian')
 require(not re.search(r'(?i)\bTODO\b|\bTBD\b|لورم|پاسخ بعداً',text),f'{p.name}: unfinished placeholder')
 case_summary.append({'name':name,'file':p.name,'sessions':len(sessions),'decisions':decision_count,'exchanges':exchange_count,'choices':choices_count,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})

require({x['name'] for x in case_summary}==set(EXPECTED),'Not all11cases authored')
require(len(slots)==sum(EXPECTED.values()),f'Expected{sum(EXPECTED.values())}slots got{len(slots)}')
daily=Counter(s['day'] for s in slots)
require(max(daily.values(),default=0)<=2,'More than2therapy slots in one day')
keys=[(s['day'],s['time']) for s in slots];require(len(keys)==len(set(keys)),'Therapy appointment collision')
# Explicit loss-of-continuity regressions that prompted the work.
for name,days in {'آرش':[28,42,55],'شیوا':[19,26,33,41,54],'نیما':[43,50],'مهین':[12,18,32,46],'پریسا':[30,52],'سامان':[25,53],'نگار':[31],'حمید':[53],'فرهاد':[37,44,51]}.items():
 actual={s['day'] for s in slots if s['case']==name}
 require(set(days)<=actual,f'{name}: active care missing days{set(days)-actual}')

route=json.loads((ROOT/'docs/game-design/systems/TWELVE-CHAPTER-CASE-ROUTES-R233.json').read_text(encoding='utf-8-sig'))
identities=json.loads((ROOT/'docs/game-design/systems/CASE-ID-ALIASES-R233.json').read_text(encoding='utf-8'))['cases']
alias_names=[a for c in identities for a in c['aliases']]
require(len(alias_names)==len(set(alias_names)),'A case alias maps to multiple people')
canonical_aliases={a:c['canonicalCaseId'] for c in identities for a in c['aliases']}
for p in PACK.glob('*.json'):
 x=json.loads(p.read_text(encoding='utf-8-sig'))
 if 'caseId' in x and 'sessions' in x:require(x['caseId'] in canonical_aliases,f'{p.name}: unmapped case alias')
require(len(route['cases'])==25,'25longitudinal case routes required')
require(all([v['chapter'] for v in c['chapters']]==list(range(1,13)) for c in route['cases']),'12chapter continuity cells required')
for n in range(8,12):
 path=next((ROOT/f'docs/game-design/phase-{n}-adult-individual').glob('*ENTRY-CONTINUITY-LEDGER*.json'))
 x=json.loads(path.read_text(encoding='utf-8-sig'))
 require(set(x['allowed_incoming_states'])==set(route['canonical_states']),f'P{n} state vocabulary differs')
 require('active_shared_care' in x['route_by_state'],f'P{n} team care dropped')
 require('unknown_legacy' in x['route_by_state'],f'P{n} unknown history coerced')

snapshot=json.loads((PACK.parent/'PHASE4-EXIT-SNAPSHOT-SCHEMA.json').read_text(encoding='utf-8-sig'))
require('sessions' in snapshot['supervision'],'Only latest supervision in handoff')
require(snapshot['history'].get('case_supervision_notes') is not None,'Missing longitudinal SUP notes')
require(snapshot['story_clock']['next_due_conversion']=='chapter4_day58_equals_chapter5_day2','Farhad due shifted')
require(snapshot['dormant_features']['no_progress_gate'] is True,'Inactive feature blocks progression')
event=json.loads((PACK/'P4-STORY-MAH-CONF-01.json').read_text(encoding='utf-8'))
require(event['kind']=='non_billable_story_event' and event['income']==0 and not event['newCase'],'Privacy event counted as clinical appointment')
require(event['day']==31 and event['time']=='15:30','Privacy event conflicts with therapy/notes interval')
require('noErrorGate' in event['supervision'],'No flawless-player privacy review route')
bridge=json.loads((PACK/'PHASE5-DUE-BRIDGE.json').read_text(encoding='utf-8-sig'))
require(len(bridge['bridges'])==11,'Missing chapter5 due bridge')
for row in bridge['bridges']:
 require(row['caseId'] in canonical_aliases,f"{row['name']}: unknown identity in due bridge")
 for b in [row,row.get('alternative')]:
  if isinstance(b,dict):
   require(b['lastChapter4Day']+b['intervalDays']-56==b['chapter5Day'],f"{row['name']}: bad boundary date")
   require(any(s['case']==row['name'] and s['day']==b['lastChapter4Day'] for s in slots),f"{row['name']}: due based on unauthored contact")
for n in [9,10]:
 x=json.loads(next((ROOT/f'docs/game-design/phase-{n}-adult-individual').glob('*ENTRY-CONTINUITY-LEDGER*.json')).read_text(encoding='utf-8-sig'))
 require(x['counts']['carryover_contact_minutes_max']==45*x['counts']['conditional_carryover_encounters'],f'P{n} duration total inconsistent')

OUT.mkdir(parents=True,exist_ok=True)
result={'status':'pass' if not errors else 'fail','scope':'structural_authoring_and_continuity_validation_not_semantic_clinical_or_browser_validation',
 'cases':case_summary,'therapy_slots':len(slots),'decision_turns':sum(c['decisions'] for c in case_summary),
 'exchange_turns':sum(c['exchanges'] for c in case_summary),'authored_choice_reply_pairs':sum(c['choices'] for c in case_summary),
 'max_daily_therapy_slots':max(daily.values(),default=0),'slots':sorted(slots,key=lambda s:(s['day'],s['time'])),
 'repeated_exact_cues_or_exchange_replies':[{'text':t,'ids':ids} for t,ids in repeat.items() if len(ids)>1],
 'case_routes':len(route['cases']),'chapter_route_cells':sum(len(c['chapters']) for c in route['cases']),
 'errors':errors,'notes':notes}
(OUT/'AUTHORING-CHECKS.json').write_bytes((json.dumps(result,ensure_ascii=False,indent=2)+'\n').encode())
print(json.dumps({k:result[k] for k in ['status','therapy_slots','decision_turns','exchange_turns','authored_choice_reply_pairs','max_daily_therapy_slots','errors']},ensure_ascii=False))
sys.exit(bool(errors))
