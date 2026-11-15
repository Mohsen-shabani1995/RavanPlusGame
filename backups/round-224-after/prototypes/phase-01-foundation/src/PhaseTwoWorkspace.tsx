import { phaseTwoDayLabel } from "./phaseTwoCalendar";
import { useMemo, useState } from "react";
import { PhaseTwoEncounter } from "./PhaseTwoEncounter";
import { phaseTwoCaseMeta, phaseTwoEncounters } from "./phaseTwoData.generated";
import { useGameStore } from "./state/useGameStore";

import { PhaseTwoSupervision, PhaseTwoMonthReview } from "./PhaseTwoSupervision";

import { PhaseTwoProfile } from "./PhaseTwoProfile";
import { phaseTwoDispositionForDesk } from "./phaseTwoDispositionForDesk";
import { PhaseTwoNiloufarClosure } from "./NiloufarClosingScene";
import { getNiloufarClosure, niloufarPreclosingReady } from "./phaseTwoNiloufarClosure";
import { PhaseTwoKamranRecovery } from "./KamranSupportReviewScene";
import { getKamranRecovery, kamranRecoveryAvailable } from "./phaseTwoKamranRecovery";
import "./phaseTwoNotices.css";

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

function Brand() {
  return <div className="p2-workspace-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><div><strong>مرکز روان پلاس</strong><small>میز کار درمانگر · فصل دوم</small></div></div>;
}

export function PhaseTwoWorkspace() {
  const state = useGameStore();
  const [tab, setTab] = useState<WorkspaceTab>("calendar");
  const [activeEncounterId, setActiveEncounterId] = useState<string | null>(null);
  const [supervisionWeek, setSupervisionWeek] = useState<number | null>(null);
  const [monthReview, setMonthReview] = useState(false);
  const [kamranReview, setKamranReview] = useState(false);
  const [niloufarReview, setNiloufarReview] = useState<"prepare" | "summary" | null>(null);
  const [calendarWeek, setCalendarWeek] = useState<number | null>(null);
  const completed = new Set(state.phaseTwoAttempts.map(item => item.encounterId));
  const weekDone = (week: number) => phaseTwoEncounters.filter(item => item.week === week).every(item => completed.has(item.id));
  let currentWeek = 1;
  for (const week of [1, 2, 3]) {
    if (weekDone(week) && state.phaseTwoSupervisions.some(item => item.week === week)) currentWeek = week + 1;
    else break;
  }
  const supervisionDue = weekDone(currentWeek) && !state.phaseTwoSupervisions.some(item => item.week === currentWeek);
  const nextEncounter = phaseTwoEncounters.find(item => item.week === currentWeek && !completed.has(item.id));
  const activeEncounter = phaseTwoEncounters.find(item => item.id === activeEncounterId);
  const visibleCaseIds = new Set(phaseTwoEncounters.filter(item => item.week <= currentWeek).map(item => item.caseId));
  const visibleReferrals = referrals.filter(item => item.week <= currentWeek);
  const referralRead = (caseId: string) => Boolean(state.desk.quickNotes[`p2-referral-read-${caseId}`]) || phaseTwoEncounters.some(e => e.caseId === caseId && completed.has(e.id));
  const unreadReferrals = visibleReferrals.filter(item => !referralRead(item.caseId));
  const pendingReferral = nextEncounter && visibleReferrals.find(item => item.caseId === nextEncounter.caseId && !referralRead(item.caseId));
  const currentWeekEncounters = phaseTwoEncounters.filter(item => item.week === currentWeek);
  const netCredits = state.phaseTwoAttempts.length * 50;
  const shownWeek = calendarWeek ?? currentWeek;
  const calendarEncounters = phaseTwoEncounters.filter(e => e.week === shownWeek);

  const clientRows = useMemo(() => Object.entries(phaseTwoCaseMeta).map(([caseId, meta]) => {
    const encounters = phaseTwoEncounters.filter(item => item.caseId === caseId);
    const attempts = state.phaseTwoAttempts.filter(attempt => encounters.some(item => item.id === attempt.encounterId));
    return { caseId, meta, encounters, attempts };
  }), [state.phaseTwoAttempts]);

  const nilFinalDone = completed.has("P2-W3-NIL-03");
  const nilClosure = getNiloufarClosure(state.phaseTwoAttempts, state.desk.quickNotes);
  const pendingNilClosure = nilFinalDone && niloufarPreclosingReady(state.phaseTwoAttempts, state.desk.quickNotes) && !nilClosure;
  const kamranReviewAvailable = kamranRecoveryAvailable(state.phaseTwoAttempts,state.phaseTwoSupervisions);
  const kamranRecovery = getKamranRecovery(state.phaseTwoAttempts,state.phaseTwoSupervisions,state.desk.quickNotes);
  const openEncounter = (id: string) => {
    if (pendingNilClosure) { setNiloufarReview("summary"); return; }
    if (id === "P2-W3-NIL-03" && nextEncounter?.id === id && !completed.has(id) && !niloufarPreclosingReady(state.phaseTwoAttempts, state.desk.quickNotes)) setNiloufarReview("prepare");
    else setActiveEncounterId(id);
  };
  if (niloufarReview) return <PhaseTwoNiloufarClosure mode={niloufarReview} onClose={() => setNiloufarReview(null)} onContinue={() => { const wasPrepare = niloufarReview === "prepare"; setNiloufarReview(null); if (wasPrepare) setActiveEncounterId("P2-W3-NIL-03"); }} />;
  if (kamranReview) return <PhaseTwoKamranRecovery onClose={() => setKamranReview(false)} />;
  if (supervisionWeek) return <PhaseTwoSupervision week={supervisionWeek} onClose={() => { setSupervisionWeek(null); setTab("calendar"); }} />;
  if (monthReview) return <PhaseTwoMonthReview onClose={() => { setMonthReview(false); setTab("calendar"); }} />;
  if (activeEncounter) return <PhaseTwoEncounter key={activeEncounter.id} readOnly={!completed.has(activeEncounter.id) && nextEncounter?.id !== activeEncounter.id} encounter={activeEncounter} onClose={() => { setActiveEncounterId(null); if (activeEncounter.id === "P2-W3-NIL-03" && useGameStore.getState().phaseTwoAttempts.some(a => a.encounterId === activeEncounter.id) && !getNiloufarClosure(useGameStore.getState().phaseTwoAttempts, useGameStore.getState().desk.quickNotes)) setNiloufarReview("summary"); }} />;

  const openClient = (caseId: string) => {
    const encounters = phaseTwoEncounters.filter(item => item.caseId === caseId);
    const target = encounters.find(item => !completed.has(item.id) && item.week <= currentWeek) ?? [...encounters].reverse().find(item => completed.has(item.id));
    if (target) {
      const referral = referrals.find(item => item.caseId === caseId);
      if (referral && !referralRead(caseId)) { setTab("inbox"); return; }
      openEncounter(target.id);
    }
  };

  const acknowledgeReferral = (caseId: string) => {
    state.changeDesk(desk => ({ ...desk, quickNotes: { ...desk.quickNotes, [`p2-referral-read-${caseId}`]: `نامه ارجاع و اولین وقت در هفته ${currentWeek} خوانده شد.` } }));
  };

  const allClinicalDone = phaseTwoEncounters.every(e => completed.has(e.id));
  const monthReviewDue = allClinicalDone && state.phaseTwoSupervisions.some(item => item.week === 4);

  return <main className="phase-two-workspace-screen">
    <header className="p2-workspace-header"><Brand /><div><small>هفته {currentWeek} · عضو تیم درمان</small><strong>{state.resumeDraft.fullName || "همکار روان پلاس"}</strong></div><button className="secondary-button" onClick={() => state.setStep("phase-two-opening")}>مرور معرفی فصل</button></header>
    <section className="p2-workspace-status"><span><small>پیشرفت فصل</small><strong>{state.phaseTwoAttempts.length} از ۲۰ برخورد</strong></span><span><small>پرونده‌های فعال‌شده</small><strong>{visibleCaseIds.size} از ۷</strong></span><span><small>جلسه بعد</small><strong>{nextEncounter ? `${nextEncounter.client} · تماس ${nextEncounter.session}` : supervisionDue ? "سوپرویژن هفتگی" : monthReviewDue && !state.phaseTwoMonthReviewCompleted ? "مرور پایان ماه" : "کارنامه ثبت شد"}</strong></span><span><small>سوپرویژن</small><strong>{state.phaseTwoSupervisions.length} از ۴ مرور</strong></span><span><small>درآمد نمایشی خالص</small><strong>{netCredits} اعتبار بازی</strong></span></section>
    <nav className="therapist-desk-nav p2-stable-nav" aria-label="میز کار ثابت درمانگر">
      <button className={tab === "calendar" ? "active" : ""} onClick={() => setTab("calendar")}>تقویم</button><button className={tab === "files" ? "active" : ""} onClick={() => setTab("files")}>پرونده‌ها</button><button className={[tab === "inbox" ? "active" : "", unreadReferrals.length > 0 ? "p2-inbox-unread" : ""].join(" ")} onClick={() => setTab("inbox")}>پیام‌ها {unreadReferrals.length > 0 && <span className="p2-new-message-label">پیام تازه</span>}{unreadReferrals.length > 0 && <b aria-label={`${unreadReferrals.length} پیام نخوانده`}>({unreadReferrals.length})</b>}</button><button className={tab === "supervision" ? "active" : ""} onClick={() => setTab("supervision")}>سوپرویژن</button><button className={tab === "learning" ? "active" : ""} onClick={() => setTab("learning")}>آموزش و ابزار</button><button className={tab === "team" ? "active" : ""} onClick={() => setTab("team")}>تالار و اخبار</button><button className={tab === "finance" ? "active" : ""} onClick={() => setTab("finance")}>مالی</button><button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>پروفایل</button>
    </nav>

    {nilFinalDone && <section className="p2-continuity-notice" role="status"><strong>پرونده نیلوفر · {nilClosure?.outcome === 'limited-ending' ? 'پایان مشترک هدف محدود ثبت شد' : nilClosure ? 'مراقبت ادامه دارد؛ پیگیری با مرکز' : 'جمع‌بندی پایان یا ادامه هنوز ثبت نشده'}</strong><p>جلسه هفتم، جلسه مرور تغییرها و نیازهای باقی‌مانده است. نیلوفر از پرونده‌ها حذف نمی‌شود؛ وضعیت و برنامه بازگشت یا پیگیری او اینجا باقی می‌ماند.</p><button className="secondary-button" onClick={() => setNiloufarReview("summary")}>مرور جمع‌بندی نیلوفر</button></section>}
    {unreadReferrals.length > 0 && tab !== "inbox" && <section className="p2-data-notice p2-referral-announcement" role="status"><strong>پذیرش پیام تازه دارد: {unreadReferrals.map(item => phaseTwoCaseMeta[item.caseId as keyof typeof phaseTwoCaseMeta].name).join("، ")}</strong><p>دکتر شعبانی این پرونده‌ها را برای شروع ارزیابی به تو معرفی کرده است. نامه معرفی، اطلاعات اولیه و اولین وقت در صندوق پیام‌هاست؛ پیش از ورود به جلسه آن را بخوان.</p><button className="primary-button" onClick={() => setTab("inbox")}>خواندن {unreadReferrals.length} نامه ارجاع تازه</button></section>}

    {tab === "calendar" && <section className="p2-desk-shell"><article className="p2-desk-lead"><div className="document-kicker">برنامه حرفه‌ای · هفته {currentWeek}</div><h1>{nextEncounter ? `جلسه بعدی: ${nextEncounter.client}، تماس ${nextEncounter.session}` : supervisionDue ? "برخوردهای هفته ثبت شدند؛ زمان سوپرویژن است" : monthReviewDue && !state.phaseTwoMonthReviewCompleted ? "برای مرور پایان ماه آماده‌ای" : "فصل دوم ثبت شد؛ مسیرت محفوظ است"}</h1><p>{nextEncounter ? "پیش از ورود، خلاصه ارجاع یا تمام یادداشت‌های قبلی همان مراجع را مرور و برنامه جلسه پیش رو را ثبت کن." : state.phaseTwoMonthReviewCompleted ? "پرونده‌ها، یادداشت‌ها و هدف ماه بعد محفوظ‌اند. می‌توانی کارنامه و پرونده‌ها را دوباره ببینی؛ شروع فصل سوم با همان سابقه در دسترس است." : "جلسه بعدی خودکار شروع نمی‌شود؛ ابتدا خروجی حرفه‌ای این هفته را کامل کن."}</p>{nextEncounter && <button className="primary-button" onClick={() => pendingReferral ? setTab("inbox") : openEncounter(nextEncounter.id)}>{pendingReferral ? `ابتدا نامه ارجاع ${nextEncounter.client} را بخوان` : "مرور پرونده و شروع جلسه"}</button>}{supervisionDue && <button className="primary-button" onClick={() => setTab("supervision")}>ورود به جلسه دکتر شعبانی</button>}{monthReviewDue && <button className="primary-button" onClick={() => setMonthReview(true)}>{state.phaseTwoMonthReviewCompleted ? "مرور دوباره کارنامه ماه" : "مرور نهایی ماه"}</button>}{kamranReviewAvailable && <button className="secondary-button" onClick={() => setKamranReview(true)}>{kamranRecovery ? 'مرور پیگیری ثبت‌شده کامران' : 'تکمیل رضایت و هماهنگی ادامه کامران'}</button>}{state.phaseTwoMonthReviewCompleted && <a className="primary-button" href="/?chapter=3">شروع فصل سوم با همین سابقه</a>}</article><aside className="p2-supervision-card"><strong>قاعده ثابت</strong><p>پرونده‌خوانی → برنامه → جلسه → یادداشت → سوپرویژن هفتگی</p><small>هیچ پرونده‌ای با تغییر هفته ناپدید یا از نو ساخته نمی‌شود.</small></aside><div className="p2-calendar-week-picker" aria-label="هفته تقویم">{[1,2,3,4].map(w=><button key={w} disabled={w>currentWeek} className={shownWeek===w ? "active" : ""} onClick={()=>setCalendarWeek(w)}>هفته {w}</button>)}<p>جلسات هفته {shownWeek}؛ سوپرویژن پس از ثبت جلسات همان هفته انجام می‌شود.</p></div><div className="p2-client-calendar">{calendarEncounters.map(item => <article key={item.id} className={completed.has(item.id) ? "done" : item.id === nextEncounter?.id ? "active" : "planned"}><div className={`p2-calendar-client-image ${item.client === "آرش" ? "arash-crop" : ""}`} style={{ backgroundImage: `url(${item.visual.image})` }} /><div><small>{phaseTwoDayLabel(item.day)} · {item.time}</small><strong>{item.client} · تماس {item.session}</strong><span>{completed.has(item.id) ? "جلسه و یادداشت ثبت شد" : item.id === nextEncounter?.id ? "آماده مرور پرونده" : "پس از جلسه قبلی فعال می‌شود"}</span></div><button className="secondary-button" disabled={!completed.has(item.id) && item.id !== nextEncounter?.id} onClick={() => { if (!completed.has(item.id) && !item.inheritedPhaseOneState && !referralRead(item.caseId)) setTab("inbox"); else openEncounter(item.id); }}>{completed.has(item.id) ? "مرور نتیجه" : referralRead(item.caseId) || item.inheritedPhaseOneState ? "ورود" : "نامه ارجاع"}</button></article>)}</div></section>}

    {tab === "files" && <section className="p2-workspace-section"><div className="document-kicker">پرونده طولی؛ سابقه فصل قبل حفظ می‌شود</div><h1>پرونده‌های در دسترس</h1>{kamranReviewAvailable && <button className="secondary-button" onClick={() => setKamranReview(true)}>{kamranRecovery ? 'کامران: مشاهده پیگیری تازه و وقت بعد' : 'کامران: مرور حمایتی و تکمیل هماهنگی'}</button>}<p>نیلوفر و آرش تمام یادداشت‌های ماه اولِ همین اجرا را همراه دارند. پنج مراجع تازه ابتدا خلاصه ارجاع و سپس یادداشت جلسه‌های خودشان را می‌بینند.</p><div className="p2-file-grid">{clientRows.filter(row => visibleCaseIds.has(row.caseId)).map(row => <button key={row.caseId} disabled={!visibleCaseIds.has(row.caseId)} onClick={() => openClient(row.caseId)}><strong>{row.meta.name}</strong><span>{row.attempts.length} جلسه ثبت‌شده از {row.encounters.length} جلسه این فصل</span><small>{row.attempts.length === row.encounters.length ? phaseTwoDispositionForDesk(row.meta.name, state.phaseTwoAttempts, state.phaseTwoSupervisions, state.desk.quickNotes).status : row.caseId.startsWith("CASE-P1") ? "ادامه با سابقه ماه اول" : "پرونده فعال"}</small></button>)}</div></section>}

    {tab === "inbox" && <section className="p2-workspace-section p2-referral-inbox"><div className="document-kicker">ورود هر مراجع قابل ردگیری است</div><h1>پیام‌ها و صندوق ارجاع</h1><p>هر مراجع تازه با پیام جداگانه به برنامه می‌آید. خلاصه ارجاع، دلیل مراجعه و اولین وقت او را پیش از جلسه در همین صندوق می‌بینی؛ پیام‌های آینده با پیشرفت هفته‌ها می‌رسند.</p><div className="p2-referral-grid">{visibleReferrals.map(item => { const meta = phaseTwoCaseMeta[item.caseId as keyof typeof phaseTwoCaseMeta]; return <article key={item.caseId} className="unlocked"><div className="p2-referral-thumb" style={{ backgroundImage: `url(${meta.image})` }} /><div><small>هفته {item.week}</small><h2>{item.title} {!referralRead(item.caseId) && <small>· تازه / نخوانده</small>}</h2><strong>{item.channel}</strong><p>{meta.referral}</p><p><b>اولین وقت:</b> {(() => { const first = phaseTwoEncounters.find(e => e.caseId === item.caseId); return first ? `هفته ${first.week} · ${phaseTwoDayLabel(first.day)} · ساعت ${first.time}` : "در انتظار هماهنگی پذیرش"; })()}</p><p>پیام پذیرش: «این معرفی برای شروع گفت‌وگوست. در جلسه اول، دلیل مراجعه را از خود مراجع می‌شنوی و موارد نیازمند بررسی را مشخص می‌کنی.»</p><span>اطلاعات اولیه؛ تشخیص نهایی هنوز تعیین نشده است.</span></div><div>{!referralRead(item.caseId) ? <button className="primary-button" onClick={() => acknowledgeReferral(item.caseId)}>نامه و اولین وقت را خواندم</button> : <button className="secondary-button" onClick={() => openClient(item.caseId)}>باز کردن پرونده</button>}</div></article>; })}</div><aside className="p2-future-referral-rule"><strong>{referrals.length - visibleReferrals.length} پیام آینده پنهان مانده است.</strong><span>با رسیدن زمان داستانی، همان پیام در صندوق و همان مراجع در تقویم ظاهر می‌شود.</span></aside></section>}

    {tab === "supervision" && <section className="p2-workspace-section p2-supervision-workspace"><div className="document-kicker">دکتر محسن شعبانی · مرور هفتگی</div><h1>پرونده‌ها، تصمیم‌ها و برنامه رشد</h1><p>هر هفته انتخاب‌های واقعی همان پرونده‌ها را مرور می‌کنیم؛ پاسخ مراجع، تصمیم تو و پیشنهاد اصلاحی کنار هم قرار می‌گیرند.</p><div className="p2-supervision-launch"><div>{supervisionDue ? <button className="primary-button" onClick={() => pendingNilClosure ? setNiloufarReview("summary") : setSupervisionWeek(currentWeek)}>ورود به سوپرویژن هفته {currentWeek}</button> : <p>سوپرویژن پس از ثبت برخوردهای همان هفته فعال می‌شود.</p>}{state.phaseTwoSupervisions.map(item => <button className="secondary-button" key={item.week} onClick={() => setSupervisionWeek(item.week)}>مرور سوپرویژن هفته {item.week}</button>)}{monthReviewDue && <button className="primary-button" onClick={() => setMonthReview(true)}>{state.phaseTwoMonthReviewCompleted ? "مرور دوباره کارنامه ماه" : "جلسه نهایی و کارنامه ماه"}</button>}</div></div><div className="p2-week-progress">{currentWeekEncounters.map(item => <span key={item.id}>{completed.has(item.id) ? "✓" : "○"} {item.client} · جلسه {item.session}</span>)}</div></section>}

    {tab === "learning" && <section className="p2-workspace-section"><div className="document-kicker">رایگان و بدون شرط خرید</div><h1>تمرین‌های مهارتی و ابزارهای فصل دوم</h1><p>آموزش ضروری این مسیر رایگان است. ابزار واقعی فقط با نسخه دقیق آزادشده اجرا می‌شود؛ در غیر این صورت مصاحبه و پایش معتبر ادامه دارد.</p><div className="p2-learning-grid">{labs.map(([week, title], index) => <article key={title} className={week <= currentWeek ? "unlocked" : "locked"}><small>LAB{String(index + 1).padStart(2, "0")} · هفته {week}</small><strong>{title}</strong><span>{week <= currentWeek ? "معرفی تمرین؛ نسخه تعاملی در این نمونه هنوز فعال نیست" : "معرفی در هفته مربوط"}</span></article>)}</div></section>}

    {tab === "team" && <section className="p2-workspace-section"><div className="document-kicker">تالار داخلی و خبرنامه علمی</div><h1>گفت‌وگوی تیم و محتوای امروز</h1><p>این بخش ارتباط داخل مرکز است؛ داده محرمانه مراجع در پست عمومی قرار نمی‌گیرد.</p><div className="p2-learning-grid">{articles.filter(([week]) => week <= currentWeek).map(([week, title]) => <article key={title} className="unlocked"><small>هفته {week} · موضوع پیشنهادی</small><strong>{title}</strong><span>پیش‌نمایش موضوع؛ مقاله و گفت‌وگوی تعاملی هنوز فعال نیست</span></article>)}</div></section>}

    {tab === "finance" && <section className="p2-workspace-section"><div className="document-kicker">دفتر نمایشی؛ نه قیمت یا پول واقعی</div><h1>درآمد همکاری ۵۰/۵۰</h1><p>هر جلسه کامل و ثبت‌شده در این نمونه ۱۰۰ اعتبار بازی دارد: ۵۰ سهم مرکز و ۵۰ سهم بازیکن. ارجاع، کلیک یا جلسه ناتمام درآمد کامل نمی‌سازد.</p><div className="p2-finance-summary"><span><small>جلسه ثبت‌شده</small><strong>{state.phaseTwoAttempts.length}</strong></span><span><small>درآمد ناخالص نمایشی</small><strong>{state.phaseTwoAttempts.length * 100}</strong></span><span><small>سهم مرکز</small><strong>{state.phaseTwoAttempts.length * 50}</strong></span><span><small>سهم بازیکن</small><strong>{netCredits}</strong></span></div></section>}

    {tab === "profile" && <PhaseTwoProfile />}
  </main>;
}

