import type {WeeklySupervisionContent} from './phaseOneData';
import type {ClinicalChoiceAttempt,WeeklySupervisionAttempt} from './types';
export const phaseOneSupervisionRevision='p1-supervision-r226' as const;
export type PhaseOneSupervisionContext=Pick<WeeklySupervisionAttempt,'contentRevision'|'initialClinicalEvidence'>;
export function createPhaseOneSupervisionContext(initial:Pick<ClinicalChoiceAttempt,'nodeId'|'choice'>[]):PhaseOneSupervisionContext{
 return {contentRevision:phaseOneSupervisionRevision,initialClinicalEvidence:initial.map(a=>({nodeId:a.nodeId,choice:a.choice}))};
}
// No context means the original historical wording, not a new interpretation.
export function phaseOneSupervisionForAnswers(base:WeeklySupervisionContent,context?:PhaseOneSupervisionContext):WeeklySupervisionContent{
 if(context?.contentRevision!==phaseOneSupervisionRevision)return base;
 const has=(id:string,choice:number)=>context.initialClinicalEvidence?.some(a=>a.nodeId===id&&a.choice===choice);
 const supported=has('N05',0)&&has('N10',0);
 return {...base,nodes:base.nodes.map(old=>{
  const n={...old,choices:old.choices.map(c=>({...c}))};
  if(n.id==='S1-02'){
   n.clientLine=supported?'دکتر شعبانی: در سابقه همین اجرا، درباره اثر نگرانی بر زندگی پرسیدی و برداشتت را موقت نگه داشتی. کدام رفتار مشخص را می‌توانیم به‌عنوان یک قوت محدود مرور کنیم؟':'دکتر شعبانی: برای این ادعای مشخص، یعنی پرسیدن اثر نگرانی و ارائه برداشت موقت، در انتخاب‌های ثبت‌شده شاهد کامل نداریم. چه رفتار مشخصی را برای دیدار بعد تمرین می‌کنی؟';
   n.choices[0]={...n.choices[0],text:supported?'درباره اثر نگرانی بر زندگی پرسیدم و در جمع‌بندی تشخیص قطعی ندادم؛ این دو انتخاب را در سابقه مرور می‌کنم.':'درباره اثر مشکل بر کار و زندگی سؤال روشن می‌پرسم و برداشتم را موقت با مراجع مرور می‌کنم؛ هنوز این را قوت اثبات‌شده خودم نمی‌نامم.',response:supported?'دکتر شعبانی: برای همین دو رفتار محدود شاهد داریم؛ این به معنی مهارت کامل مصاحبه یا کیفیت همه جلسه نیست.':'دکتر شعبانی: این برنامه قابل بررسی است. در فرصت بعد باید اجرای واقعی‌اش را ببینیم؛ انتخاب این پاسخ جای عملکرد گذشته را عوض نمی‌کند.',feedback:supported?'شاهد N05 و N10 در این اجرا ثبت است؛ دامنه قوت فقط همین رفتارهاست. ارزیابی کل جلسه و نیاز به تمرین جدا می‌ماند.':'نبود شاهد را به قوت ساختگی تبدیل نکن. اقدام آینده مشخص است، اما هنوز انجام یا یادگیریِ تأییدشده نیست.'};
   n.choices[1].response='دکتر شعبانی: همدلی را باید در سؤال، بازتاب یا فرصت‌دادنِ واقعاً ثبت‌شده نشان بدهیم؛ نام‌بردن از آن کافی نیست.';
   n.choices[2].response='دکتر شعبانی: انتخاب پاسخ آموزشی یا نمره کلی، شاهد همه مهارت‌ها نیست؛ به رفتار مشخص همین اجرا برگردیم.';
  }
  if(n.id==='S4-01')n.choices[0]={...n.choices[0],response:'دکتر شعبانی: این سه باید جدا ثبت شوند. حالا پرونده‌های واقعی را می‌خوانیم تا ببینیم کدام مسئول یا برنامه هنوز روشن نیست.',feedback:'این پاسخ یک اصل درست را بیان می‌کند؛ آماده‌بودن همه پرونده‌ها فقط پس از مرور داده واقعی مشخص می‌شود.'};
  if(n.id==='S4-02')n.choices[0]={...n.choices[0],text:'بررسی می‌کنم هر برخورد یادداشت مستقل، منبع داده، مجهول‌ها و برنامه با مسئول و زمان داشته باشد؛ یادگیری خودم را جدا نگه می‌دارم.',response:'دکتر شعبانی: معیار مرور همین است؛ وجود این اجزا و دقتشان را باید در یادداشت‌های واقعی بررسی کنیم.',feedback:'بیان معیار ثبت، اثبات کامل‌بودن پرونده یا درست‌بودن محتوای آزاد نیست. گفته، برداشت و یادگیری را جدا بخوان.'};
  if(n.id==='S4-03')n.choices[0]={...n.choices[0],response:'دکتر شعبانی: این جمع‌بندی برای مسیر بعد مفید است. برای نشان‌دادن رشد، یک رفتار واقعی و موردی را که هنوز نیاز به تمرین دارد کنار آن می‌گذاریم.',feedback:'پاسخ مفهومی مناسب را با پیشرفت بالینی ثابت‌شده برابر نکن؛ اجرای بعدی و محدودیت‌های فعلی باید جدا دیده شوند.'};
  return n;
 })};
}
export function validPhaseOneSupervisionContext(context:PhaseOneSupervisionContext,initial:Pick<ClinicalChoiceAttempt,'nodeId'|'choice'>[]){
 if(context.contentRevision===undefined)return context.initialClinicalEvidence===undefined;
 if(context.contentRevision!==phaseOneSupervisionRevision||!Array.isArray(context.initialClinicalEvidence)||context.initialClinicalEvidence.length>11)return false;
 const evidence=context.initialClinicalEvidence;
 return new Set(evidence.map(a=>a?.nodeId)).size===evidence.length&&evidence.every(a=>a&&typeof a.nodeId==='string'&&Number.isInteger(a.choice)&&initial.some(b=>b.nodeId===a.nodeId&&b.choice===a.choice));
}
