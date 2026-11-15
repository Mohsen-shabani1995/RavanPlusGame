import { useMemo, useState } from "react";
import { useGameStore } from "./state/useGameStore";
import type { ClinicalNoteDraft, PhaseTwoOpeningScene } from "./types";

const sceneOrder: { id: PhaseTwoOpeningScene; label: string }[] = [
  { id: "letter", label: "نامه همکاری" },
  { id: "center", label: "بازگشت به مرکز" },
  { id: "workspace", label: "میز کار تازه" },
  { id: "supervisor", label: "جلسه آغاز ماه" },
  { id: "continuity", label: "مرور دو پرونده" },
  { id: "day-end", label: "پایان روز اول" },
  { id: "referral", label: "ارجاع روز دوم" },
  { id: "week-one", label: "برنامه هفته اول" }
];

const sceneImages: Record<PhaseTwoOpeningScene, string> = {
  letter: "./visuals/orientation-player-room-v1.png",
  center: "./visuals/orientation-reception-v1.png",
  workspace: "./visuals/orientation-player-room-v1.png",
  supervisor: "./visuals/interview-dr-shabani-scene-v2.png",
  continuity: "./visuals/orientation-fictional-record-v1.png",
  "day-end": "./visuals/orientation-player-room-v1.png",
  referral: "./visuals/clinical-session-clean-player-woman-v1.png",
  "week-one": "./visuals/orientation-player-room-v1.png"
};

const toolCards = [
  { id: "calendar", title: "تقویم حرفه‌ای", text: "مرور پرونده، جلسه، ثبت یادداشت و سوپرویژن را کنار هم نگه می‌دارد." },
  { id: "team", title: "تالار همکاران", text: "پیام‌های عمومی و علمی مرکز؛ اطلاعات محرمانه مراجع اینجا نوشته نمی‌شود." },
  { id: "referrals", title: "صندوق ارجاع", text: "ارجاع تازه را بررسی می‌کنی؛ پذیرش، سؤال یا انتقال باید دلیل حرفه‌ای داشته باشد." },
  { id: "finance", title: "خلاصه مالی", text: "قرارداد ۵۰/۵۰ حفظ شده است؛ جلسه انجام‌نشده یا پاسخ طلایی درآمد مصنوعی نمی‌سازد." }
];

const supervisorTopics = [
  {
    id: "change",
    question: "این ماه چه چیزی نسبت به ماه آزمایشی تغییر کرده؟",
    answer: "مسئولیتت بیشتر شده، اما سوپرویژن ادامه دارد. تعداد مراجع تنها معیار رشد نیست؛ آماده‌سازی، ثبت و تداوم هم بخشی از کار توست."
  },
  {
    id: "continuity",
    question: "برای نیلوفر و آرش اول چه چیزی را مرور کنم؟",
    answer: "برنامه توافق‌شده، آنچه واقعاً اتفاق افتاده، داده‌های نامعلوم و ترجیح خود مراجع. مصاحبه اولیه را از نو تکرار نکن."
  },
  {
    id: "limits",
    question: "اگر پرونده‌ای مناسب توان فعلی من نبود چه کنم؟",
    answer: "نیاز مراجع و محدودیت حرفه‌ای‌ات را روشن بنویس. ارجاع مسئولانه ضعف نیست؛ تصمیم را با هم مرور می‌کنیم."
  }
];

const emptyRecord: ClinicalNoteDraft = {
  clientReport: "برای این بخش هنوز داده قابل اتکایی از ماه اول بازیابی نشده است.",
  therapistObservation: "نیازمند بازیابی پرونده یا پرسش در سوپرویژن.",
  provisionalUnderstanding: "نامشخص؛ از داده ساختگی استفاده نمی‌شود.",
  unknowns: "اطلاعات ثبت‌نشده باید در ادامه مشخص شود.",
  nextPlan: "پیش از جلسه بعد، پرونده و مسئولیت ادامه بررسی شود."
};

function outcomeParagraph(outcome: string) {
  if (outcome.includes("ایمنی") || outcome.includes("اخلاق")) return "پیش از دریافت مسئولیت تازه در حوزه متأثر، برنامه اصلاح و ارزیابی مجدد اجرا می‌شود. این محدودیت برای حفاظت از مراجع و رشد حرفه‌ای شماست و پیشرفت‌های معتبر دیگر را حذف نمی‌کند.";
  if (outcome.includes("تمدید")) return "مسیر شما متوقف نشده است. در کنار پرونده‌های متناسب و فعالیت‌های جبرانی، فرصت دارید مهارت‌های مشخص‌شده را دوباره تمرین و ثبت کنید.";
  if (outcome.includes("مشروط")) return "همکاری شما ادامه دارد و برنامه رشد توافق‌شده نیز کنار کار بالینی‌تان اجرا می‌شود تا نقاط نیازمند تقویت را با حمایت نزدیک‌تر پیش ببریم.";
  return "عملکرد این ماه نشان داد می‌توانید با سطح حمایت معمول مرکز، مسئولیت مرحله بعد را آغاز کنید.";
}

function Brand() {
  return <div className="p2-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><div><strong>روان پلاس</strong><small>فصل دوم · عضوی از تیم درمان</small></div></div>;
}

function ContinueButton({ next, children, disabled = false }: { next: PhaseTwoOpeningScene; children: string; disabled?: boolean }) {
  const setScene = useGameStore(state => state.setPhaseTwoOpeningScene);
  return <button className="primary-button p2-continue" disabled={disabled} onClick={() => setScene(next)}>{children}</button>;
}

export function PhaseTwoOpening() {
  const scene = useGameStore(state => state.phaseTwoOpeningScene);
  const maxVisited = useGameStore(state => state.phaseTwoMaxOpeningIndex);
  const resume = useGameStore(state => state.resumeDraft);
  const outcome = useGameStore(state => state.monthReviewOutcome);
  const growthGoal = useGameStore(state => state.nextChapterGrowthGoal);
  const skills = useGameStore(state => state.earnedResumeSkills);
  const attempts = useGameStore(state => state.probationAttempts);
  const toolsSeen = useGameStore(state => state.phaseTwoToolsSeen);
  const topicsSeen = useGameStore(state => state.phaseTwoSupervisorTopics);
  const continuity = useGameStore(state => state.phaseTwoContinuityPlan);
  const resumeEntryAccepted = useGameStore(state => state.phaseTwoResumeEntryAccepted);
  const referralDecision = useGameStore(state => state.phaseTwoReferralDecision);
  const referralReason = useGameStore(state => state.phaseTwoReferralReason);
  const openingCompleted = useGameStore(state => state.phaseTwoOpeningCompleted);
  const usesTestFixture = useGameStore(state => state.phaseTwoUsesTestFixture);
  const rozhanSlot = useGameStore(state => state.phaseTwoRozhanSlot);
  const setScene = useGameStore(state => state.setPhaseTwoOpeningScene);
  const markTool = useGameStore(state => state.markPhaseTwoToolSeen);
  const markTopic = useGameStore(state => state.markPhaseTwoSupervisorTopic);
  const updateContinuity = useGameStore(state => state.updatePhaseTwoContinuityPlan);
  const acceptResumeEntry = useGameStore(state => state.acceptPhaseTwoResumeEntry);
  const setReferralDecision = useGameStore(state => state.setPhaseTwoReferralDecision);
  const setReferralReason = useGameStore(state => state.setPhaseTwoReferralReason);
  const completeOpening = useGameStore(state => state.completePhaseTwoOpening);
  const setRozhanSlot = useGameStore(state => state.setPhaseTwoRozhanSlot);
  const [centerReply, setCenterReply] = useState("");

  const records = useMemo(() => {
    const last = (prefix: string) => attempts.filter(item => item.encounterId.startsWith(prefix)).at(-1)?.record ?? emptyRecord;
    return { niloufar: last("P1-NIL"), arash: last("P1-ARA") };
  }, [attempts]);

  const activeIndex = sceneOrder.findIndex(item => item.id === scene);
  const firstName = resume.fullName.trim().split(/\s+/)[0] || "همکار عزیز";
  const lastTopic = supervisorTopics.find(item => item.id === topicsSeen.at(-1));
  const planReady = continuity.niloufarGoal.trim().length >= 12 && continuity.arashGoal.trim().length >= 12;
  const referralReady = referralDecision !== "pending" && (referralDecision !== "refer" || referralReason.trim().length >= 12);

  return <main className={`phase-two-opening p2-scene-${scene}`} style={{ backgroundImage: `linear-gradient(90deg, rgba(4,14,26,.94), rgba(4,14,26,.38)), url(${sceneImages[scene]})` }}>
    <header className="p2-topbar"><Brand /><div><span>{scene === "week-one" ? "هفته اول · برنامه حرفه‌ای" : scene === "referral" ? "روز ۲ · نخستین ارجاع تازه" : "روز ۱ · آغاز ماه دوم"}</span>{usesTestFixture && <small className="p2-fixture-badge">حالت بازبینی با اطلاعات فرضی ماه اول</small>}</div></header>
    <nav className="p2-journey" aria-label="مراحل آغاز فصل دوم">{sceneOrder.map((item, index) => <button type="button" key={item.id} disabled={index > maxVisited} onClick={() => setScene(item.id)} className={index === activeIndex ? "active" : index <= maxVisited ? "done" : ""} aria-current={index === activeIndex ? "step" : undefined}><b>{index + 1}</b>{item.label}</button>)}</nav>

    {scene === "letter" && <section className="p2-letter p2-panel">
      <div className="document-kicker">موضوع: آغاز فصل تازه همکاری شما با روان پلاس</div>
      <h1>{resume.fullName || "همکار گرامی"} عزیز،</h1>
      <p>خوشحالم که پس از پشت سر گذاشتن ماه آزمایشی، از شما به‌عنوان یکی از اعضای تیم درمانی مرکز روان پلاس استقبال می‌کنم.</p>
      <p>این یک ماه فقط برای سنجیدن دانسته‌های شما نبود؛ فرصتی بود تا ببینیم چگونه گوش می‌دهید، چه زمانی سؤال دقیق‌تری می‌پرسید و چطور از سوپرویژن و تجربه‌ها برای رشد استفاده می‌کنید.</p>
      <p className="p2-outcome-paragraph">{outcomeParagraph(outcome)}</p>
      <p>نیلوفر و آرش با حفظ مسیر قبلی در برنامه شما باقی می‌مانند و مراجعان تازه به‌تدریج معرفی خواهند شد. پرونده را دقیق بخوانید، تصمیم‌هایتان را توضیح دهید و هرجا لازم بود کمک بخواهید.</p>
      <blockquote>به تیم درمانی روان پلاس خوش آمدید.<small>دکتر محسن شعبانی · ارزیاب و سوپروایزر بالینی</small></blockquote>
      <div className="p2-letter-actions"><a href="https://ravanplus.com/" target="_blank" rel="noreferrer">وب‌سایت رسمی · اختیاری</a><ContinueButton next="center">شروع اولین روز به‌عنوان عضو تیم درمان</ContinueButton></div>
    </section>}

    {scene === "center" && <section className="p2-dialogue p2-panel">
      <div className="document-kicker">بازگشت به مرکز · این بار به‌عنوان همکار</div>
      <h1>خوش آمدی {firstName}</h1>
      <div className="p2-speaker"><strong>سارا احمدی</strong><p>برنامه امروزت آماده است. برای شروع، زمان مرور پرونده‌ها هم کنار نوبت‌ها گذاشته‌ایم.</p></div>
      <div className="p2-choice-row">{[
        ["plan", "اول برنامه را مرور می‌کنم."],
        ["session", "می‌توانم مستقیم وارد جلسه شوم؟"],
        ["later", "بعداً برنامه را نگاه می‌کنم."]
      ].map(([id, text]) => <button key={id} className={centerReply === id ? "selected" : ""} onClick={() => setCenterReply(id)}>{text}</button>)}</div>
      {centerReply && <div className="p2-reply"><strong>سارا</strong><p>{centerReply === "plan" ? "عالی است. اگر نوبتی به هماهنگی نیاز داشت از همین مسیر خبر بده." : centerReply === "session" ? "قبل از جلسه، پرونده قبلی و هدف امروز را ببین؛ شروع بدون آمادگی به نفع مراجع نیست." : "می‌توانی اول محیط را ببینی، اما جلسه بالینی تا مرور پرونده فعال نمی‌شود."}</p></div>}
      <div className="p2-colleagues"><span><b>الهام نادری</b>اگر درباره ادامه پرونده‌ای تردید داشتی، در سوپرویژن مطرحش کن.</span><span><b>مریم فرهمند</b>مسیر این ماه همچنان فردی بزرگسال است.</span><span><b>سامان یوسفی</b>هر جلسه یادداشت مستقل دارد و اصلاح‌ها نسخه‌دار می‌مانند.</span></div>
      <ContinueButton next="workspace" disabled={!centerReply}>رفتن به میز کار من</ContinueButton>
    </section>}

    {scene === "workspace" && <section className="p2-workspace p2-panel wide">
      <div className="document-kicker">میز کار تازه · ابزارها به‌تدریج باز می‌شوند</div><h1>اول ابزارهایی را بشناس که امروز لازم داری</h1>
      <div className="p2-tool-location-scene">
        <img src="./visuals/orientation-player-room-v1.png" alt="میز کار درمانگر و رایانه‌ای که ابزارهای حرفه‌ای روی آن قرار دارند" />
        {[
          ["calendar", "تقویم", "calendar"],
          ["team", "تالار همکاران", "team"],
          ["referrals", "صندوق ارجاع", "referrals"],
          ["finance", "خلاصه مالی", "finance"]
        ].map(([id, label, marker]) => <button type="button" key={id} className={`p2-tool-marker marker-${marker} ${toolsSeen.includes(id) ? "seen" : ""}`} onClick={() => markTool(id)}><span>{toolsSeen.includes(id) ? "✓" : "+"}</span>{label}</button>)}
        <div className="p2-tool-location-hint">روی نشان‌های کنار رایانه و میز بزن تا جای هر ابزار را بشناسی.</div>
      </div>
      <div className="p2-tool-grid">{toolCards.map(tool => <button key={tool.id} className={toolsSeen.includes(tool.id) ? "seen" : ""} onClick={() => markTool(tool.id)}><span>{toolsSeen.includes(tool.id) ? "✓" : "+"}</span><strong>{tool.title}</strong><small>{tool.text}</small></button>)}</div>
      <article className="p2-resume-card"><div><small>رزومه نسخه ۲</small><h2>تجربه ماه اول را دقیق و صادقانه ثبت کن</h2><p>پیشنهاد رزومه: «روان‌شناس تحت سوپرویژن · مرکز روان پلاس · ماه اول تا ادامه دارد»</p><p><strong>مهارت‌های دارای شاهد:</strong> {skills.join("، ") || "هنوز مهارتی برای درج انتخاب نشده است."}</p><p>این سابقه به معنی تخصص مستقل یا پایان آموزش نیست.</p></div><button className={resumeEntryAccepted ? "selected" : ""} disabled={resumeEntryAccepted} onClick={acceptResumeEntry}>{resumeEntryAccepted ? "به رزومه اضافه شد ✓" : "افزودن سابقه شاهددار"}</button></article>
      <ContinueButton next="supervisor" disabled={toolsSeen.length < toolCards.length || !resumeEntryAccepted}>رفتن به جلسه آغاز ماه</ContinueButton>
    </section>}

    {scene === "supervisor" && <section className="p2-supervisor p2-panel">
      <div className="document-kicker">جلسه آغاز ماه · دکتر محسن شعبانی</div><h1>این ماه، تصمیم‌های پیوسته‌تری می‌گیری</h1>
      <div className="p2-speaker"><strong>دکتر شعبانی</strong><p>نیلوفر و آرش همان مسیر قبلی را با تو ادامه می‌دهند. انتظار من این است که قبل هر جلسه پرونده را بخوانی، بعدش درست ثبت کنی و هرجا نیاز بود کمک بخواهی.</p></div>
      <div className="p2-topic-list">{supervisorTopics.map(topic => <button key={topic.id} className={topicsSeen.includes(topic.id) ? "seen" : ""} onClick={() => markTopic(topic.id)}>{topic.question}</button>)}</div>
      {lastTopic && <div className="p2-reply supervisor"><strong>دکتر شعبانی</strong><p>{lastTopic.answer}</p></div>}
      {growthGoal && <p className="p2-growth-goal"><strong>هدف رشد منتقل‌شده از ماه اول:</strong> {growthGoal}</p>}
      <ContinueButton next="continuity" disabled={topicsSeen.length < supervisorTopics.length}>مرور پرونده‌های ادامه‌دار</ContinueButton>
    </section>}

    {scene === "continuity" && <section className="p2-continuity p2-panel wide">
      <div className="document-kicker">مرور تداوم · داده‌های واقعی ماه اول</div><h1>مصاحبه اولیه را تکرار نمی‌کنیم؛ از همان نقطه ادامه می‌دهیم</h1>
      <div className="p2-case-grid">
        <article><header><strong>نیلوفر · جلسه بعدی: تماس پنجم</strong><span>ادامه درمان</span></header><p><b>برداشت جاری:</b> {records.niloufar.provisionalUnderstanding}</p><p><b>داده‌های نامعلوم:</b> {records.niloufar.unknowns}</p><p><b>آخرین برنامه:</b> {records.niloufar.nextPlan}</p><label>هدف کوتاه جلسه آینده<textarea value={continuity.niloufarGoal} onChange={e => updateContinuity({ niloufarGoal: e.target.value })} placeholder="مثلاً مرور تجربه برنامه قبلی، مانع‌ها و تغییر کارکرد؛ بدون تکرار مصاحبه اولیه" /></label><label>زمان مرور پرونده<select value={continuity.niloufarReviewSlot} onChange={e => updateContinuity({ niloufarReviewSlot: e.target.value })}><option>شنبه · ۰۹:۳۰</option><option>شنبه · ۱۴:۰۰</option></select></label></article>
        <article><header><strong>آرش · جلسه بعدی: تماس سوم</strong><span>ادامه ارزیابی و برنامه</span></header><p><b>برداشت جاری:</b> {records.arash.provisionalUnderstanding}</p><p><b>داده‌های نامعلوم:</b> {records.arash.unknowns}</p><p><b>آخرین برنامه:</b> {records.arash.nextPlan}</p><label>هدف کوتاه جلسه آینده<textarea value={continuity.arashGoal} onChange={e => updateContinuity({ arashGoal: e.target.value })} placeholder="مثلاً مرور کارکرد، فعالیت معنادار و داده‌های باقی‌مانده؛ بدون بیمارنامیدن خودکار سوگ" /></label><label>زمان مرور پرونده<select value={continuity.arashReviewSlot} onChange={e => updateContinuity({ arashReviewSlot: e.target.value })}><option>یکشنبه · ۰۹:۳۰</option><option>یکشنبه · ۱۳:۳۰</option></select></label></article>
      </div>
      <ContinueButton next="day-end" disabled={!planReady}>ثبت برنامه دو پرونده و پایان روز اول</ContinueButton>
    </section>}

    {scene === "day-end" && <section className="p2-day-end p2-panel">
      <div className="document-kicker">پایان روز اول · ذخیره امن انجام شد</div><h1>برنامه هفته اول آماده است</h1>
      <div className="p2-day-summary"><span><b>نیلوفر</b>{continuity.niloufarReviewSlot}</span><span><b>آرش</b>{continuity.arashReviewSlot}</span><span><b>رزومه</b>نسخه ۲ به‌روزرسانی شد</span></div>
      <div className="p2-referral-alert"><span>۱</span><div><strong>صندوق ارجاع</strong><p>یک پرونده تازه دریافت شد. برای بررسی دقیق، صبح روز کاری بعد در دسترس خواهد بود.</p></div></div>
      <ContinueButton next="referral">رفتن به صبح روز دوم</ContinueButton>
    </section>}

    {scene === "referral" && <section className="p2-referral p2-panel">
      <div className="document-kicker">روز ۲ · بررسی نخستین ارجاع تازه</div><h1>روژان امینی</h1>
      <div className="p2-referral-brief"><span>درخواست ارزیابی اولیه</span><p>دشواری در ارائه و موقعیت‌های اجتماعی/کاری، اجتناب از جلسه‌های کاری و مراجعه با انتخاب شخصی. در خلاصه ارجاع درباره سلامت، سیر دقیق و دامنه مشکل اطلاعات کافی وجود ندارد.</p><small>پذیرش ارزیابی اولیه به معنی تشخیص آماده یا وعده درمان قطعی نیست.</small></div>
      <div className="p2-referral-actions">{[
        ["accept", "پذیرش ارزیابی اولیه و انتخاب زمان"],
        ["ask", "پیش از تصمیم از دکتر شعبانی سؤال می‌کنم"],
        ["refer", "ارجاع با دلیل حرفه‌ای"]
      ].map(([id, text]) => <button key={id} className={referralDecision === id ? "selected" : ""} onClick={() => setReferralDecision(id as "accept" | "ask" | "refer")}>{text}</button>)}</div>
      {referralDecision === "ask" && <div className="p2-reply supervisor"><strong>دکتر شعبانی</strong><p>در جلسه اولیه، وضعیت جاری، سلامت، کارکرد و دامنه مشکل را بررسی کن. خلاصه ارجاع جای ارزیابی را نمی‌گیرد.</p></div>}
      {referralDecision === "refer" && <label className="p2-referral-reason">چه نیاز بالینی یا محدودیت حرفه‌ای دلیل ارجاع شماست؟<textarea value={referralReason} onChange={e => setReferralReason(e.target.value)} placeholder="دلیل مشخص و حرفه‌ای بنویس؛ نپسندیدن ظاهر یا هویت مراجع دلیل علمی نیست." /></label>}
      {!openingCompleted ? <button className="primary-button p2-continue" disabled={!referralReady} onClick={completeOpening}>ثبت تصمیم ارجاع</button> : <div className="p2-opening-complete"><strong>تصمیم ثبت شد</strong><p>نام، رزومه، نتیجه ماه اول، پرونده‌های نیلوفر و آرش و تصمیم ارجاع برای ادامه هفته اول حفظ شده‌اند.</p><button className="primary-button" onClick={() => setScene("week-one")}>زمان‌گذاری و دیدن برنامه هفته اول</button></div>}
    </section>}

    {scene === "week-one" && <section className="p2-week-one p2-panel wide">
      <div className="document-kicker">هفته اول · برنامه حرفه‌ای پیش از جلسه</div><h1>اول زمان‌ها و پرونده‌ها؛ بعد ورود به جلسه</h1>
      <div className="p2-week-grid">
        <article className="p2-calendar-card"><header><strong>تقویم هفته اول</strong><small>جابه‌جایی ساعت، سختی یا زمان واقعی بازی را تغییر نمی‌دهد.</small></header>
          <ol>
            <li><span>شنبه · ۱۰:۰۰</span><b>نیلوفر</b><small>تماس پنجم · مرور پرونده ۳۰ دقیقه قبل</small></li>
            <li><span>یکشنبه · ۱۰:۰۰</span><b>آرش</b><small>تماس سوم · ادامه ارزیابی و برنامه مشترک</small></li>
            <li className="new"><span>{rozhanSlot}</span><b>روژان</b><small>جلسه ارزیابی اولیه · مراجع تازه</small></li>
            <li><span>سه‌شنبه · ۱۰:۰۰</span><b>مهین</b><small>جلسه ارزیابی اولیه · داده محدود پذیرش</small></li>
            <li className="supervision"><span>چهارشنبه · ۱۲:۰۰</span><b>سوپرویژن هفتگی</b><small>مرور تصمیم‌ها و برنامه ادامه با دکتر شعبانی</small></li>
          </ol>
        </article>
        <article className="p2-schedule-card"><span className="p2-new-referral">ارجاع تازه</span><h2>زمان ارزیابی اولیه روژان</h2><p>پذیرش این زمان فقط جلسه ارزیابی اولیه را برنامه‌ریزی می‌کند؛ تشخیص یا نتیجه درمان از پیش ساخته نمی‌شود.</p><label>یکی از زمان‌های بدون تعارض را انتخاب کن<select value={rozhanSlot} onChange={event => setRozhanSlot(event.target.value)}><option>دوشنبه · ۱۰:۰۰</option><option>دوشنبه · ۱۴:۰۰</option><option>سه‌شنبه · ۱۴:۳۰</option></select></label><div className="p2-buffer-note"><b>زمان‌های همراه جلسه</b><span>مرور خلاصه · ۳۰ دقیقه قبل</span><span>ثبت یادداشت · ۲۰ دقیقه بعد</span></div></article>
      </div>
      <article className="p2-next-session"><div><small>نخستین کار بالینی هفته</small><h2>مرور پرونده نیلوفر پیش از تماس پنجم</h2><p>آخرین برداشت، تغییرهای گزارش‌شده، داده‌های نامعلوم و هدف کوتاهی که خودت ثبت کردی، پیش از ورود به اتاق درمان نمایش داده می‌شوند.</p></div><div className="p2-next-session-record"><span><b>آخرین برنامه</b>{records.niloufar.nextPlan}</span><span><b>هدف ثبت‌شده</b>{continuity.niloufarGoal || "هنوز هدف کوتاه ثبت نشده است."}</span><span><b>مرز مهم</b>مصاحبه اولیه تکرار نمی‌شود؛ از تغییر نسبت به آخرین تماس شروع می‌کنیم.</span></div></article>
      <div className="p2-coming-next"><strong>قدم اجرایی بعدی</strong><p>صفحه مرور نسخه‌دار پرونده نیلوفر و سپس گفت‌وگوی تماس پنجم، بر پایه همین اطلاعات بازیکن ساخته می‌شود.</p></div>
    </section>}

    <footer className="p2-history-controls" aria-label="رفت و برگشت بین بخش‌های دیده‌شده">
      <button type="button" disabled={activeIndex === 0} onClick={() => activeIndex > 0 && setScene(sceneOrder[activeIndex - 1].id)}>مرحله قبل</button>
      <span>می‌توانی بین بخش‌هایی که دیده‌ای رفت‌وبرگشت کنی؛ اطلاعات ثبت‌شده از بین نمی‌رود.</span>
      <button type="button" disabled={activeIndex >= maxVisited} onClick={() => activeIndex < maxVisited && setScene(sceneOrder[activeIndex + 1].id)}>مرحله بعد</button>
    </footer>
  </main>;
}
