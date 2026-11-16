import { phaseTwoEncounters } from './phaseTwoData.generated';
import { phaseTwoEncounterForAnswers, phaseTwoContextAtEntry } from './phaseTwoClinicalRuntime';
import type { PhaseTwoBranchContext } from './phaseTwoBranches.round223';
import type { ProbationEncounterAttempt } from './types';

// Explicit allowlist and defaults keep older chapter-one saves compatible without
// retaining unrelated chapter-two progress from the currently running story.
export function readPhaseTwoSave(source: Record<string, unknown>) {
  const blankNote = { clientReport: '', therapistObservation: '', provisionalUnderstanding: '', unknowns: '', nextPlan: '' };
  const defaults = {
    phaseTwoOpeningScene: 'letter', phaseTwoMaxOpeningIndex: 0, phaseTwoToolsSeen: [], phaseTwoSupervisorTopics: [],
    phaseTwoContinuityPlan: { niloufarGoal: '', niloufarReviewSlot: '', arashGoal: '', arashReviewSlot: '' },
    phaseTwoResumeEntryAccepted: false, phaseTwoReferralDecision: 'pending', phaseTwoReferralReason: '',
    phaseTwoOpeningCompleted: false, phaseTwoUsesTestFixture: false,
    phaseTwoNiloufarSession: { reviewChecks: [], sessionGoal: '', choices: [], quickNote: '', note: blankNote, completedAt: '' },
    phaseTwoAttempts: [], phaseTwoSupervisions: [], phaseTwoMonthReviewCompleted: false
  };
  const data = Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, source[key] === undefined ? value : source[key]]));
  const fail = () => { throw Error('داده فصل دوم در فایل ناقص یا ناسازگار است؛ پیشرفت فعلی تغییر نکرد.'); };
  const str = (v: unknown): v is string => typeof v === 'string' && v.length <= 100000;
  const obj = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  const list = (v: unknown): v is unknown[] => Array.isArray(v) && v.length <= 10000;
  const strings = (v: unknown) => list(v) && v.every(str);
  const choices = (v: unknown): v is number[] => list(v) && v.every(x => Number.isInteger(x) && Number(x) >= 0 && Number(x) < 4);
  const note = (v: unknown) => obj(v) && Object.keys(blankNote).every(k => str(v[k]));
  if (!['letter','center','workspace','supervisor','continuity','day-end','referral','week-one'].includes(String(data.phaseTwoOpeningScene))) fail();
  if (!Number.isInteger(data.phaseTwoMaxOpeningIndex) || Number(data.phaseTwoMaxOpeningIndex) < 0 || Number(data.phaseTwoMaxOpeningIndex) > 7) fail();
  for (const k of ['phaseTwoToolsSeen','phaseTwoSupervisorTopics']) if (!strings(data[k])) fail();
  for (const k of ['phaseTwoResumeEntryAccepted','phaseTwoOpeningCompleted','phaseTwoUsesTestFixture','phaseTwoMonthReviewCompleted']) if (typeof data[k] !== 'boolean') fail();
  if (!['pending','accept','ask','refer'].includes(String(data.phaseTwoReferralDecision)) || !str(data.phaseTwoReferralReason)) fail();
  if (!obj(data.phaseTwoContinuityPlan) || !Object.keys(defaults.phaseTwoContinuityPlan).every(k => str((data.phaseTwoContinuityPlan as Record<string, unknown>)[k]))) fail();
  const initial = data.phaseTwoNiloufarSession;
  if (!obj(initial) || !strings(initial.reviewChecks) || !str(initial.sessionGoal) || !choices(initial.choices) || !str(initial.quickNote) || !note(initial.note) || !str(initial.completedAt)) fail();
  const attempts = data.phaseTwoAttempts;
  if (!list(attempts)) fail();
  const ids = new Set();
  for (const a of attempts as unknown[]) {
    if (!obj(a)) { fail(); continue; }
    const encounter = phaseTwoEncounters.find(e => e.id === a.encounterId);
    if (!encounter || ids.has(a.encounterId)) { fail(); continue; } ids.add(a.encounterId);
    if (!choices(a.nodeChoices) || !note(a.record) || !str(a.sessionGoal) || !str(a.completedAt) || !Number.isInteger(a.preferredChoices) || !Number.isInteger(a.totalChoices) || typeof a.preferred !== 'boolean') fail();
    if (!obj(a.preSessionPlan) || !['remember','priorities','watchFor'].every(k => str((a.preSessionPlan as Record<string, unknown>)[k]))) fail();
    if (a.phaseTwoContext !== undefined) {
      // Validate a real predecessor (never another client or a future session).
      const context = a.phaseTwoContext;
      if (!obj(context) || context.version !== 223 || !['agreed','not-agreed','unknown'].includes(String(context.previousPlan)) || !(context.previousEncounterId === null || phaseTwoEncounters.some(e => e.id === context.previousEncounterId && e.client === encounter.client && e.session < encounter.session))) fail();
    }
    if (Array.isArray(a.nodeIds) && a.nodeIds.some(id => typeof id === 'string' && /^(R223-|R224-FAR|R226-|R233-)/.test(id))) {
      const expected = phaseTwoContextAtEntry(encounter, attempts as ProbationEncounterAttempt[]);
      if (!obj(a.phaseTwoContext) || JSON.stringify(a.phaseTwoContext) !== JSON.stringify(expected)) fail();
    }
    const authored = phaseTwoEncounterForAnswers(encounter, a.nodeChoices as number[], a.nodeIds as string[] | undefined, a.phaseTwoContext as PhaseTwoBranchContext | undefined, a.repairs as string[] | undefined);
    const nodeIds = a.nodeIds ?? authored.nodes.filter(n => /-K\d$/.test(n.id)).map(n => n.id);
    if (!strings(nodeIds) || (nodeIds as string[]).length !== (a.nodeChoices as number[]).length || new Set(nodeIds as string[]).size !== (nodeIds as string[]).length) fail();
    (nodeIds as string[]).forEach((id, i) => { if (!authored.nodes.find(n => n.id === id)?.choices[(a.nodeChoices as number[])[i]]) fail(); });
    if (a.repairs !== undefined && (!strings(a.repairs) || !(a.repairs as string[]).every(id => (nodeIds as string[]).includes(id)))) fail();
  }
  const supervisions = data.phaseTwoSupervisions;
  if (!list(supervisions)) fail();
  const weeks = new Set();
  for (const a of supervisions as unknown[]) {
    if (!obj(a) || !Number.isInteger(a.week) || Number(a.week) < 1 || Number(a.week) > 4 || weeks.has(a.week) || !choices(a.choices) || !str(a.growthGoal) || !str(a.completedAt)) { fail(); continue; }
    weeks.add(a.week);
    if (a.nodeIds !== undefined && (!strings(a.nodeIds) || (a.choices as number[]).some(c => c > 2) || (a.nodeIds as string[]).length !== (a.choices as number[]).length || new Set(a.nodeIds as string[]).size !== (a.nodeIds as string[]).length || !(a.nodeIds as string[]).every(id => phaseTwoEncounters.some(e => e.week === a.week && `SUP-${e.id}` === id)))) fail();
  }
  return data;
}
