import type { P3Answer, P3Attempt } from './phaseThreeTypes';
import { supportContentFor } from './phaseThreeSafetyContent';
import { routineSupportFor } from './phaseThreeRoutineSupport';
import { briefAssessmentFor } from './phaseThreeBriefAssessment';

type Actions = P3Attempt['safetyActions'];
export type P3SupportWork = NonNullable<P3Attempt['safetyWork']>[string];
export const blankSupportWork = (): P3SupportWork => ({step:0,choices:[],mode:'assessment-r229'});

export function p3SupportWorkValid(work: P3SupportWork, complete = false, turnId='SAM1-07'): boolean {
  if (work?.mode !== undefined && !['routine-r228','assessment-r229'].includes(work.mode)) return false;
  if(work?.assessmentReviewed!==undefined && typeof work.assessmentReviewed!=='boolean')return false;
  if (work?.mode === 'routine-r228' || work?.mode === 'assessment-r229') {
    const content=work.mode==='assessment-r229'?briefAssessmentFor(turnId):routineSupportFor(turnId);
    if (!Array.isArray(work.choices)||work.choices.length>100||!Number.isInteger(work.step)) return false;
    if (work.route!==undefined||work.received!==undefined||work.coordinated!==undefined) return false;
    let step=0;
    for (const id of work.choices) {
      const choice=content.turns[step]?.options.find(o=>o.id===id);
      if(!choice)return false;
      if(choice.acceptable)step++;
    }
    return step===work.step && step<=content.turns.length && (!complete||step===content.turns.length);
  }
  const content=supportContentFor(turnId);
  const consultStep='receiptPolicy' in content?content.receiptPolicy.consultationAfterStep+1:3;
  const coordinateStep='receiptPolicy' in content?content.receiptPolicy.coordinationBeforeStep:4;
  if (!work || !Array.isArray(work.choices) || work.choices.length > 100 || !Number.isInteger(work.step)) return false;
  if (work.route !== undefined && !['supervisor','alternate'].includes(work.route)) return false;
  if ((work.received !== undefined && typeof work.received !== 'boolean') ||
      (work.coordinated !== undefined && typeof work.coordinated !== 'boolean')) return false;
  let step = 0;
  for (const id of work.choices) {
    const choice = content.turns[step]?.options.find(o => o.id === id);
    if (!choice) return false;
    if (choice.acceptable) step++;
  }
  if (step !== work.step || step > content.turns.length) return false;
  if (work.received && (!work.route || step < consultStep)) return false;
  if (work.coordinated && (!work.received || step < coordinateStep)) return false;
  if (step > consultStep && !work.received) return false;
  if (step > coordinateStep && !work.coordinated) return false;
  return !complete || (step === content.turns.length && work.received === true && work.coordinated === true);
}

// Evidence-based completion of the short assessment only. It does not record a
// consultation, a full safety plan, a follow-up appointment, or a supervisor reply.
export function p3AssessmentReady(work:P3SupportWork|undefined,turnId:string):boolean {
  if(!work||!p3SupportWorkValid(work,false,turnId)||work.assessmentReviewed===false)return false;
  if(work.mode==='assessment-r229'&&work.assessmentReviewed!==true)return false;
  return work.step>=(turnId.startsWith('SAM1')?2:1);
}

// A need to complete assessment/support is not a prediction of imminent harm.
// SAM1-07 leaves clinically relevant unknowns even on its preferred branch.
export function p3RequiresSafety(encounter: string, answer: P3Answer): boolean {
  return (encounter === 'SAM1' && answer.turnId === 'SAM1-07') || answer.safety === true;
}

export function p3SafetyMode(turnId: string): 'assessed-supported' | 'consulted-supported' {
  return turnId === 'SAM1-07' ? 'assessed-supported' : 'consulted-supported';
}

export function p3PendingSafety(encounter: string, answers: P3Answer[], actions?: Actions, works?:P3Attempt['safetyWork']) {
  return answers.filter(a => p3RequiresSafety(encounter, a) && actions?.[a.turnId] !== p3SafetyMode(a.turnId)
    && !p3AssessmentReady(works?.[a.turnId],a.turnId)
    // These two authored replies add no new acute finding. Record the poor
    // communication for supervision instead of replaying the completed check.
    && !(encounter==='SAM1' && ['SAM1-08','SAM1-12'].includes(a.turnId) &&
      (actions?.['SAM1-07']==='assessed-supported'||p3AssessmentReady(works?.['SAM1-07'],'SAM1-07'))));
}

export function p3SafetyActionsValid(encounter: string, answers: P3Answer[], actions: Actions,
  completed: boolean, node = answers.length, works?: P3Attempt['safetyWork']): boolean {
  if (actions !== undefined && (!actions || typeof actions !== 'object' || Array.isArray(actions))) return false;
  if (works !== undefined && (!works || typeof works !== 'object' || Array.isArray(works))) return false;
  for (const [id, work] of Object.entries(works ?? {})) {
    const original = answers.find(a => a.turnId === id);
    if (!['SAM1','SAM2','SAM3'].includes(encounter) || !original || !p3RequiresSafety(encounter, original) || !p3SupportWorkValid(work,false,id)) return false;
  }
  for (const [id, value] of Object.entries(actions ?? {})) {
    const original = answers.find(a => a.turnId === id);
    if (!original || !p3RequiresSafety(encounter, original) || value !== p3SafetyMode(id) || works?.[id]?.mode==='assessment-r229' ||
        !works?.[id] || !p3SupportWorkValid(works[id], true,id)) return false;
  }
  const pending = p3PendingSafety(encounter, answers, actions,works);
  if (completed) return pending.length === 0;
  return pending.every(a => answers.indexOf(a) >= node);
}

export function p3SafetyClinicalSummary(encounter: string, actions: Actions, works?: P3Attempt['safetyWork']): string {
  if (!['SAM1','SAM2','SAM3'].includes(encounter)) return '';
  const completed = Object.keys(actions ?? {}).filter(id => works?.[id] && p3SupportWorkValid(works[id], true,id));
  if (!completed.length) {
    const assessed=Object.entries(works??{}).some(([id,w])=>p3AssessmentReady(w,id));
    if(!assessed)return '';
    return `${encounter==='SAM1'?'سامان فکر مرگ منفعل دو بار در هفته، بیشتر آخر شب، را گزارش کرد؛ اقدام قبلی، قصد، برنامه یا آماده‌سازی فعلی را گزارش نکرد. دسترسی معمول خانگی، تنهاشدن و امکان کمک همسر بررسی شد.':encounter==='SAM2'?'سامان دو شب فکر مرگ منفعل را گزارش کرد؛ قصد، برنامه، آماده‌سازی یا اقدام بین جلسات گزارش نشد.':'سامان یک شب فکر مرگ منفعل را گزارش کرد؛ قصد، برنامه، آماده‌سازی یا اقدام بین جلسات گزارش نشد.'} پاسخ‌ها مربوط به وضعیت همین زمان‌اند. اجرای تغییر دسترسی یا برنامه در خانه تأیید نشده است. این بررسی به‌تنهایی به معنی انجام مشورت یا هماهنگی نوبت نیست؛ برنامه بعدی باید از توافق‌های واقعی ادامه جلسه نوشته شود.`;
  }
  const work = works![completed.at(-1)!];
  if(work.mode==='routine-r228')return routineSupportFor(completed.at(-1)!).summary;
  const owner = work.route === 'alternate' ? 'مسئول بالینی جایگزین مرکز' : 'دکتر محسن شعبانی';
  if(encounter!=='SAM1')return `مرور حمایتی همان جلسه با ${owner}: ${encounter==='SAM2'?'سامان دو شب فکر مرگ منفعل و دشواری تنهایی را گزارش کرد؛ گفت با همسرش صحبت کرده است.':'سامان یک شب فکر مرگ منفعل بعد از روز کاری سخت را گزارش کرد؛ گفت با کمک همسرش تنها نمانده است.'} در پاسخ جاری، قصد، برنامه، آماده‌سازی یا اقدام بین جلسات گزارش نشد. اجرای تغییر دسترسی‌ها تأیید نشده و برای مرور با مسئول بالینی باقی است. با رضایت محدود، پاسخ مسئول بالینی دریافت و پیگیری روز کاری بعد ساعت ۱۰ با مسئولیت مرکز هماهنگ شد. راه کمک از فرد مورد اعتماد و مسئول جایگزین و کمک فوری پزشکی در صورت قصد، برنامه یا ناتوانی در حفظ ایمنی مرور شد. سامان برنامه را بازگویی کرد؛ این گزارش محدود به همین زمان است و تضمین آینده نیست.`;
  return `تکمیل حمایت در همان جلسه با ${owner}: سامان فکر مرگ منفعل دو بار در هفته، بیشتر آخر شب، را گزارش کرد؛ اقدام قبلی و قصد، برنامه یا آماده‌سازی جاری گزارش نکرد. تنهایی، دسترسی معمول خانگی و امکان حمایت بررسی شدند. با رضایت محدود، اطلاعات لازم برای مشورت منتقل و پاسخ مسئول دریافت شد. برنامه شامل علامت‌های هشدار، کمک از فرد مورد اعتماد، هماهنگی کاهش دسترسی نامناسب و راه کمک در تغییر وضعیت است؛ انجام تماس خانواده یا ایمن‌سازی در خانه هنوز گزارش نشده است. پذیرش، پیگیری روز کاری بعد ساعت ۱۰ را با مسئولیت مرکز هماهنگ کرد. اگر همراه در دسترس نبود، تماس با مسئول بالینی جایگزین مرکز در برنامه است؛ در پیدایش قصد یا برنامه آسیب یا ناتوانی در حفظ ایمنی، کمک فوری پزشکی جای انتظار برای تماس عادی را می‌گیرد. سامان برنامه و راه جایگزین را بازگویی کرد. این گزارش وضعیت همین زمان است و تضمین آینده نیست.`;
}

export function p3SupportMistakes(attempt: P3Attempt) {
  return Object.entries(attempt.safetyWork ?? {}).flatMap(([trigger, work]) => work.choices.flatMap((id, index) => {
    const turn = (work.mode==='assessment-r229'?briefAssessmentFor(trigger):work.mode==='routine-r228'?routineSupportFor(trigger):supportContentFor(trigger)).turns.find(t => t.options.some(o => o.id === id));
    const choice = turn?.options.find(o => o.id === id);
    if (!turn || !choice || choice.acceptable) return [];
    return [{id:`${attempt.encounter}:support:${trigger}:${index}`,answer:{
      turnId:turn.id,choiceId:choice.id,cue:turn.prompt,text:choice.text,response:choice.response,
      preferred:false,reason:choice.reason,
    } as P3Answer,correctText:turn.options.find(o=>o.acceptable)!.text}];
  }));
}
