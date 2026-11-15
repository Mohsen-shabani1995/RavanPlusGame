import { useMemo, useState } from "react";
import { useGameStore } from "./state/useGameStore";
import type { ClinicalNoteDraft } from "./types";
import { PhaseTwoNiloufarSession } from "./PhaseTwoNiloufarSession";

type WorkspaceTab = "calendar" | "files" | "inbox" | "supervision" | "profile";
type ClientId = "niloufar" | "arash" | "rozhan" | "mahin";

const fallbackRecord: ClinicalNoteDraft = {
  clientReport: "اطلاعات قابل اتکایی در پرونده قبلی پیدا نشد.",
  therapistObservation: "نیازمند مرور با دکتر شعبانی.",
  provisionalUnderstanding: "هنوز مشخص نشده است.",
  unknowns: "اطلاعات پایه باید در جلسه روشن شود.",
  nextPlan: "پرونده و هدف جلسه پیش از ورود مرور شود."
};

const phaseTwoClients = [
  { id: "niloufar" as const, name: "نیلوفر", when: "شنبه · ۱۰:۰۰", session: "تماس پنجم", status: "پرونده آماده مرور", image: "./visuals/clinical-session-clean-player-woman-v1.png", old: true },
  { id: "arash" as const, name: "آرش", when: "یکشنبه · ۱۰:۰۰", session: "تماس سوم", status: "در برنامه", image: "./visuals/phase1-arash-session-states-v1.png", old: true },
  { id: "rozhan" as const, name: "روژان", when: "دوشنبه · ۱۰:۰۰", session: "ارزیابی اولیه", status: "خلاصه پذیرش دریافت شد", image: "./visuals/phase2-rozhan-therapy-room-v1.png", old: false },
  { id: "mahin" as const, name: "مهین", when: "سه‌شنبه · ۱۰:۰۰", session: "ارزیابی اولیه", status: "در انتظار مرور خلاصه", image: "./visuals/phase2-mahin-therapy-room-v1.png", old: false }
];

const incomingReferrals = [
  { name: "روژان امینی", week: 1, time: "هفته اول · دوشنبه", status: "خلاصه پذیرش دریافت شد", channel: "درخواست شخصی پس از تماس با پذیرش", summary: "دشواری در ارائه و اجتناب از موقعیت‌های کاری؛ بدون تشخیص آماده.", image: "./visuals/phase2-rozhan-therapy-room-v1.png", clientId: "rozhan" as const },
  { name: "مهین رحیمی", week: 1, time: "هفته اول · سه‌شنبه", status: "وقت خصوصی هماهنگ شد", channel: "درخواست مستقیم مراجع از پذیرش", summary: "خلق پایین و کاهش فعالیت در زمینه فشار خانواده؛ نیازمند ارزیابی کامل.", image: "./visuals/phase2-mahin-therapy-room-v1.png", clientId: "mahin" as const },
  { name: "فرهاد توکلی", week: 2, time: "هفته دوم", status: "نامه ارجاع تازه", channel: "نامه ارجاع پذیرش در هفته دوم", summary: "رخدادهای بدنی ناگهانی و محدودشدن رفت‌وآمد؛ وضعیت جاری و بررسی پزشکی باید روشن شود.", image: "./visuals/phase2-farhad-therapy-room-v3.png" },
  { name: "شیوا محمودی", week: 3, time: "هفته سوم", status: "خلاصه ارجاع تازه", channel: "خلاصه ارجاع برای ارزیابی خواب", summary: "خواب نامنظم، خستگی و اثر کاری؛ بدون تشخیص آماده.", image: "./visuals/phase2-shiva-therapy-room-v3.png" },
  { name: "کامران یزدی", week: 3, time: "هفته سوم", status: "ارجاع داخلی تازه", channel: "ارجاع داخلی زیر نظر دکتر شعبانی", summary: "تعارض‌های کاری و عاطفی و درخواست فهم واکنش‌ها؛ بدون تشخیص قطعی.", image: "./visuals/phase2-kamran-therapy-room-v3.png" }
];

function Brand() {
  return <div className="p2-workspace-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><div><strong>مرکز روان پلاس</strong><small>میز کار درمانگر · مرحله دوم</small></div></div>;
}

export function PhaseTwoWorkspace() {
  const [tab, setTab] = useState<WorkspaceTab>("calendar");
  const [clientId, setClientId] = useState<ClientId | null>(null);
  const state = useGameStore();
  const niloufarDone = Boolean(state.phaseTwoNiloufarSession.completedAt);
  const currentWeek = 1;
  const visibleReferrals = incomingReferrals.filter(item => item.week <= currentWeek);
  const record = useMemo(() => {
    if (!clientId) return fallbackRecord;
    const prefix = clientId === "niloufar" ? "P1-NIL" : clientId === "arash" ? "P1-ARA" : "";
    return prefix ? state.probationAttempts.filter(item => item.encounterId.startsWith(prefix)).at(-1)?.record ?? fallbackRecord : fallbackRecord;
  }, [clientId, state.probationAttempts]);
  const selected = phaseTwoClients.find(client => client.id === clientId);

  if (selected?.id === "niloufar") return <PhaseTwoNiloufarSession onClose={() => setClientId(null)} />;

  if (selected) return <main className="p2-client-chart">
    <header><Brand /><div><small>پرونده طولی · پیش از جلسه</small><strong>{selected.name} · {selected.session}</strong></div><button className="secondary-button" onClick={() => setClientId(null)}>بازگشت به میز کار</button></header>
    <section className="p2-client-chart-grid">
      <article className="p2-client-visual"><div className={`p2-client-image ${selected.id === "arash" ? "arash-crop" : ""}`} role="img" aria-label={`تصویر ثابت ${selected.name} در اتاق درمان`} style={{ backgroundImage: `url(${selected.image})` }} /><div><span>{selected.old ? "ادامه از مرحله قبل" : "مراجع تازه مرحله دوم"}</span><h1>{selected.name}</h1><p>{selected.when} · {selected.session}</p></div></article>
      <article className="p2-record-review"><div className="document-kicker">مرور اجباری قبل از جلسه</div><h1>{selected.old ? "از پرونده قبلی ادامه بده" : "فقط خلاصه پذیرش را می‌دانی"}</h1>
        {selected.old ? <><p><b>آخرین گفته ثبت‌شده:</b> {record.clientReport}</p><p><b>برداشت موقت:</b> {record.provisionalUnderstanding}</p><p><b>اطلاعات نامعلوم:</b> {record.unknowns}</p><p><b>برنامه قبلی:</b> {record.nextPlan}</p></> : <><p><b>داده موجود:</b> {selected.id === "rozhan" ? "دشواری در ارائه و موقعیت‌های کاری و اثر آن بر عملکرد؛ سیر و دامنه مشکل هنوز روشن نیست." : "خلق پایین و تنش خانوادگی گزارش شده؛ سلامت، کارکرد، سیر علائم و ایمنی باید بررسی شود."}</p><p><b>مرز مهم:</b> خلاصه پذیرش تشخیص نیست و جای مصاحبه اولیه را نمی‌گیرد.</p></>}
        <div className="p2-review-checklist"><span>✓ هدف جلسه را پیش از ورود مشخص کن</span><span>✓ داده نامعلوم را با فرض پر نکن</span><span>✓ بعد از جلسه یادداشت تازه و جداگانه ثبت کن</span></div>
        <button className="secondary-button" disabled>این جلسه هنوز نوبتش نرسیده است</button>
      </article>
    </section>
  </main>;

  return <main className="phase-two-workspace-screen">
    <header className="p2-workspace-header"><Brand /><div><small>هفته اول · عضو تیم درمان</small><strong>{state.resumeDraft.fullName || "همکار روان پلاس"}</strong></div><button className="secondary-button" onClick={() => state.setStep("phase-two-opening")}>بازگشت به معرفی مرحله</button></header>
    <section className="p2-workspace-status" aria-label="وضعیت میز کار"><span><small>امروز</small><strong>شنبه · هفته اول</strong></span><span><small>پرونده فعال این هفته</small><strong>۴ مراجع</strong></span><span><small>جلسه بعد</small><strong>{niloufarDone ? "آرش · یکشنبه" : "نیلوفر · ۱۰:۰۰"}</strong></span><span><small>سوپرویژن</small><strong>چهارشنبه · ۱۲:۰۰</strong></span><span><small>پیام تازه</small><strong>۲ خلاصه ارجاع</strong></span></section>
    <nav className="therapist-desk-nav" aria-label="میز کار مرحله دوم">
      <button className={tab === "calendar" ? "active" : ""} onClick={() => setTab("calendar")}>تقویم و جلسه بعد</button>
      <button className={tab === "files" ? "active" : ""} onClick={() => setTab("files")}>پرونده‌ها و یادداشت‌ها</button>
      <button className={tab === "inbox" ? "active" : ""} onClick={() => setTab("inbox")}>پیام‌ها و ارجاع‌ها</button>
      <button className={tab === "supervision" ? "active" : ""} onClick={() => setTab("supervision")}>سوپرویژن</button>
      <button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>پروفایل و رزومه</button>
    </nav>
    {tab === "calendar" && <section className="p2-desk-shell"><article className="p2-desk-lead"><div className="document-kicker">تقویم حرفه‌ای · هفته اول</div><h1>{niloufarDone ? "تماس پنجم نیلوفر ثبت شد" : "جلسه بعدی: نیلوفر، تماس پنجم"}</h1><p>{niloufarDone ? "یادداشت این تماس در پرونده طولی محفوظ است. برخورد بعدی آرش است؛ تا قبل از آن می‌توانی پرونده‌ها و پیام‌های ارجاع را مرور کنی." : "قبل از ورود به جلسه، آخرین یادداشت و هدف ادامه درمان را مرور کن. این همان پرونده و همان تصویر مرحله قبل است."}</p><button className="primary-button" onClick={() => setClientId("niloufar")}>{niloufarDone ? "مرور جلسه ثبت‌شده نیلوفر" : "مرور پرونده و شروع جلسه"}</button></article><aside className="p2-supervision-card"><strong>سوپرویژن این هفته</strong><p>چهارشنبه · ساعت ۱۲:۰۰</p><small>مرور تصمیم‌های نیلوفر، آرش و دو ارزیابی اولیه با دکتر شعبانی</small></aside><div className="p2-client-calendar">{phaseTwoClients.map((client, index) => <article key={client.id} className={index === 0 && !niloufarDone ? "active" : index === 0 ? "done" : "planned"}><div className={`p2-calendar-client-image ${client.id === "arash" ? "arash-crop" : ""}`} role="img" aria-label={client.name} style={{ backgroundImage: `url(${client.image})` }} /><div><small>{client.when}</small><strong>{client.name} · {client.session}</strong><span>{client.id === "niloufar" && niloufarDone ? "جلسه و یادداشت ثبت شد" : client.status}</span></div><button className="secondary-button" onClick={() => setClientId(client.id)}>{client.id === "niloufar" && niloufarDone ? "مرور نتیجه" : index === 0 ? "مرور پرونده" : "مشاهده برنامه"}</button></article>)}</div></section>}
    {tab === "files" && <section className="p2-workspace-section"><h1>پرونده‌های این هفته</h1><p>نیلوفر و آرش با سابقه مرحله قبل ادامه می‌یابند؛ روژان و مهین با پرونده اولیه جداگانه وارد می‌شوند.</p><div className="p2-file-grid">{phaseTwoClients.map(client => <button key={client.id} onClick={() => setClientId(client.id)}><strong>{client.name}</strong><span>{client.session}</span><small>{client.old ? "دارای سابقه مرحله اول" : "پرونده تازه"}</small></button>)}</div></section>}
    {tab === "inbox" && <section className="p2-workspace-section p2-referral-inbox"><div className="document-kicker">ورود مراجع تازه باید قابل ردگیری باشد</div><h1>پیام‌ها و صندوق ارجاع</h1><p>هیچ مراجع تازه‌ای ناگهان وارد تقویم نمی‌شود. ابتدا نامه یا خلاصه محدود در همان هفته داستانی می‌رسد، تناسب و ظرفیت بررسی می‌شود و سپس وقت در تقویم ثبت می‌گردد.</p><div className="p2-referral-grid">{visibleReferrals.map(item => <article key={item.name} className="unlocked"><div className="p2-referral-thumb" style={{ backgroundImage: `url(${item.image})` }} /><div><small>{item.time}</small><h2>{item.name}</h2><strong>{item.channel}</strong><p>{item.summary}</p><span>{item.status}</span></div><button className="secondary-button" onClick={() => setClientId(item.clientId!)}>باز کردن خلاصه ارجاع</button></article>)}</div><aside className="p2-future-referral-rule"><strong>پیام‌های هفته‌های بعد هنوز نمایش داده نمی‌شوند.</strong><span>وقتی زمان داستانی جلو برود، فقط نامه همان هفته وارد صندوق می‌شود؛ پس از مرور و پذیرش، وقت آن مراجع به تقویم اضافه خواهد شد.</span></aside></section>}
    {tab === "supervision" && <section className="p2-workspace-section"><div className="document-kicker">برنامه ثابت هفتگی</div><h1>جلسه با دکتر محسن شعبانی</h1><p>چهارشنبه ساعت ۱۲:۰۰، پس از برخوردهای هفته. تصمیم‌های دشوار، اطلاعات نامعلوم، کیفیت ثبت و برنامه ادامه هر پرونده مرور می‌شود.</p><button className="secondary-button" disabled>پس از تکمیل برخوردهای هفته فعال می‌شود</button></section>}
    {tab === "profile" && <section className="p2-workspace-section"><h1>رزومه حرفه‌ای من · نسخه ۲</h1><dl><dt>نام</dt><dd>{state.resumeDraft.fullName || "ثبت نشده"}</dd><dt>گرایش</dt><dd>{state.resumeDraft.specialization || "ثبت نشده"}</dd><dt>تجربه تازه</dt><dd>روان‌شناس تحت سوپرویژن · مرکز روان پلاس · ادامه دارد</dd><dt>مهارت‌های شاهددار</dt><dd>{state.earnedResumeSkills.join("، ") || "هنوز موردی ثبت نشده است."}</dd></dl></section>}
  </main>;
}
