import { useEffect, useState } from 'react';
import { useGameStore } from './state/useGameStore';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoEvidence } from './phaseTwoClinicalRuntime';
import { getKamranRecovery, kamranRecoveryAvailable, kamranRecoverySteps, makeKamranRecovery, KAMRAN_RECOVERY_KEY, KAMRAN_RECOVERY_DRAFT_KEY } from './phaseTwoKamranRecovery';

export function PhaseTwoKamranRecovery({ onClose }: { onClose: () => void }) {
  const state = useGameStore();
  const saved = getKamranRecovery(state.phaseTwoAttempts, state.phaseTwoSupervisions, state.desk.quickNotes);
  const draft = (() => { try { const v = JSON.parse(state.desk.quickNotes[KAMRAN_RECOVERY_DRAFT_KEY] ?? 'null'); return v?.version === 1 && Number.isInteger(v.step) && v.step >= 0 && v.step <= 4 && Array.isArray(v.answers) && v.answers.length === 4 && v.answers.every((a: unknown) => a === -1 || a === 0 || a === 1) && typeof v.note === 'string' ? v as { step:number; answers:number[]; note:string } : null; } catch { return null; } })();
  const [step, setStep] = useState(saved ? 4 : draft?.step ?? 0);
  const [answers, setAnswers] = useState<number[]>(saved?.steps ?? draft?.answers ?? [-1,-1,-1,-1]);
  const [note, setNote] = useState(saved?.note ?? draft?.note ?? '');
  const payload = JSON.stringify({ version:1, step, answers, note });
  useEffect(() => {
    if (saved || getKamranRecovery(useGameStore.getState().phaseTwoAttempts, useGameStore.getState().phaseTwoSupervisions, useGameStore.getState().desk.quickNotes)) return;
    if (useGameStore.getState().desk.quickNotes[KAMRAN_RECOVERY_DRAFT_KEY] === payload) return;
    state.changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [KAMRAN_RECOVERY_DRAFT_KEY]: payload } }));
  }, [payload, saved, state.changeDesk]);
  if (!kamranRecoveryAvailable(state.phaseTwoAttempts, state.phaseTwoSupervisions)) return <main className="p2-nil-record"><h1>مرور حمایتی پس از سوپرویژن هفته چهارم در دسترس است</h1><button onClick={onClose}>بازگشت به میز کار</button></main>;
  const issueRows = phaseTwoEncounters.filter(e => e.client === 'کامران').flatMap(e => phaseTwoEvidence(e,state.phaseTwoAttempts.find(a => a.encounterId === e.id))).filter(r => !r.choice.preferred);
  const current = kamranRecoverySteps[step];
  const gender = state.avatarDraft.gender === 'man' ? 'man' : 'woman';
  return <main className="p2-doctor-scene" style={{ backgroundImage:`url(./visuals/interview-dr-shabani-player-${gender}-v1.png)` }}><aside className="p2-doctor-name">دکتر محسن شعبانی<small>مرور حمایتی انتقال کامران</small></aside><section className="p2-doctor-panel"><button className="text-button" onClick={onClose}>ذخیره و بازگشت به میز کار</button><div className="document-kicker">اقدام تازه پس از جلسه؛ سابقه قبلی حفظ می‌شود</div><h1>{saved ? 'ادامه کامران با مسئول و وقت مشخص ثبت شد' : 'ابهام انتقال را همین‌جا پیگیری کنیم'}</h1><p>این تماس‌ها برای اصلاح و هماهنگی‌اند؛ جلسه درمان تازه یا موفقیت درمان ثبت نمی‌کنند. پاسخ‌های قبلی بازنویسی نمی‌شوند.</p><details><summary>{issueRows.length} تصمیم قبلی نیازمند مرور</summary>{issueRows.map(r => <article key={r.node.id}><p><b>مراجع:</b> {r.node.clientLine}</p><p><b>انتخاب شما:</b> {r.choice.text}</p><p><b>پاسخ واقعی:</b> {r.choice.response}</p><p><b>دلیل و پیشنهاد دکتر شعبانی:</b> {r.choice.feedback}</p></article>)}</details>
  {current ? <><h2>{current.speaker}</h2><p className="p2-doctor-quote">{current.question}</p><div className="p2-supervision-choices">{[...(step % 2 ? [1,0] : [0,1])].map(i => <button key={i} className={answers[step] === i ? 'selected' : ''} onClick={() => setAnswers(old => old.map((a,j) => j === step ? i : a))}>{current.options[i]}</button>)}</div>{answers[step] >= 0 && <aside className="p2-supervisor-response"><p>{answers[step] === 0 ? current.reply : current.correction}</p></aside>}<button className="primary-button" disabled={answers[step] !== 0} onClick={() => setStep(n => n+1)}>این اقدام تازه را ثبت و ادامه می‌دهم</button></> : <><h2>یادداشت پیگیری تازه</h2><p>چه چیزی نسبت به تصمیم قبلی اصلاح شد؟ رضایت امروز، گیرنده، مسئول و وقت بعد را با زبان خودت بنویس.</p><textarea rows={6} disabled={Boolean(saved)} value={note} onChange={e => setNote(e.target.value)} /><p><b>مسئول:</b> دکتر محسن شعبانی · <b>وقت پذیرفته‌شده:</b> نخستین روز کاری ماه سوم، ساعت۱۰؛ هنوز برگزار نشده.</p>{saved ? <><p>ثبت‌شده در {new Date(saved.at).toLocaleString('fa-IR')}؛ رضایت و هماهنگی امروز به گذشته نسبت داده نشده‌اند.</p><button className="primary-button" onClick={onClose}>بازگشت به پرونده‌ها</button></> : <button className="primary-button" disabled={note.trim().length < 20} onClick={() => { const r=makeKamranRecovery(state.phaseTwoAttempts,state.phaseTwoSupervisions,answers,note); if(!r)return; state.changeDesk(d=>{const notes: Record<string,string>={...d.quickNotes,[KAMRAN_RECOVERY_KEY]:JSON.stringify(r)};delete notes[KAMRAN_RECOVERY_DRAFT_KEY];return {...d,quickNotes:notes};}); onClose(); }}>ثبت مرور حمایتی و حفظ سابقه قبلی</button>}</>}
  </section></main>;
}
