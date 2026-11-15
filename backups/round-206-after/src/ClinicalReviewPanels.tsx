import { useGameStore } from './state/useGameStore';
import { probationEncounters } from './phaseOneData';
import { recordedSessionEvidence } from './clinicalRuntime';
import { latestRecord } from './deskModel';

export function WeeklyCaseReview({ week }: { week:number }) {
  const attempts=useGameStore(s=>s.probationAttempts);
  const desk=useGameStore(s=>s.desk);
  const items=attempts.filter(a=>probationEncounters.find(e=>e.id===a.encounterId)?.week===week).map(a=>({...a,record:latestRecord(desk,a.encounterId,a.record)}));
  return <details className="weekly-case-review"><summary>دکتر شعبانی · مرور عملکرد واقعی تو در این هفته</summary>{items.length===0?<p>برای این هفته هنوز برخورد ثبت‌شده‌ای در این اجرا نداریم؛ پرسش‌های زیر موقعیت آموزشی هستند، نه گزارش عملکرد انجام‌شده.</p>:items.map(a=>{
    const e=probationEncounters.find(e=>e.id===a.encounterId)!;const evidence=recordedSessionEvidence(e,a); const gap=evidence.find(i=>!i.choice.preferred); const strength=evidence.find(i=>i.choice.preferred);
    return <article key={a.encounterId}><strong>{e.client} · جلسه {e.session}</strong>{strength&&<p>در «{strength.node.title}» سؤال تو به ادامه گفت‌وگو کمک کرد: «{strength.choice.text}»</p>}{gap?<><p>در «{gap.node.title}» این پاسخ نیاز به اصلاح داشت: «{gap.choice.text}»</p><p>برای اصلاح: {gap.node.choices.find(c=>c.preferred)?.text}</p><small>{gap.choice.feedback}</small></>:<p>در انتخاب‌های ثبت‌شده این برخورد، خطای مشخصی پیدا نشد؛ این به‌تنهایی به معنی کامل‌شدن ارزیابی یا درمان نیست.</p>}<p><b>قدم بعد در پرونده خودت: </b>{a.record.nextPlan}</p></article>;
  })}</details>;
}

export function ChapterClosing() {
  const s=useGameStore();
  const evidence=s.probationAttempts.flatMap(a=>{const e=probationEncounters.find(e=>e.id===a.encounterId)!;return recordedSessionEvidence(e,a).map(i=>({...i,client:e.client,session:e.session}));});
  const strength=evidence.find(i=>i.choice.preferred);const gap=evidence.find(i=>!i.choice.preferred);
  return <section className="chapter-closing"><h2>این ماه، فقط چند جلسه نگذشت</h2><div className="closing-milestones"><span><strong>{Number(s.clinicalNoteSubmitted)+s.probationAttempts.length}</strong>برخورد ثبت‌شده</span><span><strong>{s.weeklySupervisionsCompleted}</strong>مرور هفتگی</span><span><strong>{Object.keys(s.desk.remediation).length}</strong>تمرین اصلاح ثبت‌شده</span></div>
    <p>از انتخاب شخصیت و نوشتن رزومه به جایی رسیدی که باید روایت آدم‌ها را بشنوی، تغییرشان را دنبال کنی و مسئولیت تصمیم‌هایت را بپذیری.</p>
    {strength&&<article><h3>یک لحظه قابل اتکا در کار تو</h3><p>در جلسه {strength.session} {strength.client}، درباره «{strength.node.title}» پرسیدی: «{strength.choice.text}»</p><p>{strength.choice.feedback}</p></article>}
    {gap&&<article><h3>چیزی که با خودت به ماه بعد می‌بری</h3><p>در جلسه {gap.session} {gap.client}، پاسخ «{gap.choice.text}» نیازمند اصلاح بود.</p><p>قدم روشن‌تر: {gap.node.choices.find(c=>c.preferred)?.text}</p><small>اصلاح آموزشی، سابقه انتخاب اولیه را حذف نمی‌کند.</small></article>}
    <div className="next-chapter-preview"><img src="./visuals/orientation-player-room-v1.png" alt="اتاق درمان؛ شروع ماه بعد"/><div><small>نگاهی به فصل دوم · عضوی از تیم درمان</small><h3>پرونده‌ها ادامه دارند؛ تو باتجربه‌تر برمی‌گردی.</h3><p>نیلوفر با نتیجه قدم‌های انتخاب‌شده‌اش برمی‌گردد؛ آرش هنوز در مسیر شناخت افت خلق و ساختن برنامه مشترک است. این بار از صفر شروع نمی‌کنی.</p><p>تاریخچه، یادداشت‌ها و هدف رشدت برای ادامه نگه داشته می‌شوند. شروع فصل بعد تابع نتیجه دوره آزمایشی و تکمیل موارد جبرانی است.</p><small>فصل دوم در این نسخه هنوز قابل بازی نیست؛ این بخش پیش‌نمایش داستان است.</small></div></div>
  </section>;
}
