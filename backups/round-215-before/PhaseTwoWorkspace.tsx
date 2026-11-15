import { useMemo, useState } from "react";
import { PhaseTwoEncounter } from "./PhaseTwoEncounter";
import { phaseTwoCaseMeta, phaseTwoEncounters } from "./phaseTwoData.generated";
import { useGameStore } from "./state/useGameStore";

type WorkspaceTab = "calendar" | "files" | "inbox" | "supervision" | "learning" | "team" | "finance" | "profile";

const referrals = [
  { caseId: "CASE-P2-01-ROZHAN", week: 1, title: "خلاصه پذیرش روژان", channel: "ارجاع آغازین دکتر شعبانی" },
  { caseId: "CASE-P2-05-MAHIN", week: 1, title: "خلاصه پذیرش مهین", channel: "ارجاع آغازین دکتر شعبانی" },
  { caseId: "CASE-P2-02-FARHAD", week: 2, title: "نامه ارجاع فرهاد", channel: "پیام تازه پذیرش در هفته دوم" },
  { caseId: "CASE-P2-03-SHIVA", week: 3, title: "ارجاع ارزیابی خواب شیوا", channel: "پیام تازه در هفته سوم" },
  { caseId: "CASE-P2-04-KAMRAN", week: 3, title: "ارجاع داخلی کامران", channel: "دکتر شعبانی · هفته سوم" }
];

const labs = [
  [1, "از یادداشت به هدف"], [1, "فرضیه و داده مخالف"], [2, "آزمون مکمل، نه تشخیص"], [2, "برنامه کوچک قابل مرور"],
  [3, "خواب و کیفیت داده"], [3, "پایان علمی و داده مخالف"], [3, "ارجاع و اختیار مراجع"], [4, "کارنامه و رزومه صادقانه"]
] as const;

const articles = [
  [1, "پرونده قبلی نقطه شروع جلسه بعد"], [1, "وقتی هنوز پاسخ قطعی نداریم"], [2, "انجام‌نشدن تمرین چه می‌گوید؟"], [2, "نمره و زندگی واقعی"],
  [3, "پایان براساس آمادگی"], [3, "فهم خشم بدون تأیید آسیب"], [4, "وقفه در حضور مراجع"], [4, "رزومه‌ای که پشت هر جمله‌اش نمونه هست"]
] as const;

const supervisionCopy = {
  1: { prompt: "یک نمونه بیاور که در آن فکت را از برداشت جدا کردی و یک مورد هنوز نامعلوم مانده است.", choices: ["یک گفته مراجع و یک فرضیه خودم را جدا توضیح می‌دهم.", "تشخیص نهایی را می‌گویم تا معلوم شود درست فهمیده‌ام.", "تعداد مراجع‌های این هفته را گزارش می‌کنم."], preferred: 0, feedback: "داده، فرضیه و مجهول را جدا نگه دار؛ نام تشخیص به‌تنهایی شاهد مهارت نیست." },
  2: { prompt: "انجام‌نشدن یا نتیجه مختلط برنامه نیلوفر، آرش یا یک مراجع تازه را چطور استفاده کردی؟", choices: ["مانع را پرسیدم و برنامه را کوچک‌تر یا متناسب‌تر کردم.", "همکاری مراجع را کم ارزیابی کردم.", "همان برنامه را بدون تغییر دوباره دادم."], preferred: 0, feedback: "انجام‌نشدن برنامه داده‌ای برای اصلاح است، نه نمره همکاری مراجع." },
  3: { prompt: "در شلوغ‌ترین هفته، کدام پرونده پایان، کدام ادامه و کدام کمک بیشتری می‌خواهد؟", choices: ["برای هرکدام به پرونده، ترجیح مراجع و مسئول قدم بعد استناد می‌کنم.", "هرکس بهتر شده پرونده‌اش را می‌بندم.", "تعداد بیشتر مراجع یعنی برای همه آماده‌ام."], preferred: 0, feedback: "پایان، ادامه و انتقال به شواهد طولی، رضایت و تداوم مراقبت وابسته‌اند." },
  4: { prompt: "برای پایان ماه، دو شاهد رشد، یک نیاز یادگیری و وضعیت تداوم هر هفت پرونده را مرور کن.", choices: ["شواهد واقعی را از جلسه و یادداشت نسخه‌دار انتخاب می‌کنم.", "فقط تعداد جلسه‌ها و درآمد را ملاک می‌گیرم.", "بهترشدن مراجع را مستقیماً امتیاز خودم می‌دانم."], preferred: 0, feedback: "کارنامه عملکرد تو با نتیجه مراجع یکی نیست؛ شاهد باید به تصمیم و پیگیری خودت برگردد." }
} as const;

function Brand() {
  return <div className="p2-workspace-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><div><strong>مرکز روان پلاس</strong><small>میز کار درمانگر · فصل دوم</small></div></div>;
}

export function PhaseTwoWorkspace() {
  const state = useGameStore();
  const [tab, setTab] = useState<WorkspaceTab>("calendar");
  const [activeEncounterId, setActiveEncounterId] = useState<string | null>(null);
  const [supervisionChoice, setSupervisionChoice] = useState<number | null>(null);
  const [growthGoal, setGrowthGoal] = useState("");
  const completed = new Set(state.phaseTwoAttempts.map(item => item.encounterId));
  const weekDone = (week: number) => phaseTwoEncounters.filter(item => item.week === week).every(item => completed.has(item.id));
  let currentWeek = 1;
  for (const week of [1, 2, 3]) if (weekDone(week) && state.phaseTwoSupervisions.some(item => item.week === week)) currentWeek = week + 1;
  const supervisionDue = weekDone(currentWeek) && !state.phaseTwoSupervisions.some(item => item.week === currentWeek);
  const nextEncounter = phaseTwoEncounters.find(item => item.week === currentWeek && !completed.has(item.id));
  const activeEncounter = phaseTwoEncounters.find(item => item.id === activeEncounterId);
  const visibleCaseIds = new Set(phaseTwoEncounters.filter(item => item.week <= currentWeek).map(item => item.caseId));
  const visibleReferrals = referrals.filter(item => item.week <= currentWeek);
  const currentWeekEncounters = phaseTwoEncounters.filter(item => item.week === currentWeek);
  const preferredCount = state.phaseTwoAttempts.reduce((sum, item) => sum + item.preferredChoices, 0);
  const totalChoices = state.phaseTwoAttempts.reduce((sum, item) => sum + item.totalChoices, 0);
  const netCredits = state.phaseTwoAttempts.length * 50;

  const clientRows = useMemo(() => Object.entries(phaseTwoCaseMeta).map(([caseId, meta]) => {
    const encounters = phaseTwoEncounters.filter(item => item.caseId === caseId);
    const attempts = state.phaseTwoAttempts.filter(attempt => encounters.some(item => item.id === attempt.encounterId));
    return { caseId, meta, encounters, attempts };
  }), [state.phaseTwoAttempts]);

  if (activeEncounter) return <PhaseTwoEncounter encounter={activeEncounter} onClose={() => setActiveEncounterId(null)} />;

  const openClient = (caseId: string) => {
    const encounters = phaseTwoEncounters.filter(item => item.caseId === caseId);
    const target = encounters.find(item => !completed.has(item.id) && item.week <= currentWeek) ?? [...encounters].reverse().find(item => completed.has(item.id));
    if (target) setActiveEncounterId(target.id);
  };

  const submitSupervision = () => {
    if (supervisionChoice === null || growthGoal.trim().length < 8) return;
    state.completePhaseTwoSupervision({ week: currentWeek, choices: [supervisionChoice], growthGoal });
    setSupervisionChoice(null); setGrowthGoal(""); setTab("calendar");
  };

  const allClinicalDone = state.phaseTwoAttempts.length === phaseTwoEncounters.length;
  const monthReviewDue = allClinicalDone && state.phaseTwoSupervisions.some(item => item.week === 4);

  return <main className="phase-two-workspace-screen">
    <header className="p2-workspace-header"><Brand /><div><small>هفته {currentWeek} · عضو تیم درمان</small><strong>{state.resumeDraft.fullName || "همکار روان پلاس"}</strong></div><button className="secondary-button" onClick={() => state.setStep("phase-two-opening")}>مرور معرفی فصل</button></header>
    <section className="p2-workspace-status"><span><small>پیشرفت فصل</small><strong>{state.phaseTwoAttempts.length} از ۲۰ برخورد</strong></span><span><small>پرونده‌های فعال‌شده</small><strong>{visibleCaseIds.size} از ۷</strong></span><span><small>جلسه بعد</small><strong>{nextEncounter ? `${nextEncounter.client} · تماس ${nextEncounter.session}` : supervisionDue ? "سوپرویژن هفتگی" : monthReviewDue ? "مرور پایان ماه" : "تکمیل شده"}</strong></span><span><small>سوپرویژن</small><strong>{state.phaseTwoSupervisions.length} از ۴ مرور</strong></span><span><small>درآمد نمایشی خالص</small><strong>{netCredits} اعتبار بازی</strong></span></section>
    <nav className="therapist-desk-nav p2-stable-nav" aria-label="میز کار ثابت درمانگر">
      <button className={tab === "calendar" ? "active" : ""} onClick={() => setTab("calendar")}>تقویم</button><button className={tab === "files" ? "active" : ""} onClick={() => setTab("files")}>پرونده‌ها</button><button className={tab === "inbox" ? "active" : ""} onClick={() => setTab("inbox")}>پیام‌ها</button><button className={tab === "supervision" ? "active" : ""} onClick={() => setTab("supervision")}>سوپرویژن</button><button className={tab === "learning" ? "active" : ""} onClick={() => setTab("learning")}>آموزش و ابزار</button><button className={tab === "team" ? "active" : ""} onClick={() => setTab("team")}>تالار و اخبار</button><button className={tab === "finance" ? "active" : ""} onClick={() => setTab("finance")}>مالی</button><button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>پروفایل</button>
    </nav>

    {tab === "calendar" && <section className="p2-desk-shell"><article className="p2-desk-lead"><div className="document-kicker">برنامه حرفه‌ای · هفته {currentWeek}</div><h1>{nextEncounter ? `جلسه بعدی: ${nextEncounter.client}، تماس ${nextEncounter.session}` : supervisionDue ? "برخوردهای هفته ثبت شدند؛ زمان سوپرویژن است" : monthReviewDue ? "برای مرور پایان ماه آماده‌ای" : "فصل دوم ثبت شد"}</h1><p>{nextEncounter ? "پیش از ورود، خلاصه ارجاع یا تمام یادداشت‌های قبلی همان مراجع را مرور و برنامه جلسه پیش رو را ثبت کن." : "جلسه بعدی خودکار شروع نمی‌شود؛ ابتدا خروجی حرفه‌ای این هفته را کامل کن."}</p>{nextEncounter && <button className="primary-button" onClick={() => setActiveEncounterId(nextEncounter.id)}>مرور پرونده و شروع جلسه</button>}{supervisionDue && <button className="primary-button" onClick={() => setTab("supervision")}>ورود به جلسه دکتر شعبانی</button>}{monthReviewDue && !state.phaseTwoMonthReviewCompleted && <button className="primary-button" onClick={() => setTab("supervision")}>مرور نهایی ماه</button>}</article><aside className="p2-supervision-card"><strong>قاعده ثابت</strong><p>پرونده‌خوانی → برنامه → جلسه → یادداشت → بازخورد</p><small>هیچ پرونده‌ای با تغییر هفته ناپدید یا از نو ساخته نمی‌شود.</small></aside><div className="p2-client-calendar">{currentWeekEncounters.map(item => <article key={item.id} className={completed.has(item.id) ? "done" : item.id === nextEncounter?.id ? "active" : "planned"}><div className={`p2-calendar-client-image ${item.client === "آرش" ? "arash-crop" : ""}`} style={{ backgroundImage: `url(${item.visual.image})` }} /><div><small>روز {item.day} · {item.time}</small><strong>{item.client} · تماس {item.session}</strong><span>{completed.has(item.id) ? "جلسه و یادداشت ثبت شد" : item.id === nextEncounter?.id ? "آماده مرور پرونده" : "پس از جلسه قبلی فعال می‌شود"}</span></div><button className="secondary-button" disabled={!completed.has(item.id) && item.id !== nextEncounter?.id} onClick={() => setActiveEncounterId(item.id)}>{completed.has(item.id) ? "مرور نتیجه" : "ورود"}</button></article>)}</div></section>}

    {tab === "files" && <section className="p2-workspace-section"><div className="document-kicker">پرونده طولی؛ سابقه فصل قبل حفظ می‌شود</div><h1>هفت پرونده فصل دوم</h1><p>نیلوفر و آرش تمام یادداشت‌های ماه اولِ همین اجرا را همراه دارند. پنج مراجع تازه ابتدا خلاصه ارجاع و سپس یادداشت جلسه‌های خودشان را می‌بینند.</p><div className="p2-file-grid">{clientRows.map(row => <button key={row.caseId} disabled={!visibleCaseIds.has(row.caseId)} onClick={() => openClient(row.caseId)}><strong>{row.meta.name}</strong><span>{row.attempts.length} جلسه ثبت‌شده از {row.encounters.length} جلسه این فصل</span><small>{row.caseId.startsWith("CASE-P1") ? "ادامه با سابقه ماه اول" : visibleCaseIds.has(row.caseId) ? "پرونده فعال" : "هنوز ارجاع نرسیده"}</small></button>)}</div></section>}

    {tab === "inbox" && <section className="p2-workspace-section p2-referral-inbox"><div className="document-kicker">ورود هر مراجع قابل ردگیری است</div><h1>پیام‌ها و صندوق ارجاع</h1><p>روژان و مهین در جلسه آغاز ماه به برنامه می‌آیند؛ فرهاد در هفته دوم و شیوا و کامران در هفته سوم پیام جداگانه می‌گیرند. اطلاعات هفته آینده زودتر نمایش داده نمی‌شود.</p><div className="p2-referral-grid">{visibleReferrals.map(item => { const meta = phaseTwoCaseMeta[item.caseId as keyof typeof phaseTwoCaseMeta]; return <article key={item.caseId} className="unlocked"><div className="p2-referral-thumb" style={{ backgroundImage: `url(${meta.image})` }} /><div><small>هفته {item.week}</small><h2>{item.title}</h2><strong>{item.channel}</strong><p>{meta.referral}</p><span>خلاصه محدود؛ نه تشخیص قطعی</span></div><button className="secondary-button" onClick={() => openClient(item.caseId)}>باز کردن پرونده</button></article>; })}</div><aside className="p2-future-referral-rule"><strong>{referrals.length - visibleReferrals.length} پیام آینده پنهان مانده است.</strong><span>با رسیدن زمان داستانی، همان پیام در صندوق و همان مراجع در تقویم ظاهر می‌شود.</span></aside></section>}

    {tab === "supervision" && <section className="p2-workspace-section p2-supervision-workspace"><div className="document-kicker">دکتر محسن شعبانی · هفته {currentWeek}</div><h1>{currentWeek === 4 && allClinicalDone ? "سوپرویژن هفته چهارم و مرور پایان ماه" : "سوپرویژن چندپرونده‌ای"}</h1>{supervisionDue ? <><p>{supervisionCopy[currentWeek as keyof typeof supervisionCopy].prompt}</p><div className="p2-supervision-choices">{supervisionCopy[currentWeek as keyof typeof supervisionCopy].choices.map((choice, index) => <button key={choice} className={supervisionChoice === index ? "selected" : ""} onClick={() => setSupervisionChoice(index)}>{choice}</button>)}</div>{supervisionChoice !== null && <aside className={supervisionChoice === supervisionCopy[currentWeek as keyof typeof supervisionCopy].preferred ? "preferred" : "repair"}><strong>بازخورد دکتر شعبانی</strong><p>{supervisionCopy[currentWeek as keyof typeof supervisionCopy].feedback}</p></aside>}<label><span>اقدام رشد هفته بعد</span><textarea value={growthGoal} onChange={event => setGrowthGoal(event.target.value)} placeholder="یک اقدام مشخص، یک پرونده و زمان مرور بنویس…" /></label><button className="primary-button" disabled={supervisionChoice === null || growthGoal.trim().length < 8} onClick={submitSupervision}>ثبت سوپرویژن و بازکردن هفته بعد</button></> : currentWeek === 4 && allClinicalDone && !state.phaseTwoMonthReviewCompleted ? <MonthReview onComplete={() => state.completePhaseTwoMonthReview()} attempts={state.phaseTwoAttempts.length} preferred={preferredCount} total={totalChoices} /> : <><p>این جلسه پس از ثبت تمام برخوردها و یادداشت‌های همین هفته فعال می‌شود.</p><div className="p2-week-progress">{currentWeekEncounters.map(item => <span key={item.id}>{completed.has(item.id) ? "✓" : "○"} {item.client} · تماس {item.session}</span>)}</div></>}</section>}

    {tab === "learning" && <section className="p2-workspace-section"><div className="document-kicker">رایگان و بدون شرط خرید</div><h1>تمرین‌های مهارتی و ابزارهای فصل دوم</h1><p>آموزش ضروری این مسیر رایگان است. ابزار واقعی فقط با نسخه دقیق آزادشده اجرا می‌شود؛ در غیر این صورت مصاحبه و پایش معتبر ادامه دارد.</p><div className="p2-learning-grid">{labs.map(([week, title], index) => <article key={title} className={week <= currentWeek ? "unlocked" : "locked"}><small>LAB{String(index + 1).padStart(2, "0")} · هفته {week}</small><strong>{title}</strong><span>{week <= currentWeek ? "در دسترس برای تمرین" : "در هفته مربوط باز می‌شود"}</span></article>)}</div></section>}

    {tab === "team" && <section className="p2-workspace-section"><div className="document-kicker">تالار داخلی و خبرنامه علمی</div><h1>گفت‌وگوی تیم و محتوای امروز</h1><p>این بخش ارتباط داخل مرکز است؛ داده محرمانه مراجع در پست عمومی قرار نمی‌گیرد.</p><div className="p2-learning-grid">{articles.filter(([week]) => week <= currentWeek).map(([week, title]) => <article key={title} className="unlocked"><small>هفته {week} · مقاله کوتاه</small><strong>{title}</strong><span>خواندن اختیاری؛ بدون خرید و بدون ساخت صلاحیت خودکار</span></article>)}</div></section>}

    {tab === "finance" && <section className="p2-workspace-section"><div className="document-kicker">دفتر نمایشی؛ نه قیمت یا پول واقعی</div><h1>درآمد همکاری ۵۰/۵۰</h1><p>هر جلسه کامل و ثبت‌شده در این نمونه ۱۰۰ اعتبار بازی دارد: ۵۰ سهم مرکز و ۵۰ سهم بازیکن. ارجاع، کلیک یا جلسه ناتمام درآمد کامل نمی‌سازد.</p><div className="p2-finance-summary"><span><small>جلسه ثبت‌شده</small><strong>{state.phaseTwoAttempts.length}</strong></span><span><small>درآمد ناخالص نمایشی</small><strong>{state.phaseTwoAttempts.length * 100}</strong></span><span><small>سهم مرکز</small><strong>{state.phaseTwoAttempts.length * 50}</strong></span><span><small>سهم بازیکن</small><strong>{netCredits}</strong></span></div></section>}

    {tab === "profile" && <section className="p2-workspace-section"><h1>پروفایل و رزومه حرفه‌ای</h1><dl><dt>نام</dt><dd>{state.resumeDraft.fullName || "ثبت نشده"}</dd><dt>رشته و گرایش</dt><dd>{state.resumeDraft.specialization || "گرایش هنوز ثبت نشده"}</dd><dt>نقش جاری</dt><dd>روان‌شناس تحت سوپرویژن · مرکز روان پلاس</dd><dt>شواهد فصل دوم</dt><dd>{state.phaseTwoAttempts.length ? `${state.phaseTwoAttempts.length} برخورد ثبت‌شده و ${state.phaseTwoSupervisions.length} مرور سوپرویژن` : "پس از انجام کار واقعی اضافه می‌شود."}</dd></dl><p>افزودن عبارت تازه به رزومه در پایان ماه پیشنهاد می‌شود؛ صرف دیدن آموزش یا نام یک آزمون مهارت قطعی نمی‌سازد.</p></section>}
  </main>;
}

function MonthReview({ onComplete, attempts, preferred, total }: { onComplete: () => void; attempts: number; preferred: number; total: number }) {
  const handoff = [["نیلوفر", "پایان توافقی، انتقال یا توقف پایان براساس شواهد واقعی"], ["آرش", "ادامه با بازیکن در فصل سوم"], ["روژان", "ادامه درمان و مرور نتیجه آزمایش"], ["فرهاد", "ادامه مسیر اولیه و هماهنگی لازم"], ["شیوا", "ادامه مسیر خواب با داده دفترچه"], ["کامران", "انتقال گرم با رضایت و رسید"], ["مهین", "ادامه با وقت بعد؛ وقفه در فصل سوم رخ می‌دهد"]];
  return <div className="p2-month-review"><p>دکتر شعبانی: «این ماه فقط تعداد مراجع‌ها مهم نیست؛ کیفیت سؤال، ثبت، پیگیری، اختیار مراجع و شناخت حدود کارت را با شواهد مرور می‌کنیم.»</p><div className="p2-month-metrics"><span><small>برخورد کامل</small><strong>{attempts} از ۲۰</strong></span><span><small>تصمیم حرفه‌ای</small><strong>{preferred} از {total}</strong></span><span><small>وضعیت</small><strong>آماده handoff ماه</strong></span></div><div className="p2-handoff-list">{handoff.map(([name, status]) => <article key={name}><strong>{name}</strong><span>{status}</span></article>)}</div><button className="primary-button" onClick={onComplete}>ثبت کارنامه ماه و حفظ پرونده‌ها برای فصل سوم</button></div>;
}
