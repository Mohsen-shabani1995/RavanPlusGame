import {ClinicalNoteSuggestion} from './ClinicalNoteSuggestion';
import { phaseTwoCarePaths } from './phaseTwoCarePaths.generated';
import { phaseTwoDayLabel } from "./phaseTwoCalendar";
import { useEffect, useMemo, useState } from "react";
import { shuffledIndices } from "./clinicalRuntime";
import { probationEncounters, type ProbationEncounterContent } from "./phaseOneData";
import { phaseTwoEncounters, type PhaseTwoEncounterContent } from "./phaseTwoData.generated";
import { useGameStore } from "./state/useGameStore";
import type { ClinicalNoteDraft, ProbationEncounterAttempt } from "./types";

import { phaseTwoChoices, phaseTwoDraft, phaseTwoEncounterForAnswers, phaseTwoContextAtEntry, isCurrentPhaseTwoEncounter } from "./phaseTwoClinicalRuntime";
import { phaseTwoAgreementFromChoices } from "./phaseTwoClinicalRuntime";
import { getNiloufarClosure } from "./phaseTwoNiloufarClosure";
import { PhaseTwoSession } from "./PhaseTwoSession";
import { PhaseTwoIntake } from "./PhaseTwoClientIntake";
import { latestRecord, reviseRecord } from "./deskModel";
import type { EncounterDraft } from "./deskModel";

type View = "chart" | "session" | "record" | "feedback";
const emptyNote = (): ClinicalNoteDraft => ({ clientReport: "", therapistObservation: "", provisionalUnderstanding: "", unknowns: "", nextPlan: "" });


const noteFields: { key: keyof ClinicalNoteDraft; label: string; helper: string }[] = [
  { key: "clientReport", label: "مراجع گفت", helper: "گزارش مراجع؛ نه تشخیص درمانگر" },
  { key: "therapistObservation", label: "در جلسه دیدم", helper: "مشاهده مستقیم؛ نه حدس از تصویر ثابت" },
  { key: "provisionalUnderstanding", label: "برداشت موقت", helper: "فرضیه قابل اصلاح همراه داده مخالف" },
  { key: "unknowns", label: "هنوز معلوم نیست", helper: "مجهول را پاسخ منفی ثبت نکن" },
  { key: "nextPlan", label: "برنامه و تداوم", helper: "قدم بعد، مسئول، رضایت و زمان مرور" }
];

function Brand({ encounter }: { encounter: PhaseTwoEncounterContent }) {
  return <div className="p2-workspace-brand"><img src="./brand/ravanplus-logo-official-v1.png" alt="روان پلاس" /><div><strong>مرکز روان پلاس</strong><small>{encounter.client} · تماس {encounter.session}</small></div></div>;
}

function phaseOneHistory(client: string, state: ReturnType<typeof useGameStore.getState>) {
  const rows: { encounter: ProbationEncounterContent; attempt?: ProbationEncounterAttempt; record: ClinicalNoteDraft }[] = [];
  const latestAuthoredEncounter = probationEncounters
    .filter(item => item.client === client)
    .sort((a, b) => b.session - a.session)[0];

  // The review route may intentionally seed only the last saved attempt. Rebuild the
  // earlier longitudinal trail from the locked authored chart, while allowing any
  // real player-authored record below to replace the corresponding fallback row.
  for (const [index, prior] of (state.phaseTwoUsesTestFixture ? latestAuthoredEncounter?.priorRecords ?? [] : []).entries()) {
    // Prior-record labels use Persian numerals, so chronology is taken from the
    // canonical array order instead of an ASCII-only number parser.
    const session = index + 1;
    const encounter = probationEncounters.find(item => item.client === client && item.session === session);
    if (!encounter) continue;
    rows.push({
      encounter,
      record: {
        clientReport: prior.clientReport,
        therapistObservation: prior.observation,
        provisionalUnderstanding: prior.formulation,
        unknowns: prior.safety,
        nextPlan: prior.plan
      }
    });
  }
  if (client === "نیلوفر" && state.clinicalNoteSubmitted) {
    const encounter = probationEncounters.find(item => item.id === "P1-NIL-01");
    if (encounter) {
      const priorIndex = rows.findIndex(item => item.encounter.id === encounter.id);
      const authoredRow = { encounter, record: state.clinicalNoteDraft };
      if (priorIndex >= 0) rows[priorIndex] = authoredRow;
      else rows.push(authoredRow);
    }
  }
  for (const attempt of state.probationAttempts) {
    const encounter = probationEncounters.find(item => item.id === attempt.encounterId);
    if (encounter?.client === client) {
      const priorIndex = rows.findIndex(item => item.encounter.id === encounter.id);
      const authoredRow = { encounter, attempt, record: attempt.record };
      if (priorIndex >= 0) rows[priorIndex] = authoredRow;
      else rows.push(authoredRow);
    }
  }
  return rows.map(row => ({ ...row, record: latestRecord(state.desk, row.encounter.id, row.record) })).sort((a, b) => a.encounter.session - b.encounter.session);
}

export function PhaseTwoEncounter({ encounter: currentEncounter, onClose, readOnly = false }: { encounter: PhaseTwoEncounterContent; onClose: () => void; readOnly?: boolean }) {
  const state = useGameStore();
  const saved = state.phaseTwoAttempts.find(item => item.encounterId === currentEncounter.id);
  const draft = state.desk.drafts[currentEncounter.id];
  const nilClosure = currentEncounter.client === "نیلوفر" ? getNiloufarClosure(state.phaseTwoAttempts, state.desk.quickNotes) : null;
  const [branchContext] = useState(() => saved?.phaseTwoContext ?? draft?.phaseTwoContext ?? phaseTwoContextAtEntry(currentEncounter, state.phaseTwoAttempts));
  const baseEncounter = phaseTwoEncounterForAnswers(currentEncounter, saved?.nodeChoices ?? draft?.choices, saved?.nodeIds ?? draft?.nodeIds, branchContext, saved?.repairs ?? draft?.repairs);
  const [view, setView] = useState<View>("chart");

  const [reviewed, setReviewed] = useState(false);
  const openingGoal = baseEncounter.phaseSession === 1
    ? baseEncounter.client === 'نیلوفر' ? state.phaseTwoContinuityPlan.niloufarGoal
      : baseEncounter.client === 'آرش' ? state.phaseTwoContinuityPlan.arashGoal : ''
    : '';
  const [goal, setGoal] = useState(saved?.sessionGoal ?? draft?.plan.priorities ?? openingGoal);
  const [choices, setChoices] = useState<number[]>(() => phaseTwoChoices(baseEncounter, saved?.nodeChoices ?? draft?.choices, saved?.nodeIds ?? draft?.nodeIds));
  const [repairs, setRepairs] = useState<string[]>(saved?.repairs ?? draft?.repairs ?? []);
  const encounter = phaseTwoEncounterForAnswers(currentEncounter, choices, baseEncounter.nodes.map(n => n.id), branchContext, repairs);
  const agreement = phaseTwoAgreementFromChoices(encounter, choices, repairs);
  const [nodeIndex, setNodeIndex] = useState(saved ? encounter.nodes.length : draft && Number.isInteger(draft.node) ? Math.max(0, Math.min(draft.node, encounter.nodes.length)) : choices.findIndex(i => i < 0) < 0 ? choices.length : choices.findIndex(i => i < 0));
  const [quickNote, setQuickNote] = useState(draft?.quickNote ?? state.desk.quickNotes[encounter.id] ?? "");
  const [record, setRecord] = useState<ClinicalNoteDraft>(saved ? latestRecord(state.desk, encounter.id, saved.record) : draft?.record ?? emptyNote());
  const [personalWriting, setPersonalWriting] = useState(saved ? "سابقه ثبت‌شده" : state.desk.quickNotes[`p2-note-authored:${encounter.id}`] ?? "");
  const supervisionNotes = [1, 2, 3, 4].flatMap(week => {
    const text = state.desk.quickNotes[`p2-supervision-w${week}-${encounter.caseId}`];
    const p1=state.desk.quickNotes[`p1-supervision-w${week}-${encounter.client}`];
    return [...(p1?[{week,text:`ماه اول · ${p1}`}]:[]),...(text?[{week,text:`ماه دوم · ${text}`}]:[])];
  });
  const [revisionReason, setRevisionReason] = useState("");
  const [revisionSaved, setRevisionSaved] = useState(false);
  const choiceOrders = useMemo(() => Object.fromEntries(encounter.nodes.map(node => [node.id, shuffledIndices(node.choices.length)])), [encounter.id]);
  const p1History = useMemo(() => phaseOneHistory(encounter.client, state), [encounter.client, state.probationAttempts, state.clinicalNoteSubmitted, state.clinicalNoteDraft, state.desk.revisions, state.phaseTwoUsesTestFixture]);
  const p2History = useMemo(() => state.phaseTwoAttempts.flatMap(attempt => {
    const item = phaseTwoEncounters.find(row => row.id === attempt.encounterId);
    return item?.client === encounter.client && item.session < encounter.session ? [{ encounter: item, record: latestRecord(state.desk, item.id, attempt.record) }] : [];
  }).sort((a, b) => a.encounter.session - b.encounter.session), [encounter.client, encounter.session, state.phaseTwoAttempts, state.desk.revisions]);
  const history = [...p1History, ...p2History];
  const node = encounter.nodes[nodeIndex];
  const sessionComplete = nodeIndex >= encounter.nodes.length;
  const reviewReady = reviewed && goal.trim().length >= 10 && !readOnly;
  const noteReady = Object.values(record).every(value => value.trim().length >= 8) && (Boolean(saved) || personalWriting.trim().length >= 20);
  const image = encounter.client === "نیلوفر"
    ? `./visuals/clinical-session-clean-player-${state.avatarDraft.gender === "man" ? "man" : "woman"}-v1.png`
    : encounter.visual.image;

  // Persist unfinished work, including the blank-to-authored record, without
  // turning a draft into a completed session or rewriting a signed record.
  const draftPayload = JSON.stringify({
    plan: { remember: history.at(-1)?.record.nextPlan ?? encounter.referralBrief, priorities: goal, watchFor: encounter.openQuestions.join("؛ ") },
    record, choices, nodeIds: encounter.nodes.map(item => item.id), node: nodeIndex, quickNote, repairs, phaseTwoContext: isCurrentPhaseTwoEncounter(encounter) ? branchContext : undefined
  });
  const changeDesk = state.changeDesk;
  useEffect(() => {
    if (saved || readOnly) return;
    const next = JSON.parse(draftPayload) as EncounterDraft;
    // Do not let a final completion in this render's event handler be followed
    // by an old effect recreating the draft that completion just removed.
    if (useGameStore.getState().phaseTwoAttempts.some(item => item.encounterId === encounter.id)) return;
    if (JSON.stringify(useGameStore.getState().desk.drafts[encounter.id]) === draftPayload) return;
    changeDesk(desk => ({ ...desk, drafts: { ...desk.drafts, [encounter.id]: next } }));
  }, [encounter.id, draftPayload, saved, readOnly, changeDesk]);

  const saveDraftAndClose = () => {
    state.changeDesk(desk => ({ ...desk, drafts: { ...desk.drafts, [encounter.id]: { plan: { remember: history.at(-1)?.record.nextPlan ?? encounter.referralBrief, priorities: goal, watchFor: encounter.openQuestions.join("؛ ") }, record, choices, nodeIds: encounter.nodes.map(item => item.id), node: nodeIndex, quickNote, repairs, phaseTwoContext: isCurrentPhaseTwoEncounter(encounter) ? branchContext : undefined } } }));
    onClose();
  };

  const selectChoice = (index: number) => {
    if (!node || choices[nodeIndex] >= 0) return;
    setChoices(previous => { const next = [...previous]; next[nodeIndex] = index; return next; });
  };

  const prepareRecord = () => {
    setView("record");
  };

  const complete = () => {
    state.changeDesk(d=>({...d,quickNotes:{...d.quickNotes,[encounter.id]:quickNote}}));
    state.completePhaseTwoEncounter({
      encounterId: encounter.id,
      phaseTwoContext: isCurrentPhaseTwoEncounter(encounter) ? branchContext : undefined,
      nodeChoices: choices,
      repairs,
      nodeIds: encounter.nodes.map(item => item.id),
      preferredChoices: encounter.nodes.filter((item, index) => item.choices[choices[index]]?.preferred).length,
      totalChoices: encounter.nodes.length,
      preferred: encounter.nodes.every((item, index) => item.choices[choices[index]]?.preferred),
      sessionGoal: goal,
      preSessionPlan: { remember: history.at(-1)?.record.nextPlan ?? encounter.referralBrief, priorities: goal, watchFor: encounter.openQuestions.join("؛ ") },
      record
    });
    state.changeDesk(desk => {
      const drafts = { ...desk.drafts }; delete drafts[encounter.id];
      return { ...desk, drafts };
    });
    onClose();
  };

  if (view === "chart") return <main className="p2-nil-chart">
    <header><Brand encounter={encounter} /><div><small>پرونده طولی · مرور اجباری پیش از جلسه</small><strong>{encounter.client} · تماس {encounter.session}</strong></div><button className="secondary-button" onClick={onClose}>بازگشت به میز کار</button></header>
    <section className="p2-nil-chart-grid">
      <article className={`p2-nil-cover ${encounter.client === "آرش" ? "arash-crop" : ""}`} style={{ backgroundImage: `url(${image})` }}><div><span>{encounter.inheritedPhaseOneState ? "ادامه از ماه اول" : encounter.predecessor ? "پیگیری پرونده فعال" : "اولین جلسه پس از ارجاع"}</span><h1>{encounter.predecessor || encounter.inheritedPhaseOneState ? "از همان پرونده ادامه بده" : "ابتدا خلاصه ارجاع را بخوان"}</h1><p>هفته {encounter.week} · {phaseTwoDayLabel(encounter.day)} · {encounter.time} · ۴۵ دقیقه</p></div></article>
      <article className="p2-nil-prep">
        {nilClosure && <details className="p2-care-path" open><summary>{nilClosure.outcome === 'limited-ending' ? 'جمع‌بندی پایان هدف محدود با نیلوفر' : 'جمع‌بندی ادامه حمایت با نیلوفر'}</summary><p><b>درمانگر:</b> {nilClosure.therapistLine}</p><p><b>نیلوفر:</b> {nilClosure.patientReply}</p>{nilClosure.note && <p><b>یادداشت تکمیلی:</b> {nilClosure.note}</p>}<small>ادامه همان تماس هفتم؛ سابقه حذف نشده است.</small></details>}<div className="document-kicker">{history.length ? `${history.length} یادداشت قبلی در دسترس است` : "خلاصه ارجاع؛ هنوز یادداشت جلسه قبلی وجود ندارد"}</div>
        {!isCurrentPhaseTwoEncounter(encounter) && <p className="p2-data-notice">این سابقه از متن نسخه قبلی است؛ سؤال‌ها و پاسخ‌های اصلی آن حفظ شده‌اند. بازبینی تازه فصل دوم، متن اصلاح‌شده را نشان می‌دهد.</p>}
        <h1>{history.length ? "مسیر قبلی را جلسه‌به‌جلسه مرور کن" : `آشنایی اولیه با ${encounter.client}`}</h1><p><b>مشخصات اولیه:</b> {encounter.age} · {encounter.occupation}</p><p><b>دلیل درخواست جلسه:</b> {encounter.referralBrief}</p>{supervisionNotes.length > 0 && <details open><summary>یادداشت‌های من از راهنمایی دکتر شعبانی</summary>{supervisionNotes.map((n,i) => <article key={`${n.week}-${i}`}><b>سوپرویژن هفته {n.week}</b><p style={{whiteSpace:"pre-wrap"}}>{n.text}</p></article>)}</details>}
        <details className="p2-care-path"><summary>یادداشت‌های شخصی و یادگیری من در این پرونده</summary>{[...history.map(h=>h.encounter),encounter].map(e=>{const text=state.desk.quickNotes[e.id]??state.desk.quickNotes[`p2-note-authored:${e.id}`];return text?<article key={e.id}><h4>جلسه {e.session} · {e.id.startsWith('P1')?'ماه اول':'ماه دوم'}</h4><p>{text}</p></article>:null;})}</details><PhaseTwoIntake caseId={encounter.caseId} />
        <details className="p2-care-path"><summary>مسیر درمان و جایگاه این جلسه</summary><p><b>هدف کلی:</b> {phaseTwoCarePaths[encounter.caseId]?.purpose}</p><p>{phaseTwoCarePaths[encounter.caseId]?.approach}</p><p><b>برنامه اولیه:</b> {phaseTwoCarePaths[encounter.caseId]?.initialPlan}</p><p>{phaseTwoCarePaths[encounter.caseId]?.reviewRule}</p><p><b>چه تغییرهایی را دنبال می‌کنیم؟</b></p><ul>{phaseTwoCarePaths[encounter.caseId]?.indicators.map(item=><li key={item}>{item}</li>)}</ul><p><b>از قبل چه چیزی را مرور کنیم؟</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.review}</p><p><b>کار این جلسه:</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.focus}</p><p><b>قدم پیشنهادی بین دو جلسه:</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.practice}</p><p><b>در مرور بعد دنبال چه باشیم؟</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.next}</p><small>این نقشه، برنامه قابل بازبینی است؛ نتیجه تمرین هنوز معلوم نیست. یادداشت واقعی و انتخاب مراجع بر نمونه برنامه مقدم‌اند.</small></details>
        {history.length ? <div className="p2-longitudinal-history">{history.map(({ encounter: item, record: itemRecord }) => <details key={item.id} open={item.session === history.at(-1)?.encounter.session}><summary>جلسه {item.session} · {item.id}</summary><p><b>گزارش مراجع:</b> {itemRecord.clientReport}</p><p><b>مشاهده:</b> {itemRecord.therapistObservation}</p><p><b>برداشت موقت:</b> {itemRecord.provisionalUnderstanding}</p><p><b>مجهول‌ها:</b> {itemRecord.unknowns}</p><p><b>برنامه بعد:</b> {itemRecord.nextPlan}</p></details>)}</div> : <details open><summary>خلاصه محدود ارجاع</summary><p>{encounter.referralBrief}</p><p><b>مرز:</b> این خلاصه تشخیص نیست؛ روایت خود مراجع و وضعیت جاری باید در جلسه بررسی شوند.</p></details>}
        {state.phaseTwoUsesTestFixture && <p className="p2-data-notice">سابقه ماه اول در این مسیر، نمونه فرضی برای بررسی است.</p>}{encounter.session > 1 && history.length < encounter.session - 1 && <p className="p2-data-notice">بخشی از سابقه در این ذخیره موجود نیست؛ آن را جعل نمی‌کنیم و باید در مرور سوپرویژن مطرح شود.</p>}{readOnly && !saved && <p className="p2-data-notice">پرونده برای مطالعه باز است؛ جلسه در نوبت خود از تقویم فعال می‌شود.</p>}<label className="p2-review-confirm"><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} /><span>{history.length ? "یادداشت‌ها، برنامه آخر و موارد نامعلوم را مرور کردم." : "خلاصه ارجاع را خواندم و آن را جای مصاحبه کامل نمی‌گذارم."}</span></label>
        <label className="p2-nil-goal"><span>برنامه جلسه پیش رو</span><textarea value={goal} onChange={event => setGoal(event.target.value)} placeholder={encounter.goalSuggestion} /></label>
        {!goal && <button className="text-button" onClick={() => setGoal(encounter.goalSuggestion)}>پیشنهاد هدف از روی پرونده</button>}
        {saved ? <div className="p2-nil-completed"><strong>این جلسه ثبت شده است.</strong><span>یادداشت مستقل و بازخورد آن محفوظ‌اند.</span><button className="primary-button" onClick={() => setView("feedback")}>مرور نتیجه جلسه</button></div> : <button className="primary-button full" disabled={!reviewReady} onClick={() => setView(sessionComplete ? "record" : "session")}>{choices.some(i => i >= 0) ? "ادامه جلسه ذخیره‌شده" : "ورود به اتاق درمان"}</button>}
      </article>
    </section>
  </main>;

  if (view === "session") return <PhaseTwoSession encounter={encounter} image={image} choices={choices} nodeIndex={nodeIndex} repairs={repairs} quickNote={quickNote} goal={goal} history={history} supervisionNotes={supervisionNotes} orders={choiceOrders} onSelect={selectChoice} onRepair={id => setRepairs(old => [...old, id])} onNext={() => setNodeIndex(i => i + 1)} onNote={setQuickNote} onRecord={prepareRecord} onSave={saveDraftAndClose} />;

  const writeField = (key: keyof ClinicalNoteDraft, value: string) => {
    setRecord(previous => ({ ...previous, [key]: value }));
    if (value.trim().length >= 20) {
      setPersonalWriting(value);
      state.changeDesk(d => ({ ...d, quickNotes: { ...d.quickNotes, [`p2-note-authored:${encounter.id}`]: value } }));
    }
  };
  if (view === "record") return <main className="p2-nil-record"><header><Brand encounter={encounter} /><div><small>پرونده طولی {encounter.client}</small><strong>یادداشت مستقل جلسه {encounter.session}</strong></div><span>یادداشت شخصی قابل ویرایش</span></header><section><article className="p2-nil-record-context"><h1>از نگاه خودت بنویس</h1>{isCurrentPhaseTwoEncounter(encounter) && <aside className="p2-data-notice"><b>وضعیت واقعی توافق:</b><p>{agreement.status === 'agreed' ? `قدم پذیرفته‌شده: ${agreement.plan}؛ نتیجه هنوز معلوم نیست.` : 'توافق بر تکلیف ثبت نشده است. ادامه کمک و مرور مانع در جلسه بعد محفوظ است؛ پیشنهاد درمانگر را به‌عنوان توافق مراجع ننویس.'}</p></aside>}<p>چه چیزی از مراجع فهمیدی؟ چه چیزی هنوز روشن نیست و بر سر کدام قدم بعدی توافق شد؟ هر بخش را با زبان خودت ثبت کن.</p><div><small>هدف جلسه</small><span>{goal}</span></div><div><small>یادداشت سریع</small><span>{quickNote || "یادداشت سریعی ثبت نشد."}</span></div><p>اول یک جمله از خودت بنویس (حداقل ۲۰ نویسه). سپس پیشنهاد هر بخش را جدا باز کن. متن پیشنهادی پیش از اعمال نمایش داده می‌شود؛ نوشته خودت بدون انتخاب تو جایگزین نمی‌شود.</p><details><summary>مرور گفت‌وگوی همین جلسه</summary>{encounter.nodes.map((n,i) => { const c=n.choices[choices[i]]; return c && <p key={n.id}><b>{encounter.client}:</b> {n.clientLine}<br/><b>من:</b> {c.text}<br/><b>پاسخ مراجع:</b> {c.response}</p>; })}</details></article><div className="p2-nil-record-fields">{noteFields.map(field => <label key={field.key}><span>{field.label}</span><small>{field.helper}</small><textarea rows={4} value={record[field.key]} placeholder="با زبان خودت بنویس…" onChange={event => writeField(field.key, event.target.value)} /><ClinicalNoteSuggestion label={field.label} current={record[field.key]} suggestion={phaseTwoDraft(encounter,choices,repairs)[field.key]} enabled={Boolean(saved)||personalWriting.trim().length>=20} disabledReason="اول یک جمله با زبان خودت در یکی از بخش‌ها بنویس؛ پیشنهادها سپس فعال می‌شوند." onApply={text=>setRecord(previous=>({...previous,[field.key]:text}))}/></label>)}</div></section><div className="p2-nil-record-actions">{!saved && <button className="secondary-button" onClick={saveDraftAndClose}>ذخیره پیش‌نویس و بازگشت به میز کار</button>}{saved && <label>دلیل اصلاح<textarea value={revisionReason} onChange={e => setRevisionReason(e.target.value)} /></label>}{saved && <button className="primary-button" disabled={!noteReady || revisionReason.trim().length < 5} onClick={() => { state.changeDesk(d => reviseRecord(d, encounter.id, saved.record, record, revisionReason)); setRevisionSaved(true); }}>ذخیره نسخه اصلاح‌شده</button>}{revisionSaved && <span role="status">نسخه جدید ثبت شد؛ نسخه قبلی محفوظ است.</span>}<button className="secondary-button" onClick={() => setView("session")}>بازگشت به گفت‌وگو</button><button className="primary-button" disabled={!noteReady} onClick={() => setView("feedback")}>مرور یادداشت و ثبت جلسه</button></div></main>;

  return <main className="p2-nil-record"><header><Brand encounter={encounter}/><strong>ثبت جلسه {encounter.session}</strong></header><section><article className="p2-nil-record-context"><h1>یادداشت این جلسه آماده ثبت است</h1><p>گفت‌وگو و یادداشت تو به همین جلسه در پرونده {encounter.client} اضافه می‌شوند. تصمیم‌ها در سوپرویژن هفته {encounter.week} با دکتر شعبانی مرور خواهند شد.</p><p>پیش از تأیید، برنامه جلسه بعد و مواردی را که هنوز باید روشن شوند مرور کن.</p></article><article className="p2-nil-record-fields">{noteFields.map(f => <div key={f.key}><h2>{f.label}</h2><p style={{whiteSpace:"pre-wrap"}}>{record[f.key]}</p></div>)}</article></section><div className="p2-nil-record-actions"><button className="secondary-button" onClick={()=>setView("record")}>ویرایش یادداشت</button><button className="primary-button" onClick={saved ? onClose : complete}>{saved ? "بازگشت به میز کار" : "تأیید ثبت و بازگشت به تقویم"}</button></div></main>;
}
