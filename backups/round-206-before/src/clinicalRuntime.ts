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
    nextPlan: gaps.length ? `پیش از قطعی‌کردن برنامه، مرور ${gaps.map(({ node }) => node.title).join('، ')} با دکتر شعبانی. توافق درمانی انجام‌نشده ثبت نمی‌شود.` : `پاسخ پایانی مراجع: ${evidence.at(-1)?.choice.response ?? 'ثبت نشده'}\nبرنامه دقیق و زمان پیگیری را پس از مرور این گفت‌وگو تکمیل کنید.`
  };
}

export function clientAttempts(client: string, attempts: ProbationEncounterAttempt[], encounters: ProbationEncounterContent[]) {
  return attempts.filter(attempt => encounters.find(item => item.id === attempt.encounterId)?.client === client);
}
