import { useMemo, useState } from "react";
import { draftFromConversation, shuffledIndices } from "./clinicalRuntime";
import { probationEncounters, type ProbationEncounterContent } from "./phaseOneData";
import { phaseTwoEncounters, type PhaseTwoEncounterContent } from "./phaseTwoData.generated";
import { useGameStore } from "./state/useGameStore";
import type { ClinicalNoteDraft, ProbationEncounterAttempt } from "./types";

type View = "chart" | "session" | "record" | "feedback";
type Tab = "conversation" | "quick-note" | "client-info" | "assessment";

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
  for (const [index, prior] of (latestAuthoredEncounter?.priorRecords ?? []).entries()) {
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
  return rows.sort((a, b) => a.encounter.session - b.encounter.session);
}

export function PhaseTwoEncounter({ encounter, onClose }: { encounter: PhaseTwoEncounterContent; onClose: () => void }) {
  const state = useGameStore();
  const saved = state.phaseTwoAttempts.find(item => item.encounterId === encounter.id);
  const draft = state.desk.drafts[encounter.id];
  const [view, setView] = useState<View>("chart");
  const [tab, setTab] = useState<Tab>("conversation");
  const [reviewed, setReviewed] = useState(false);
  const [goal, setGoal] = useState(saved?.sessionGoal ?? draft?.plan.priorities ?? "");
  const [choices, setChoices] = useState<number[]>(saved?.nodeChoices ?? draft?.choices ?? []);
  const [nodeIndex, setNodeIndex] = useState(saved ? encounter.nodes.length : draft?.node ?? choices.length);
  const [quickNote, setQuickNote] = useState(draft?.quickNote ?? "");
  const [record, setRecord] = useState<ClinicalNoteDraft>(saved?.record ?? draft?.record ?? encounter.recordSuggestion);
  const [repairSeen, setRepairSeen] = useState(false);
  const [paused, setPaused] = useState(false);
  const choiceOrders = useMemo(() => Object.fromEntries(encounter.nodes.map(node => [node.id, shuffledIndices(node.choices.length)])), [encounter.id]);
  const p1History = useMemo(() => phaseOneHistory(encounter.client, state), [encounter.client, state.probationAttempts, state.clinicalNoteSubmitted, state.clinicalNoteDraft]);
  const p2History = useMemo(() => state.phaseTwoAttempts.flatMap(attempt => {
    const item = phaseTwoEncounters.find(row => row.id === attempt.encounterId);
    return item?.client === encounter.client && item.session < encounter.session ? [{ encounter: item, record: attempt.record }] : [];
  }).sort((a, b) => a.encounter.session - b.encounter.session), [encounter.client, encounter.session, state.phaseTwoAttempts]);
  const history = [...p1History, ...p2History];
  const node = encounter.nodes[nodeIndex];
  const selected = node ? node.choices[choices[nodeIndex]] : undefined;
  const sessionComplete = nodeIndex >= encounter.nodes.length;
  const reviewReady = reviewed && goal.trim().length >= 10;
  const noteReady = Object.values(record).every(value => value.trim().length >= 8);
  const image = encounter.client === "نیلوفر"
    ? `./visuals/clinical-session-clean-player-${state.avatarDraft.gender === "man" ? "man" : "woman"}-v1.png`
    : encounter.visual.image;

  const saveDraftAndClose = () => {
    state.changeDesk(desk => ({ ...desk, drafts: { ...desk.drafts, [encounter.id]: { plan: { remember: history.at(-1)?.record.nextPlan ?? encounter.referralBrief, priorities: goal, watchFor: encounter.openQuestions.join("؛ ") }, record, choices, nodeIds: encounter.nodes.map(item => item.id), node: nodeIndex, quickNote } } }));
    onClose();
  };

  const selectChoice = (index: number) => {
    if (!node || choices[nodeIndex] !== undefined) return;
    setChoices(previous => { const next = [...previous]; next[nodeIndex] = index; return next; });
  };

  const prepareRecord = () => {
    setRecord(draftFromConversation(encounter, choices));
    setView("record");
  };

  const complete = () => {
    state.completePhaseTwoEncounter({
      encounterId: encounter.id,
      nodeChoices: choices,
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
      <article className={`p2-nil-cover ${encounter.client === "آرش" ? "arash-crop" : ""}`} style={{ backgroundImage: `url(${image})` }}><div><span>{encounter.inheritedPhaseOneState ? "ادامه از ماه اول" : encounter.predecessor ? "پیگیری پرونده فعال" : "اولین جلسه پس از ارجاع"}</span><h1>{encounter.predecessor || encounter.inheritedPhaseOneState ? "از همان پرونده ادامه بده" : "ابتدا خلاصه ارجاع را بخوان"}</h1><p>هفته {encounter.week} · روز {encounter.day} · {encounter.time} · {encounter.fictionalMinutes} دقیقه داستانی</p></div></article>
      <article className="p2-nil-prep">
        <div className="document-kicker">{history.length ? `${history.length} یادداشت قبلی در دسترس است` : "خلاصه ارجاع؛ هنوز یادداشت جلسه قبلی وجود ندارد"}</div>
        <h1>{history.length ? "مسیر قبلی را جلسه‌به‌جلسه مرور کن" : "اطلاعات محدود را با تشخیص اشتباه نگیر"}</h1>
        {history.length ? <div className="p2-longitudinal-history">{history.map(({ encounter: item, record: itemRecord }) => <details key={item.id} open={item.session === history.at(-1)?.encounter.session}><summary>جلسه {item.session} · {item.id}</summary><p><b>گزارش مراجع:</b> {itemRecord.clientReport}</p><p><b>برداشت موقت:</b> {itemRecord.provisionalUnderstanding}</p><p><b>مجهول‌ها:</b> {itemRecord.unknowns}</p><p><b>برنامه بعد:</b> {itemRecord.nextPlan}</p></details>)}</div> : <details open><summary>خلاصه محدود ارجاع</summary><p>{encounter.referralBrief}</p><p><b>مرز:</b> این خلاصه تشخیص نیست؛ روایت خود مراجع و وضعیت جاری باید در جلسه بررسی شوند.</p></details>}
        <label className="p2-review-confirm"><input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} /><span>{history.length ? "یادداشت‌ها، برنامه آخر و موارد نامعلوم را مرور کردم." : "خلاصه ارجاع را خواندم و آن را جای مصاحبه کامل نمی‌گذارم."}</span></label>
        <label className="p2-nil-goal"><span>برنامه جلسه پیش رو</span><textarea value={goal} onChange={event => setGoal(event.target.value)} placeholder={encounter.goalSuggestion} /></label>
        {!goal && <button className="text-button" onClick={() => setGoal(encounter.goalSuggestion)}>پیشنهاد هدف از روی پرونده</button>}
        {saved ? <div className="p2-nil-completed"><strong>این جلسه ثبت شده است.</strong><span>یادداشت مستقل و بازخورد آن محفوظ‌اند.</span><button className="primary-button" onClick={() => setView("feedback")}>مرور نتیجه جلسه</button></div> : <button className="primary-button full" disabled={!reviewReady} onClick={() => setView(sessionComplete ? "record" : "session")}>{choices.length ? "ادامه جلسه ذخیره‌شده" : "ورود به اتاق درمان"}</button>}
      </article>
    </section>
  </main>;

  if (view === "session") {
    const elapsed = Math.min(encounter.fictionalMinutes, 5 + Math.round((nodeIndex / encounter.nodes.length) * (encounter.fictionalMinutes - 8)));
    return <main className="p2-nil-session">
      <div className={`p2-nil-session-image ${encounter.client === "آرش" ? "arash-crop" : ""}`} style={{ backgroundImage: `url(${image})` }} />
      <div className="p2-nil-vignette" />
      <header className="p2-nil-status"><small>هفته {encounter.week} · روز {encounter.day} · {encounter.time}</small><strong>{encounter.client} · تماس {encounter.session}</strong><span>{encounter.fictionalMinutes} دقیقه داستانی</span></header>
      <section className="p2-nil-dialogue-panel">
        <nav><button className={tab === "conversation" ? "active" : ""} onClick={() => setTab("conversation")}>گفت‌وگو</button><button className={tab === "quick-note" ? "active" : ""} onClick={() => setTab("quick-note")}>یادداشت</button><button className={tab === "client-info" ? "active" : ""} onClick={() => setTab("client-info")}>پرونده</button><button className={tab === "assessment" ? "active" : ""} onClick={() => setTab("assessment")}>ارزیابی</button></nav>
        {tab === "conversation" && <div className="p2-nil-conversation"><details className="conversation-archive"><summary>{nodeIndex ? "مرور سؤال‌های قبلی همین جلسه" : "گفت‌وگو از اینجا آغاز می‌شود"}</summary>{encounter.nodes.slice(0, nodeIndex).map((past, index) => { const picked = past.choices[choices[index]]; return picked ? <div className="p2-nil-history" key={past.id}><p className="client-message"><small>{encounter.client}</small>{past.clientLine}</p><p className="therapist-message"><small>شما</small>{picked.text}</p><p className="client-message"><small>{encounter.client}</small>{picked.response}</p></div> : null; })}</details>
          {node ? <div className="p2-nil-current-node"><div className="node-progress"><span>{nodeIndex + 1} از {encounter.nodes.length}</span><small>{node.title}</small></div><p className="client-message current"><small>{encounter.client}</small>{node.clientLine}</p>{!selected && <div className="session-response-options">{choiceOrders[node.id].map(index => <button key={node.choices[index].text} onClick={() => selectChoice(index)}>{node.choices[index].text}</button>)}</div>}{selected && <div className="inline-client-response"><small>پاسخ {encounter.client}</small><p>{selected.response}</p><button className="primary-button" onClick={() => setNodeIndex(value => value + 1)}>{nodeIndex + 1 === encounter.nodes.length ? "پاسخ را خواندم؛ جمع‌بندی" : "پاسخ را خواندم؛ ادامه"}</button></div>}</div> : <div className="session-complete-card"><strong>گفت‌وگوی اصلی به جمع‌بندی رسید</strong><p>یادداشت مستقل همین تماس را ثبت کن؛ سابقه قبلی بازنویسی نمی‌شود.</p><button className="primary-button full" onClick={prepareRecord}>خروج مراجع و ثبت پرونده</button></div>}
        </div>}
        {tab === "quick-note" && <div className="clinical-tool-pane"><h2>یادداشت سریع</h2><p>برای یادآوری همین جلسه است و خودکار وارد پرونده رسمی نمی‌شود.</p><textarea rows={10} value={quickNote} onChange={event => setQuickNote(event.target.value)} /></div>}
        {tab === "client-info" && <div className="clinical-tool-pane"><h2>پرونده {encounter.client}</h2><p>{encounter.age} · {encounter.occupation}</p><p>{encounter.referralBrief}</p><strong>برنامه امروز</strong><span>{goal}</span><strong>جلسات قبلی</strong><span>{history.length ? `${history.length} یادداشت ثبت‌شده` : "این اولین تماس است."}</span></div>}
        {tab === "assessment" && <div className="clinical-tool-pane"><h2>{encounter.assessment.name}</h2><span className="tool-status">{encounter.assessment.status}</span><p>{encounter.assessment.explanation}</p></div>}
      </section>
      {paused && <div className="session-pause-layer"><strong>جلسه را نگه داریم؟</strong><span>پاسخ‌ها، برنامه و پیش‌نویس حفظ می‌شوند؛ خروج به معنی پایان جلسه نیست.</span><button onClick={() => setPaused(false)}>ادامه همین جلسه</button><button onClick={saveDraftAndClose}>ذخیره و بازگشت به میز کار</button></div>}
      <footer className="p2-nil-toolbar"><span><small>زمان داستانی</small><strong>{String(elapsed).padStart(2, "0")}:۰۰ / {encounter.fictionalMinutes}:۰۰</strong></span><button onClick={() => setTab("quick-note")}>یادداشت سریع</button><button onClick={() => setTab("client-info")}>پرونده</button><button onClick={() => setPaused(true)}>توقف و ادامه بعداً</button></footer>
    </main>;
  }

  if (view === "record") return <main className="p2-nil-record"><header><Brand encounter={encounter} /><div><small>پرونده طولی {encounter.client}</small><strong>یادداشت مستقل تماس {encounter.session}</strong></div><span>پیش‌نویس قابل ویرایش</span></header><section><article className="p2-nil-record-context"><h1>ثبت پس از جلسه</h1><p>این یادداشت به مسیر قبلی اضافه می‌شود و هیچ جلسه‌ای را بازنویسی نمی‌کند.</p><div><small>هدف جلسه</small><span>{goal}</span></div><div><small>یادداشت سریع</small><span>{quickNote || "یادداشت سریعی ثبت نشد."}</span></div><button className="secondary-button" onClick={() => setRecord(draftFromConversation(encounter, choices))}>بازسازی پیش‌نویس از انتخاب‌های همین جلسه</button></article><div className="p2-nil-record-fields">{noteFields.map(field => <label key={field.key}><span>{field.label}</span><small>{field.helper}</small><textarea rows={4} value={record[field.key]} onChange={event => setRecord(previous => ({ ...previous, [field.key]: event.target.value }))} /></label>)}</div></section><div className="p2-nil-record-actions"><button className="secondary-button" onClick={() => setView("session")}>بازگشت به گفت‌وگو</button><button className="primary-button" disabled={!noteReady} onClick={() => setView("feedback")}>ثبت نسخه و مرور با دکتر شعبانی</button></div></main>;

  const evidence = encounter.nodes.map((item, index) => ({ node: item, choice: item.choices[choices[index]] })).filter(item => item.choice);
  const gaps = evidence.filter(item => !item.choice.preferred);
  return <main className="p2-nil-feedback" style={{ backgroundImage: `linear-gradient(90deg, rgba(5,15,26,.96), rgba(5,15,26,.45)), url(./visuals/interview-dr-shabani-player-${state.avatarDraft.gender === "man" ? "man" : "woman"}-v1.png)` }}><section><div className="document-kicker">بازخورد جدا از پرونده مراجع</div><h1>مرور تماس {encounter.session} {encounter.client}</h1><p>دکتر شعبانی: «{encounter.supervisor}»</p><div className="p2-nil-feedback-list">{evidence.map(({ node: item, choice }) => <article key={item.id} className={choice.preferred ? "preferred" : "repair"}><strong>{item.title} · {choice.preferred ? "قابل اتکا" : "نیازمند اصلاح"}</strong><p><b>انتخاب تو:</b> {choice.text}</p><p><b>واکنش مراجع:</b> {choice.response}</p>{!choice.preferred && <small><b>پیشنهاد روشن‌تر:</b> {item.choices.find(option => option.preferred)?.text}</small>}</article>)}</div>{gaps.length > 0 && !saved && <label className="p2-review-confirm"><input type="checkbox" checked={repairSeen} onChange={event => setRepairSeen(event.target.checked)} /><span>موارد نیازمند اصلاح را خواندم و برای جلسه بعد نگه می‌دارم.</span></label>}<aside className="p2-nil-feedback-summary"><strong>{evidence.filter(item => item.choice.preferred).length} تصمیم از {encounter.nodes.length} تصمیم به مسیر حرفه‌ای نزدیک بود.</strong><span>این شمار وارد پرونده مراجع نمی‌شود و نتیجه درمان یا صلاحیت کامل نیست.</span></aside><div className="p2-nil-feedback-actions"><button className="secondary-button" onClick={() => setView("record")}>مرور یادداشت</button>{saved ? <button className="primary-button" onClick={onClose}>بازگشت به میز کار</button> : <button className="primary-button" disabled={gaps.length > 0 && !repairSeen} onClick={complete}>ثبت برخورد و بازگشت به تقویم</button>}</div></section></main>;
}
