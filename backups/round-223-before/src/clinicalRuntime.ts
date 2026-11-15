import { legacyClinicalOrder } from "./legacyClinicalOrder";
import type { ClinicalNoteDraft, ProbationEncounterAttempt } from './types';
import type { ProbationEncounterContent } from './phaseOneData';

// Presentation order only: stored answers always retain the original content index.
export function shuffledIndices(count: number): number[] {
  const items = Array.from({ length: count }, (_, index) => index);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function sessionEvidence(encounter: ProbationEncounterContent, choices: number[]) {
  return encounter.nodes.flatMap((node, index) => {
    const choice = node.choices[choices[index]];
    return choice ? [{ node, choice }] : [];
  });
}

export function draftFromConversation(encounter: ProbationEncounterContent, choices: number[]): ClinicalNoteDraft {
  const evidence = sessionEvidence(encounter, choices);
  const gaps = evidence.filter(item => !item.choice.preferred);
  return {
    clientReport: evidence.map(({ node, choice }) => `${node.title}: «${node.clientLine}» — پاسخ به سؤال من: «${choice.response}»`).join('\n\n'),
    therapistObservation: `گفت‌وگوی متنی جلسه ${encounter.session} ثبت شد. مشاهده غیرکلامی تازه‌ای از تصویر ثابت استنباط نمی‌شود.`,
    provisionalUnderstanding: `محور بررسی این جلسه: ${encounter.focus}. برداشت زیر نیازمند بازبینی درمانگر است؛ تشخیص قطعی ثبت نشده است.`,
    unknowns: [...encounter.openQuestions, ...gaps.map(({ node }) => `پوشش ناکافی یا پاسخ محدود در «${node.title}»؛ نیازمند روشن‌سازی.`)].join('\n'),
    nextPlan: (encounter.safety ? (encounter.supervisorInRoom ? 'اولویت همین برخورد: دکتر شعبانی هدایت مراقبت و هماهنگی را بر عهده دارد. اقدام انجام‌شده، مسئول پیگیری و وضعیت تحویل را جدا ثبت کنید؛ پایان صحنه به معنی رفع نگرانی ایمنی نیست.\n' : 'اولویت امروز: مرور تغییر وضعیت با دکتر شعبانی در همین روز؛ منتظر سوپرویژن هفتگی نمانید. تصمیم و اقدام واقعاً انجام‌شده را با مسئول و زمان پیگیری ثبت کنید.\n') : '') + (gaps.length ? `پیش از قطعی‌کردن برنامه، مرور ${gaps.map(({ node }) => node.title).join('، ')} با دکتر شعبانی. توافق درمانی انجام‌نشده ثبت نمی‌شود.` : `پاسخ پایانی مراجع: ${evidence.at(-1)?.choice.response ?? 'ثبت نشده'}\nبرنامه دقیق و زمان پیگیری را پس از مرور این گفت‌وگو تکمیل کنید.`)
  };
}

export function clientAttempts(client: string, attempts: ProbationEncounterAttempt[], encounters: ProbationEncounterContent[]) {
  return attempts.filter(attempt => encounters.find(item => item.id === attempt.encounterId)?.client === client);
}

// Historical answers use stable node IDs. Newly added questions are never invented as old answers.
export function recordedSessionEvidence(encounter: ProbationEncounterContent, attempt: ProbationEncounterAttempt) {
  const ids = attempt.nodeIds ?? legacyClinicalOrder[encounter.id] ?? [];
  return ids.flatMap((id, i) => { const node = encounter.nodes.find(n => n.id === id); const choice = node?.choices[attempt.nodeChoices[i]]; return node && choice ? [{ node, choice }] : []; });
}
export function alignSessionDraft(encounter: ProbationEncounterContent, draft?: { choices: number[]; nodeIds?: string[]; node: number }) {
  if (!draft) return { choices: [] as number[], node: 0 };
  const ids = draft.nodeIds ?? legacyClinicalOrder[encounter.id] ?? [];
  const choices = encounter.nodes.map(n => { const i=ids.indexOf(n.id); return i >= 0 ? draft.choices[i] ?? -1 : -1; });
  const next=choices.findIndex(i=>i<0); return { choices, node: next<0 ? choices.length : next };
}
