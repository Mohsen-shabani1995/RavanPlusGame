import { useMemo, useState } from "react";
import { useGameStore } from "./state/useGameStore";
import type { ClinicalNoteDraft } from "./types";

type SessionView = "chart" | "session" | "record" | "feedback";
type SessionTab = "conversation" | "quick-note" | "client-info" | "assessment";

type DialogueChoice = {
  text: string;
  response: string;
  feedback: string;
  preferred: boolean;
};

type DialogueNode = {
  id: string;
  title: string;
  clientLine: string;
  order: number[];
  choices: DialogueChoice[];
};

const reviewItems = [
  "آخرین یادداشت و برنامه جلسه قبل را خواندم.",
  "اطلاعات نامعلوم را با پاسخ منفی یا فرض شخصی پر نمی‌کنم.",
  "هدف امروز را به نگرانی، بازبینی و کارکرد واقعی نیلوفر وصل می‌کنم."
];

const nodes: DialogueNode[] = [
  {
    id: "NIL5-K1",
    title: "تغییر از آخرین جلسه",
    clientLine: "این‌بار کمتر سردرگمم، ولی موقع تحویل گزارش باز فکر می‌کنم شاید چیزی جا مانده باشد.",
    order: [1, 0, 2],
    choices: [
      {
        text: "از آخرین برنامه چه چیزی را امتحان کردید و چه اتفاقی افتاد؟",
        response: "یک گزارش را طبق قرار بررسی کردم؛ بعدش هنوز نگران بودم، اما بالاخره فرستادم.",
        feedback: "با سؤال باز و مقایسه‌ای، نتیجه واقعی برنامه قبلی را بدون فرض بهبود روشن کردی.",
        preferred: true
      },
      {
        text: "این هفته شدت نگرانی‌تان از صفر تا ده چند بود؟",
        response: "بعضی وقت‌ها هفت بود، بعضی وقت‌ها کمتر؛ ولی فقط عددش نمی‌گوید موقع گزارش چه کار کردم.",
        feedback: "پرسش شدت قابل استفاده است، اما به‌تنهایی رفتار، موقعیت و اثر برنامه قبلی را روشن نمی‌کند.",
        preferred: false
      },
      {
        text: "پس می‌توانیم بگوییم تمرین‌ها مؤثر بوده‌اند و مشکل رو به حل است؟",
        response: "نمی‌دانم؛ هنوز نگران می‌شوم و فقط یک بار توانستم گزارش را بفرستم.",
        feedback: "از یک نمونه محدود نتیجه قطعی ساختی. ابتدا باید تجربه، مانع‌ها و تفاوت موقعیت‌ها را بشنوی.",
        preferred: false
      }
    ]
  },
  {
    id: "NIL5-K2",
    title: "کنترل ضروری یا بازبینی اضافه",
    clientLine: "بعضی بررسی‌ها برای کار لازم‌اند؛ مشکل این است که بعدش دوباره به همان رقم‌ها برمی‌گردم.",
    order: [2, 0, 1],
    choices: [
      {
        text: "کدام بررسی طبق وظیفه لازم بود و کدام را فقط برای آرام‌شدن تکرار کردید؟",
        response: "تطبیق رقم‌ها لازم است؛ بعدش دوباره همان رقم‌ها را می‌خوانم، حتی وقتی چیزی تغییر نکرده است.",
        feedback: "کنترل حرفه‌ای لازم را از بازبینی اطمینان‌جویانه جدا کردی و صورت‌بندی را به تجربه واقعی وصل کردی.",
        preferred: true
      },
      {
        text: "دقیقاً چند بار گزارش را دوباره خواندید؟",
        response: "این بار سه بار؛ ولی فکر می‌کنم مهم‌تر این است که دو بار آخر چیز تازه‌ای پیدا نکردم.",
        feedback: "تعداد می‌تواند خط پایه بدهد، اما معنا و کارکرد بازبینی باید هم‌زمان بررسی شود.",
        preferred: false
      },
      {
        text: "از این به بعد هیچ گزارشی را دوباره بررسی نکنید تا چرخه قطع شود.",
        response: "ولی بعضی کنترل‌ها واقعاً بخشی از وظیفه من است؛ نمی‌توانم کلاً کنارشان بگذارم.",
        feedback: "پیشنهاد تو کنترل ضروری شغلی را هم حذف می‌کند و بدون توافق، تکلیف بزرگی به مراجع تحمیل می‌کند.",
        preferred: false
      }
    ]
  },
  {
    id: "NIL5-K3",
    title: "هدف قابل مشاهده",
    clientLine: "می‌خواهم کارم را دقیق انجام بدهم، اما شب دوباره در ذهنم گزارش را مرور نکنم.",
    order: [1, 2, 0],
    choices: [
      {
        text: "اگر این مسیر کمک کند، در پایان یک روز کاری چه تفاوت مشخصی می‌خواهید ببینید؟",
        response: "گزارش را با همان بررسی لازم تمام کنم و شب دیگر سراغش نروم.",
        feedback: "هدف را به کارکرد روزمره و زبان خود نیلوفر وصل کردی؛ این هدف بعداً قابل مرور است.",
        preferred: true
      },
      {
        text: "یعنی هدفتان این است که اضطرابتان کمتر شود؟",
        response: "بله، ولی کمترشدن برایم مبهم است؛ می‌خواهم بدانم با گزارش چه کار کنم.",
        feedback: "جهت کلی درست است، اما هدف باید رفتاری و قابل مشاهده شود.",
        preferred: false
      },
      {
        text: "هدف اصلی ما باید صفرشدن اضطراب هنگام کار باشد.",
        response: "صفرشدن اضطراب برایم واقعی به نظر نمی‌رسد؛ بیشتر می‌خواهم گرفتار مرورهای تکراری نشوم.",
        feedback: "هدف غیرواقع‌بینانه و درمانگرمحور تعیین کردی. ترجیح و کارکرد مراجع باید محور تصمیم باشد.",
        preferred: false
      }
    ]
  },
  {
    id: "NIL5-K4",
    title: "برنامه مشترک و رضایت",
    clientLine: "اگر قرار است چیزی را امتحان کنم، دوست دارم از یک گزارش معمولی شروع کنم؛ نه تصمیم‌های حساس مالی.",
    order: [1, 0, 2],
    choices: [
      {
        text: "برای یک گزارش کم‌پیامد، کنترل کاری لازم را نگه داریم و بازبینی اضافه را مشاهده کنیم؛ این مناسب شماست یا فعلاً فقط ثبت کنیم؟",
        response: "اول روی یک گزارش معمولی امتحان می‌کنم؛ تصمیم مالی مهم را انتخاب نمی‌کنم.",
        feedback: "اقدام کوچک، کم‌خطر و قابل انتخاب پیشنهاد دادی و حق مراجع برای اصلاح یا رد برنامه را حفظ کردی.",
        preferred: true
      },
      {
        text: "بهتر است از این هفته همه گزارش‌ها را کمی زودتر بفرستید.",
        response: "برای همه گزارش‌ها آمادگی ندارم؛ شاید بتوانم فقط یک مورد معمولی را امتحان کنم.",
        feedback: "برنامه بیش از حد گسترده است و معیار روشن، رضایت و سطح خطر موقعیت را مشخص نمی‌کند.",
        preferred: false
      },
      {
        text: "هرچقدر سخت بود باید بازبینی اضافه را قطع کنید تا نتیجه بگیریم.",
        response: "این‌طور احساس می‌کنم اگر نتوانم انجامش بدهم شکست خورده‌ام؛ ترجیح می‌دهم کوچک‌تر شروع کنم.",
        feedback: "اجبار و دوگانه موفقیت/شکست می‌تواند همکاری را تضعیف کند. برنامه باید قابل تنظیم و مشترک باشد.",
        preferred: false
      }
    ]
  }
];

const emptyRecord: ClinicalNoteDraft = {
  clientReport: "اطلاعات قابل اتکایی در پرونده قبلی پیدا نشد.",
  therapistObservation: "نیازمند مرور با دکتر شعبانی.",
  provisionalUnderstanding: "هنوز مشخص نشده است.",
  unknowns: "اطلاعات پایه باید در جلسه روشن شود.",
  nextPlan: "پرونده و هدف جلسه پیش از ورود مرور شود."
};

const suggestedNote: ClinicalNoteDraft = {
  clientReport: "نیلوفر نگرانی ادامه‌دار هنگام تحویل گزارش و بازبینی تکراری پس از کنترل ضروری را گزارش کرد. یک نمونه از اجرای برنامه قبلی و دشواری باقی‌مانده مرور شد.",
  therapistObservation: "مراجع توانست کنترل لازم شغلی را از بازخوانی اضافه تفکیک کند و در انتخاب هدف و برنامه جلسه مشارکت داشت.",
  provisionalUnderstanding: "چرخه نگرانی درباره اشتباه و بازبینی برای آرام‌شدن همچنان فرضیه کاری است؛ نتیجه یک تمرین برای ادعای بهبود یا تشخیص قطعی کافی نیست.",
  unknowns: "نتیجه برنامه در روزهای شلوغ، تغییر خواب و کارکرد، و میزان استفاده مستقل از راهبرد هنوز نیازمند پیگیری است.",
  nextPlan: "اجرای یک گزارش کم‌پیامد با حفظ کنترل ضروری یا ثبت جایگزین، مرور نتیجه در تماس ششم و ادامه بررسی وضعیت جاری سلامت و ایمنی."
};

const noteFields: { key: keyof ClinicalNoteDraft; label: string; helper: string }[] = [
  { key: "clientReport", label: "مراجع گفت", helper: "گزارش نیلوفر؛ بدون تبدیل آن به تشخیص" },
  { key: "therapistObservation", label: "در جلسه دیدم", helper: "فقط مشاهده و مشارکت همین جلسه" },
  { key: "provisionalUnderstanding", label: "برداشت موقت", helper: "فرضیه قابل اصلاح، نه نتیجه قطعی" },
  { key: "unknowns", label: "هنوز معلوم نیست", helper: "مجهول‌ها را نگه دار" },
  { key: "nextPlan", label: "برنامه و تداوم", helper: "قدم بعد، زمان مرور و مسئول پیگیری" }
];

function Brand() {
  return <div className="p2-workspace-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><div><strong>مرکز روان پلاس</strong><small>تماس پنجم نیلوفر</small></div></div>;
}

export function PhaseTwoNiloufarSession({ onClose }: { onClose: () => void }) {
  const state = useGameStore();
  const progress = state.phaseTwoNiloufarSession;
  const update = state.updatePhaseTwoNiloufarSession;
  const avatarGender = state.avatarDraft.gender === "man" ? "man" : "woman";
  const [view, setView] = useState<SessionView>("chart");
  const [tab, setTab] = useState<SessionTab>("conversation");
  const [revealedNode, setRevealedNode] = useState<number | null>(null);
  const nodeIndex = revealedNode ?? progress.choices.length;
  const node = nodes[nodeIndex];
  const selected = node ? node.choices[progress.choices[nodeIndex]] : undefined;
  const previousRecord = useMemo(() => state.probationAttempts.filter(item => item.encounterId.startsWith("P1-NIL")).at(-1)?.record ?? emptyRecord, [state.probationAttempts]);
  const reviewReady = reviewItems.every(item => progress.reviewChecks.includes(item)) && progress.sessionGoal.trim().length >= 12;
  const noteReady = Object.values(progress.note).every(value => value.trim().length >= 12);
  const image = `./visuals/clinical-session-clean-player-${avatarGender}-v1.png`;

  const toggleReview = (item: string) => update({ reviewChecks: progress.reviewChecks.includes(item) ? progress.reviewChecks.filter(value => value !== item) : [...progress.reviewChecks, item] });
  const selectChoice = (choiceIndex: number) => {
    if (!node || progress.choices[nodeIndex] !== undefined) return;
    update({ choices: [...progress.choices, choiceIndex] });
    setRevealedNode(nodeIndex);
  };
  const goToRecord = () => {
    if (!progress.note.clientReport.trim()) update({ note: { ...suggestedNote } });
    setView("record");
  };

  if (view === "chart") return <main className="p2-nil-chart">
    <header><Brand /><div><small>پرونده طولی · مرور اجباری</small><strong>نیلوفر · تماس پنجم</strong></div><button className="secondary-button" onClick={onClose}>بازگشت به میز کار</button></header>
    <section className="p2-nil-chart-grid">
      <article className="p2-nil-cover" style={{ backgroundImage: `url(${image})` }}><div><span>ادامه از ماه آزمایشی</span><h1>از همان پرونده ادامه بده</h1><p>شنبه · ساعت ۱۰:۰۰ · جلسه ۴۵ دقیقه‌ای در داستان</p></div></article>
      <article className="p2-nil-prep">
        <div className="document-kicker">جلسه‌های قبلی پاک نشده‌اند</div>
        <h1>قبل از ورود، مسیر قبلی را مرور کن</h1>
        <details open><summary>آخرین یادداشت ثبت‌شده</summary><p><b>گزارش نیلوفر:</b> {previousRecord.clientReport}</p><p><b>برداشت موقت:</b> {previousRecord.provisionalUnderstanding}</p><p><b>اطلاعات باز:</b> {previousRecord.unknowns}</p><p><b>قرار جلسه بعد:</b> {previousRecord.nextPlan}</p></details>
        <div className="p2-nil-review-list">{reviewItems.map(item => <label key={item}><input type="checkbox" checked={progress.reviewChecks.includes(item)} onChange={() => toggleReview(item)} /><span>{item}</span></label>)}</div>
        <label className="p2-nil-goal"><span>هدف کوتاه این جلسه</span><textarea value={progress.sessionGoal} onChange={event => update({ sessionGoal: event.target.value })} placeholder="مثلاً: نتیجه برنامه قبلی را مرور کنم و با نیلوفر یک هدف قابل مشاهده و قدم کم‌خطر انتخاب کنیم." /></label>
        {!progress.sessionGoal && <button className="text-button" onClick={() => update({ sessionGoal: "نتیجه برنامه قبلی را مرور کنم و با نیلوفر یک هدف قابل مشاهده و قدم کم‌خطر انتخاب کنیم." })}>کمک از روی پرونده برای نوشتن هدف</button>}
        {progress.completedAt ? <div className="p2-nil-completed"><strong>این تماس ثبت شده است.</strong><span>یادداشت و بازخورد دکتر شعبانی محفوظ‌اند.</span><button className="primary-button" onClick={() => setView("feedback")}>مرور نتیجه تماس پنجم</button></div> : <button className="primary-button full" disabled={!reviewReady} onClick={() => setView(progress.choices.length === nodes.length ? "record" : "session")}>{progress.choices.length ? "ادامه جلسه ذخیره‌شده" : "ورود به اتاق درمان"}</button>}
      </article>
    </section>
  </main>;

  if (view === "session") {
    const elapsed = Math.min(45, 5 + Math.round((nodeIndex / nodes.length) * 35));
    return <main className="p2-nil-session">
      <div className="p2-nil-session-image" style={{ backgroundImage: `url(${image})` }} />
      <div className="p2-nil-vignette" />
      <header className="p2-nil-status"><small>شنبه · ساعت ۱۰:۰۰</small><strong>نیلوفر · تماس پنجم</strong><span>۴۵ دقیقه داستانی</span></header>
      <section className="p2-nil-dialogue-panel">
        <nav><button className={tab === "conversation" ? "active" : ""} onClick={() => setTab("conversation")}>گفت‌وگو</button><button className={tab === "quick-note" ? "active" : ""} onClick={() => setTab("quick-note")}>یادداشت</button><button className={tab === "client-info" ? "active" : ""} onClick={() => setTab("client-info")}>پرونده</button><button className={tab === "assessment" ? "active" : ""} onClick={() => setTab("assessment")}>ارزیابی</button></nav>
        {tab === "conversation" && <div className="p2-nil-conversation">
          <details className="conversation-archive"><summary>{nodeIndex ? "مرور گفت‌وگوی همین جلسه" : "گفت‌وگو از اینجا آغاز می‌شود"}</summary>{nodes.slice(0, nodeIndex).map((past, index) => { const picked = past.choices[progress.choices[index]]; return <div className="p2-nil-history" key={past.id}><p className="client-message"><small>نیلوفر</small>{past.clientLine}</p><p className="therapist-message"><small>شما</small>{picked.text}</p><p className="client-message"><small>نیلوفر</small>{picked.response}</p></div>; })}</details>
          {node ? <div className="p2-nil-current-node"><div className="node-progress"><span>{nodeIndex + 1} از {nodes.length}</span><small>{node.title}</small></div><p className="client-message current"><small>نیلوفر</small>{node.clientLine}</p>{!selected && <div className="session-response-options">{node.order.map(index => <button key={node.choices[index].text} onClick={() => selectChoice(index)}>{node.choices[index].text}</button>)}</div>}{selected && <div className="inline-client-response"><small>پاسخ نیلوفر</small><p>{selected.response}</p><button className="primary-button" onClick={() => setRevealedNode(null)}>{nodeIndex + 1 === nodes.length ? "پاسخ را خواندم؛ جمع‌بندی جلسه" : "پاسخ را خواندم؛ ادامه گفت‌وگو"}</button></div>}</div> : <div className="session-complete-card"><strong>گفت‌وگوی اصلی به جمع‌بندی رسید</strong><p>حالا یادداشت مستقل تماس پنجم را مرور و ثبت کن. نتیجه این جلسه جای یادداشت‌های قبلی را نمی‌گیرد.</p><button className="primary-button full" onClick={goToRecord}>خروج نیلوفر و ثبت پرونده</button></div>}
        </div>}
        {tab === "quick-note" && <div className="clinical-tool-pane"><h2>یادداشت سریع همین جلسه</h2><p>این متن برای یادآوری توست و خودکار وارد پرونده رسمی نمی‌شود.</p><textarea rows={10} value={progress.quickNote} onChange={event => update({ quickNote: event.target.value })} placeholder="مثلاً: تفاوت کنترل ضروری و بازبینی اضافه را در جمع‌بندی برگردان…" /></div>}
        {tab === "client-info" && <div className="clinical-tool-pane"><h2>خلاصه مجاز پرونده</h2><p><b>موضوع پیگیری:</b> نگرانی هنگام تحویل گزارش و بازبینی تکراری پس از کنترل لازم.</p><p><b>قرار قبلی:</b> {previousRecord.nextPlan}</p><p><b>هدف امروز:</b> {progress.sessionGoal}</p></div>}
        {tab === "assessment" && <div className="clinical-tool-pane"><h2>پایش این تماس</h2><span className="tool-status">فعلاً مصاحبه و شاخص رفتاری</span><p>در این جلسه، ابزار استاندارد به‌تنهایی تصمیم پایان یا ادامه را نمی‌سازد. نتیجه برنامه، کارکرد و ترجیح نیلوفر باید در کنار هم مرور شوند.</p></div>}
      </section>
      <footer className="p2-nil-toolbar"><span><small>زمان داستانی جلسه</small><strong>{String(elapsed).padStart(2, "0")}:۰۰ / ۴۵:۰۰</strong></span><button onClick={() => setTab("quick-note")}>یادداشت سریع</button><button onClick={() => setTab("client-info")}>پرونده</button><button onClick={() => setView("chart")}>ذخیره و خروج موقت</button></footer>
    </main>;
  }

  if (view === "record") return <main className="p2-nil-record">
    <header><Brand /><div><small>پرونده طولی نیلوفر</small><strong>یادداشت مستقل تماس پنجم</strong></div><span>پیش‌نویس قابل ویرایش</span></header>
    <section><article className="p2-nil-record-context"><h1>ثبت پس از جلسه</h1><p>این یادداشت به جلسات قبلی اضافه می‌شود؛ آن‌ها را بازنویسی نمی‌کند.</p><div><small>هدف جلسه</small><span>{progress.sessionGoal}</span></div><div><small>یادداشت سریع</small><span>{progress.quickNote || "یادداشت سریعی ثبت نشد."}</span></div></article><div className="p2-nil-record-fields">{noteFields.map(field => <label key={field.key}><span>{field.label}</span><small>{field.helper}</small><textarea rows={4} value={progress.note[field.key]} onChange={event => update({ note: { ...progress.note, [field.key]: event.target.value } })} /></label>)}</div></section>
    <div className="p2-nil-record-actions"><button className="secondary-button" onClick={() => setView("session")}>بازگشت و مرور گفت‌وگو</button><button className="primary-button" disabled={!noteReady} onClick={() => setView("feedback")}>ثبت نسخه و مرور با دکتر شعبانی</button></div>
  </main>;

  const evidence = nodes.map((item, index) => ({ node: item, choice: item.choices[progress.choices[index]] })).filter(item => item.choice);
  const preferredCount = evidence.filter(item => item.choice.preferred).length;
  return <main className="p2-nil-feedback" style={{ backgroundImage: `linear-gradient(90deg, rgba(5,15,26,.95), rgba(5,15,26,.45)), url(./visuals/interview-dr-shabani-player-${avatarGender}-v1.png)` }}>
    <section>
      <div className="document-kicker">مرور پرونده با دکتر محسن شعبانی</div><h1>بازخورد تماس پنجم نیلوفر</h1><p>«هدف این مرور پیدا کردن پاسخ طلایی نیست؛ می‌خواهیم ببینیم سؤال‌هایت چطور به فهم تغییر، هدف مشترک و برنامه قابل پیگیری کمک کردند.»</p>
      <div className="p2-nil-feedback-list">{evidence.map(({ node: item, choice }) => <article key={item.id} className={choice.preferred ? "preferred" : "repair"}><strong>{item.title} · {choice.preferred ? "قابل اتکا" : "نیازمند اصلاح"}</strong><p><b>انتخاب تو:</b> {choice.text}</p><p>{choice.feedback}</p>{!choice.preferred && <small><b>پیشنهاد روشن‌تر:</b> {item.choices.find(option => option.preferred)?.text}</small>}</article>)}</div>
      <aside className="p2-nil-feedback-summary"><strong>{preferredCount} تصمیم از {nodes.length} تصمیم به مسیر حرفه‌ای نزدیک بود.</strong><span>این شمار در پرونده نیلوفر ثبت نمی‌شود و به‌تنهایی نشان‌دهنده مهارت کامل نیست.</span><p>دکتر شعبانی: «در تماس بعدی، نتیجه برنامه را در دو موقعیت متفاوت مرور کن. بهترشدن یک روز را با پایان درمان یکی نگیر و ترجیح خود نیلوفر را حفظ کن.»</p></aside>
      <div className="p2-nil-feedback-actions"><button className="secondary-button" onClick={() => setView("record")}>مرور یادداشت ثبت‌شده</button>{progress.completedAt ? <button className="primary-button" onClick={onClose}>بازگشت به میز کار</button> : <button className="primary-button" onClick={() => { update({ completedAt: new Date().toISOString() }); onClose(); }}>ثبت تماس پنجم و بازگشت به تقویم</button>}</div>
    </section>
  </main>;
}
