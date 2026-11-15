import type { ClinicalNoteDraft, ProbationEncounterAttempt } from './types';
import { probationEncounters } from './phaseOneData';

export const noteLabels: Record<keyof ClinicalNoteDraft, string> = {
  clientReport: 'گزارش مراجع', therapistObservation: 'مشاهده درمانگر',
  provisionalUnderstanding: 'برداشت موقت', unknowns: 'مجهول‌ها', nextPlan: 'برنامه پیگیری'
};
export type NoteRevision = { at: string; reason: string; record: ClinicalNoteDraft };
export type Addendum = { id: string; client: string; encounterId: string; revisions: { at: string; text: string }[] };
export type Appointment = { day: number; time: string; status: 'scheduled' | 'cancelled' | 'absent'; reason: string };
export type DeskTask = { id: string; client: string; title: string; day: number; done: boolean };
export type DeskMessage = { id: string; from: string; title: string; text: string; at: string; read: boolean; client?: string };
export type Referral = { id: string; client: string; reason: string; summary: string; target: string; consent: boolean; day: number; status: 'review' | 'accepted'; response: string };
export type CaseProfile = { consent: string; functioning: string; medical: string; safety: string; hypothesis: string; plan: string };
export type Continuity = { client: string; status: 'continue' | 'pending' | 'transferred' | 'closed' | 'unknown'; reason: string; owner: string; nextDay: number };
export type LedgerEntry = { id: string; label: string; client: string; day: number; gross: number; center: number; net: number; kind: 'session' | 'expense' | 'webinar'; unit: 'game-credit' };
export type EncounterDraft = { plan: { remember: string; priorities: string; watchFor: string }; record: ClinicalNoteDraft; choices: number[]; nodeIds?: string[]; node: number; quickNote: string; repairs?: string[]; phaseTwoContext?: ProbationEncounterAttempt['phaseTwoContext']; phaseOneContext?:ProbationEncounterAttempt['phaseOneContext'] };
export interface DeskState {
  revisions: Record<string, NoteRevision[]>;
  addenda: Addendum[];
  profiles: Record<string, { at: string; values: CaseProfile }[]>;
  appointments: Record<string, Appointment>;
  tasks: DeskTask[];
  messages: DeskMessage[];
  referrals: Referral[];
  continuity: Continuity[];
  ledger: LedgerEntry[];
  drafts: Record<string, EncounterDraft>;
  quickNotes: Record<string, string>;
  postHistory: { id: string; day: number; title: string; text: string; reviewed: boolean }[];
  webinar: { prepared: boolean; answers: number[]; completed: boolean; corrections: string[] };
  remediation: Record<string, string>;
}
export const freshDesk = (): DeskState => ({ revisions: {}, addenda: [], profiles: {}, appointments: {}, tasks: [], messages: [], referrals: [], continuity: [], ledger: [], drafts: {}, quickNotes: {}, postHistory: [], webinar: { prepared: false, answers: [], completed: false, corrections: [] }, remediation: {} });
export const now = () => new Date().toISOString();
export const uid = () => crypto.randomUUID();
export function message(id: string, title: string, text: string, client?: string): DeskMessage {
  return { id, title, text, client, from: 'دکتر محسن شعبانی', at: now(), read: false };
}
export function addMessage(desk: DeskState, item: DeskMessage): DeskState {
  return desk.messages.some(m => m.id === item.id) ? desk : { ...desk, messages: [...desk.messages, item] };
}
// These credits demonstrate the ledger only. They are NOT a price or a real currency.
export const DEMO_SESSION_CREDITS = 100;
export function recordService(desk: DeskState, encounterId: string): DeskState {
  const encounter = probationEncounters.find(e => e.id === encounterId);
  if (!encounter || desk.ledger.some(e => e.id === encounterId)) return desk;
  const entry: LedgerEntry = { id: encounterId, label: `جلسه ${encounter.session} · ${encounter.client}`, client: encounter.client, day: encounter.day, gross: DEMO_SESSION_CREDITS, center: 50, net: 50, kind: 'session', unit: 'game-credit' };
  const day = desk.appointments[encounterId]?.day ?? encounter.day;
  const next = probationEncounters.find(e => e.client === encounter.client && e.session === encounter.session + 1);
  const tasks = desk.tasks.filter(t => t.id !== `attendance:${encounterId}`).map(t => t.id === `prepare:${encounterId}` ? { ...t, done: true } : t);
  if (next && !tasks.some(t => t.id === `prepare:${next.id}`)) tasks.push({ id: `prepare:${next.id}`, client: encounter.client, title: `مرور پرونده و برنامه پیش از جلسه ${next.session} ${encounter.client}`, day: desk.appointments[next.id]?.day ?? next.day, done: false });
  if (!next && !encounter.safety && !tasks.some(t => t.id === `coordinate:${encounterId}`)) {
    let due = day; let workingDays = 0;
    // Story day 1 is Saturday; Friday is excluded from the coordination deadline.
    while (workingDays < 2) { due += 1; if (due % 7 !== 0) workingDays += 1; }
    tasks.push({ id: `coordinate:${encounterId}`, client: encounter.client, title: `پیگیری هماهنگی ادامه با سارا احمدی؛ تماس یا دریافت مراقبت هنوز تأیید نشده`, day: due, done: false });
  }
  return addMessage({ ...desk, ledger: [...desk.ledger, { ...entry, day }], tasks }, { ...message(`service:${encounterId}`, `ثبت جلسه ${encounter.session} ${encounter.client}`, `یادداشت جلسه و سهم قرارداد در دفتر ثبت شدند.${next ? ` پیش از جلسه ${next.session}، پرونده و برنامه پیگیری را مرور کن.` : ' قدم بعد در مرور پرونده با دکتر شعبانی روشن می‌شود.'}`, encounter.client), from: 'دفتر مرکز' });
}
export function latestRecord(desk: DeskState, id: string, original: ClinicalNoteDraft) {
  return desk.revisions[id]?.at(-1)?.record ?? original;
}
export function reviseRecord(desk: DeskState, id: string, original: ClinicalNoteDraft, record: ClinicalNoteDraft, reason: string): DeskState {
  if (!reason.trim() || Object.values(record).some(v => !v.trim())) return desk;
  const previous = desk.revisions[id] ?? [{ at: '', reason: 'نسخه اولیه ثبت‌شده', record: original }];
  return { ...desk, revisions: { ...desk.revisions, [id]: [...previous, { at: now(), reason: reason.trim(), record }] } };
}
export function completedIds(initial: boolean, attempts: ProbationEncounterAttempt[]) {
  return new Set([...(initial ? ['P1-NIL-01'] : []), ...attempts.map(a => a.encounterId)]);
}
export function appointmentFor(desk: DeskState, id: string): Appointment {
  const e = probationEncounters.find(item => item.id === id)!;
  return desk.appointments[id] ?? { day: e.day, time: e.time.replace(/[۰-۹]/g, n => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(n))), status: 'scheduled', reason: '' };
}
export function validateAppointment(desk: DeskState, id: string, next: Appointment, done: Set<string>): string {
  const index = probationEncounters.findIndex(e => e.id === id);
  if (index < 0 || done.has(id)) return 'جلسه ثبت‌شده قابل جابه‌جایی نیست.';
  const e = probationEncounters[index];
  if (!Number.isInteger(next.day) || next.day < (e.week - 1) * 7 + 1 || next.day > Math.min(e.week * 7, 30)) return 'برای حفظ چینش، روز را در همان هفته انتخاب کن.';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(next.time) || next.time < '08:00' || next.time > '19:00') return 'ساعت بین ۰۸:۰۰ تا ۱۹:۰۰ باشد.';
  const stamp = (a: Appointment) => a.day * 1440 + Number(a.time.slice(0, 2)) * 60 + Number(a.time.slice(3));
  const prev = probationEncounters[index - 1]; const after = probationEncounters[index + 1];
  if ((prev && stamp(next) < stamp(appointmentFor(desk, prev.id)) + 60) || (after && stamp(next) > stamp(appointmentFor(desk, after.id)) - 60)) return 'ترتیب جلسه‌ها و فرصت آماده‌سازی باید حفظ شود؛ زمان دیگری انتخاب کن.';
  if (next.status !== 'scheduled' && !next.reason.trim()) return 'دلیل لغو یا عدم حضور را ثبت کن.';
  return '';
}
