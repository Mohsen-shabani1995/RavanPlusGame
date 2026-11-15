import { useGameStore } from './state/useGameStore';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoDraft, phaseTwoLatestAgreement } from './phaseTwoClinicalRuntime';
import { probationEncounters } from './phaseOneData';
import { getNiloufarClosure } from './phaseTwoNiloufarClosure';
import { latestRecord } from './deskModel';
import { getKamranRecovery } from './phaseTwoKamranRecovery';
import type { P3History, P3Note, P3Source } from './phaseThreeTypes';
import type { ClinicalNoteDraft } from './types';
const convert = (n:ClinicalNoteDraft):P3Note=>({report:n.clientReport,understanding:`${n.therapistObservation}\n${n.provisionalUnderstanding}`,remaining:n.unknowns,nextPlan:n.nextPlan});
export function makeP3Source(fixture:boolean):P3Source {
 const s=useGameStore.getState();
 const history:P3History[]=[];
 if(fixture){
  for(const e of phaseTwoEncounters){const note=phaseTwoDraft(e,e.nodes.map(n=>n.choices.findIndex(c=>c.preferred)),[]);history.push({id:e.id,client:e.client,label:`ماه دوم · جلسه ${e.session} · نمونه فرضی برای بررسی`,note:convert(note),fixture:true});}
 }else{
  if(s.clinicalNoteSubmitted)history.push({id:'P1-NIL-01',client:'نیلوفر',label:'ماه اول · جلسه ۱',note:convert(latestRecord(s.desk,'P1-NIL-01',s.clinicalNoteDraft)),fixture:false});
  for(const a of s.probationAttempts){const e=probationEncounters.find(e=>e.id===a.encounterId);if(e&&!history.some(h=>h.id===e.id))history.push({id:e.id,client:e.client,label:`ماه اول · جلسه ${e.session}`,note:convert(latestRecord(s.desk,e.id,a.record)),fixture:false});}
  for(const a of s.phaseTwoAttempts){const e=phaseTwoEncounters.find(e=>e.id===a.encounterId);if(e)history.push({id:e.id,client:e.client,label:`ماه دوم · جلسه ${e.session}`,note:convert(latestRecord(s.desk,e.id,a.record)),fixture:false});}
 }
 const closure=getNiloufarClosure(s.phaseTwoAttempts,s.desk.quickNotes);
 const kamranRecovery=getKamranRecovery(s.phaseTwoAttempts,s.phaseTwoSupervisions,s.desk.quickNotes);
 const agreement:Record<string,boolean>={};
 for(const name of ['آرش','روژان','فرهاد','شیوا'])agreement[name]=fixture||phaseTwoLatestAgreement(name,s.phaseTwoAttempts)?.status==='agreed';
 return {id:fixture?'review-fictional-r223':s.phaseTwoAttempts[0]?.completedAt??'missing-source',
 name:fixture?'درمانگر آزمایشی':s.resumeDraft.fullName||'همکار روان پلاس',gender:s.avatarDraft.gender==='man'?'man':'woman',history,agreement,
 niloufar:fixture||closure?.outcome==='limited-ending'?'پایان مشترک هدف درمان در فصل دوم ثبت شده؛ پرونده فقط برای سابقه و راه بازگشت حفظ است.':'پایان فصل دوم هنوز نیازمند تکمیل است؛ به فهرست جلسات فصل سوم اضافه نمی‌شود. مسئول روشن‌کردن ادامه حمایت، مرکز و دکتر شعبانی‌اند.',
 kamran:kamranRecovery?'رضایت تازه و پذیرش ادامه توسط دکتر شعبانی ثبت شده است؛ نوبت هماهنگ‌شده ماه سوم، روز کاری اول ساعت۱۰ است. پذیرفته‌شدن نوبت به معنی انجام جلسه نیست؛ این جلسه متعلق به برنامه دکتر شعبانی است.':fixture?'تحویل به دکتر شعبانی؛ هماهنگی نوبت با پذیرش. نتیجه درمان به بازیکن نسبت داده نمی‌شود.':'وضعیت تحویل کامران مطابق فصل دوم حفظ است؛ نوبت و دریافت پرونده باید در مرکز پیگیری شوند.',
 inheritedSkills:fixture?['ثبت پرونده تحت سوپرویژن','مرور هدف و برنامه مشترک']:s.earnedResumeSkills};
}
export function canEnterP3() {const s=useGameStore.getState();return s.phaseTwoMonthReviewCompleted;}
