import { useGameStore } from './state/useGameStore';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoDraft, phaseTwoLatestAgreement, phaseTwoEncounterForAnswers } from './phaseTwoClinicalRuntime';
import { probationEncounters } from './phaseOneData';
import { getNiloufarClosure } from './phaseTwoNiloufarClosure';
import { latestRecord } from './deskModel';
import { getKamranRecovery } from './phaseTwoKamranRecovery';
import { buildP3PriorFinance } from './phaseThreeFinance';
import type { P3History, P3Note, P3Save, P3Source, P3InheritedReview, P3GrowthNote } from './phaseThreeTypes';
import type { ClinicalNoteDraft } from './types';
const convert = (n:ClinicalNoteDraft):P3Note=>({report:n.clientReport,understanding:`${n.therapistObservation}\n${n.provisionalUnderstanding}`,remaining:n.unknowns,nextPlan:n.nextPlan});
// R083 established the end-of-P2 handoff; R094 names Shabani as the receiving
// clinician. These branches describe coordination, never unobserved treatment.
export const p3KamranOpening = {
 coordinated:'کامران در ماه دوم دو جلسه ارزیابی با تو داشت. برای ادامه بررسی الگوی تعارض و واکنش‌هایش، با رضایت خودش به من، دکتر شعبانی، ارجاع شد. خلاصه‌ای را که با او مرور کرده‌اید دریافت کرده‌ام؛ خواسته‌اش درباره تماس‌نگرفتن با شریکش هم محفوظ است. پذیرش نوبت روز کاری اول این ماه، ساعت ۱۰ را با او هماهنگ کرده است. در آن دیدار، ادامه درمان مناسب را با خودش مشخص می‌کنم. پس در برنامه جلسات تو در این ماه نیست؛ یادداشت‌های قبلی‌ات در پرونده‌اش می‌ماند و من و مرکز پیگیری‌اش می‌کنیم.',
 review:'کامران در ماه دوم دو جلسه ارزیابی با تو داشت. در پایان همان ماه، برای ادامه بررسی الگوی تعارض و واکنش‌هایش، مسیر ارجاع او به من، دکتر شعبانی، تعیین شد. من ادامه ارزیابی و هماهنگی درمان مناسب را پیگیری می‌کنم و پذیرش نوبت بعد را با خودش هماهنگ می‌کند. بنابراین در برنامه جلسات تو در این ماه نیست؛ پرونده و یادداشت‌های دو جلسه قبلی او محفوظ می‌ماند. این ارجاع به معنی تمام‌شدن درمانش نیست.',
 pending:'در پایان ماه دوم قرار شد کامران پس از دو جلسه ارزیابی با تو، برای ادامه بررسی الگوی تعارض و واکنش‌هایش به من، دکتر شعبانی، ارجاع شود. هماهنگی هنوز کامل نشده است: باید با خودش درباره خلاصه پرونده و رضایتش برای انتقال آن توافق کنیم و پذیرش نوبت بعد را مشخص کند. من و مرکز این قدم‌ها را پیگیری می‌کنیم تا بدون برنامه نماند. فعلاً در برنامه جلسات این ماه تو نیست؛ سابقه کار تو در پرونده‌اش محفوظ است.'
} as const;
const priorKamranOpening = new Map<string,string>([
 ['کامران ادامه ارزیابی و درمانش را با من خواهد داشت. خلاصه‌ای را که با خودش مرور کرده‌اید و رضایت تازه‌اش را دریافت کرده‌ام؛ خواسته‌اش درباره تماس‌نگرفتن با شریکش هم حفظ می‌شود. پذیرش برای روز کاری اول این ماه، ساعت ۱۰ با خود او هماهنگ کرده است. پذیرفته‌شدن نوبت به معنی انجام جلسه نیست؛ بعد از دیدار، نتیجه ادامه کار را در پرونده ثبت می‌کنیم و مسئول پیگیری تا آن زمان من و مرکز هستیم.',p3KamranOpening.coordinated],
 ['کامران برای ادامه کار به من سپرده شده است. پذیرش وقت بعد را با خودش هماهنگ می‌کند و من ادامه ارزیابی و درمان را پیگیری می‌کنم. سابقه کار تو همراه پرونده‌اش می‌ماند؛ هنوز نباید جلسه بعد را انجام‌شده حساب کنیم.',p3KamranOpening.review],
 ['قرار است ادامه ارزیابی کامران را من پیگیری کنم. پیش از دیدار بعد باید رضایت او برای خلاصه پرونده و وقت مراجعه روشن شود؛ پذیرش این هماهنگی را با خودش انجام می‌دهد. تا وقتی این قدم‌ها کامل نشده، تحویل مراقبت را تمام‌شده حساب نمی‌کنیم و مسئول پیگیری من و مرکز هستیم.',p3KamranOpening.pending]
]);
export function clarifyP3KamranOpening(save:P3Save):P3Save {
 const text=priorKamranOpening.get(save.source.kamran);
 return text?{...save,source:{...save.source,kamran:text}}:save;
}
export function makeP3Source(fixture:boolean):P3Source {
 const s=useGameStore.getState();
 const reviewSource=fixture||s.phaseTwoUsesTestFixture;
 const history:P3History[]=[];
 const supervisionHistory:P3InheritedReview[]=[],growthHistory:P3GrowthNote[]=[];
 if(fixture){
  for(const base of phaseTwoEncounters){const e=phaseTwoEncounterForAnswers(base,base.nodes.map(()=>0),phaseTwoEncounterForAnswers(base).nodes.map(n=>n.id),{version:223,previousEncounterId:base.predecessor??null,previousPlan:'agreed'});const note=phaseTwoDraft(e,e.nodes.map(n=>n.choices.findIndex(c=>c.preferred)),[]);history.push({id:e.id,client:e.client,label:`ماه دوم · جلسه ${e.session} · نمونه فرضی برای بررسی`,note:convert(note),fixture:true});}
 }else{
  if(s.clinicalNoteSubmitted)history.push({id:'P1-NIL-01',client:'نیلوفر',label:'ماه اول · جلسه ۱',note:convert(latestRecord(s.desk,'P1-NIL-01',s.clinicalNoteDraft)),fixture:false});
  for(const a of s.probationAttempts){const e=probationEncounters.find(e=>e.id===a.encounterId);if(e&&!history.some(h=>h.id===e.id))history.push({id:e.id,client:e.client,label:`ماه اول · جلسه ${e.session}`,note:convert(latestRecord(s.desk,e.id,a.record)),fixture:false});}
  for(const a of s.phaseTwoAttempts){const e=phaseTwoEncounters.find(e=>e.id===a.encounterId);if(e)history.push({id:e.id,client:e.client,label:`ماه دوم · جلسه ${e.session}`,note:convert(latestRecord(s.desk,e.id,a.record)),fixture:false});}
  // Educational notes remain separate from the client's clinical session record.
  for(const review of s.phaseTwoSupervisions){
   const cases=new Map(phaseTwoEncounters.filter(e=>e.week===review.week).map(e=>[e.caseId,e.client]));
   for(const [caseId,client] of cases){
    const text=s.desk.quickNotes[`p2-supervision-w${review.week}-${caseId}`];
    if(text?.trim())supervisionHistory.push({id:`P2-SUP-W${review.week}-${caseId}`,chapter:2,week:review.week,client,label:`ماه دوم · سوپرویژن هفته ${review.week} · یادداشت من برای ${client}`,text,kind:'case-supervision'});
    const action=s.desk.quickNotes[`p2-learning-w${review.week}-${caseId}`];
    if(action?.trim())supervisionHistory.push({id:`P2-LEARN-W${review.week}-${caseId}`,chapter:2,week:review.week,client,label:`ماه دوم · اقدام یادگیری هفته ${review.week}`,text:action,kind:'case-learning'});
   }
   if(review.growthGoal?.trim())growthHistory.push({id:`P2-GROWTH-W${review.week}`,chapter:2,week:review.week,label:`ماه دوم · هدف رشد هفته ${review.week}`,text:review.growthGoal});
  }
  for(const review of s.weeklySupervisionAttempts){for(const client of new Set(probationEncounters.filter(e=>e.week===review.week).map(e=>e.client))){const text=s.desk.quickNotes[`p1-supervision-w${review.week}-${client}`];if(text?.trim())supervisionHistory.push({id:`P1-SUP-W${review.week}-${client}`,chapter:1,week:review.week,client,label:`ماه اول · سوپرویژن هفته ${review.week}`,text,kind:'case-supervision'});}}
  for(const review of s.weeklySupervisionAttempts)if(review.growthGoal?.trim())growthHistory.push({id:`P1-GROWTH-W${review.week}`,chapter:1,week:review.week,label:`ماه اول · هدف رشد هفته ${review.week}`,text:review.growthGoal});
  if(s.nextChapterGrowthGoal?.trim())growthHistory.push({id:'P1-MONTH-GROWTH',chapter:1,label:'ماه اول · برنامه رشد ماه بعد',text:s.nextChapterGrowthGoal});
  const monthlyGrowth=s.desk.quickNotes['phase2-month-growth'];if(monthlyGrowth?.trim())growthHistory.push({id:'P2-MONTH-GROWTH',chapter:2,label:'ماه دوم · برنامه رشد ماه بعد',text:monthlyGrowth});
  for(const row of history){const personal=s.desk.quickNotes[`p2-note-authored:${row.id}`]??s.desk.quickNotes[row.id];if(personal?.trim())supervisionHistory.push({id:`PERSONAL-${row.id}`,chapter:row.id.startsWith('P1')?1:2,week:([...probationEncounters,...phaseTwoEncounters].find(e=>e.id===row.id)?.week??1),client:row.client,label:`${row.label} · یادداشت شخصی من`,text:personal,kind:'case-learning'});}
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
 const priorFinance=buildP3PriorFinance({ledger:s.desk.ledger,completedP1Ids:[...(s.clinicalNoteSubmitted?['P1-NIL-01']:[]),...s.probationAttempts.map(a=>a.encounterId)],completedP2Ids:s.phaseTwoAttempts.map(a=>a.encounterId),reviewSource,standaloneReview:fixture});
 return {id:fixture?'review-fictional-r223':`${reviewSource?'inherited-review:':''}${s.phaseTwoAttempts[0]?.completedAt??'missing-source'}`,reviewSource,
 name:s.resumeDraft.fullName.trim()||'همکار عزیز',gender:s.avatarDraft.gender==='man'?'man':'woman',history:history.map(h=>({...h,fixture:reviewSource})),supervisionHistory,growthHistory,agreement,priorFinance,
 niloufar:fixture||closure?.outcome==='limited-ending'?'نیلوفر دوره‌ای را که برای کمترشدن بازبینی‌های اضافه و برگشتن به زندگی بعد از کار برنامه‌ریزی کرده بودید، با نتیجه خوبی پشت سر گذاشت. خودش گفت دیگر هر شب گزارش‌ها را باز نمی‌کند و وقت بیشتری با خانواده می‌گذراند. حالا بهتر تشخیص می‌دهد کدام بررسی برای کار لازم است و کدام فقط برای آرام‌شدن تکرار می‌شود. در جلسه آخر، با مرور همین تغییرها و خواسته خودش، پایان مشترک این دوره را ثبت کردید. این به معنی ازبین‌رفتن همه نگرانی‌ها نیست؛ برنامه حفظ دستاوردها و راه بازگشت را دارد و اگر دوباره درگیر شد، می‌تواند از مرکز وقت بگیرد. پرونده و یادداشت‌هایش هم برای همین محفوظ می‌مانند.':closure?.outcome==='continue-care'?'درباره نیلوفر هنوز به نقطه مناسبی برای پایان درمان نرسیده‌ایم. او گفته به کمک بیشتری نیاز دارد و با ادامه حمایت موافق است. من و همکاران مرکز قدم بعد را با خودش هماهنگ می‌کنیم؛ لازم نیست در برنامه این ماه تو جلسه تازه‌ای برای او بگذاریم. سابقه و نیازهای باقی‌مانده‌اش را نگه می‌داریم تا مراقبت قطع نشود.':'درباره نیلوفر، جمع‌بندی نهایی با خود او هنوز نیازمند تکمیل است. بنابراین پایان درمان را اعلام نمی‌کنیم. من و همکاران مرکز این بخش را پیگیری می‌کنیم و با خودش درباره قدم بعد به توافق می‌رسیم؛ فعلاً نوبت تازه‌ای در برنامه این ماه تو ندارد و پرونده‌اش محفوظ می‌ماند.',
 kamran:!fixture&&kamranRecovery?p3KamranOpening.coordinated:fixture?p3KamranOpening.review:p3KamranOpening.pending,
 inheritedSkills:fixture?['ثبت پرونده تحت سوپرویژن','مرور هدف و برنامه مشترک']:[...s.earnedResumeSkills]};
}
// Refresh changed P2 records without rewriting already-spoken P3 branches. A draft,
// including its initial chart, fixes the inherited agreement baseline for this run.
export function reconcileP3Source(save:P3Save,fresh:P3Source):P3Save {
 // Exact known presentation text only, including forked review IDs. loadP3
 // preserves the previous raw source before this amended copy is saved.
 save=clarifyP3KamranOpening(save);
 const origin=(source:P3Source)=>source.id==='review-fictional-r223'?'standalone-review':(source.reviewSource??source.id.startsWith('inherited-review:'))?'inherited-review':'normal';
 if(save.source.id!==fresh.id||origin(save.source)!==origin(fresh))return save;
 const started=save.attempts.length>0||Object.keys(save.drafts).length>0;
 const source: P3Source={...structuredClone(fresh),agreement:structuredClone(started?save.source.agreement:fresh.agreement)};
 return JSON.stringify(source)===JSON.stringify(save.source)?save:{...save,source};
}
export function canEnterP3() {const s=useGameStore.getState();return s.phaseTwoMonthReviewCompleted;}
