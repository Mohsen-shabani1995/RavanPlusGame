// Authored review prototype. Clinical signoff is independent of type/build checks.
export type P3Choice = {
  id: string; text: string; response: string; preferred: boolean; reason: string;
  plan?: 'agreed' | 'not-agreed'; safety?: boolean;
  planScope?: 'in-session' | 'between-sessions';
  intervention?: 'performed' | 'not-performed';
  interventionWithoutCurrentPlan?: 'performed' | 'not-performed';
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
export type P3RecordContext={observation:string;workingHypothesis:string;counterEvidence:string;supportingTurnIds:string[];knowledgeStatus:'provisional'|'insufficient';actionOwner:string;actionDue:string};
export type P3Answer = {
  turnId: string; choiceId: string; cue: string; text: string; response: string;
  preferred: boolean; reason: string; plan?: 'agreed' | 'not-agreed'; safety?: boolean;
  planScope?: 'in-session' | 'between-sessions'; intervention?: 'performed' | 'not-performed';
};
// Missing revision is the historical R226 script, including a zero-answer draft.
// Once a draft starts its words and scoring remain pinned through completion.
export type P3ClinicalRevision = 'r226' | 'r230' | 'r233';
export type P3Attempt = {
  encounter: string; answers: P3Answer[]; goal: string; note: P3Note;
  clinicalRevision?: P3ClinicalRevision;
  personalNote: string; priorAgreement: boolean; completedAt: string;
  recordContext?:P3RecordContext;
  safetyActions?: Record<string,'assessed-supported'|'consulted-supported'>;
  safetyWork?: Record<string,{step:number;choices:string[];mode?:'routine-r228'|'assessment-r229';assessmentReviewed?:boolean;route?:'supervisor'|'alternate';received?:boolean;coordinated?:boolean}>;
};
export type P3Draft = Omit<P3Attempt, 'completedAt'> & { reviewed: boolean; view: 'chart' | 'session' | 'note'; node: number };
export type P3Review = {
  week: number; reviewedIds: string[]; caseNotes: Record<string, string>;
  therapistNote: string; completedAt: string; casePlans?: Record<string, string>;
  learningActions?: Record<string,P3LearningAction>;
};
export type P3LearningAction={action:string;targetEncounter:string;status:'planned'|'needs-practice'|'not-observed'|'evidence-linked';evidenceId?:string};
export type P3InheritedReview={id:string;chapter:number;week:number;client:string;label:string;text:string;kind:'case-supervision'|'case-learning';at?:string};
export type P3GrowthNote={id:string;chapter:number;week?:number;label:string;text:string;at?:string};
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
  supervisionHistory?: P3InheritedReview[]; growthHistory?: P3GrowthNote[];
  reviewSource?: boolean;
  priorFinance?: P3PriorFinance;
};
export type P3Save = {
  version: 1; revision: 'p3-r226'; fixture: boolean; opening: number; openingDone: boolean;
  attempts: P3Attempt[]; drafts: Record<string, P3Draft>; reviews: P3Review[];
  readNotices: string[]; monthDone: boolean; activeView: string; source: P3Source;
  consultation: Record<string, { question: string; reply: string }>;
  recordRevisions: { encounter: string; note: P3Note; at: string; reason?:string }[];
  earnedResume: boolean;
  reviewDrafts?: Record<number, Omit<P3Review, 'completedAt'>>;
};
