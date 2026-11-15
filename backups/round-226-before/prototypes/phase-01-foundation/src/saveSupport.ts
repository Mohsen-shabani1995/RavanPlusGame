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
export function downloadSave(state: unknown, filename = 'ravanplus-progress.json') {
  const blob = new Blob([JSON.stringify({ format: 'ravanplus-review', version: 2, contentRevision: 'phase-two-round217', savedAt: new Date().toISOString(), state }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

