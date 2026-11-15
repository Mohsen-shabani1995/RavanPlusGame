import { useState } from 'react';
import { chapterExperience } from './chapterExperience';

const chapterDetails = [
  { period: 'ماه اول', image: './visuals/interview-dr-shabani-player-man-v1.png', line: 'از رزومه تا اولین مراجع', text: 'شخصیتت را انتخاب می‌کنی، رزومه می‌سازی و برای مراکز درخواست می‌فرستی. مصاحبه روان پلاس، آشنایی با همکاران و اولین پرونده، آغاز مسیر تو هستند.' },
  { period: 'ماه دوم', image: './visuals/orientation-reception-v1.png', line: 'حالا بخشی از تیم هستی', text: 'با حفظ پرونده‌های قبلی، مراجعان تازه را می‌شناسی و قدم‌های بعدی درمان را زیر نظر دکتر شعبانی دنبال می‌کنی.' },
  { period: 'ماه سوم', image: './visuals/orientation-player-room-v1.png', line: 'تصمیم‌های دقیق‌تر، مسئولیت بیشتر', text: 'پرونده‌های ارجاعی و مسئله‌های تازه، فرصت تمرین ارزیابی و تصمیم‌گیری مسئولانه را بیشتر می‌کنند.' },
  { period: 'ماه چهارم و پنجم', image: './visuals/phase1-raha-therapy-room-v1.png', line: 'درمان همیشه خطی پیش نمی‌رود', text: 'قطع مراجعه، بازگشت و موقعیت‌های محرمانگی، تو را با واقعیت تداوم درمان و مرزهای حرفه‌ای روبه‌رو می‌کنند.' },
  { period: 'ماه ششم', image: './visuals/interview-dr-shabani-player-man-v1.png', line: 'به مسیری که آمده‌ای نگاه کن', text: 'عملکرد شش ماه گذشته را مرور می‌کنی؛ قوت‌ها و نیازهای رشدت روشن‌تر می‌شوند و تجربه‌هایت را در یک ارائه داخلی جمع می‌کنی.' },
  { period: 'ماه هفتم تا نهم', image: './visuals/orientation-player-room-v1.png', line: 'دانشت را روشن و مسئولانه بیان کن', text: 'در کنار کار بالینی، تجربه ارائه عمومی و پاسخ به سؤال مخاطبان را با حفظ حدود حرفه‌ای تمرین می‌کنی.' },
  { period: 'ماه دهم تا دوازدهم', image: './visuals/orientation-reception-v1.png', line: 'برای قدم بعد آماده شو', text: 'تداوم مراقبت و مدیریت کار روزمره در کنار آمادگی برای انتخاب مسیر حرفه‌ای بعدی قرار می‌گیرند.' },
  { period: 'ماه سیزدهم و چهاردهم', image: './visuals/orientation-player-room-v1.png', line: 'فضای کار، انتخاب تو', text: 'میان ادامه همکاری در مرکز و مسیر اجاره اتاق فکر می‌کنی؛ انتخاب محل کار، مسئولیت پرونده‌های قبلی را از بین نمی‌برد.' },
  { period: 'ماه پانزدهم تا هفدهم', image: './visuals/phase1-kian-therapy-room-v1.png', line: 'رابطه درمانی را بهتر بشناس', text: 'الگوهای پیچیده‌تر رابطه، بازنگری برداشت‌ها و ترمیم همکاری درمانی به بخشی از تجربه‌ات تبدیل می‌شوند.' },
  { period: 'ماه هجدهم تا بیستم', image: './visuals/interview-dr-shabani-player-man-v1.png', line: 'کمک‌خواستن هم مهارت است', text: 'در موقعیت‌های بالینی دشوارتر، شناخت حدود صلاحیت، مشورت و کار تیمی اهمیت بیشتری پیدا می‌کنند.' },
  { period: 'ماه بیست‌ویکم تا بیست‌وسوم', image: './visuals/orientation-reception-v1.png', line: 'آینده حرفه‌ای‌ات را آماده کن', text: 'پیش از تصمیم بزرگ بعدی، وضعیت مراجعان، تداوم مسئولیت‌ها و آمادگی حرفه‌ای خودت را مرور می‌کنی.' },
  { period: 'ماه بیست‌وچهارم', image: './visuals/orientation-player-room-v1.png', line: 'پایان یک فصل، آغاز یک مسیر', text: 'داستان پرونده‌ها و رشد خودت را مرور می‌کنی. تجربه‌ها و اطلاعاتت برای ادامه مسیر در به‌روزرسانی‌های بعدی حفظ می‌شوند.' }
];
const fa = (n: number) => n.toLocaleString('fa-IR');

export function StoryJourney({ chapters, onStart }: { chapters: string[]; onStart: () => void }) {
  const [selected, setSelected] = useState(0); const detail = chapterDetails[selected]; const experience = chapterExperience[selected];
  return <main className="journey-screen">
    <header className="opening-header"><div className="opening-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><span>روان پلاس<small>داستان مسیر حرفه‌ای تو</small></span></div><span className="opening-step">آشنایی با داستان <b>←</b> انتخاب شخصیت <b>←</b> رزومه</span></header>
    <div className="journey-heading"><span className="gold-eyebrow">۱۲ فصل برای ساختن مسیر حرفه‌ای تو</span><h1>اولین شغلت را پیدا کن؛ درمانگر باتجربه‌تری شو.</h1><p>داستان از ساخت رزومه و استخدام در روان پلاس شروع می‌شود. در هر فصل با مراجعان، تصمیم‌ها و مسئولیت‌های تازه روبه‌رو می‌شوی؛ دکتر شعبانی کمک می‌کند از انتخاب‌های خودت یاد بگیری. روی هر فصل بزن تا ببینی چه کار می‌کنی و چه چیزی یاد می‌گیری.</p></div>
    <section className="journey-layout">
      <article className="journey-feature" aria-live="polite"><img key={detail.image} src={detail.image} alt={`فضای داستانی ${chapters[selected]}`} /><div className="journey-feature-shade" /><span className="journey-period">فصل {fa(selected + 1)} · {detail.period}</span><div className="journey-feature-copy"><small>{chapters[selected]}</small><h2>{detail.line}</h2><p>{detail.text}</p><p className="journey-feature-learning"><b>تمرین این فصل: </b>{experience.learn}</p></div></article>
      <section className="journey-map"><header><h2>نقشه داستان</h2><span>۱۲ فصل · دو سال در دنیای بازی</span></header><div className="journey-chapters" aria-label="مرور دوازده فصل داستان">{chapters.map((title, i) => <button key={title} aria-pressed={selected === i} onClick={() => setSelected(i)}><span className="chapter-number">{fa(i + 1).padStart(2, '۰')}</span><span><strong>{title}</strong><small>{i === 0 ? 'آغاز بازی' : chapterDetails[i].period}</small></span></button>)}</div><p className="journey-map-note">برای آشنایی با هر فصل، روی نامش بزن. نسخه فعلی، فصل اول را برای بازی در اختیار تو می‌گذارد.</p></section>
    </section>
    <section className="chapter-experience" aria-live="polite"><article><small>چه کار می‌کنی؟</small><p>{experience.action}</p></article><article><small>چه یاد می‌گیری؟</small><p>{experience.learn}</p></article><article><small>دستاورد تو چیست؟</small><p>{experience.gain}</p></article><div className="chapter-hook"><b>چرا ادامه بدهی؟</b><p>{experience.hook}</p></div></section>
    <footer className="journey-footer"><div><strong>اول، شخصیت خودت را انتخاب کن.</strong><p>بعد رزومه‌ات را می‌سازی و به دنبال اولین فرصت کاری می‌روی.</p></div><button className="primary-button large" onClick={onStart}>انتخاب شخصیت و شروع <span aria-hidden="true">←</span></button></footer>
  </main>;
}

type Preset = { readonly label: string; readonly gender: 'woman' | 'man'; readonly image: string; readonly position: number };
function PortraitChoice({ preset, index, onSelect }: { preset: Preset; index: number; onSelect: () => void }) {
  const [loaded, setLoaded] = useState(false); const [failed, setFailed] = useState(false); const [retry, setRetry] = useState(0);
  return <article className="portrait-choice">
    <button className="portrait-pick" onClick={onSelect} disabled={!loaded} aria-label={`انتخاب ${preset.label} و رفتن به رزومه`}>
      <span className="portrait-window"><img src={`${preset.image}${retry ? `?retry=${retry}` : ''}`} alt={preset.label} draggable={false} style={{ left: `${-preset.position * 2}%` }} onLoad={() => { setLoaded(true); setFailed(false); }} onError={() => { setLoaded(false); setFailed(true); }} />{!loaded && <span className="portrait-loading">{failed ? 'تصویر دریافت نشد' : 'در حال آماده‌شدن تصویر…'}</span>}<span className="portrait-hint">انتخاب و ساخت رزومه ←</span></span>
      <span className="portrait-caption"><span>{preset.label}</span><small>{fa(index + 1).padStart(2, '۰')}</small></span>
    </button>{failed && <button className="portrait-retry" onClick={() => { setFailed(false); setRetry(n => n + 1); }}>دریافت دوباره تصویر</button>}
  </article>;
}
export function AvatarGallery({ presets, onSelect, onBack }: { presets: readonly Preset[]; onSelect: (index: number) => void; onBack: () => void }) {
  const [filter, setFilter] = useState<"all" | "woman" | "man">("all");
  return <main className="avatar-gallery-screen"><header className="opening-header"><div className="opening-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><span>انتخاب شخصیت<small>اولین قدم داستان تو</small></span></div><button className="secondary-button" onClick={onBack}>بازگشت به داستان</button></header><section className="avatar-gallery-heading"><span className="gold-eyebrow">خودت را در این داستان ببین</span><h1>کدام شخصیت همراه مسیر تو باشد؟</h1><p>روی تصویر دلخواه بزن؛ مستقیم به ساخت رزومه می‌روی. نام و مشخصات را در قدم بعد وارد می‌کنی.</p></section>
    <nav className="avatar-filters" aria-label="نمایش شخصیت‌ها">{(["all","woman","man"] as const).map(value => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === "all" ? "همه شخصیت‌ها" : value === "woman" ? "خانم‌ها" : "آقایان"}</button>)}</nav><div className="avatar-gallery-groups">{(['woman', 'man'] as const).filter(gender => filter === "all" || filter === gender).map(gender => <section key={gender} className="avatar-gallery-group" aria-label={gender === 'woman' ? 'شش شخصیت خانم' : 'شش شخصیت آقا'}><h2>{gender === 'woman' ? 'شخصیت‌های خانم' : 'شخصیت‌های آقا'}<span>۶ انتخاب</span></h2><div className="portrait-grid">{presets.map((preset, index) => preset.gender === gender ? <PortraitChoice key={preset.label} preset={preset} index={index % 6} onSelect={() => onSelect(index)} /> : null)}</div></section>)}</div>
    <footer className="avatar-gallery-footer">همین چهره روی رزومه‌ات قرار می‌گیرد. شخصیت حرفه‌ای تو با معرفی و تصمیم‌هایت ساخته می‌شود؛ ظاهر، امتیاز مهارت ایجاد نمی‌کند.</footer>
  </main>;
}
