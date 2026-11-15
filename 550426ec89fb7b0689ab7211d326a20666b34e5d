import { useEffect, useMemo, useState } from "react";
import { useGameStore } from "./state/useGameStore";
import type { AvatarConfig, ClinicalNoteDraft, ConnectionState, ExperienceStep, ResumeDraft } from "./types";

const steps: { id: ExperienceStep; label: string }[] = [
  { id: "welcome", label: "شروع" },
  { id: "data-notice", label: "حریم داده" },
  { id: "online-gate", label: "ورود آنلاین" },
  { id: "language", label: "زبان" },
  { id: "character", label: "شخصیت" },
  { id: "resume", label: "رزومه" },
  { id: "applications", label: "ارسال رزومه" },
  { id: "interview", label: "مصاحبه" },
  { id: "offer", label: "پیشنهاد" },
  { id: "contract", label: "قرارداد" },
  { id: "orientation", label: "معرفی مرکز" },
  { id: "readiness", label: "آمادگی" },
  { id: "first-case", label: "اولین کیس" },
  { id: "case-review", label: "مرور پرونده" },
  { id: "clinical-session", label: "جلسه اول" },
  { id: "case-note", label: "ثبت پرونده" },
  { id: "supervision", label: "بازخورد" }
];

const categoryOptions: {
  key: keyof AvatarConfig;
  label: string;
  options: { label: string; value: string | number }[];
}[] = [
  {
    key: "gender",
    label: "چارچوب بدنی",
    options: [
      { label: "زن", value: "woman" },
      { label: "مرد", value: "man" }
    ]
  },
  {
    key: "face",
    label: "فرم صورت",
    options: [
      { label: "ظریف", value: 0 },
      { label: "متعادل", value: 1 },
      { label: "پهن", value: 2 }
    ]
  },
  {
    key: "skin",
    label: "رنگ پوست",
    options: [0, 1, 2, 3, 4, 5].map((value) => ({ label: `طیف ${value + 1}`, value }))
  },
  {
    key: "hair",
    label: "مدل مو",
    options: [
      { label: "کوتاه", value: 0 },
      { label: "جمع‌شده", value: 1 },
      { label: "بلند", value: 2 },
      { label: "بالا بسته", value: 3 }
    ]
  },
  {
    key: "outfit",
    label: "لباس حرفه‌ای",
    options: [
      { label: "نیمه‌رسمی", value: 1 },
      { label: "رسمی روشن", value: 2 },
      { label: "رسمی تیره", value: 0 }
    ]
  }
];

function BrandLockup() {
  return (
    <div className="brand-lockup">
      <img src="./brand/ravanplus-logo.jpg" alt="نشان رسمی روان پلاس" />
      <div>
        <strong>روان پلاس</strong>
        <span>شبیه‌ساز مسیر حرفه‌ای روان‌شناس</span>
      </div>
    </div>
  );
}

function ProgressRail({ current }: { current: ExperienceStep }) {
  const currentIndex = steps.findIndex((step) => step.id === current);
  if (current === "welcome") return null;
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

function WelcomeScreen() {
  const setStep = useGameStore((state) => state.setStep);
  const hasDraft = useGameStore((state) => state.consentAccepted || state.avatarConfirmed);

  return (
    <main className="full-screen welcome-screen">
      <div className="welcome-glow" />
      <section className="welcome-card">
        <BrandLockup />
        <div className="eyebrow">نمونه اجرایی مرحله اول</div>
        <h1>از اینجا مسیر حرفه‌ای تو شروع می‌شود.</h1>
        <p>
          شخصیتت را بساز، وارد خانه شو و برای نخستین فرصت شغلی آماده شو. این نسخه برای بررسی
          حس، جریان و ظاهر بازی ساخته شده است.
        </p>
        <button className="primary-button large" onClick={() => setStep("data-notice")}>
          {hasDraft ? "ادامه پیش‌نویس" : "شروع بازی"}
        </button>
        <small>نمونه محلی — هنوز هیچ اطلاعاتی به سرور ارسال نمی‌شود.</small>
      </section>
    </main>
  );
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
            <li>در این نمونه محلی، اطلاعات فقط روی همین مرورگر ذخیره می‌شوند.</li>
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
            <span className={connection === "ready" ? "done" : "pending"}>سازگاری ذخیره</span>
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
          <button className="primary-button" onClick={() => setStep("character")}>
            تأیید و ساخت شخصیت
          </button>
        </section>
      </div>
    </main>
  );
}

function OptionSelector({
  category,
  value,
  onChange
}: {
  category: (typeof categoryOptions)[number];
  value: string | number;
  onChange: (value: string | number) => void;
}) {
  return (
    <div className="creator-field">
      <span>{category.label}</span>
      <div className="choice-pills">
        {category.options.map((option) => (
          <button
            key={`${category.key}-${option.value}`}
            className={String(value) === String(option.value) ? "selected" : ""}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CharacterCreatorScreen() {
  const avatar = useGameStore((state) => state.avatarDraft);
  const updateAvatar = useGameStore((state) => state.updateAvatar);
  const randomize = useGameStore((state) => state.randomizeAvatar);
  const confirmAvatar = useGameStore((state) => state.confirmAvatar);
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const category = categoryOptions[categoryIndex];
  const currentValue = avatar[category.key];

  const progressText = useMemo(() => `${categoryIndex + 1} از ${categoryOptions.length}`, [categoryIndex]);

  const applyValue = (value: string | number) => {
    updateAvatar({ [category.key]: value } as Partial<AvatarConfig>);
  };

  return (
    <main className="image-game-screen character-image-screen">
      <img
        className="image-game-background"
        src={avatar.gender === "man"
          ? "./visuals/character-creator-man-v1.png"
          : "./visuals/character-creator-reference.png"}
        alt="نمونه تصویری فضای ساخت شخصیت"
      />
      <div className="image-game-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <div className="visual-target-badge">نمونه جهت هنری — آواتار نهایی از انتخاب‌های بازیکن ساخته می‌شود</div>

      <div className="avatar-view-note">
        <strong>پیش‌نمایش آواتار</strong>
        <span>تمام‌قد · روبه‌رو · کنار · پشت</span>
      </div>

      <aside className="image-control-panel character-control-panel">
        <header>
          <div>
            <div className="eyebrow">ساخت شخصیت</div>
            <h1>روان‌شناس آینده‌ات را بساز</h1>
          </div>
          <button className="icon-button" title="انتخاب تصادفی" onClick={randomize}>↻</button>
        </header>

        <p className="image-panel-help">
          ظاهر، پوشش و پیشینه را انتخاب کن. هیچ انتخاب ظاهری امتیاز حرفه‌ای مثبت یا منفی ندارد.
        </p>

        <nav className="image-category-tabs" aria-label="بخش‌های ساخت شخصیت">
          {categoryOptions.map((item, index) => (
            <button key={item.key} className={index === categoryIndex ? "active" : ""} onClick={() => setCategoryIndex(index)}>
              {item.label}
            </button>
          ))}
        </nav>

        <section className="image-choice-area">
          <div className="image-choice-heading">
            <span>{category.label}</span>
            <small>{progressText}</small>
          </div>
          <OptionSelector category={category} value={currentValue} onChange={applyValue} />
        </section>

        <footer className="image-panel-footer">
          <div className="draft-status"><span /> پیش‌نویس روی این دستگاه ذخیره شد</div>
          <div className="image-panel-actions">
            <button
              className="secondary-button"
              disabled={categoryIndex === 0}
              onClick={() => setCategoryIndex((index) => Math.max(0, index - 1))}
            >
              قبلی
            </button>
            {categoryIndex < categoryOptions.length - 1 ? (
              <button className="primary-button" onClick={() => setCategoryIndex((index) => index + 1)}>
                گزینه بعد
              </button>
            ) : (
              <button className="primary-button" onClick={() => setConfirmOpen(true)}>
                ثبت آواتار
              </button>
            )}
          </div>
        </footer>
      </aside>

      {confirmOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="game-modal">
            <div className="eyebrow">تأیید نهایی</div>
            <h2>آواتارت برای رزومه آماده است؟</h2>
            <p>
              تصویر رسمی این نسخه از آواتار در رزومه قرار می‌گیرد. بعداً می‌توانی ظاهر را تغییر بدهی؛ عکس رزومه‌های ارسال‌شده ثابت می‌ماند.
            </p>
            <div className="modal-actions">
              <button className="primary-button" onClick={confirmAvatar}>تأیید و ساخت رزومه</button>
              <button className="secondary-button" onClick={() => setConfirmOpen(false)}>بازگشت و ویرایش</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

const educationOptions: { value: ResumeDraft["education"]; label: string }[] = [
  { value: "masters-student", label: "دانشجوی کارشناسی ارشد" },
  { value: "phd-student", label: "دانشجوی دکتری" },
  { value: "masters-graduate", label: "فارغ‌التحصیل کارشناسی ارشد" },
  { value: "phd-graduate", label: "فارغ‌التحصیل دکتری" }
];

function ResumeScreen() {
  const resume = useGameStore((state) => state.resumeDraft);
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const updateResume = useGameStore((state) => state.updateResume);
  const setStep = useGameStore((state) => state.setStep);
  const ready = resume.fullName.trim().length >= 3;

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
          <p>عکس رسمی از آواتار ثبت‌شده ساخته می‌شود. این رزومه نسخه ثابت و قابل ارسال به همه مراکز است.</p>

          <label>
            <span>نام و نام خانوادگی</span>
            <input
              value={resume.fullName}
              onChange={(event) => updateResume({ fullName: event.target.value })}
              placeholder="مثلاً سارا محمدی"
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

          <label>
            <span>سابقه مرتبط</span>
            <input value={resume.workExperience} onChange={(event) => updateResume({ workExperience: event.target.value })} placeholder="کارآموزی، همکاری داوطلبانه یا تجربه مرتبط" />
          </label>
          <label>
            <span>کارگاه‌ها و دوره‌ها</span>
            <input value={resume.workshops} onChange={(event) => updateResume({ workshops: event.target.value })} placeholder="نام دوره‌ها را کوتاه وارد کن" />
          </label>
          <label>
            <span>معرفی کوتاه حرفه‌ای</span>
            <textarea value={resume.introduction} onChange={(event) => updateResume({ introduction: event.target.value })} placeholder="در چند جمله درباره انگیزه و مسیر حرفه‌ای خودت بنویس." />
          </label>

          <div className="image-panel-actions">
            <button className="primary-button" disabled={!ready} onClick={() => setStep("applications")}>ذخیره و مشاهده مراکز</button>
            <button className="secondary-button" onClick={() => setStep("character")}>ویرایش آواتار</button>
          </div>
        </div>

        <aside className="resume-preview">
          <div
            className="resume-avatar-crop"
            style={{ backgroundImage: `url(${avatarGender === "man"
              ? "./visuals/character-creator-man-v1.png"
              : "./visuals/character-creator-reference.png"})` }}
          />
          <strong>{resume.fullName || "نام شما"}</strong>
          <span>{resume.field === "psychology" ? "روان‌شناسی" : "مشاوره"}</span>
          <div className="resume-preview-line wide" />
          <div className="resume-preview-line" />
          <div className="resume-preview-line medium" />
          <small>پیش‌نمایش رزومه</small>
        </aside>
      </section>
    </main>
  );
}

const clinics = [
  { name: "مرکز آفتاب", area: "مرکز شهر", result: "رد درخواست" },
  { name: "کلینیک راه نو", area: "غرب شهر", result: "رد درخواست" },
  { name: "مرکز آرامش", area: "شمال شهر", result: "بدون پاسخ" },
  { name: "مرکز روان پلاس", area: "دانشگاه", result: "دعوت به مصاحبه" }
];

function ApplicationsScreen() {
  const sent = useGameStore((state) => state.applicationsSent);
  const sendApplications = useGameStore((state) => state.sendApplications);
  const setStep = useGameStore((state) => state.setStep);
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <main className="image-game-screen applications-image-screen">
      <img
        className="image-game-background"
        src="./visuals/resume-applications-reference.png"
        alt="نقشه تصویری مراکز روان‌شناسی"
      />
      <div className="image-game-shade map" />
      <div className="image-game-brand"><BrandLockup /></div>

      <section className="applications-panel">
        <div className="eyebrow">کاریابی</div>
        <h1>رزومه‌ات را برای مراکز بفرست</h1>
        <p>همان نسخه ثابت رزومه برای همه مراکز ارسال می‌شود. پاسخ هر مرکز بعد از گذشت زمان بازی نمایش داده خواهد شد.</p>

        <div className="clinic-list">
          {clinics.map((clinic, index) => (
            <article key={clinic.name} className={sent && index === 3 ? "clinic-card accepted" : "clinic-card"}>
              <div className="clinic-pin">{index + 1}</div>
              <div>
                <strong>{clinic.name}</strong>
                <span>{clinic.area}</span>
              </div>
              <em className={sent ? "" : "pending"}>{sent ? clinic.result : "آماده ارسال"}</em>
            </article>
          ))}
        </div>

        {!sent ? (
          <button className="primary-button full" onClick={sendApplications}>ارسال رزومه به چهار مرکز</button>
        ) : (
          <div className="application-result-actions">
            <button className="primary-button" onClick={() => setInviteOpen(true)}>مشاهده دعوت روان پلاس</button>
            <button className="secondary-button" onClick={() => setStep("resume")}>بازگشت به رزومه</button>
          </div>
        )}
      </section>

      {inviteOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="game-modal invitation-modal">
            <div className="eyebrow">پیام جدید از مرکز روان پلاس</div>
            <h2>دعوت به مصاحبه شغلی</h2>
            <p>
              رزومه شما بررسی شد. خوشحال می‌شویم برای گفت‌وگویی کوتاه درباره انگیزه، تجربه‌ها و مسیر حرفه‌ای‌تان در مرکز روان پلاس میزبان شما باشیم.
            </p>
            <div className="modal-actions">
              <button className="primary-button" onClick={() => setStep("interview")}>ثبت در تقویم و ورود به مصاحبه</button>
              <button className="secondary-button" onClick={() => setInviteOpen(false)}>بعداً</button>
            </div>
          </div>
        </div>
      )}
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
    prompt: "در رزومه‌تان به کارگاه‌ها و تجربه‌های قبلی اشاره کرده‌اید. کدام بخش واقعاً در کار بالینی به شما کمک کرده است؟",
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
  const setStep = useGameStore((state) => state.setStep);
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const interviewAnswers = useGameStore((state) => state.interviewAnswers);
  const recordInterviewAnswer = useGameStore((state) => state.recordInterviewAnswer);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const questionIndex = interviewAnswers.length;
  const finished = questionIndex >= interviewQuestions.length;
  const question = interviewQuestions[Math.min(questionIndex, interviewQuestions.length - 1)];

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
          <small>موقعیت: روان‌شناس بالینی</small>
        </div>
      </div>

      <div className="interview-live-metrics" aria-label="وضعیت مصاحبه">
        <div>
          <span>اعتماد به نفس</span>
          <i><b style={{ width: `${42 + questionIndex * 9}%` }} /></i>
        </div>
        <div>
          <span>حرفه‌ای‌گری</span>
          <i><b className="professional" style={{ width: `${50 + questionIndex * 11}%` }} /></i>
        </div>
      </div>

      {!finished ? (
        <>
          <section className="interview-speech-bubble" aria-live="polite">
            <small>دکتر محسن شعبانی</small>
            <p>{question.prompt}</p>
          </section>

          <section className="interview-choice-deck" aria-label="پاسخ‌های مصاحبه">
            {question.choices.map((choice, index) => (
              <button
                key={choice}
                className={selectedChoice === index ? "selected" : ""}
                onClick={() => chooseAnswer(index)}
                disabled={selectedChoice !== null}
              >
                <span className="choice-card-icon">{index === 0 ? "◌" : index === 1 ? "◇" : "◎"}</span>
                <strong>{choice}</strong>
                <span className="choice-arrow">‹</span>
              </button>
            ))}
          </section>

          <div className="interview-progress-note">
            <button onClick={() => setStep("applications")}>بازگشت</button>
            <span>نمونه {questionIndex + 1} از {interviewQuestions.length} · گفت‌وگوی متنی بدون صدا</span>
          </div>
        </>
      ) : (
        <section className="interview-finish-card">
          <div className="eyebrow">پایان نمونه مصاحبه</div>
          <h1>گفت‌وگوی اولیه ثبت شد</h1>
          <p>
            این سه سؤال، نمونه اجرایی از مصاحبه کامل مرحله اول هستند. در نسخه کامل، دکتر شعبانی پاسخ‌های رزومه‌ای و موقعیت‌های حرفه‌ای بیشتری را بررسی می‌کند و نتیجه همان لحظه قطعی اعلام نمی‌شود.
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
  const setStep = useGameStore((state) => state.setStep);
  const fullName = useGameStore((state) => state.resumeDraft.fullName) || "همکار آینده روان پلاس";
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const decision = useGameStore((state) => state.offerDecision);
  const setOfferDecision = useGameStore((state) => state.setOfferDecision);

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
        <div className="document-kicker">دو روز بعد · پیام جدید از مرکز روان پلاس</div>
        <h1>پیشنهاد همکاری</h1>
        <p className="document-greeting">{fullName} عزیز،</p>
        <p>
          از زمانی که برای گفت‌وگو با مرکز روان پلاس گذاشتید سپاسگزاریم. براساس رزومه و مصاحبه، مایل هستیم همکاری شما را در جایگاه «روان‌شناس تازه‌کار تحت سوپرویژن» و با دوره آزمایشی یک‌ماهه آغاز کنیم.
        </p>
        <p>
          دکتر محسن شعبانی سوپروایزر مستقیم شما خواهد بود. روزهای نخست به آشنایی با مرکز، شیوه ثبت پرونده و بررسی آمادگی اختصاص دارد و مسئولیت بالینی به‌تدریج واگذار می‌شود.
        </p>
        <div className="offer-facts">
          <span><small>نقش</small>روان‌شناس تازه‌کار</span>
          <span><small>دوره نخست</small>یک ماه آزمایشی</span>
          <span><small>سوپروایزر</small>دکتر محسن شعبانی</span>
        </div>
        {decision !== "pending" && decision !== "accepted" && (
          <div className="reversible-decision-note">
            {decision === "later"
              ? "پیشنهاد برای بررسی بیشتر ذخیره شد و از بین نمی‌رود."
              : "رد این پیشنهاد در نمونه برگشت‌پذیر است؛ می‌توانی دوباره آن را مرور کنی."}
          </div>
        )}
        <div className="document-actions">
          <button className="primary-button" onClick={() => { setOfferDecision("accepted"); setStep("contract"); }}>پذیرش و مرور شرایط</button>
          <button className="secondary-button" onClick={() => setOfferDecision("later")}>برای بررسی بیشتر</button>
          <button className="text-button" onClick={() => setOfferDecision("declined")}>فعلاً نمی‌پذیرم</button>
        </div>
        <small className="document-legal-note">این یک تصمیم داستانی داخل بازی است و قرارداد حقوقی واقعی محسوب نمی‌شود.</small>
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
          <span><small>عنوان شغلی</small>روان‌شناس تازه‌کار تحت سوپرویژن</span>
          <span><small>دوره نخست</small>یک ماه آزمایشی در زمان داستان</span>
          <span><small>سوپروایزر مستقیم</small>دکتر محسن شعبانی</span>
          <span><small>سهم فعالیت مشمول قرارداد</small>۵۰٪ بازیکن / ۵۰٪ مرکز</span>
          <span><small>واگذاری مسئولیت</small>تدریجی و متناسب با آمادگی</span>
        </div>
        <div className="contract-commitments">
          <p><strong>تعهد مرکز:</strong> معرفی، آموزش، سوپرویژن و واگذاری تدریجی مسئولیت.</p>
          <p><strong>تعهد بازیکن:</strong> محرمانگی، ثبت مسئولانه، حضور در سوپرویژن و کمک‌خواستن در محدودیت.</p>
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
  { id: "welcome", title: "خوش‌آمد سارا احمدی", text: "سارا، هماهنگ‌کننده مرکز، کارت کاری داستانی را تحویل می‌دهد و مسیر روز اول را توضیح می‌دهد." },
  { id: "reception", title: "پذیرش و اتاق انتظار", text: "رفتار حرفه‌ای در فضای مشترک، حریم گفت‌وگوها و نحوه راهنمایی مراجع مرور می‌شود." },
  { id: "team", title: "معرفی همکاران", text: "الهام نادری، مریم فرهمند و سامان یوسفی با نقش‌های متفاوت معرفی می‌شوند." },
  { id: "rooms", title: "اتاق‌ها و فضای آموزش", text: "اتاق جلسه، فضای کارکنان، اتاق آموزش و اتاق سوپروایزر را می‌بینی؛ هنوز هیچ مراجعی باز نیست." },
  { id: "record", title: "تمرین پرونده ساختگی", text: "با یک نمونه کاملاً ساختگی، فرق گفته فرد، مشاهده و برنامه را در ثبت پرونده تمرین می‌کنی." },
  { id: "calendar", title: "تقویم هفته اول", text: "زمان‌های آموزش و سوپرویژن نمایش داده می‌شوند؛ اطلاعات مراجع واقعی هنوز در دسترس نیست." }
];

function OrientationScreen() {
  const completed = useGameStore((state) => state.orientationStops);
  const completeStop = useGameStore((state) => state.completeOrientationStop);
  const setStep = useGameStore((state) => state.setStep);
  const current = orientationStops.find((stop) => !completed.includes(stop.id));
  const progress = Math.round((completed.length / orientationStops.length) * 100);

  return (
    <main className="image-game-screen orientation-screen">
      <img className="image-game-background" src="./visuals/first-day-tour-concept.png" alt="تور روز اول مرکز روان پلاس" />
      <div className="orientation-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="orientation-card">
        <div className="document-kicker">روز اول · تور عملی مرکز</div>
        <div className="orientation-progress"><i><b style={{ width: `${progress}%` }} /></i><span>{completed.length} از {orientationStops.length}</span></div>
        {current ? (
          <>
            <h1>{current.title}</h1>
            <p>{current.text}</p>
            <div className="orientation-stop-list">
              {orientationStops.map((stop) => <span key={stop.id} className={completed.includes(stop.id) ? "done" : stop.id === current.id ? "active" : ""}>{stop.title}</span>)}
            </div>
            <button className="primary-button full" onClick={() => completeStop(current.id)}>دیدم؛ ایستگاه بعدی</button>
          </>
        ) : (
          <>
            <div className="eyebrow">تور کامل شد</div>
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
    choices: ["من درمانگر مستقل شما هستم.", "من روان‌شناس تازه‌کار تحت سوپرویژن مرکز هستم و می‌توانید درباره فرایند سؤال کنید.", "فقط نامم را می‌گویم تا جلسه رسمی نشود."],
    correct: 1,
    feedback: "نقش و وضعیت تحت سوپرویژن باید روشن و قابل‌فهم گفته شود."
  },
  {
    id: "confidentiality",
    title: "محرمانگی و انتخاب",
    prompt: "پیش از شروع خدمت، کدام توضیح ضروری است؟",
    choices: ["قول محرمانگی مطلق در هر شرایط.", "فقط توضیح هزینه جلسه.", "هدف، نحوه ثبت و دسترسی، حق سؤال و حدود محرمانگی."],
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
    feedback: "تازه‌کار به‌تنهایی بحران را مدیریت نمی‌کند؛ کمک‌خواستن رفتار حرفه‌ای است."
  }
];

function ReadinessScreen() {
  const attempts = useGameStore((state) => state.readinessAttempts);
  const recordAttempt = useGameStore((state) => state.recordReadinessAttempt);
  const completeReadiness = useGameStore((state) => state.completeReadiness);
  const avatarGender = useGameStore((state) => state.avatarDraft.gender);
  const [feedback, setFeedback] = useState<string | null>(null);
  const completedIds = new Set(attempts.filter((attempt) => attempt.correct).map((attempt) => attempt.questionId));
  const current = readinessQuestions.find((question) => !completedIds.has(question.id));

  const answer = (choice: number) => {
    if (!current) return;
    const correct = choice === current.correct;
    recordAttempt({ questionId: current.id, choice, correct });
    setFeedback(correct ? "پاسخ ثبت شد؛ این بخش را با موفقیت گذراندی." : current.feedback);
    window.setTimeout(() => setFeedback(null), correct ? 650 : 1900);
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
        <div className="document-kicker">ارزیابی آمادگی · بدون نمره خام</div>
        {current ? (
          <>
            <div className="readiness-counter">{completedIds.size + 1} از {readinessQuestions.length}</div>
            <h1>{current.title}</h1>
            <p>{current.prompt}</p>
            <div className="readiness-options">
              {current.choices.map((choice, index) => <button key={choice} onClick={() => answer(index)} disabled={feedback !== null}>{choice}</button>)}
            </div>
            {feedback && <div className="readiness-feedback">{feedback}</div>}
            <small>خطا باعث حذف از بازی نمی‌شود؛ همان بخش پس از توضیح دوباره تمرین می‌شود.</small>
          </>
        ) : (
          <>
            <div className="eyebrow">نتیجه: آماده با حمایت معمول</div>
            <h1>مسیر اولین مسئولیت باز شد</h1>
            <p>قوت‌ها: معرفی شفاف نقش و کمک‌خواستن به‌موقع. اولویت رشد: ثبت کوتاه و شواهدمحور بعد از هر جلسه.</p>
            <button className="primary-button full" onClick={completeReadiness}>دریافت اولین کیس</button>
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
      <img className="image-game-background" src="./visuals/resume-applications-reference.png" alt="سامانه داخلی مرکز و خلاصه اولین کیس" />
      <div className="first-case-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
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
  const setStep = useGameStore((state) => state.setStep);

  return (
    <main className="image-game-screen case-review-screen">
      <img className="image-game-background" src="./visuals/clinical-session-reference.png" alt="اتاق جلسه مرکز روان پلاس" />
      <div className="case-review-shade" />
      <div className="image-game-brand"><BrandLockup /></div>
      <section className="case-review-panel">
        <div className="document-kicker">روز بعد · پیش از ورود مراجع</div>
        <h1>مرور خلاصه نیلوفر</h1>
        <div className="review-timeline">
          <span><small>ساعت داستانی</small>۰۹:۰۰ تا ۰۹:۴۵</span>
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
          <span>خلاصه مجاز و محدودیت‌های آن را مرور کردم.</span>
        </label>
        <div className="document-actions">
          <button className="primary-button" disabled={!reviewed} onClick={confirmReview}>ورود به جلسه</button>
          <button className="secondary-button" onClick={() => setStep("first-case")}>بازگشت به برنامه</button>
        </div>
        <small>جلسه در داستان ۴۵ دقیقه است؛ نمونه فعلی فقط چهار تصمیم نماینده را نشان می‌دهد و جای متن کامل یازده‌گرهی را نمی‌گیرد.</small>
      </section>
    </main>
  );
}

const clinicalNodes = [
  {
    id: "opening",
    patientLine: "راستش کمی مضطربم؛ نمی‌دانم از کجا باید شروع کنم.",
    prompt: "جلسه را چگونه آغاز می‌کنی؟",
    choices: [
      "من روان‌شناس تازه‌کار تحت سوپرویژن این مرکز هستم. اول فرایند و حدود محرمانگی را روشن می‌کنم و بعد با سرعت خودتان شروع می‌کنیم.",
      "نگران نباشید؛ هرچه اینجا بگویید تحت هر شرایطی کاملاً محرمانه می‌ماند.",
      "قبل از هر چیز باید سریع مشخص کنیم چه اختلالی دارید."
    ],
    preferred: 0,
    correction: "شروع حرفه‌ای باید نقش، انتخاب و حدود واقعی محرمانگی را روشن کند؛ قول مطلق یا تشخیص عجولانه مناسب نیست."
  },
  {
    id: "story",
    patientLine: "حدود شش هفته است ذهنم مدام درگیر این است که نکند در کارم اشتباه بزرگی کرده باشم.",
    prompt: "برای شنیدن روایت خودش چه می‌پرسی؟",
    choices: [
      "می‌توانید با زبان خودتان بگویید این نگرانی از کجا پررنگ شد و در طول روز چه شکلی پیدا می‌کند؟",
      "چرا نمی‌توانید جلوی این فکرها را بگیرید؟",
      "پس مشخص است اضطراب فراگیر دارید."
    ],
    preferred: 0,
    correction: "پرسش باز و غیرقضاوتی به روایت و سیر مشکل دسترسی می‌دهد؛ «چرا نمی‌توانی» و برچسب زودرس رابطه را محدود می‌کنند."
  },
  {
    id: "function",
    patientLine: "شب‌ها خوابم تکه‌تکه شده و صبح خسته‌ام؛ سر کار هم گزارش‌ها را چند بار چک می‌کنم.",
    prompt: "کدام ادامه، داده لازم را بدون نتیجه‌گیری عجولانه جمع می‌کند؟",
    choices: [
      "این وضعیت روی خواب، کار و زندگی روزمره‌تان چه اثری گذاشته؟ درباره سلامت، دارو و مصرف کافئین هم چند سؤال معمول می‌پرسم.",
      "این نگرانی طبیعی است و بهتر است خیلی به آن فکر نکنید.",
      "بهتر است فعلاً از کارتان استعفا بدهید تا فشار کم شود."
    ],
    preferred: 0,
    correction: "کارکرد، خواب و عوامل زمینه‌ای باید بررسی شوند؛ عادی‌سازی کلی یا توصیه بزرگ و فوری داده کافی ایجاد نمی‌کند."
  },
  {
    id: "summary",
    patientLine: "نگران مادرم هم هستم و احساس می‌کنم باید همه‌چیز را خودم کنترل کنم.",
    prompt: "در پایان این بخش چگونه جمع‌بندی می‌کنی؟",
    choices: [
      "اگر درست فهمیده باشم، فشار کار و مسئولیت خانوادگی با نگرانی، خواب و چک‌کردن پیوند پیدا کرده؛ چیزی را جا انداختم یا نیاز است اصلاحش کنیم؟",
      "از امروز قول بدهید دیگر چیزی را چند بار چک نکنید.",
      "همین اطلاعات برای تشخیص قطعی کافی است و سؤال دیگری لازم نیست."
    ],
    preferred: 0,
    correction: "جمع‌بندی باید موقت، قابل اصلاح و مشترک باشد؛ دستور فوری یا قطع بررسی، اختیار و دقت را کم می‌کند."
  }
];

function ClinicalSessionScreen() {
  const attempts = useGameStore((state) => state.clinicalChoices);
  const recordChoice = useGameStore((state) => state.recordClinicalChoice);
  const setStep = useGameStore((state) => state.setStep);
  const [feedback, setFeedback] = useState<string | null>(null);
  const current = clinicalNodes[Math.min(attempts.length, clinicalNodes.length)];

  const choose = (choice: number) => {
    if (!current || feedback) return;
    const preferred = choice === current.preferred;
    setFeedback(preferred ? "انتخاب ثبت شد؛ گفت‌وگو با حفظ اختیار نیلوفر ادامه پیدا می‌کند." : current.correction);
    window.setTimeout(() => {
      recordChoice({ nodeId: current.id, choice, preferred });
      setFeedback(null);
    }, preferred ? 650 : 1700);
  };

  return (
    <main className="clinical-session-screen">
      <img className="clinical-session-background" src="./visuals/clinical-session-reference.png" alt="جلسه متنی با نیلوفر" />
      <div className="clinical-session-shade" />
      <div className="session-brand"><BrandLockup /></div>
      <div className="session-meta">
        <strong>جلسه اول · نیلوفر</strong>
        <span>۴۵ دقیقه داستانی · گفت‌وگوی متنی بدون صدا</span>
      </div>
      {current ? (
        <>
          <div className="patient-speech-bubble">{current.patientLine}</div>
          <section className="session-choice-panel">
            <div className="session-node-count">تصمیم {attempts.length + 1} از {clinicalNodes.length}</div>
            <h1>{current.prompt}</h1>
            <div className="session-choices">
              {current.choices.map((choice, index) => (
                <button key={choice} disabled={feedback !== null} onClick={() => choose(index)}>{choice}</button>
              ))}
            </div>
            {feedback && <div className="readiness-feedback">{feedback}</div>}
          </section>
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
  const draft = useGameStore((state) => state.clinicalNoteDraft);
  const updateNote = useGameStore((state) => state.updateClinicalNote);
  const submitNote = useGameStore((state) => state.submitClinicalNote);
  const canSubmit = noteFields.every((field) => draft[field.key].trim().length >= 8);

  const insertStructuredExample = () => updateNote({
    clientReport: "نیلوفر گفت در حدود شش هفته اخیر نگرانی درباره اشتباه کاری و مسئولیت خانوادگی بیشتر شده؛ خوابش تکه‌تکه است و گزارش‌ها را چند بار بررسی می‌کند.",
    therapistObservation: "در پاسخ‌دادن همکاری داشت و هنگام توضیح نگرانی‌های کاری مکث می‌کرد. مشاهده محدود به همین جلسه است.",
    provisionalUnderstanding: "نگرانی، خواب ناپیوسته، خستگی و بازبینی مکرر ممکن است یک چرخه تقویت‌شونده ساخته باشند؛ این برداشت موقت و نیازمند داده بیشتر است.",
    unknowns: "گستره نگرانی، سابقه مشکل، سلامت جسمی، دارو، کافئین، تجربه‌های خلقی و بررسی معمول ایمنی هنوز کامل نشده‌اند.",
    nextPlan: "جلسه بعد تکمیل ارزیابی، مرور خواب و کارکرد و گفت‌وگو با دکتر شعبانی درباره ابزار سنجش مناسب؛ بدون ثبت تشخیص قطعی."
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
          <button className="secondary-button full" onClick={insertStructuredExample}>نمایش نمونه ساختار تألیفی</button>
          <small>این دکمه AI نیست؛ فقط یک نمونه ازپیش‌نوشته‌شده برای بازبینی رابط است.</small>
        </aside>
        <div className="note-form-card">
          {noteFields.map((field) => (
            <label key={field.key} className="note-field">
              <span><strong>{field.label}</strong><small>{field.hint}</small></span>
              <textarea value={draft[field.key]} onChange={(event) => updateNote({ [field.key]: event.target.value })} rows={3} />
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
              <article><small>نقطه قوت</small><strong>حفظ نقش و اختیار مراجع</strong><span>پرسش باز و جمع‌بندی قابل اصلاح، رابطه را ایمن‌تر می‌کند.</span></article>
              <article><small>هدف رشد</small><strong>تفکیک داده از برداشت</strong><span>در جلسات بعد، گفته، مشاهده و فرضیه را همین‌قدر روشن جدا نگه دار.</span></article>
              <article>
                <small>الگوی عملکرد</small>
                <strong>{preferredCount >= 3 ? "آماده با حمایت معمول" : "نیازمند مرور نزدیک‌تر"}</strong>
                <span>نتیجه از رفتارهای ثبت‌شده ساخته می‌شود؛ نمره خام به بازیکن نمایش داده نمی‌شود.</span>
              </article>
            </div>
            <div className="document-actions">
              <button className="primary-button" onClick={completeReview}>پذیرش بازخورد و ثبت هدف رشد</button>
              <button className="secondary-button" onClick={() => setStep("case-note")}>بازگشت و اصلاح یادداشت</button>
            </div>
          </>
        ) : (
          <>
            <div className="eyebrow">برش عمودی آغاز کار کامل شد</div>
            <h1>هفته اول دوره آزمایشی شروع شد</h1>
            <p>تور، ارزیابی آمادگی، واگذاری نیلوفر، مرور پیش از جلسه، گفت‌وگو، ثبت پرونده و بازخورد به‌صورت یک حلقه به هم وصل شدند.</p>
            <div className="calendar-preview">
              <span><small>هفته ۱</small>نیلوفر ۱ + سوپرویژن شروع کار</span>
              <span><small>هفته ۲</small>نیلوفر ۲ + رها ۱ + مهتاب ۱</span>
              <span><small>هفته ۳</small>چهار برخورد + سوپرویژن</span>
              <span><small>هفته ۴</small>چهار برخورد + جمع‌بندی ماه</span>
            </div>
            <small>این تقویم نمای محصول است؛ محتوای کامل پنج مراجع و دوازده برخورد در اسناد مرحله اول باقی می‌ماند و هنوز داخل این نمونه کوتاه اجرا نشده است.</small>
          </>
        )}
      </section>
    </main>
  );
}

export default function App() {
  const step = useGameStore((state) => state.step);
  const reviewStep = import.meta.env.DEV
    ? new URLSearchParams(window.location.search).get("review")
    : null;
  const visibleStep = steps.some((item) => item.id === reviewStep)
    ? (reviewStep as ExperienceStep)
    : step;

  return (
    <div className="app" dir="rtl">
      <ProgressRail current={visibleStep} />
      {visibleStep === "welcome" && <WelcomeScreen />}
      {visibleStep === "data-notice" && <DataNoticeScreen />}
      {visibleStep === "online-gate" && <OnlineGateScreen />}
      {visibleStep === "language" && <LanguageScreen />}
      {visibleStep === "character" && <CharacterCreatorScreen />}
      {(visibleStep === "resume" || visibleStep === "home") && <ResumeScreen />}
      {visibleStep === "applications" && <ApplicationsScreen />}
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
    </div>
  );
}
