import type { ResumeDraft } from './types';

export function ResumeExperience({ value, onChange }: { value: ResumeDraft; onChange: (patch: Partial<ResumeDraft>) => void }) {
  const entries = value.experiences ?? [];
  const change = (index: number, field: keyof (typeof entries)[number], text: string) => onChange({ experiences: entries.map((entry, i) => i === index ? { ...entry, [field]: text } : entry) });
  return <section className="resume-experience">
    <label><span>گرایش تحصیلی</span><input maxLength={120} value={value.specialization ?? ''} onChange={e => onChange({ specialization: e.target.value })} placeholder="مثلاً بالینی، تربیتی یا خانواده" /></label>
    <h3>سوابق کار و کارآموزی</h3><p>اگر تجربه مرتبط داری، عنوان، محل و بازه زمانی آن را بنویس. نداشتن سابقه مانع شروع بازی نیست.</p>
    {entries.map((entry, i) => <fieldset key={i}><legend>سابقه {i + 1}</legend><label>عنوان نقش<input maxLength={150} value={entry.role} onChange={e => change(i, 'role', e.target.value)} placeholder="مثلاً درمانگر کارآموز تحت نظارت" /></label><label>نام مرکز یا محل فعالیت<input maxLength={150} value={entry.organization} onChange={e => change(i, 'organization', e.target.value)} placeholder="مثلاً کلینیک …" /></label><div className="resume-inline-fields"><label>از ماه / سال<input maxLength={40} value={entry.from} onChange={e => change(i, 'from', e.target.value)} placeholder="مهر ۱۴۰۲" /></label><label>تا ماه / سال<input maxLength={40} value={entry.until} onChange={e => change(i, 'until', e.target.value)} placeholder="شهریور ۱۴۰۳ یا تاکنون" /></label></div><button type="button" className="secondary-button" onClick={() => onChange({ experiences: entries.filter((_, n) => n !== i) })}>حذف این سابقه</button></fieldset>)}
    <button type="button" className="secondary-button" disabled={entries.length >= 12} onClick={() => onChange({ experiences: [...entries, { role: '', organization: '', from: '', until: '' }] })}>＋ افزودن سابقه کاری</button>
    <small>اطلاعات رزومه معرفی توست؛ به‌تنهایی امتیاز مهارت یا مجوز تخصصی ایجاد نمی‌کند.</small>
  </section>;
}
