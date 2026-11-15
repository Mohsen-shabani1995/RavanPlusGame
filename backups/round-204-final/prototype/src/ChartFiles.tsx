import { useState } from 'react';
import { useGameStore } from './state/useGameStore';
import type { ClinicalNoteDraft } from './types';
import { latestRecord, reviseRecord, noteLabels, now, uid, type CaseProfile } from './deskModel';
import { probationEncounters } from './phaseOneData';

export function SessionRecord({ id, original, title }: { id: string; original: ClinicalNoteDraft; title: string }) {
  const desk = useGameStore(s => s.desk); const change = useGameStore(s => s.changeDesk);
  const record = latestRecord(desk, id, original);
  const [editing, setEditing] = useState(false); const [draft, setDraft] = useState(record); const [reason, setReason] = useState('');
  return <details className="chart-entry" open><summary>{title} {desk.revisions[id] && <small>· اصلاح‌شده</small>}</summary>
    {editing ? <form className="desk-form" onSubmit={e => { e.preventDefault(); change(d => reviseRecord(d, id, original, draft, reason)); setEditing(false); setReason(''); }}>
      {Object.entries(noteLabels).map(([key, label]) => <label key={key}>{label}<textarea required maxLength={12000} value={draft[key as keyof ClinicalNoteDraft]} onChange={e => setDraft({ ...draft, [key]: e.target.value })} /></label>)}
      <label>دلیل اصلاح<input required value={reason} maxLength={300} onChange={e => setReason(e.target.value)} /></label>
      <div className="desk-actions"><button className="primary-button" disabled={!reason.trim() || Object.values(draft).some(v => !v.trim())}>ثبت اصلاحیه با حفظ نسخه قبلی</button><button type="button" className="secondary-button" onClick={() => setEditing(false)}>انصراف از ویرایش</button></div>
    </form> : <><div className="chart-entry-grid">{Object.entries(noteLabels).map(([key, label]) => <p key={key}><small>{label}</small>{record[key as keyof ClinicalNoteDraft]}</p>)}</div><button className="secondary-button" onClick={() => { setDraft(record); setEditing(true); }}>ویرایش یادداشت این جلسه</button></>}
    {desk.revisions[id] && <details className="revision-history"><summary>سابقه نسخه‌ها ({desk.revisions[id].length})</summary>{desk.revisions[id].map((v, index) => <article key={index}><strong>نسخه {index + 1} · {v.reason}</strong><small>{v.at ? new Date(v.at).toLocaleString('fa-IR') : 'هنگام ثبت اولیه جلسه'}</small>{Object.entries(noteLabels).map(([key, label]) => <p key={key}><b>{label}: </b>{v.record[key as keyof ClinicalNoteDraft]}</p>)}</article>)}</details>}
  </details>;
}

export function ChartAddenda({ client }: { client: string }) {
  const desk = useGameStore(s => s.desk); const change = useGameStore(s => s.changeDesk);
  const attempts = useGameStore(s => s.probationAttempts); const initial = useGameStore(s => s.clinicalNoteSubmitted);
  const sessions = probationEncounters.filter(e => e.client === client && (e.id === 'P1-NIL-01' ? initial : attempts.some(a => a.encounterId === e.id)));
  const [text, setText] = useState(''); const [encounterId, setEncounter] = useState('followup'); const [editingId, setEditing] = useState<string | null>(null);
  const profile = desk.profiles[client]?.at(-1)?.values;
  const empty: CaseProfile = { consent: 'هنوز ثبت نشده', functioning: 'هنوز ثبت نشده', medical: 'هنوز بررسی نشده', safety: 'وضعیت فعلی نیازمند بررسی است', hypothesis: 'هنوز ثبت نشده', plan: 'هنوز ثبت نشده' };
  const [profileDraft, setProfile] = useState<CaseProfile>(profile ?? empty); const [editingProfile, setEditingProfile] = useState(false);
  const profileLabels: Record<keyof CaseProfile, string> = { consent: 'رضایت و حدود محرمانگی', functioning: 'مسئله اصلی و اثر بر زندگی', medical: 'سابقه، دارو و هماهنگی پزشکی', safety: 'وضعیت ایمنی و اقدام زمان‌مند', hypothesis: 'فرضیه‌ها و اطلاعات نامعلوم', plan: 'برنامه، مسئول و موعد پیگیری' };
  const base = probationEncounters.find(e => e.client === client)!;
  return <section className="chart-addenda">
    <details className="chart-entry"><summary>مشخصات و خلاصه جاری پرونده</summary><p>{client} · {base.age} · {base.occupation}</p><p>شناسه پرونده: {base.id.split('-').slice(0, 2).join('-')} · سوپروایزر: دکتر شعبانی</p>
      <p>«پرسیده نشد» با «پاسخ منفی» یکسان نیست. اطلاعات تازه فقط از گفت‌وگو و پرونده همان مراجع ثبت شود.</p>
      {editingProfile ? <form className="desk-form" onSubmit={e => { e.preventDefault(); change(d => ({ ...d, profiles: { ...d.profiles, [client]: [...(d.profiles[client] ?? []), { at: now(), values: profileDraft }] } })); setEditingProfile(false); }}>
        {Object.entries(profileLabels).map(([key, label]) => <label key={key}>{label}<textarea required maxLength={3000} value={profileDraft[key as keyof CaseProfile]} onChange={e => setProfile({ ...profileDraft, [key]: e.target.value })} /></label>)}
        <button className="primary-button">ذخیره خلاصه پرونده</button><button type="button" className="secondary-button" onClick={() => setEditingProfile(false)}>انصراف</button>
      </form> : <>{Object.entries(profileLabels).map(([key, label]) => <p key={key}><strong>{label}: </strong>{(profile ?? empty)[key as keyof CaseProfile]}</p>)}<button className="secondary-button" onClick={() => { setProfile(profile ?? empty); setEditingProfile(true); }}>تکمیل یا اصلاح خلاصه</button></>}
      {(desk.profiles[client]?.length ?? 0) > 0 && <details><summary>نسخه‌های خلاصه پرونده</summary>{desk.profiles[client].map((v, i) => <article key={i}><small>{new Date(v.at).toLocaleString('fa-IR')}</small>{Object.entries(profileLabels).map(([key, label]) => <p key={key}>{label}: {v.values[key as keyof CaseProfile]}</p>)}</article>)}</details>}
    </details>
    <h3>یادداشت‌های تکمیلی و پیگیری</h3>
    {desk.addenda.filter(n => n.client === client).map(n => <article className="desk-card" key={n.id}><strong>{n.encounterId === 'followup' ? 'یادداشت پیگیری' : `جلسه ${probationEncounters.find(e => e.id === n.encounterId)?.session}`}</strong><p>{n.revisions.at(-1)?.text}</p><small>{new Date(n.revisions.at(-1)!.at).toLocaleString('fa-IR')}</small><button className="secondary-button" onClick={() => { setEditing(n.id); setEncounter(n.encounterId); setText(n.revisions.at(-1)!.text); }}>ویرایش یادداشت تکمیلی</button>{n.revisions.length > 1 && <details><summary>سابقه اصلاحات</summary>{n.revisions.map((v, i) => <p key={i}>نسخه {i + 1} · {new Date(v.at).toLocaleString('fa-IR')}<br />{v.text}</p>)}</details>}</article>)}
    <form className="desk-form" onSubmit={e => { e.preventDefault(); if (!text.trim()) return; change(d => ({ ...d, addenda: editingId ? d.addenda.map(n => n.id === editingId ? { ...n, revisions: [...n.revisions, { at: now(), text: text.trim() }] } : n) : [...d.addenda, { id: uid(), client, encounterId, revisions: [{ at: now(), text: text.trim() }] }] })); setText(''); setEditing(null); }}>
      <label>یادداشت برای<select value={encounterId} disabled={!!editingId} onChange={e => setEncounter(e.target.value)}><option value="followup">پیگیری خارج از جلسه</option>{sessions.map(e => <option value={e.id} key={e.id}>جلسه {e.session} · روز {e.day}</option>)}</select></label>
      <label>{editingId ? 'اصلاح متن یادداشت' : 'یادداشت تازه'}<textarea required maxLength={6000} value={text} onChange={e => setText(e.target.value)} placeholder="چه اتفاقی افتاد و قدم بعد چیست؟" /></label>
      <div className="desk-actions"><button className="primary-button" disabled={!text.trim()}>{editingId ? 'ذخیره نسخه اصلاحی' : 'افزودن یادداشت به پرونده'}</button>{editingId && <button type="button" className="secondary-button" onClick={() => { setEditing(null); setText(''); }}>انصراف</button>}</div>
    </form>
  </section>;
}
