import { useEffect, useState } from 'react';
import { useGameStore } from './state/useGameStore';
import { archiveCurrentStory, previousStories, downloadSave, readSave, restoreCampaignBackup, SAVE_KEY, storageProblem, validateCampaignBackup } from './saveSupport';
import { freshDesk, recordService } from './deskModel';
import { probationEncounters } from './phaseOneData';
import { legacyClinicalOrder } from './legacyClinicalOrder';
import { readPhaseTwoSave } from './phaseTwoSave';
import {validInitialClinicalHistory} from './initialClinical226';
import {phaseOneEncounterForAnswers,phaseOneContextAtEntry,validPhaseOneContext} from './phaseOneClinical.round226';
import type {ClinicalChoiceAttempt,WeeklySupervisionAttempt,ProbationEncounterAttempt} from './types';
import {validPhaseOneSupervisionContext} from './phaseOneSupervision.round226';

type Check = (v: unknown) => boolean;
const text: Check = v => typeof v === 'string' && v.length <= 100000;
const bool: Check = v => typeof v === 'boolean';
const number: Check = v => typeof v === 'number' && Number.isFinite(v);
const integer: Check = v => number(v) && Number.isInteger(v);
const array = (check: Check): Check => v => Array.isArray(v) && v.length <= 10000 && v.every(check);
const object = (fields: Record<string, Check>): Check => v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.entries(fields).every(([key, check]) => check((v as Record<string, unknown>)[key]));
const record = (check: Check): Check => v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.entries(v).every(([key, value]) => !['__proto__', 'constructor', 'prototype'].includes(key) && check(value));
const oneOf = (...values: unknown[]): Check => v => values.includes(v);
const note = object({ clientReport: text, therapistObservation: text, provisionalUnderstanding: text, unknowns: text, nextPlan: text });
const plan = object({ remember: text, priorities: text, watchFor: text });
const profile = object({ consent: text, functioning: text, medical: text, safety: text, hypothesis: text, plan: text });
const choice: Check = v => integer(v) && (v as number) >= 0 && (v as number) < 4;
const nodeIds: Check = v => v === undefined || array(text)(v);
const encounterId: Check = v => probationEncounters.some(e => e.id === v);
const deskCheck = object({
  revisions: record(array(object({ at: text, reason: text, record: note }))),
  addenda: array(v => object({ id: text, client: text, encounterId: text, revisions: array(object({ at: text, text })) })(v) && (v as { revisions: unknown[] }).revisions.length > 0),
  profiles: record(array(object({ at: text, values: profile }))),
  appointments: record(object({ day: integer, time: text, status: oneOf('scheduled', 'cancelled', 'absent'), reason: text })),
  tasks: array(object({ id: text, client: text, title: text, day: integer, done: bool })),
  messages: array(object({ id: text, from: text, title: text, text, at: text, read: bool })),
  referrals: array(object({ id: text, client: text, reason: text, summary: text, target: text, consent: bool, day: integer, status: oneOf('review', 'accepted'), response: text })),
  continuity: array(object({ client: text, status: oneOf('continue', 'pending', 'transferred', 'closed', 'unknown'), reason: text, owner: text, nextDay: integer })),
  ledger: array(object({ id: text, label: text, client: text, day: integer, gross: number, center: number, net: number, kind: oneOf('session', 'expense', 'webinar'), unit: oneOf('game-credit') })),
  drafts: record(object({ plan, record: note, choices: array(v => v === -1 || choice(v)), nodeIds, node: integer, quickNote: text, repairs: v => v === undefined || array(text)(v) })),
  quickNotes: record(text), postHistory: array(object({ id: text, day: integer, title: text, text, reviewed: bool })),
  webinar: object({ prepared: bool, answers: array(choice), completed: bool, corrections: array(text) }), remediation: record(text)
});
export function snapshot() {
  if (useGameStore.getState().step === 'welcome') {
    const previous = readSave();
    if (previous) return previous.state;
  }
  return useGameStore.persist.getOptions().partialize!(useGameStore.getState());
}
export function validatedSave(raw: unknown) {
  if (!object({ format: oneOf('ravanplus-review'), version: oneOf(2, 3), state: v => !!v && typeof v === 'object' })(raw)) throw Error('این فایل، نسخه پشتیبان سازگار روان پلاس نیست.');
  const s = (raw as { state: Record<string, unknown> }).state;
  const schema: Record<string, Check> = {
    campaignTrack: oneOf(undefined, null, 'adult', 'couples', 'child'),
    campaignProfileId: v => v === undefined || v === '' || typeof v === 'string' && /^[a-z0-9-]{1,80}$/i.test(v),
    step: oneOf('welcome', 'data-notice', 'online-gate', 'language', 'story-intro', 'character', 'resume', 'applications', 'interview-prep', 'interview', 'offer', 'contract', 'orientation', 'readiness', 'first-case', 'case-review', 'clinical-session', 'case-note', 'supervision', 'probation-month', 'month-review', 'phase-one-complete', 'home', 'phase-two-opening', 'phase-two-workspace'),
    consentAccepted: bool, language: oneOf('fa'),
    avatarDraft: object({ gender: oneOf('man', 'woman'), face: v => integer(v) && (v as number) >= 0 && (v as number) < 12, skin: integer, hair: integer, hairColor: integer, body: integer, outfit: integer, outfitColor: integer, accessory: integer }),
    avatarConfirmed: bool, resumeDraft: object({ fullName: text, age: text, phone: text, email: text, field: oneOf('psychology', 'counseling'), education: oneOf('masters-student', 'phd-student', 'masters-graduate', 'phd-graduate'), workExperience: text, specialization: v => v === undefined || text(v), experiences: v => v === undefined || array(object({ role: text, organization: text, from: text, until: text }))(v), workshops: text, introduction: text }),
    applicationsSent: bool, submittedClinicIds: array(text), applicationStatus: oneOf('browsing', 'reviewing', 'results'), interviewPrepared: bool, interviewAnswers: array(choice), offerDecision: oneOf('pending', 'accepted', 'later', 'declined'), contractAccepted: bool, orientationStops: array(text),
    readinessAttempts: array(object({ questionId: text, choice, correct: bool, attemptedAt: text })), readinessCompleted: bool, firstCasePriorities: array(text), firstCasePreparationConfirmed: bool, initialBriefReviewed: bool,
    clinicalChoices: array(object({ nodeId: v => typeof v === 'string' && /^N(0[1-9]|1[01])$/.test(v), choice, preferred: bool, recordedAt: text })), clinicalNoteDraft: note, clinicalNoteSubmitted: bool, supervisionReviewed: bool,
    probationEncounterIndex: v => integer(v) && (v as number) >= 1 && (v as number) <= 12,
    probationAttempts: array(v => object({ encounterId, nodeChoices: array(choice), nodeIds, preferredChoices: integer, totalChoices: integer, preferred: bool, sessionGoal: text, preSessionPlan: plan, record: note, completedAt: text })(v) && (v as { encounterId: string }).encounterId !== 'P1-NIL-01'),
    weeklySupervisionsCompleted: v => integer(v) && (v as number) >= 0 && (v as number) <= 4,
    weeklySupervisionAttempts: array(object({ week: v => integer(v) && (v as number) >= 1 && (v as number) <= 4, choices: array(choice), growthGoal: text, completedAt: text })),
    monthReviewCompleted: bool, monthReviewOutcome: text, nextChapterGrowthGoal: text, earnedResumeSkills: array(text), desk: deskCheck
  };
  if (!object(schema)(s)) throw Error('ساختار فایل ناقص یا ناسازگار است؛ داده فعلی تغییر نکرد.');
  if(!validInitialClinicalHistory(s.clinicalChoices as ClinicalChoiceAttempt[]))throw Error('گفت‌وگوی اولین جلسه با نسخه ثبت‌شده سازگار نیست؛ داده فعلی تغییر نکرد.');
  if(!(s.weeklySupervisionAttempts as WeeklySupervisionAttempt[]).every(a=>validPhaseOneSupervisionContext(a,s.clinicalChoices as ClinicalChoiceAttempt[])))throw Error('شاهد سوپرویژن با انتخاب‌های واقعی نسخه ذخیره‌شده سازگار نیست.');
  const attempts = s.probationAttempts as ProbationEncounterAttempt[];
  const samePrior=(actual:NonNullable<ProbationEncounterAttempt['phaseOneContext']>,expected:ProbationEncounterAttempt['phaseOneContext'])=>!!expected&&actual.version===expected.version&&actual.previousEncounterId===expected.previousEncounterId&&actual.previousPlan===expected.previousPlan;
  // Round-210 review-only fixture had one synthetic answer without a node ID.
  // Do not apply this compatibility path to real player history.
  if (s.phaseTwoUsesTestFixture === true) for (const a of attempts) {
    if (!a.nodeIds && a.nodeChoices.length === 1 && ['P1-NIL-04', 'P1-ARA-02'].includes(a.encounterId)) {
      a.nodeIds = [probationEncounters.find(e => e.id === a.encounterId)!.nodes[0].id];
    }
  }
  if (new Set(attempts.map(a => a.encounterId)).size !== attempts.length || attempts.some(a => {
    const base=probationEncounters.find(e => e.id === a.encounterId)!;
    if(!validPhaseOneContext(base,a.phaseOneContext))return true;
    if(a.phaseOneContext&&!samePrior(a.phaseOneContext,phaseOneContextAtEntry(base,attempts,s.clinicalChoices as ClinicalChoiceAttempt[])))return true;
    const encounter = phaseOneEncounterForAnswers(base,a.nodeIds??legacyClinicalOrder[a.encounterId]??[],a.phaseOneContext,a.nodeChoices);
    const ids = a.nodeIds ?? legacyClinicalOrder[a.encounterId] ?? [];
    return ids.length !== a.nodeChoices.length || new Set(ids).size !== ids.length || a.nodeChoices.some((c, i) => !encounter.nodes.find(n => n.id === ids[i])?.choices[c]);
  })) throw Error('جلسه‌های فایل با محتوای این نسخه تطابق ندارند.');
  for(const [id,d] of Object.entries((s.desk as {drafts:Record<string,{phaseOneContext?:ProbationEncounterAttempt['phaseOneContext']}>}).drafts)){
    const base=probationEncounters.find(e=>e.id===id);if(!base)continue;
    const expected=phaseOneContextAtEntry(base,attempts,s.clinicalChoices as ClinicalChoiceAttempt[]);
    if(!validPhaseOneContext(base,d.phaseOneContext)||(d.phaseOneContext&&!samePrior(d.phaseOneContext,expected)))throw Error('زمینه پیش‌نویس با توافق ثبت‌شده جلسه پیشین سازگار نیست.');
  }
  return { ...Object.fromEntries(Object.keys(schema).map(key => [key, s[key]])), ...readPhaseTwoSave(s),
    campaignTrack: (s.campaignTrack ?? null) as import('./types').CampaignTrack | null,
    campaignProfileId: (s.campaignProfileId ?? '') as string };
}
function restoreSavedStory(saved: ReturnType<typeof readSave>, archive = false) {
  if (!saved) throw Error('ذخیره قابل خواندن پیدا نشد.');
  let desk = { ...freshDesk(), ...saved.state.desk };
  if (saved.version === undefined || saved.version === 0) {
    if (saved.state.clinicalNoteSubmitted) desk = recordService(desk, 'P1-NIL-01');
    for (const attempt of saved.state.probationAttempts ?? []) desk = recordService(desk, attempt.encounterId);
  }
  const migrated = { ...saved.state, desk };
  const data = validatedSave({ format: 'ravanplus-review', version: 2, state: migrated });
  if (archive) archiveCurrentStory();
  useGameStore.setState(data);
}
export function restoreBrowserSave() { restoreSavedStory(readSave()); }
function PreviousStories() {
  const [entries] = useState(previousStories); const [error, setError] = useState('');
  if (!entries.length) return null;
  return <details className="previous-stories"><summary>داستان‌های قبلی ({entries.length.toLocaleString('fa-IR')})</summary><p>با انتخاب هر داستان، به همان پیشرفت برمی‌گردی. وضعیت فعلی هم نگهداری می‌شود.</p>{[...entries].reverse().map(entry => <div className="previous-story" key={entry.id}><span><strong>{entry.name}</strong><small>{new Date(entry.at).toLocaleString('fa-IR')}</small></span><button className="secondary-button" onClick={() => { try { restoreSavedStory(JSON.parse(entry.raw), true); } catch (e) { setError((e as Error).message); } }}>ادامه این داستان</button></div>)}<p role="alert">{error}</p></details>;
}
export function SavePanel({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState(''); const [warning, setWarning] = useState(storageProblem);
  useEffect(() => { const update = () => setWarning(storageProblem); window.addEventListener('ravan-save', update); return () => window.removeEventListener('ravan-save', update); }, []);
  function exportFile() {
    try {
      downloadSave(snapshot());
      setStatus('فایل پیشرفت و یادداشت‌های مسیرهای این داستان آماده شد.');
    } catch (error) { setStatus((error as Error).message); }
  }
  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > 32 * 1024 * 1024) throw Error('حجم فایل بیش از حد مجاز است.');
      const raw = JSON.parse(await file.text());
      const state = validatedSave(raw);
      if (raw.version === 3) validateCampaignBackup(raw.campaign);
      if (!window.confirm('این داستان از فایل بازیابی شود؟ فایل وضعیت فعلی را هم دریافت می‌کنی.')) return;
      downloadSave(snapshot(), 'ravanplus-before-restore.json');
      const previous = useGameStore.getState();
      const previousRaw = localStorage.getItem(SAVE_KEY);
      function apply(profileId: string) {
        useGameStore.setState({ ...state, campaignProfileId: profileId });
        if (storageProblem) {
          const reason = storageProblem;
          useGameStore.setState(previous);
          throw Error(reason);
        }
      }
      try {
        if (raw.version === 3) restoreCampaignBackup(raw.campaign, apply);
        else apply(state.campaignProfileId);
      } catch (error) {
        if (localStorage.getItem(SAVE_KEY) !== previousRaw) {
          if (previousRaw === null) localStorage.removeItem(SAVE_KEY);
          else localStorage.setItem(SAVE_KEY, previousRaw);
        }
        throw error;
      }
      setStatus('نسخه پشتیبان بازیابی شد.');
    } catch (error) { setStatus((error as Error).message); }
  }
  return <section className="save-panel"><h2>ادامه مسیرت محفوظ بماند</h2>
    <p>فایل پیشرفت، داستان فعال و پرونده‌های سه مسیر آن را برای انتقال به مرورگر یا دستگاه دیگر نگه می‌دارد.</p>
    <div className="desk-actions">
      <button className="primary-button" onClick={exportFile}>دریافت فایل پیشرفت</button>
      {!compact && <label className="secondary-button save-upload">بازیابی از فایل<input type="file" accept=".json,application/json" onChange={e => {
        const file = e.target.files?.[0]; e.target.value = ''; void importFile(file);
      }} /></label>}
    </div><PreviousStories /><p role="status">{status}</p>{warning && <p role="alert">{warning}</p>}</section>;
}
