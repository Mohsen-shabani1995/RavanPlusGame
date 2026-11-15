import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AvatarConfig,
  ConnectionState,
  ExperienceStep,
  PreviewMode,
  ResumeDraft,
  OfferDecision,
  ReadinessAttempt,
  ClinicalChoiceAttempt,
  ClinicalNoteDraft,
  ApplicationStatus,
  ProbationEncounterAttempt,
  WeeklySupervisionAttempt
} from "../types";

const defaultAvatar: AvatarConfig = {
  gender: "woman",
  face: 0,
  skin: 2,
  hair: 1,
  hairColor: 0,
  body: 1,
  outfit: 0,
  outfitColor: 0,
  accessory: 0
};

const defaultResume: ResumeDraft = {
  fullName: "",
  age: "",
  phone: "",
  email: "",
  field: "psychology",
  education: "masters-student",
  workExperience: "",
  workshops: "",
  introduction: ""
};

const defaultClinicalNote: ClinicalNoteDraft = {
  clientReport: "",
  therapistObservation: "",
  provisionalUnderstanding: "",
  unknowns: "",
  nextPlan: ""
};

interface GameState {
  step: ExperienceStep;
  consentAccepted: boolean;
  connection: ConnectionState;
  language: "fa";
  avatarDraft: AvatarConfig;
  avatarConfirmed: boolean;
  resumeDraft: ResumeDraft;
  applicationsSent: boolean;
  submittedClinicIds: string[];
  applicationStatus: ApplicationStatus;
  interviewPrepared: boolean;
  interviewAnswers: number[];
  offerDecision: OfferDecision;
  contractAccepted: boolean;
  orientationStops: string[];
  readinessAttempts: ReadinessAttempt[];
  readinessCompleted: boolean;
  firstCasePriorities: string[];
  firstCasePreparationConfirmed: boolean;
  initialBriefReviewed: boolean;
  clinicalChoices: ClinicalChoiceAttempt[];
  clinicalNoteDraft: ClinicalNoteDraft;
  clinicalNoteSubmitted: boolean;
  supervisionReviewed: boolean;
  probationEncounterIndex: number;
  probationAttempts: ProbationEncounterAttempt[];
  weeklySupervisionsCompleted: number;
  weeklySupervisionAttempts: WeeklySupervisionAttempt[];
  monthReviewCompleted: boolean;
  monthReviewOutcome: string;
  nextChapterGrowthGoal: string;
  earnedResumeSkills: string[];
  previewMode: PreviewMode;
  setStep: (step: ExperienceStep) => void;
  acceptConsent: () => void;
  setConnection: (connection: ConnectionState) => void;
  updateAvatar: (patch: Partial<AvatarConfig>) => void;
  randomizeAvatar: () => void;
  setPreviewMode: (mode: PreviewMode) => void;
  confirmAvatar: () => void;
  updateResume: (patch: Partial<ResumeDraft>) => void;
  sendApplications: () => void;
  submitClinicApplication: (clinicId: string) => void;
  setApplicationStatus: (status: ApplicationStatus) => void;
  completeInterviewPreparation: () => void;
  recordInterviewAnswer: (choice: number) => void;
  setOfferDecision: (decision: OfferDecision) => void;
  acceptContract: () => void;
  completeOrientationStop: (stopId: string) => void;
  recordReadinessAttempt: (attempt: Omit<ReadinessAttempt, "attemptedAt">) => void;
  completeReadiness: () => void;
  toggleFirstCasePriority: (priorityId: string) => void;
  confirmFirstCasePreparation: () => void;
  confirmInitialBriefReview: () => void;
  recordClinicalChoice: (attempt: Omit<ClinicalChoiceAttempt, "recordedAt">) => void;
  updateClinicalNote: (patch: Partial<ClinicalNoteDraft>) => void;
  submitClinicalNote: () => void;
  completeSupervisionReview: () => void;
  completeProbationEncounter: (attempt: Omit<ProbationEncounterAttempt, "completedAt">) => void;
  completeWeeklySupervision: (attempt: Omit<WeeklySupervisionAttempt, "completedAt">) => void;
  completeMonthReview: (skills: string[], outcome: string) => void;
  resetPrototype: () => void;
}

function randomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      step: "welcome",
      consentAccepted: false,
      connection: "idle",
      language: "fa",
      avatarDraft: defaultAvatar,
      avatarConfirmed: false,
      resumeDraft: defaultResume,
      applicationsSent: false,
      submittedClinicIds: [],
      applicationStatus: "browsing",
      interviewPrepared: false,
      interviewAnswers: [],
      offerDecision: "pending",
      contractAccepted: false,
      orientationStops: [],
      readinessAttempts: [],
      readinessCompleted: false,
      firstCasePriorities: [],
      firstCasePreparationConfirmed: false,
      initialBriefReviewed: false,
      clinicalChoices: [],
      clinicalNoteDraft: defaultClinicalNote,
      clinicalNoteSubmitted: false,
      supervisionReviewed: false,
      probationEncounterIndex: 1,
      probationAttempts: [],
      weeklySupervisionsCompleted: 0,
      weeklySupervisionAttempts: [],
      monthReviewCompleted: false,
      monthReviewOutcome: "",
      nextChapterGrowthGoal: "",
      earnedResumeSkills: [],
      previewMode: "full",
      setStep: (step) => set({ step }),
      acceptConsent: () => set({ consentAccepted: true, step: "online-gate" }),
      setConnection: (connection) => set({ connection }),
      updateAvatar: (patch) =>
        set((state) => ({ avatarDraft: { ...state.avatarDraft, ...patch } })),
      randomizeAvatar: () =>
        set((state) => ({
          avatarDraft: {
            ...state.avatarDraft,
            ...(() => {
              const face = randomIndex(12);
              return {
                face,
                gender: face < 6 ? "woman" as const : "man" as const
              };
            })(),
            skin: randomIndex(6),
            hair: randomIndex(4),
            hairColor: randomIndex(5),
            body: randomIndex(3),
            outfit: randomIndex(3),
            outfitColor: randomIndex(4),
            accessory: randomIndex(3)
          }
        })),
      setPreviewMode: (previewMode) => set({ previewMode }),
      confirmAvatar: () => set({ avatarConfirmed: true, step: "resume", previewMode: "full" }),
      updateResume: (patch) =>
        set((state) => ({ resumeDraft: { ...state.resumeDraft, ...patch } })),
      sendApplications: () => set({ applicationsSent: true }),
      submitClinicApplication: (clinicId) =>
        set((state) => {
          const submittedClinicIds = state.submittedClinicIds.includes(clinicId)
            ? state.submittedClinicIds
            : [...state.submittedClinicIds, clinicId];
          return {
            submittedClinicIds,
            applicationsSent: submittedClinicIds.length >= 4
          };
        }),
      setApplicationStatus: (applicationStatus) => set({ applicationStatus }),
      completeInterviewPreparation: () => set({ interviewPrepared: true, step: "interview" }),
      recordInterviewAnswer: (choice) =>
        set((state) => ({ interviewAnswers: [...state.interviewAnswers, choice] })),
      setOfferDecision: (offerDecision) => set({ offerDecision }),
      acceptContract: () => set({ contractAccepted: true, step: "orientation" }),
      completeOrientationStop: (stopId) =>
        set((state) => ({
          orientationStops: state.orientationStops.includes(stopId)
            ? state.orientationStops
            : [...state.orientationStops, stopId]
        })),
      recordReadinessAttempt: (attempt) =>
        set((state) => ({
          readinessAttempts: [
            ...state.readinessAttempts,
            { ...attempt, attemptedAt: new Date().toISOString() }
          ]
        })),
      completeReadiness: () => set({ readinessCompleted: true, step: "probation-month" }),
      toggleFirstCasePriority: (priorityId) =>
        set((state) => ({
          firstCasePriorities: state.firstCasePriorities.includes(priorityId)
            ? state.firstCasePriorities.filter((item) => item !== priorityId)
            : state.firstCasePriorities.length < 3
              ? [...state.firstCasePriorities, priorityId]
              : state.firstCasePriorities
        })),
      confirmFirstCasePreparation: () => set({ firstCasePreparationConfirmed: true }),
      confirmInitialBriefReview: () => set({ initialBriefReviewed: true, step: "clinical-session" }),
      recordClinicalChoice: (attempt) =>
        set((state) => ({
          clinicalChoices: [
            ...state.clinicalChoices,
            { ...attempt, recordedAt: new Date().toISOString() }
          ]
        })),
      updateClinicalNote: (patch) =>
        set((state) => ({ clinicalNoteDraft: { ...state.clinicalNoteDraft, ...patch } })),
      submitClinicalNote: () => set({ clinicalNoteSubmitted: true, step: "supervision" }),
      completeSupervisionReview: () => set({ supervisionReviewed: true, weeklySupervisionsCompleted: 1 }),
      completeProbationEncounter: (attempt) =>
        set((state) => state.probationAttempts.some((item) => item.encounterId === attempt.encounterId) ? state : ({
          probationAttempts: [...state.probationAttempts, { ...attempt, completedAt: new Date().toISOString() }],
          probationEncounterIndex: Math.min(12, state.probationEncounterIndex + 1)
        })),
      completeWeeklySupervision: (attempt) =>
        set((state) => ({
          weeklySupervisionAttempts: state.weeklySupervisionAttempts.some((item) => item.week === attempt.week)
            ? state.weeklySupervisionAttempts
            : [...state.weeklySupervisionAttempts, { ...attempt, completedAt: new Date().toISOString() }],
          weeklySupervisionsCompleted: Math.max(state.weeklySupervisionsCompleted, attempt.week)
        })),
      completeMonthReview: (earnedResumeSkills, monthReviewOutcome) => set({ monthReviewCompleted: true, earnedResumeSkills, monthReviewOutcome, step: "phase-one-complete" }),
      resetPrototype: () =>
        set({
          step: "welcome",
          consentAccepted: false,
          connection: "idle",
          language: "fa",
          avatarDraft: defaultAvatar,
          avatarConfirmed: false,
          resumeDraft: defaultResume,
          applicationsSent: false,
          submittedClinicIds: [],
          applicationStatus: "browsing",
          interviewPrepared: false,
          interviewAnswers: [],
          offerDecision: "pending",
          contractAccepted: false,
          orientationStops: [],
          readinessAttempts: [],
          readinessCompleted: false,
          firstCasePriorities: [],
          firstCasePreparationConfirmed: false,
          initialBriefReviewed: false,
          clinicalChoices: [],
          clinicalNoteDraft: defaultClinicalNote,
          clinicalNoteSubmitted: false,
          supervisionReviewed: false,
          probationEncounterIndex: 1,
          probationAttempts: [],
          weeklySupervisionsCompleted: 0,
          weeklySupervisionAttempts: [],
          monthReviewCompleted: false,
          monthReviewOutcome: "",
          nextChapterGrowthGoal: "",
          earnedResumeSkills: [],
          previewMode: "full"
        })
    }),
    {
      name: "ravanplus-phase-01-prototype",
      // در دوره بازبینی محسن، وضعیت هر اجرا فقط تا زمان بازبودن صفحه زنده است.
      // ساختار persist برای تصمیم فنی آینده حفظ می‌شود اما فعلاً به‌صورت خودکار hydrate نمی‌شود.
      skipHydration: true,
      partialize: (state) => ({
        step: state.step,
        consentAccepted: state.consentAccepted,
        language: state.language,
        avatarDraft: state.avatarDraft,
        avatarConfirmed: state.avatarConfirmed,
        resumeDraft: state.resumeDraft,
        applicationsSent: state.applicationsSent,
        submittedClinicIds: state.submittedClinicIds,
        applicationStatus: state.applicationStatus,
        interviewPrepared: state.interviewPrepared,
        interviewAnswers: state.interviewAnswers,
        offerDecision: state.offerDecision,
        contractAccepted: state.contractAccepted,
        orientationStops: state.orientationStops,
        readinessAttempts: state.readinessAttempts,
        readinessCompleted: state.readinessCompleted,
        firstCasePriorities: state.firstCasePriorities,
        firstCasePreparationConfirmed: state.firstCasePreparationConfirmed,
        initialBriefReviewed: state.initialBriefReviewed,
        clinicalChoices: state.clinicalChoices,
        clinicalNoteDraft: state.clinicalNoteDraft,
        clinicalNoteSubmitted: state.clinicalNoteSubmitted,
        supervisionReviewed: state.supervisionReviewed,
        probationEncounterIndex: state.probationEncounterIndex,
        probationAttempts: state.probationAttempts,
        weeklySupervisionsCompleted: state.weeklySupervisionsCompleted,
        weeklySupervisionAttempts: state.weeklySupervisionAttempts,
        monthReviewCompleted: state.monthReviewCompleted,
        monthReviewOutcome: state.monthReviewOutcome,
        nextChapterGrowthGoal: state.nextChapterGrowthGoal,
        earnedResumeSkills: state.earnedResumeSkills
      })
    }
  )
);
