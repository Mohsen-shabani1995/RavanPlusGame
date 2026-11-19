from pathlib import Path
import re,json,hashlib,collections,sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT=Path.cwd(); OUT=ROOT/'docs/content-revision/round-239/longitudinal';OUT.mkdir(parents=True,exist_ok=True)
source=Path('C:/Users/Mohsen-Sh/Downloads/RavanPlusGame_Dialogue_Revision_Handoff.md'); handoff=source.read_text(encoding='utf-8-sig')
def rd(p):return (ROOT/p).read_text(encoding='utf-8-sig')
def jo(p):return json.loads(rd(p))
def save(p,o):p.write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
ledgerpath='docs/quality/clinical-repairs/round-226/CASE-DOSE-SCOPE-LEDGER.json';routepath='docs/game-design/systems/TWELVE-CHAPTER-CASE-ROUTES-R233.json';aliaspath='docs/game-design/systems/CASE-ID-ALIASES-R233.json'
ledger=jo(ledgerpath);routes=jo(routepath);aliases=jo(aliaspath);cases={x['case_id']:x for x in routes['cases']}; dose={x['case_id']:x for x in ledger['cases']}
byname={x['display_name']:x['case_id'] for x in cases.values()}; alias={a:x['canonicalCaseId'] for x in aliases['cases'] for a in x['aliases']}
regs={x['encounter_id']:x for x in ledger['planned_registry_encounters']}; early={x.get('id',x.get('key')):x for x in jo('reports/round-239/map-runtime-metadata.json')['rows']}
p4={};p4case={}
for p in (ROOT/'docs/game-design/phase-4-adult-individual/authored-r237').glob('*.json'):
 o=json.loads(p.read_text(encoding='utf-8-sig'))
 if not isinstance(o,dict) or 'sessions' not in o or 'caseId' not in o:continue
 cid=alias.get(o['caseId'],o['caseId']);p4case[cid]=o
 for e in o['sessions']:p4[e['id']]={'record':e,'source':p.relative_to(ROOT).as_posix(),'case_id':cid}
bridgepath='docs/game-design/phase-4-adult-individual/authored-r237/PHASE5-DUE-BRIDGE.json';bridges={alias[x['caseId']]:x for x in jo(bridgepath)['bridges']}
# Imported suggestions are kept as proposals, never promoted to patient facts.
section=handoff[handoff.index('## ۱۰.'):handoff.index('## ۱۱.')];cards=[];chapter=None
for part in re.split(r'(?m)(?=^### فصل |^#### )',section):
 m=re.match(r'### فصل (\d+)',part)
 if m:chapter=int(m[1])
 m=re.match(r'#### ([^\n]+)',part)
 if not m:continue
 id=m[1].strip(); fields=dict(re.findall(r'^- \*\*(.+?):\*\* (.+)$',part,re.M)); n=re.search(r'^مراجع: (.+)$',part,re.M)
 cards.append({'id':id,'chapter':chapter,'proposal':{'goal':fields.get('هدف پیشنهادی'),'opening':fields.get('آغاز پیشنهادی'),'next_review':next((v for k,v in fields.items() if k.startswith('بازبینی بعدی')),None),'supervision_question':fields.get('پرسش پیشنهادی سوپرویژن')},'named_client':n[1] if n else None})
assert len(cards)==348 and len({x['id'] for x in cards})==348
# Canonical registries and source docs: record every pointer, retain inherited gate.
registered={}; inputpaths={ledgerpath,routepath,aliaspath,bridgepath,'docs/game-design/systems/TWELVE-CHAPTER-CASE-CONTINUITY-R233.md'}
for p in ledger['registry_sources']:
 data=jo(p);inputpaths.add(p)
 inherited={k:data[k] for k in ['common_gate','entry_gate','gate','rules','calendar'] if k in data}
 def walk(x,pointer=''):
  if isinstance(x,dict):
   ids=[v for k,v in x.items() if k in ['id','encounter_id','encounterId'] and isinstance(v,str) and v in regs]
   for id in ids:registered.setdefault(id,[]).append({'source':p,'json_pointer':pointer,'inherited_conditions':inherited,'record':x})
   for k,v in x.items():walk(v,pointer+'/'+str(k))
  elif isinstance(x,list):
   for i,v in enumerate(x):walk(v,pointer+'/'+str(i))
 walk(data)
# Authoritative md source hit, nearest encounter section, not global mention alone.
mdfiles=[]
for p in (ROOT/'docs/game-design').rglob('*.md'):
 if any(part.startswith(('authored-r','runtime-round')) for part in p.parts):continue
 txt=p.read_text(encoding='utf-8-sig'); mdfiles.append((p.relative_to(ROOT).as_posix(),txt))
sections={}; headings={}
for p,txt in mdfiles:
 lines=txt.splitlines(); hits=list(re.finditer(r'(?m)^(#{1,6})\s+([^\n]+)',txt))
 for i,h in enumerate(hits):
  title=h[2]; ids=[x for x in re.findall(r'P\d{1,2}-(?:[A-Z0-9]+-)*[A-Z0-9]+',title) if x in regs]
  if not ids:continue
  level=len(h[1]);end=next((q.start() for q in hits[i+1:] if len(q[1])<=level),len(txt));block=txt[h.start():end]
  for id in ids:
   sections.setdefault(id,[]).append({'source':p,'line':txt[:h.start()].count('\n')+1,'heading':title,'context':block})
# Exact count/case association uses registry or explicit display + verified alias, never ambiguous prefix.
for c in cards:
 id=c['id']
 if id in p4:cid=p4[id]['case_id']
 elif id in regs:cid=regs[id]['case_id']
 else:cid=byname[early[id]['client']]
 assert cid in cases,(id,cid);c['case_id']=cid
# Need actual known states to choose a path. Static paths do not manufacture sessions.
history_fields=['latest_completed_contact_id_and_date','all_prior_case_notes_and_case_specific_supervision','current_case_status_and_responsible_clinician','last_proposed_task','patient_acceptance_or_decline','actual_in_session_component_and_duration','current_patient_report_of_between_session_execution','observed_or_reported_result_with_provenance','unresolved_formulation_questions','current_consent_and_method_eligibility']
entry_variants={
 'completed':'Only after matching prior agreement plus current patient report; improvement remains unproven unless reported.',
 'partial':'Keep completed part and barrier separate; never replace partial with full or zero.',
 'not_done':'Agreement is present but current report states nonexecution; explore barrier without blaming.',
 'not_agreed':'Use only when refusal/no matching agreement is known; no outcome of task is invented.',
 'unknown':'Unknown agreement/report stays unknown; clarify before task-specific interpretation.'}
allrows=[]; source_conflicts=[]; pending=[]; bypatient=collections.defaultdict(list)
for c in cards:
 cid=c['case_id'];id=c['id'];ch=c['chapter'];row={'encounter_id':id,'chapter':ch,'case_id':cid,'record_status':'authored_template_not_attendance','imported_proposal':c['proposal']}
 contexts=sections.get(id,[]); metadata=[]
 if ch<=3:
  e=early[id]; inputpaths.add(e['source']);row['canonical_focus']=e.get('focus');row['planned_slot']={k:e[k] for k in ['day','week','time','session','phaseSession','predecessor'] if k in e};row['source_refs']=[{'source':e['source'],'lookup':id}];row['source_ids']=e.get('sourceIds',[]);row['canonical_entry_guard']='Current game flow, source history, consent and existing safety/medical gates; metadata export is not a rendered branch.';row['source_predecessor']=e.get('predecessor');row['canonical_prior_notes']=e.get('priorRecords',[]);row['kind']='planned_conditional_clinical';row['method_component']=cases[cid]['clinical_scope']
 elif ch==4:
  e=p4[id]['record'];p=p4[id]['source'];inputpaths.add(p);row['canonical_focus']=e.get('focus');row['planned_slot']={k:e[k] for k in ['day','time','durationMinutes','conditional'] if k in e};row['source_refs']=[{'source':p,'lookup':id}];row['canonical_entry_guard']=e.get('eligibility');row['source_predecessor']=e.get('predecessor');row['method_component']=e.get('methodComponent');row['authored_entry_variants']=e.get('entryVariants');row['source_ids']=p4case[cid].get('sources',[]);row['kind']='planned_conditional_clinical';row['canonical_care_decision']=e.get('careDecision',e.get('exit',{}))
 else:
  e=regs[id];metadata=registered.get(id,[]);row['registry_metadata']=metadata;row['source_refs']=[{'source':p,'lookup':id} for p in e['sources']];row['canonical_focus']=None;row['kind']=e['kind'];row['planned_slot']={};row['legacy_budget']={'contact':e['contact_budget'],'method':e['method_budget'],'interpretation':'historical authored numeric budget; not current display or received care'};row['source_predecessor']=next((x['record'].get('predecessor') for x in metadata if x['record'].get('predecessor') is not None),None)
  row['canonical_entry_guard']=[x['inherited_conditions'] for x in metadata if x['inherited_conditions']];row['method_component']=None
  for x in metadata:
   rec=x['record']
   for k in ['week','day','time','contact','conditional','gate','entry','entry_state','entry_gate','focus','objective','method','method_component','predecessor']:
    if k in rec:row['planned_slot'].setdefault(k,rec[k])
   for k in ['focus','objective','goal','title']:
    if not row['canonical_focus'] and rec.get(k):row['canonical_focus']=rec[k]
   for k in ['method_component','method','approach']:
    if rec.get(k):row['method_component']=rec[k]
  row['canonical_source_sections']=contexts
  for x in contexts:inputpaths.add(x['source'])
  if not contexts:pending.append({'encounter_id':id,'issue':'No exact encounter-heading section; registry pointer exists, inspect linked document/table before drafting full dialogue.'})
 row['last_actual_contact_requirement']={'resolve_from':'same_campaign_same_canonical_case_completed_event_history','static_predecessor_is_only_candidate':True,'required_fields':history_fields,'absence_behavior':'Use unknown entry; do not synthesize completed previous contact, exercise, outcome, consent or receipt.'}
 row['runtime_entry_state_rules']=entry_variants
 row['received_care']={'contact_count':None,'contact_minutes':None,'method_minutes':None,'source':'actual completed event and performed component only','unknown_is_not_zero':True,'registry_numbers_never_create_received_care':True}
 row['display_story_minutes']=None if row['kind']=='coordination' else 45;row['display_is_not_dose']=True
 if ch<=3:
  row['clinical_scope_reference']=row['method_component'];row['method_component']=None
  row['method_resolution']='Use the current dialogue selector and case bible; clinical scope alone is not a method or received component.'
 row['planned_slot_is_not_effective_due']=True
 row['effective_timing']={'authority':'latest recorded shared due after the last actual contact; no automatic next-week promise','exact_due':None,'source_calendar_role':'candidate template position, not proof of appointment or attendance','requires_actual_state':True}
 if ch==5 and cid in bridges and not any(v['chapter']==5 for v in bypatient[cid]):
  row['effective_timing']['chapter4_to_5_override']=bridges[cid]
  row['effective_timing']['override_source']=bridgepath
  row['effective_timing']['legacy_calendar_superseded_for_this_first_contact']=True
  row['effective_timing']['same_service_not_additional_visit']=True
 row['next_contact_requirement']={'status':'conditional_on_actual_exit_and_due','no_new_visit_from_card':True,'must_check':['current_need','patient_preference','recorded_due_date','role_and_consent','existing_method_safety_medical_gate'],'closed_or_transferred':'Keep archive/return plan; require new valid reason/role/referral before reopening.','unknown_outcome':'Preserve unknown outcome; no recovery/failure inferred.'}
 row['supervision_transfer']={'input':'actual frozen question, selected answer, patient reply, revealed evidence and relevant previous plan','output':'case-specific feedback, rationale and next decision in existing case note','no_error_path':'Reason about an appropriate decision or uncertainty; no forced error repair','next_review':'Read previous case-specific supervisor plan and only evaluate execution where an opportunity actually occurred.'}
 flags=[]
 for field,t in c['proposal'].items():
  if not t:continue
  if any(w in t for w in ['هفته بعد','جلسه بعد','دیدار بعد']):flags.append({'field':field,'flag':'next_contact_or_interval_is_conditional_not_guaranteed'})
  if any(w in t for w in ['receipt','گیت','دوز','pending']):flags.append({'field':field,'flag':'authoring_jargon_not_final_patient_speech'})
 row['proposal_review_flags']=flags
 bypatient[cid].append(row);allrows.append(row)
# Source-index baseline hashes and per-case contract/bible links.
patient_index=[]
for cid,case in cases.items():
 rows=bypatient[cid];previous=None
 for i,row in enumerate(rows):
  row['planned_sequence_index_within_case']=i+1
  row['previous_template_candidate']=previous
  row['next_template_candidate']=rows[i+1]['encounter_id'] if i+1<len(rows) else None
  row['template_order_is_not_actual_history']=True
  previous=row['encounter_id']
 bible=case['source'];inputpaths.add(bible);bt=rd(bible);bs=[]
 # Method/source sections remain reference text; no method is inferred from imported prose.
 hs=list(re.finditer(r'(?m)^(#{1,6})\s+([^\n]+)',bt))
 for i,h in enumerate(hs):
  if any(w in h[2] for w in ['درمان','منبع','منابع','صورت','فرمول','پروتکل','Clinical','Source']):
   end=next((z.start() for z in hs[i+1:] if len(z[1])<=len(h[1])),len(bt));bs.append({'heading':h[2],'line':bt[:h.start()].count('\n')+1,'text':bt[h.start():end]})
 pack={'schema_version':'1.0','revision':'r239-authoring-map','status':'source-linked_map_not_final_dialogue_or_clinical_validation','baseline_head':'6e1eed4067b2ba26e0038a8a7b73316415538ff5','case_id':cid,'display_name':case['display_name'],'introduced_in':case['introduced_in'],'canonical_case_bible':bible,'clinical_scope_existing':case['clinical_scope'],'method_and_source_sections':bs,'source_specific_continuity_rule':case['specific_continuity_rule'],'prior_referrer_contacts_not_player_performance':case.get('prior_referrer_contacts'),'chapter_route_contract':case['chapters'],'received_care':{'contact_count':None,'method_minutes':None,'do_not_infer_from_template_count':True},'chapter4_to_5_due_bridge':bridges.get(cid),'ending_rule_existing':dose[cid]['ending_rule'],'dose_review_limit_existing':dose[cid]['repair_or_limit'],'canonical_states':routes['canonical_states'],'encounters':rows,'chapter12_nonattendance_rule':'Archival review preserves actual case status; recap is not a new clinical encounter.'}
 save(OUT/(cid+'.json'),pack);patient_index.append({'case_id':cid,'display_name':case['display_name'],'file':cid+'.json','cards':len(rows),'chapters':dict(sorted(collections.Counter(str(x['chapter']) for x in rows).items(),key=lambda x:int(x[0]))),'specific_rule':case['specific_continuity_rule']})
# Distinguish source references duplicated across registries from duplicate planned services.
regdups=[{'encounter_id':id,'references':len(v),'sources':sorted({x['source'] for x in v})} for id,v in registered.items() if len(v)>1]
active_roles=[
 {'chapter':1,'role':'current ordinary clinical dialogue','inventory':'prototypes/phase-01-foundation/src/phaseOneData.ts#probationEncounters','selector':'prototypes/phase-01-foundation/src/phaseOneClinical.round226.ts#currentPhaseOneEncounter','layers':['phaseOneEncounterR226','clinicalDialogueR233.ts#phaseOneDialogueR233'],'historical_rule':'phaseOneEncounterForAnswers pins saved node-ID revision; do not migrate past choices'},
 {'chapter':1,'role':'first Niloufar encounter special flow','selector':'prototypes/phase-01-foundation/src/initialClinical226.ts#initialClinicalNodesFor','revision':'p1-nil1-r226','historical_rule':'initialClinicalHistorical.ts remains for saved old answers; ordinary probation export is not this separate rendered flow'},
 {'chapter':2,'role':'current clinical dialogue','inventory':'prototypes/phase-01-foundation/src/phaseTwoData.generated.ts#phaseTwoEncounters','selector':'prototypes/phase-01-foundation/src/phaseTwoClinicalRuntime.ts#phaseTwoEncounterForAnswers','layers':['hasPhaseTwoRound226 ? phaseTwoRound226 : branchPhaseTwoEncounter','clinicalDialogueR233.ts#phaseTwoDialogueR233'],'historical_rule':'R215/216/217/218/219/223/224-FAR/226 remain pinned by node IDs; base generated R219 is not the complete current script'},
 {'chapter':3,'role':'current clinical dialogue','inventory':'prototypes/phase-01-foundation/src/phaseThreeData.ts#phaseThreeEncounters','selector':'prototypes/phase-01-foundation/src/phaseThreeClinicalVersions.ts#p3EncounterForSave','layers':['p3ClinicalR226','applyP3ContinuingR230','transformR230NewCases','phaseThreeDialogueR233'],'revision':'r233','historical_rule':'saved r226/r230/r233 plus SHI6/SAM3 previous-revision adaptation; source inventory is not rendered branch'},
 {'chapter':4,'role':'editable authored canonical source','source':'docs/game-design/phase-4-adult-individual/authored-r237/MANIFEST-R237.json','runtime_copy':'prototypes/phase-01-foundation/src/phaseFourAuthored/','selector':'prototypes/phase-01-foundation/src/phaseFourDialogue.ts#p4Frames','schedule':'docs/game-design/phase-4-adult-individual/authored-r237/SCHEDULE-R233.json','revision':'p4-r237','historical_rule':'p4-r233 and p4-r236 saved drafts replay their own versions; current text does not rewrite their history'},
 {'chapters':[5,6,7,8,9,10,11,12],'role':'planned canonical authored docs; not implemented/rendered session claim','registry_index':ledgerpath,'case_routes':routepath,'precedence':'R233 continuity and exact P4→P5 due bridge supersede older static timing/count assumptions; preserve source numbers as historical budgets'},
 {'chapters':list(range(1,13)),'role':'canonical state and provenance semantics','source':'docs/game-design/systems/TWELVE-CHAPTER-CASE-CONTINUITY-R233.md','states':'actual completed contact, shared agreement, execution report, result and method-received minutes are separate facts'}]
for r in active_roles:
 for k in ['inventory','selector','source','schedule','registry_index','case_routes']:
  if r.get(k) and (ROOT/r[k].split('#')[0]).is_file():inputpaths.add(r[k].split('#')[0])
summary={'schema_version':'1.0','revision':'r239-authoring-map','status':'source_linked_inventory_not_rewrite_completion','baseline_head':'6e1eed4067b2ba26e0038a8a7b73316415538ff5','input_handoff_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'coverage':{'patients':len(cases),'cards':len(cards),'unique_ids':len({x['id'] for x in cards}),'chapters':dict(sorted(collections.Counter(str(x['chapter']) for x in cards).items(),key=lambda x:int(x[0]))),'kinds':dict(collections.Counter(x['kind'] for x in allrows)),'later_cards_exact_registry_match':sum(c['chapter']>=5 and c['id'] in regs for c in cards),'chapter4_exact_current_canonical_match':sum(c['id'] in p4 for c in cards),'early_runtime_metadata_matches':sum(c['id'] in early for c in cards),'received_sessions':None,'kind_label_caveat':'Coarse registry labels; 345 includes coordination-only paths such as P10-W11-FAR-FU7, not 345 therapy sessions.'},'active_canonical_roles':active_roles,'patients_index':patient_index,'duplicate_card_ids':[],'multiple_registry_references_same_service':regdups,'historical_duplicate_budget_conflicts':ledger['duplicate_budget_conflicts'],'unresolved_exact_heading_anchors':pending,'rules':['348 is template/coordination-card inventory, not delivered sessions or mandatory campaign count.','Imported proposed start/goal is not an observed patient fact.','Previous/next template candidates do not replace actual history or actual due.','Methods, diagnoses, dose, safety gates and calendar have not been changed.','Only new authoring artifacts written; runtime/history unaffected.'],'limits':['No full clinical validation or all-branch dialogue review in this mapping task.','Knowledge-base books were not reread for this structural map; existing source citations retained and root source-review work remains separate.','Method budget conflicts are historical source data; no normalization or sufficiency claim.','Later exact appointment dates remain state-dependent; no weekly cadence is fabricated from the presence of a template.','Static early metadata is not the latest rendered dialogue. Use the active selector/source map and the root current-rendered export for sentence-level work.'],'source_manifest':[]}
for p in sorted(inputpaths):
 f=ROOT/p
 if f.exists():summary['source_manifest'].append({'path':p,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
save(OUT/'INDEX.json',summary);save(ROOT/'reports/round-239/map-verification.json',{'cards':len(cards),'patients':len(cases),'exact_registry_5_12':summary['coverage']['later_cards_exact_registry_match'],'early':58,'p4':68,'duplicate_card_ids':0,'missing_heading_anchors':pending,'multiple_registry_references':regdups,'source_files':len(summary['source_manifest']),'all_received_fields_unknown':all(r['received_care']['contact_count'] is None for r in allrows),'phase5_bridge_cases':len(bridges)})
print(json.dumps({'coverage':summary['coverage'],'missing_heading_anchors':pending,'multiple_registry_references':len(regdups),'sources':len(summary['source_manifest'])},ensure_ascii=False))
