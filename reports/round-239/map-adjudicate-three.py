from pathlib import Path
import json,re,sys
sys.stdout.reconfigure(encoding='utf8')
R=Path.cwd();O=R/'docs/content-revision/round-239/longitudinal/rewrites';reviews=[]
accepted={'ara':{0,5,7},'roz':{1,9,10},'far':{0}}
for code in ('ara','roz','far'):
 p=R/f'reports/round-239/deepseek/08-{code}-rewritten.json'
 critique=json.loads(json.loads(p.read_text(encoding='utf8'))['response'])
 target=O/f'{code.upper()}-FUTURE-DIALOGUE.json';data=json.loads(target.read_text(encoding='utf8'))
 for i,item in enumerate(critique['issues']):
  verdict='accept_wording' if i in accepted[code] else 'retain_authored_wording'
  reason='Natural wording or clearer focus without changing source choice effect.' if verdict.startswith('accept') else 'No demonstrated contradiction: a response may reveal information after a question; a current fictional scene may elaborate established case history; deliberate weak options and conditional alternatives remain intentional. Exact verbatim legacy wording is not required.'
  if item['before']==item['after']:reason='No proposed textual change. Guard requirement retained separately; not evidence of a defect by itself.'
  if code=='ara' and i==9:reason='Reject: father bereavement is established in the longitudinal case bible and chapter1, not a new family fact. Current-scene grief report is explicitly authored, not unrecorded prior homework.'
  if code=='roz' and i==5:reason='Reject deletion of supervisor consultation: future-tense intention is not a claim that consultation occurred. The transition contract separates planned and received care.'
  if code=='roz' and i in (3,6,8,11):reason='Reject: proposed patient wording exposes authoring/game/method terminology or overexplains the rubric. Preserve natural patient speech.'
  if verdict.startswith('accept'):
   enc=next(e for e in data['encounters'] if e['encounter_id']==item['encounter_id'])
   ptr=item['source_pointer'];ptr=re.sub(r'^encounters\[\d+\]\.','',ptr)
   parts=re.findall(r'([A-Za-z_]+)|\[(\d+)\]',ptr);obj=enc
   keys=[int(n) if n else k for k,n in parts]
   for k in keys[:-1]:obj=obj[k]
   assert obj[keys[-1]] in (item['before'],item['after']),item
   obj[keys[-1]]=item['after']
  reviews.append({'model_file':str(p.relative_to(R)).replace('\\','/'),'issue_index':i,'encounter_id':item['encounter_id'],'node_id':item['node_id'],'before':item['before'],'proposed_by_model':item['after'],'decision':verdict,'reason':reason})
 for e in data['encounters']:
  e['model_critique_adjudicated'] = True
 target.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
# Explicit guard additions and one wording correction, without accepting model's mistaken assertion that
# an administrative follow-up date and destination's clinical acceptance are the same event.
p=O/'FAR-FUTURE-DIALOGUE.json';d=json.loads(p.read_text(encoding='utf8'))
for e in d['encounters']:
 for x in e['supplementary_in_session_sequence']:
  if x['id'] in ('P6-W8-FAR-FU3-R239-X1','P9-W11-FAR-FU6-R239-X1'):
   x['guard']+=' Requires actual sent_referral evidence; if no request has been sent, say no request is recorded rather than implying a sent letter.'
 if e['encounter_id']=='P10-W11-FAR-FU7':
  e['nodes_after'][2]['choices'][0]['therapist_text']='پیش از خداحافظی، راه تماس و زمان خبر بعدی را با پذیرش روشن کنیم. این هماهنگی با پذیرفته‌شدن شما در مرکز مقصد فرق دارد؛ تا دریافت پاسخ قطعی آن مرکز، پیگیری بدون مسئول نمی‌ماند.'
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
p=O/'ROZ-FUTURE-DIALOGUE.json';d=json.loads(p.read_text(encoding='utf8'))
for e in d['encounters']:
 if e['encounter_id']=='P5-W2-ROZ-13':
  e['declined_current_practice_alternative']={'guard':'in_session_practice_consent != accepted','replaces':['P5-W2-ROZ-13-R239-X5','P5-W2-ROZ-13-R239-X6'],'therapist_text':'اشکالی ندارد؛ فعلاً تمرین نمی‌کنیم. کدام بخش پیشنهاد برایتان دشوار یا نامناسب بود؟','patient_reply':'می‌خواهم اول بدانم قرار است چه چیزی را امتحان کنیم؛ الان از شروع‌کردن مطمئن نیستم.','next':'clarify purpose and size; no performed practice or outcome recorded; retain source alternative branch'}
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(O/'DEEPSEEK-08-ADJUDICATION.json').write_text(json.dumps({'status':'authoring_only_not_runtime_or_clinical_validation','items':reviews,'accepted_wording':sum(x['decision']=='accept_wording' for x in reviews),'additional_guard_fixes':['ROZ13 declined in-session practice alternative; no simulated outcome','FARFU3/FARFU6 sent-letter guard distinct from acceptance pending','FARFU7 administrative follow-up distinct from destination acceptance'],'continuity_findings':'Due overrides intentionally supersede legacy dates; known last actual contact must be read from save. No card attendance or method completion inferred from template order. Coordination role is not therapy dose.'},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print({'reviewed_model_items':len(reviews),'accepted_wording':sum(x['decision']=='accept_wording' for x in reviews)})
