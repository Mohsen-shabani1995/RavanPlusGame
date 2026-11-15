import { useEffect, useMemo, useState } from 'react';
import { shuffledIndices } from './clinicalRuntime';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoEvidence, caseReviewReady, phaseTwoLatestAgreement } from './phaseTwoClinicalRuntime';
import { useGameStore } from './state/useGameStore';
import { phaseTwoDispositionForDesk } from './phaseTwoDispositionForDesk';
import { getNiloufarClosure } from './phaseTwoNiloufarClosure';
import { latestRecord } from './deskModel';
import { phaseTwoCarePaths } from './phaseTwoCarePaths.generated';
import { supervisionPlans, monthClinicalLearning } from './phaseTwoSupervisionPlans';
import { legacySupervisionCoaching } from './phaseTwoSupervisionLegacy.round217';
import { farhadSupervisionRound224 } from './phaseTwoFarhad.round224';

// Legacy export for source inspectors; the active authored plan also includes
// formulation, three alternatives and the next clinical review target.
export const coaching: Record<string, [string,string,string,string]> = Object.fromEntries(
  Object.entries(supervisionPlans).map(([key,p]) => [key, [p.question,p.options[0],p.options[1],p.advice]])
);

type SupervisionDraft = { revision: string; nodeIds: string[]; answers: number[]; index: number; goal: string };
function readSupervisionDraft(raw: string | undefined, nodeIds: string[]): SupervisionDraft | undefined {
  try {
    const draft = JSON.parse(raw ?? 'null') as SupervisionDraft | null;
    if (!draft || !['r218','r223','r224'].includes(draft.revision) || !Array.isArray(draft.nodeIds) ||
      JSON.stringify(draft.nodeIds) !== JSON.stringify(nodeIds) || !Array.isArray(draft.answers) ||
      draft.answers.length !== nodeIds.length || !draft.answers.every(a => Number.isInteger(a) && a >= -1 && a <= 2) ||
      !Number.isInteger(draft.index) || draft.index < 0 || draft.index > nodeIds.length || typeof draft.goal !== 'string') return;
    return draft;
  } catch { return; }
}

export function PhaseTwoSupervision({ week, onClose }: { week: number; onClose: () => void }) {
  const state = useGameStore();
  const sessions = phaseTwoEncounters.filter(e => e.week === week);
  const saved = state.phaseTwoSupervisions.find(s => s.week === week);
  const storedRevision = state.desk.quickNotes[`p2-supervision-w${week}-revision`];
  const legacy = Boolean(saved && !['r218','r223','r224'].includes(storedRevision));
  const draftRevision = (() => { try { const v = JSON.parse(state.desk.quickNotes[`p2-supervision-w${week}-draft`] ?? 'null')?.revision; return ['r218','r223','r224'].includes(v) ? v : undefined; } catch { return undefined; } })();
  const hasCurrentFarhad = sessions.some(e => state.phaseTwoAttempts.some(a => a.encounterId === e.id && a.nodeIds?.some(id => /^R22[46]-FAR/.test(id))));
  const revision = saved ? storedRevision : draftRevision ?? (hasCurrentFarhad ? 'r224' : 'r223');
  const nodes = sessions.map(e => {
    const attempt = state.phaseTwoAttempts.find(a => a.encounterId === e.id);
    const current = revision === 'r224' && attempt?.nodeIds?.some(id => /^R22[46]-FAR/.test(id)) ? farhadSupervisionRound224[e.dialogueKey!] ?? supervisionPlans[e.dialogueKey!] : supervisionPlans[e.dialogueKey!]; const old = legacySupervisionCoaching[e.dialogueKey!];
    const agreement = phaseTwoLatestAgreement(e.client, attempt ? [attempt] : []);
    const incomplete = ['r223','r224'].includes(revision) && attempt?.nodeIds?.some(id => /^(R223-|R224-FAR|R226-)/.test(id)) && (agreement?.status !== 'agreed' || Boolean(attempt.phaseTwoContext?.previousEncounterId && attempt.phaseTwoContext.previousPlan !== 'agreed'));
    const adapted = incomplete ? {
      ...current,
      formulation: `${current.formulation} در این اجرا، توافق یا داده برنامه قبلی کامل نبود. بهبود، انجام تمرین یا نتیجه نمره را از متن نمونه فرض نمی‌کنیم؛ گفته‌های واقعی پایین مبنای تصمیم‌اند.`,
      question: `در مسیر واقعی ${e.client}، بخشی از توافق یا اطلاعات برنامه قبلی روشن نبود. قدم بعد را چگونه تنظیم می‌کنی؟`,
      options: [`ابهام را با خود ${e.client} روشن می‌کنم؛ حال فعلی، هدف و مانع را مرور و فقط با رضایت او قدم مشخص انتخاب می‌کنم.`, 'همان تمرین نمونه را پذیرفته و موفق فرض می‌کنم و برنامه را سخت‌تر می‌کنم.', 'چون توافق کامل نشد، پرونده را بدون پیگیری می‌بندم.'] as [string,string,string],
      advice: `اول گفته و انتخاب واقعی مراجع را از پیشنهاد درمانگر جدا کن. ${monthClinicalLearning[e.client].reasoning} طرح قابل گفت‌وگو این است: ${agreement?.plan ?? ''}؛ پیشنهاد من رضایت تازه مراجع یا انجام تمرین را ایجاد نمی‌کند.`,
      followUp: 'جلسه بعد با مرور حال این فاصله و ابهام برنامه آغاز شود؛ اگر قدمی واقعاً پذیرفته شد، نتیجه و مانع آن را بشنو. در نبود داده، نتیجه درمان را نامعلوم ثبت کن.'
    } : current;
    return { e, id: `SUP-${e.id}`, plan: legacy ? { ...current, question: old[0], options: [old[1],old[2],''], advice: old[3] } : adapted };
  });
  const draftKey = `p2-supervision-w${week}-draft`;
  const draft = saved ? undefined : readSupervisionDraft(state.desk.quickNotes[draftKey], nodes.map(n => n.id));
  const [index, setIndex] = useState(draft?.index ?? 0);
  const [answers, setAnswers] = useState<number[]>(draft?.answers ?? nodes.map(n => { const i = saved?.nodeIds?.indexOf(n.id) ?? -1; return i < 0 ? -1 : saved!.choices[i] ?? -1; }));
  const [goal, setGoal] = useState(saved?.growthGoal ?? draft?.goal ?? state.desk.quickNotes[`p2-supervision-w${week}-growth`] ?? '');
  const [noted, setNoted] = useState(false);
  const draftPayload = JSON.stringify({ revision, nodeIds: nodes.map(n => n.id), answers, index, goal });
  const changeDesk = state.changeDesk;
  useEffect(() => {
    if (saved || useGameStore.getState().phaseTwoSupervisions.some(item => item.week === week)) return;
    if (useGameStore.getState().desk.quickNotes[draftKey] === draftPayload) return;
    changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [draftKey]: draftPayload } }));
  }, [week, saved, draftKey, draftPayload, changeDesk]);
  const orders = useMemo(() => nodes.map(() => shuffledIndices(legacy ? 2 : 3)), [week, legacy]);
  const item = nodes[index];
  const answer = answers[index];
  const rows = item ? phaseTwoEvidence(item.e, state.phaseTwoAttempts.find(a => a.encounterId === item.e.id)) : [];
  const attempt = item ? state.phaseTwoAttempts.find(a => a.encounterId === item.e.id) : undefined;
  const record = item && attempt ? latestRecord(state.desk, item.e.id, attempt.record) : null;
  // Include repaired choices too: clarification does not erase the original decision.
  const reviewDecisions = rows.filter(r => !r.choice.preferred);
  const example = rows.find(r => /-K/.test(r.node.id)) ?? rows[0];
  const nilClosure = getNiloufarClosure(state.phaseTwoAttempts, state.desk.quickNotes);
  const noteKey = item ? `p2-supervision-w${week}-${item.e.caseId}` : '';
  const caseNote = state.desk.quickNotes[noteKey] ?? '';
  const setCaseNote = (text: string) => state.changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [noteKey]: text } }));
  const learningKey=item?`p2-learning-w${week}-${item.e.caseId}`:'';
  const learningNote=state.desk.quickNotes[learningKey]??'';
  const setLearningNote=(text:string)=>state.changeDesk(d=>({...d,quickNotes:{...d.quickNotes,[learningKey]:text}}));
  const hasCaseNotes = nodes.every(n => (state.desk.quickNotes[`p2-supervision-w${week}-${n.e.caseId}`] ?? '').trim().length >= 20);
  const ready = nodes.every((_, i) => answers[i] >= 0) && hasCaseNotes && goal.trim().length >= 20 && noted;
  const gender = state.avatarDraft.gender === 'man' ? 'man' : 'woman';
  const close = () => { state.changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [`p2-supervision-w${week}-growth`]: goal } })); onClose(); };
  return <main className="p2-doctor-scene" style={{ backgroundImage: `url(./visuals/interview-dr-shabani-player-${gender}-v1.png)` }}><aside className="p2-doctor-name">دکتر محسن شعبانی<small>سوپرویژن هفته {week}</small></aside><section className="p2-doctor-panel"><button className="text-button" onClick={close}>بازگشت به میز کار</button><div className="document-kicker">سوپرویژن هفتگی · فهم مراجع، تصمیم درمانی و برنامه بعد</div>
    {legacy && <p className="p2-data-notice">این سوپرویژن قبلاً با متن نسخه پیشین ثبت شده؛ پرسش و انتخاب تاریخی حفظ می‌شوند. راهنمای ادامه و یادداشت‌های تازه جدا از آن قابل مرورند.</p>}{item ? <><h1>{item.e.client} · مرور مسیر تا جلسه {item.e.session}</h1>
      <p className="p2-doctor-quote">دکتر شعبانی: «{item.plan.formulation} حالا ببینیم آنچه در پرونده تو ثبت شده، کدام بخش این برداشت را تأیید یا ناقص می‌کند.»</p>
      <p><b>هدف درمان:</b> {phaseTwoCarePaths[item.e.caseId]?.purpose}</p>
      {record ? <details open><summary>داده ثبت‌شده همین بازیکن</summary><p><b>گزارش مراجع:</b> {record.clientReport}</p><p><b>برداشت موقت تو:</b> {record.provisionalUnderstanding}</p><p><b>نیاز به روشن‌سازی:</b> {record.unknowns}</p><p><b>برنامه ثبت‌شده:</b> {record.nextPlan}</p><small>این نوشته، یادداشت بازیکن است؛ اگر با گفت‌وگو همخوان نیست، در پرونده با دلیل اصلاحش کن.</small></details> : <p>یادداشت این جلسه موجود نیست؛ پیش از نتیجه‌گیری باید این نقص را با کمک من روشن کنیم.</p>}
      {reviewDecisions.length > 0 ? <section className="p2-all-decisions-review" aria-label="همه تصمیم‌های نیازمند مرور">
        <h2>{reviewDecisions.length.toLocaleString('fa-IR')} تصمیم نیازمند مرور</h2>
        <p>تمام انتخاب‌های نیازمند بررسی این جلسه اینجاست؛ هر مورد را باز کن تا پاسخ خودت، دلیل اصلاح و پیشنهاد دکتر شعبانی را ببینی.</p>
        {reviewDecisions.map((row, reviewIndex) => {
          const suggested = row.node.choices.find(choice => choice.preferred);
          return <details key={row.node.id} data-review-node={row.node.id} data-repaired={row.repaired ? 'true' : 'false'}>
            <summary>{(reviewIndex + 1).toLocaleString('fa-IR')}. {row.node.title} · {row.repaired ? 'در جلسه روشن‌سازی شد؛ مرور یادگیری' : 'نیازمند مرور و پیگیری'}</summary>
            <p><b>گفته مراجع:</b> {row.node.clientLine}</p>
            <p><b>سؤال یا پاسخ انتخاب‌شده تو:</b> {row.choice.text}</p>
            <p><b>پاسخی که واقعاً شنیدی:</b> {row.choice.response}</p>
            <p className="p2-review-reason"><b>دکتر شعبانی — دلیل اصلاح:</b> {row.choice.feedback}</p>
            {suggested && <p className="p2-review-alternative"><b>پاسخ پیشنهادی برای چنین موقعیتی:</b> {suggested.text}</p>}
            {row.repaired && suggested ? <><p><b>پس از روشن‌سازی در همان جلسه شنیدی:</b> {suggested.response}</p><p>انتخاب اول و روشن‌سازی هر دو در سابقه باقی‌اند؛ در ادامه، کاربرد مستقل این مهارت را دنبال می‌کنیم.</p></> : <p>پاسخ پیشنهادی آموزش سوپرویژن است؛ آن را حرف گفته‌شده در جلسه حساب نمی‌کنیم و پاسخ احتمالی مراجع را به پرونده اضافه نمی‌کنیم.</p>}
          </details>;
        })}
      </section> : example && <details className="p2-good-decision"><summary>یک نمونه از تصمیم مناسب تو</summary><p><b>مراجع:</b> {example.node.clientLine}</p><p><b>پاسخ تو:</b> {example.choice.text}</p><p><b>آنچه شنیدی:</b> {example.choice.response}</p><p><b>دکتر شعبانی:</b> {example.choice.feedback}</p><p>این تصمیم به فهم مسئله کمک کرده؛ نتیجه درمان را در طول زمان بررسی می‌کنیم.</p></details>}
      {item.e.dialogueKey === 'NIL7' && <aside className="p2-data-notice"><b>مرور تصمیم جلسه هفتم، نه تصمیم‌گیری به‌جای نیلوفر</b><p>{nilClosure?.outcome === 'limited-ending' ? 'جمع‌بندی مشترک با نیلوفر ثبت شده است؛ اکنون کیفیت استدلال، ثبت و برنامه بازگشت را بررسی می‌کنیم.' : 'توافق پایان معتبر ثبت نشده است؛ پرونده باز و در پیگیری مرکز می‌ماند. انتخاب مناسب این سؤال به‌تنهایی آن را نمی‌بندد.'}</p></aside>}<h2>تصمیم درمانی برای ادامه</h2><p className="p2-doctor-quote">{item.plan.question}</p><div className="p2-supervision-choices">{orders[index].map(i => <button key={i} disabled={Boolean(saved)} className={answer === i ? 'selected' : ''} onClick={() => { setAnswers(old => { const out = [...old]; out[index] = i; return out; }); setNoted(false); }}>{item.plan.options[i]}</button>)}</div>
      {answer >= 0 && <aside className={`p2-supervisor-response ${answer === 0 ? 'preferred' : 'repair'}`}><b>دکتر شعبانی</b><p>{answer === 0 ? 'این جهت برای ادامه مناسب است. ' : 'این انتخاب بخشی از مسئله را نادیده می‌گیرد؛ پیشنهاد من این است: '}{item.plan.advice}</p><p><b>جلسه بعد دنبال کن:</b> {item.plan.followUp}</p>{answer !== 0 && <p><b>طرح پیشنهادی:</b> {item.plan.options[0]}</p>}{answer === 0 && ['NIL7','KAM2'].includes(item.e.dialogueKey!) && <p>{caseReviewReady(item.e.client, state.phaseTwoAttempts) ? item.e.client === 'نیلوفر' ? nilClosure?.outcome === 'limited-ending' ? 'پایان هدف محدود در جمع‌بندی مشترک ثبت شده؛ اینجا فقط کیفیت همان تصمیم و مسئولیت بازگشت را مرور می‌کنیم.' : 'پایان مشترک هنوز ثبت نشده است؛ برداشت مناسب تو در این سؤال جای توافق با نیلوفر را نمی‌گیرد. مرکز پیگیری را ادامه می‌دهد.' : 'خلاصه ضروری و رضایت کامران را مرور کردم و ادامه ارزیابی را می‌پذیرم. تا هماهنگی وقت بعد، مرکز مسئول پیگیری است.' : 'هنوز بخشی از داده یا توافق لازم در سابقه روشن نیست. پیش از قطعی‌کردن پایان یا انتقال، این موردها را با کمک من تکمیل کن.'}</p>}</aside>}
      {answer >= 0 && <label className="p2-supervision-note"><b>یادداشت خودت برای پرونده {item.e.client}</b><p>از راهنمایی امروز چه برداشتی داشتی و در جلسه بعد مشخصاً چه می‌کنی؟ این یادداشت با نام سوپرویژن هفته {week} به همین پرونده اضافه می‌شود.</p><textarea rows={5} value={caseNote} onChange={ev => setCaseNote(ev.target.value)} placeholder="برداشت من از مسئله مراجع… / کاری که باید روشن کنم… / قدم جلسه بعد…" /><small>{caseNote.trim().length < 20 ? 'حداقل یک جمله مشخص با زبان خودت بنویس.' : 'یادداشت در پرونده همین مراجع ذخیره شد.'} متن به‌صورت خودکار از نظر علمی نمره‌گذاری نمی‌شود.</small></label>}
      {answer>=0&&<section className="p2-supervision-note"><h3>یادگیری من در این پرونده</h3><p>خواندن بازخورد، اجرای اصلاح نیست. یک رفتار مشخص برای فرصت بعد بنویس؛ اگر هنوز فرصتی نداشتی، نتیجه را نامعلوم نگه دار.</p>{[1,2,3,4].filter(w=>w<week).map(w=>{const text=state.desk.quickNotes[`p2-learning-w${w}-${item.e.caseId}`];return text?<details key={w}><summary>اقدام قبلی من · هفته {w}</summary><p>{text}</p><p>برای بررسی اجرای این اقدام، پاسخ‌های واقعی همین هفته را با آن مقایسه کن؛ این متن به‌تنهایی تأیید تسلط نیست.</p></details>:null;})}<label>اقدام مشخص، فرصت بعد و چیزی که باید بررسی کنم<textarea aria-label={`اقدام یادگیری ${item.e.client}`} value={learningNote} onChange={ev=>setLearningNote(ev.target.value)} placeholder="در جلسه… به‌جای… این کار را انجام می‌دهم…؛ برای دیدن نتیجه به… توجه می‌کنم."/></label><p>فرصت‌های بعد: {phaseTwoEncounters.filter(e=>e.client===item.e.client&&e.session>item.e.session).map(e=>`جلسه ${e.session}`).join('، ')||'در این فصل جلسه دیگری ثبت نشده؛ این اقدام برای ادامه همراه پرونده می‌ماند.'}</p></section>}
      <div className="p2-inline-actions"><button className="secondary-button" disabled={index === 0} onClick={() => setIndex(i => i - 1)}>پرونده قبلی</button><button className="primary-button" disabled={(answer < 0 || caseNote.trim().length < 20) && !saved} onClick={() => setIndex(i => i + 1)}>{index + 1 === nodes.length ? 'جمع‌بندی و یادداشت رشد من' : 'پرونده بعدی'}</button></div>
    </> : <><h1>این هفته چه چیزی در کار خودت تغییر می‌دهی؟</h1><p className="p2-doctor-quote">دکتر شعبانی: «یادداشت هر مراجع در پرونده خودش قرار گرفت. اینجا درباره خودت بنویس: کدام مهارت را بهتر انجام دادی، کجا نیاز به تمرین داری و هفته بعد چطور آن را به کار می‌بری؟»</p><textarea rows={6} value={goal} disabled={Boolean(saved)} onChange={ev => setGoal(ev.target.value)} placeholder="در این هفته فهمیدم… / لازم است در مهارت… تمرین کنم / در جلسه… اقدام مشخص من این است…" /><label className="p2-review-confirm"><input type="checkbox" checked={noted} onChange={ev => setNoted(ev.target.checked)} />برنامه پرونده‌ها و یک اقدام مشخص برای رشد خودم را مرور کردم.</label><div className="p2-inline-actions"><button className="secondary-button" onClick={() => setIndex(nodes.length - 1)}>بازگشت به پرونده آخر</button>{saved ? <button className="primary-button" onClick={close}>بازگشت به میز کار</button> : <button className="primary-button" disabled={!ready} onClick={() => { state.completePhaseTwoSupervision({ week, nodeIds: nodes.map(n => n.id), choices: answers, growthGoal: goal }); state.changeDesk(d => { const quickNotes = { ...d.quickNotes, [`p2-supervision-w${week}-growth`]: goal, [`p2-supervision-w${week}-revision`]: revision }; delete quickNotes[draftKey]; return { ...d, quickNotes }; }); onClose(); }}>ثبت سوپرویژن و ادامه مسیر</button>}</div></>}
  </section></main>;
}

export function PhaseTwoMonthReview({ onClose }: { onClose: () => void }) {
  const state = useGameStore();
  const all = phaseTwoEncounters.flatMap(e => phaseTwoEvidence(e, state.phaseTwoAttempts.find(a => a.encounterId === e.id)));
  const good = all.filter(r => r.choice.preferred), gaps = all.filter(r => !r.choice.preferred);
  const [step, setStep] = useState(0);
  const draftKey = 'phase2-month-draft';
  const draft = state.phaseTwoMonthReviewCompleted ? undefined : (() => {
    try {
      const value: unknown = JSON.parse(state.desk.quickNotes[draftKey] ?? 'null');
      if (!value || typeof value !== 'object') return undefined;
      const candidate = value as { revision?: unknown; selected?: unknown; goal?: unknown };
      if (candidate.revision !== 1 || !Array.isArray(candidate.selected) || candidate.selected.length > 10000 ||
        !candidate.selected.every(id => typeof id === 'string') || typeof candidate.goal !== 'string') return undefined;
      return { selected: candidate.selected as string[], goal: candidate.goal };
    } catch { return undefined; }
  })();
  const [selected, setSelected] = useState<string[]>(draft?.selected ?? (state.desk.quickNotes['phase2-month-evidence'] ?? '').split('\n').filter(Boolean));
  const [goal, setGoal] = useState(draft?.goal ?? state.desk.quickNotes['phase2-month-growth'] ?? '');
  const [checked, setChecked] = useState(false);
  const draftPayload = JSON.stringify({ revision: 1, selected, goal });
  const changeDesk = state.changeDesk;
  useEffect(() => {
    if (state.phaseTwoMonthReviewCompleted || useGameStore.getState().phaseTwoMonthReviewCompleted) return;
    if (useGameStore.getState().desk.quickNotes[draftKey] === draftPayload) return;
    changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [draftKey]: draftPayload } }));
  }, [state.phaseTwoMonthReviewCompleted, changeDesk, draftPayload]);
  const cases = [...new Set(phaseTwoEncounters.map(e => e.client))];
  const domains = [...new Set(all.map(r => r.node.domain))];
  const growthNotes = [1,2,3,4].map(week => ({ week, text: state.phaseTwoSupervisions.find(s => s.week === week)?.growthGoal ?? state.desk.quickNotes[`p2-supervision-w${week}-growth`] })).filter(n => n.text);
  const byClient = cases.map(client => ({ client, rows: all.filter(r => r.encounter.client === client), learning: monthClinicalLearning[client] }));
  const gender = state.avatarDraft.gender === 'man' ? 'man' : 'woman';
  const latestFor = (client: string) => [...phaseTwoEncounters].reverse().find(e => e.client === client && state.phaseTwoAttempts.some(a => a.encounterId === e.id));
  const evidenceId = (e: typeof all[number]) => `${e.encounter.id}/${e.node.id}`;
  const selectable = [...good.filter(r => /-K\d$/.test(r.node.id)), ...good.filter(r => !/-K\d$/.test(r.node.id))];
  const enough = good.length >= 2 ? selected.length >= 2 : checked;
  return <main className="p2-doctor-scene p2-month-scene" style={{ backgroundImage: `url(./visuals/interview-dr-shabani-player-${gender}-v1.png)` }}><aside className="p2-doctor-name">دکتر محسن شعبانی<small>مرور عملکرد ماه دوم</small></aside><section className="p2-doctor-panel"><button className="text-button" onClick={onClose}>بازگشت به میز کار</button><div className="document-kicker">{['از کجا به اینجا رسیدی', 'نمونه‌های واقعی عملکرد', 'هفت پرونده؛ هفت مسیر', 'قدم بعدی تو'][step]}</div>
    {step === 0 && <><h1>{state.resumeDraft.fullName || 'همکار عزیز'}، این بار مسیر کارت را مرور کنیم</h1><p className="p2-doctor-quote">ماه اول شناختن نقش و مسئولیت بود؛ این ماه قرار بود مسیر درمان را دنبال کنی: تجربه جلسه قبل را بشنوی، برداشتت را با داده تازه بسنجی و قدم بعد را با خود مراجع انتخاب کنی. دو پرونده ادامه یافتند و پنج مراجع تازه، پنج مسئله متفاوت پیش روی تو گذاشتند. حالا براساس تصمیم‌هایی که واقعاً ثبت کرده‌ای کارنامه‌ات را با هم می‌خوانیم.</p><div className="p2-month-metrics"><span><strong>{state.phaseTwoAttempts.length}</strong><small>جلسه ثبت‌شده</small></span><span><strong>{state.phaseTwoSupervisions.length}</strong><small>مرور هفتگی</small></span><span><strong>{good.length.toLocaleString("fa-IR")} از {all.length.toLocaleString("fa-IR")}</strong><small>انتخاب مناسب از انتخاب‌های ثبت‌شده</small></span></div><p>این کارنامه نشان می‌دهد در کدام تصمیم‌های تمرینی جهت مناسبی انتخاب کرده‌ای و کجا به راهنمایی بیشتر نیاز داری؛ نمره انتخاب‌ها به‌تنهایی صلاحیت حرفه‌ای یا نتیجه درمان را ثابت نمی‌کند. پاسخ‌های قدیمی برای سؤال تازه امتیاز نمی‌گیرند.</p></>}
    {step === 1 && <><h1>درمانگر این ماه چه آموخته است؟</h1><p>برای هر مهارت، نمونه تصمیم خودت و محدودیتش را ببین. عنوان اختلال به‌تنهایی امتیاز نیست؛ پیوند نشانه، کارکرد، فرضیه و برنامه مهم است.</p><div className="p2-clinical-learning">{byClient.map(({ client, rows, learning }) => <details key={client}><summary>{client} · {learning.skill}</summary><p><b>منطق بالینی:</b> {learning.reasoning}</p><p><b>آنچه هنوز باید دنبال شود:</b> {learning.remaining}</p><p><b>شاهد همین اجرا:</b> {rows.filter(r => r.choice.preferred).length.toLocaleString("fa-IR")} تصمیم مناسب از {rows.length.toLocaleString("fa-IR")} تصمیم ثبت‌شده؛ {rows.filter(r => !r.choice.preferred).length.toLocaleString("fa-IR")} مورد برای مرور.</p>{rows.find(r => !r.choice.preferred) ? <p><b>اولویت تمرین:</b> {rows.find(r => !r.choice.preferred)!.choice.feedback}</p> : rows.length ? <p>در گزینه‌های این پرونده خطای مشخص ثبت نشده؛ کاربرد مستقل این مهارت در موقعیت تازه را ادامه می‌دهیم.</p> : <p>بدون سابقه کافی، ادعای یادگیری برای این پرونده ثبت نمی‌کنیم.</p>}</details>)}</div><h2>حوزه‌های تصمیم‌گیری تو</h2><div className="p2-domain-cards">{domains.map(d => { const rows = all.filter(r => r.node.domain === d), positives = rows.filter(r => r.choice.preferred); return <article key={d}><b>{d}</b><span>{positives.length} انتخاب مناسب از {rows.length} مشاهده</span><small>برای قضاوت پایدار، پیگیری در چند پرونده هم لازم است.</small></article>; })}</div><h2>دو نمونه رشدت را انتخاب کن</h2><div className="p2-growth-evidence">{selectable.map(r => <label key={evidenceId(r)}><input type="checkbox" checked={selected.includes(evidenceId(r))} onChange={ev => setSelected(old => ev.target.checked ? [...old, evidenceId(r)] : old.filter(x => x !== evidenceId(r)))} /><span><b>{r.encounter.client} · جلسه {r.encounter.session}</b>{r.choice.text}</span></label>)}</div>{good.length < 2 && <label><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />نمونه کافی برای ادعای رشد ندارم؛ با برنامه تمرین ادامه می‌دهم.</label>}<h2>نیازهای تمرین با مثال مشخص</h2>{gaps.length ? gaps.slice(0, 5).map(r => <details key={evidenceId(r)}><summary>{r.encounter.client} · جلسه {r.encounter.session} · {r.node.title}</summary><p><b>انتخاب:</b> {r.choice.text}</p><p><b>دکتر شعبانی:</b> {r.choice.feedback}</p><p>{r.repaired ? 'در جلسه روشن‌سازی شد؛ لازم است کاربرد مستقل آن بعداً مرور شود.' : 'این مورد به تمرین و پیگیری نیاز دارد.'}</p></details>) : <p>در انتخاب‌های ثبت‌شده خطای مشخصی دیده نشد؛ این هنوز جای مشاهده عملکرد واقعی و بررسی بالینی مستقل را نمی‌گیرد.</p>}</>}
    {step === 2 && <><h1>پایان ماه، وضعیت روشن هر هفت پرونده</h1><p>هر پرونده باید پاسخ سه پرسش را داشته باشد: اکنون کجاست؟ چه نیازی باقی مانده؟ چه کسی قدم بعد را پیگیری می‌کند؟ پیشرفت را با شواهد ثبت می‌کنیم و نتیجه نامعلوم را باز می‌گذاریم.</p>{cases.map(client => { const e = latestFor(client); const a = state.phaseTwoAttempts.find(a => a.encounterId === e?.id); const record = e && a ? latestRecord(state.desk, e.id, a.record) : null; const disposition = phaseTwoDispositionForDesk(client, state.phaseTwoAttempts, state.phaseTwoSupervisions, state.desk.quickNotes); return <details key={client} className="p2-handoff-case"><summary>{client} · {e ? `آخرین جلسه ${e.session}` : 'سابقه کافی نیست'}</summary><strong>{disposition.status}</strong><p>{disposition.detail}</p><p><b>مسئول:</b> {disposition.owner}</p>{record && <><b>برنامه ثبت‌شده همین بازیکن</b><p>{record.nextPlan}</p><b>موارد باز</b><p>{record.unknowns}</p></>}</details>; })}<p className="p2-data-notice">ختم درمان نیلوفر و انتقال کامران با امتیاز خودکار نمی‌شود؛ شواهد، رضایت و مسئولیت ادامه باید در پرونده روشن باشند.</p></>}
    {step === 3 && <><h1>از دانستن قدم‌ها، به انتخاب آگاهانه‌تر</h1><p>دکتر شعبانی: «پایان این ماه، خط پایان یادگیری تو نیست. حالا فرصت داری نشان بدهی وقتی نتیجه با انتظارمان فرق دارد، می‌توانی هم مراجع را بشنوی و هم طرح درمان را مسئولانه تنظیم کنی.»</p><h2>مسیر رشد خودت در این ماه</h2>{growthNotes.length ? growthNotes.map(n => <details key={n.week}><summary>یادداشت شخصی سوپرویژن هفته {n.week}</summary><p>{n.text}</p></details>) : <p>برای مرور رشد شخصی، یادداشت ثبت‌شده کافی موجود نیست.</p>}<p className="p2-doctor-quote">در ماه سوم نتیجه آزمایش روژان را می‌شنوی؛ آرش درباره ادامه زندگی در کنار دلتنگی و صبح‌های دشوارش برمی‌گردد. فرهاد می‌خواهد محدودیت رفت‌وآمدش کمتر شود و شیوا با تجربه واقعی برنامه خوابش می‌آید. مهین هنوز پرونده فعال و نیازهای باقی دارد؛ هر تصمیم بعدی از آنچه واقعاً رخ دهد آغاز می‌شود. گزارش‌ها و یادداشت‌های تو همراه همین پرونده‌ها به ماه بعد می‌روند.</p><p>{gaps.length ? 'برای شروع ماه بعد، روی نیازهای مشخصی که در این کارنامه دیدیم برنامه تمرین و حمایت نزدیک‌تر می‌چینیم.' : 'ماه بعد فرصت نشان‌دادن مهارت در موقعیت‌های تازه و پیچیده‌تر است.'}</p><label>هدف شخصی برای ماه بعد<textarea rows={4} value={goal} onChange={e => setGoal(e.target.value)} placeholder="یک مهارت، یک اقدام و یک پرونده برای مرور بعدی…" /></label><label className="p2-review-confirm"><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />وضعیت پرونده‌ها و موارد باز را مرور کردم.</label>{state.phaseTwoMonthReviewCompleted && <p role="status">کارنامه این ماه قبلاً ثبت شده؛ پرونده‌ها محفوظ‌اند.</p>}<p>در این نمونه، پیش‌نمایش فصل سوم آماده است؛ جلسه‌های اجرایی فصل سوم هنوز فعال نیستند.</p></>}
    <div className="p2-inline-actions"><button className="secondary-button" disabled={step === 0} onClick={() => setStep(s => s - 1)}>قبلی</button>{step < 3 ? <button className="primary-button" disabled={step === 1 && !enough} onClick={() => { setStep(s => s + 1); setChecked(false); }}>ادامه مرور</button> : <button className="primary-button" disabled={!checked || goal.trim().length < 10} onClick={() => { state.completePhaseTwoMonthReview(); state.changeDesk(d => { const quickNotes: Record<string, string> = { ...d.quickNotes, 'phase2-month-growth': goal, 'phase2-month-evidence': selected.join('\n'), 'phase2-month-handoff': JSON.stringify(cases.map(client => ({ client, ...phaseTwoDispositionForDesk(client, state.phaseTwoAttempts, state.phaseTwoSupervisions, state.desk.quickNotes), nextChapter: 3, appointment: 'coordination_pending' }))) }; delete quickNotes[draftKey]; return { ...d, quickNotes }; }); onClose(); }}>پایان ماه دوم · حفظ پرونده‌ها برای ادامه</button>}</div>
  </section></main>;
}
