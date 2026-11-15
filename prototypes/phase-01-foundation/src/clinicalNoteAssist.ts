import type { ClinicalNoteDraft } from './types';

/** Deterministic writing aid. Selected quotations are evidence, not inferred facts,
 * a diagnosis, a treatment outcome, or semantic grading of the player's note. */
export type NoteEvidence = {
 id:string; title:string; cue:string; response:string; text?:string; kind?:string;
 plan?:'agreed'|'not-agreed'; planScope?:'in-session'|'between-sessions';
 intervention?:'performed'|'not-performed';
 summaryPriority?:number;
};
export type NoteContext = {
 client:string; focus:string; evidence:NoteEvidence[]; openQuestions?:string[];
 plan?:{status:'agreed'|'not-agreed'|'unknown';text?:string}; safetyPending?:boolean;
 guided?:boolean; followUp?:string;
};
const distinct=(items:NoteEvidence[])=>items.filter((x,i)=>items.findIndex(y=>y.id===x.id)===i);
const isClinical=(e:NoteEvidence)=>['review','assessment','agenda'].includes(e.kind??'')||/حال|تغییر|دلیل|هفته|کارکرد|خواب|آغاز|تجربه|نگرانی|نشانه|رنج/.test(e.title);
const isFormulation=(e:NoteEvidence)=>e.kind==='formulation'||/صورت‌بندی|فهم مسئله|چرخه|برداشت مشترک/.test(e.title);
const quote=(e:NoteEvidence)=>`${e.title}: «${e.response}»`;
export function clinicalNoteSummary(c:NoteContext):ClinicalNoteDraft {
 const clinical=c.evidence.filter(isClinical);
 const preferredEvidence=c.guided
  ?[...c.evidence.filter(e=>(e.summaryPriority??0)>0).sort((a,b)=>(b.summaryPriority??0)-(a.summaryPriority??0)),
    ...[clinical.find(e=>e.kind==='review'),clinical.find(e=>e.kind==='assessment')].filter((e):e is NoteEvidence=>Boolean(e)),...clinical,...c.evidence]
  :[...clinical,...c.evidence].sort((a,b)=>(b.summaryPriority??0)-(a.summaryPriority??0));
 const facts=distinct(preferredEvidence).slice(0,3);
 const formulation=c.evidence.filter(isFormulation).at(-1);
 const intervention=c.evidence.filter(e=>e.intervention).at(-1);
 const lastPlan=c.evidence.filter(e=>e.plan&&e.planScope!=='in-session').at(-1);
 const status=c.plan?.status??lastPlan?.plan??'unknown';
 const uncertainties=[...(c.openQuestions??[]).filter(Boolean),
  ...(status!=='agreed'?['قدم بین دو جلسه هنوز توافق روشن ندارد؛ مانع و ترجیح مراجع باید در دیدار بعد بررسی شود.']:[]),
  ...(c.safetyPending?['بخش جاری حمایت/ایمنی به روشن‌سازی و هماهنگی با مسئول نیاز دارد؛ زمان و اقدام انجام‌شده را جدا ثبت کنید.']:[])];
 const plan=status==='agreed'
  ?`${c.guided?'توافق بین دو جلسه ثبت شد. پیشنهاد مطرح‌شده':'قدم پذیرفته‌شده'}: ${c.plan?.text||lastPlan?.text||'جزئیات قدم را از گفت‌وگوی پایان جلسه کامل کنید.'}${lastPlan?`\nتأیید مراجع: «${lastPlan.response}»`:''}\nنتیجه اجرای آینده هنوز معلوم نیست؛ در دیدار بعد، اجرا یا مانع و اثر آن مرور می‌شود.`
  :'برنامه بین دو جلسه به‌عنوان پذیرفته‌شده ثبت نمی‌شود. ادامه کمک و گفت‌وگو درباره هدف، مانع و اندازه قدم محفوظ است؛ پیشنهاد درمانگر رضایت مراجع نیست.';
 return {
  clientReport:facts.length?`محور این دیدار: ${c.focus}.\nگزارش‌های منتخب مراجع در همین جلسه:\n${facts.map(quote).join('\n')}`:'برای این جلسه هنوز گفته ثبت‌شده کافی نداریم؛ گزارش مراجع ساخته نمی‌شود.',
  therapistObservation:c.guided
   ?(intervention?`تمرین همین جلسه: ${intervention.intervention==='performed'?'اجرای محدود در روایت ثبت شد':'اجرا ثبت نشد'}. ${quote(intervention)}`:'')
   :`مشاهده محدود به گفت‌وگوی متنی همین جلسه است؛ از تصویر ثابت، نشانه غیرکلامی تازه استنتاج نشده.${intervention?`\nتمرین همین جلسه: ${intervention.intervention==='performed'?'اجرای محدود در روایت ثبت شد':'اجرا ثبت نشد'}. ${quote(intervention)}`:''}`,
  provisionalUnderstanding:c.guided
   ?`محور برداشت اولیه: ${c.focus}.\n${formulation?`داده همین جلسه در بخش «${formulation.title}»: «${formulation.response}».`:'در بخش‌های انجام‌شده، گفت‌وگوی مستقلی برای روشن‌کردن برداشت مشترک ثبت نشده است.'}`
   :`پرسش کاری این جلسه: ${c.focus}.\n${formulation?`پاسخ مراجع هنگام بررسی فهم مسئله: «${formulation.response}». این پاسخ را با داده موافق و مخالف مرور کنید؛ الزاماً تأیید فرضیه درمانگر نیست.`:'صورت‌بندی تازه از این گزیده به‌طور خودکار ساخته نمی‌شود؛ پیوند داده‌ها و فرضیه موقت را با زبان خودتان کامل کنید.'}\nتشخیص قطعی یا تکمیل پروتکل از این پیش‌نویس نتیجه نمی‌شود.`,
  unknowns:[...(c.followUp?[`موضوع برای ادامه بررسی: ${c.followUp}`]:[]),...uncertainties].join('\n')||'اطلاعات نپرسیده و نیاز باقی را با پرونده قبلی تطبیق دهید؛ نبود داده به معنی پاسخ منفی نیست.',
  nextPlan:plan,
 };
}
