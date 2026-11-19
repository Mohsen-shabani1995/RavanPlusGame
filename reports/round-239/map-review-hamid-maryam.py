from pathlib import Path
import json,hashlib,re,sys
sys.stdout.reconfigure(encoding='utf8')
R=Path.cwd();B=R/'docs/content-revision/round-239';OUT=B/'longitudinal/rewrites';source=B/'current-text/chapter-04.json'
raw=json.loads(source.read_text(encoding='utf8'));cases={c['data']['caseId']:c for c in raw['cases'] if c['data']['caseId'] in ('HAM','MAR')}
sessions={s['id']:s for c in cases.values() for s in c['data']['sessions']};patches=[]
def walk(x,p=''):
 if isinstance(x,dict):
  for k,v in x.items():yield from walk(v,p+'/'+str(k))
 elif isinstance(x,list):
  for k,v in enumerate(x):yield from walk(v,p+'/'+str(k))
 elif isinstance(x,str):yield p,x
def patch_choice(cid,text,why):
 sid=next(sid for sid,s in sessions.items() if any(c.get('id')==cid for t in s['turns'] for c in t.get('choices',[])))
 s=sessions[sid];matched=[]
 for i,t in enumerate(s['turns']):
  for j,c in enumerate(t.get('choices',[])):
   if c.get('id')==cid:matched.append((f'/turns/{i}/choices/{j}/reply',c['reply']))
 assert len(matched)==1,cid
 patches.append({'encounter_id':sid,'target_id':cid,'field':'reply','before_exact':matched[0][1],'after':text,'pointers': [matched[0][0]],'reason':why,'effects_method_dose_safety_changed':False})
P=[
('P4-HAM-01-D01-B','نگرانی‌ام از اینکه دردم جدی گرفته نشود هنوز سر جایش است.','رفع ارجاع مبهم «همین نگاه»، با حفظ اثر نگرانی شنیده‌نشده.'),
('P4-HAM-01-D02-B','گفتم درد کم و زیاد شده؛ نمی‌توانم بگویم دقیقاً مثل روز اول مانده.','پاسخ به cue حاضر؛ فرض «محدودیت تازه» پیش از افشای آن حذف می‌شود، گیت علامت تازه تغییر نمی‌کند.'),
('P4-HAM-02-D04-B','نمی‌دانم چطور پنج دقیقه قبل از درد را از قبل تشخیص بدهم؛ روزهایم مثل هم نیست.','واکنش طبیعی به قانون ثابت و غیرعملی؛ هیچ محدودیت پزشکی جدید ساخته نمی‌شود.'),
('P4-HAM-03-D04-B','بیست دقیقه را از کجا تعیین کردید؟ هنوز معلوم نیست چه مقدار برای من مناسب است.','سؤال طبیعی درباره توصیه عددی بی‌پایه؛ روش یا مقدار فعالیت تجویز نمی‌شود.'),
('P4-HAM-03-D05-C','هنوز از آنها نپرسیده‌ام؛ فقط خودم می‌ترسم ناراحت شوند.','تفکیک ترس از پاسخ واقعی خانواده.'),
('P4-HAM-03-D06-B','هنوز با خانواده‌ام حرف نزده‌ام؛ از کجا می‌دانیم موافق‌اند؟ فعلاً دارم درخواستم را آماده می‌کنم.','قصد و آماده‌سازی از نتیجه بیرونی جدا می‌ماند.'),
('P4-HAM-04-D01-B','من از حس قضاوت‌شدن حرف زدم؛ وقتی دوباره سراغ دفترچه می‌رویم احساس می‌کنم حرفم نشنیده ماند.','واکنش انسانی به گسست رابطه؛ گزینه ضعیف همچنان ضعیف است.'),
('P4-HAM-04-D02-C','پس چیزی که درباره سنگین‌بودن ثبت‌ها گفتم چه می‌شود؟ یک بخش کمک کرد، ولی همه‌اش نه.','حفظ نتیجه مختلط و بازخورد درمان، بدون حذف دستاورد.'),
('P4-HAM-04-D03-C','درد هنوز هست؛ من فقط گفتم بعضی روزها کارم قابل پیش‌بینی‌تر شده.','کارکرد بهتر معادل نبود درد نیست.'),
('P4-MAR-01-D01-B','درباره کودکی‌ام هنوز چیزی نگفته‌ام؛ می‌دانم با بیشترشدن پروژه‌ها این وضع شدیدتر شد.','مهار تاریخچه تشخیصی حدسی، با اشاره به داده همین جلسه.'),
('P4-MAR-01-D02-B','اگر فقط تعداد خواندن را کم کنم، هنوز می‌ترسم ایرادی جا مانده باشد؛ می‌خواهم بفهمم با آن ترس چه کنم.','پاسخ دقیق به گزینه کاهش صرف تعداد؛ کیفیت لازم حفظ می‌شود.'),
('P4-MAR-02-D05-A','برای همین متن بله؛ ولی نمی‌خواهم این را قانون همه پروژه‌ها کنم.','بیان طبیعی رضایت محدود به نمونه انتخابی، نه همه کارها.'),
('P4-MAR-03-D03-B','وقتی می‌گویید بیشتر تلاش کنم، باز می‌روم سراغ همان بازکاری؛ هنوز نمی‌دانم کجا کافی است.','جایگزین «مانع همان می‌ماند» با تجربه طبیعی مراجع.'),
('P4-MAR-03-D04-C','اگر فقط کارم ارزش من باشد، با هر ایراد دوباره همه خودم را زیر سؤال می‌برم.','خودارزیابی کلی در واکنش به گزینه نامناسب حفظ می‌شود.'),
('P4-MAR-03-D07-B','می‌ترسم با کمترکردن بی‌حساب، بررسی لازم هم حذف شود؛ حد درستش را می‌خواهم بفهمم.','کنترل کیفیت لازم از کاهش عددی صرف جدا شود.'),
('P4-MAR-03-D07-C','این هم برایم همان فشار قبلی می‌شود؛ اگر نتیجه عالی نشد باز خودم را سرزنش می‌کنم.','زبان انسانی به‌جای عبارت آموزشی «فشار بی‌نقصی می‌سازیم».'),
('P4-MAR-03-D08-C','همین تغییر محدود برایم مهم است؛ نمی‌خواهم چون هنوز خودم را سرزنش می‌کنم، همه‌اش نادیده بماند.','پیشرفت محدود و نیاز باقی همزمان حفظ شوند.'),
('P4-MAR-03-D08-B','نه، هنوز خودانتقادی زود شروع می‌شود؛ فقط دارم بهتر می‌فهمم چطور از یک ایراد به آن می‌رسم.','پاسخ طبیعی‌تر بدون ادعای رفع کامل یا مهارت خارج از منبع.')]
for args in P:patch_choice(*args)
# Exact alternative-field patches, not wholesale substitutions across unrelated variants.
for sid in ('P4-MAR-01',):
 s=sessions[sid];t=next(t for t in s['turns'] if t['id']==sid+'-E04');i=s['turns'].index(t)
 patches.append({'encounter_id':sid,'target_id':t['id'],'field':'patientText','before_exact':t['patientText'],'after':'می‌خواهم همان یک نمونه را بیاورم، بدون اینکه برای خود یادداشت هم ساعت‌ها وقت بگذارم.','pointers':[f'/turns/{i}/patientText'],'reason':'بازگویی طبیعی هدف ثبت کم‌بار؛ فقط شاخه پایه توافق‌شده، نه declined/modify.','effects_method_dose_safety_changed':False})

reviews=[]
for c in cases.values():
 for s in c['data']['sessions']:
  ps=[p for p in patches if p['encounter_id']==s['id']]
  textfields=list(walk(s))
  reviews.append({'encounter_id':s['id'],'case_id':'P4-NEW-01' if c['data']['caseId']=='HAM' else 'P4-NEW-02','source_file':'docs/game-design/phase-4-adult-individual/authored-r237/'+c['file'],'current_export':'docs/content-revision/round-239/current-text/chapter-04.json','source_session_sha256':hashlib.sha256(json.dumps(s,ensure_ascii=False,sort_keys=True).encode()).hexdigest(),'focus_reviewed':s['focus'],'retained_turn_ids':[t['id'] for t in s['turns']],'all_choice_ids':[v['id'] for t in s['turns'] for v in t.get('choices',[])],'entry_variant_names':list(s.get('entryVariants',{})),'boundary_fields_reviewed':['predecessorPolicy','entryVariantPolicy','entryVariantSelection','clinicalEffectPolicy','factProvenance','flowContract','practiceConsent','taskAgreement','exit'],'patched_fields':len(ps),'retention_reason':'Current R237 already has client-specific assessment, current-week opening, formulation, tailored practice and conditional closing. Retain those substantive decisions; target ambiguous/technical replies rather than resetting the whole case.','continuity_check':'Use actual last contact and saved agreement. Variant sets are alternatives, not consecutive rendered turns. A reply may disclose a new current fact after a question; never backfill it into prior sessions.','clinical_guard':'HAM: current physical guidance, new/different symptom gate, no psychological inference of pain etiology or movement prescription. MAR: standards and repetitive editing alone are not an OCD/OCPD diagnosis; retain required quality and low-risk samples.','supervision_contract':'Group all actual questionable choices and plan for this client, show exact cue + selected answer + actual reply + reason + better option; transfer learner and supervisor notes to same longitudinal chart.','review_scope':'Static source nodes and boundary contracts inspected; no all-branch runtime exercise or independent clinical validation.','runtime_changes':False})
(OUT/'HAM-MAR-EARLY-REVIEW.json').write_text(json.dumps({'revision':'R239','status':'authored_review_not_applied','reviewed_cards':reviews,'patches':patches},ensure_ascii=False,indent=2)+'\n',encoding='utf8')

adjud=[]
for p in sorted((R/'reports/round-239/deepseek').glob('09-p4-new-0*.json')):
 d=json.loads(json.loads(p.read_text(encoding='utf8'))['response'])
 for i,x in enumerate(d['issues']):
  associated=[a for a in patches if a['target_id']==x['node_id']]
  decision='accepted_concern_with_exact_local_patch' if associated else 'retain_or_guard_confirmation'
  reason='Checked against exact R237 export; author patch keeps original effect and scope.' if associated else 'No automatic application. Source disclosure is allowed as current report, not prior history; deliberate weak options remain educational; conditional variants are exclusive.'
  if 'D01-B' in x['node_id'] and x['encounter_id']=='P4-HAM-03':decision='reject_before_mismatch';reason='Current R237 already says عوامل دیگر را ندیدیم; model before string did not match current source.'
  if x['node_id']=='P4-MAR-03-E02':decision='reject_duplicate_render_inference';reason='Variant binding replaces base fallback; source contract does not instruct two consecutive turns. Runtime duplication would need runtime evidence.'
  if x['node_id'] in ('P4-MAR-03-D05-A','P4-MAR-04-D04'):
   decision='retain_intent_vs_execution_gate';reason='Current R237 uses intent/question before consent; replyBeforePractice and after-action variants have distinct routes. Do not delete candidate wording solely because it resembles a practice sentence.'
  if x['node_id']=='P4-HAM-ACTIVE-D53-E04':decision='guard_acceptance_check_required';reason='after_taskAgreement must mean resolution, not forced acceptance. Current declined/modify return route must remain; do not make refusal unreachable. No runtime guard is changed in this package.'
  if x['node_id']=='HAM09-N1':decision='reject_safety_suggestion';reason='Model suggested weak choice should not connect to MED. Safety routing remains unchanged: a clinically indicated gate must not be suppressed because the player chose poorly.'
  adjud.append({'file':str(p.relative_to(R)).replace('\\','/'),'issue_index':i,'encounter_id':x['encounter_id'],'node_id':x['node_id'],'model_before':x['before'],'model_after':x['after'],'decision':decision,'reason':reason,'author_patch_refs':[a['target_id'] for a in associated]})
(OUT/'DEEPSEEK-09-ADJUDICATION.json').write_text(json.dumps({'status':'bounded_model_advice_adjudicated_not_clinical_validation','items':adjud,'method_dose_safety_changes':False,'remaining_acceptance_checks':['render only one entry variant','taskAgreement declined/modify must not block session closure or imply acceptance','conditional medical gates remain active even after an incorrect answer','practice proposal/consent/action/external result separated','no negative safety report until disclosed on rendered branch'],'model_scope':'Input shards include current P4 and selected later source material; this is not a claim all dynamic paths were model-tested.'},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
coverage=[]
for code,cid in [('HAM','P4-NEW-01'),('MAR','P4-NEW-02')]:
 mp=json.loads((B/'longitudinal'/(cid+'.json')).read_text(encoding='utf8'));future=json.loads((OUT/f'{code}-FUTURE-DIALOGUE.json').read_text(encoding='utf8'))
 ids=[s['encounter_id'] for s in reviews if s['case_id']==cid]+[s['encounter_id'] for s in future['encounters']]
 assert set(ids)=={s['encounter_id'] for s in mp['encounters']}
 coverage.append({'case_id':cid,'source_cards':len(ids),'current_retention_reviewed':len([s for s in reviews if s['case_id']==cid]),'future_authored_cards':len(future['encounters']),'encounter_ids':ids,'all_source_cards_accounted_for':True,'all_runtime_branches_tested':False,'independent_clinical_validation':False})
(OUT/'HAM-MAR-COVERAGE.json').write_text(json.dumps({'coverage':coverage,'current_field_patches':len(patches),'model_issues_adjudicated':len(adjud),'runtime_modified':False,'scope_note':'Full card-path authoring coverage, not all dynamic clinical/rendered branch validation.'},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print({'early_cards':len(reviews),'patches':len(patches),'model_issues':len(adjud),'covered_cards':sum(c['source_cards'] for c in coverage)})
