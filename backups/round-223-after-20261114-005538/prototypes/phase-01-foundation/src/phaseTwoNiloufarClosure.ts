import type { ProbationEncounterAttempt } from './types';
import { phaseTwoEncounters } from './phaseTwoData.generated';
import { caseReviewReady, phaseTwoEvidence } from './phaseTwoClinicalRuntime';

export const NILOUFAR_FINAL_ID = 'P2-W3-NIL-03';
export const NILOUFAR_PRE_KEY = 'p2-nil-preclosing-v1';
export const NILOUFAR_CLOSING_KEY = 'p2-nil-closing-v1';
const priorIds = ['P2-W1-NIL-01', 'P2-W2-NIL-02'];
export type NiloufarClosureRecord = {
  version: 1; outcome: 'limited-ending' | 'continue-care'; at: string;
  evidenceSignature: string; preclosingAt: string; note: string;
  therapistLine: string; patientReply: string; contactId: typeof NILOUFAR_FINAL_ID;
};
type PreclosingRecord = { version: 1; status: 'conditional-review'; at: string; evidenceSignature: string };

// A decision is tied to the exact historical disclosures and recorded notes.
// New evidence invalidates it instead of silently rewriting a past decision.
export function niloufarEvidenceSignature(attempts: ProbationEncounterAttempt[], includeFinal = false) {
  const ids = includeFinal ? [...priorIds, NILOUFAR_FINAL_ID] : priorIds;
  return JSON.stringify(ids.map(id => {
    const a = attempts.find(item => item.encounterId === id);
    return a ? { id, nodeIds: a.nodeIds, choices: a.nodeChoices, repairs: a.repairs ?? [], record: a.record, completedAt: a.completedAt } : { id, missing: true };
  }));
}
function parse(raw?: string): Record<string, unknown> | null {
  try { const value: unknown = JSON.parse(raw ?? 'null'); return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null; }
  catch { return null; }
}
export function niloufarHasUnresolvedSafety(attempts: ProbationEncounterAttempt[]) {
  return phaseTwoEncounters.filter(e => e.client === 'نیلوفر').some(e =>
    phaseTwoEvidence(e, attempts.find(a => a.encounterId === e.id)).some(row => row.choice.gate === 'safety' && !row.repaired));
}
export function niloufarPriorReviewAvailable(attempts: ProbationEncounterAttempt[]) {
  return !niloufarHasUnresolvedSafety(attempts) && priorIds.every(id => {
    const a = attempts.find(row => row.encounterId === id);
    const e = phaseTwoEncounters.find(row => row.id === id);
    return a && e && phaseTwoEvidence(e, a).length > 0 && Object.values(a.record).every(value => value.trim().length > 0);
  });
}
export function makeNiloufarPreclosing(attempts: ProbationEncounterAttempt[]): PreclosingRecord | null {
  if (attempts.some(a => a.encounterId === NILOUFAR_FINAL_ID) || !niloufarPriorReviewAvailable(attempts)) return null;
  return { version: 1, status: 'conditional-review', at: new Date().toISOString(), evidenceSignature: niloufarEvidenceSignature(attempts) };
}
export function niloufarPreclosingReady(attempts: ProbationEncounterAttempt[], quickNotes: Record<string, string>) {
  const p = parse(quickNotes[NILOUFAR_PRE_KEY]);
  const final = attempts.find(a => a.encounterId === NILOUFAR_FINAL_ID);
  return Boolean(p && p.version === 1 && p.status === 'conditional-review' && typeof p.at === 'string' &&
    Number.isFinite(Date.parse(p.at)) && (!final || Date.parse(p.at) <= Date.parse(final.completedAt)) &&
    p.evidenceSignature === niloufarEvidenceSignature(attempts) && niloufarPriorReviewAvailable(attempts));
}
export function niloufarClosingEligible(attempts: ProbationEncounterAttempt[], quickNotes: Record<string, string>) {
  return niloufarPreclosingReady(attempts, quickNotes) && caseReviewReady('نیلوفر', attempts);
}
export const niloufarClosingDialogue = {
  'limited-ending': {
    therapistLine: 'تغییرهایی که خودتان گزارش کردید، نیازهای باقی و برنامه بازگشت را کنار هم مرور کردیم. پیشنهاد من پایان همین هدف محدود است، نه این ادعا که دیگر هیچ نگرانی ندارید. با این جمع‌بندی موافقید؟',
    patientReply: 'بله، برای همین هدف موافقم. کنترل لازم را نگه می‌دارم؛ اگر بازبینی‌های اضافه دوباره کار یا خوابم را مختل کرد و با برنامه شخصی کمتر نشد، با مرکز تماس می‌گیرم. خوشحالم که راه کمک‌گرفتن باز می‌ماند.'
  },
  'continue-care': {
    therapistLine: 'برای پایان قطعی هنوز بخش‌هایی نیاز به روشن‌شدن دارد. پیشنهاد می‌کنم پرونده فعال بماند و با دکتر شعبانی ادامه حمایت و قدم بعد را هماهنگ کنیم. امروز پایان درمان را ثبت نمی‌کنیم؛ نظر شما چیست؟',
    patientReply: 'موافقم فعلاً پرونده باز بماند. می‌خواهم بدانم قدم بعد چیست و برای هماهنگی با مرکز در تماس باشم.'
  }
} as const;
export function getNiloufarClosure(attempts: ProbationEncounterAttempt[], quickNotes: Record<string, string>): NiloufarClosureRecord | null {
  const r = parse(quickNotes[NILOUFAR_CLOSING_KEY]);
  const p = parse(quickNotes[NILOUFAR_PRE_KEY]);
  const final = attempts.find(a => a.encounterId === NILOUFAR_FINAL_ID);
  if (!r || r.version !== 1 || !final || !niloufarPreclosingReady(attempts, quickNotes) ||
    r.evidenceSignature !== niloufarEvidenceSignature(attempts, true) || r.preclosingAt !== p?.at ||
    r.contactId !== NILOUFAR_FINAL_ID || typeof r.at !== 'string' || !Number.isFinite(Date.parse(r.at)) || Date.parse(r.at) < Date.parse(final.completedAt) ||
    typeof r.note !== 'string' || (r.outcome !== 'limited-ending' && r.outcome !== 'continue-care')) return null;
  const dialogue = niloufarClosingDialogue[r.outcome];
  if (r.therapistLine !== dialogue.therapistLine || r.patientReply !== dialogue.patientReply ||
    (r.outcome === 'limited-ending' && !niloufarClosingEligible(attempts, quickNotes)) || niloufarHasUnresolvedSafety(attempts)) return null;
  return r as unknown as NiloufarClosureRecord;
}
