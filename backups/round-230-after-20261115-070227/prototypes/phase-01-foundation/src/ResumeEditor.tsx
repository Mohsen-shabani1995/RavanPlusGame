import { useState } from 'react';
import { useGameStore } from './state/useGameStore';
import { ResumeExperience } from './ResumeExperience';
export function ResumeEditor() {
  const resume = useGameStore(s => s.resumeDraft); const update = useGameStore(s => s.updateResume);
  const [open, setOpen] = useState(false); const [draft, setDraft] = useState(resume);
  if (!open) return <button className="secondary-button" onClick={() => { setDraft(resume); setOpen(true); }}>ویرایش مشخصات و معرفی من</button>;
  return <form className="desk-form" onSubmit={e => { e.preventDefault(); update(draft); setOpen(false); }}>
    <label>نام و نام خانوادگی<input required maxLength={100} value={draft.fullName} onChange={e => setDraft({ ...draft, fullName: e.target.value })} /></label>
    <label>شماره تماس<input maxLength={30} value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} /></label>
    <label>ایمیل<input type="email" maxLength={150} value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} /></label>
    <label>معرفی کوتاه<textarea maxLength={2000} value={draft.introduction} onChange={e => setDraft({ ...draft, introduction: e.target.value })} /></label>
    <ResumeExperience value={draft} onChange={patch => setDraft({ ...draft, ...patch })} />
    <label>سابقه کار<textarea maxLength={2000} value={draft.workExperience} onChange={e => setDraft({ ...draft, workExperience: e.target.value })} /></label>
    <div className="desk-actions"><button className="primary-button">ذخیره مشخصات</button><button type="button" className="secondary-button" onClick={() => setOpen(false)}>انصراف</button></div>
  </form>;
}
