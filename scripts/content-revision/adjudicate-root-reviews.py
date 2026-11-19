import json,re
from pathlib import Path
R=Path(__file__).resolve().parents[2];B=R/'docs/content-revision/round-239'
rows=[]
for f in sorted((R/'reports/round-239/deepseek').glob('07-*.json')):
 report=json.loads(f.read_text(encoding='utf-8'))
 body=re.sub(r'^```(?:json)?\s*|\s*```$','',report['response'].strip())
 obj=json.loads(body)
 for i,item in enumerate(obj.get('issues',[])):
  before=str(item.get('before',''));after=str(item.get('after',''))
  code='not_imported';reason='Retain the current version; a model suggestion is not itself a source or a completed branch test.'
  if before.strip('«»')==after.strip('«»'):
   code='no_textual_edit';reason='The proposed before/after text is identical. The commentary remains a review observation, not an applied fix. Mutually exclusive variants and newly disclosed current replies must not be conflated.'
  elif f.stem=='07-case-p1-01-niloufar-03':
   code='retain_guarded_source';reason='The shared-plan language belongs only to the actual-agreement branch; dedicated nonagreed/unknown branches already exist. No blanket replacement or claim of successful rendering.'
  elif f.stem=='07-case-p1-01-niloufar-04':
   if i in [10,11]:code='independently_rewritten';reason='Fourth-wall game wording removed in the root proposal while preserving the intentionally erroneous calendar-driven closure.'
   elif i in [1,2,4,9]:code='reject_effect_mismatch';reason='Proposed wording materially improves a deliberately weak/wrong option while leaving the old evaluation effect. Retain coherent original distractor; pair any future redesign with response/evaluation.'
   else:code='retain_clear_source';reason='No demonstrated improvement sufficient to replace the source; source quality, medical uncertainty and closure guard remain.'
  elif f.stem=='07-case-p2-04-kamran-01':
   code='retain_concise_patient_voice';reason='Most expansions make the patient explain the rubric or add causal self-knowledge. Existing reply is adequate; targeted root wording repairs are recorded separately without new history.'
  elif f.stem=='07-case-p2-05-mahin-05':
   if i in [1,2]:code='accepted_and_propagated';reason='Exact source confirmation: contact is the sister, not a friend. Both clinicalReason and supervisorReason repaired, with quality/effects unchanged.'
   elif i==6:code='reject_history_broadening';reason='Today no threat or physical harm is not evidence that none ever occurred up to today. Preserve time-limited actual disclosure and safety logic.'
   elif i in [0,5]:code='retain_natural_paraphrase';reason='Patient need not recite every noun in the therapist question; existing response remains consistent and less mechanical.'
   elif i==7:code='retain_personal_consent';reason='Patient nonagreement to partner attendance remains explicit; clinician collaboration cannot substitute for her permission.'
   else:code='retain_existing_conditional_close';reason='No new appointment or agreement is established by either wording. Existing conditional reception coordination stays; rendering from actual task/appointment state still needs integration testing.'
  rows.append({'report':f.name,'issue_index':i,'node_id':item.get('node_id'),'disposition':code,'reason':reason,'runtime_applied':False})
payload={'status':'editorial_dispositions_not_clinical_validation','items':rows,
 'early_truncated_reports':['030','031','032'],
 'truncated_report_policy':'Not treated as complete consultations. Independent source-based edits documented in root case patches.',
 'manual_findings':'Root repairs also address concrete wording and paired replies not usefully solved by model output; exact before/after and independent paired review are separate.',
 'token_policy':'No fresh API requests after user token-management instruction; cached responses reused.'}
(B/'dialogue/root/DEEPSEEK-07-ADJUDICATION.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'model_observations_dispositioned':len(rows)}))
