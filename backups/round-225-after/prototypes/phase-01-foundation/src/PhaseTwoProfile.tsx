import { useState } from 'react';
import { useGameStore } from './state/useGameStore';
import { ResumeExperience } from './ResumeExperience';
import { SavePanel } from './SavePanel';

export function PhaseTwoProfile() {
 const state = useGameStore();
 const [draft, setDraft] = useState(state.resumeDraft);
 const [saved, setSaved] = useState(false);
 const patch = (value: Partial<typeof draft>) => { setDraft(d => ({...d, ...value})); setSaved(false); };
 const valid = draft.fullName.trim().length >= 2 && (!draft.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email));
 return <section className="p2-workspace-section p2-profile-editor"><h1>پروفایل و رزومه حرفه‌ای</h1>
  <p>رزومه‌ات را با تجربه‌های واقعی همین مسیر به‌روز کن. عنوان تخصص مستقل از انجام چند جلسه یا تمرین آموزشی به دست نمی‌آید.</p>
  <label>نام و نام خانوادگی<input value={draft.fullName} maxLength={100} onChange={e => patch({fullName:e.target.value})} /></label>
  <label>سن<input value={draft.age} maxLength={2} inputMode="numeric" onChange={e=>patch({age:e.target.value.replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/\D/g,'')})} /></label>
  <label>شماره تماس<input value={draft.phone} maxLength={30} onChange={e=>patch({phone:e.target.value})}/></label>
  <label>ایمیل<input value={draft.email} type="email" maxLength={160} onChange={e=>patch({email:e.target.value})}/></label>
  <label>رشته<select value={draft.field} onChange={e=>patch({field:e.target.value as typeof draft.field})}><option value="psychology">روان‌شناسی</option><option value="counseling">مشاوره</option></select></label>
  <label>وضعیت تحصیلی<select value={draft.education} onChange={e=>patch({education:e.target.value as typeof draft.education})}><option value="masters-student">دانشجوی کارشناسی ارشد</option><option value="masters-graduate">فارغ‌التحصیل کارشناسی ارشد</option><option value="phd-student">دانشجوی دکتری</option><option value="phd-graduate">فارغ‌التحصیل دکتری</option></select></label>
  <ResumeExperience value={draft} onChange={patch}/>
  <label>توضیح سوابق مرتبط یا غیرمرتبط<textarea value={draft.workExperience} rows={3} maxLength={5000} onChange={e=>patch({workExperience:e.target.value})}/></label>
  <label>دوره‌ها و کارگاه‌های گذرانده<input value={draft.workshops} maxLength={2000} onChange={e=>patch({workshops:e.target.value})}/></label>
  <label>معرفی کوتاه حرفه‌ای<textarea value={draft.introduction} rows={3} maxLength={2000} onChange={e=>patch({introduction:e.target.value})}/></label>
  <p>{state.phaseTwoAttempts.length} جلسه ثبت‌شده و {state.phaseTwoSupervisions.length} مرور سوپرویژن در این فصل؛ سابقه خوداظهاری جدا از ارزیابی عملکرد بازی نگهداری می‌شود.</p>
  {state.phaseTwoMonthReviewCompleted && <aside className="p2-data-notice"><strong>پیشنهاد سابقه از کار ثبت‌شده همین ماه</strong><p>تجربه مصاحبه و ثبت پرونده بزرگسال تحت سوپرویژن — مرکز روان پلاس، ماه دوم. این عبارت سابقه همکاری است، نه گواهی تخصص مستقل.</p><button className="secondary-button" disabled={(draft.experiences ?? []).length >= 12 || (draft.experiences ?? []).some(e=>e.from==='ماه دوم' && e.organization==='مرکز روان پلاس')} onClick={()=>patch({experiences:[...(draft.experiences ?? []),{role:'مصاحبه و ثبت پرونده بزرگسال تحت سوپرویژن',organization:'مرکز روان پلاس',from:'ماه دوم',until:'پایان ماه دوم'}]})}>افزودن به پیش‌نویس رزومه</button></aside>}
  <button className="primary-button" disabled={!valid} onClick={()=>{state.updateResume(draft);setSaved(true);}}>ذخیره تغییرات رزومه</button>
  {!valid && <p>نام کامل و قالب ایمیل را بررسی کن.</p>}{saved && <p role="status">رزومه به‌روز شد؛ یادداشت‌ها و ارزیابی‌های قبلی حفظ شدند.</p>}
  <SavePanel/>
 </section>;
}
