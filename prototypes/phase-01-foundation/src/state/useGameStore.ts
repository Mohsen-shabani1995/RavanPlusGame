import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { freshDesk, recordService, addMessage, message, type DeskState } from "../deskModel";
import { safeStorage } from "../saveSupport";
import type {
  AvatarConfig,
  CampaignTrack,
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
  WeeklySupervisionAttempt,
  PhaseTwoOpeningScene,
  PhaseTwoContinuityPlan,
  PhaseTwoNiloufarSessionProgress,
  PhaseTwoSupervisionAttempt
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

const defaultPhaseTwoContinuityPlan: PhaseTwoContinuityPlan = {
  niloufarGoal: "",
  niloufarReviewSlot: "شنبه · ۰۹:۳۰",
  arashGoal: "",
  arashReviewSlot: "یکشنبه · ۰۹:۳۰"
};

const defaultPhaseTwoNiloufarSession: PhaseTwoNiloufarSessionProgress = {
  reviewChecks: [],
  sessionGoal: "",
  choices: [],
  quickNote: "",
  note: { ...defaultClinicalNote },
  completedAt: ""
};

const phaseTwoOpeningOrder: PhaseTwoOpeningScene[] = [
  "letter",
  "center",
  "workspace",
  "supervisor",
  "continuity",
  "day-end",
  "referral",
  "week-one"
];

export interface GameState {
  desk: DeskState;
  changeDesk: (change: (desk: DeskState) => DeskState) => void;
  step: ExperienceStep;
  campaignTrack: CampaignTrack | null;
  campaignProfileId: string;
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
  phaseTwoOpeningScene: PhaseTwoOpeningScene;
  phaseTwoMaxOpeningIndex: number;
  phaseTwoToolsSeen: string[];
  phaseTwoSupervisorTopics: string[];
  phaseTwoContinuityPlan: PhaseTwoContinuityPlan;
  phaseTwoResumeEntryAccepted: boolean;
  phaseTwoReferralDecision: "pending" | "accept" | "ask" | "refer";
  phaseTwoReferralReason: string;
  phaseTwoOpeningCompleted: boolean;
  phaseTwoUsesTestFixture: boolean;
  phaseTwoNiloufarSession: PhaseTwoNiloufarSessionProgress;
  phaseTwoAttempts: ProbationEncounterAttempt[];
  phaseTwoSupervisions: PhaseTwoSupervisionAttempt[];
  phaseTwoMonthReviewCompleted: boolean;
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
  setPhaseTwoOpeningScene: (scene: PhaseTwoOpeningScene) => void;
  markPhaseTwoToolSeen: (toolId: string) => void;
  markPhaseTwoSupervisorTopic: (topicId: string) => void;
  updatePhaseTwoContinuityPlan: (patch: Partial<PhaseTwoContinuityPlan>) => void;
  acceptPhaseTwoResumeEntry: () => void;
  setPhaseTwoReferralDecision: (decision: "pending" | "accept" | "ask" | "refer") => void;
  setPhaseTwoReferralReason: (reason: string) => void;
  completePhaseTwoOpening: () => void;
  updatePhaseTwoNiloufarSession: (patch: Partial<PhaseTwoNiloufarSessionProgress>) => void;
  completePhaseTwoEncounter: (attempt: Omit<ProbationEncounterAttempt, "completedAt">) => void;
  completePhaseTwoSupervision: (attempt: Omit<PhaseTwoSupervisionAttempt, "completedAt">) => void;
  completePhaseTwoMonthReview: () => void;
  resetPrototype: () => void;
}

function randomIndex(length: number) {
  return Math.floor(Math.random() * length);
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      desk: freshDesk(),
      changeDesk: (change) => set(state => ({ desk: change(state.desk) })),
      step: "welcome",
      campaignTrack: null,
      campaignProfileId: "",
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
      phaseTwoOpeningScene: "letter",
      phaseTwoMaxOpeningIndex: 0,
      phaseTwoToolsSeen: [],
      phaseTwoSupervisorTopics: [],
      phaseTwoContinuityPlan: defaultPhaseTwoContinuityPlan,
      phaseTwoResumeEntryAccepted: false,
      phaseTwoReferralDecision: "pending",
      phaseTwoReferralReason: "",
      phaseTwoOpeningCompleted: false,
      phaseTwoUsesTestFixture: false,
      phaseTwoNiloufarSession: { ...defaultPhaseTwoNiloufarSession, note: { ...defaultClinicalNote } },
      phaseTwoAttempts: [],
      phaseTwoSupervisions: [],
      phaseTwoMonthReviewCompleted: false,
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
      completeReadiness: () => set(state => ({ readinessCompleted: true, step: "probation-month", desk: addMessage(state.desk, message("welcome-desk", "به میز کارت خوش آمدی", "پیش از هر جلسه پرونده را مرور کن. یادداشت و برنامه پیگیری را ثبت کن و پرسش‌هایت را برای سوپرویژن نگه دار.")) })),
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
      submitClinicalNote: () => set(state => ({ clinicalNoteSubmitted: true, step: "supervision", desk: recordService(state.desk, "P1-NIL-01") })),
      completeSupervisionReview: () => set({ supervisionReviewed: true, weeklySupervisionsCompleted: 1 }),
      completeProbationEncounter: (attempt) =>
        set((state) => state.probationAttempts.some((item) => item.encounterId === attempt.encounterId) ? state : ({
          desk: recordService(state.desk, attempt.encounterId),
          probationAttempts: [...state.probationAttempts, { ...attempt, completedAt: new Date().toISOString() }],
          probationEncounterIndex: Math.min(12, state.probationEncounterIndex + 1)
        })),
      completeWeeklySupervision: (attempt) =>
        set((state) => ({
          weeklySupervisionAttempts: state.weeklySupervisionAttempts.some((item) => item.week === attempt.week)
            ? state.weeklySupervisionAttempts
            : [...state.weeklySupervisionAttempts, { ...attempt, completedAt: new Date().toISOString() }],
          desk: addMessage(state.desk, message(`supervision:${attempt.week}`, `هدف رشد هفته ${attempt.week}`, attempt.growthGoal)),
          weeklySupervisionsCompleted: Math.max(state.weeklySupervisionsCompleted, attempt.week)
        })),
      completeMonthReview: (earnedResumeSkills, monthReviewOutcome) => set(state => {
        if (!state.clinicalNoteSubmitted || state.probationAttempts.length !== 11 || state.weeklySupervisionsCompleted !== 4) return state;
        return { monthReviewCompleted: true, earnedResumeSkills, monthReviewOutcome, step: "phase-one-complete",
          desk: addMessage({ ...state.desk, continuity: [
            { client: "نیلوفر", status: "continue", reason: "ادامه درمان در فصل دوم", owner: "بازیکن زیر نظر شعبانی", nextDay: 32 },
            { client: "آرش", status: "continue", reason: "ادامه ارزیابی و برنامه درمان", owner: "بازیکن زیر نظر شعبانی", nextDay: 33 },
            ...["رها", "کیان", "مهتاب"].map(client => ({ client, status: "pending" as const, reason: "تعیین مسیر ادامه یا انتقال با حفظ مسئولیت", owner: "دکتر شعبانی و تیم مرکز", nextDay: 31 }))
          ] }, message("month-end", "کارنامه ماه و ادامه مسیر", `${monthReviewOutcome}. هدف رشد: ${state.nextChapterGrowthGoal}. پرونده‌ها و اصلاحات برای ادامه محفوظ می‌مانند.`)) };
      }),
      setPhaseTwoOpeningScene: (phaseTwoOpeningScene) => set(state => ({
        phaseTwoOpeningScene,
        phaseTwoMaxOpeningIndex: Math.max(
          state.phaseTwoMaxOpeningIndex,
          phaseTwoOpeningOrder.indexOf(phaseTwoOpeningScene)
        )
      })),
      markPhaseTwoToolSeen: (toolId) => set(state => ({
        phaseTwoToolsSeen: state.phaseTwoToolsSeen.includes(toolId)
          ? state.phaseTwoToolsSeen
          : [...state.phaseTwoToolsSeen, toolId]
      })),
      markPhaseTwoSupervisorTopic: (topicId) => set(state => ({
        phaseTwoSupervisorTopics: state.phaseTwoSupervisorTopics.includes(topicId)
          ? state.phaseTwoSupervisorTopics
          : [...state.phaseTwoSupervisorTopics, topicId]
      })),
      updatePhaseTwoContinuityPlan: (patch) => set(state => ({
        phaseTwoContinuityPlan: { ...state.phaseTwoContinuityPlan, ...patch }
      })),
      acceptPhaseTwoResumeEntry: () => set(state => {
        const experiences = state.resumeDraft.experiences ?? [];
        const alreadyPresent = experiences.some(item => item.organization === "مرکز روان پلاس" && item.role.includes("تحت سوپرویژن"));
        return {
          phaseTwoResumeEntryAccepted: true,
          resumeDraft: {
            ...state.resumeDraft,
            experiences: alreadyPresent ? experiences : [
              ...experiences,
              { role: "روان‌شناس تحت سوپرویژن", organization: "مرکز روان پلاس", from: "ماه اول", until: "ادامه دارد" }
            ]
          }
        };
      }),
      setPhaseTwoReferralDecision: (phaseTwoReferralDecision) => set({ phaseTwoReferralDecision }),
      setPhaseTwoReferralReason: (phaseTwoReferralReason) => set({ phaseTwoReferralReason }),
      completePhaseTwoOpening: () => set({ phaseTwoOpeningCompleted: true }),
      updatePhaseTwoNiloufarSession: (patch) => set(state => ({
        phaseTwoNiloufarSession: { ...state.phaseTwoNiloufarSession, ...patch }
      })),
      completePhaseTwoEncounter: (attempt) => set(state => state.phaseTwoAttempts.some(item => item.encounterId === attempt.encounterId) ? state : ({
        phaseTwoAttempts: [...state.phaseTwoAttempts, { ...attempt, completedAt: new Date().toISOString() }]
      })),
      completePhaseTwoSupervision: (attempt) => set(state => state.phaseTwoSupervisions.some(item => item.week === attempt.week) ? state : ({
        phaseTwoSupervisions: [...state.phaseTwoSupervisions, { ...attempt, completedAt: new Date().toISOString() }]
      })),
      completePhaseTwoMonthReview: () => set({ phaseTwoMonthReviewCompleted: true }),
      resetPrototype: () =>
        set({
          desk: freshDesk(),
          step: "welcome",
          campaignTrack: null,
          campaignProfileId: "",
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
          phaseTwoOpeningScene: "letter",
          phaseTwoMaxOpeningIndex: 0,
          phaseTwoToolsSeen: [],
          phaseTwoSupervisorTopics: [],
          phaseTwoContinuityPlan: defaultPhaseTwoContinuityPlan,
          phaseTwoResumeEntryAccepted: false,
          phaseTwoReferralDecision: "pending",
          phaseTwoReferralReason: "",
          phaseTwoOpeningCompleted: false,
          phaseTwoUsesTestFixture: false,
          phaseTwoNiloufarSession: { ...defaultPhaseTwoNiloufarSession, note: { ...defaultClinicalNote } },
          phaseTwoAttempts: [],
          phaseTwoSupervisions: [],
          phaseTwoMonthReviewCompleted: false,
          previewMode: "full"
        })
    }),
    {
      name: "ravanplus-phase-01-prototype",
      version: 3,
      storage: createJSONStorage(() => safeStorage),
      migrate: (stored) => {
        const prior = stored as Partial<GameState>;
        let desk = { ...freshDesk(), ...prior.desk };
        if (prior.clinicalNoteSubmitted) desk = recordService(desk, "P1-NIL-01");
        for (const item of prior.probationAttempts ?? []) desk = recordService(desk, item.encounterId);
        return { ...prior, desk };
      },
      // Explicit Continue preserves the review-from-start workflow.
      merge: (stored, current) => ({ ...current, ...(stored as Partial<GameState>), desk: { ...freshDesk(), ...(stored as Partial<GameState>)?.desk } }),
      skipHydration: true,
      partialize: (state) => ({
        desk: state.desk,
        step: state.step,
        campaignTrack: state.campaignTrack,
        campaignProfileId: state.campaignProfileId,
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
        earnedResumeSkills: state.earnedResumeSkills,
        phaseTwoOpeningScene: state.phaseTwoOpeningScene,
        phaseTwoMaxOpeningIndex: state.phaseTwoMaxOpeningIndex,
        phaseTwoToolsSeen: state.phaseTwoToolsSeen,
        phaseTwoSupervisorTopics: state.phaseTwoSupervisorTopics,
        phaseTwoContinuityPlan: state.phaseTwoContinuityPlan,
        phaseTwoResumeEntryAccepted: state.phaseTwoResumeEntryAccepted,
        phaseTwoReferralDecision: state.phaseTwoReferralDecision,
        phaseTwoReferralReason: state.phaseTwoReferralReason,
        phaseTwoOpeningCompleted: state.phaseTwoOpeningCompleted,
        phaseTwoUsesTestFixture: state.phaseTwoUsesTestFixture,
        phaseTwoNiloufarSession: state.phaseTwoNiloufarSession
        ,phaseTwoAttempts: state.phaseTwoAttempts
        ,phaseTwoSupervisions: state.phaseTwoSupervisions
        ,phaseTwoMonthReviewCompleted: state.phaseTwoMonthReviewCompleted
      })
    }
  )
);
