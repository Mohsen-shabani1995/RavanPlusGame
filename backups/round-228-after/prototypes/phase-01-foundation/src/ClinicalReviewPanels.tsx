import { useGameStore } from './state/useGameStore';
import { probationEncounters } from './phaseOneData';
import { recordedSessionEvidence } from './clinicalRuntime';
import { latestRecord } from './deskModel';
import { useState } from 'react';

export function MonthReviewConversation() {
  const [topic, setTopic] = useState(0);
  const attempts = useGameStore(s => s.probationAttempts);
  const evidence = attempts.flatMap(a => {
    const e = probationEncounters.find(e => e.id === a.encounterId)!;
    return recordedSessionEvidence(e, a).map(i => ({ ...i, client: e.client, session: e.session }));
  });
  const strength = evidence.find(i => i.choice.preferred);
  const gap = evidence.find(i => !i.choice.preferred);
  return <section className="month-conversation"><small>دکتر محسن شعبانی · گفت‌وگوی پایان ماه</small><nav aria-label="موضوع گفت‌وگوی پایان ماه">{['چه چیزی بهتر انجام دادم؟','کجای کارم نیاز به اصلاح دارد؟','قدم بعد من چیست؟'].map((text,i) => <button key={text} aria-pressed={topic === i} onClick={() => setTopic(i)}>{text}</button>)}</nav>
    <div aria-live="polite">{topic === 0 ? strength ? <><h3>یک تصمیم مشخص از کار خودت را ببین.</h3><p>«در جلسه {strength.session} {strength.client}، به جای عجله درباره نتیجه، این پاسخ را انتخاب کردی: {strength.choice.text}»</p><p>{strength.choice.feedback}</p></> : <p>«برای معرفی یک نقطه قوت، باید انتخاب ثبت‌شده‌ای از کار خودت داشته باشیم. فعلاً از نتیجه‌ای که نداریم تعریف نمی‌کنیم.»</p> : topic === 1 ? gap ? <><h3>این بخش را با هم دقیق‌تر کنیم.</h3><p>«در جلسه {gap.session} {gap.client} گفتی: {gap.choice.text}»</p><p>{gap.choice.feedback}</p><p>«دفعه بعد می‌توانی این‌طور بپرسی: {gap.node.choices.find(c => c.preferred)?.text}»</p></> : <p>«در انتخاب‌های ثبت‌شده خطای مشخصی پیدا نشده؛ هنوز لازم است نوشته‌ها، مجهول‌ها و برنامه پیگیری را مرور کنیم. انتخاب پاسخ مناسب به‌تنهایی تضمین مهارت کامل نیست.»</p> : <><h3>با یک هدف روشن از این اتاق برو.</h3><p>«در کارنامه پایین یک مهارت را برای تمرین انتخاب کن. پرونده نیلوفر و آرش همراه تو می‌ماند؛ قرار نیست ماه بعد از نو همان سؤال‌های اول را بپرسی. از آخرین یادداشت، تغییر حال و برنامه توافق‌شده شروع می‌کنی.»</p><p>«اگر پرونده‌ای نیاز به اصلاح یا کمک دارد، اول همان را روشن می‌کنیم. نتیجه همکاری بر اساس کار کل ماه ثبت می‌شود.»</p></>}</div>
  </section>;
}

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
  const [memory, setMemory] = useState(0);
  const s=useGameStore();
  const evidence=s.probationAttempts.flatMap(a=>{const e=probationEncounters.find(e=>e.id===a.encounterId)!;return recordedSessionEvidence(e,a).map(i=>({...i,client:e.client,session:e.session}));});
  const strength=evidence.find(i=>i.choice.preferred);const gap=evidence.find(i=>!i.choice.preferred);
  return <section className="chapter-closing"><h2>این ماه، فقط چند جلسه نگذشت</h2><div className="closing-milestones"><span><strong>{Number(s.clinicalNoteSubmitted)+s.probationAttempts.length}</strong>برخورد ثبت‌شده</span><span><strong>{s.weeklySupervisionsCompleted}</strong>مرور هفتگی</span><span><strong>{Object.keys(s.desk.remediation).length}</strong>تمرین اصلاح ثبت‌شده</span></div>
    <div className="closing-memory"><img src={['./visuals/orientation-reception-v1.png',`./visuals/clinical-session-clean-player-${s.avatarDraft.gender}-v1.png`,`./visuals/interview-dr-shabani-player-${s.avatarDraft.gender}-v1.png`][memory]} alt={['ورود به مرکز روان پلاس','اتاق جلسه نیلوفر','دفتر دکتر شعبانی'][memory]} /><div><small>از آن روز تا امروز</small><h3>{['روزی که دنبال اولین فرصت بودی','روزی که باید خوب می‌شنیدی','امروز؛ با تجربه‌ای که خودت ساخته‌ای'][memory]}</h3><p>{['رزومه‌ات تنها شروع معرفی تو بود. رفتار و تصمیم‌هایت در ادامه داستان، تصویر کامل‌تری ساخت.','پرونده فقط نام و تشخیص نبود؛ حرف‌های هر جلسه، تغییرها و چیزهای نامعلوم باید کنار هم می‌ماندند.','اکنون می‌توانی انتخاب‌هایت را ببینی، اصلاح‌ها را نگه داری و با هدف مشخص به ادامه فکر کنی.'][memory]}</p></div><nav aria-label="مرور تصویری فصل اول">{['ورود من','اولین مسئولیت','مرور امروز'].map((label,i) => <button key={label} aria-pressed={memory===i} onClick={()=>setMemory(i)}>{label}</button>)}</nav></div>
    {strength&&<article><h3>یک لحظه قابل اتکا در کار تو</h3><p>در جلسه {strength.session} {strength.client}، درباره «{strength.node.title}» پرسیدی: «{strength.choice.text}»</p><p>{strength.choice.feedback}</p></article>}
    {gap&&<article><h3>چیزی که با خودت به ماه بعد می‌بری</h3><p>در جلسه {gap.session} {gap.client}، پاسخ «{gap.choice.text}» نیازمند اصلاح بود.</p><p>قدم روشن‌تر: {gap.node.choices.find(c=>c.preferred)?.text}</p><small>اصلاح آموزشی، سابقه انتخاب اولیه را حذف نمی‌کند.</small></article>}
    <div className="next-chapter-preview"><img src="./visuals/orientation-player-room-v1.png" alt="اتاق درمان؛ شروع ماه بعد"/><div><small>نگاهی به فصل دوم · عضوی از تیم درمان</small><h3>پرونده‌ها ادامه دارند؛ تو باتجربه‌تر برمی‌گردی.</h3><p>نیلوفر با نتیجه قدم‌های انتخاب‌شده‌اش برمی‌گردد؛ آرش هنوز در مسیر شناخت افت خلق و ساختن برنامه مشترک است. این بار از صفر شروع نمی‌کنی.</p><p>تاریخچه، یادداشت‌ها و هدف رشدت برای ادامه نگه داشته می‌شوند. شروع فصل بعد تابع نتیجه دوره آزمایشی و تکمیل موارد جبرانی است.</p><small>فصل دوم در این نسخه هنوز قابل بازی نیست؛ این بخش پیش‌نمایش داستان است.</small></div></div>
  </section>;
}
