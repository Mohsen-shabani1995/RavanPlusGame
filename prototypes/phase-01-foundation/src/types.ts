export type ExperienceStep =
  | "welcome"
  | "data-notice"
  | "online-gate"
  | "language"
  | "story-intro"
  | "character"
  | "resume"
  | "applications"
  | "interview-prep"
  | "interview"
  | "offer"
  | "contract"
  | "orientation"
  | "readiness"
  | "first-case"
  | "case-review"
  | "clinical-session"
  | "case-note"
  | "supervision"
  | "probation-month"
  | "month-review"
  | "phase-one-complete"
  | "phase-two-opening"
  | "phase-two-workspace"
  | "home";

export type ConnectionState = "idle" | "checking" | "ready" | "offline" | "service-error";
export type PreviewMode = "full" | "face" | "side";
export type CampaignTrack = "adult" | "couples" | "child";
export type GenderPresentation = "woman" | "man";

export interface AvatarConfig {
  gender: GenderPresentation;
  face: number;
  skin: number;
  hair: number;
  hairColor: number;
  body: number;
  outfit: number;
  outfitColor: number;
  accessory: number;
}

export interface PrototypeSave {
  schemaVersion: 1;
  step: ExperienceStep;
  consentAccepted: boolean;
  language: "fa";
  avatarDraft: AvatarConfig;
  avatarConfirmed: boolean;
  updatedAt: string;
}

export interface ResumeDraft {
  fullName: string;
  age: string;
  phone: string;
  email: string;
  field: "psychology" | "counseling";
  education:
    | "masters-student"
    | "phd-student"
    | "masters-graduate"
    | "phd-graduate";
  workExperience: string;
  specialization?: string;
  experiences?: { role: string; organization: string; from: string; until: string }[];
  workshops: string;
  introduction: string;
}

export type ApplicationStatus = "browsing" | "reviewing" | "results";

export type OfferDecision = "pending" | "accepted" | "later" | "declined";

export interface ReadinessAttempt {
  questionId: string;
  choice: number;
  correct: boolean;
  attemptedAt: string;
}

export interface ClinicalChoiceAttempt {
  contentRevision?: 'p1-nil1-r226';
  snapshot?: {patientLine:string;prompt:string;therapistText:string;response:string};
  nodeId: string;
  choice: number;
  preferred: boolean;
  recordedAt: string;
}

export interface ClinicalNoteDraft {
  clientReport: string;
  therapistObservation: string;
  provisionalUnderstanding: string;
  unknowns: string;
  nextPlan: string;
}

export interface ProbationEncounterAttempt {
  phaseOneContext?: {version:226;previousEncounterId:string;previousPlan:'agreed'|'not-agreed'|'unknown'};
  phaseTwoContext?: { version: 223; previousEncounterId: string | null; previousPlan: 'agreed' | 'not-agreed' | 'unknown' };
  repairs?: string[];
  encounterId: string;
  nodeChoices: number[];
  nodeIds?: string[];
  preferredChoices: number;
  totalChoices: number;
  preferred: boolean;
  sessionGoal: string;
  preSessionPlan: {
    remember: string;
    priorities: string;
    watchFor: string;
  };
  record: ClinicalNoteDraft;
  completedAt: string;
}

export interface WeeklySupervisionAttempt {
  week: number;
  choices: number[];
  growthGoal: string;
  completedAt: string;
  contentRevision?: 'p1-supervision-r226';
  initialClinicalEvidence?: {nodeId:string;choice:number}[];
}

export type PhaseTwoOpeningScene =
  | "letter"
  | "center"
  | "workspace"
  | "supervisor"
  | "continuity"
  | "day-end"
  | "referral"
  | "week-one";

export interface PhaseTwoContinuityPlan {
  niloufarGoal: string;
  niloufarReviewSlot: string;
  arashGoal: string;
  arashReviewSlot: string;
}

export interface PhaseTwoNiloufarSessionProgress {
  reviewChecks: string[];
  sessionGoal: string;
  choices: number[];
  quickNote: string;
  note: ClinicalNoteDraft;
  completedAt: string;
}

export interface PhaseTwoSupervisionAttempt {
  nodeIds?: string[];
  week: number;
  choices: number[];
  growthGoal: string;
  completedAt: string;
}
