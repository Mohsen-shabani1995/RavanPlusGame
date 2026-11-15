import { phaseTwoCarePaths } from './phaseTwoCarePaths.generated';
import { phaseTwoDayLabel } from "./phaseTwoCalendar";
import { useMemo, useState } from "react";
import { shuffledIndices } from "./clinicalRuntime";
import { probationEncounters, type ProbationEncounterContent } from "./phaseOneData";
import { phaseTwoEncounters, type PhaseTwoEncounterContent } from "./phaseTwoData.generated";
import { useGameStore } from "./state/useGameStore";
import type { ClinicalNoteDraft, ProbationEncounterAttempt } from "./types";

import { phaseTwoChoices, phaseTwoDraft, phaseTwoEncounterForAnswers } from "./phaseTwoClinicalRuntime";
import { PhaseTwoSession } from "./PhaseTwoSession";
import { latestRecord, reviseRecord } from "./deskModel";

type View = "chart" | "session" | "record" | "feedback";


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
  const encounter = phaseTwoEncounterForAnswers(currentEncounter, saved?.nodeChoices ?? draft?.choices, saved?.nodeIds ?? draft?.nodeIds);
  const [view, setView] = useState<View>("chart");

  const [reviewed, setReviewed] = useState(false);
  const openingGoal = encounter.phaseSession === 1
    ? encounter.client === 'نیلوفر' ? state.phaseTwoContinuityPlan.niloufarGoal
      : encounter.client === 'آرش' ? state.phaseTwoContinuityPlan.arashGoal : ''
    : '';
  const [goal, setGoal] = useState(saved?.sessionGoal ?? draft?.plan.priorities ?? openingGoal);
  const [choices, setChoices] = useState<number[]>(() => phaseTwoChoices(encounter, saved?.nodeChoices ?? draft?.choices, saved?.nodeIds ?? draft?.nodeIds));
  const [nodeIndex, setNodeIndex] = useState(saved ? encounter.nodes.length : choices.findIndex(i => i < 0) < 0 ? choices.length : choices.findIndex(i => i < 0));
  const [quickNote, setQuickNote] = useState(draft?.quickNote ?? "");
  const [record, setRecord] = useState<ClinicalNoteDraft>(saved ? latestRecord(state.desk, encounter.id, saved.record) : draft?.record ?? encounter.recordSuggestion);
  const [repairSeen, setRepairSeen] = useState(false);
  const [repairs, setRepairs] = useState<string[]>(saved?.repairs ?? draft?.repairs ?? []);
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
  const noteReady = Object.values(record).every(value => value.trim().length >= 8);
  const image = encounter.client === "نیلوفر"
    ? `./visuals/clinical-session-clean-player-${state.avatarDraft.gender === "man" ? "man" : "woman"}-v1.png`
    : encounter.visual.image;

  const saveDraftAndClose = () => {
    state.changeDesk(desk => ({ ...desk, drafts: { ...desk.drafts, [encounter.id]: { plan: { remember: history.at(-1)?.record.nextPlan ?? encounter.referralBrief, priorities: goal, watchFor: encounter.openQuestions.join("؛ ") }, record, choices, nodeIds: encounter.nodes.map(item => item.id), node: nodeIndex, quickNote, repairs } } }));
    onClose();
  };

  const selectChoice = (index: number) => {
    if (!node || choices[nodeIndex] >= 0) return;
    setChoices(previous => { const next = [...previous]; next[nodeIndex] = index; return next; });
  };

  const prepareRecord = () => {
    setRecord(phaseTwoDraft(encounter, choices, repairs));
    setView("record");
  };

  const complete = () => {
    state.completePhaseTwoEncounter({
      encounterId: encounter.id,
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
      <article className={`p2-nil-cover ${encounter.client === "آرش" ? "arash-crop" : ""}`} style={{ backgroundImage: `url(${image})` }}><div><span>{encounter.inheritedPhaseOneState ? "ادامه از ماه اول" : encounter.predecessor ? "پیگیری پرونده فعال" : "اولین جلسه پس از ارجاع"}</span><h1>{encounter.predecessor || encounter.inheritedPhaseOneState ? "از همان پرونده ادامه بده" : "ابتدا خلاصه ارجاع را بخوان"}</h1><p>هفته {encounter.week} · {phaseTwoDayLabel(encounter.day)} · {encounter.time} · {encounter.fictionalMinutes} دقیقه داستانی</p></div></article>
      <article className="p2-nil-prep">
        <div className="document-kicker">{history.length ? `${history.length} یادداشت قبلی در دسترس است` : "خلاصه ارجاع؛ هنوز یادداشت جلسه قبلی وجود ندارد"}</div>
        {encounter.revision !== 'p2-r217' && <p className="p2-data-notice">این سابقه از متن نسخه قبلی است؛ سؤال‌ها و پاسخ‌های اصلی آن حفظ شده‌اند. بازبینی تازه فصل دوم، متن اصلاح‌شده را نشان می‌دهد.</p>}
        <h1>{history.length ? "مسیر قبلی را جلسه‌به‌جلسه مرور کن" : "اطلاعات محدود را با تشخیص اشتباه نگیر"}</h1>
        <details className="p2-care-path"><summary>مسیر درمان و جایگاه این جلسه</summary><p><b>هدف کلی:</b> {phaseTwoCarePaths[encounter.caseId]?.purpose}</p><p>{phaseTwoCarePaths[encounter.caseId]?.approach}</p><p><b>برنامه اولیه:</b> {phaseTwoCarePaths[encounter.caseId]?.initialPlan}</p><p>{phaseTwoCarePaths[encounter.caseId]?.reviewRule}</p><p><b>چه تغییرهایی را دنبال می‌کنیم؟</b></p><ul>{phaseTwoCarePaths[encounter.caseId]?.indicators.map(item=><li key={item}>{item}</li>)}</ul><p><b>از قبل چه چیزی را مرور کنیم؟</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.review}</p><p><b>کار این جلسه:</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.focus}</p><p><b>قدم پیشنهادی بین دو جلسه:</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.practice}</p><p><b>در مرور بعد دنبال چه باشیم؟</b> {phaseTwoCarePaths[encounter.caseId]?.sessions[encounter.dialogueKey ?? '']?.next}</p><small>این نقشه، برنامه قابل بازبینی است؛ نتیجه تمرین هنوز معلوم نیست. یادداشت واقعی و انتخاب مراجع بر نمونه برنامه مقدم‌اند.</small></details>
        {history.length ? <div className="p2-longitudinal-history">{history.map(({ encounter: item, record: itemRecord }) => <details key={item.id} open={item.session === history.at(-1)?.encounter.session}><summary>جلسه {item.session} · {item.id}</summary><p><b>گزارش مراجع:</b> {itemRecord.clientReport}</p><p><b>مشاهده:</b> {itemRecord.therapistObservation}</p><p><b>برداشت موقت:</b> {itemRecord.provisionalUnderstanding}</p><p><b>مجهول‌ها:</b> {itemRecord.unknowns}</p><p><b>برنامه بعد:</b> {itemRecord.nextPlan}</p></details>)}</div> : <details open><summary>خلاصه محدود ارجاع</summary><p>{encounter.referralBrief}</p><p><b>مرز:</b> این خلاصه تشخیص نیست؛ روایت خود مراجع و وضعیت جاری باید در جلسه بررسی شوند.</p></details>}
        {state.phaseTwoUsesTestFixture && <p className="p2-data-notice">سابقه ماه اول در این مسیر، نمونه فرضی برای بررسی است.</p>}{encounter.session > 1 && history.length < encounter.session - 1 && <p className="p2-data-notice">بخشی از سابقه در این ذخیره موجود نیست؛ آن را جعل نمی‌کنیم و باید در مرور سوپرویژن مطرح شود.</p>}{readOnly && !saved && <p className="p2-data-notice">پرونده برای مطالعه باز است؛ جلسه در نوبت خود از تقویم فعال می‌شود.</p>}<label className="p2-review-confirm"><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} /><span>{history.length ? "یادداشت‌ها، برنامه آخر و موارد نامعلوم را مرور کردم." : "خلاصه ارجاع را خواندم و آن را جای مصاحبه کامل نمی‌گذارم."}</span></label>
        <label className="p2-nil-goal"><span>برنامه جلسه پیش رو</span><textarea value={goal} onChange={event => setGoal(event.target.value)} placeholder={encounter.goalSuggestion} /></label>
        {!goal && <button className="text-button" onClick={() => setGoal(encounter.goalSuggestion)}>پیشنهاد هدف از روی پرونده</button>}
        {saved ? <div className="p2-nil-completed"><strong>این جلسه ثبت شده است.</strong><span>یادداشت مستقل و بازخورد آن محفوظ‌اند.</span><button className="primary-button" onClick={() => setView("feedback")}>مرور نتیجه جلسه</button></div> : <button className="primary-button full" disabled={!reviewReady} onClick={() => setView(sessionComplete ? "record" : "session")}>{choices.some(i => i >= 0) ? "ادامه جلسه ذخیره‌شده" : "ورود به اتاق درمان"}</button>}
      </article>
    </section>
  </main>;

  if (view === "session") return <PhaseTwoSession encounter={encounter} image={image} choices={choices} nodeIndex={nodeIndex} repairs={repairs} quickNote={quickNote} goal={goal} history={history} orders={choiceOrders} onSelect={selectChoice} onRepair={id => setRepairs(old => [...old, id])} onNext={() => setNodeIndex(i => i + 1)} onNote={setQuickNote} onRecord={prepareRecord} onSave={saveDraftAndClose} />;

  if (view === "record") return <main className="p2-nil-record"><header><Brand encounter={encounter} /><div><small>پرونده طولی {encounter.client}</small><strong>یادداشت مستقل تماس {encounter.session}</strong></div><span>پیش‌نویس قابل ویرایش</span></header><section><article className="p2-nil-record-context"><h1>ثبت پس از جلسه</h1><p>این یادداشت به مسیر قبلی اضافه می‌شود و هیچ جلسه‌ای را بازنویسی نمی‌کند.</p><div><small>هدف جلسه</small><span>{goal}</span></div><div><small>یادداشت سریع</small><span>{quickNote || "یادداشت سریعی ثبت نشد."}</span></div><button className="secondary-button" onClick={() => setRecord(phaseTwoDraft(encounter, choices, repairs))}>بازسازی پیش‌نویس از انتخاب‌های همین جلسه</button></article><div className="p2-nil-record-fields">{noteFields.map(field => <label key={field.key}><span>{field.label}</span><small>{field.helper}</small><textarea rows={4} value={record[field.key]} onChange={event => setRecord(previous => ({ ...previous, [field.key]: event.target.value }))} /></label>)}</div></section><div className="p2-nil-record-actions">{saved && <label>دلیل اصلاح<textarea value={revisionReason} onChange={e => setRevisionReason(e.target.value)} /></label>}{saved && <button className="primary-button" disabled={!noteReady || revisionReason.trim().length < 5} onClick={() => { state.changeDesk(d => reviseRecord(d, encounter.id, saved.record, record, revisionReason)); setRevisionSaved(true); }}>ذخیره نسخه اصلاح‌شده</button>}{revisionSaved && <span role="status">نسخه جدید ثبت شد؛ نسخه قبلی محفوظ است.</span>}<button className="secondary-button" onClick={() => setView("session")}>بازگشت به گفت‌وگو</button><button className="primary-button" disabled={!noteReady} onClick={() => setView("feedback")}>ثبت نسخه و مرور با دکتر شعبانی</button></div></main>;

  const evidence = encounter.nodes.map((item, index) => ({ node: item, choice: item.choices[choices[index]] })).filter(item => item.choice);
  const gaps = evidence.filter(item => !item.choice.preferred);
  return <main className="p2-doctor-scene" style={{ backgroundImage: `url(./visuals/interview-dr-shabani-player-${state.avatarDraft.gender === "man" ? "man" : "woman"}-v1.png)` }}><aside className="p2-doctor-name">دکتر محسن شعبانی<small>مرور آموزشی پس از خروج مراجع</small></aside><section className="p2-doctor-panel"><div className="document-kicker">بازخورد جدا از پرونده مراجع</div><h1>مرور تماس {encounter.session} {encounter.client}</h1><p className="p2-doctor-quote">{gaps.length ? `در ${gaps.length} انتخاب نیاز به اصلاح داشتیم؛ ${repairs.length} مورد در خود جلسه روشن‌تر شد. انتخاب اولیه و اصلاح هر دو محفوظ‌اند.` : "انتخاب‌های ثبت‌شده به هدف جلسه متصل بودند؛ حالا داده‌های معلوم و نامعلوم را مرور کنیم."}</p><p>دکتر شعبانی: «{gaps.length ? `برای این جلسه، مهم‌ترین کار بعدی تکمیل «${gaps[0].node.title}» است. ${gaps[0].choice.feedback}` : encounter.supervisor}»</p>{evidence.length < encounter.nodes.length && <p className="p2-data-notice">این رکورد از نسخه کوتاه قبلی است؛ {encounter.nodes.length - evidence.length} بخش تازه پاسخ تاریخی ندارد و برایش امتیاز نمی‌سازیم.</p>}<div className="p2-nil-feedback-list">{evidence.map(({ node: item, choice }) => <article key={item.id} className={choice.preferred ? "preferred" : "repair"}><strong>{item.title} · {choice.preferred ? "قابل اتکا" : "نیازمند اصلاح"}</strong><p><b>انتخاب تو:</b> {choice.text}</p><p><b>واکنش مراجع:</b> {choice.response}</p><p><b>دکتر شعبانی:</b> {choice.feedback}</p>{repairs.includes(item.id) && <p>روشن‌سازی در خود جلسه انجام شد؛ انتخاب اولیه پاک نشده است.</p>}{!choice.preferred && <small><b>پیشنهاد روشن‌تر:</b> {item.choices.find(option => option.preferred)?.text}</small>}</article>)}</div>{gaps.length > 0 && !saved && <label className="p2-review-confirm"><input type="checkbox" checked={repairSeen} onChange={event => setRepairSeen(event.target.checked)} /><span>موارد نیازمند اصلاح را خواندم و برای جلسه بعد نگه می‌دارم.</span></label>}<aside className="p2-nil-feedback-summary"><strong>{evidence.filter(item => item.choice.preferred).length} تصمیم از {evidence.length} تصمیم به مسیر حرفه‌ای نزدیک بود.</strong><span>این شمار وارد پرونده مراجع نمی‌شود و نتیجه درمان یا صلاحیت کامل نیست.</span></aside><div className="p2-nil-feedback-actions"><button className="secondary-button" onClick={() => setView("record")}>مرور یادداشت</button>{saved ? <button className="primary-button" onClick={onClose}>بازگشت به میز کار</button> : <button className="primary-button" disabled={gaps.length > 0 && !repairSeen} onClick={complete}>ثبت برخورد و بازگشت به تقویم</button>}</div></section></main>;
}
