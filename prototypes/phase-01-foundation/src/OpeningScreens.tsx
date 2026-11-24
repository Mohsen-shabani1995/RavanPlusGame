import { useEffect, useState } from 'react';
import { chapterExperience } from './chapterExperience';
import type { CampaignTrack } from './types';

const chapterDetails = [
  { period: 'ماه اول', skill: 'مصاحبه، پرونده و سوپرویژن', image: './visuals/interview-dr-shabani-player-man-v1.png', line: 'اولین استخدام، اولین پرونده', text: 'از ساخت رزومه و مصاحبه شغلی تا یک ماه کار آزمایشی و گرفتن بازخورد برای تصمیم استخدام.' },
  { period: 'ماه دوم', skill: 'برنامه درمان و سنجش تغییر', image: './visuals/orientation-reception-v1.png', line: 'از ارزیابی به درمان', text: 'پرونده‌های قبلی را ادامه می‌دهی، برای مراجعان تازه برنامه می‌سازی و تغییر واقعی را جلسه‌به‌جلسه پیگیری می‌کنی.' },
  { period: 'ماه سوم', skill: 'پرونده ارجاعی و افتراق', image: './visuals/orientation-player-room-v1.png', line: 'پرونده ناقص، تصمیم مسئولانه', text: 'اطلاعات گمشده را پیدا می‌کنی و برای ادامه، مشورت یا انتقال پرونده دلیل حرفه‌ای می‌نویسی.' },
  { period: 'ماه چهارم و پنجم', skill: 'محرمانگی و تداوم درمان', image: './visuals/phase1-raha-therapy-room-v1.png', line: 'اعتماد در موقعیت دشوار', text: 'با قطع و بازگشت درمان، درخواست اطلاعات از طرف همسر مراجع و ساخت محتوای حرفه‌ای روبه‌رو می‌شوی.' },
  { period: 'ماه ششم', skill: 'تشخیص افتراقی و شواهد', image: './visuals/interview-dr-shabani-player-man-v1.png', line: 'شواهد پشت تشخیص', text: 'چند فرضیه را مقایسه می‌کنی و در مرور شش‌ماهه توضیح می‌دهی هر برداشتت بر چه داده‌ای تکیه دارد.' },
  { period: 'ماه هفتم تا نهم', skill: 'آموزش عمومی و ارائه', image: './visuals/orientation-player-room-v1.png', line: 'آموزش‌دادن هم مهارت است', text: 'یک وبینار آماده می‌کنی، مطلب تخصصی را ساده توضیح می‌دهی و به سؤال مخاطبان پاسخ مسئولانه می‌دهی.' },
  { period: 'ماه دهم تا دوازدهم', skill: 'ظرفیت، زمان و فرسودگی', image: './visuals/orientation-reception-v1.png', line: 'مراجع بیشتر؛ مسئولیت بیشتر', text: 'پس از یک سال، کیفیت کار، خستگی، درآمد و ظرفیت واقعی پذیرش پرونده را با سوپروایزر مرور می‌کنی.' },
  { period: 'ماه سیزدهم و چهاردهم', skill: 'مالی و انتخاب فضای کار', image: './visuals/orientation-player-room-v1.png', line: 'مرکز یا اتاق مستقل؟', text: 'هزینه، امکانات و مسئولیت هر مسیر را می‌سنجی و محل کار بعدی را بدون رهاکردن پرونده‌ها انتخاب می‌کنی.' },
  { period: 'ماه پانزدهم تا هفدهم', skill: 'ترمیم رابطه درمانی', image: './visuals/phase1-kian-therapy-room-v1.png', line: 'وقتی رابطه درمانی سخت می‌شود', text: 'اعتراض یا فاصله‌گرفتن مراجع را می‌شنوی و برای ترمیم همکاری، ادامه یا انتقال تصمیم می‌گیری.' },
  { period: 'ماه هجدهم تا بیستم', skill: 'کیس پیچیده و کار تیمی', image: './visuals/interview-dr-shabani-player-man-v1.png', line: 'تنهایی تصمیم نگیر', text: 'در کیس‌های چندلایه و الگوهای شخصیتی، مرز صلاحیتت را می‌شناسی و برنامه را با تیم هماهنگ می‌کنی.' },
  { period: 'ماه بیست‌ویکم تا بیست‌وسوم', skill: 'آمادگی استقلال حرفه‌ای', image: './visuals/orientation-reception-v1.png', line: 'پیش از شروع کار مستقل', text: 'پرونده‌های باز، شبکه ارجاع، فرایند پذیرش و آمادگی مالی و حرفه‌ای خودت را ممیزی می‌کنی.' },
  { period: 'ماه بیست‌وچهارم', skill: 'پایان درمان و انتخاب آینده', image: './visuals/orientation-player-room-v1.png', line: 'پایانی که ادامه دارد', text: 'سرنوشت واقعی‌نمای پرونده‌ها و رشد دوساله‌ات را جمع‌بندی می‌کنی و یکی از چند آینده هم‌ارزش را برمی‌گزینی.' }
];
const fa = (n: number) => n.toLocaleString('fa-IR');

type Lesson = { title: string; goal: string };
function FamilyJourney({ track, onStart }: { track: 'couples' | 'child'; onStart: () => void }) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetch('./campaign/curriculum.json', {signal: controller.signal})
      .then(async response => {
        if (!response.ok) throw Error('curriculum');
        const data = await response.json();
        if (!Array.isArray(data[track]) || !data[track].length) throw Error('track');
        if (!controller.signal.aborted) setLessons(data[track]);
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [track, attempt]);
  const title = track === 'couples' ? 'زوج‌درمانی' : 'درمان کودک و نوجوان';
  const scene = track === 'couples' ? 'CP-01.jpg' : 'CH-01-parent.jpg';
  const lesson = lessons[selected];
  return <main className="journey-screen">
    <header className="opening-header"><div className="opening-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان‌پلاس"/><span>{title}<small>مسیر حرفه‌ای تو</small></span></div></header>
    <div className="journey-heading"><h1>از رزومه تا نخستین دیدار</h1><p>بعد از ساخت رزومه برای مراکز درخواست می‌فرستی. در روان‌پلاس با دکتر شعبانی مصاحبه می‌کنی و سارا اتاق کار، همکاران و برنامهٔ هفتگی را نشانت می‌دهد.</p></div>
    <section className="journey-layout">
      <article className="journey-feature" aria-live="polite"><img src={'./campaign-art/rooms/' + scene} alt={track === 'couples' ? 'اتاق گفت‌وگو با یک زوج' : 'دیدار با مادر کودک در مرکز'}/><div className="journey-feature-shade"/><div className="journey-feature-copy"><small>فصل {fa(selected + 1)} · {title}</small><h2>{lesson?.title}</h2><p>{lesson?.goal}</p></div></article>
      <section className="journey-map"><header><h2>مسیر یادگیری تو</h2><span>۱۴ فصل</span></header>
        {failed && <button className="secondary-button" onClick={() => setAttempt(a => a + 1)}>دریافت دوبارهٔ برنامهٔ فصل‌ها</button>}
        <div className="journey-chapters" aria-label="انتخاب فصل">{lessons.map((item,i) => <button key={item.title} aria-pressed={i === selected} onClick={() => setSelected(i)}><span className="chapter-number">{fa(i + 1)}</span><strong>{item.title}</strong></button>)}</div>
      </section>
    </section>
    <footer className="journey-footer"><p>پیش از هر دیدار پرونده را می‌خوانی. بعد از جلسه هم فرصت داری تصمیم‌هایت را با دکتر شعبانی مرور کنی.</p><button className="primary-button large" onClick={onStart}>انتخاب شخصیت و شروع ←</button></footer>
  </main>;
}
export function StoryJourney({ track, chapters, onStart }: { track: CampaignTrack; chapters: string[]; onStart: () => void }) {
  const [selected, setSelected] = useState(0); const detail = chapterDetails[selected]; const experience = chapterExperience[selected];
  if (track !== 'adult') return <FamilyJourney key={track} track={track} onStart={onStart} />;
  return <main className="journey-screen">
    <header className="opening-header"><div className="opening-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><span>روان پلاس<small>داستان مسیر حرفه‌ای تو</small></span></div><span className="opening-step">آشنایی با داستان <b>←</b> انتخاب شخصیت <b>←</b> رزومه</span></header>
    <div className="journey-heading"><span className="gold-eyebrow">۱۲ فصل · دو سال رشد حرفه‌ای</span><h1>از اولین رزومه تا آمادگی کار مستقل</h1><p>هر فصل یک مسئله واقعی‌تر، یک مهارت تازه و یک تصمیم حرفه‌ای دارد. روی نام فصل‌ها بزن؛ پایین تصویر دقیقاً می‌بینی چه کاری انجام می‌دهی، چه مهارتی تمرین می‌کنی و در پایان چه چیزی به دست می‌آوری.</p></div>
    <section className="journey-layout">
      <article className="journey-feature" aria-live="polite"><img key={detail.image} src={detail.image} alt={`فضای داستانی ${chapters[selected]}`} /><div className="journey-feature-shade" /><span className="journey-period">فصل {fa(selected + 1)} · {detail.period}</span><div className="journey-feature-copy"><small>{chapters[selected]}</small><h2>{detail.line}</h2><p>{detail.text}</p><span className="journey-skill-chip">مهارت محوری: {detail.skill}</span></div></article>
      <section className="journey-map"><header><h2>مسیر یادگیری بازی</h2><span>۱۲ فصل · دو سال در دنیای بازی</span></header><div className="journey-chapters" aria-label="مرور دوازده فصل داستان">{chapters.map((title, i) => <button key={title} aria-pressed={selected === i} onClick={() => setSelected(i)}><span className="chapter-number">{fa(i + 1).padStart(2, '۰')}</span><span><strong>{title}</strong><small>{chapterDetails[i].period} · {chapterDetails[i].skill}</small></span></button>)}</div><p className="journey-map-note">فصل دلخواهت را انتخاب کن تا مأموریت و مهارت آن را ببینی.</p></section>
    </section>
    <section className="chapter-experience" aria-live="polite"><article><small>ماموریت این فصل</small><p>{experience.action}</p></article><article><small>مهارت‌هایی که تمرین می‌کنی</small><p>{experience.learn}</p></article><article><small>در پایان فصل به دست می‌آوری</small><p>{experience.gain}</p></article><div className="chapter-hook"><b>لحظه داستانی فصل</b><p>{experience.hook}</p></div></section>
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
