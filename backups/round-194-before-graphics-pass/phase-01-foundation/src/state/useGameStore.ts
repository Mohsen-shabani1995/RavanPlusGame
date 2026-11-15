import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AvatarConfig,
  ConnectionState,
  ExperienceStep,
  PreviewMode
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

interface GameState {
  step: ExperienceStep;
  consentAccepted: boolean;
  connection: ConnectionState;
  language: "fa";
  avatarDraft: AvatarConfig;
  avatarConfirmed: boolean;
  previewMode: PreviewMode;
  setStep: (step: ExperienceStep) => void;
  acceptConsent: () => void;
  setConnection: (connection: ConnectionState) => void;
  updateAvatar: (patch: Partial<AvatarConfig>) => void;
  randomizeAvatar: () => void;
  setPreviewMode: (mode: PreviewMode) => void;
  confirmAvatar: () => void;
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
            gender: Math.random() > 0.5 ? "woman" : "man",
            face: randomIndex(3),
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
      confirmAvatar: () => set({ avatarConfirmed: true, step: "home", previewMode: "full" }),
      resetPrototype: () =>
        set({
          step: "welcome",
          consentAccepted: false,
          connection: "idle",
          language: "fa",
          avatarDraft: defaultAvatar,
          avatarConfirmed: false,
          previewMode: "full"
        })
    }),
    {
      name: "ravanplus-phase-01-prototype",
      partialize: (state) => ({
        step: state.step,
        consentAccepted: state.consentAccepted,
        language: state.language,
        avatarDraft: state.avatarDraft,
        avatarConfirmed: state.avatarConfirmed
      })
    }
  )
);
