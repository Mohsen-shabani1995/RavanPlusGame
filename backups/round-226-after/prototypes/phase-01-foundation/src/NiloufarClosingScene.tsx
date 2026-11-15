import { useState } from 'react';
import { useGameStore } from './state/useGameStore';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoEvidence } from './phaseTwoClinicalRuntime';
import { latestRecord } from './deskModel';
import {
  getNiloufarClosure, makeNiloufarPreclosing, niloufarClosingDialogue, niloufarClosingEligible,
  niloufarEvidenceSignature, niloufarHasUnresolvedSafety, niloufarPreclosingReady, niloufarPriorReviewAvailable,
  NILOUFAR_CLOSING_KEY, NILOUFAR_FINAL_ID, NILOUFAR_PRE_KEY, type NiloufarClosureRecord
} from './phaseTwoNiloufarClosure';
import './phaseTwoNiloufarClosure.css';

export function PhaseTwoNiloufarClosure({ mode, onClose, onContinue }: { mode: 'prepare' | 'summary'; onClose: () => void; onContinue: () => void }) {
  const state = useGameStore();
  const [reviewed, setReviewed] = useState(false);
  const [outcome, setOutcome] = useState<'limited-ending' | 'continue-care' | null>(null);
  const [note, setNote] = useState('');
  const final = state.phaseTwoAttempts.find(a => a.encounterId === NILOUFAR_FINAL_ID);
  const preReady = niloufarPreclosingReady(state.phaseTwoAttempts, state.desk.quickNotes);
  const eligible = niloufarClosingEligible(state.phaseTwoAttempts, state.desk.quickNotes);
  const safetyHold = niloufarHasUnresolvedSafety(state.phaseTwoAttempts);
  const historical = Boolean(final && !preReady);
  const saved = getNiloufarClosure(state.phaseTwoAttempts, state.desk.quickNotes);
  const rows = phaseTwoEncounters.filter(e => e.client === 'نیلوفر' && (mode === 'summary' || e.id !== NILOUFAR_FINAL_ID)).flatMap(e => {
    const attempt = state.phaseTwoAttempts.find(a => a.encounterId === e.id);
    return attempt ? [{ e, attempt, record: attempt.record, revisedRecord: latestRecord(state.desk, e.id, attempt.record), evidence: phaseTwoEvidence(e, attempt) }] : [];
  });
  const latest = rows.at(-1);
  const selectedDialogue = outcome ? niloufarClosingDialogue[outcome] : null;
  const canPrepare = !final && niloufarPriorReviewAvailable(state.phaseTwoAttempts);
  const prepare = () => {
    const record = makeNiloufarPreclosing(state.phaseTwoAttempts);
    if (!reviewed || !record) return;
    state.changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [NILOUFAR_PRE_KEY]: JSON.stringify(record) } }));
    onContinue();
  };
  const finish = () => {
    if (!final || !preReady || safetyHold || !outcome || !selectedDialogue || (outcome === 'limited-ending' && !eligible)) return;
    const pre = JSON.parse(state.desk.quickNotes[NILOUFAR_PRE_KEY]);
    const record: NiloufarClosureRecord = { version: 1, contactId: NILOUFAR_FINAL_ID, outcome, at: new Date().toISOString(),
      evidenceSignature: niloufarEvidenceSignature(state.phaseTwoAttempts, true), preclosingAt: pre.at,
      therapistLine: selectedDialogue.therapistLine, patientReply: selectedDialogue.patientReply, note: note.trim() };
    state.changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [NILOUFAR_CLOSING_KEY]: JSON.stringify(record) } }));
    onContinue();
  };
  const gender = state.avatarDraft.gender === 'man' ? 'man' : 'woman';
  const scene = mode === 'prepare' ? `./visuals/interview-dr-shabani-player-${gender}-v1.png` : `./visuals/clinical-session-clean-player-${gender}-v1.png`;
  return <main className={`p2-closure-page p2-closure-${mode}`} style={{backgroundImage: `url(${scene})`}}>
    <header><div><small>پرونده نیلوفر · تماس هفتم</small><h1>{mode === 'prepare' ? 'پیش از جلسه جمع‌بندی با نیلوفر' : 'پایان همین تماس؛ جمع‌بندی با نیلوفر'}</h1></div><button className="secondary-button" onClick={onClose}>بازگشت به میز کار</button></header>
    <section className="p2-closure-intro">
      <h2>{mode === 'prepare' ? 'مرور آمادگی با دکتر شعبانی' : 'آنچه در این مسیر تغییر کرده است'}</h2>
      <p>{mode === 'prepare' ? 'دکتر شعبانی: «قبل از جلسه هفتم، شواهد چند جلسه و نیازهای باقی را مرور کنیم. اجازه داریم درباره پایان هدف محدود گفت‌وگو کنیم؛ تصمیم قطعی بعد از شنیدن وضعیت امروز و نظر خود نیلوفر گرفته می‌شود.»' : 'این جمع‌بندی ادامه تماس هفتم است؛ جلسه تازه و هزینه تازه‌ای ایجاد نمی‌کند. بهبود را از گفته‌های واقعی همین اجرا مرور می‌کنیم؛ پایان هدف محدود به معنی رفع همه نگرانی‌ها نیست.'}</p>
      {safetyHold && <p role="alert">پایان فعلاً متوقف است: یک موضوع فوری روشن‌نشده در سابقه وجود دارد. ابتدا دکتر شعبانی باید رسیدگی و مسئول پیگیری را مشخص کند؛ پیام پایان ارسال نمی‌شود.</p>}
      {historical && <p className="p2-data-notice">این تماس در نسخه قبلی ثبت شده و مرورِ قبل از جلسه در سابقه آن نیست. متن تاریخی محفوظ است؛ از گذشته تأیید جدید نمی‌سازیم. وضعیت پایان نیازمند پیگیری مرکز است.</p>}
      {!final && !canPrepare && !safetyHold && <p role="status">برای این مرور، یادداشت و گفت‌وگوی ثبت‌شده هر دو تماس قبلی لازم است؛ اطلاعات ناقص را پایان موفق حساب نمی‌کنیم.</p>}
    </section>
    {mode === 'summary' && latest?.e.id === NILOUFAR_FINAL_ID && <section className="p2-closure-change"><h2>تغییرها، نیاز باقی و برنامه بازگشت</h2><p>گزارش خود نیلوفر در همین تماس؛ شواهد را همراه محدودیتشان می‌خوانیم:</p>{['OPENING','K1','HEALTH','TEACH'].map(suffix => { const row=latest.evidence.find(r=>r.node.id.endsWith('-'+suffix)); return row ? <p key={suffix}><b>{row.node.title}:</b> «{row.node.clientLine}»<br/><b>پاسخی که در این اجرا شنیدی:</b> «{row.choice.response}»</p> : null; })}</section>}
    <section className="p2-closure-history"><h2>گفته‌های مراجع و یادداشت‌های همین اجرا</h2>{rows.map(({ e, record, revisedRecord, evidence }) => <details key={e.id} open={e.id === latest?.e.id}><summary>تماس {e.session} · {e.goalSuggestion}</summary><p><b>یادداشت هنگام ثبت جلسه:</b> {record.clientReport}</p><p><b>نیاز باقی یا نامعلوم:</b> {record.unknowns}</p><p><b>برنامه ثبت‌شده:</b> {record.nextPlan}</p>{JSON.stringify(record) !== JSON.stringify(revisedRecord) && <details><summary>اصلاحات بعدی یادداشت</summary><p>{revisedRecord.clientReport}</p><p>{revisedRecord.unknowns}</p><p>{revisedRecord.nextPlan}</p><small>این اصلاحات جدا از ثبت اولیه‌اند. تصمیم تاریخی بر گفت‌وگوی ثبت‌شده استوار است؛ نوشتن یادداشت تازه به‌تنهایی اطلاعات نگفته یا توافق جدید ایجاد نمی‌کند.</small></details>}<details><summary>نمونه‌های مستقیم از گفت‌وگو</summary>{evidence.filter(r => /-(OPENING|K[1-4]|HEALTH|SAFETY|MEASURE|CONSENT|TEACH|CLOSE)$/.test(r.node.id)).map(r => <p key={r.node.id}><b>{r.node.title}:</b> «{r.node.clientLine}»<br/><b>پاسخ به سؤال تو:</b> «{r.choice.response}»</p>)}</details></details>)}</section>
    {mode === 'prepare' ? <section className="p2-closure-actions"><p>اگر در جلسه روشن شد هدف هنوز محقق نشده، نیاز تازه‌ای هست یا نیلوفر پایان را نمی‌خواهد، پرونده فعال می‌ماند. بازیکن به‌تنهایی انتقال پذیرفته‌شده یا وقت قطعی نمی‌سازد.</p><label><input type="checkbox" checked={reviewed} onChange={e => setReviewed(e.target.checked)} /> روند، نیازهای باقی و شرط تصمیم مشترک را مرور کردم.</label><button className="primary-button" disabled={!canPrepare || !reviewed} onClick={prepare}>ثبت مرور شعبانی و ورود به جلسه جمع‌بندی</button></section> : saved ? <section className="p2-closure-result"><h2>{saved.outcome === 'limited-ending' ? 'پایان توافقی همین هدف محدود ثبت شد' : 'پرونده برای ادامه حمایت فعال ماند'}</h2><p><b>گفت‌وگوی پایانی درمانگر:</b> {saved.therapistLine}</p><p><b>نیلوفر:</b> {saved.patientReply}</p>{saved.note && <p><b>یادداشت تکمیلی تو:</b> {saved.note}</p>}<p>{saved.outcome === 'limited-ending' ? 'مراجعه عادی دیگری برای این هدف در ادامه ماه تنظیم نشده؛ سابقه حذف نشده و راه تماس برای ارزیابی دوباره باز است.' : 'مرکز روان پلاس و دکتر شعبانی مسئول هماهنگی ادامه‌اند. زمان و دریافت‌کننده هنوز قطعی ثبت نشده‌اند.'}</p><button className="primary-button" onClick={onContinue}>خلاصه را خواندم؛ بازگشت به برنامه</button></section> : final && preReady && !safetyHold ? <section className="p2-closure-actions"><h2>جمع‌بندی را با خود نیلوفر روشن کن</h2><p>{eligible ? 'داده‌های لازم برای طرح پایان هدف محدود در این اجرا ثبت شده‌اند. می‌توانی پایان محدود یا ادامه حمایت را با مراجع مطرح کنی.' : 'بخشی از شواهد، رضایت یا برنامه بازگشت در این اجرا کامل نیست؛ پایان قطعی مجاز نیست. پیشنهاد ادامه حمایت را با مراجع روشن کن.'}</p><button className="primary-button" disabled={!eligible} onClick={() => setOutcome('limited-ending')}>پیشنهاد پایان همین هدف محدود</button><button className="secondary-button" onClick={() => setOutcome('continue-care')}>پیشنهاد ادامه حمایت با مرکز</button>{selectedDialogue && <article className="p2-closure-dialogue"><p><b>درمانگر:</b> {selectedDialogue.therapistLine}</p><p><b>نیلوفر:</b> {selectedDialogue.patientReply}</p><label>یادداشت تکمیلی من برای پرونده<textarea value={note} onChange={e => setNote(e.target.value)} placeholder="نکته‌ای از همین جمع‌بندی که لازم است در پرونده بماند…" /></label><button className="primary-button" onClick={finish}>پاسخ نیلوفر را خواندم؛ ثبت جمع‌بندی مشترک</button></article>}</section> : <button className="primary-button" onClick={onClose}>بازگشت به پرونده‌ها و برنامه</button>}
  </main>;
}

