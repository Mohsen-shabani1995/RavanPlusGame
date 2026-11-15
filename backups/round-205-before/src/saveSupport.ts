import type { StateStorage } from 'zustand/middleware';

export const SAVE_KEY = 'ravanplus-phase-01-prototype';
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
    if (!value || (value.version !== undefined && ![0, 2].includes(value.version)) || !value.state || typeof value.state.step !== 'string' || !Array.isArray(value.state.probationAttempts)) return null;
    return value;
  } catch { return null; }
}
export function downloadSave(state: unknown, filename = 'ravanplus-progress.json') {
  const blob = new Blob([JSON.stringify({ format: 'ravanplus-review', version: 2, contentRevision: 'phase-one-round204', savedAt: new Date().toISOString(), state }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
