import type { StateStorage } from 'zustand/middleware';

export const SAVE_KEY = 'ravanplus-phase-01-prototype';
const ARCHIVE_KEY = 'ravanplus-previous-stories-v1';
export interface StoryArchive { id: string; at: string; name: string; raw: string }
export function previousStories(): StoryArchive[] {
  try {
    const entries = JSON.parse(localStorage.getItem(ARCHIVE_KEY) ?? '[]');
    return Array.isArray(entries) ? entries.filter(e => e && typeof e.id === 'string' && typeof e.raw === 'string' && typeof e.name === 'string' && typeof e.at === 'string') : [];
  } catch { return []; }
}
// Keep earlier stories recoverable without a blocking dialog or unsolicited download.
// Failure must leave the active save intact; callers reset only after this succeeds.
export function archiveCurrentStory(label?: string) {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return;
  const archiveRaw = localStorage.getItem(ARCHIVE_KEY);
  if (archiveRaw) {
    let parsed: unknown;
    try { parsed = JSON.parse(archiveRaw); } catch { throw Error('آرشیو قبلی قابل خواندن نیست؛ برای حفظ اطلاعات، شروع تازه انجام نشد.'); }
    if (!Array.isArray(parsed) || parsed.length !== previousStories().length) throw Error('نگهداری داستان قبلی انجام نشد. از بخش پیشرفت، یک فایل پشتیبان بگیر.');
  }
  let name = 'داستان قبلی';
  try { name = JSON.parse(raw)?.state?.resumeDraft?.fullName?.trim() || name; } catch { /* Preserve even an unreadable active save. */ }
  if (label) name = `${label} · ${name}`;
  const existing = previousStories();
  if (existing.some(item => item.raw === raw)) return;
  try { localStorage.setItem(ARCHIVE_KEY, JSON.stringify([...existing, { id: crypto.randomUUID(), at: new Date().toISOString(), name, raw }])); }
  catch { throw Error('فضای کافی برای نگهداری داستان قبلی نیست. از بخش پیشرفت، فایل پشتیبان بگیر.'); }
}
export let storageProblem = '';
export const safeStorage: StateStorage = {
  getItem: name => { try { return localStorage.getItem(name); } catch { storageProblem = 'ذخیره مرورگر در دسترس نیست؛ نسخه فایل بگیر.'; return null; } },
  setItem: (name, value) => { try { localStorage.setItem(name, value); storageProblem = ''; } catch { storageProblem = 'ذخیره مرورگر انجام نشد؛ از بخش حفظ پیشرفت نسخه فایل بگیر.'; } window.dispatchEvent(new Event('ravan-save')); },
  removeItem: name => { try { localStorage.removeItem(name); } catch { storageProblem = 'پاک‌کردن ذخیره ممکن نشد.'; } }
};
export function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (!value || (value.version !== undefined && ![0, 2, 3].includes(value.version)) || !value.state || typeof value.state.step !== 'string' || !Array.isArray(value.state.probationAttempts)) return null;
    return value;
  } catch { return null; }
}
const campaignPrefix = 'ravanplus-campaign-review-v1:';
const campaignRanges = {adult: ['AD', 25], couples: ['CP', 32], child: ['CH', 28]} as const;
function allowedCampaignKey(key: string) {
  const [track, id, ...extra] = key.split(':');
  if (extra.length || !Object.hasOwn(campaignRanges, track)) return false;
  if (id === 'view' || id === 'office' || id === 'scheduleEdition') return true;
  const [prefix, max] = campaignRanges[track as keyof typeof campaignRanges];
  return new RegExp('^' + prefix + '-[0-9]{2}$').test(id) && Number(id.slice(3)) >= 1 && Number(id.slice(3)) <= max;
}
function recordValue(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
const nonnegativeInteger = (n: unknown) => Number.isSafeInteger(n) && Number(n) >= 0;
function validMonthlyReview(value: unknown) {
  if (!recordValue(value)) return false;
  if (value.step !== undefined && (!nonnegativeInteger(value.step) || Number(value.step) > 3)) return false;
  if (['reflection','priority','plan','when'].some(k => value[k] !== undefined && typeof value[k] !== 'string')) return false;
  if (value.completed !== undefined && typeof value.completed !== 'boolean') return false;
  if (!value.completed) return true;
  const bill=value.bill;
  return recordValue(bill) && ['gross','center','share','expenses'].every(k => nonnegativeInteger(bill[k])) &&
    bill.gross === Number(bill.center) + Number(bill.share) && bill.net === Number(bill.share) - Number(bill.expenses) &&
    ['reflection','priority','plan','when'].every(k => typeof value[k] === 'string' && String(value[k]).trim());
}
export function campaignBackup(profileId: unknown) {
  const rows: Record<string, unknown> = {};
  if (!profileId || profileId === 'standalone-preview') return rows;
  const prefix = campaignPrefix + profileId + ':';
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(prefix) && allowedCampaignKey(key.slice(prefix.length))) {
      rows[key.slice(prefix.length)] = JSON.parse(localStorage.getItem(key)!);
    }
  }
  return rows;
}
export function validateCampaignBackup(entries: unknown): asserts entries is Record<string, unknown> {
  const invalid = () => new Error('ساختار پرونده‌های مسیر درمانگری در فایل پشتیبان سازگار نیست.');
  if (!recordValue(entries)) throw invalid();
  for (const [key, value] of Object.entries(entries)) {
    if (!allowedCampaignKey(key)) throw invalid();
    if (key.endsWith(':scheduleEdition')) {
      if (!Number.isSafeInteger(value) || Number(value) < 1) throw invalid();
      continue;
    }
    if (!recordValue(value)) throw invalid();
    if (key.endsWith(':office')) {
      if (!Array.isArray(value.expenses) || !value.expenses.every(e => recordValue(e) &&
          typeof e.label === 'string' && e.label.trim() && e.label.length <= 100 &&
          Number.isSafeInteger(e.amount) && Number(e.amount) > 0 &&
          Number.isSafeInteger(e.week) && Number(e.week) > 0)) throw invalid();
      if (value.growth !== undefined && (!recordValue(value.growth) ||
          !Object.entries(value.growth).every(([chapter,note]) => /^(?:[1-9]|1[0-4])$/.test(chapter) && typeof note === 'string'))) throw invalid();
      if (value.monthlyStart !== undefined && (!nonnegativeInteger(value.monthlyStart) || !value.monthlyStart)) throw invalid();
      if (value.monthlyReviews !== undefined && (!recordValue(value.monthlyReviews) ||
          !Object.entries(value.monthlyReviews).every(([month, entry]) => /^[1-9]\d*$/.test(month) && validMonthlyReview(entry)))) throw invalid();
      continue;
    }
    if (key.endsWith(':view')) {
      if (!['desk','room','learn','file','dossier'].includes(String(value.screen))) throw invalid();
      continue;
    }
    if (!recordValue(value.visits) || typeof value.journal !== 'string') throw invalid();
    for (const [number, v] of Object.entries(value.visits)) {
      if (!/^(0|[1-9][0-9]?)$/.test(number) || !recordValue(v) || !Array.isArray(v.priorities) ||
          !v.priorities.every(p => typeof p === 'string') || typeof v.started !== 'boolean' ||
          typeof v.complete !== 'boolean' || !Number.isSafeInteger(v.cursor) || Number(v.cursor) < 0 ||
          !recordValue(v.picks) || !recordValue(v.homework) || typeof v.note !== 'string' ||
          (v.supervisionNote !== undefined && typeof v.supervisionNote !== 'string') ||
          (v.revisions !== undefined && (!Array.isArray(v.revisions) ||
             !v.revisions.every(r => recordValue(r) && typeof r.text === 'string')))) throw invalid();
      const receipt = v.finance;
      if (receipt !== undefined && (!v.complete || !recordValue(receipt) ||
          !['gross','center','share','cost'].every(k => nonnegativeInteger(receipt[k])) ||
          receipt.gross !== Number(receipt.center) + Number(receipt.share))) throw invalid();
    }
  }
}
export function restoreCampaignBackup(entries: Record<string, unknown>, apply: (id: string) => void) {
  const id = crypto.randomUUID();
  const written: string[] = [];
  try {
    for (const [key, value] of Object.entries(entries)) {
      const target = campaignPrefix + id + ':' + key;
      localStorage.setItem(target, JSON.stringify(value));
      written.push(target);
    }
    apply(id);
  } catch (error) {
    for (const key of written) localStorage.removeItem(key);
    throw error;
  }
}
export function downloadSave(state: unknown, filename = 'ravanplus-progress.json') {
  const campaign = campaignBackup(recordValue(state) ? state.campaignProfileId : null);
  const blob = new Blob([JSON.stringify({ format: 'ravanplus-review', version: 3, contentRevision: 'three-track-review', savedAt: new Date().toISOString(), state, campaign })], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

