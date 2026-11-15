import { useEffect, useMemo, useState } from "react";
import { CharacterStudio } from "./scene/CharacterStudio";
import { HomeScene } from "./scene/HomeScene";
import { useGameStore } from "./state/useGameStore";
import type { AvatarConfig, ConnectionState, ExperienceStep, PreviewMode } from "./types";

const steps: { id: ExperienceStep; label: string }[] = [
  { id: "welcome", label: "شروع" },
  { id: "data-notice", label: "حریم داده" },
  { id: "online-gate", label: "ورود آنلاین" },
  { id: "language", label: "زبان" },
  { id: "character", label: "شخصیت" },
  { id: "home", label: "خانه" }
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
    key: "hairColor",
    label: "رنگ مو",
    options: [0, 1, 2, 3, 4].map((value) => ({ label: `رنگ ${value + 1}`, value }))
  },
  {
    key: "body",
    label: "فرم بدن",
    options: [
      { label: "باریک", value: 0 },
      { label: "متوسط", value: 1 },
      { label: "درشت", value: 2 }
    ]
  },
  {
    key: "outfit",
    label: "سبک لباس",
    options: [
      { label: "روزمره", value: 0 },
      { label: "نیمه‌رسمی", value: 1 },
      { label: "حرفه‌ای", value: 2 }
    ]
  },
  {
    key: "outfitColor",
    label: "رنگ لباس",
    options: [
      { label: "آبی نفتی", value: 0 },
      { label: "سبز", value: 1 },
      { label: "زرشکی", value: 2 },
      { label: "بنفش", value: 3 }
    ]
  },
  {
    key: "accessory",
    label: "جزئیات",
    options: [
      { label: "بدون اکسسوری", value: 0 },
      { label: "عینک", value: 1 },
      { label: "ساده", value: 2 }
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
  if (current === "welcome" || current === "home") return null;
  return (
    <div className="progress-rail" aria-label="پیشرفت شروع بازی">
      {steps.slice(1, 5).map((step, index) => (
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
  const previewMode = useGameStore((state) => state.previewMode);
  const setPreviewMode = useGameStore((state) => state.setPreviewMode);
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
    <main className="creator-screen">
      <div className="creator-canvas" aria-label="پیش‌نمایش سه‌بعدی شخصیت">
        <CharacterStudio />
        <div className="creator-brand"><BrandLockup /></div>
        <div className="preview-switcher">
          {([
            ["full", "تمام‌قد"],
            ["face", "نمای صورت"],
            ["side", "نمای کنار"]
          ] as [PreviewMode, string][]).map(([mode, label]) => (
            <button key={mode} className={previewMode === mode ? "active" : ""} onClick={() => setPreviewMode(mode)}>
              {label}
            </button>
          ))}
        </div>
        <div className="prototype-badge">مدل ساده برای آزمون تجربه؛ دارایی نهایی نیست</div>
      </div>

      <aside className="creator-panel">
        <header>
          <div>
            <div className="eyebrow">ساخت شخصیت</div>
            <h1>ظاهر خودت را بساز</h1>
          </div>
          <button className="icon-button" title="انتخاب تصادفی" onClick={randomize}>↻</button>
        </header>

        <p className="creator-help">
          هیچ انتخاب ظاهری امتیاز حرفه‌ای مثبت یا منفی ندارد. لباس مناسب موقعیت‌های کاری بعداً جدا انتخاب می‌شود.
        </p>

        <nav className="creator-tabs" aria-label="بخش‌های ساخت شخصیت">
          {categoryOptions.map((item, index) => (
            <button key={item.key} className={index === categoryIndex ? "active" : ""} onClick={() => setCategoryIndex(index)}>
              {item.label}
            </button>
          ))}
        </nav>

        <section className="creator-options">
          <div className="creator-progress">
            <span>{category.label}</span>
            <small>{progressText}</small>
          </div>
          <OptionSelector category={category} value={currentValue} onChange={applyValue} />
        </section>

        <footer>
          <div className="draft-status"><span /> پیش‌نویس روی این دستگاه ذخیره شد</div>
          <div className="creator-actions">
            <button
              className="secondary-button"
              disabled={categoryIndex === 0}
              onClick={() => setCategoryIndex((index) => Math.max(0, index - 1))}
            >
              قبلی
            </button>
            {categoryIndex < categoryOptions.length - 1 ? (
              <button className="primary-button" onClick={() => setCategoryIndex((index) => index + 1)}>
                مرحله بعد
              </button>
            ) : (
              <button className="primary-button" onClick={() => setConfirmOpen(true)}>
                تأیید شخصیت
              </button>
            )}
          </div>
        </footer>
      </aside>

      {confirmOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="game-modal">
            <div className="eyebrow">تأیید نهایی</div>
            <h2>آماده‌ای وارد خانه شوی؟</h2>
            <p>
              ظاهر فعلی ذخیره می‌شود. بعداً می‌توانی آن را از پروفایل تغییر بدهی؛ نسخه‌ها و عکس‌های تاریخی رزومه خودکار تغییر نمی‌کنند.
            </p>
            <div className="modal-actions">
              <button className="primary-button" onClick={confirmAvatar}>تأیید و ورود به خانه</button>
              <button className="secondary-button" onClick={() => setConfirmOpen(false)}>بازگشت و ویرایش</button>
            </div>
          </div>
        </div>
      )}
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
      {visibleStep === "home" && <HomeScene />}
    </div>
  );
}
