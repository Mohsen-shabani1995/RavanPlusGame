import { p4Authored, p4Encounters, p4EncounterById } from './phaseFourLegacyContent';
import { p4PrivacyNotification } from './phaseFourPrivacy';
import { p4HasPublishedPain } from './phaseFourProfessional';
import type { P4Answer,P4Choice,P4Frame,P4Encounter,P4DialogueContext,P4Draft,P4Save,P4EntryStatus,P4TaskAgreement,P4CaseState } from './phaseFourTypes';

type Raw=Record<string,any>;
type Facts=Record<string,string|boolean|number>;
const emptyAgreement:P4TaskAgreement={status:'unknown',text:''};
const active=(state?:P4CaseState)=>!state || ['active_targeted','active_shared_care','spaced_review','unknown_legacy','transfer_pending'].includes(state.status);
function hash(text:string){let h=2166136261;for(const c of text){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function shuffled<T>(items:T[],seed:string){const result=[...items];let h=hash(seed);for(let i=result.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[result[i],result[j]]=[result[j],result[i]];}return result;}
function allFacts(draft:Pick<P4Draft,'facts'|'answers'|'contextSnapshot'>):Facts{return Object.assign({},draft.contextSnapshot?.facts??{},draft.facts,...draft.answers.map(a=>a.effects??{}));}

export function p4IsEligible(e:P4Encounter,save:P4Save):boolean {
 if(save.attempts.some(a=>a.encounterId===e.id))return false;
 const state=save.caseStates[e.caseId];
 if(state?.continuationPaused||state?.transferRequested)return false;
 if(state?.appointmentAgreed===false&&state.lastEncounterId)return false;
 const actualReturn=e.caseId==='MAH'&&e.id==='P4-W1-MAH-05'&&state?.status==='disengaged_outcome_unknown'&&!save.attempts.some(a=>p4EncounterById[a.encounterId]?.caseId==='MAH');
 if(!active(state)&&!actualReturn)return false;
 if(state?.status==='transfer_pending'&&state.reason==='مراجع خواست ادامه با درمانگر دیگر هماهنگ شود.')return false;
 if(state?.nextDueDay && e.day<state.nextDueDay)return false;
 if(e.caseId==='FAR'&&e.id.includes('FOLLOWUP')&&state?.intervalDays===14){
  const last=state.lastEncounterId&&p4EncounterById[state.lastEncounterId];
  return !!last&&e.day-last.day>=14;
 }
 return true;
}

/** Patient reports are fictional authored variations, never a reward for a good choice. */
export function p4EntryStatus(e:P4Encounter,prior:P4TaskAgreement=emptyAgreement,save?:P4Save):P4EntryStatus {
 if(prior.status==='declined'||prior.status==='pending')return 'notAgreed';
 if(prior.status!=='agreed'||!prior.text.trim())return 'unknown';
 const expected=p4Encounters.filter(n=>n.caseId===e.caseId&&n.day<e.day).at(-1);
 const actual=save?.attempts.filter(a=>p4EncounterById[a.encounterId]?.caseId===e.caseId).at(-1);
 if(expected&&actual?.encounterId!==expected.id)return 'unknown';
 const variants:P4EntryStatus[]=['completed','partial','notDone'];
 return variants[hash(`${save?.runId??'review'}:${e.id}:patient-report`)%variants.length];
}

export function p4Context(save:P4Save,draft:P4Draft):P4DialogueContext {
 if(draft.contextSnapshot)return {...draft.contextSnapshot,entryStatus:draft.entryStatus,priorAgreement:draft.priorAgreement,answers:draft.answers,seed:draft.seed};
 const e=p4EncounterById[draft.encounterId];
 const previous=[...save.attempts].reverse().find(a=>p4EncounterById[a.encounterId]?.caseId===e.caseId);
 const previousFacts=previous?allFacts(previous):{};
 const medical:Facts={};
 for(const [key,value] of Object.entries(save.medicalEvents))medical[key]=value;
 const receiptTime=save.medicalReceipt?Date.parse(save.medicalReceipt.reviewedAt):NaN;
 const receiptAvailable=Number.isFinite(receiptTime)&&receiptTime<=Date.parse(draft.startedAt);
 medical.medicalReceiptReviewed=receiptAvailable&&save.medicalEvents.medicalReceiptReviewed===true;
 medical.activitySuitabilityReviewed=receiptAvailable&&save.medicalEvents.activitySuitabilityReviewed===true;
 medical.newMedicalReceiptSinceLastContact=receiptAvailable&&(!previous||receiptTime>Date.parse(previous.completedAt));
 const facts:Facts={...medical,lastActualDay:previous?p4EncounterById[previous.encounterId].day:0,
  previousPracticePerformed:previousFacts.practicePerformed===true,
  previousActivityAgreement:previous?.agreement.status==='agreed'?(previousFacts.activityAgreement??''):'',
  previousAgreementKind:previous?.agreement.status==='agreed'?(previousFacts.agreementKind??''):'',
  shivaReferralStatus:previousFacts.shivaReferralStatus??'unknown',
  medicalRequestConsent:previousFacts.medicalRequestConsent??false,
  medicalRequestLogged:previousFacts.medicalRequestLogged??false,
  hamidSawPost:p4HasPublishedPain(save,24),
  rozhanReplyStatus:draft.entryStatus==='completed'?(hash(`${draft.seed}:manager-reply`)%2?'neutral_acknowledgment':'no_reply'):'unknown',
  negarMedicalFollowup:({completed:'completed_report',partial:'scheduled_not_completed',notDone:'not_scheduled',notAgreed:'not_agreed_or_unverified',unknown:'unknown_details'} as const)[draft.entryStatus],
  mahinHomeReport:save.privacy?.patientInformed?'not_yet_discussed_at_home':'unknown_safety',
  mahinCurrentWeek:'mixed_current_week'};
 return {entryStatus:draft.entryStatus,priorAgreement:draft.priorAgreement,answers:draft.answers,facts,caseState:save.caseStates[e.caseId]??{status:'active_targeted',agreement:emptyAgreement},privacy:save.privacy,seed:draft.seed};
}

function choice(raw:Raw,branchId:string,entry:P4EntryStatus):P4Choice {
 return {id:raw.id,text:raw.text,reply:raw.replyVariantsByEntry?.[entry]??raw.reply??'',quality:raw.quality??'appropriate',reason:raw.supervisorReason??raw.clinicalReason??'',alternative:raw.supervisorAlternative??'',branchId,effects:{}};
}
function exchange(id:string,therapistText:string,patientText:string,branchId='base',phase='exchange',effects?:Facts):P4Frame {
 return {id,turnId:id,kind:'exchange',phase,therapistText,cue:patientText,choices:[],branchId,effects};
}
function control(id:string,prompt:string,options:{key:string;text:string;reply:string;effects:Facts;followup?:string}[],phase:string):P4Frame {
 return {id,turnId:id,kind:'decision',phase,therapistText:prompt,cue:'',branchId:phase,choices:options.map(o=>({id:`${id}-${o.key}`,text:o.text,reply:o.reply,quality:'appropriate',reason:'',alternative:'',effects:{...o.effects,...(o.followup?{controlFollowup:o.followup}:{})},branchId:`${phase}:${o.key}`}))};
}
function selected(ctx:P4DialogueContext,id:string){return ctx.answers.find(a=>a.frameId===id);}
function taskProposal(e:P4Encounter){return e.raw.taskAgreement?.proposal??e.raw.exit?.proposedTask??e.raw.exit?.agreedTask??'';}
function medicalReady(f:Facts){return f.medicalReceiptReviewed===true&&f.noNewConcerningChange===true&&f.activitySuitabilityReviewed===true;}

/** Explicit authored branch dispatch. Guard descriptions are never evaluated as code. */
function resolveTurn(e:P4Encounter,input:Raw,ctx:P4DialogueContext,f:Facts):{turn:Raw;branch:string} {
 let t={...input};let branch='base';const entry=ctx.entryStatus;
 const replace=(raw:Raw,key:string)=>{t={...t,...raw,id:input.id};branch=key;};
 if(t.dialogueVariants){replace(t.dialogueVariants[entry]??t.dialogueVariants.unknown,`entry:${entry}`);}
 if(t.patientTextFrom){const v=e.raw.entryVariants[entry]??e.raw.entryVariants.unknown;t.patientText=v.patientText??v.patient;t.followup=v.therapistText??v.therapist;branch=`entry:${entry}`;}
 if(t.cueVariantsByEntry){t.cue=t.cueVariantsByEntry[entry];branch=`entry:${entry}`;}
 if(t.arrivalVariants){const key=f.hamidSawPost===true?'post_published_and_seen':'reception';replace(t.arrivalVariants[key],`arrival:${key}`);}
 if(t.factVariants){const key=f.maryamActualSent===true&&f.maryamFeedbackReceived===true?'feedback_received':'not_received_or_not_sent';replace(t.factVariants[key],`fact:${key}`);}
 if(t.incidentVariants){
  const informed=f.patientInformed===true||ctx.privacy?.patientInformed;
  const key=informed?(ctx.privacy?.disclosed||ctx.privacy?.implicitDisclosure?'disclosure_occurred_patient_notified':'request_refused_patient_notified'):'not_occurred';
  replace(t.incidentVariants[key],`privacy:${key}`);
 }
 if(e.caseId==='NIM'&&typeof t.guard==='object'&&t.guard?.requires==='current_practice_consent'&&(f.practiceConsent!==true||f.practiceStopped===true)){replace(p4Authored.NIM.sharedBranches['NIM-NO-PRACTICE'],'practice:not-consented');}
 if(t.guard==='prior_practice_performed_with_consent'&&f.practicePerformed!==true&&t.otherwise){replace(t.otherwise,'practice:prior-not-performed');}
 if(t.branchAlternatives){
  const alternatives=t.branchAlternatives;
  if(e.caseId==='ROZ'&&e.day===8&&input.id.endsWith('Q04')&&(f.practiceConsent!==true||f.practiceStopped===true))replace(alternatives.not_performed,'practice:not-consented');
  if(e.caseId==='ROZ'&&e.day===8&&input.id.endsWith('Q05')&&f.practicePerformed!==true)replace(alternatives.not_performed,'practice:not-performed');
  if(e.caseId==='ROZ'&&e.day===29){
   const key=entry==='completed'?(f.rozhanReplyStatus==='neutral_acknowledgment'?'base':f.rozhanReplyStatus==='unknown'?'UNKNOWN':'NO_REPLY'):({partial:'PARTIAL',notDone:'NOT_DONE',notAgreed:'NOT_AGREED',unknown:'UNKNOWN'} as const)[entry];
   if(key!=='base')replace(alternatives[key],`report:${key}`);
  }
  if(e.caseId==='SHI'&&e.day===54&&input.id.endsWith('Q06')){
   const status=f.shivaReferralStatus??'unknown';const key=({accepted:'accepted_shared_review',unanswered:'requested_unanswered',declined:'not_agreed',agreed:'agreed_not_requested',unknown:'unknown'} as Record<string,string>)[String(status)];
   if(key)replace(alternatives[key],`referral:${key}`); // acknowledged_request is the sole valid base path.
  }
  if(e.caseId==='FAR'&&alternatives.reviewed_activity_path){
   const predecessorOK=e.day===22||(f.previousActivityAgreement==='FAR-D22-entrance'&&['completed','partial'].includes(entry));
   const acceptedOK=!input.id.endsWith('Q07')||f.currentActivityProposalAccepted===true;
   if(medicalReady(f)&&predecessorOK&&acceptedOK)replace(alternatives.reviewed_activity_path,'medical:reviewed-activity');
  }
  if(e.caseId==='FAR'&&e.day===44&&input.id.endsWith('Q01')&&f.lastActualDay===37)replace(alternatives.weekly_previous_contact,'previous:weekly');
 }
 if(t.entryResponseVariants){const key=entry==='completed'&&f.previousAgreementKind==='observe_guarantee_role_and_function'?'base':entry==='completed'?'unknown':entry;if(key!=='base'){const v=t.entryResponseVariants[key];t.cue=v.cue;t.choices=t.choices.map((c:Raw)=>({...c,reply:v.replies[c.id.split('-').at(-1)]}));branch=`entry-response:${key}`;}}
 if(t.patientVariants){if(f.taskStatus==='declined'||f.taskStatus==='pending'){t.patientText=t.patientVariants.declines_next_task;branch='summary:task-not-agreed';}else if(f.summaryNeedsCorrection===true){t.patientText=t.patientVariants.needs_correction;branch='summary:clarify';}}
 if(e.caseId==='NIM'&&e.raw.practice?.consentNode&&f.practicePerformed!==true){
  const isSummary=input.id.endsWith('REFLECT')||input.id.endsWith('SUMMARY');
  const v=isSummary&&f.practicePartial===true?e.raw.practice.consentVariants.stop:input.id.endsWith('REFLECT')?e.raw.practice.notPerformedReflection:input.id.endsWith('SUMMARY')?e.raw.practice.notPerformedSummary:null;
  if(v){t.therapistText=v.therapist;t.patientText=v.patient;branch='practice:not-performed';}
 }
 if(t.agreementVariants){const key=f.taskStatus==='declined'?'declined':f.taskStatus==='pending'?'modify':'accepted';if(t.agreementVariants[key])replace(t.agreementVariants[key],`agreement:${key}`);}
 if(t.variants){const key=f.careExit==='transferred_with_receipt'?'accepted_transfer':f.careExit==='ended_with_return_plan'?'shared_ending':f.taskStatus==='declined'||f.taskStatus==='pending'?'task_declined':'base';if(key!=='base')replace(t.variants[key],`exit:${key}`);}
 if(t.choices)t.choices=t.choices.map((c:Raw)=>{
  let reply=c.reply;
  if(c.replyVariants){
   const v=c.replyVariants;let key='';
   if(e.caseId==='SAM')key=entry==='completed'||entry==='partial'?'actual_partial_text_example':entry==='notDone'||entry==='notAgreed'?'no_text_attempt':'unknown_actual_example';
   if(e.caseId==='NEG')key=String(f.negarMedicalFollowup??'not_agreed_or_unverified');
   if(e.caseId==='MAH'&&e.day===32)key=String(f.mahinHomeReport??'unknown_safety');
   if(e.caseId==='MAH'&&e.day===51)key=String(f.mahinCurrentWeek??'mixed_current_week');
   if(v[key]){reply=typeof v[key]==='string'?v[key]:v[key].reply;branch=`${branch}/reply:${key}`;}
  }
  return {...c,reply};
 });
 return {turn:t,branch};
}

function turnFrame(e:P4Encounter,input:Raw,ctx:P4DialogueContext,f:Facts):P4Frame {
 if(e.caseId==='FAR'&&e.day===44&&input.id.endsWith('Q01')&&f.lastActualDay!==30&&f.lastActualDay!==37){
  const v=e.raw.entryVariants.unknown;
  return exchange(input.id,v.therapistText,v.patientText,'previous:unverified','continuity');
 }
 if(input.guard==='prior_practice_performed_with_consent'&&f.practicePartial===true){
  const owner=e.raw.turns.find((t:Raw)=>t.practiceFlow)?.practiceFlow.branches.stopped;
  if(owner)return exchange(input.id,owner.therapistText,owner.patientText,'practice:partial','practice-reflection');
 }
 const {turn:t,branch}=resolveTurn(e,input,ctx,f);
 if(t.kind==='exchange')return {...exchange(input.id,t.therapistText??'',t.patientText??'',branch,t.phase??'exchange'),followup:t.followup};
 const choices:P4Choice[]=t.choices.map((raw:Raw)=>{
  const c=choice(raw,branch,ctx.entryStatus);const fx:Facts={};
  if(e.caseId==='NIM'&&e.raw.practice?.consentNode===input.id){fx.practiceConsent=c.quality==='appropriate';fx.practicePerformed=false;}
  if(raw.executionOutcome){
   fx.practicePerformed=false;fx.actualERPMinutes=0;
   if(raw.executionOutcome==='performed_if_current_consent'&&f.practiceConsent===true&&f.practiceStopped!==true){c.reply='';fx.practiceActionProposed=true;fx.practiceCandidateMinutes=raw.actualERPMinutes;}
  }
  if(e.caseId==='ROZ'&&e.day===8&&input.id.endsWith('Q03')){fx.practiceConsent=c.quality==='appropriate';fx.practicePerformed=false;}
  if(e.caseId==='ROZ'&&e.day===8&&input.id.endsWith('Q04')){fx.practicePerformed=f.practiceConsent===true&&c.quality==='appropriate';fx.practiceStarted=fx.practicePerformed;}
  if(e.caseId==='FAR'&&e.day===22&&input.id.endsWith('Q05')&&branch==='medical:reviewed-activity')fx.currentActivityProposalAccepted=c.quality==='appropriate';
  if(e.caseId==='FAR'&&e.day===22&&input.id.endsWith('Q07')&&branch==='medical:reviewed-activity'&&c.quality==='appropriate')fx.activityAgreement='FAR-D22-entrance';
  if(e.caseId==='FAR'&&e.day===44&&input.id.endsWith('Q08')&&c.quality==='appropriate')fx.agreementKind='observe_guarantee_role_and_function';
  c.effects=fx;return c;
 });
 return {id:input.id,turnId:input.id,kind:'decision',phase:t.phase??'clinical_work',therapistText:'',cue:t.cue??'',choices:shuffled(choices,`${ctx.seed}:${input.id}:${branch}`),branchId:branch};
}

function taskFrame(e:P4Encounter,f:Facts):P4Frame {
 const raw=e.raw.taskAgreement;const variants=raw?.outcomes;
 const declined=e.raw.exit?.consentVariants?.declined;const modify=e.raw.exit?.consentVariants?.modify;
 let proposal=taskProposal(e).replace(/^فقط در شاخه پذیرفته‌شده:\s*/,'').replace(/؛\s*intake.*$/,'');
 if(e.caseId==='FAR'&&e.day===30)proposal='هدف و فاصله پیگیری را با هم مشخص کنیم؛ برای مرور بعد، تجربه واقعی و سؤال‌های باقی را همراه بیاورید.';
 if(e.caseId==='FAR'&&e.day===22&&f.currentActivityProposalAccepted===true)proposal=p4Authored.FAR.sessions.find((s:Raw)=>s.day===37).activityProgression.stages[0].description;
 return control(`${e.id}-TASK-AGREEMENT`,`${raw?.prompt??'برای فاصله تا دیدار بعد درباره این پیشنهاد با هم تصمیم بگیریم؛ اگر مناسب نیست، تردید یا تغییر موردنظرتان را می‌شنوم.'}\n${proposal}`,[
  {key:'accepted',text:'برنامه محدود را با رضایت مراجع ثبت کنیم',reply:variants?.accepted?.patientText??'این پیشنهاد را برای فاصله تا دیدار بعد می‌پذیرم؛ اگر دشوار بود همان را توضیح می‌دهم.',effects:{taskStatus:'agreed',taskText:proposal}},
  {key:'modify',text:'هنوز نیاز به تغییر و روشن‌شدن دارد',reply:variants?.modify?.patientText??modify?.patient??'می‌خواهم مقدار یا شرایط برنامه را تغییر بدهیم.',followup:variants?.modify?.therapistText??modify?.therapist,effects:{taskStatus:'pending',taskText:taskProposal(e)}},
  {key:'declined',text:'نپذیرفتن برنامه را محترم بشماریم',reply:variants?.declined?.patientText??declined?.patient??'هنوز برای این برنامه آماده نیستم؛ می‌خواهم درباره مانعش حرف بزنیم.',followup:variants?.declined?.therapistText??declined?.therapist,effects:{taskStatus:'declined',taskText:taskProposal(e)}},
 ],'task-agreement');
}

function nextInterval(e:P4Encounter):number {
 const next=p4Encounters.find(n=>n.caseId===e.caseId&&n.day>e.day);
 return next?next.day-e.day:e.caseId==='ARA'||e.caseId==='ROZ'?14:7;
}

/** Frames are expanded in sequence; only earlier frozen answers may affect later frames. */
export function p4Frames(e:P4Encounter,ctx:P4DialogueContext):P4Frame[] {
 const frames:P4Frame[]=[];const f:Facts={...ctx.facts};
 const add=(frame:P4Frame)=>{frames.push(frame);const answer=selected(ctx,frame.id);if(answer)Object.assign(f,answer.effects??{});return answer;};
 let taskAdded=false;
 if(ctx.facts.newConcerningChange===true||ctx.facts.currentSafetyConcern===true){
  const medical=ctx.facts.newConcerningChange===true;
  add(exchange(`${e.id}-CURRENT-CHANGE`, 'پیش از ادامه برنامه قبلی، همین تغییر تازه را روشن می‌کنیم و پیگیری متناسب را با مسئول مرکز هماهنگ می‌کنیم.',medical?'این بار حالم با قبل فرق دارد؛ می‌خواهم اول همین را بگویم.':'می‌خواهم قبل از ادامه درباره نگرانی فعلی‌ام حرف بزنیم.','current-change','care-coordination'));
  add(control(`${e.id}-DEPENDENT-WORK-PAUSE`,'برنامه وابسته به بررسی وضعیت فعلی، تا روشن‌شدن مسیر ادامه پیدا نمی‌کند.',[
   {key:'coordinate',text:'ثبت تغییر و هماهنگی بررسی فعلی',reply:'',effects:{careExit:medical?'paused_medical':'paused_safety',appointmentAgreed:false,dependentWorkPaused:true}},
  ],'care-coordination'));
  return frames;
 }
 for(const input of e.raw.turns as Raw[]){
  if(input.incidentVariants&&ctx.privacy?.completedAt&&!ctx.privacy.patientInformed){
   const text=p4PrivacyNotification(ctx.privacy);
   add(exchange(`${e.id}-PRIVACY-NOTIFICATION`,text,'','privacy:notification','privacy-notification',{patientInformed:true,mahinHomeReport:'not_yet_discussed_at_home'}));
  }
  if((input.id.endsWith('SUMMARY')||input.id.endsWith('CLOSE')||input.guard==='after_taskAgreement')&&!taskAdded){
   const a=add(taskFrame(e,f));taskAdded=true;
   if(a?.effects?.controlFollowup)add(exchange(`${e.id}-TASK-FOLLOWUP`,String(a.effects.controlFollowup),'','agreement-followup','task-agreement'));
  }
  // Nima's entry contract has an additional authored exchange before its historical bridge.
  if(e.caseId==='NIM'&&input.id.endsWith('BRIDGE')){const v=e.raw.entryVariants[ctx.entryStatus];add(exchange(`${e.id}-ENTRY`,v.therapist,v.patient,`entry:${ctx.entryStatus}`,'continuity'));}
  if(e.caseId==='NIM'&&e.raw.practice?.executionNode===input.id&&f.practiceConsent===true){
   const stop=e.raw.practice.consentVariants.stop;
   const a=add(control(`${input.id}-READINESS`,'آمادگی و حق توقف را پیش از اجرا دوباره روشن کنیم.',[
    {key:'continue',text:'در همین محدوده ادامه دهیم',reply:'',effects:{practiceConsent:true,practiceStopped:false}},
    {key:'stop',text:'درخواست توقف را رعایت کنیم',reply:stop.patient,followup:stop.therapist,effects:{practiceConsent:false,practiceStopped:true,practicePerformed:false,actualERPMinutes:0}},
   ],'practice-readiness'));
   if(a?.effects?.controlFollowup)add(exchange(`${input.id}-STOP-FOLLOWUP`,String(a.effects.controlFollowup),'','practice:stopped','practice-reflection'));
  }
  if(e.caseId==='ROZ'&&e.day===8&&input.id.endsWith('Q04')&&f.practiceConsent===true){add(control(`${input.id}-READINESS`,'اختیار مکث یا توقف در همین نقش‌آفرینی حفظ می‌شود.',[
   {key:'continue',text:'با رضایت فعلی نقش‌آفرینی را ادامه دهیم',reply:'',effects:{practiceConsent:true,practiceStopped:false}},
   {key:'stop',text:'فعلاً نقش‌آفرینی را متوقف کنیم',reply:'',effects:{practiceConsent:false,practiceStopped:true,practicePerformed:false}},
  ],'practice-readiness'));}
  if(input.medicalReportVariants){
   const key=f.newConcerningChange===true?'new_concerning_change':f.medicalReceiptReviewed===true?'received_reviewed':'not_received';
   const v=input.medicalReportVariants[key];add(exchange(`${input.id}-MEDICAL`,v.cue,v.patientText,`medical:${key}`,'medical-update',{noNewConcerningChange:key!=='new_concerning_change'}));
  }
  if(e.raw.conditionalMedicalUpdate&&input.id.endsWith('AGENDA')&&(f.newMedicalReceiptSinceLastContact===true||f.medicalFollowupDueNow===true||f.newConcerningChange===true)){
   const key=f.newConcerningChange===true?'new_concerning_change':f.medicalReceiptReviewed===true?'received_reviewed':'not_received';const v=e.raw.conditionalMedicalUpdate.variants[key];add(exchange(`${e.id}-MEDICAL-UPDATE`,v.cue,v.patientText,`medical:${key}`,'medical-update'));
  }
  const frame=turnFrame(e,input,ctx,f);const answer=add(frame);
  if(input.incidentVariants&&e.raw.treatmentContinuationConsent){
   const a=add(control(`${e.id}-CONTINUATION-PREFERENCE`,e.raw.treatmentContinuationConsent.offer,[
    {key:'continue',text:'با ترجیح مراجع، گفت‌وگوی درمانی ادامه پیدا کند',reply:'',effects:{continuationPaused:false,transferRequested:false}},
    {key:'pause',text:'درخواست مکث برای تصمیم‌گیری را ثبت کنیم',reply:'می‌خواهم اول سؤال‌هایم را بپرسم و بعد تصمیم بگیرم.',effects:{continuationPaused:true,appointmentAgreed:false}},
    {key:'transfer',text:'درخواست هماهنگی با درمانگر دیگر را ثبت کنیم',reply:'',effects:{transferRequested:true,appointmentAgreed:false,careExit:'transfer_pending'}},
   ],'care-preference'));
   if(a&&(f.continuationPaused===true||f.transferRequested===true)){
    add(exchange(`${e.id}-PREFERENCE-CLOSE`,'می‌توانید درباره ادامه اینجا، مکث یا درمانگر دیگر تصمیم بگیرید؛ برای عذرخواهی‌کردن ما لازم نیست زود از نگرانی‌تان بگذرید.','می‌خواهم اول سؤال‌هایم را بپرسم و بعد تصمیم بگیرم.','privacy:care-preference','care-coordination'));
    return frames;
   }
  }
  if(e.caseId==='NIM'&&e.raw.practice?.executionNode===input.id&&answer?.effects?.practiceActionProposed===true){
   const rawChoice=input.choices.find((c:Raw)=>c.id===answer.choiceId);const stop=e.raw.practice.consentVariants.stop;
   add(exchange(`${input.id}-START`,answer.therapistText,'','practice:started','practice-action',{practiceStarted:true}));
   const a=add(control(`${input.id}-ACTION`,'فقط همین جزء پذیرفته‌شده را انجام می‌دهیم؛ توقف همچنان ممکن است.',[
    {key:'perform',text:'پایان همین اجرای محدود و شنیدن تجربه مراجع',reply:'',effects:{practicePerformed:true,actualERPMinutes:rawChoice.actualERPMinutes}},
    {key:'stop',text:'درخواست توقف در طول تمرین را رعایت کنیم',reply:stop.patient,followup:stop.therapist,effects:{practicePerformed:false,practicePartial:true,actualERPMinutes:0,practiceMinutesUnknown:true,practiceStopped:true}},
   ],'practice-action'));
   if(a?.effects?.practicePerformed===true)add(exchange(`${input.id}-REPORT`,'در همین مقدار چه تجربه‌ای داشتید؟',rawChoice.reply,'practice:performed','practice-report'));
   if(a?.effects?.controlFollowup)add(exchange(`${input.id}-STOP-REVIEW`,String(a.effects.controlFollowup),'','practice:partial','practice-reflection'));
  }
  if(input.practiceFlow&&answer?.quality==='appropriate'){
   const flow=input.practiceFlow;const branches=flow.branches;
   const consent=add(control(flow.id,flow.offer,[
    {key:'accepted',text:'با رضایت مراجع، محدوده تمرین را نگه داریم',reply:branches.accepted.patientText,effects:{practiceConsent:true,practicePerformed:false,practiceStarted:false}},
    {key:'declined',text:'امروز تمرین نکنیم و نگرانی او را بشنویم',reply:branches.declined.patientText,followup:branches.declined.therapistText,effects:{practiceConsent:false,practicePerformed:false,practiceStarted:false}},
   ],'practice-consent'));
   if(consent?.effects?.controlFollowup)add(exchange(`${flow.id}-DECLINED`,String(consent.effects.controlFollowup),'','practice:declined','practice-reflection'));
   if(f.practiceConsent===true){
    add(exchange(`${flow.id}-START`,branches.accepted.action,'','practice:started','practice-action',{practiceStarted:true}));
    const action=add(control(`${flow.id}-ACTION`,'تجربه همین بخش محدود را مرور کنیم؛ اگر درخواست توقف دارد، همان‌جا مکث می‌کنیم.',[
     {key:'perform',text:'همین بخش محدود را انجام دهیم',reply:'',effects:{practiceStarted:true,practicePerformed:true}},
     {key:'stop',text:'درخواست مکث را رعایت کنیم',reply:branches.stopped.patientText,followup:branches.stopped.therapistText,effects:{practicePerformed:false,practicePartial:true,practiceStopped:true,practiceMinutesUnknown:true}},
    ],'practice-action'));
    if(action?.effects?.practicePerformed===true)add(exchange(`${flow.id}-REPORT`,branches.accepted.postActionPrompt,branches.accepted.patientTextAfterAction,'practice:performed','practice-report',{practicePerformed:true}));
    if(action?.effects?.controlFollowup)add(exchange(`${flow.id}-STOP`,String(action.effects.controlFollowup),'','practice:stopped','practice-reflection'));
   }
  }
  // Explicitly allow declining or changing an already offered Nima practice before execution.
  if(e.caseId==='NIM'&&e.raw.practice?.consentNode===input.id&&answer?.quality==='appropriate'){
   const v=e.raw.practice.consentVariants;
   const a=add(control(`${input.id}-CONFIRM`,'پیش از شروع، رضایت و اندازه همین تمرین را روشن نگه داریم.',[
    {key:'accepted',text:'رضایت برای همین محدوده برقرار است',reply:answer.patientText,effects:{practiceConsent:true,practicePerformed:false}},
    {key:'declined',text:'امروز اجرا نکنیم',reply:v.declined.patient,followup:v.declined.therapist,effects:{practiceConsent:false,practicePerformed:false}},
    {key:'modify',text:'ابتدا اندازه تمرین را بازبینی کنیم',reply:v.modify.patient,followup:v.modify.therapist,effects:{practiceConsent:false,practicePerformed:false,practicePending:true}},
   ],'practice-consent'));
   if(a?.effects?.controlFollowup)add(exchange(`${input.id}-CONSENT-FOLLOWUP`,String(a.effects.controlFollowup),'','practice:consent-followup','practice-reflection'));
  }
 }
 if(!taskAdded)add(taskFrame(e,f));
 const interval=nextInterval(e);
 if(e.caseId==='FAR'&&e.day===3){add(control(`${e.id}-MEDICAL-REQUEST`,'درباره پیگیری سلامت، محدوده رضایت برای دریافت خلاصه مرتبط را روشن کنیم.',[
  {key:'request',text:'با رضایت محدود، درخواست خلاصه مرتبط را ثبت کنیم',reply:'خلاصه مرتبط با همین بررسی را می‌توانید دریافت کنید.',effects:{medicalRequestConsent:true,medicalRequestLogged:true}},
  {key:'decline',text:'فعلاً درخواست ارسال نشود',reply:'فعلاً می‌خواهم خودم پیگیری کنم و درباره انتقال اطلاعات بعداً تصمیم بگیرم.',effects:{medicalRequestConsent:false,medicalRequestLogged:false}},
 ],'medical-consent'));}
 if(e.caseId==='SHI'&&e.day===33){add(control(`${e.id}-REFERRAL-CONSENT`,'پیش از هر درخواست به همکار دیگر، ترجیح و رضایت شما روشن باشد.',[
  {key:'request',text:'با رضایت مراجع، درخواست بررسی تخصصی را ثبت کنیم',reply:'می‌خواهم درباره این بررسی بیشتر بدانم؛ خلاصه مرتبط را می‌توانید برای هماهنگی بفرستید.',effects:{shivaReferralStatus:'unanswered'}},
  {key:'pending',text:'هنوز تصمیم نگرفته؛ درخواست ارسال نکنیم',reply:'اول می‌خواهم بدانم آن بررسی چه کمکی می‌کند.',effects:{shivaReferralStatus:'declined'}},
 ],'referral-consent'));}
 const appointmentOptions:Parameters<typeof control>[2]=[
  {key:'agreed',text:`قرار بعد را برای ${interval.toLocaleString('fa-IR')} روز دیگر هماهنگ کنیم`,reply:'این زمان برایم مناسب است؛ اگر شرایط عوض شد برای هماهنگی تماس می‌گیرم.',effects:{appointmentAgreed:true,intervalDays:interval}},
  {key:'pending',text:'زمان هنوز قطعی نیست؛ برای هماهنگی پیگیری شود',reply:'هنوز نمی‌توانم زمان را قطعی کنم؛ برای هماهنگی با پذیرش تماس می‌گیرم.',effects:{appointmentAgreed:false}},
 ];
 if(e.caseId==='FAR'&&[30,44].includes(e.day)&&ctx.caseState.status==='spaced_review')appointmentOptions.unshift({key:'fortnightly',text:'برنامه دوهفته‌ایِ مشترک را ادامه دهیم',reply:'این فاصله را می‌پذیرم؛ اگر شرایط عوض شد برای مرور نزدیک‌تر تماس می‌گیرم.',effects:{appointmentAgreed:true,intervalDays:14}});
 add(control(`${e.id}-NEXT-APPOINTMENT`,'زمان پیگیری را پیش از پایان با هم روشن کنیم.',appointmentOptions,'continuation-agreement'));
 return frames;
}

export function p4Answer(frame:P4Frame,selectedChoice?:P4Choice):P4Answer {
 if(frame.kind==='decision'&&(!selectedChoice||!frame.choices.some(c=>c.id===selectedChoice.id)))throw new Error('A displayed choice is required.');
 const c=selectedChoice;
 return {frameId:frame.id,turnId:frame.turnId,choiceId:c?.id,phase:frame.phase,cue:frame.cue,therapistText:c?.text??frame.therapistText,patientText:c?.reply??frame.cue,followup:frame.followup,quality:c?.quality,reason:c?.reason??'',alternative:c?.alternative??'',branchId:c?.branchId??frame.branchId,effects:{...frame.effects,...c?.effects},at:new Date().toISOString()};
}

export function p4Agreement(e:P4Encounter,draft:P4Draft):P4TaskAgreement {
 const f=allFacts(draft);const status=f.taskStatus==='agreed'?'agreed':f.taskStatus==='declined'?'declined':f.taskStatus==='pending'?'pending':'unknown';
 return {status,text:String(f.taskText??taskProposal(e)),sourceId:`${e.id}-TASK-AGREEMENT`};
}

export function p4CareAfter(e:P4Encounter,draft:P4Draft,previous:P4CaseState):P4CaseState {
 const f=allFacts(draft);const agreed=f.appointmentAgreed===true;const interval=typeof f.intervalDays==='number'?f.intervalDays:undefined;
 const nextDue=agreed&&interval?e.day+interval:undefined;
 const status=f.careExit==='paused_medical'||f.careExit==='paused_safety'||f.careExit==='transfer_pending'?f.careExit:previous.status==='disengaged_outcome_unknown'||previous.status==='unknown_legacy'?'active_targeted':previous.status;
 return {...previous,status,agreement:p4Agreement(e,draft),lastEncounterId:e.id,appointmentAgreed:agreed,continuationPaused:f.continuationPaused===true,transferRequested:f.transferRequested===true,
  intervalDays:agreed?interval:undefined,nextDueDay:nextDue,nextChapterDueDay:nextDue&&nextDue>56?nextDue-56:undefined,
  reason:agreed?'زمان پیگیری با مراجع هماهنگ شد.':'زمان پیگیری هنوز قطعی نیست؛ پذیرش باید هماهنگی را پیگیری کند.'};
}
