import { useGameStore } from '../state/useGameStore';
import { phaseTwoEncounters } from '../phaseTwoData.generated';
import { phaseTwoDraft, phaseTwoLatestAgreement } from '../phaseTwoClinicalRuntime';
import { probationEncounters } from '../phaseOneData';
import { getNiloufarClosure } from '../phaseTwoNiloufarClosure';
import { latestRecord } from '../deskModel';
import { getKamranRecovery } from '../phaseTwoKamranRecovery';
import type { P3History, P3Note, P3Save, P3Source } from './phaseThreeTypes';
import type { ClinicalNoteDraft } from '../types';
const convert = (n:ClinicalNoteDraft):P3Note=>({report:n.clientReport,understanding:`${n.therapistObservation}\n${n.provisionalUnderstanding}`,remaining:n.unknowns,nextPlan:n.nextPlan});
export function makeP3Source(fixture:boolean):P3Source {
 const s=useGameStore.getState();
 const reviewSource=fixture||s.phaseTwoUsesTestFixture;
 const history:P3History[]=[];
 if(fixture){
  for(const e of phaseTwoEncounters){const note=phaseTwoDraft(e,e.nodes.map(n=>n.choices.findIndex(c=>c.preferred)),[]);history.push({id:e.id,client:e.client,label:`ماه دوم · جلسه ${e.session} · نمونه فرضی برای بررسی`,note:convert(note),fixture:true});}
 }else{
  if(s.clinicalNoteSubmitted)history.push({id:'P1-NIL-01',client:'نیلوفر',label:'ماه اول · جلسه ۱',note:convert(latestRecord(s.desk,'P1-NIL-01',s.clinicalNoteDraft)),fixture:false});
  for(const a of s.probationAttempts){const e=probationEncounters.find(e=>e.id===a.encounterId);if(e&&!history.some(h=>h.id===e.id))history.push({id:e.id,client:e.client,label:`ماه اول · جلسه ${e.session}`,note:convert(latestRecord(s.desk,e.id,a.record)),fixture:false});}
  for(const a of s.phaseTwoAttempts){const e=phaseTwoEncounters.find(e=>e.id===a.encounterId);if(e)history.push({id:e.id,client:e.client,label:`ماه دوم · جلسه ${e.session}`,note:convert(latestRecord(s.desk,e.id,a.record)),fixture:false});}
  // Carry the player's actual per-case supervision notes alongside session notes.
  // These are authored by the player; they do not become an inferred agreement.
  for(const review of s.phaseTwoSupervisions){
   const cases=new Map(phaseTwoEncounters.filter(e=>e.week===review.week).map(e=>[e.caseId,e.client]));
   for(const [caseId,client] of cases){
    const text=s.desk.quickNotes[`p2-supervision-w${review.week}-${caseId}`];
    if(text?.trim())history.push({id:`P2-SUP-W${review.week}-${caseId}`,client,label:`ماه دوم · سوپرویژن هفته ${review.week} · یادداشت من برای ${client}`,
     note:{report:text,understanding:'یادداشت خود بازیکن از سوپرویژن؛ نتیجه درمان یا رضایت تازه مراجع محسوب نمی‌شود.',remaining:'',nextPlan:''},fixture:false});
   }
  }
  for(const item of s.desk.addenda){
   const latest=item.revisions.at(-1);
   if(latest?.text.trim())history.push({id:`PRIOR-ADDENDUM-${item.id}`,client:item.client,label:`یادداشت تکمیلی پرونده · ${item.encounterId}`,
    note:{report:latest.text,understanding:'آخرین نسخه یادداشت تکمیلی بازیکن؛ سابقه و نسخه‌های پیشین در فصل‌های قبلی محفوظ است.',remaining:'',nextPlan:''},fixture:false});
  }
 }
 const closure=getNiloufarClosure(s.phaseTwoAttempts,s.desk.quickNotes);
 const kamranRecovery=getKamranRecovery(s.phaseTwoAttempts,s.phaseTwoSupervisions,s.desk.quickNotes);
 if(!fixture&&closure)history.push({id:'P2-NIL-ACTUAL-CLOSURE',client:'نیلوفر',label:closure.outcome==='limited-ending'?'ماه دوم · جمع‌بندی مشترک پایان هدف درمان':'ماه دوم · تصمیم واقعی برای ادامه حمایت',
  note:{report:`درمانگر: ${closure.therapistLine}\nنیلوفر: ${closure.patientReply}`,understanding:closure.note,remaining:'این جمع‌بندی به گفت‌وگوی ثبت‌شده فصل دوم تعلق دارد؛ جلسه تازه‌ای در فصل سوم نیست.',nextPlan:closure.patientReply},fixture:false});
 if(!fixture&&kamranRecovery)history.push({id:'P2-KAM-ACTUAL-SUPPORT-REVIEW',client:'کامران',label:'ماه دوم · رضایت تازه و هماهنگی تحویل مراقبت',
  note:{report:`پاسخ ثبت‌شده کامران: ${kamranRecovery.consentReply}`,understanding:kamranRecovery.note,remaining:'نوبت پذیرفته شده ولی هنوز برگزار نشده است؛ دریافت خلاصه، دریافت درمان نیست.',nextPlan:`دکتر محسن شعبانی · روز کاری ${kamranRecovery.appointment.storyDay} ماه ${kamranRecovery.appointment.chapter} · ساعت ${kamranRecovery.appointment.time}؛ پیگیری هماهنگی با مرکز.`},fixture:false});
 const agreement:Record<string,boolean>={};
 for(const name of ['آرش','روژان','فرهاد','شیوا'])agreement[name]=fixture||phaseTwoLatestAgreement(name,s.phaseTwoAttempts)?.status==='agreed';
 return {id:fixture?'review-fictional-r223':`${reviewSource?'inherited-review:':''}${s.phaseTwoAttempts[0]?.completedAt??'missing-source'}`,reviewSource,
 name:fixture?'درمانگر آزمایشی':s.resumeDraft.fullName||'همکار روان پلاس',gender:s.avatarDraft.gender==='man'?'man':'woman',history:history.map(h=>({...h,fixture:reviewSource})),agreement,
 niloufar:fixture||closure?.outcome==='limited-ending'?'پایان مشترک هدف درمان در فصل دوم ثبت شده؛ پرونده فقط برای سابقه و راه بازگشت حفظ است.':'پایان فصل دوم هنوز نیازمند تکمیل است؛ به فهرست جلسات فصل سوم اضافه نمی‌شود. مسئول روشن‌کردن ادامه حمایت، مرکز و دکتر شعبانی‌اند.',
 kamran:!fixture&&kamranRecovery?'رضایت تازه و پذیرش ادامه توسط دکتر شعبانی ثبت شده است؛ نوبت هماهنگ‌شده ماه سوم، روز کاری اول ساعت۱۰ است. پذیرفته‌شدن نوبت به معنی انجام جلسه نیست؛ این جلسه متعلق به برنامه دکتر شعبانی است.':fixture?'تحویل به دکتر شعبانی؛ هماهنگی نوبت با پذیرش. نتیجه درمان به بازیکن نسبت داده نمی‌شود.':'وضعیت تحویل کامران مطابق فصل دوم حفظ است؛ نوبت و دریافت پرونده باید در مرکز پیگیری شوند.',
 inheritedSkills:fixture?['ثبت پرونده تحت سوپرویژن','مرور هدف و برنامه مشترک']:[...s.earnedResumeSkills]};
}
// Refresh changed P2 records without rewriting already-spoken P3 branches. A draft,
// including its initial chart, fixes the inherited agreement baseline for this run.
export function reconcileP3Source(save:P3Save,fresh:P3Source):P3Save {
 const origin=(source:P3Source)=>source.id==='review-fictional-r223'?'standalone-review':(source.reviewSource??source.id.startsWith('inherited-review:'))?'inherited-review':'normal';
 if(save.source.id!==fresh.id||origin(save.source)!==origin(fresh))return save;
 const started=save.attempts.length>0||Object.keys(save.drafts).length>0;
 const source: P3Source={...structuredClone(fresh),agreement:structuredClone(started?save.source.agreement:fresh.agreement)};
 return JSON.stringify(source)===JSON.stringify(save.source)?save:{...save,source};
}
export function canEnterP3() {const s=useGameStore.getState();return s.phaseTwoMonthReviewCompleted;}
