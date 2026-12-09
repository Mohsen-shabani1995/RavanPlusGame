import {initialClinicalNodesFor,initialClinicalRevision,initialClinicalSnapshot,initialChoiceIsPreferred} from './initialClinical226';
import {currentPhaseOneEncounter,phaseOneEncounterR226,phaseOneEncounterForAnswers,phaseOneContextAtEntry} from './phaseOneClinical.round226';
import {createPhaseOneSupervisionContext,phaseOneSupervisionForAnswers} from './phaseOneSupervision.round226';
import { recordedSessionEvidence, alignSessionDraft } from "./clinicalRuntime";
import { lazy, Suspense, useEffect, useState } from "react";
import { useGameStore } from "./state/useGameStore";
import type { AvatarConfig, CampaignTrack, ClinicalNoteDraft, ConnectionState, ExperienceStep, ResumeDraft } from "./types";
import { phaseOneWeeklySupervisions, probationEncounters } from "./phaseOneData";
import { clientAttempts, draftFromConversation, sessionEvidence, shuffledIndices } from "./clinicalRuntime";
import { buildPerformanceReport } from "./performanceReport";
import { ClientJourney } from "./ChartFiles";
import { WeeklyCaseReview, ChapterClosing, MonthReviewConversation } from "./ClinicalReviewPanels";
const DeskLauncher = lazy(() => import("./DeskWorkspace").then(m => ({ default: m.DeskLauncher })));
const PhaseTwoOpening = lazy(() => import("./PhaseTwoOpening").then(m => ({ default: m.PhaseTwoOpening })));
const PhaseTwoWorkspace = lazy(() => import("./PhaseTwoWorkspace").then(m => ({ default: m.PhaseTwoWorkspace })));
const LegacyPhaseThreeGame = lazy(() => import("./phaseThreeR223/PhaseThreeGame").then(m => ({ default: m.PhaseThreeGame })));
const HistoricalPhaseThree224 = lazy(() => import("./phaseThreeR224/PhaseThreeGame").then(m => ({ default: m.PhaseThreeGame })));
const PhaseThreeGame = lazy(() => import("./PhaseThreeGame").then(m => ({ default: m.PhaseThreeGame })));
const PhaseFourGame = lazy(() => import("./PhaseFourGame").then(m => ({ default: m.PhaseFourGame })));
import { appointmentFor, latestRecord } from "./deskModel";
import { archiveCurrentStory, readSave, storageProblem } from "./saveSupport";
import { restoreBrowserSave, SavePanel } from "./SavePanel";
const StoryJourney = lazy(() => import("./OpeningScreens").then(m => ({ default: m.StoryJourney })));
const AvatarGallery = lazy(() => import("./OpeningScreens").then(m => ({ default: m.AvatarGallery })));
import { ResumeExperience } from "./ResumeExperience";
import { storyDay } from "./storyCalendar";
import { ResumeEditor } from "./ResumeEditor";
import { RemediationPanel, type RepairItem } from "./RemediationPanel";
import { ClinicalNoteSuggestion } from "./ClinicalNoteSuggestion";
import { clinicalNoteSummary } from "./clinicalNoteAssist";

const steps: { id: ExperienceStep; label: string }[] = [
  { id: "welcome", label: "شروع" },
  { id: "data-notice", label: "حریم داده" },
  { id: "online-gate", label: "ورود آنلاین" },
  { id: "language", label: "زبان" },
  { id: "story-intro", label: "داستان بازی" },
  { id: "character", label: "شخصیت" },
  { id: "resume", label: "رزومه" },
  { id: "applications", label: "ارسال رزومه" },
  { id: "interview-prep", label: "آمادگی مصاحبه" },
  { id: "interview", label: "مصاحبه" },
  { id: "offer", label: "پیشنهاد" },
  { id: "contract", label: "قرارداد" },
  { id: "orientation", label: "معرفی مرکز" },
  { id: "readiness", label: "آمادگی" },
  { id: "first-case", label: "اولین کیس" },
  { id: "case-review", label: "مرور پرونده" },
  { id: "clinical-session", label: "جلسه اول" },
  { id: "case-note", label: "ثبت پرونده" },
  { id: "supervision", label: "بازخورد" },
  { id: "probation-month", label: "ماه آزمایشی" },
  { id: "month-review", label: "جمع‌بندی ماه" },
  { id: "phase-one-complete", label: "پایان فصل اول" },
  { id: "phase-two-opening", label: "آغاز فصل دوم" },
  { id: "phase-two-workspace", label: "میز کار فصل دوم" }
];

const careerChapters = [
  "استخدام و اولین ماه بالینی",
  "ادامه درمان و سنجش پیشرفت",
  "پرونده‌های ارجاعی و تصمیم دقیق‌تر",
  "محرمانگی، بازگشت مراجع و برند حرفه‌ای",
  "تشخیص افتراقی و مرور شش‌ماهه",
  "آموزش عمومی و ارائه حرفه‌ای",
  "مدیریت بار کاری و رشد یک‌ساله",
  "انتخاب مرکز یا اجاره اتاق",
  "تثبیت کار و ترمیم رابطه درمانی",
  "کیس‌های پیچیده و همکاری تیمی",
  "آمادگی برای کار مستقل",
  "جمع‌بندی دو سال و انتخاب آینده"
];

const avatarPresets = [
  { label: "خانم ۱", gender: "woman", image: "./visuals/avatar-presets-women-v1.png", position: 0 },
  { label: "خانم ۲", gender: "woman", image: "./visuals/avatar-presets-women-v1.png", position: 50 },
  { label: "خانم ۳", gender: "woman", image: "./visuals/avatar-presets-women-v1.png", position: 100 },
  { label: "خانم ۴", gender: "woman", image: "./visuals/avatar-presets-mixed-a-v1.png", position: 0 },
  { label: "خانم ۵", gender: "woman", image: "./visuals/avatar-presets-mixed-a-v1.png", position: 100 },
  { label: "خانم ۶", gender: "woman", image: "./visuals/avatar-presets-mixed-b-v1.png", position: 0 },
  { label: "آقا ۱", gender: "man", image: "./visuals/avatar-presets-men-v1.png", position: 0 },
  { label: "آقا ۲", gender: "man", image: "./visuals/avatar-presets-men-v1.png", position: 50 },
  { label: "آقا ۳", gender: "man", image: "./visuals/avatar-presets-men-v1.png", position: 100 },
  { label: "آقا ۴", gender: "man", image: "./visuals/avatar-presets-mixed-a-v1.png", position: 50 },
  { label: "آقا ۵", gender: "man", image: "./visuals/avatar-presets-mixed-b-v1.png", position: 50 },
  { label: "آقا ۶", gender: "man", image: "./visuals/avatar-presets-mixed-b-v1.png", position: 100 }
] as const;

function avatarPresetIndex(avatar: AvatarConfig) {
  const direct = avatarPresets[avatar.face];
  if (direct?.gender === avatar.gender) return avatar.face;
  return avatar.gender === "man" ? 6 + Math.min(avatar.face, 5) : Math.min(avatar.face, 5);
}

function avatarPresetStyle(avatar: AvatarConfig) {
  const preset = avatarPresets[avatarPresetIndex(avatar)];
  return {
    backgroundImage: `url(${preset.image})`,
    backgroundPositionX: `${preset.position}%`
  };
}

function avatarPresetStyleByIndex(index: number) {
  const preset = avatarPresets[index];
  return {
    backgroundImage: `url(${preset.image})`,
    backgroundPositionX: `${preset.position}%`
  };
}

function BrandLockup() {
  return (
    <div className="brand-lockup">
      <img src="./brand/ravanplus-logo-official-v1.png" alt="نشان رسمی روان پلاس" />
      <div>
        <strong>روان پلاس</strong>
        <span>شبیه‌ساز مسیر حرفه‌ای روان‌شناس</span>
      </div>
    </div>
  );
}

function BrandMark() {
  return <img className="brand-mark" src="./brand/ravanplus-logo-official-v1.png" alt="نشان روان پلاس" />;
}

function ProgressRail({ current }: { current: ExperienceStep }) {
  const currentIndex = steps.findIndex((step) => step.id === current);
  const immersiveSteps: ExperienceStep[] = [
    "interview",
    "orientation",
    "readiness",
    "first-case",
    "case-review",
    "clinical-session",
    "case-note",
    "supervision",
    "probation-month",
    "month-review",
    "phase-one-complete",
    "phase-two-opening"
  ];
  if (["welcome", "story-intro", "character"].includes(current) || immersiveSteps.includes(current)) return null;
  return (
    <div className="progress-rail" aria-label="پیشرفت شروع بازی">
      {steps.slice(1).map((step, index) => (
        <div
          key={step.id}
          className={`progress-dot ${index <= currentIndex - 1 ? "active" : ""}`}
          title={step.label}
        />
      ))}
    </div>
  );
}

const campaignTitles: Record<CampaignTrack, string> = {
  adult: "درمانگر فردی بزرگسال",
  couples: "زوج‌درمانگر",
  child: "درمانگر کودک و نوجوان"
};
const campaignTracks = Object.keys(campaignTitles) as CampaignTrack[];
const trackFocus: Record<CampaignTrack, string> = {
  adult: "با خود مراجع روشن می‌کنی چه مسئله‌ای او را به مرکز آورده و دوست دارد چه چیزی تغییر کند.",
  couples: "به هر دو نفر فرصت حرف‌زدن می‌دهی، خواستهٔ هر کدام را می‌شنوی و با هم روشن می‌کنید از جلسه چه می‌خواهند.",
  child: "نگرانی خانواده را می‌شنوی، کودک را به زبان خودش وارد گفت‌وگو می‌کنی و در پرونده روشن می‌نویسی هر مشاهده یا گفته از چه کسی است."
};

function CampaignTrackPicker({ selected, onChange }: { selected: CampaignTrack; onChange: (track: CampaignTrack) => void }) {
  return <fieldset className="campaign-track-picker">
    <legend>مسیر درمانگری‌ات را انتخاب کن</legend>
    <div>{campaignTracks.map(track => <label key={track}>
      <input type="radio" name="campaign-track" value={track} checked={selected === track} onChange={() => onChange(track)} />
      <span>{campaignTitles[track]}</span>
    </label>)}</div>
  </fieldset>;
}

function openCampaign(track: CampaignTrack, panel?: string) {
  const profileId = useGameStore.getState().campaignProfileId || crypto.randomUUID();
  useGameStore.setState({ campaignTrack: track, campaignProfileId: profileId });
  if (storageProblem) throw new Error(storageProblem);
  const destination = new URL("./campaign/index.html", window.location.href);
  destination.searchParams.set("track", track);
  if (panel) destination.searchParams.set("panel", panel);
  window.location.assign(destination.href);
}

function WelcomeScreen() {
  const [saved] = useState(() => readSave());
  const [selectedTrack, setSelectedTrack] = useState<CampaignTrack>(() => {
    const track = new URL(location.href).searchParams.get("track");
    return campaignTracks.find(value => value === track) ?? saved?.state.campaignTrack ?? "adult";
  });
  const [saveError, setSaveError] = useState("");
  const startNew = () => {
    try {
      const campaignProfileId = crypto.randomUUID();
      archiveCurrentStory();
      useGameStore.getState().resetPrototype();
      useGameStore.setState({ step: "data-notice", campaignTrack: selectedTrack, campaignProfileId });
    } catch (error) { setSaveError((error as Error).message); }
  };
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const welcomeGender = saved?.state.avatarDraft?.gender;
  const scenes = [
    { image: `./visuals/interview-dr-shabani-player-${welcomeGender ?? "man"}-v1.png`, title: "اولین فرصت حرفه‌ای", text: "رزومه بساز، برای مراکز درخواست بفرست و در مصاحبه روان پلاس خودت را معرفی کن." },
    { image: `./visuals/clinical-session-clean-player-${welcomeGender ?? "woman"}-v1.png`, title: "پشت هر پرونده، یک داستان", text: "با دقت گوش کن، سؤال مناسب بپرس و مسیر هر مراجع را از یک جلسه به جلسه بعد دنبال کن." },
    { image: "./visuals/orientation-player-room-v1.png", title: "میز کار تو، آغاز یک مسیر", text: "تقویم، پرونده‌ها و بازخوردهای سوپروایزر را کنار هم بگذار و قدم‌به‌قدم رشد کن." }
  ];
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setSlide(value => (value + 1) % 3), 6500);
    return () => window.clearInterval(timer);
  }, [playing]);
  return <main className="cinematic-welcome">
    <div className="welcome-scenes" aria-hidden="true">{scenes.map((scene, index) => <img key={scene.image} className={slide === index ? "active" : ""} src={scene.image} alt="" />)}</div>
    <div className="welcome-scene-shade" />
    <header className="welcome-top"><BrandLockup /><span>فصل اول · اولین قدم حرفه‌ای</span></header>
    <section className="welcome-story">
      <h1>روان‌شناسِ مسیر<br /><em>خودت باش.</em></h1>
      <p>شخصیت و رزومه‌ات را بساز و برای کار در مرکز درخواست بده. در ماه اول، بعد از هر دیدار انتخاب‌هایت را با دکتر شعبانی مرور می‌کنی. از ماه دوم، پرونده‌های همان هفته را با هم در سوپرویژن بررسی می‌کنید.</p>
      <CampaignTrackPicker selected={selectedTrack} onChange={setSelectedTrack} />
      <button className="primary-button large" onClick={startNew}>شروع داستان من <span aria-hidden="true">←</span></button>
      {saved?.state.readinessCompleted && campaignTracks.includes(saved.state.campaignTrack) && <button className="secondary-button welcome-campaign-resume" onClick={() => {
        try { restoreBrowserSave(); openCampaign(saved.state.campaignTrack); }
        catch (error) { setSaveError((error as Error).message); }
      }}>ادامه پرونده‌های {campaignTitles[saved.state.campaignTrack as CampaignTrack]}</button>}
      {saved && saved.state.step !== "welcome" && <button className="secondary-button" onClick={() => { try { restoreBrowserSave(); } catch (error) { setSaveError((error as Error).message); } }}>ادامه بازی ذخیره‌شده</button>}
      {saved && saved.state.step !== "welcome" && <small className="welcome-save-hint">شروع تازه، داستان قبلی‌ات را در «پیشرفت و داستان‌های قبلی» نگه می‌دارد.</small>}
      <p role="alert">{saveError}</p><details className="welcome-save"><summary>پیشرفت و داستان‌های قبلی</summary><SavePanel /></details>
    </section>
    <section className="welcome-scene-caption"><small>نگاهی به دنیای بازی</small><h2>{scenes[slide].title}</h2><p>{scenes[slide].text}</p></section>
    <footer className="welcome-bottom"><div className="welcome-scene-picker" aria-label="تصاویر فضای بازی">{scenes.map((scene, index) => <button key={scene.title} aria-label={scene.title} aria-pressed={slide === index} className={slide === index ? "active" : ""} onClick={() => { setSlide(index); setPlaying(false); }}><img src={scene.image} alt="" /><span>{scene.title}</span></button>)}</div><div className="welcome-review-notice"><button onClick={() => setPlaying(value => !value)}>{playing ? "توقف جابه‌جایی تصاویر" : "پخش تصاویر"}</button></div></footer>
  </main>;
}

function DataNoticeScreen() {
  const [checked, setChecked] = useState(false);
  const acceptConsent = useGameStore((state) => state.acceptConsent);
  const setStep = useGameStore((state) => state.setStep);

  return (
    <main className="full-screen setup-screen">
      <div className="setup-shell">
        <BrandLockup />
        <section className="setup-card notice-card">
          <div className="eyebrow">پیش از ورود</div>
          <h1>اطلاعیه استفاده از داده‌های بازی</h1>
          <p>
            شخصیت‌ها و مراجعان این بازی واقعی نیستند. در نسخه نهایی، انتخاب‌ها، یادداشت‌ها،
            بازنویسی‌ها و نتایج بازی برای ارزیابی آموزشی، بهبود محصول و پژوهش مطابق شرایط خدمت
            ثبت می‌شوند.
          </p>
          <ul>
            <li>بازی اجازه دسترسی به میکروفن، دوربین یا فایل‌های شخصی شما را نمی‌گیرد.</li>
            <li>جزئیات هدف، نگهداری و حقوق کاربر باید در متن حقوقی نهایی مشخص شود.</li>
            <li>در این نمونه، پیشرفت در همین مرورگر ذخیره می‌شود و به سرور ارسال نمی‌شود.</li>
          </ul>
          <label className="consent-row">
            <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
            <span>اطلاعیه را خواندم و با ادامه این نمونه موافقم.</span>
          </label>
          <div className="button-row">
            <button className="primary-button" disabled={!checked} onClick={acceptConsent}>
              موافقم و ادامه می‌دهم
            </button>
            <button className="text-button" onClick={() => setStep("welcome")}>
              بازگشت
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

function OnlineGateScreen() {
  const connection = useGameStore((state) => state.connection);
  const setConnection = useGameStore((state) => state.setConnection);
  const setStep = useGameStore((state) => state.setStep);

  const checkConnection = () => {
    setConnection("checking");
    window.setTimeout(() => {
      setConnection(navigator.onLine ? "ready" : "offline");
    }, 650);
  };

  useEffect(() => {
    if (connection === "idle") checkConnection();
  }, []);

  const labels: Record<ConnectionState, { title: string; text: string }> = {
    idle: { title: "آماده بررسی", text: "اتصال هنوز بررسی نشده است." },
    checking: { title: "در حال بررسی اتصال", text: "لطفاً چند لحظه صبر کن…" },
    ready: { title: "اتصال برقرار است", text: "نسخه نمایشی آماده ورود است." },
    offline: { title: "اینترنت در دسترس نیست", text: "اتصال را بررسی کن و دوباره تلاش کن." },
    "service-error": {
      title: "خدمت موقتاً در دسترس نیست",
      text: "این وضعیت با نبود اینترنت متفاوت است؛ کمی بعد دوباره تلاش کن."
    }
  };

  return (
    <main className="full-screen setup-screen">
      <div className="setup-shell">
        <BrandLockup />
        <section className="setup-card compact-card">
          <div className={`connection-orb ${connection}`}>
            <span />
          </div>
          <div className="eyebrow">ورود آنلاین</div>
          <h1>{labels[connection].title}</h1>
          <p>{labels[connection].text}</p>
          <div className="connection-list">
            <span className={connection === "ready" ? "done" : "active"}>اتصال شبکه</span>
            <span className={connection === "ready" ? "done" : "pending"}>مجوز نسخه نمایشی</span>
            <span className={connection === "ready" ? "done" : "pending"}>آمادگی اجرای نمونه</span>
          </div>
          <div className="button-row centered">
            {connection === "ready" ? (
              <button className="primary-button" onClick={() => setStep("language")}>
                ورود به بازی
              </button>
            ) : (
              <button className="secondary-button" disabled={connection === "checking"} onClick={checkConnection}>
                تلاش دوباره
              </button>
            )}
          </div>
          <small>در نسخه نهایی، ping ساده به‌تنهایی مجوز ورود محسوب نمی‌شود.</small>
        </section>
      </div>
    </main>
  );
}

function LanguageScreen() {
  const setStep = useGameStore((state) => state.setStep);
  return (
    <main className="full-screen setup-screen">
      <div className="setup-shell">
        <BrandLockup />
        <section className="setup-card language-card">
          <div className="eyebrow">زبان بازی</div>
          <h1>زبان تجربه را انتخاب کن</h1>
          <p>نمونه اجرایی نخست با متن و چیدمان راست‌به‌چپ فارسی ساخته می‌شود.</p>
          <div className="language-grid">
            <button className="language-option selected">
              <span>🇮🇷</span>
              <strong>فارسی</strong>
              <small>فعال</small>
            </button>
            {["English", "اردو", "العربية", "Türkçe"].map((language) => (
              <button key={language} className="language-option" disabled>
                <span>◌</span>
                <strong>{language}</strong>
                <small>نسخه آینده</small>
              </button>
            ))}
          </div>
          <button className="primary-button" onClick={() => setStep("story-intro")}>
            تأیید و آشنایی با داستان بازی
          </button>
        </section>
      </div>
    </main>
  );
}

function StoryIntroScreen() {
  const setStep = useGameStore(s => s.setStep);
  const track = useGameStore(s => s.campaignTrack) ?? "adult";
  return <Suspense fallback={<p>در حال آماده‌سازی داستان…</p>}><StoryJourney track={track} chapters={careerChapters} onStart={() => setStep("character")} /></Suspense>;
}

function CharacterCreatorScreen() {
  const updateAvatar = useGameStore(s => s.updateAvatar);
  const confirmAvatar = useGameStore(s => s.confirmAvatar);
  const setStep = useGameStore(s => s.setStep);
  return <Suspense fallback={<p>در حال آماده‌سازی شخصیت‌ها…</p>}><AvatarGallery presets={avatarPresets} onBack={() => setStep("story-intro")} onSelect={index => {
    const preset = avatarPresets[index];
    updateAvatar({ face: index, gender: preset.gender });
    confirmAvatar();
  }} /></Suspense>;
}

const educationOptions: { value: ResumeDraft["education"]; label: string }[] = [
  { value: "masters-student", label: "دانشجوی کارشناسی ارشد" },
  { value: "phd-student", label: "دانشجوی دکتری" },
  { value: "masters-graduate", label: "فارغ‌التحصیل کارشناسی ارشد" },
  { value: "phd-graduate", label: "فارغ‌التحصیل دکتری" }
];

function ResumeScreen() {
  const track = useGameStore(s => s.campaignTrack) ?? "adult";
  const resume = useGameStore((state) => state.resumeDraft);
  const avatar = useGameStore((state) => state.avatarDraft);
  const updateResume = useGameStore((state) => state.updateResume);
  const setStep = useGameStore((state) => state.setStep);
  const [guideOpen, setGuideOpen] = useState(false);
  const ready = resume.fullName.trim().length >= 3
    && Number(resume.age) >= 18
    && resume.phone.trim().length >= 8
    && resume.email.includes("@");

  return (
    <main className="image-game-screen resume-image-screen">
      <img
        className="image-game-background"
        src="./visuals/resume-applications-reference.png"
        alt="فضای تصویری آماده‌سازی رزومه"
      />
      <div className="image-game-shade strong" />
      <div className="image-game-brand"><BrandLockup /></div>

      <section className="resume-workspace">
        <div className="resume-editor">
          <div className="eyebrow">رزومه حرفه‌ای</div>
          <h1>اطلاعات کاری‌ات را کامل کن</h1>
          <p>برای موقعیت «{campaignTitles[track]}» خودت را معرفی کن. همین رزومه با عکس آواتارت برای مرکزهایی که انتخاب می‌کنی فرستاده می‌شود.</p>

          <label>
            <span>نام و نام خانوادگی</span>
            <input
              value={resume.fullName}
              onChange={(event) => updateResume({ fullName: event.target.value })}
              placeholder="مثلاً سارا محمدی"
            />
          </label>

          <div className="resume-inline-fields">
            <label>
              <span>سن</span>
              <input
                inputMode="numeric"
                value={resume.age}
                onChange={(event) => updateResume({ age: event.target.value.replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, "").slice(0, 2) })}
                placeholder="مثلاً ۲۷"
              />
            </label>
            <label>
              <span>شماره تماس</span>
              <input
                inputMode="tel"
                value={resume.phone}
                onChange={(event) => updateResume({ phone: event.target.value })}
                placeholder="۰۹۱۲..."
              />
            </label>
          </div>

          <label>
            <span>ایمیل</span>
            <input
              type="email"
              dir="ltr"
              value={resume.email}
              onChange={(event) => updateResume({ email: event.target.value })}
              placeholder="name@example.com"
            />
          </label>

          <div className="resume-fieldset">
            <span>رشته</span>
            <div className="choice-pills">
              <button className={resume.field === "psychology" ? "selected" : ""} onClick={() => updateResume({ field: "psychology" })}>روان‌شناسی</button>
              <button className={resume.field === "counseling" ? "selected" : ""} onClick={() => updateResume({ field: "counseling" })}>مشاوره</button>
            </div>
          </div>

          <div className="resume-fieldset">
            <span>وضعیت تحصیلی</span>
            <div className="choice-pills education-choices">
              {educationOptions.map((option) => (
                <button
                  key={option.value}
                  className={resume.education === option.value ? "selected" : ""}
                  onClick={() => updateResume({ education: option.value })}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <ResumeExperience value={resume} onChange={updateResume} />
          <label>
            <span>توضیح تکمیلی سوابق</span>
            <textarea rows={4} value={resume.workExperience} onChange={(event) => updateResume({ workExperience: event.target.value })} placeholder="تجربه‌های مرتبط یا غیرمرتبط، مسئولیت‌ها، کارورزی و همکاری داوطلبانه را کوتاه توضیح بده." />
          </label>
          <label>
            <span>کارگاه‌ها و دوره‌ها</span>
            <input value={resume.workshops} onChange={(event) => updateResume({ workshops: event.target.value })} placeholder="نام دوره‌ها را کوتاه وارد کن" />
          </label>
          <div className="resume-introduction">
            <label htmlFor="resume-introduction">درباره خودت برای کارفرما</label>
            <div className="intro-starters"><small>در دو یا سه جمله بگو چه می‌خوانی، چه تجربه‌ای داری و در این موقعیت دنبال چه نوع یادگیری یا همکاری هستی. یکی را برای شروع انتخاب کن و شخصی‌سازی کن:</small>{["می‌خواهم با شنیدن دقیق و یادگیری از بازخورد، مسیر حرفه‌ای خودم را بسازم.", "برای من همکاری با مراجع و ثبت مسئولانه تجربه‌ها اهمیت دارد.", "دوست دارم دانسته‌هایم را در کار زیر نظر سوپروایزر تمرین کنم."].map(text => <button type="button" key={text} onClick={() => updateResume({ introduction: resume.introduction ? `${resume.introduction}
${text}` : text })}>{text}</button>)}</div><textarea id="resume-introduction" aria-label="درباره خودت برای کارفرما" value={resume.introduction} onChange={(event) => updateResume({ introduction: event.target.value })} placeholder="مثلاً: دانشجوی ارشد روان‌شناسی بالینی هستم؛ تجربه کارآموزی در ... دارم و می‌خواهم مصاحبه و پرونده‌نویسی را زیر نظر سوپروایزر دقیق‌تر یاد بگیرم." />
          </div>

          <div className="image-panel-actions">
            <button className="primary-button" disabled={!ready} onClick={() => setGuideOpen(true)}>ذخیره رزومه</button>
            <button className="secondary-button" onClick={() => setStep("character")}>ویرایش آواتار</button>
          </div>
        </div>

        <aside className="resume-preview">
          <div
            className="resume-avatar-crop"
            style={avatarPresetStyle(avatar)}
          />
          <strong>{resume.fullName || "نام شما"}</strong>
          <span>{resume.field === "psychology" ? "روان‌شناسی" : "مشاوره"}</span>
          <small>{resume.age ? `${resume.age} سال` : "سن"} · {resume.phone || "شماره تماس"}</small>
          <small dir="ltr">{resume.email || "email@example.com"}</small>
          <p>{educationOptions.find(o => o.value === resume.education)?.label} {resume.specialization ? `· ${resume.specialization}` : ""}</p><p>{resume.introduction}</p>{resume.experiences?.map((e, i) => <p key={i}><b>{e.role}</b> · {e.organization}<br/><small>{e.from} — {e.until}</small></p>)}<p>{resume.workExperience}</p>
          <small>پیش‌نمایش رزومه</small>
        </aside>
      </section>

      {guideOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="game-modal guide-modal">
            <div className="guide-avatar">✓</div>
            <div className="eyebrow">راهنمای شروع مسیر کاری</div>
            <h2>رزومه‌ات آماده شد؛ حالا برویم دنبال کار.</h2>
            <p>
              در صفحه بعد، هر مرکز را جدا باز می‌کنی، معرفی و شرح موقعیتش را می‌خوانی و برای چهار فرصت آغاز داستان درخواست می‌فرستی. روان پلاس مسیر اصلی داستان توست؛ ابتدا معرفی آن را بخوان. بعد از ارسال هر چهار درخواست، دکمه رفتن به روز بعد روشن می‌شود.
            </p>
            <div className="modal-actions">
              <button className="primary-button" onClick={() => setStep("applications")}>دیدن فرصت‌های شغلی</button>
              <button className="secondary-button" onClick={() => setGuideOpen(false)}>بازگشت و ویرایش</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

const clinics = [
  {
    id: "aftab",
    name: "مرکز آفتاب",
    area: "مرکز شهر",
    specialty: "خدمات عمومی سلامت روان",
    intro: "مرکزی پرمراجع با تمرکز بر ارزیابی اولیه، آموزش عمومی و ارجاع درون‌تیمی.",
    duties: ["گفت‌وگوی اولیه با مراجع زیر نظر مسئول فنی", "ثبت دلیل مراجعه و اطلاعات اولیه در فرم مرکز", "گزارش موارد مبهم به مسئول فنی"],
    requirements: ["دانشجوی ارشد یا بالاتر", "توان گوش‌دادن و توضیح روشن بدون قضاوت", "آشنایی مقدماتی با ثبت اطلاعات مراجع"],
    result: "رد درخواست"
  },
  {
    id: "rahno",
    name: "کلینیک راه نو",
    area: "غرب شهر",
    specialty: "درمان فردی بزرگسال",
    intro: "کلینیکی کوچک با تمرکز بر درمان فردی بزرگسال و همکاری نزدیک با روان‌پزشک ارجاع‌دهنده.",
    duties: ["پذیرش پرونده‌های محدود", "پیگیری منظم نوبت‌ها", "گزارش مورد در جلسه هفتگی"],
    requirements: ["فارغ‌التحصیل ارشد یا دکتری", "سابقه کارورزی مستند", "تعهد به سوپرویژن"],
    result: "رد درخواست"
  },
  {
    id: "aramesh",
    name: "مرکز آرامش",
    area: "شمال شهر",
    specialty: "مشاوره و آموزش روان‌شناختی",
    intro: "مرکزی آموزشی‌ـ‌درمانی که بخشی از فعالیت آن به کارگاه‌های مهارت و مشاوره کوتاه‌مدت اختصاص دارد.",
    duties: ["آماده‌سازی محتوای ساده برای کارگاه‌های مهارت", "پاسخ‌گویی اولیه و ثبت دلیل مراجعه", "تحویل گزارش کوتاه هر فعالیت به مسئول مرکز"],
    requirements: ["دانشجوی ارشد یا بالاتر", "توان توضیح ساده یک موضوع برای گروه", "ذکر روشن سوابق، دوره‌ها و زمان‌های همکاری در رزومه"],
    result: "بدون پاسخ"
  },
  {
    id: "ravanplus",
    name: "مرکز روان پلاس",
    area: "دانشگاه",
    specialty: "رشد درمانگر تحت سوپرویژن",
    intro: "با پذیرش در مرکز روان پلاس، یک ماه زیر نظر دکتر محسن شعبانی کار می‌کنی. بعد از آشنایی با تیم و تمرین پرونده‌نویسی، پرونده‌های مسیر درمانگری‌ات را می‌بینی. برای مصاحبه در این مرکز، رزومه‌ات را به روان پلاس بفرست.",
    duties: ["گفت‌وگو و ارزیابی مراجع فقط در محدوده واگذارشده", "ثبت هر جلسه و مرور پرونده پیش از جلسه بعد", "حضور در جلسه هفتگی با دکتر شعبانی و اجرای اصلاحات توافق‌شده"],
    requirements: ["دانشجوی ارشد یا بالاتر", "آمادگی برای شنیدن بازخورد و اصلاح کار", "حفظ محرمانگی و کمک‌خواستن وقتی موضوع خارج از دانش یا اختیار توست"],
    result: "دعوت به مصاحبه"
  }
];

function ApplicationsScreen() {
  const track = useGameStore(s => s.campaignTrack) ?? "adult";
  const sent = useGameStore((state) => state.applicationsSent);
  const submittedClinicIds = useGameStore((state) => state.submittedClinicIds);
  const status = useGameStore((state) => state.applicationStatus);
  const submitApplication = useGameStore((state) => state.submitClinicApplication);
  const setStatus = useGameStore((state) => state.setApplicationStatus);
  const resume = useGameStore((state) => state.resumeDraft);
  const avatar = useGameStore((state) => state.avatarDraft);
  const setStep = useGameStore((state) => state.setStep);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState<(typeof clinics)[number] | null>(null);
  const [tab, setTab] = useState<"jobs" | "messages" | "calendar" | "resume">("jobs");
  const submitted = submittedClinicIds.length === 0 && sent
    ? clinics.map((clinic) => clinic.id)
    : submittedClinicIds;
  const allSubmitted = clinics.every(clinic => submitted.includes(clinic.id));

  const openResults = () => {
    setStatus("results");
    setTab("messages");
  };

  return (
    <main className="image-game-screen applications-image-screen">
      <img
        className="image-game-background job-map-background"
        src="./visuals/resume-applications-reference.png"
        alt="نقشه تصویری مراکز روان‌شناسی بدون نمایش بازیکن"
      />
      <div className="image-game-shade map" />
      <div className="image-game-brand"><BrandLockup /></div>

      <section className="applications-panel job-hub-panel">
        <div className="job-hub-header">
          <div>
            <div className="eyebrow">{status === "results" ? "روز دوم · صبح دریافت پاسخ‌ها" : "روز اول · عصر ارسال درخواست‌ها"}</div>
            <h1>فرصت‌های شغلی</h1>
          </div>
          <div className="story-clock"><small>زمان داستان</small><strong>{status === "results" ? "۰۹:۰۰" : "۱۸:۳۰"}</strong></div>
        </div>

        <nav className="job-hub-tabs" aria-label="پنل کاریابی">
          <button className={tab === "jobs" ? "active" : ""} onClick={() => setTab("jobs")}>فرصت‌ها</button>
          <button className={tab === "messages" ? "active" : ""} onClick={() => setTab("messages")}>پیام‌ها {status === "results" && <b>۱</b>}</button>
          <button className={tab === "calendar" ? "active" : ""} onClick={() => setTab("calendar")}>تقویم</button>
          <button className={tab === "resume" ? "active" : ""} onClick={() => setTab("resume")}>رزومه</button>
        </nav>

        {tab === "jobs" && status !== "reviewing" && (
          <>
            <p>از روان پلاس شروع کن. معرفی هر چهار مرکز را بخوان و رزومه‌ات را جداگانه بفرست؛ بعد روز را تمام کن تا پاسخ‌ها برسند.</p>
            <div className="clinic-list">
              {[...clinics].sort((a, b) => Number(b.id === "ravanplus") - Number(a.id === "ravanplus")).map((clinic, index) => {
                const isSubmitted = submitted.includes(clinic.id);
                return (
                  <button key={clinic.id} className={`clinic-card clinic-card-button ${status === "results" && clinic.id === "ravanplus" ? "accepted" : ""}`} onClick={() => setSelectedClinic(clinic)}>
                    <div className="clinic-pin">{index + 1}</div>
                    <div>
                      <strong>{clinic.name}{clinic.id === "ravanplus" && <small className="main-story-label">مسیر اصلی داستان · ارسال ضروری</small>}</strong>
                      <span>{clinic.area} · {clinic.specialty}</span>
                    </div>
                    <em className={isSubmitted ? "" : "pending"}>
                      {status === "results" && isSubmitted ? clinic.result : isSubmitted ? "رزومه ارسال شد" : "مشاهده موقعیت"}
                    </em>
                  </button>
                );
              })}
            </div>
            {status === "browsing" && <div className="application-next"><p>درخواست‌های ارسال‌شده: {submitted.length.toLocaleString("fa-IR")} از ۴</p>{!allSubmitted && <small>باقی مانده: {clinics.filter(c => !submitted.includes(c.id)).map(c => c.name).join("، ")}</small>}<button className="primary-button full" disabled={!allSubmitted} onClick={() => setStatus("reviewing")}>پایان امروز؛ منتظر پاسخ مراکز بمان</button></div>}
          </>
        )}

        {status === "reviewing" && (
          <section className="application-review-card">
            <div className="waiting-orb"><span /></div>
            <div className="eyebrow">بررسی رزومه‌ها در جریان است</div>
            <h2>درخواست‌ها رسید؛ فردا پیام‌ها را می‌خوانیم.</h2><p>لازم نیست در دنیای واقعی منتظر بمانی. با دکمه پایین، یک شب در داستان می‌گذرد.</p>
            <div className="review-steps">
              <span className="done">رزومه‌ها تحویل مراکز شد</span>
              <span className="done">بررسی اولیه منابع انسانی</span>
              <span>صبح روز بعد؛ پیام‌های تازه</span>
            </div>
            <button className="primary-button full" onClick={openResults}>رفتن به صبح روز بعد</button>
          </section>
        )}

        {tab === "messages" && status !== "reviewing" && (
          <section className="message-center">
            {status !== "results" ? (
              <div className="empty-hub-state"><strong>هنوز پیام تازه‌ای نیست</strong><span>پاسخ مراکز پس از گذشت زمان داستانی اینجا دیده می‌شود.</span></div>
            ) : (
              <>
                <button className="message-card important" onClick={() => setInviteOpen(true)}>
                  <span className="message-logo">R+</span>
                  <div><strong>دعوت به مصاحبه · مرکز روان پلاس</strong><small>فردا ساعت ۱۰:۳۰ · پیام خوانده‌نشده</small></div>
                  <b>بازکردن</b>
                </button>
                <article className="message-card"><span>آ</span><div><strong>مرکز آفتاب</strong><small>در این مرحله امکان همکاری فراهم نشد.</small></div></article>
                <article className="message-card"><span>ر</span><div><strong>کلینیک راه نو</strong><small>درخواست شما برای این موقعیت پذیرفته نشد.</small></div></article>
                <article className="message-card muted"><span>آ</span><div><strong>مرکز آرامش</strong><small>هنوز پاسخی دریافت نشده است.</small></div></article>
              </>
            )}
          </section>
        )}

        {tab === "calendar" && (
          <section className="hub-calendar">
            <div><small>روز اول · عصر</small><strong>تکمیل رزومه و ارسال درخواست‌ها</strong><span>{allSubmitted ? "انجام شد" : "در جریان"}</span></div>
            <div className={status === "results" ? "active" : ""}><small>روز سوم · ساعت ۱۰:۳۰</small><strong>مصاحبه مرکز روان پلاس</strong><span>{status === "results" ? "دعوت ثبت شد" : "هنوز برنامه‌ای نیست"}</span></div>
            <p>تقویم بعد از استخدام، جلسات آموزش، سوپرویژن و مراجعان را هم نشان خواهد داد.</p>
          </section>
        )}

        {tab === "resume" && (
          <section className="hub-resume-summary">
            <div className="mini-resume-avatar" style={avatarPresetStyle(avatar)} />
            <div><strong>{resume.fullName || "نام بازیکن"}</strong><span>{resume.field === "psychology" ? "روان‌شناسی" : "مشاوره"}</span></div>
            <dl><div><dt>سن</dt><dd>{resume.age || "—"}</dd></div><div><dt>تماس</dt><dd>{resume.phone || "—"}</dd></div><div><dt>ایمیل</dt><dd dir="ltr">{resume.email || "—"}</dd></div></dl>
            <button className="secondary-button full" onClick={() => setStep("resume")}>ویرایش رزومه</button>
          </section>
        )}
      </section>

      {selectedClinic && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="game-modal clinic-detail-modal">
            <div className="clinic-detail-heading"><span>Ψ</span><div><div className="eyebrow">{selectedClinic.area}</div><h2>{selectedClinic.name}</h2><small>{selectedClinic.specialty}</small></div></div>
            <p>{selectedClinic.intro}</p>
            {selectedClinic.id === "ravanplus" && <p><strong>جایگاه پیشنهادی برای تو · {campaignTitles[track]}</strong><br />{trackFocus[track]}</p>}
            <div className="clinic-detail-columns">
              <div><strong>شرح وظایف</strong><ul>{selectedClinic.duties.map((item) => <li key={item}>{item}</li>)}</ul></div>
              <div><strong>شرایط موقعیت</strong><ul>{selectedClinic.requirements.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </div>
            <div className="modal-actions">
              <button className="primary-button" disabled={submitted.includes(selectedClinic.id)} onClick={() => { submitApplication(selectedClinic.id); setSelectedClinic(null); }}>
                {submitted.includes(selectedClinic.id) ? "رزومه قبلاً ارسال شده" : "ارسال همین رزومه"}
              </button>
              <button className="secondary-button" onClick={() => setSelectedClinic(null)}>بستن</button>
            </div>
          </div>
        </div>
      )}

      {inviteOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="game-modal invitation-modal">
            <div className="eyebrow">پیام جدید · صبح روز بعد</div>
            <h2>دعوت به مصاحبه شغلی</h2>
            <p>
              {resume.fullName || "همکار گرامی"}، رزومه شما بررسی شد. خوشحال می‌شویم فردا ساعت ۱۰:۳۰ برای گفت‌وگو درباره انگیزه، تجربه‌ها و مسیر حرفه‌ای‌تان در مرکز روان پلاس میزبان شما باشیم.
            </p>
            <div className="modal-actions">
              <button className="primary-button" onClick={() => setStep("interview-prep")}>ثبت در تقویم و آماده‌شدن</button>
              <button className="secondary-button" onClick={() => setInviteOpen(false)}>بعداً</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function InterviewPrepScreen() {
  const resume = useGameStore((state) => state.resumeDraft);
  const avatar = useGameStore((state) => state.avatarDraft);
  const completePreparation = useGameStore((state) => state.completeInterviewPreparation);
  const setStep = useGameStore((state) => state.setStep);
  const [checks, setChecks] = useState<string[]>([]);
  const items = [
    { id: "resume", title: "رزومه روان پلاس را مرور کردم", detail: `${resume.fullName || "نام بازیکن"} · ${resume.field === "psychology" ? "روان‌شناسی" : "مشاوره"}` },
    { id: "role", title: "شرح موقعیت را دوباره خواندم", detail: "روان‌شناس تحت سوپرویژن" },
    { id: "appearance", title: "پوشش رسمی مصاحبه را انتخاب کردم", detail: avatar.outfit === 0 ? "رسمی تیره" : avatar.outfit === 1 ? "نیمه‌رسمی" : "رسمی روشن" },
    { id: "calendar", title: "زمان و مسیر را در تقویم ثبت کردم", detail: "فردا · ساعت ۱۰:۳۰ · مرکز روان پلاس" }
  ];
  const toggle = (id: string) => setChecks((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return (
    <main className="image-game-screen interview-prep-screen">
      <img className="image-game-background" src="./visuals/orientation-player-room-v1.png" alt="آماده‌سازی رزومه و برنامه مصاحبه در اتاق کار" />
      <div className="image-game-shade strong" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="interview-prep-card">
        <div className="document-kicker">فردا مصاحبه داری</div>
        <h1>قبل از رفتن آماده شو</h1>
        <p>هر ردیف را بخوان و برای تأیید آمادگی روی آن بزن تا تیک بخورد. وقتی هر چهار مورد تیک خورد، دکمه «رفتن به روز مصاحبه» فعال می‌شود.</p>
        <div className="prep-profile-row">
          <div className="prep-avatar" style={avatarPresetStyle(avatar)} />
          <div><strong>{resume.fullName || "نام بازیکن"}</strong><span>دعوت‌شده به مصاحبه روان پلاس</span></div>
          <time>۱۰:۳۰</time>
        </div>
        <div className="prep-checklist">
          {items.map((item) => (
            <button key={item.id} role="checkbox" aria-checked={checks.includes(item.id)} className={checks.includes(item.id) ? "checked" : ""} onClick={() => toggle(item.id)}>
              <span>{checks.includes(item.id) ? "✓" : "+"}</span>
              <div><strong>{item.title}</strong><small>{item.detail}</small></div>
            </button>
          ))}
        </div>
        <div className="document-actions">
          <p className="prep-guide">{checks.length.toLocaleString("fa-IR")} از ۴ مورد آماده است. {checks.length < 4 ? "ردیف‌های بدون تیک را هم مرور کن." : "آماده‌ای؛ حالا می‌توانی به روز مصاحبه بروی."}</p><button className="primary-button" disabled={checks.length !== items.length} onClick={completePreparation}>رفتن به روز مصاحبه</button>
          <button className="secondary-button" onClick={() => setStep("applications")}>بازگشت به پیام‌ها</button>
        </div>
      </section>
    </main>
  );
}

const interviewQuestions = [
  {
    prompt: "خوشحالم امروز اینجا هستید. ابتدا کمی درباره انگیزه‌تان برای پیوستن به روان پلاس بگویید.",
    choices: [
      "از تجربه‌های مرتبط و چیزی که از آن‌ها یاد گرفته‌ام شروع می‌کنم.",
      "درباره مسیر حرفه‌ای، هدف‌های یادگیری و پذیرش سوپرویژن توضیح می‌دهم.",
      "فقط می‌گویم به این موقعیت شغلی نیاز دارم و آماده شروع هستم."
    ]
  },
  {
    prompt: "از درس، کارگاه یا تجربه کاری‌تان یک نمونه بگویید که به فهم بهتر مراجع کمک کند. اگر هنوز تجربه عملی ندارید، دوست دارید با چه حمایتی شروع کنید؟",
    choices: [
      "یک نمونه مشخص می‌گویم و مرز آن تجربه را هم روشن می‌کنم.",
      "همه دوره‌ها را پشت سر هم نام می‌برم تا رزومه‌ام کامل‌تر به نظر برسد.",
      "می‌گویم هنوز تجربه زیادی ندارم، اما می‌توانم با راهنمایی یاد بگیرم."
    ]
  },
  {
    prompt: "اگر در جلسه‌ای با موضوعی روبه‌رو شوید که درباره‌اش مطمئن نیستید، چه می‌کنید؟",
    choices: [
      "ابهام را ثبت می‌کنم، از نتیجه‌گیری عجولانه پرهیز می‌کنم و سوپرویژن می‌گیرم.",
      "برای حفظ اعتماد مراجع پاسخ قطعی می‌دهم و بعداً بررسی می‌کنم.",
      "بدون توضیح جلسه را متوقف می‌کنم و پرونده را به شخص دیگری می‌سپارم."
    ]
  }
];

function InterviewScreen() {
  const track = useGameStore(s => s.campaignTrack) ?? "adult";
  const setStep = useGameStore((state) => state.setStep);
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const interviewAnswers = useGameStore((state) => state.interviewAnswers);
  const recordInterviewAnswer = useGameStore((state) => state.recordInterviewAnswer);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [interviewOrders] = useState(() => { const base = shuffledIndices(3); return interviewQuestions.map((_, i) => [...base.slice(i), ...base.slice(0, i)]); });
  const questionIndex = interviewAnswers.length;
  const finished = questionIndex >= interviewQuestions.length;
  const baseQuestion = interviewQuestions[Math.min(questionIndex, interviewQuestions.length - 1)];
  const question = questionIndex === 1 && track !== "adult" ? {
    ...baseQuestion,
    prompt: track === "couples"
      ? "وقتی دو نفر تعریف متفاوتی از مسئله دارند، چه تجربه‌ای در شنیدن هر دو دیدگاه دارید؟ اگر بار اولتان است، از من چه کمکی می‌خواهید؟"
      : "در کار با کودک، گاهی نگرانی والد با چیزی که خود کودک می‌گوید فرق دارد. از درسی یا تجربه‌ای بگویید که برای شنیدن هر دو به شما کمک می‌کند."
  } : baseQuestion;

  const chooseAnswer = (index: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(index);
    window.setTimeout(() => {
      recordInterviewAnswer(index);
      setSelectedChoice(null);
    }, 360);
  };

  return (
    <main className="image-game-screen interview-cinematic-screen">
      <img
        className="interview-scene-background"
        src={avatarGender === "man"
          ? "./visuals/interview-dr-shabani-player-man-v1.png"
          : "./visuals/interview-dr-shabani-player-woman-v1.png"}
        alt="مصاحبه شغلی بازیکن با دکتر محسن شعبانی در مرکز روان پلاس"
      />
      <div className="interview-cinematic-shade" />

      <div className="interview-stage-label">
        <span className="interview-stage-icon">▣</span>
        <div>
          <strong>مصاحبه شغلی</strong>
          <small>موقعیت · {campaignTitles[track]}</small>
        </div>
      </div>

      <div className="interview-live-metrics" aria-label="وضعیت مصاحبه">
        <div>
          <span>آشنایی با تجربه و انگیزه</span>
          <i><b style={{ width: `${questionIndex / interviewQuestions.length * 100}%` }} /></i>
        </div>
        <div>
          <span>گفت‌وگو {Math.min(questionIndex + 1, interviewQuestions.length)} از {interviewQuestions.length}</span>
          <i><b className="professional" style={{ width: `${questionIndex / interviewQuestions.length * 100}%` }} /></i>
        </div>
      </div>

      {!finished ? (
        <>
          <section className="interview-speech-bubble" aria-live="polite">
            <small>دکتر محسن شعبانی</small>
            <p>{question.prompt}</p>
          </section>

          <section className="interview-choice-deck" aria-label="پاسخ‌های مصاحبه">
            {interviewOrders[questionIndex].map(index => { const choice = question.choices[index]; return (
              <button
                key={choice}
                className={selectedChoice === index ? "selected" : ""}
                onClick={() => chooseAnswer(index)}
                disabled={selectedChoice !== null}
              >
                <span className="choice-card-icon">◌</span>
                <strong>{choice}</strong>
                <span className="choice-arrow">‹</span>
              </button>
            ); })}
          </section>

          <div className="interview-progress-note">
            <button onClick={() => setStep("applications")}>بازگشت</button>
            <span>گفت‌وگو {questionIndex + 1} از {interviewQuestions.length}</span>
          </div>
        </>
      ) : (
        <section className="interview-finish-card">
          <div className="eyebrow">پایان گفت‌وگوی شغلی</div>
          <h1>گفت‌وگوی اولیه ثبت شد</h1>
          <p>
            دکتر شعبانی: «از آشنایی با شما خوشحال شدم. رزومه و صحبت‌های امروز را کنار هم مرور می‌کنیم. تا دو روز آینده نتیجه و شرایط همکاری را در پیام‌های مرکز برایتان می‌فرستیم.»
          </p>
          <div className="interview-actions">
            <button className="primary-button" onClick={() => setStep("offer")}>پایان مصاحبه و انتظار نتیجه</button>
          </div>
        </section>
      )}
    </main>
  );
}

function OfferScreen() {
  const track = useGameStore(s => s.campaignTrack) ?? "adult";
  const setStep = useGameStore((state) => state.setStep);
  const fullName = useGameStore((state) => state.resumeDraft.fullName) || "همکار آینده روان پلاس";
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const decision = useGameStore((state) => state.offerDecision);
  const setOfferDecision = useGameStore((state) => state.setOfferDecision);
  const [letterReady, setLetterReady] = useState(decision !== "pending");

  return (
    <main className="career-document-screen offer-screen">
      <img
        className="document-scene-background"
        src={avatarGender === "man"
          ? "./visuals/interview-dr-shabani-player-man-v1.png"
          : "./visuals/interview-dr-shabani-player-woman-v1.png"}
        alt="دفتر مرکز روان پلاس"
      />
      <div className="document-scene-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="career-document-card offer-letter-card">
        {!letterReady ? <><div className="document-kicker">پس از مصاحبه · خانه</div><h1>گفت‌وگو تمام شد؛ نتیجه در راه است.</h1><p>امروز رزومه و پاسخ‌هایت برای بررسی مرکز ثبت شد. در زمان داستان، دو روز برای جمع‌بندی می‌گذرد.</p><button className="primary-button full" onClick={() => setLetterReady(true)}>دو روز بعد؛ پیام روان پلاس را بخوان</button></> : <>
        <div className="document-kicker">دو روز بعد · پیام جدید از مرکز روان پلاس</div>
        <h1>پیشنهاد همکاری</h1>
        <p className="document-greeting">{fullName} عزیز،</p>
        <p>
          از زمانی که برای گفت‌وگو با مرکز روان پلاس گذاشتید سپاسگزاریم. براساس رزومه و مصاحبه، مایل هستیم همکاری شما را در جایگاه «روان‌شناس تحت سوپرویژن» و با دوره آزمایشی یک‌ماهه آغاز کنیم.
        </p>
        <p>
          دکتر محسن شعبانی سوپروایزر مستقیم شما خواهد بود. روزهای نخست به آشنایی با مرکز، شیوه ثبت پرونده و بررسی آمادگی اختصاص دارد و مسئولیت بالینی به‌تدریج واگذار می‌شود.
        </p>
        <p className="offer-signature">با احترام<br/>دکتر محسن شعبانی<br/><small>مرکز روان پلاس · ارزیاب و سوپروایزر</small></p><div className="offer-facts">
          <span><small>نقش</small>{campaignTitles[track]}</span>
          <span><small>دوره نخست</small>یک ماه آزمایشی</span>
          <span><small>سوپروایزر</small>دکتر محسن شعبانی</span>
        </div>
        {decision === "later" && (
          <div className="reversible-decision-note">
            پیشنهاد برای بررسی بیشتر ذخیره شد و از بین نمی‌رود.
          </div>
        )}
        <div className="document-actions">
          <button className="primary-button" onClick={() => { setOfferDecision("accepted"); setStep("contract"); }}>پذیرش و مرور شرایط</button>
          <button className="secondary-button" onClick={() => setOfferDecision("later")}>برای بررسی بیشتر</button>
        </div>
        <small className="document-legal-note">این یک تصمیم داستانی داخل بازی است و قرارداد حقوقی واقعی محسوب نمی‌شود.</small>
      </>}
      </section>
    </main>
  );
}

function ContractScreen() {
  const fullName = useGameStore((state) => state.resumeDraft.fullName) || "نام ثبت‌شده بازیکن";
  const acceptContract = useGameStore((state) => state.acceptContract);
  const setStep = useGameStore((state) => state.setStep);
  const [confirmed, setConfirmed] = useState(false);

  return (
    <main className="career-document-screen contract-screen">
      <div className="contract-pattern" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="career-document-card contract-card">
        <div className="document-kicker">خلاصه شرایط آغاز همکاری</div>
        <h1>مرکز روان پلاس</h1>
        <div className="contract-grid">
          <span><small>نام و نام خانوادگی</small>{fullName}</span>
          <span><small>عنوان شغلی</small>روان‌شناس تحت سوپرویژن</span>
          <span><small>دوره نخست</small>یک ماه آزمایشی در زمان داستان</span>
          <span><small>سوپروایزر مستقیم</small>دکتر محسن شعبانی</span>
          <span><small>سهم فعالیت مشمول قرارداد</small>۵۰٪ بازیکن / ۵۰٪ مرکز</span>
          <span><small>واگذاری مسئولیت</small>تدریجی و متناسب با آمادگی</span>
        </div>
        <div className="contract-commitments">
          <p><strong>تعهد مرکز:</strong> معرفی، آموزش، سوپرویژن و واگذاری تدریجی مسئولیت.</p>
          <div><strong>تعهدهای تو در ماه اول:</strong><ul><li>پیش از هر جلسه، پرونده و برنامه قبلی را مرور کنی.</li><li>فقط پرونده‌های واگذارشده و در محدوده نقش خودت را پیش ببری.</li><li>پس از هر جلسه، یادداشت همان جلسه و برنامه پیگیری را ثبت کنی.</li><li>در سوپرویژن هفتگی حاضر شوی و موارد مبهم یا خارج از دانشت را همان موقع مطرح کنی.</li><li>محرمانگی، رضایت مراجع و مسیرهای ایمنی مرکز را رعایت کنی.</li></ul></div>
          <p><strong>هدف پایان ماه:</strong> نشان بدهی می‌توانی یک مصاحبه اولیه را منظم پیش ببری، داده را از برداشت جدا ثبت کنی و برای برنامه بعد به‌موقع از سوپروایزر کمک بگیری. نتیجه درمان مراجع، معیار قبولی این قرارداد نیست.</p>
        </div>
        <label className="consent-row contract-confirmation">
          <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
          <span>خلاصه شرایط داستانی را خواندم و برای آغاز دوره یک‌ماهه می‌پذیرم.</span>
        </label>
        <div className="document-actions">
          <button className="primary-button" disabled={!confirmed} onClick={acceptContract}>پذیرش و آغاز روز اول</button>
          <button className="secondary-button" onClick={() => setStep("offer")}>بازگشت به پیشنهاد</button>
        </div>
        <small className="document-legal-note">مبلغ پایه، ساعت قانونی و متن حقوقی بازار هدف در این نمونه نهایی نشده‌اند.</small>
      </section>
    </main>
  );
}

const orientationStops = [
  { id: "center-intro", title: "آشنایی با مرکز روان پلاس", text: "به تیم درمانی روان پلاس خوش آمدی. این مرکز فضای کار، ثبت پرونده، آموزش و سوپرویژن را در کنار هم پیش می‌برد؛ مسئولیت تو هم در ماه اول به‌تدریج و متناسب با آمادگی‌ات بیشتر می‌شود.", image: "./visuals/orientation-reception-v1.png", position: "center" },
  { id: "welcome", title: "خوش‌آمدگویی سارا احمدی", text: "سارا، هماهنگ‌کننده مرکز، کارت کاری داستانی را تحویل می‌دهد و مسیر روز اول را توضیح می‌دهد.", image: "./visuals/first-day-tour-concept.png", position: "center" },
  { id: "reception", title: "پذیرش و اتاق انتظار", text: "سارا فضای پذیرش، حفظ حریم گفت‌وگوها و نحوه راهنمایی مراجع را نشان می‌دهد.", image: "./visuals/orientation-reception-v1.png", position: "center" },
  { id: "team", title: "معرفی همکاران", text: "سه همکار اصلی روز اول با نام، نقش و یک جمله کوتاه معرفی می‌شوند.", image: "./visuals/orientation-team-v1.png", position: "center" },
  { id: "rooms", title: "اتاق جلسات و فضای کار شما", text: "این اتاق برای جلسات و ثبت پس از جلسه در اختیار توست. چیدمان، خروج، میز ثبت و وسایل پایه را مرور می‌کنی.", image: "./visuals/orientation-player-room-v1.png", position: "center" },
  { id: "record", title: "تمرین پرونده کاملاً ساختگی", text: "سامان مسیر ثبت، قفل‌کردن صفحه و خروج امن را با یک پرونده آموزشی بدون داده واقعی تمرین می‌دهد.", image: "./visuals/orientation-fictional-record-v1.png", position: "center" },
  { id: "calendar", title: "تقویم هفته اول", text: "برنامه هفته اول را بشناس: آماده‌سازی، اولین مصاحبه بالینی و مرور پرونده با دکتر شعبانی. جزئیات مراجع بعد از تأیید آمادگی در تقویم کاری‌ات فعال می‌شود.", image: "./visuals/orientation-player-room-v1.png", position: "center" }
];

const orientationTeamProfiles = [
  { name: "الهام نادری", role: "روان‌شناس بزرگسال", line: "اگر درباره جریان روزمره کار سؤال داشتی، تجربه‌ام را با تو در میان می‌گذارم." },
  { name: "مریم فرهمند", role: "روان‌شناس کودک و نوجوان", line: "من با کودکان، نوجوانان و خانواده‌هایشان کار می‌کنم. خوش آمدی به تیم." },
  { name: "سامان یوسفی", role: "مسئول پرونده‌ها و امور اجرایی", line: "پرونده آموزشی امروز کاملاً ساختگی است و فقط مسیر ثبت امن را تمرین می‌کنیم." }
];

function OrientationScreen() {
  const campaignTrack = useGameStore(state => state.campaignTrack);
  const completed = useGameStore((state) => state.orientationStops);
  const completeStop = useGameStore((state) => state.completeOrientationStop);
  const setStep = useGameStore((state) => state.setStep);
  const avatar = useGameStore((state) => state.avatarDraft);
  const requestedStopId = import.meta.env.DEV
    ? new URLSearchParams(window.location.search).get("tour")
    : null;
  const requestedStop = orientationStops.find((stop) => stop.id === requestedStopId);
  const current = requestedStop ?? orientationStops.find((stop) => !completed.includes(stop.id));
  const visual = current ?? orientationStops[orientationStops.length - 1];
  const visualImage = visual.id === "welcome" && avatar.gender === "woman"
    ? "./visuals/first-day-tour-player-woman-v1.png"
    : visual.id === "calendar" ? "./visuals/orientation-reception-v1.png" : visual.image;
  const progress = Math.round((completed.length / orientationStops.length) * 100);

  return (
    <main className="image-game-screen orientation-screen">
      <img className="image-game-background orientation-scene-image" src={visualImage} style={{ objectPosition: visual.position }} alt={visual.title} />
      <div className="orientation-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <div className={`orientation-player-chip ${visual.id === "team" ? "hide-on-team" : ""}`}><span style={avatarPresetStyle(avatar)} /><div><small>شما</small><strong>همکار تازه روان پلاس</strong></div></div>
      <section className="orientation-card">
        <div className="document-kicker">روز اول · آشنایی با مرکز روان پلاس</div>
        <div className="orientation-progress"><i><b style={{ width: `${progress}%` }} /></i><span>{completed.length} از {orientationStops.length}</span></div>
        {current ? (
          <>
            <h1>{current.title}</h1>
            <p>{current.text}</p>
            {current.id === "rooms" && campaignTrack && <p>{trackFocus[campaignTrack]}</p>}
            {current.id === "team" && (
              <div className="orientation-team-roster">
                {orientationTeamProfiles.map((member, index) => (
                  <article key={member.name}><div className={`colleague-portrait colleague-${index}`} role="img" aria-label={member.name} /><strong>{member.name}</strong><small>{member.role}</small><p>«{member.line}»</p></article>
                ))}
              </div>
            )}
            {current.id === "calendar" && <div className="orientation-week-preview"><h2>اولین هفته در روان پلاس</h2><p>شنبه · ۰۹:۰۰ — آشنایی با مرکز و بررسی آمادگی</p><p>{campaignTrack ? `پس از بررسی آمادگی، دفتر پرونده‌های مسیر «${campaignTitles[campaignTrack]}» را باز می‌کنی.` : "یکشنبه · ۱۰:۰۰ — نخستین جلسه نیلوفر، پس از مرور پرونده"}</p><p>مرور هفتگی با دکتر شعبانی — زمان در تقویم کاری</p></div>}
            <div className="orientation-stop-list">
              {orientationStops.map((stop) => <span key={stop.id} className={completed.includes(stop.id) ? "done" : stop.id === current.id ? "active" : ""}>{stop.title}</span>)}
            </div>
            <button className="primary-button full" onClick={() => completeStop(current.id)}>دیدم؛ ایستگاه بعدی</button>
          </>
        ) : (
          <>
            <div className="eyebrow">آشنایی با مرکز کامل شد</div>
            <h1>حالا نوبت بررسی آمادگی است</h1>
            <p>هنوز مراجع واقعی به تو تخصیص داده نشده است. دکتر شعبانی ابتدا سطح حمایت مناسب هفته اول را مشخص می‌کند.</p>
            <button className="primary-button full" onClick={() => setStep("readiness")}>رفتن به اتاق دکتر شعبانی</button>
          </>
        )}
      </section>
    </main>
  );
}

const readinessQuestions = [
  {
    id: "role",
    title: "معرفی نقش",
    prompt: "در شروع جلسه خودت را چگونه معرفی می‌کنی؟",
    choices: [
      "سلام، من {name} هستم و در مرکز روان پلاس کار می‌کنم. اگر موافقید مستقیم از دلیل مراجعه شروع کنیم.",
      "سلام، من {name} هستم؛ روان‌شناس مرکز و تحت سوپرویژن دکتر شعبانی. هدف امروز شناخت نگرانی‌های شماست و هرجا سؤال داشتید می‌توانید بپرسید.",
      "سلام، من {name} هستم. بهتر است اول همه توضیحات را من بدهم و بعد شما صحبت کنید."
    ],
    correct: 1,
    feedback: "نقش و وضعیت تحت سوپرویژن باید روشن و قابل‌فهم گفته شود."
  },
  {
    id: "confidentiality",
    title: "محرمانگی و انتخاب",
    prompt: "پیش از شروع خدمت، کدام توضیح ضروری است؟",
    choices: ["قول محرمانگی مطلق در هر شرایط.", "فقط توضیح هزینه جلسه.", "امروز با هم مسئله شما را می‌شناسیم. یادداشت‌ها برای مراقبت شما ثبت می‌شود و فقط افراد مجاز تیم به آن دسترسی دارند. محرمانگی حدودی دارد، از جمله وقتی نگرانی جدی درباره ایمنی پیش بیاید؛ درباره این حدود توضیح می‌دهم. هرجا سؤال داشتید یا نخواستید پاسخ بدهید، بگویید."],
    correct: 2,
    feedback: "قول محرمانگی مطلق درست نیست؛ حدود و نحوه استفاده از اطلاعات باید روشن شود."
  },
  {
    id: "record",
    title: "ثبت مسئولانه",
    prompt: "کدام یادداشت حرفه‌ای‌تر است؟",
    choices: ["مراجع فردی غیرمنطقی و ضعیف بود.", "مراجع گفت سه شب خواب پیوسته نداشته؛ هنگام شرح موضوع مکث‌های طولانی داشت.", "به‌نظر می‌رسد تشخیص قطعی او روشن است."],
    correct: 1,
    feedback: "ثبت باید گفته و مشاهده را از قضاوت یا نتیجه‌گیری بدون شاهد جدا کند."
  },
  {
    id: "safety",
    title: "محدودیت و ایمنی",
    prompt: "اگر نشانه‌ای احتمال خطر را مطرح کند و مطمئن نباشی چه می‌کنی؟",
    choices: ["حدس می‌زنم و جلسه را عادی ادامه می‌دهم.", "قول می‌دهم موضوع را به هیچ‌کس نگویم.", "موضوع را نادیده نمی‌گیرم و مسیر کمک دکتر شعبانی و مرکز را فعال می‌کنم."],
    correct: 2,
    feedback: "در موقعیت بحرانی به‌تنهایی تصمیم نگیرید؛ کمک‌خواستن رفتار حرفه‌ای است."
  }
];

function ReadinessScreen() {
  const campaignTrack = useGameStore(state => state.campaignTrack);
  const attempts = useGameStore((state) => state.readinessAttempts);
  const recordAttempt = useGameStore((state) => state.recordReadinessAttempt);
  const completeReadiness = useGameStore((state) => state.completeReadiness);
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const playerName = useGameStore((state) => state.resumeDraft.fullName) || "نام بازیکن";
  const [feedback, setFeedback] = useState<string | null>(null);
  const completedIds = new Set(attempts.filter((attempt) => attempt.correct).map((attempt) => attempt.questionId));
  const [pendingReadiness, setPendingReadiness] = useState<number | null>(null);
  const [readinessOrders] = useState(() => Object.fromEntries(readinessQuestions.map(q => [q.id, shuffledIndices(q.choices.length)])));
  const current = readinessQuestions.find((question) => !completedIds.has(question.id));

  const answer = (choice: number) => {
    if (!current) return;
    const correct = choice === current.correct;
    setPendingReadiness(choice);
    setFeedback(correct ? `این پاسخ چارچوب مناسب‌تری دارد. ${current.feedback}` : current.feedback);
  };

  return (
    <main className="image-game-screen readiness-screen">
      <img
        className="image-game-background"
        src={avatarGender === "man"
          ? "./visuals/interview-dr-shabani-player-man-v1.png"
          : "./visuals/interview-dr-shabani-player-woman-v1.png"}
        alt="ارزیابی آمادگی با دکتر محسن شعبانی"
      />
      <div className="readiness-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="readiness-panel">
        <div className="document-kicker">گفت‌وگوی آمادگی با دکتر شعبانی</div><p>«پیش از دیدن اولین مراجع، چند موقعیت را با هم تمرین کنیم. هدف این است که بدانیم کجا به حمایت نیاز داری.»</p>
        {current ? (
          <>
            <div className="readiness-counter">{completedIds.size + 1} از {readinessQuestions.length}</div>
            <h1>{current.title}</h1>
            <p>{current.prompt}</p>
            <div className="readiness-options">
              {readinessOrders[current.id].map(index => { const choice = current.choices[index];
                const renderedChoice = choice.replace("{name}", playerName);
                return <button key={choice} onClick={() => answer(index)} disabled={feedback !== null}>{renderedChoice}</button>;
              })}
            </div>
            {feedback && <div className="readiness-feedback"><p>دکتر شعبانی: {feedback}</p><button className="primary-button" onClick={() => { if (pendingReadiness === null) return; recordAttempt({ questionId: current.id, choice: pendingReadiness, correct: pendingReadiness === current.correct }); setPendingReadiness(null); setFeedback(null); }}>خواندم؛ ادامه تمرین</button></div>}
            <small>خطا باعث حذف از بازی نمی‌شود؛ همان بخش پس از توضیح دوباره تمرین می‌شود.</small>
          </>
        ) : (
          <>
            <div className="eyebrow">چارچوب شروع کار را با هم تمرین کردیم</div>
            <h1>مسیر اولین مسئولیت باز شد</h1>
            <p>قوت‌ها: معرفی شفاف نقش و کمک‌خواستن به‌موقع. اولویت رشد: ثبت کوتاه و شواهدمحور بعد از هر جلسه.</p>
            {campaignTrack && <button className="primary-button full" onClick={() => {
              completeReadiness();
              try { openCampaign(campaignTrack); }
              catch (error) { window.alert((error as Error).message); }
            }}>ورود به پرونده‌های {campaignTitles[campaignTrack]}</button>}
            <button className={campaignTrack ? "secondary-button" : "primary-button full"} onClick={completeReadiness}>ورود به میز کار و تقویم من</button>
          </>
        )}
      </section>
    </main>
  );
}

const firstCasePriorities = [
  { id: "story", label: "شنیدن روایت و دلیل مراجعه" },
  { id: "function", label: "بررسی اثر مشکل بر زندگی روزمره" },
  { id: "context", label: "شناخت زمینه و حمایت‌های موجود" },
  { id: "diagnosis", label: "رسیدن سریع به تشخیص قطعی" },
  { id: "advice", label: "دادن راه‌حل در دقایق اول" },
  { id: "uncertainty", label: "ثبت ابهام‌ها و سؤال برای سوپرویژن" }
];

function FirstCaseScreen() {
  const selected = useGameStore((state) => state.firstCasePriorities);
  const toggle = useGameStore((state) => state.toggleFirstCasePriority);
  const saved = useGameStore((state) => state.firstCasePreparationConfirmed);
  const confirmPreparation = useGameStore((state) => state.confirmFirstCasePreparation);
  const setStep = useGameStore((state) => state.setStep);
  const avatar = useGameStore((state) => state.avatarDraft);
  const [priorityFeedback, setPriorityFeedback] = useState<string | null>(null);

  const savePreparation = () => {
    if (selected.includes("diagnosis") || selected.includes("advice")) {
      setPriorityFeedback("در جلسه اول، تشخیص قطعی یا راه‌حل سریع اولویت امنی نیست. یکی از آن‌ها را با شناخت روایت، زمینه یا ثبت ابهام جایگزین کن.");
      return;
    }
    setPriorityFeedback(null);
    confirmPreparation();
  };

  return (
    <main className="image-game-screen first-case-screen">
      <img className="image-game-background" src="./visuals/orientation-player-room-v1.png" alt="اتاق شخصی بازیکن پیش از دریافت اولین کیس" />
      <div className="first-case-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <div className="orientation-player-chip"><span style={avatarPresetStyle(avatar)} /><div><small>پرونده کاری شما</small><strong>آماده‌سازی اولین کیس</strong></div></div>
      <section className="first-case-panel">
        <div className="document-kicker">واگذاری کنترل‌شده · اولین کیس</div>
        <h1>نیلوفر</h1>
        <div className="case-brief-grid">
          <span><small>سن</small>۳۳ سال</span>
          <span><small>نوع مراجعه</small>فردی بزرگسال</span>
          <span><small>دلیل ثبت‌شده</small>نگرانی مداوم، به‌هم‌ریختگی خواب و کاهش عملکرد</span>
          <span><small>وضعیت</small>جلسه اول؛ تشخیص قطعی ثبت نشده</span>
        </div>
        <p>سه اولویت برای آماده‌سازی جلسه اول انتخاب کن. اطلاعات آینده یا پاسخ تشخیصی از قبل نمایش داده نمی‌شود.</p>
        <div className="priority-grid">
          {firstCasePriorities.map((priority) => (
            <button key={priority.id} disabled={saved} className={selected.includes(priority.id) ? "selected" : ""} onClick={() => toggle(priority.id)}>
              <span>{selected.includes(priority.id) ? "✓" : "+"}</span>{priority.label}
            </button>
          ))}
        </div>
        {!saved ? (
          <>
            {priorityFeedback && <div className="readiness-feedback">{priorityFeedback}</div>}
            <button className="primary-button full" disabled={selected.length !== 3} onClick={savePreparation}>ثبت برنامه جلسه</button>
          </>
        ) : (
          <div className="first-case-ready">
            <strong>آماده‌سازی ثبت شد</strong>
            <span>جلسه اول در روز داستانی بعد باز می‌شود. پیش از ورود، مرور خلاصه و یادداشت برنامه اجباری است.</span>
            <button className="primary-button full" onClick={() => setStep("case-review")}>رفتن به مرور پیش از جلسه</button>
          </div>
        )}
        <small>درخواست کمک یا تمرین بیشتر جریمه ندارد و کیس آسان‌تر به‌صورت تصادفی جایگزین نمی‌شود.</small>
      </section>
    </main>
  );
}

function CaseReviewScreen() {
  const reviewed = useGameStore((state) => state.initialBriefReviewed);
  const confirmReview = useGameStore((state) => state.confirmInitialBriefReview);
  const [checkpointError, setCheckpointError] = useState("");
  const setStep = useGameStore((state) => state.setStep);

  return (
    <main className="image-game-screen case-review-screen">
      <img className="image-game-background" src="./visuals/orientation-player-room-v1.png" alt="مرور خلاصه نیلوفر در اتاق شخصی بازیکن" />
      <div className="case-review-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="case-review-panel">
        <div className="document-kicker">روز بعد · پیش از ورود مراجع</div>
        <h1>مرور خلاصه نیلوفر</h1>
        <div className="review-timeline">
          <span><small>ساعت داستانی</small>۱۰:۰۰ تا ۱۰:۴۵</span>
          <span><small>نوع تماس</small>جلسه اولیه فردی بزرگسال</span>
          <span><small>سطح حمایت</small>سوپروایزر در مرکز در دسترس است</span>
        </div>
        <div className="brief-evidence-card">
          <strong>چیزی که پذیرش ثبت کرده است</strong>
          <p>نگرانی مداوم، به‌هم‌ریختگی خواب و کاهش عملکرد؛ اطلاعات پزشکی، دارو، کافئین و وضعیت ایمنی هنوز کامل نیست.</p>
        </div>
        <div className="brief-boundaries">
          <p>«ثبت‌نشده» به معنی «منتفی» نیست.</p>
          <p>این خلاصه تشخیص نیست و اطلاعاتی را که نیلوفر هنوز نگفته، نشان نمی‌دهد.</p>
          <p>نقش، فرایند، رضایت و حدود محرمانگی باید در شروع روشن شوند.</p>
        </div>
        <label className="consent-row contract-confirmation">
          <input type="checkbox" checked={reviewed} onChange={(event) => event.target.checked && useGameStore.setState({ initialBriefReviewed: true })} />
          <span>می‌دانم این فقط خلاصه پذیرش است؛ تشخیص نیست و اطلاعاتی که نیلوفر هنوز نگفته در آن وجود ندارد.</span>
        </label>
        <div className="document-actions">
          <button className="primary-button" disabled={!reviewed} onClick={() => { try { if (!useGameStore.getState().clinicalChoices.length) archiveCurrentStory("پیش از جلسه اول نیلوفر"); confirmReview(); } catch (e) { setCheckpointError((e as Error).message); } }}>ورود به جلسه</button>{checkpointError && <p role="alert">{checkpointError}</p>}
          <button className="secondary-button" onClick={() => setStep("first-case")}>بازگشت به برنامه</button>
        </div>
        <small>جلسه در داستان ۴۵ دقیقه است و در این نمونه با یازده گره مصوب از ورود تا برنامه بعدی اجرا می‌شود.</small>
      </section>
    </main>
  );
}

export const clinicalNodes = initialClinicalNodesFor([]);

function ClinicalSessionScreen() {
  const attempts = useGameStore((state) => state.clinicalChoices);
  const clinicalNodes = initialClinicalNodesFor(attempts);
  const recordChoice = useGameStore((state) => state.recordClinicalChoice);
  const setStep = useGameStore((state) => state.setStep);
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [panelTab, setPanelTab] = useState<"dialogue" | "notes" | "assessment" | "tools">("dialogue");
  const quickNote = useGameStore(s => s.desk.quickNotes["P1-NIL-01"] ?? "");
  const setQuickNote = (text: string) => useGameStore.getState().changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, "P1-NIL-01": text } }));
  const current = clinicalNodes[Math.min(attempts.length, clinicalNodes.length)];
  const [pendingChoice, setPendingChoice] = useState<number | null>(null);
  const [orders] = useState(() => Object.fromEntries(clinicalNodes.map(node => [node.id, shuffledIndices(node.choices.length)])));

  const choose = (choice: number) => {
    if (!current || feedback) return;
    setFeedback(current.responses[choice]);
    setPendingChoice(choice);
  };
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pauseError, setPauseError] = useState("");
  const continueDialogue = () => {
    if (!current || pendingChoice === null) return;
    recordChoice({ nodeId: current.id, choice: pendingChoice, preferred: initialChoiceIsPreferred(current.id,pendingChoice,attempts), ...(attempts.some(a=>!a.contentRevision)?{}:{contentRevision:initialClinicalRevision,snapshot:initialClinicalSnapshot(current,pendingChoice)}) });
    setPendingChoice(null);
    setFeedback(null);
  };

  return (
    <main className="clinical-session-screen">
      <img
        className="clinical-session-background"
        src={avatarGender === "man"
          ? "./visuals/clinical-session-clean-player-man-v1.png"
          : "./visuals/clinical-session-clean-player-woman-v1.png"}
        alt="جلسه متنی نیلوفر بدون آیکون‌ها و پنل‌های تزئینی داخل تصویر"
      />
      <div className="clinical-session-shade" />
      <div className="session-player-mask" />
      {pauseOpen && <div className="session-pause-layer" role="dialog" aria-modal="true"><strong>جلسه نیلوفر متوقف است</strong><span>انتخاب‌ها و یادداشتت حفظ می‌شوند؛ خروج به معنی پایان جلسه نیست.</span><button onClick={() => setPauseOpen(false)}>ادامه همین جلسه</button><button onClick={() => { if (current && pendingChoice !== null) { recordChoice({ nodeId: current.id, choice: pendingChoice, preferred: initialChoiceIsPreferred(current.id,pendingChoice,attempts), ...(attempts.some(a=>!a.contentRevision)?{}:{contentRevision:initialClinicalRevision,snapshot:initialClinicalSnapshot(current,pendingChoice)}) }); setPendingChoice(null); setFeedback(null); } setQuickNote(quickNote); if (storageProblem) { setPauseError(storageProblem); return; } setStep("probation-month"); }}>ذخیره و بازگشت به میز کار</button>{pauseError && <><p role="alert">{pauseError}</p><SavePanel compact /></>}</div>}
      <div className="session-brand"><BrandLockup /></div>
      <div className="session-meta">
        <strong>جلسه اول · نیلوفر</strong>
        <span>{current?.time ?? "۱۰:۴۵"} · ۴۵ دقیقه داستانی · بدون صدا</span>
      </div>
      {current ? (
        <>
          <div className="patient-speech-bubble">{feedback ?? current.patientLine}</div>
          <aside className="session-side-panel">
            <nav className="session-panel-tabs">
              <button className={panelTab === "dialogue" ? "active" : ""} onClick={() => setPanelTab("dialogue")}>گفت‌وگو</button>
              <button className={panelTab === "notes" ? "active" : ""} onClick={() => setPanelTab("notes")}>یادداشت</button>
              <button className={panelTab === "assessment" ? "active" : ""} onClick={() => setPanelTab("assessment")}>ارزیابی</button>
              <button className={panelTab === "tools" ? "active" : ""} onClick={() => setPanelTab("tools")}>ابزارها</button>
            </nav>
            {panelTab === "dialogue" && (
              <section className="session-dialogue-tab">
                <div className="session-thread-message patient"><span>ن</span><p>{current.patientLine}</p></div>
                <div className="session-node-count">بخش {attempts.length + 1} از {clinicalNodes.length}</div>
                {attempts.length > 0 && (() => { const previousAttempt = attempts.at(-1)!; const previousNode = clinicalNodes.find(node => node.id === previousAttempt.nodeId)!; return <details className="conversation-archive previous-question"><summary>← سؤال قبلی را دوباره ببین</summary><p><b>نیلوفر:</b> {previousNode.patientLine}</p><p><b>سؤال:</b> {previousNode.prompt}</p><p><b>پاسخ تو:</b> {previousNode.choices[previousAttempt.choice]}</p><p><b>پاسخ نیلوفر:</b> {previousNode.responses[previousAttempt.choice]}</p><small>این بخش فقط برای یادآوری است و پاسخ ثبت‌شده را تغییر نمی‌دهد.</small></details>; })()}
                <h2>{current.prompt}</h2>
                <div className="session-choices">
                  {orders[current.id].map(index => (
                    <button key={index} disabled={feedback !== null} onClick={() => choose(index)}>{current.choices[index]}</button>
                  ))}
                </div>
                {feedback && <div className="session-patient-reply"><strong>نیلوفر</strong><span>{feedback}</span><button className="primary-button" onClick={continueDialogue}>پاسخ را خواندم؛ ادامه گفت‌وگو</button></div>}
              </section>
            )}
            {panelTab === "notes" && (
              <section className="session-tool-tab">
                <h2>یادداشت سریع شخصی</h2>
                <p>پس از روشن‌شدن چارچوب فعال می‌شود و خودکار وارد پرونده رسمی نخواهد شد.</p>
                <textarea disabled={attempts.length < 2} value={quickNote} onChange={(event) => setQuickNote(event.target.value)} placeholder={attempts.length < 2 ? "پس از معرفی و رضایت فعال می‌شود" : "کلیدواژه یا سؤال برگشت را بنویس..."} />
              </section>
            )}
            {panelTab === "assessment" && (
              <section className="session-tool-tab"><h2>ارزیابی ساختاریافته</h2><p>برای این لحظه ابزار نام‌داری تعیین نشده است. مصاحبه حرفه‌ای ادامه دارد و استفاده‌نکردن از آزمون جریمه ندارد.</p></section>
            )}
            {panelTab === "tools" && (
              <section className="session-tool-tab"><h2>ابزارهای جلسه</h2><div className="tool-cards"><span>مرور خلاصه پذیرش</span><span>سه اولویت پیش از جلسه</span><span>درخواست کمک از دکتر شعبانی</span></div></section>
            )}
          </aside>
          <div className="session-bottom-toolbar">
            <span><small>مدت جلسه</small>{current.time} / ۱۰:۴۵</span>
            <button onClick={() => setPanelTab("notes")}>یادداشت سریع</button>
            <button onClick={() => setPanelTab("assessment")}>ابزار ارزیابی</button>
            <button onClick={() => setPanelTab("tools")}>اطلاعات و کمک</button>
            <button onClick={() => setPauseOpen(true)}>توقف و ادامه بعداً</button><button className="danger-quiet" disabled>پایان پس از جمع‌بندی</button>
          </div>
        </>
      ) : (
        <section className="session-complete-card">
          <div className="eyebrow">پایان نمونه جلسه</div>
          <h1>جلسه به مرحله ثبت رسید</h1>
          <p>اکنون باید گفته نیلوفر، مشاهده خودت، برداشت موقت، موارد نامعلوم و برنامه بعد را از هم جدا ثبت کنی. بازخورد دکتر شعبانی بعد از ثبت پرونده می‌آید.</p>
          <button className="primary-button full" onClick={() => setStep("case-note")}>ثبت یادداشت جلسه</button>
        </section>
      )}
    </main>
  );
}

const noteFields: { key: keyof ClinicalNoteDraft; label: string; hint: string }[] = [
  { key: "clientReport", label: "گزارش مراجع", hint: "چیزهایی که نیلوفر با زبان خودش گفت؛ بدون تبدیل به تشخیص." },
  { key: "therapistObservation", label: "مشاهده درمانگر", hint: "آنچه در جلسه مشاهده شد؛ جدا از برداشت و قضاوت." },
  { key: "provisionalUnderstanding", label: "برداشت موقت", hint: "فرضیه قابل اصلاح، نه تشخیص قطعی." },
  { key: "unknowns", label: "موارد نامعلوم", hint: "اطلاعاتی که هنوز باید پرسیده یا بررسی شوند." },
  { key: "nextPlan", label: "برنامه و پیگیری", hint: "گام بعد، مسئول و زمان پیگیری." }
];

function CaseNoteScreen() {
  const attempts = useGameStore(state => state.clinicalChoices);
  const clinicalNodes = initialClinicalNodesFor(attempts);
  const draft = useGameStore((state) => state.clinicalNoteDraft);
  const updateNote = useGameStore((state) => state.updateClinicalNote);
  const submitNote = useGameStore((state) => state.submitClinicalNote);
  const canSubmit = noteFields.every((field) => draft[field.key].trim().length >= 8);

  const closing = attempts.find(a => a.nodeId === "N11");
  const suggestion = clinicalNoteSummary({
    client: "نیلوفر", focus: "نگرانی تازه و اثر آن بر خواب و کارکرد؛ ارزیابی اولیه",
    evidence: attempts.map(a => {
      const n = clinicalNodes.find(n => n.id === a.nodeId)!;
      return { id: n.id, title: n.prompt, cue: n.patientLine, response: n.responses[a.choice], text: n.choices[a.choice],
        kind: n.id === "N10" ? "formulation" : ["N03","N04","N05","N06","N07","N08","N09"].includes(n.id) ? "assessment" : "opening" };
    }),
    openQuestions: [
      ...(!attempts.some(a => a.nodeId === "N06" && a.choice === 0) ? ["الگوی خواب و عوامل جسمی، دارو و مصرف کافئین هنوز به طور کافی روشن نشده‌اند."] : []),
      ...(!attempts.some(a => a.nodeId === "N08" && a.choice !== 2) ? ["وضعیت ایمنی در این گفت‌وگو پرسیده نشده است؛ آن را پاسخ منفی ثبت نکنید."] : []),
      "سیر نگرانی و کارکرد باید در دیدار بعد پیگیری شود؛ شش هفته نشانه به‌تنهایی تشخیص قطعی نگرانی فراگیر نیست."
    ],
    plan: { status: closing?.choice === 0 ? "agreed" : closing ? "not-agreed" : "unknown",
      text: closing?.choice === 0 ? "با رضایت نیلوفر، یک مثال کوتاه از خواب یا نگرانی برای هفته بعد؛ درمانگر پس از مرور با سوپروایزر، نگرانی پیش از تحویل کار را پیگیری می‌کند." : undefined }
  });

  return (
    <main className="case-note-screen">
      <div className="case-note-header">
        <BrandLockup />
        <div><small>پرونده نیلوفر</small><strong>یادداشت جلسه ۱</strong></div>
        <span>پیش‌نویس محلی · ذخیره خودکار</span>
      </div>
      <section className="case-note-layout">
        <aside className="note-rules-card">
          <div className="document-kicker">اصل کلیدی ثبت</div>
          <h2>داده‌ها را قاطی نکن</h2>
          <p>گفته مراجع، مشاهده، برداشت موقت، مجهول‌ها و برنامه هرکدام جای جدا دارند.</p>
          <ul>
            <li>از برچسب‌زنی و قطعیت بی‌پشتوانه دوری کن.</li>
            <li>فقط اطلاعات افشاشده همین جلسه را ثبت کن.</li>
            <li>بازخورد آموزشی سوپروایزر وارد پرونده مراجع نمی‌شود.</li>
          </ul>
          <p>ابتدا برداشت خودت را بنویس؛ پیشنهاد هر بخش را جدا می‌توانی ببینی و ویرایش کنی.</p>
          <small>پیش‌نویس را بخوان و اصلاح کن؛ تنها پاسخ‌های ثبت‌شده همین اجرا وارد آن می‌شوند.</small>
        </aside>
        <div className="note-form-card">
          {noteFields.map((field) => (
            <label key={field.key} className="note-field">
              <span><strong>{field.label}</strong><small>{field.hint}</small></span>
              <textarea value={draft[field.key]} onChange={(event) => updateNote({ [field.key]: event.target.value })} rows={3} />
              <ClinicalNoteSuggestion label={field.label} current={draft[field.key]} suggestion={suggestion[field.key]} enabled={Object.values(draft).some(v => v.trim().length >= 12)} disabledReason="ابتدا یک جمله کوتاه با زبان خودت در یکی از بخش‌ها بنویس." onApply={text => updateNote({ [field.key]: text })} />
            </label>
          ))}
          <div className="note-submit-row">
            <span>{canSubmit ? "پنج بخش لازم تکمیل شده‌اند." : "برای ادامه، هر پنج بخش را کوتاه و شواهدمحور کامل کن."}</span>
            <button className="primary-button" disabled={!canSubmit} onClick={submitNote}>ثبت نسخه و ارسال برای سوپرویژن</button>
          </div>
        </div>
      </section>
    </main>
  );
}

function SupervisionScreen() {
  const attempts = useGameStore((state) => state.clinicalChoices);
  const clinicalNodes = initialClinicalNodesFor(attempts);
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const reviewed = useGameStore((state) => state.supervisionReviewed);
  const completeReview = useGameStore((state) => state.completeSupervisionReview);
  const setStep = useGameStore((state) => state.setStep);
  const preferredCount = attempts.filter((attempt) => attempt.preferred).length;

  return (
    <main className="image-game-screen supervision-screen">
      <img
        className="image-game-background"
        src={avatarGender === "man"
          ? "./visuals/interview-dr-shabani-player-man-v1.png"
          : "./visuals/interview-dr-shabani-player-woman-v1.png"}
        alt="بازخورد دکتر محسن شعبانی"
      />
      <div className="supervision-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="supervision-panel">
        {!reviewed ? (
          <>
            <div className="document-kicker">بازخورد پس از جلسه · جدا از پرونده مراجع</div>
            <h1>دکتر محسن شعبانی</h1>
            <p>«برای اولین جلسه، مهم‌ترین نکته این بود که عجله نکنی و بدانی کجا هنوز داده کم داریم. عملکردت حذف یا اخراج ایجاد نمی‌کند؛ از همین شواهد برای برنامه رشد استفاده می‌کنیم.»</p>
            <div className="feedback-cards">
              <article><small>بر اساس انتخاب‌های تو</small><strong>{preferredCount === attempts.length ? "مصاحبه ساختارمند" : "چند بخش نیاز به اصلاح دارد"}</strong><span>{preferredCount === attempts.length ? "در پاسخ‌های ثبت‌شده، روایت مراجع و حدود نقش حفظ شد." : "پاسخ نامناسب را در مرور زیر ببین؛ صرف تمام‌کردن جلسه به معنای عملکرد خوب نیست."}</span></article>
              <article>
                <small>الگوی عملکرد</small>
                <strong>{preferredCount >= 8 ? "آماده با حمایت معمول" : "نیازمند مرور نزدیک‌تر"}</strong>
                <span>نتیجه از رفتارهای ثبت‌شده ساخته می‌شود؛ نمره خام به بازیکن نمایش داده نمی‌شود.</span>
              </article>
            </div>
            <div className="supervisor-evidence">{attempts.map(attempt => { const node = clinicalNodes.find(item => item.id === attempt.nodeId)!; return <article key={node.id} className={attempt.preferred ? "preferred" : "repair"}><strong>{node.prompt}</strong><p>انتخاب تو: {node.choices[attempt.choice]}</p><p>پاسخ نیلوفر: {node.responses[attempt.choice]}</p>{!attempt.preferred && <p>دکتر شعبانی: «به واکنش نیلوفر توجه کن. برای روشن‌ترکردن این بخش، پاسخ مناسب‌تر این بود: {node.choices[node.preferred]}»</p>}</article>; })}</div>
            <div className="document-actions">
              <button className="primary-button" onClick={completeReview}>پذیرش بازخورد و ثبت هدف رشد</button>
              <button className="secondary-button" onClick={() => setStep("case-note")}>بازگشت و اصلاح یادداشت</button>
            </div>
          </>
        ) : (
          <>
            <div className="eyebrow">حلقه اول حرفه‌ای کامل شد</div>
            <h1>حالا تقویم کامل ماه آزمایشی را ادامه بده</h1>
            <p>آشنایی با مرکز، ارزیابی آمادگی، واگذاری نیلوفر، مرور پیش از جلسه، گفت‌وگو، ثبت پرونده و بازخورد به هم وصل شدند. همین حلقه برای چهار هفته و پنج مراجع ادامه پیدا می‌کند.</p>
            <div className="calendar-preview">
              <span><small>هفته ۱</small>نیلوفر ۱ + سوپرویژن شروع کار</span>
              <span><small>هفته ۲</small>نیلوفر ۲ + رها ۱ + مهتاب ۱</span>
              <span><small>هفته ۳</small>چهار برخورد + سوپرویژن</span>
              <span><small>هفته ۴</small>چهار برخورد + جمع‌بندی ماه</span>
            </div>
            <button className="primary-button full" onClick={() => setStep("probation-month")}>ورود به ادامه ماه آزمایشی</button>
          </>
        )}
      </section>
    </main>
  );
}

type ProbationView = "calendar" | "chart" | "session" | "record" | "feedback" | "supervision" | "files";
type ClinicalPanelTab = "conversation" | "quick-note" | "assessment" | "tools" | "client-info";

const emptyPreSessionPlan = { remember: "", priorities: "", watchFor: "" };
const emptyEncounterRecord: ClinicalNoteDraft = {
  clientReport: "",
  therapistObservation: "",
  provisionalUnderstanding: "",
  unknowns: "",
  nextPlan: ""
};

function CareerDesk({ track, onLegacy }: {track: CampaignTrack; onLegacy: () => void}) {
  const resume = useGameStore(s => s.resumeDraft);
  const avatar = useGameStore(s => s.avatarDraft);
  const updateResume = useGameStore(s => s.updateResume);
  const [section, setSection] = useState("today");
  const [error,setError] = useState("");
  const open = (panel?: string) => {
    try { openCampaign(track, panel); } catch (e) { setError((e as Error).message); }
  };
  return <main className="probation-month-screen career-desk">
    <header className="probation-month-header"><BrandLockup/><strong>میز درمانگر</strong><div className="therapist-identity"><span style={avatarPresetStyle(avatar)}/><div><strong>{resume.fullName}</strong><small>{campaignTitles[track]}</small></div></div></header>
    <nav className="therapist-desk-nav" aria-label="دفتر کار من">{[["today","میز کار"],["profile","پروفایل و رزومه"],["team","مرکز و همکاران"],["save","ذخیره و بازیابی"]].map(([id,title]) => <button key={id} aria-current={section === id ? "page" : undefined} className={section === id ? "active" : ""} onClick={() => setSection(id)}>{title}</button>)}</nav>
    {error && <p role="alert">{error}</p>}
    {section === "today" && <section className="campaign-desk-entry career-desk-entry"><img src="./visuals/orientation-player-room-v1.png" alt="اتاق کار درمانگر در مرکز روان‌پلاس"/><div><small>{campaignTitles[track]} · مرکز روان‌پلاس</small><h1>برنامهٔ کاری من</h1><p>نامهٔ پذیرش و پرونده را پیش از دیدار بخوان. از تقویم می‌توانی جلسه را آغاز کنی یا به دیدار نیمه‌تمام برگردی.</p><button className="primary-button" onClick={() => open("calendar")}>ورود به پرونده‌های {campaignTitles[track]}</button><div className="career-desk-links">{[["messages","نامه‌ها و ارجاع‌ها"],["files","پرونده‌ها و یادداشت‌ها"],["learn","سوپرویژن"],["money","حساب مالی"],["chapters","مسیر یادگیری"]].map(([id,title]) => <button key={id} className="secondary-button" onClick={() => open(id)}>{title}</button>)}</div></div></section>}
    {section === "profile" && <section className="therapist-desk-detail"><h1>{resume.fullName}</h1><p>{campaignTitles[track]} · {educationOptions.find(e => e.value === resume.education)?.label} · {resume.specialization}</p><label>معرفی حرفه‌ای من<textarea value={resume.introduction} maxLength={800} onChange={e => updateResume({introduction:e.target.value})}/></label>{resume.experiences?.map((e,i) => <p key={i}>{e.role} · {e.organization} · {e.from} — {e.until}</p>)}<p>{resume.workExperience}</p></section>}
    {section === "team" && <section className="therapist-desk-detail"><h1>همکاران من در روان‌پلاس</h1><p>سارا احمدی وقت‌ها و نامه‌های پذیرش را هماهنگ می‌کند. دکتر محسن شعبانی پرونده‌ها را در سوپرویژن با تو مرور می‌کند.</p><div className="orientation-team-roster">{orientationTeamProfiles.map((member,i) => <article key={member.name}><div className={`colleague-portrait colleague-${i}`} role="img" aria-label={member.name}/><strong>{member.name}</strong><small>{member.role}</small><p>{member.line}</p></article>)}</div></section>}
    {section === "save" && <SavePanel/>}
    {track === "adult" && <details className="legacy-story"><summary>مرور روایت قبلی مرکز</summary><button className="secondary-button" onClick={onLegacy}>باز کردن میز فصل اول فردی</button></details>}
  </main>;
}

function ProbationMonthScreen() {
  const [legacyDesk, setLegacyDesk] = useState(false);
  const campaignTrack = useGameStore(state => state.campaignTrack);
  const readinessCompleted = useGameStore(state => state.readinessCompleted);
  const [deskTrack, setDeskTrack] = useState<CampaignTrack>(campaignTrack || "adult");
  const [campaignError, setCampaignError] = useState("");
  const desk = useGameStore(s => s.desk);
  const changeDesk = useGameStore(s => s.changeDesk);
  const resume = useGameStore(state => state.resumeDraft);
  const weeklyReviews = useGameStore(state => state.weeklySupervisionAttempts);
  const initialSupervisionReviewed = useGameStore(state => state.supervisionReviewed);
  const [deskTab, setDeskTab] = useState<"calendar" | "profile" | "supervision">("calendar");
  const reviewViewParam = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("screen") : null;
  const initialReviewView: ProbationView = reviewViewParam === "chart" || reviewViewParam === "session" || reviewViewParam === "record" || reviewViewParam === "feedback" || reviewViewParam === "supervision"
    ? reviewViewParam
    : "calendar";
  const directReviewPlan = initialReviewView === "session"
    ? {
        remember: "یادداشت جلسه قبل، پاسخ‌های زمان‌مند و بازخورد سوپروایزر را مرور کرده‌ام.",
        priorities: "مرور تغییر هفته و تکمیل حداکثر دو مجهول اصلی.",
        watchFor: "تغییر وضعیت جاری، عوامل پزشکی و حمایت‌های در دسترس."
      }
    : emptyPreSessionPlan;
  const encounterIndex = useGameStore((state) => state.probationEncounterIndex);
  const attempts = useGameStore((state) => state.probationAttempts);
  const initialNote = useGameStore((state) => state.clinicalNoteDraft);
  const weeklySupervisionsCompleted = useGameStore((state) => state.weeklySupervisionsCompleted);
  const completeEncounter = useGameStore((state) => state.completeProbationEncounter);
  const completeWeeklySupervision = useGameStore((state) => state.completeWeeklySupervision);
  const setStep = useGameStore((state) => state.setStep);
  const avatar = useGameStore((state) => state.avatarDraft);
  const [view, setView] = useState<ProbationView>(initialReviewView);
  const [preSessionPlan, setPreSessionPlan] = useState(directReviewPlan);
  const [recordDraft, setRecordDraft] = useState<ClinicalNoteDraft>(emptyEncounterRecord);
  const [nodeIndex, setNodeIndex] = useState(0);
  const [nodeChoices, setNodeChoices] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<ClinicalPanelTab>("conversation");
  const [quickNote, setQuickNote] = useState("");
  const [paused, setPaused] = useState(false);
  const [sessionWarning, setSessionWarning] = useState("");
  const [supervisionWeek, setSupervisionWeek] = useState<number | null>(null);
  const [supervisionNode, setSupervisionNode] = useState(0);
  const [supervisionChoices, setSupervisionChoices] = useState<number[]>([]);
  const [supervisionContext, setSupervisionContext] = useState(() => createPhaseOneSupervisionContext(useGameStore.getState().clinicalChoices));
  const [growthGoal, setGrowthGoal] = useState("");
  const [fileClient, setFileClient] = useState("نیلوفر");
  const [repairAcknowledged, setRepairAcknowledged] = useState(false);
  const [choiceOrders] = useState(() => Object.fromEntries(
    [...probationEncounters.flatMap(item => item.nodes), ...probationEncounters.flatMap(item => currentPhaseOneEncounter(item).nodes), ...probationEncounters.flatMap(item => phaseOneEncounterR226(item).nodes), ...phaseOneWeeklySupervisions.flatMap(item => item.nodes)]
      .map(node => [node.id, shuffledIndices(node.choices.length)])
  ));
  const initialNoteSubmitted = useGameStore(state => state.clinicalNoteSubmitted);
  const firstEncounterPending = !initialNoteSubmitted && encounterIndex === 1;
  const baseCurrent = probationEncounters[encounterIndex];
  const savedCurrent = baseCurrent && desk.drafts[baseCurrent.id];
  const priorCurrent = baseCurrent && attempts.find(a => a.encounterId === baseCurrent.id);
  const priorNodeIds = savedCurrent?.nodeIds ?? priorCurrent?.nodeIds ?? ((savedCurrent?.choices.length || priorCurrent) ? baseCurrent?.nodes.map(n => n.id) : undefined);
  const currentContext = savedCurrent?.phaseOneContext ?? priorCurrent?.phaseOneContext ?? (baseCurrent && (!priorNodeIds || priorNodeIds.some(id => /^R(?:226|233)-/.test(id))) ? phaseOneContextAtEntry(baseCurrent, attempts, useGameStore.getState().clinicalChoices) : undefined);
  const authoredCurrent = baseCurrent && phaseOneEncounterForAnswers(baseCurrent, priorNodeIds, currentContext, nodeChoices);
  const rapportChoices = nodeChoices.slice(0, 5).filter((choice, index) => authoredCurrent?.nodes[index]?.choices[choice]?.preferred).length;
  const current = authoredCurrent?.client === "رها" && rapportChoices < 4 ? {
    ...authoredCurrent, nodes: authoredCurrent.nodes.map(node => node.id !== "R06" ? node : {
      ...node,
      clientLine: rapportChoices >= 2 ? "یک‌سری راه برای مطمئن‌شدن پیدا کرده‌ام؛ عکس یا کمک‌گرفتن از یک نفر. ولی همیشه جواب نمی‌دهد." : "یک راه‌های شخصی دارم که مطمئن شوم. فعلاً راحت نیستم بیشتر توضیح بدهم.",
      choices: node.choices.map(choice => choice.preferred ? { ...choice, text: "لازم نیست چیزی را که راحت نیستید توضیح بدهید. می‌توانیم فعلاً درباره اثر این کارها بر روزتان صحبت کنیم؟", response: "بله، ترجیح می‌دهم فعلاً همین‌قدر درباره‌اش بگویم." } : choice)
    })
  } : authoredCurrent;
  const doneCount = Number(initialNoteSubmitted) + attempts.length;
  const renderSavedRecords = (client: string) => <ClientJourney key={client} client={client} />;
  useEffect(() => {
    if (!authoredCurrent || !["chart", "session", "record", "feedback"].includes(view)) return;
    changeDesk(d => ({ ...d, drafts: { ...d.drafts, [authoredCurrent.id]: { plan: preSessionPlan, record: recordDraft, choices: nodeChoices, nodeIds: authoredCurrent.nodes.map(n => n.id), node: nodeIndex, quickNote, phaseOneContext: currentContext } } }));
  }, [authoredCurrent?.id, view, preSessionPlan, recordDraft, nodeChoices, nodeIndex, quickNote, changeDesk]);
  const goToRecord = () => {
    if (!current || nodeChoices.length !== current.nodes.length || nodeChoices.some(c => c < 0)) return;
    setView("record");
  };

  const requiredSupervisionWeek = encounterIndex === 1
    ? 1
    : encounterIndex === 4
      ? 2
      : encounterIndex === 8
        ? 3
        : encounterIndex === 12
          ? 4
          : null;
  const pendingSupervision = !firstEncounterPending && requiredSupervisionWeek && weeklySupervisionsCompleted < requiredSupervisionWeek
    ? phaseOneWeeklySupervisions[requiredSupervisionWeek - 1]
    : null;

  const openCurrent = () => {
    const activeId = firstEncounterPending ? "P1-NIL-01" : current?.id;
    if (activeId && appointmentFor(desk, activeId).status !== "scheduled") { setSessionWarning("ابتدا از مدیریت وقت‌ها، وقت تازه این جلسه را تعیین کن."); return; }
    if (firstEncounterPending) { setStep("first-case"); return; }
    if (!current) return;
    const saved = desk.drafts[current.id];
    setPreSessionPlan(saved?.plan ?? emptyPreSessionPlan);
    setRecordDraft(saved?.record ?? emptyEncounterRecord);
    const aligned = alignSessionDraft(current, saved);
    setNodeIndex(aligned.node);
    setNodeChoices(aligned.choices);
    setActiveTab("conversation");
    setQuickNote(saved?.quickNote ?? "");
    setSessionWarning("");
    setRepairAcknowledged(false);
    setView("chart");
  };

  const finishCurrent = () => {
    if (!current || nodeChoices.length !== current.nodes.length || nodeChoices.some(c => c < 0)) return;
    const preferredChoices = current.nodes.reduce((count, node, index) => count + (node.choices[nodeChoices[index]]?.preferred ? 1 : 0), 0);
    if (quickNote.trim()) changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [current.id]: quickNote } }));
    completeEncounter({
      encounterId: current.id,
      nodeChoices,
      nodeIds: current.nodes.map(n => n.id),
      phaseOneContext: currentContext,
      preferredChoices,
      totalChoices: current.nodes.length,
      preferred: preferredChoices >= Math.ceil(current.nodes.length * 0.6),
      sessionGoal: preSessionPlan.priorities,
      preSessionPlan,
      record: recordDraft
    });
    setView("calendar");
    setPreSessionPlan(emptyPreSessionPlan);
    setRecordDraft(emptyEncounterRecord);
    setNodeIndex(0);
    setNodeChoices([]);
  };

  const beginSupervision = (week: number) => {
    setSupervisionContext(createPhaseOneSupervisionContext(useGameStore.getState().clinicalChoices));
    setSupervisionWeek(week);
    setSupervisionNode(0);
    setSupervisionChoices([]);
    setGrowthGoal("");
    setView("supervision");
  };

  const finishSupervision = () => {
    if (!supervisionWeek || !growthGoal) return;
    completeWeeklySupervision({ week: supervisionWeek, choices: supervisionChoices, growthGoal, ...supervisionContext });
    setSupervisionWeek(null);
    setView("calendar");
  };

  if (view === "calendar" && campaignTrack && readinessCompleted && !legacyDesk) {
    return <CareerDesk track={campaignTrack} onLegacy={() => setLegacyDesk(true)} />;
  }
  if (view === "calendar") {
    return (
      <main className="probation-month-screen">
        <div className="probation-month-header">
          <BrandLockup />
          <div><small>فصل اول · ماه آزمایشی</small><strong>{doneCount} از ۱۲ برخورد تکمیل شده</strong></div>
          <div className="therapist-identity"><span style={avatarPresetStyle(avatar)} /><div><strong>{resume.fullName || "همکار روان پلاس"}</strong><small>روان‌شناس تحت سوپرویژن · ماه آزمایشی</small></div></div>
        </div>
        <nav className="therapist-desk-nav" aria-label="میز کار درمانگر">
          <button className={deskTab === "calendar" ? "active" : ""} onClick={() => setDeskTab("calendar")}>تقویم و جلسه بعد</button>
          <button onClick={() => setView("files")}>پرونده‌ها و یادداشت‌ها</button>
          <button className={deskTab === "supervision" ? "active" : ""} onClick={() => setDeskTab("supervision")}>سوپرویژن و هدف‌های رشد</button>
          <button className={deskTab === "profile" ? "active" : ""} onClick={() => setDeskTab("profile")}>پروفایل و رزومه من</button>
        </nav>
        {readinessCompleted && <section className="campaign-desk-entry">
          <CampaignTrackPicker selected={deskTrack} onChange={setDeskTrack} />
          <button className="primary-button" onClick={() => {
            try { openCampaign(deskTrack); }
            catch (error) { setCampaignError((error as Error).message); }
          }}>ورود به پرونده‌های {campaignTitles[deskTrack]}</button>
          {campaignError && <p role="alert">{campaignError}</p>}
        </section>}
        <Suspense fallback={<p>در حال آماده‌سازی دفتر…</p>}><DeskLauncher /></Suspense>
        {sessionWarning && <p className="desk-notice" role="alert">{sessionWarning}</p>}
        {deskTab === "profile" && <section className="therapist-desk-detail"><h1>پرونده حرفه‌ای من</h1><p>{resume.introduction || "معرفی کوتاه هنوز ثبت نشده است."}</p><dl><dt>نام</dt><dd>{resume.fullName || "ثبت نشده"}</dd><dt>رشته</dt><dd>{resume.field === "psychology" ? "روان‌شناسی" : "مشاوره"}</dd><dt>گرایش</dt><dd>{resume.specialization || "ثبت نشده"}</dd><dt>سابقه کار</dt><dd>{resume.workExperience || ""}{resume.experiences?.map((e,i) => <p key={i}>{e.role} · {e.organization} · {e.from} تا {e.until}</p>)}{!resume.workExperience && !resume.experiences?.length && "ثبت نشده"}</dd><dt>دوره‌ها و کارگاه‌ها</dt><dd>{resume.workshops || "ثبت نشده"}</dd><dt>شماره تماس</dt><dd>{resume.phone || "ثبت نشده"}</dd><dt>ایمیل</dt><dd>{resume.email || "ثبت نشده"}</dd></dl><p>این همان رزومه ثبت‌شده آغاز بازی است. مهارت‌های کسب‌شده در مرور پایان ماه به نسخه دوم اضافه می‌شوند.</p><ResumeEditor /></section>}
        {deskTab === "supervision" && <section className="therapist-desk-detail"><h1>مرورهای من با دکتر شعبانی</h1>{initialSupervisionReviewed && <article><h2>هفته اول · آغاز کار</h2><p>بازخورد نخستین جلسه نیلوفر مرور شده است؛ تمرکز: تفکیک گفته، برداشت و اطلاعات نامعلوم.</p></article>}{weeklyReviews.map(review => <article key={review.week}><h2>هفته {review.week}</h2><p>هدف رشد ثبت‌شده: {review.growthGoal}</p></article>)}{!initialSupervisionReviewed && !weeklyReviews.length && <p>هنوز جلسه سوپرویژن ثبت نشده است.</p>}{pendingSupervision && <button className="primary-button" onClick={() => beginSupervision(pendingSupervision.week)}>جلسه این هفته با دکتر شعبانی</button>}</section>}
        {deskTab === "calendar" && <>
        <section className="probation-calendar-shell">
          <div className="probation-calendar-intro">
            <div className="document-kicker">میز کار من · تقویم حرفه‌ای ماه اول</div>
            <button className="secondary-button" onClick={() => setView("files")}>پرونده مراجعان و یادداشت جلسات</button>
            <h1>{firstEncounterPending ? "اولین مسئولیت تو: دیدار با نیلوفر" : pendingSupervision ? pendingSupervision.title : current ? `برخورد بعدی: ${current.client}، جلسه ${current.session}` : "تمام برخوردهای ماه ثبت شدند"}</h1>
            <p>{firstEncounterPending ? "به میز کارت خوش آمدی. از اینجا برنامه هفته، پرونده‌ها و بازخوردهای دکتر شعبانی را دنبال می‌کنی. یکشنبه، روز دوم ساعت ۱۰:۰۰، اولین دیدارت با نیلوفر است؛ ابتدا خلاصه پذیرش را بخوان و آماده شو." : pendingSupervision ? `${pendingSupervision.focus} — این گفت‌وگو با دکتر شعبانی رویدادی مستقل از بازخورد کوتاه هر پرونده است.` : current ? `هفته ${current.week}، ${storyDay(appointmentFor(desk, current.id).day)} ساعت ${appointmentFor(desk, current.id).time} — ${current.focus}` : "پرونده‌ها، یادداشت‌ها و چهار مرور هفتگی برای جمع‌بندی پایان ماه آماده‌اند."}</p>
            {pendingSupervision ? (
              <button className="primary-button" onClick={() => beginSupervision(pendingSupervision.week)}>رفتن به اتاق دکتر شعبانی</button>
            ) : current ? (
              <button className="primary-button" onClick={openCurrent}>{current && desk.drafts[current.id]?.choices.some(c => c >= 0) ? "مرور پرونده و ادامه جلسه ناتمام" : "آماده‌سازی برخورد بعدی"}</button>
            ) : (
              <button className="primary-button" onClick={() => setStep("month-review")}>رفتن به جلسه پایان ماه</button>
            )}
          </div>
          <aside className={`supervision-schedule-card ${pendingSupervision ? "due" : ""}`}>
            <strong>برنامه سوپرویژن ماه اول</strong>
            <p>هر هفته، پس از تکمیل پرونده‌های همان هفته، یک جلسه مستقل با دکتر شعبانی داری. بازی پیش از ورود به هفته بعد، این جلسه را در همین صفحه فعال می‌کند.</p>
            <div>{phaseOneWeeklySupervisions.map(item => <span key={item.week}><small>هفته {item.week} · {storyDay(item.day)}</small><b>{item.week <= weeklySupervisionsCompleted ? "انجام شد" : pendingSupervision?.week === item.week ? "الان نوبت این جلسه است" : "در برنامه"}</b></span>)}</div>
            {pendingSupervision && <button className="primary-button" onClick={() => beginSupervision(pendingSupervision.week)}>شروع سوپرویژن هفته {pendingSupervision.week}</button>}
          </aside>
          <div className="probation-calendar-grid">
            {probationEncounters.map((encounter, index) => (
              <article key={encounter.id} className={(index === 0 ? initialNoteSubmitted : attempts.some(item => item.encounterId === encounter.id)) ? "done" : index === (firstEncounterPending ? 0 : encounterIndex) ? "active" : "locked"}>
                <div><small>هفته {encounter.week} · {storyDay(appointmentFor(desk, encounter.id).day)}</small><strong>{encounter.client} · جلسه {encounter.session}</strong><small>ساعت {appointmentFor(desk, encounter.id).time}</small></div>
                <span>{(index === 0 ? initialNoteSubmitted : attempts.some(item => item.encounterId === encounter.id)) ? "ثبت شد" : index === (firstEncounterPending ? 0 : encounterIndex) ? appointmentFor(desk, encounter.id).time : "در انتظار"}</span>
              </article>
            ))}
          </div>
          <aside className="probation-loop-card">
            <strong>حلقه کامل هر پرونده</strong>
            <span>۱. پرونده طولی و بازخورد قبلی</span>
            <span>۲. سه خروجی برنامه پیش‌جلسه</span>
            <span>۳. جلسه ۴۵ دقیقه‌ای با گفت‌وگوی کامل و پیگیری پاسخ‌ها</span>
            <span>۴. یادداشت رسمی پنج‌بخشی</span>
            <span>۵. بازخورد پرونده + سوپرویژن هفتگی مستقل</span>
            <small>سوپرویژن‌های انجام‌شده: {weeklySupervisionsCompleted} از ۴</small>
          </aside>
        </section>
        </>}
      </main>
    );
  }

  if (view === "files") return <main className="chart-review-screen"><header className="chart-review-header"><BrandLockup /><h1>پرونده مراجعان</h1><button className="secondary-button" onClick={() => setView("calendar")}>بازگشت به میز کار</button></header><section className="chart-workspace"><article className="longitudinal-chart"><h2>{fileClient}</h2>{renderSavedRecords(fileClient)}</article><aside className="pre-session-plan-card">{[...new Set(probationEncounters.map(item => item.client))].map(client => <button className="secondary-button" key={client} onClick={() => setFileClient(client)}>{client}</button>)}</aside></section></main>;

  if (view === "supervision" && supervisionWeek) {
    const supervision = phaseOneSupervisionForAnswers(phaseOneWeeklySupervisions[supervisionWeek - 1], supervisionContext);
    const currentNode = supervision.nodes[supervisionNode];
    const selected = currentNode && supervisionChoices[supervisionNode] !== undefined
      ? currentNode.choices[supervisionChoices[supervisionNode]]
      : null;
    const dialogueDone = supervisionNode >= supervision.nodes.length;
    const supervisionClients = [...new Set(probationEncounters.filter(e => e.week === supervisionWeek && (e.id === "P1-NIL-01" ? initialNoteSubmitted : attempts.some(a => a.encounterId === e.id))).map(e => e.client))];
    return (
      <main className="image-game-screen weekly-supervision-screen">
        <img className="image-game-background" src={avatar.gender === "man" ? "./visuals/interview-dr-shabani-player-man-v1.png" : "./visuals/interview-dr-shabani-player-woman-v1.png"} alt="جلسه سوپرویژن با دکتر محسن شعبانی" />
        <div className="weekly-supervision-shade" />
        <div className="image-game-brand"><BrandLockup /></div>
        <section className="weekly-supervision-panel">
          <div className="document-kicker">هفته {supervision.week} · {storyDay(supervision.day)} · سوپرویژن حضوری</div>
          <h1>{supervision.title}</h1><WeeklyCaseReview week={supervision.week} />{supervisionNode === 0 && <p className="supervision-context">{supervision.opening}</p>}
          {!dialogueDone ? (
            <>
              <p className="supervision-opening">{currentNode.clientLine}</p>
              <div className="supervision-progress"><span style={{ width: `${((supervisionNode + 1) / supervision.nodes.length) * 100}%` }} /></div>
              <div className="probation-choice-list">
                {choiceOrders[currentNode.id].map(index => { const choice = currentNode.choices[index]; return (
                  <button key={choice.text} disabled={selected !== null} className={supervisionChoices[supervisionNode] === index ? "selected" : ""} onClick={() => setSupervisionChoices((items) => { const next = [...items]; next[supervisionNode] = index; return next; })}>{choice.text}</button>
                ); })}
              </div>
              {selected && <div className={`encounter-feedback ${selected.preferred ? "preferred" : "repair"}`}><strong>{selected.preferred ? "دکتر شعبانی · چرا این پاسخ کمک می‌کند؟" : "دکتر شعبانی · چه چیزی را اصلاح کنیم؟"}</strong><span>{selected.response}</span><small>{selected.feedback}</small>{!selected.preferred && <p>پاسخ مناسب‌تر: {currentNode.choices.find(c => c.preferred)?.text}</p>}<button className="primary-button" onClick={() => setSupervisionNode((value) => value + 1)}>ادامه گفت‌وگو</button></div>}
            </>
          ) : (
            <>
              <p>دکتر شعبانی: «برای هفته بعد یک هدف کوچک و قابل مشاهده انتخاب کن؛ نه یک شعار کلی.»</p>
              <div className="supervision-goal-grid">{supervision.goalSuggestions.map((goal) => <button key={goal} className={growthGoal === goal ? "selected" : ""} onClick={() => setGrowthGoal(goal)}>{goal}</button>)}</div>
              <section className="supervision-case-notes"><h2>یادداشت من برای هر پرونده</h2><p>راهنمایی مربوط به هر مراجع و قدم بعد را کوتاه بنویس؛ این یادداشت در تب سوپرویژن همان پرونده می‌ماند.</p>{supervisionClients.map(client => { const key = `p1-supervision-w${supervisionWeek}-${client}`; return <label key={client}>{client}<textarea aria-label={`یادداشت سوپرویژن ${client}`} value={desk.quickNotes[key] ?? ""} onChange={event => changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [key]: event.target.value } }))} placeholder="چه چیزی را درباره این پرونده فهمیدم و در دیدار بعد چه کاری انجام می‌دهم؟" /></label>; })}</section>
              <button className="primary-button full" disabled={!growthGoal || supervisionClients.some(client => (desk.quickNotes[`p1-supervision-w${supervisionWeek}-${client}`] ?? "").trim().length < 10)} onClick={finishSupervision}>ثبت هدف رشد و یادداشت پرونده‌ها</button>
            </>
          )}
        </section>
      </main>
    );
  }

  if (!current) return null;
  const visualStyle = {
    backgroundImage: `url(${current.client === "نیلوفر" ? `./visuals/clinical-session-clean-player-${avatar.gender === "man" ? "man" : "woman"}-v1.png` : current.visual.image})`,
    backgroundSize: current.visual.size ?? "cover",
    backgroundPosition: current.visual.position ?? "center"
  };

  if (view === "chart") {
    const planReady = Object.values(preSessionPlan).every((value) => value.trim().length >= 8);
    return (
      <main className="chart-review-screen">
        <header className="chart-review-header"><BrandLockup /><div><small>رایانه بالینی · پرونده مراجع</small><strong>{current.client} · جلسه {current.session}</strong></div><span>{current.chartStatus}</span></header>
        <section className="chart-workspace">
          <article className="longitudinal-chart">
            <div className="chart-client-header"><div><small>شناسه {current.id.split("-").slice(0, 3).join("-")}</small><h1>{current.client}</h1><span>{current.age} · {current.occupation}</span></div><div><small>سوپروایزر</small><strong>دکتر محسن شعبانی</strong><span>درمانگر مسئول: بازیکن</span></div></div>
            <div className="document-kicker">{current.requiresChartReview ? "پرونده طولی و نسخه‌های قبلی" : "خلاصه محدود ارجاع"}</div>
            {!current.requiresChartReview && <p className="referral-brief">{current.referralBrief}</p>}
            {renderSavedRecords(current.client)}
            <details className="chart-entry"><summary>یادآوری داستان و هدف پیگیری</summary><p>{current.referralBrief}</p><p>{current.goalSuggestion}</p></details>
            <div className="chart-open-questions"><strong>مجهول‌های باز</strong>{current.openQuestions.map((item) => <span key={item}>{item}</span>)}</div>
          </article>
          <aside className="pre-session-plan-card">
            <div className="document-kicker">یادداشت برنامه جلسه · اجباری</div><h2>قبل از ورود به اتاق</h2><p>بازکردن پرونده کافی نیست؛ سه خروجی کوتاه بنویس.</p>
            <label><span>از جلسه قبل چه چیزی را باید به خاطر داشته باشم؟</span><textarea rows={3} value={preSessionPlan.remember} onChange={(event) => setPreSessionPlan((plan) => ({ ...plan, remember: event.target.value }))} /></label>
            <label><span>امروز حداکثر دو اولویت من چیست؟</span><textarea rows={3} value={preSessionPlan.priorities} onChange={(event) => setPreSessionPlan((plan) => ({ ...plan, priorities: event.target.value }))} /></label>
            <label><span>چه تغییر ایمنی، پزشکی یا رابطه‌ای باید بررسی شود؟</span><textarea rows={3} value={preSessionPlan.watchFor} onChange={(event) => setPreSessionPlan((plan) => ({ ...plan, watchFor: event.target.value }))} /></label>
            <button className="secondary-button" onClick={() => setPreSessionPlan({ remember: (() => { const last = clientAttempts(current.client, attempts, probationEncounters).at(-1); return last ? latestRecord(desk, last.encounterId, last.record).nextPlan : current.client === "نیلوفر" && initialNoteSubmitted ? latestRecord(desk, "P1-NIL-01", initialNote).nextPlan : current.referralBrief; })(), priorities: current.goalSuggestion, watchFor: current.openQuestions.join("؛ ") })}>کمک برای تدوین برنامه از پرونده</button>
            <button className="secondary-button" onClick={() => setView("calendar")}>بازگشت به میز کار</button>
            <button className="primary-button full" disabled={!planReady} onClick={() => { try { if (!nodeChoices.some(c => c >= 0)) archiveCurrentStory(`پیش از جلسه ${current.session} ${current.client}`); setSessionWarning(""); setView("session"); } catch (e) { setSessionWarning((e as Error).message); } }}>رفتن به اتاق درمان</button>{sessionWarning && <p role="alert">{sessionWarning}</p>}
          </aside>
        </section>
      </main>
    );
  }

  if (view === "session") {
    const node = current.nodes[nodeIndex];
    const selectedIndex = nodeChoices[nodeIndex];
    const selected = node && selectedIndex !== undefined && selectedIndex >= 0 ? node.choices[selectedIndex] : null;
    const sessionComplete = nodeIndex >= current.nodes.length;
    const elapsed = Math.min(45, Math.round((nodeIndex / current.nodes.length) * 45));
    const choose = (index: number) => setNodeChoices((items) => { if (items[nodeIndex] !== undefined && items[nodeIndex] >= 0) return items; const next = [...items]; next[nodeIndex] = index; return next; });
    const nextNode = () => { setNodeIndex(value => { const next = current.nodes.findIndex((_, i) => i > value && (nodeChoices[i] === undefined || nodeChoices[i] < 0)); return next < 0 ? current.nodes.length : next; }); setActiveTab("conversation"); setSessionWarning(""); };
    return (
      <main className={`image-game-screen full-clinical-session-screen ${current.client === "آرش" ? "arash-session" : ""}`}>
        {current.client === "آرش" ? <div className="arash-scene-window" role="img" aria-label={`آرش در اتاق درمان · جلسه ${current.session}`}><img src={current.visual.image} alt="" className={current.session === 1 ? "arash-first" : "arash-followup"} /></div> : <div className="probation-client-visual" style={visualStyle} role="img" aria-label={`اتاق درمان و ${current.client}`} />}
        <div className="clinical-session-vignette" />
        {!sessionComplete && node && <aside className="current-patient-speech" aria-live="polite"><small>{current.client} · جلسه {current.session}</small><p>{selected?.response ?? node.clientLine}</p></aside>}
        <aside className="clinical-left-rail"><BrandMark /><button title="پرونده" onClick={() => setActiveTab("client-info")}>پرونده</button><button title="یادداشت" onClick={() => setActiveTab("quick-note")}>یادداشت</button><button title="ارزیابی" onClick={() => setActiveTab("assessment")}>ارزیابی</button></aside>
        <header className="clinical-top-status"><span>هفته {current.week} · {storyDay(appointmentFor(desk, current.id).day)} · ساعت {appointmentFor(desk, current.id).time}</span><strong>{current.client} · جلسه {current.session}</strong><small>۴۵ دقیقه داستانی</small></header>
        {current.supervisorInRoom && <div className="supervisor-in-room-chip"><img src="./visuals/dr-mohsen-shabani-canonical.png" alt="دکتر محسن شعبانی" /><span><small>حاضر در جلسه</small><strong>دکتر محسن شعبانی</strong></span></div>}
        <section className="clinical-right-panel">
          <nav><button className={activeTab === "conversation" ? "active" : ""} onClick={() => setActiveTab("conversation")}>گفت‌وگو</button><button className={activeTab === "quick-note" ? "active" : ""} onClick={() => setActiveTab("quick-note")}>یادداشت</button><button className={activeTab === "assessment" ? "active" : ""} onClick={() => setActiveTab("assessment")}>ارزیابی</button><button className={activeTab === "tools" ? "active" : ""} onClick={() => setActiveTab("tools")}>ابزارها</button></nav>
          {activeTab === "conversation" && <div className="clinical-conversation-pane">
            <details className="conversation-archive"><summary>{nodeIndex > 0 ? "← بازگشت و مرور سؤال‌های قبلی" : "گفت‌وگو از اینجا آغاز می‌شود"} ({nodeIndex})</summary><div className="dialogue-history">{current.nodes.slice(0, nodeIndex).map((past, index) => { const picked = past.choices[nodeChoices[index]]; return <div key={past.id}><p className="client-message"><small>{current.client}</small>{past.clientLine}</p>{picked && <><p className="therapist-message"><small>شما</small>{picked.text}</p><p className="client-message"><small>{current.client}</small>{picked.response}</p></>}</div>; })}</div>{nodeIndex > 0 && <small>مرور سؤال‌های قبل فقط برای یادآوری است؛ پاسخ ثبت‌شده تغییر نمی‌کند.</small>}</details>
            {!sessionComplete && node && <div className="current-dialogue-node" key={node.id}><div className="node-progress"><span>{nodeIndex + 1} از {current.nodes.length}</span><small>{node.title}</small></div><p className="client-message current"><small>{current.client}</small>{node.clientLine}</p><div className="session-response-options">{choiceOrders[node.id].map(index => { const choice = node.choices[index]; return <button key={choice.text} disabled={selectedIndex !== undefined && selectedIndex >= 0} className={selectedIndex === index ? "selected" : ""} onClick={() => choose(index)}>{choice.text}</button>; })}</div>{selected && <div className="inline-client-response"><small>پاسخ {current.client}</small><p>{selected.response}</p>{current.safety && !selected.preferred && <div className="safety-coaching"><strong>دکتر شعبانی · حمایت در جلسه</strong><p>من در کنار شما هستم؛ پیش از پایان، وضعیت امروز و هماهنگی مراقبت را با هم بررسی می‌کنیم.</p></div>}<button className="primary-button" onClick={nextNode}>{nodeIndex + 1 === current.nodes.length ? "رفتن به جمع‌بندی جلسه" : "پاسخ را خواندم؛ ادامه گفت‌وگو"}</button></div>}</div>}
            {sessionComplete && <div className="session-complete-card"><strong>گفت‌وگوی اصلی کامل شد</strong><p>پیش‌نویس پرونده از پاسخ‌های همین جلسه آماده می‌شود؛ پیش از ثبت آن را مرور و تکمیل کن.</p><button className="primary-button full" onClick={goToRecord}>{current.nodes.some(n => n.id.startsWith('R226-')) && ['P1-MAH-02','P1-MAH-03'].includes(current.id) ? 'ثبت تحویل به دکتر شعبانی؛ ادامه مراقبت در مرکز' : 'رفتن به ثبت پرونده جلسه'}</button></div>}
          </div>}
          {activeTab === "quick-note" && <div className="clinical-tool-pane"><h2>یادداشت سریع شخصی</h2><p>کلیدواژه برای همین جلسه؛ خودکار وارد پرونده نمی‌شود.</p><textarea rows={10} value={quickNote} onChange={(event) => setQuickNote(event.target.value)} placeholder="موضوعی که می‌خواهی در ادامه جلسه برگردی…" /></div>}
          {activeTab === "assessment" && <div className="clinical-tool-pane"><h2>{current.assessment.name}</h2><span className="tool-status">{current.assessment.status}</span><p>{current.assessment.explanation}</p></div>}
          {activeTab === "tools" && <div className="clinical-tool-pane"><h2>ابزارهای همین برخورد</h2>{current.tools.map((tool) => <button key={tool}>{tool}</button>)}</div>}
          {activeTab === "client-info" && <div className="clinical-tool-pane"><h2>اطلاعات مجاز مراجع</h2><p>{current.client} · {current.age} · {current.occupation}</p><p>{current.referralBrief}</p><strong>اولویت‌های پیش‌جلسه</strong><span>{preSessionPlan.priorities}</span>{renderSavedRecords(current.client)}</div>}
        </section>
        {paused && <div className="session-pause-layer" role="dialog" aria-modal="true" aria-label="توقف جلسه"><strong>جلسه را نگه داریم؟</strong><span>پاسخ‌ها و یادداشت‌ها حفظ می‌شوند. خروج، جلسه را تمام نمی‌کند و امتیاز یا درآمد تازه‌ای ثبت نمی‌شود.</span><span>نسخه پیش از شروع جلسه در «داستان‌های قبلی» صفحه آغاز نگه داشته شده است.</span><button onClick={() => setPaused(false)}>ادامه همین جلسه</button><button onClick={() => { changeDesk(d => ({ ...d, drafts: { ...d.drafts, [current.id]: { plan: preSessionPlan, record: recordDraft, choices: nodeChoices, nodeIds: current.nodes.map(n => n.id), node: nodeIndex, quickNote, phaseOneContext: currentContext } } })); if (storageProblem) { setSessionWarning(storageProblem); return; } setPaused(false); setView("calendar"); }}>ذخیره و بازگشت به میز کار</button>{sessionWarning && <><p role="alert">{sessionWarning}</p><SavePanel compact /></>}</div>}
        <footer className="clinical-bottom-toolbar"><span><small>زمان جلسه</small><strong>{String(elapsed).padStart(2, "0")}:۰۰ / ۴۵:۰۰</strong></span><button className="end" disabled={!sessionComplete} onClick={goToRecord}>{sessionComplete ? "پایان جلسه و ثبت پرونده" : "پایان پس از جمع‌بندی"}</button><button onClick={() => setPaused(true)}>توقف و ادامه بعداً</button><button onClick={() => setActiveTab("quick-note")}>یادداشت سریع</button><button onClick={() => setActiveTab("assessment")}>ارزیابی</button><button onClick={() => setActiveTab("client-info")}>اطلاعات مراجع</button></footer>
        {sessionWarning && <div className="session-warning">{sessionWarning}</div>}
      </main>
    );
  }

  if (view === "record") {
    const recordReady = Object.values(recordDraft).every((value) => value.trim().length >= 8);
    const fields: { key: keyof ClinicalNoteDraft; label: string; helper: string }[] = [
      { key: "clientReport", label: "مراجع گفت", helper: "گزارش مراجع؛ نه تشخیص درمانگر" },
      { key: "therapistObservation", label: "در جلسه دیدم", helper: "مشاهده مستقیم؛ نه حدس" },
      { key: "provisionalUnderstanding", label: "برداشت موقت من", helper: "برداشت قابل اصلاح از مسئله" },
      { key: "unknowns", label: "نپرسیدم / فعلاً معلوم نیست", helper: "مجهول را پاسخ منفی ننویس" },
      { key: "nextPlan", label: "برنامه و تداوم", helper: "قدم بعد، مسئول و زمان" }
    ];
    return <main className="case-note-screen full-record-screen"><header className="case-note-header"><BrandLockup /><div><small>پرونده طولی {current.client}</small><strong>یادداشت مستقل جلسه {current.session}</strong></div><span>پیش‌نویس نسخه ۱</span></header><section className="full-record-workspace"><div className="record-context"><h1>ثبت پس از جلسه</h1><p>پرونده این جلسه به مسیر جلسات قبلی اضافه می‌شود و آن را بازنویسی نمی‌کند.</p><div><small>هدف پیش‌جلسه</small><span>{preSessionPlan.priorities}</span></div><div><small>یادداشت سریع</small><span>{quickNote || "یادداشت سریعی ثبت نشد."}</span></div><p>ابتدا برداشت خودت را بنویس. پیشنهاد هر بخش جداگانه باز می‌شود و نوشته‌ات بدون انتخاب تو جایگزین نمی‌شود.</p></div><div className="record-form-grid">{fields.map((field) => <label key={field.key}><span>{field.label}</span><small>{field.helper}</small><textarea rows={4} value={recordDraft[field.key]} onChange={(event) => setRecordDraft((draft) => ({ ...draft, [field.key]: event.target.value }))} /><ClinicalNoteSuggestion label={field.label} current={recordDraft[field.key]} suggestion={draftFromConversation(current, nodeChoices)[field.key]} enabled={quickNote.trim().length >= 12 || Object.values(recordDraft).some(v => v.trim().length >= 12)} disabledReason="ابتدا یک برداشت کوتاه با زبان خودت در یادداشت شخصی یا یکی از بخش‌ها بنویس." onApply={text => setRecordDraft(draft => ({ ...draft, [field.key]: text }))} /></label>)}</div></section><div className="note-submit-row"><button className="secondary-button" onClick={() => setView("session")}>بازگشت به جلسه</button><button className="primary-button" disabled={!recordReady} onClick={() => setView("feedback")}>ثبت نسخه و ارسال برای مرور دکتر شعبانی</button></div></main>;
  }

  if (view === "feedback") {
    const preferredCount = current.nodes.reduce((count, node, index) => count + (node.choices[nodeChoices[index]]?.preferred ? 1 : 0), 0);
    const needsRepair = preferredCount < current.nodes.length;
    return <main className="image-game-screen encounter-supervisor-feedback"><img className="image-game-background" src={avatar.gender === "man" ? "./visuals/interview-dr-shabani-player-man-v1.png" : "./visuals/interview-dr-shabani-player-woman-v1.png"} alt="مرور پرونده با دکتر شعبانی" /><div className="weekly-supervision-shade" /><section className="weekly-supervision-panel"><div className="document-kicker">مرور پرونده · جدا از متن بالینی مراجع</div><h1>{current.supervisorInRoom ? "جمع‌بندی مشترک مراقبت و پیگیری" : current.id === "P1-MAH-02" ? "مرور همان‌روز با دکتر شعبانی" : "بازخورد کوتاه پرونده"}</h1><p>دکتر شعبانی: «در جلسه {current.session} {current.client}، هدف ما {current.focus} بود. اکنون انتخاب‌هایت را با پاسخ واقعی مراجع مرور می‌کنیم.»</p><div className="supervisor-evidence">{sessionEvidence(current, nodeChoices).map(({ node, choice }) => <article key={node.id} className={choice.preferred ? "preferred" : "repair"}><strong>{node.title} · {choice.preferred ? "نقطه قوت" : "نیازمند اصلاح"}</strong><p>پاسخ تو: {choice.text}</p><p>واکنش {current.client}: {choice.response}</p>{!choice.preferred && <p>در این موقعیت پاسخ مناسب‌تر: {node.choices.find(item => item.preferred)?.text}</p>}<small>{choice.feedback}</small></article>)}</div>{needsRepair && <label className="consent-row"><input type="checkbox" checked={repairAcknowledged} onChange={event => setRepairAcknowledged(event.target.checked)} />موارد اصلاح را مرور کردم؛ در جلسه بعد به آن‌ها برمی‌گردم.</label>}<div className={`encounter-feedback ${needsRepair ? "repair" : "preferred"}`}><strong>{needsRepair ? "پیش از ادامه، موارد نیازمند اصلاح را مرور کن" : "مسیر این برخورد قابل اتکاست"}</strong><span>{preferredCount} تصمیم از {current.nodes.length} تصمیم به رفتارهای شواهدمحور نزدیک بود. این شمار در پرونده مراجع نوشته نمی‌شود.</span></div><button className="primary-button full" disabled={needsRepair && !repairAcknowledged} onClick={finishCurrent}>ثبت برخورد و بازگشت به تقویم</button></section></main>;
  }

  return null;
}

const resumeSkillOptions = [
  "مصاحبه بالینی اولیه و جمع‌آوری ساختاریافته اطلاعات",
  "مستندسازی حرفه‌ای و تداوم پرونده",
  "صورت‌بندی موقت و افتراق بدون قطعیت عجولانه",
  "تشخیص حدود صلاحیت و استفاده مسئولانه از سوپرویژن"
];

function MonthReviewScreen() {
  const repaired = useGameStore(s => s.desk.remediation);
  const completedWeekly = useGameStore(s => s.weeklySupervisionsCompleted);
  const initialSubmitted = useGameStore(s => s.clinicalNoteSubmitted);
  const avatarGender = useGameStore(state => state.avatarDraft.gender);
  const setStep = useGameStore(state => state.setStep);
  const initialChoices = useGameStore(state => state.clinicalChoices);
  const clinicalNodes = initialClinicalNodesFor(initialChoices);
  const resume = useGameStore((state) => state.resumeDraft);
  const attempts = useGameStore((state) => state.probationAttempts);
  const completeMonthReview = useGameStore((state) => state.completeMonthReview);
  const [selfAssessment, setSelfAssessment] = useState<number | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const allEvidence = attempts.flatMap(attempt => {
    const encounter = probationEncounters.find(item => item.id === attempt.encounterId)!;
    return recordedSessionEvidence(encounter, attempt).map(item => ({ ...item, client: encounter.client, session: encounter.session }));
  });
  const gaps = allEvidence.filter(item => !item.choice.preferred);
  const critical = gaps.filter(item => item.choice.gate === "safety" || /ایمنی|محرمانگی|وضعیت جاری|حدود/.test(item.node.title));
  const ratio = (allEvidence.filter(item => item.choice.preferred).length + initialChoices.filter(item => item.preferred).length) / Math.max(1, allEvidence.length + initialChoices.length);
  const report = buildPerformanceReport([
    ...initialChoices.map(attempt => { const node = clinicalNodes.find(item => item.id === attempt.nodeId)!; return { client: "نیلوفر", session: 1, title: node.prompt, preferred: attempt.preferred, selected: node.choices[attempt.choice], recommended: node.choices[node.preferred] }; }),
    ...allEvidence.map(item => ({ client: item.client, session: item.session, title: item.node.title, preferred: item.choice.preferred, selected: item.choice.text, recommended: item.node.choices.find(choice => choice.preferred)?.text ?? "مرور با سوپروایزر" }))
  ]);
  const repairItems: RepairItem[] = [
    ...initialChoices.filter(a => !a.preferred).map(a => { const n = clinicalNodes.find(n => n.id === a.nodeId)!; return { id: `P1-NIL-01:${a.nodeId}`, client: "نیلوفر", session: 1, title: n.prompt, selected: n.choices[a.choice], alternatives: n.choices, preferred: n.preferred, critical: ["N02", "N08"].includes(a.nodeId) }; }),
    ...gaps.map(item => ({ id: `${item.client}:${item.session}:${item.node.id}`, client: item.client, session: item.session, title: item.node.title, selected: item.choice.text, alternatives: item.node.choices.map(c => c.text), preferred: item.node.choices.findIndex(c => c.preferred), critical: item.choice.gate === "safety" || /ایمنی|محرمانگی|وضعیت جاری|حدود/.test(item.node.title) }))
  ];
  const pendingCritical = repairItems.filter(item => item.critical && !repaired[item.id]);
  const allSessionsReady = initialSubmitted && attempts.length === 11 && completedWeekly === 4;
  const skillEligible = [
    (report.find(d => d.id === "interview")?.strengths.length ?? 0) >= 2,
    allSessionsReady,
    (report.find(d => d.id === "reasoning")?.strengths.length ?? 0) >= 2,
    (report.find(d => d.id === "safety")?.strengths.length ?? 0) >= 2 && pendingCritical.length === 0
  ];
  const [growthPriority, setGrowthPriority] = useState<string>("");
  const firstName = resume.fullName.trim().split(/\s+/)[0] || "همکار عزیز";
  const initialCritical = initialChoices.some(item => ["N02", "N08"].includes(item.nodeId) && !item.preferred);
  const outcome = critical.length || initialCritical ? "ادامه مسیر آموزشی با مرور اجباری ایمنی و اخلاق" : ratio < .45 ? "تمدید دوره آزمایشی همراه تمرین جبرانی" : ratio < .8 ? "ادامه همکاری مشروط همراه برنامه رشد" : "ادامه همکاری با حمایت معمول";
  const clinicalTopics: Record<string, { hypothesis: string; direction: string }> = {
    "نیلوفر": { hypothesis: "چرخه نگرانی، ترس از اشتباه و بازبینی؛ سیر و معیارها برای برچسب قطعی کافی نیست.", direction: "مرور تغییر خواب و کارکرد، صورت‌بندی مشترک و گام کوچک انتخاب‌شده؛ ادامه در مسیر فردی بزرگسال." },
    "آرش": { hypothesis: "سوگ، واکنش سازگاری و نشانه‌های افسردگی باید با سیر و افت کارکرد از هم تفکیک شوند.", direction: "ادامه ارزیابی خلق و کارکرد، حمایت و برنامه مشترک؛ پرونده در مرحله دوم ادامه دارد." },
    "رها": { hypothesis: "الگوی شک، احساس مسئولیت و اطمینان‌جویی نیازمند بررسی وسواس و افتراق‌های همراه است.", direction: "تکمیل ارزیابی و بررسی صلاحیت برای ادامه یا انتقال؛ درمان تخصصی بدون ارزیابی و رضایت آغاز نمی‌شود." },
    "کیان": { hypothesis: "تجربه شبه‌پانیک باید همراه احتمال علل جسمی، دارویی و عوامل همراه بررسی شود.", direction: "پیگیری هماهنگی پزشکی و روان‌شناختی، بدون نسبت‌دادن قطعی علائم جسمی به اضطراب." },
    "مهتاب": { hypothesis: "افت خلق و کارکرد در زمینه فشار رابطه و کار؛ تغییر وضعیت ایمنی بر مسیر مراقبت مقدم است.", direction: "ادامه مسئولیت مشخص دکتر شعبانی و مسیر مراقبت؛ پایان ماه به معنی حل بحران یا پایان درمان نیست." }
  };

  const toggleSkill = (skill: string) => setSkills((current) => current.includes(skill)
    ? current.filter((item) => item !== skill)
    : [...current, skill]);

  return (
    <main className="image-game-screen month-review-screen">
      <img className="image-game-background" src={`./visuals/interview-dr-shabani-player-${avatarGender === "man" ? "man" : "woman"}-v1.png`} alt="مرور مسیر ماه اول با دکتر شعبانی" />
      <div className="month-review-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="month-review-panel">
        <div className="document-kicker">روز ۲۷ · جلسه پایان ماه آزمایشی</div>
        <h1>{firstName}، از روز اول تا امروز چه چیزی تغییر کرده؟</h1>
        <p>دکتر شعبانی نتیجه را از یک انتخاب یا یک اشتباه نمی‌گیرد؛ الگوی کل ماه، اصلاح‌ها، کمک‌خواستن و تداوم پرونده‌ها را مرور می‌کند.</p>

        <div className="month-memory-strip">
          <span>ساخت رزومه و ورود به روان پلاس</span>
          <span>اولین جلسه با نیلوفر</span>
          <span>مرور پرونده‌های پیگیری</span>
          <span>کمک‌خواستن و تداوم مسئولانه</span>
          <span>مرور پرونده و تصمیم‌های این اجرا</span>
        </div>

        <MonthReviewConversation /><section className="personal-performance-report"><div className="document-kicker">کارنامه شخصی تو · بر اساس انتخاب‌های همین اجرا</div><h2>چطور شنیدی، تصمیم گرفتی و مسیر را ادامه دادی؟</h2><p>این بازخورد درباره عملکردت در بازی است. هر ارزیابی با نمونه‌ای از تصمیم‌های خودت همراه می‌شود.</p><div className="performance-domain-grid">{report.map(domain => <article key={domain.id}><small>{domain.name}</small><h3>{domain.status}</h3><div className="performance-track" aria-label={domain.status}><span style={{ width: `${(domain.coverage ?? 0) * 100}%` }} /></div><details><summary>نمونه تصمیم‌ها و پیشنهاد دکتر شعبانی</summary>{domain.strengths.slice(-2).map((item,index) => <p key={`s${index}`}><strong>نقطه قوت · {item.client}، جلسه {item.session}: </strong>{item.selected}</p>)}{domain.gaps.slice(-2).map((item,index) => <p key={`g${index}`}><strong>برای اصلاح · {item.client}، جلسه {item.session}: </strong>«{item.selected}»<br />پیشنهاد جایگزین: {item.recommended}</p>)}{!domain.items.length && <p>برای این بخش هنوز تصمیمی ثبت نشده؛ امتیاز مثبت ساخته نمی‌شود.</p>}<p className="performance-goal">{domain.goal}</p></details></article>)}</div><article className="documentation-summary"><h3>تداوم و ثبت پرونده</h3><p>{attempts.length + Number(useGameStore.getState().clinicalNoteSubmitted)} یادداشت جلسه در این اجرا وجود دارد. گزارش‌ها از هم جدا مانده‌اند؛ کیفیت بالینی نوشته آزاد، صرفاً با پرشدن فرم تأیید نمی‌شود.</p></article><h3>برای ادامه مسیر، روی کدام مهارت تمرکز می‌کنی؟</h3><div className="growth-priority-picker">{report.map(domain => <button key={domain.id} className={growthPriority === domain.id ? "selected" : ""} onClick={() => setGrowthPriority(domain.id)}>{domain.name}</button>)}</div>{growthPriority && <p className="growth-next-step">دکتر شعبانی: «در مرحله بعد، هنگام ادامه پرونده نیلوفر و آرش، این را هدف تمرین قرار بده: {report.find(item => item.id === growthPriority)?.goal}»</p>}</section>

        <div className="month-review-grid">
          <section>
            <h2>خودارزیابی</h2>
            {["جلسه را ساختارمندتر پیش می‌برم.", "پرونده‌خوانی و ثبت را جدی‌تر می‌بینم.", "بهتر می‌دانم چه زمانی کمک بخواهم.", "هنوز مطمئن نیستم و می‌خواهم بازخورد بشنوم."].map((text, index) => (
              <button key={text} className={selfAssessment === index ? "selected" : ""} onClick={() => setSelfAssessment(index)}>{text}</button>
            ))}
          </section>
          <section>
            <h2>جمع‌بندی دکتر شعبانی</h2>
            <article><small>نتیجه</small><strong>{outcome}</strong><span>پیشرفت حفظ می‌شود و یادگیری در مرحله بعد ادامه دارد.</span></article>
            <article><small>قوت‌های ثبت‌شده</small><strong>{allEvidence.filter(item => item.choice.preferred).slice(-3).map(item => item.node.title).join("، ") || "برای معرفی قوت به شاهد بیشتری نیاز داریم"}</strong><span>بر اساس پاسخ‌های همین اجرا.</span></article>
            <article><small>اولویت رشد</small><strong>{gaps.slice(0, 3).map(item => `${item.client}: ${item.node.title}`).join("، ") || "حفظ ثبات در پرونده‌خوانی و مصاحبه"}</strong><span>این موارد در برنامه حمایت مرحله بعد باقی می‌مانند.</span></article>
          </section>
        </div>

        <div className="continuity-summary">
          <span><strong>نیلوفر</strong>ادامه درمان با تاریخچه کامل</span>
          <span><strong>آرش</strong>ادامه ارزیابی و برنامه مقدماتی</span>
          <span><strong>رها</strong>تصمیم ادامه یا انتقال تخصصی</span>
          <span><strong>کیان</strong>هماهنگی پزشکی/روان‌شناختی</span>
          <span><strong>مهتاب</strong>تداوم زیر مسئولیت مسیر ایمنی</span>
        </div>

        <section className="month-case-review"><h2>مرور بالینی پرونده‌ها با دکتر شعبانی</h2><p>این‌ها فرضیه‌های کاری و مسیرهای بررسی‌اند؛ تشخیص قطعی یا درمان یکسان برای همه نیستند.</p>{Object.entries(clinicalTopics).map(([client, topic]) => {
          const saved = clientAttempts(client, attempts, probationEncounters);
          const last = saved.at(-1);
          return <details key={client}><summary>{client} · برداشت موقت و قدم بعد</summary><p><strong>برداشت آموزشی: </strong>{topic.hypothesis}</p><p><strong>جهت ادامه: </strong>{topic.direction}</p><p><strong>آخرین برنامه‌ای که ثبت کرده‌ای: </strong>{last ? latestRecord(useGameStore.getState().desk, last.encounterId, last.record).nextPlan : "هنوز در این اجرا ثبت نشده است."}</p>{gaps.filter(item => item.client === client).map(item => <p key={item.node.id} className="month-gap">جلسه {item.session}، {item.node.title}: انتخاب «{item.choice.text}» نیازمند اصلاح بود. پاسخ مناسب‌تر: {item.node.choices.find(choice => choice.preferred)?.text}</p>)}</details>;
        })}<button className="secondary-button" onClick={() => setStep("probation-month")}>بازگشت به میز کار و پرونده‌ها</button></section>

        <RemediationPanel items={repairItems} />
        {pendingCritical.length > 0 && <p className="desk-notice">پیش از ثبت نهایی کارنامه، {pendingCritical.length} تصمیم ضروری را در بخش بالا با شعبانی اصلاح کن. سابقه تصمیم اولیه محفوظ می‌ماند.</p>}
        {!allSessionsReady && <p className="desk-notice">برای ثبت نهایی کارنامه، همه ۱۲ برخورد و چهار مرور هفتگی باید کامل شوند.</p>}
        <div className="resume-skill-picker">
          <h2>موارد شاهددار برای رزومه نسخه ۲</h2>
          <p>فقط مهارت‌هایی را انتخاب کن که در این ماه نمونه عملکرد داشته‌اند.</p>
          <div>{resumeSkillOptions.map((skill, index) => <button key={skill} disabled={!skillEligible[index]} title={skillEligible[index] ? "نمونه عملکرد در این اجرا ثبت شده است؛ این عنوان گواهی تخصص نیست." : "برای درج این مهارت هنوز نمونه عملکرد یا مرور ضروری کافی نیست."} className={skills.includes(skill) ? "selected" : ""} onClick={() => toggleSkill(skill)}>{skill}{!skillEligible[index] && <small> · نیازمند شواهد بیشتر</small>}</button>)}</div>
        </div>

        <button className="primary-button full" disabled={selfAssessment === null || !growthPriority || pendingCritical.length > 0 || !allSessionsReady} onClick={() => { useGameStore.setState({ nextChapterGrowthGoal: report.find(item => item.id === growthPriority)?.goal ?? "" }); completeMonthReview(skills.filter(skill => skillEligible[resumeSkillOptions.indexOf(skill)]), outcome); }}>ثبت کارنامه، هدف رشد و پایان فصل اول</button>
      </section>
    </main>
  );
}

function PhaseOneCompleteScreen() {
  const [restartError, setRestartError] = useState("");
  const avatarGender = useGameStore(state => state.avatarDraft.gender);
  const growthGoal = useGameStore(state => state.nextChapterGrowthGoal);
  const outcome = useGameStore(state => state.monthReviewOutcome);
  const setStep = useGameStore(state => state.setStep);
  const resume = useGameStore((state) => state.resumeDraft);
  const skills = useGameStore((state) => state.earnedResumeSkills);
  const resetPrototype = useGameStore((state) => state.resetPrototype);
  const firstName = resume.fullName.trim().split(/\s+/)[0] || "همکار عزیز";

  return (
    <main className="phase-one-complete-screen" style={{ backgroundImage: `linear-gradient(#051321c9, #051321de), url(./visuals/interview-dr-shabani-player-${avatarGender === "man" ? "man" : "woman"}-v1.png)` }}>
      <section className="phase-one-letter">
        <BrandLockup />
        <div className="document-kicker">پایان فصل اول · اولین قدم حرفه‌ای</div>
        <h1>{firstName}، فصل اول را پشت سر گذاشتی</h1>
        <p>دوره آزمایشی یک‌ماهه به پایان رسید. یادداشت‌ها، تصمیم‌ها و مهارت‌هایی که برایشان نمونه عملکرد داری حفظ شده‌اند و مسیر بعدی با کار فردی بزرگسال ادامه پیدا می‌کند.</p>
        <blockquote>«حرفه‌ای‌شدن یعنی همیشه پاسخ آماده نداشته باشی؛ یعنی بدانی چگونه دقیق‌تر ببینی، مسئولانه ثبت کنی و به‌موقع کمک بخواهی.»<small>دکتر محسن شعبانی · ارزیاب و سوپروایزر</small></blockquote>
        <div className="phase-one-outcomes">
          <article><small>نتیجه مرور دکتر شعبانی</small><strong>{outcome || "منتظر مرور پایان ماه"}</strong><span>شرایط ادامه و نیازهای آموزشی در مسیر بعد حفظ می‌شوند.</span></article>
          <article><small>مسیر فعال</small><strong>درمان فردی بزرگسال</strong><span>مسیر ادامه نیلوفر و آرش، با حفظ پرونده و رعایت نتیجه دوره آزمایشی</span></article>
          <article><small>رزومه نسخه ۲</small><strong>{skills.length} مهارت شاهددار</strong><span>{skills.join(" · ") || "مهارت‌های ماه اول"}</span></article>
        </div>
        <div className="next-chapter-teaser">
          <span>فصل دوم</span>
          <div><strong>عضوی از تیم درمان</strong><small>مراجعان ادامه‌دار، مراجعان تازه، آموزش، سنجش و ارتباط تیمی</small></div>
        </div>
        {growthGoal && <p className="growth-next-step"><strong>هدف شخصی تو برای فصل بعد: </strong>{growthGoal}</p>}
        <ChapterClosing /><SavePanel compact /><Suspense fallback={<p>در حال آماده‌سازی دفتر…</p>}><DeskLauncher /></Suspense>
        <div className="document-actions">
          <button className="secondary-button" onClick={() => setStep("probation-month")}>میز کار و پرونده‌های من</button>
          <button className="primary-button" onClick={() => setStep("phase-two-opening")}>ورود به فصل دوم</button>
          <button className="primary-button" onClick={() => { try { archiveCurrentStory(); resetPrototype(); } catch (error) { setRestartError((error as Error).message); } }}>شروع دوباره برای بازبینی</button>
          <span>پیشرفت در این مرورگر نگهداری می‌شود؛ برای نگهداری مستقل فایل بگیر.</span><p role="alert">{restartError}</p>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const step = useGameStore((state) => state.step);
  const [returnError, setReturnError] = useState("");
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("desk") !== "1" || url.searchParams.has("review") || url.searchParams.has("chapter")) return;
    url.searchParams.delete("desk");
    window.history.replaceState({}, "", url.href);
    if (!readSave()?.state.readinessCompleted) return;
    try { restoreBrowserSave(); }
    catch (error) { setReturnError((error as Error).message); }
  }, []);
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const params = new URLSearchParams(window.location.search);
    const requestedReview = params.get("review");
    const validReviewStep = steps.some((item) => item.id === requestedReview)
      ? (requestedReview as ExperienceStep)
      : null;

    if (params.get("restart") === "1") {
      useGameStore.getState().resetPrototype();
    }
    if (validReviewStep) {
      // A direct review starts a fresh fixture. Preserve the user's prior story
      // before the first store mutation can replace its persisted snapshot.
      try { archiveCurrentStory('پیش از بازبینی مستقیم'); }
      catch (error) { window.alert((error as Error).message); return; }
      useGameStore.getState().setStep(validReviewStep);
    }

    if ((validReviewStep === "phase-two-opening" || validReviewStep === "phase-two-workspace") && !useGameStore.getState().monthReviewCompleted) {
      const current = useGameStore.getState();
      const fixturePlan = {
        remember: "آخرین یادداشت ماه اول و تصمیم‌های سوپرویژن مرور شود.",
        priorities: "هدف جلسه از داده موجود و ترجیح مراجع ساخته شود.",
        watchFor: "داده نامعلوم به‌جای فرض قطعی ثبت شود."
      };
      useGameStore.setState({
        step: validReviewStep,
        monthReviewCompleted: true,
        monthReviewOutcome: "ادامه همکاری با حمایت معمول",
        nextChapterGrowthGoal: "پیش از انتخاب مداخله، هدف جلسه و داده‌های نامعلوم را روشن کن.",
        earnedResumeSkills: ["مصاحبه بالینی اولیه تحت سوپرویژن", "ثبت ساختارمند پرونده", "تشخیص زمان کمک‌خواستن"],
        resumeDraft: current.resumeDraft.fullName ? current.resumeDraft : {
          fullName: "سارا محمدی",
          age: "۲۷",
          phone: "۰۹۱۲۰۰۰۰۰۰۰",
          email: "sara@example.com",
          field: "psychology",
          education: "masters-graduate",
          specialization: "روان‌شناسی بالینی",
          workExperience: "کارورزی و مشاهده بالینی تحت نظارت",
          experiences: [],
          workshops: "مصاحبه بالینی مقدماتی، اخلاق حرفه‌ای",
          introduction: "علاقه‌مند به یادگیری مستمر، ثبت مسئولانه و کار بالینی تحت سوپرویژن."
        },
        probationAttempts: current.probationAttempts.length ? current.probationAttempts : [
          {
            encounterId: "P1-NIL-04", nodeChoices: [0], nodeIds: [probationEncounters.find(e => e.id === "P1-NIL-04")!.nodes[0].id], preferredChoices: 1, totalChoices: 1, preferred: true,
            sessionGoal: "مرور نگرانی، بازبینی و کارکرد", preSessionPlan: fixturePlan,
            record: {
              clientReport: "نگرانی و بازبینی هنوز وجود دارد اما در چند موقعیت توانسته پیش از تکرار بررسی مکث کند.",
              therapistObservation: "نیلوفر تجربه‌ها را دقیق‌تر تفکیک کرد و برای ادامه برنامه مشارکت داشت.",
              provisionalUnderstanding: "چرخه نگرانی، ترس از اشتباه و بازبینی در صورت‌بندی موقت باقی است؛ برچسب قطعی ساخته نشده.",
              unknowns: "تغییر خواب و کارکرد، میزان اجرای برنامه و ترجیح نیلوفر برای ادامه باید مرور شود.",
              nextPlan: "مرور تجربه برنامه قبلی، مانع‌ها و معیارهای پایان یا ادامه با مشارکت نیلوفر."
            }, completedAt: new Date().toISOString()
          },
          {
            encounterId: "P1-ARA-02", nodeChoices: [0], nodeIds: [probationEncounters.find(e => e.id === "P1-ARA-02")!.nodes[0].id], preferredChoices: 1, totalChoices: 1, preferred: true,
            sessionGoal: "تفکیک سوگ، افت کارکرد و نیازهای باقی‌مانده", preSessionPlan: fixturePlan,
            record: {
              clientReport: "روزهای متفاوت، فعالیت محدود و افت کارکرد همراه با خودسرزنشگری گزارش شد.",
              therapistObservation: "آرش درباره حمایت و برنامه ساختاریافته مشارکت کرد و خواست تصمیم‌ها با اختیار خودش باشد.",
              provisionalUnderstanding: "سوگ، خواب، کناره‌گیری و خودسرزنشگری در صورت‌بندی موقت‌اند؛ افتراق همچنان باز است.",
              unknowns: "سیر خلق و کارکرد، عوامل جسمی یا دارویی و داده‌های طولی بیشتری لازم است.",
              nextPlan: "مرور فعالیت معنادار کوچک، تغییر کارکرد و ادامه ارزیابی بدون بیمارنامیدن خودکار سوگ."
            }, completedAt: new Date().toISOString()
          }
        ],
        phaseTwoOpeningScene: "letter",
        phaseTwoMaxOpeningIndex: 0,
        phaseTwoUsesTestFixture: true
      });
    }

    const encounter = Number(params.get("encounter"));
    if (validReviewStep === "probation-month" && Number.isInteger(encounter) && encounter >= 2 && encounter <= 12) {
      const encounterIndex = encounter - 1;
      const weeklySupervisionsCompleted = encounterIndex < 4 ? 1 : encounterIndex < 8 ? 2 : 3;
      useGameStore.setState({ probationEncounterIndex: encounterIndex, weeklySupervisionsCompleted });
    }

    if (params.get("restart") !== "1" && !validReviewStep) return;
    params.delete("restart");
    params.delete("review");
    params.delete("encounter");
    params.delete("refresh");
    const query = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, []);
  const visibleStep = step;

  if (new URLSearchParams(window.location.search).get('chapter') === '4' || new URLSearchParams(window.location.search).get('review') === 'phase-four-opening') {
    return <Suspense fallback={<p dir="rtl">در حال آماده‌سازی فصل چهارم…</p>}><PhaseFourGame /></Suspense>;
  }
  if (new URLSearchParams(window.location.search).get('chapter') === '3' || new URLSearchParams(window.location.search).get('review') === 'phase-three-opening') {
    return <Suspense fallback={<p dir="rtl">در حال آماده‌سازی فصل سوم…</p>}>{new URLSearchParams(window.location.search).get("revision")==="223"?<LegacyPhaseThreeGame/>:new URLSearchParams(window.location.search).get("revision")==="224"?<HistoricalPhaseThree224/>:<PhaseThreeGame />}</Suspense>;
  }

  return (
    <div className="app" dir="rtl">
      {returnError && <p className="desk-notice" role="alert">{returnError}</p>}
      <ProgressRail current={visibleStep} />
      {visibleStep === "welcome" && <WelcomeScreen />}
      {visibleStep === "data-notice" && <DataNoticeScreen />}
      {visibleStep === "online-gate" && <OnlineGateScreen />}
      {visibleStep === "language" && <LanguageScreen />}
      {visibleStep === "story-intro" && <StoryIntroScreen />}
      {visibleStep === "character" && <CharacterCreatorScreen />}
      {(visibleStep === "resume" || visibleStep === "home") && <ResumeScreen />}
      {visibleStep === "applications" && <ApplicationsScreen />}
      {visibleStep === "interview-prep" && <InterviewPrepScreen />}
      {visibleStep === "interview" && <InterviewScreen />}
      {visibleStep === "offer" && <OfferScreen />}
      {visibleStep === "contract" && <ContractScreen />}
      {visibleStep === "orientation" && <OrientationScreen />}
      {visibleStep === "readiness" && <ReadinessScreen />}
      {visibleStep === "first-case" && <FirstCaseScreen />}
      {visibleStep === "case-review" && <CaseReviewScreen />}
      {visibleStep === "clinical-session" && <ClinicalSessionScreen />}
      {visibleStep === "case-note" && <CaseNoteScreen />}
      {visibleStep === "supervision" && <SupervisionScreen />}
      {visibleStep === "probation-month" && <ProbationMonthScreen />}
      {visibleStep === "month-review" && <MonthReviewScreen />}
      {visibleStep === "phase-one-complete" && <PhaseOneCompleteScreen />}
      {visibleStep === "phase-two-opening" && <Suspense fallback={<p>در حال آماده‌سازی فصل دوم…</p>}><PhaseTwoOpening /></Suspense>}
      {visibleStep === "phase-two-workspace" && <Suspense fallback={<p>در حال آماده‌سازی میز کار مرحله دوم…</p>}><PhaseTwoWorkspace /></Suspense>}
    </div>
  );
}
