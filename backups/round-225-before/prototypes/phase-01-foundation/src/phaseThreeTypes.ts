// Authored review prototype. Clinical signoff is independent of type/build checks.
export type P3Choice = {
  id: string; text: string; response: string; preferred: boolean; reason: string;
  plan?: 'agreed' | 'not-agreed'; safety?: boolean;
  responseWithoutPriorPlan?: string; responseWithoutCurrentPlan?: string;
  textWithoutPriorPlan?: string; textWithoutCurrentPlan?: string;
  reasonWithoutPriorPlan?: string; reasonWithoutCurrentPlan?: string;
};
export type P3Turn = {
  id: string; title: string;
  kind: 'opening' | 'review' | 'agenda' | 'assessment' | 'formulation' | 'intervention' | 'reflection' | 'agreement' | 'closing';
  cue: string; withoutPriorPlan?: string; withoutCurrentPlan?: string;
  choices: P3Choice[];
};
export type P3SessionScript = {
  key: string; client: string; focus: string; opening: string; sourceIds: string[];
  continuity: { known: string; priorPlan: string; ifNoPlan: string; next: string };
  turns: P3Turn[];
};
export type P3Encounter = P3SessionScript & {
  week: number; day: number; time: string; session: number; phaseSession: number;
  fictionalMinutes: number; predecessor: string | null; caseId: string;
};
export type P3Note = { report: string; understanding: string; remaining: string; nextPlan: string };
export type P3Answer = {
  turnId: string; choiceId: string; cue: string; text: string; response: string;
  preferred: boolean; reason: string; plan?: 'agreed' | 'not-agreed'; safety?: boolean;
};
export type P3Attempt = {
  encounter: string; answers: P3Answer[]; goal: string; note: P3Note;
  personalNote: string; priorAgreement: boolean; completedAt: string;
};
export type P3Draft = Omit<P3Attempt, 'completedAt'> & { reviewed: boolean; view: 'chart' | 'session' | 'note'; node: number };
export type P3Review = {
  week: number; reviewedIds: string[]; caseNotes: Record<string, string>;
  therapistNote: string; completedAt: string; casePlans?: Record<string, string>;
};
export type P3History = { id: string; client: string; label: string; note: P3Note; fixture: boolean };
export type P3FinanceEntry = {
  id: string; chapter: 1 | 2 | 3; label: string;
  kind: 'session' | 'expense' | 'webinar';
  gross: number; center: number; net: number; unit: 'game-credit';
  origin: 'recorded-ledger' | 'completed-visit';
};
export type P3PriorFinance = {
  version: 1; entries: P3FinanceEntry[]; missingSessionIds: string[];
  reviewSource: boolean; standaloneReview: boolean;
};
export type P3Source = {
  id: string; name: string; gender: 'man' | 'woman'; history: P3History[];
  agreement: Record<string, boolean>; niloufar: string; kamran: string;
  inheritedSkills: string[];
  reviewSource?: boolean;
  priorFinance?: P3PriorFinance;
};
export type P3Save = {
  version: 1; revision: 'p3-r224'; fixture: boolean; opening: number; openingDone: boolean;
  attempts: P3Attempt[]; drafts: Record<string, P3Draft>; reviews: P3Review[];
  readNotices: string[]; monthDone: boolean; activeView: string; source: P3Source;
  consultation: Record<string, { question: string; reply: string }>;
  recordRevisions: { encounter: string; note: P3Note; at: string }[];
  earnedResume: boolean;
  reviewDrafts?: Record<number, Omit<P3Review, 'completedAt'>>;
};
