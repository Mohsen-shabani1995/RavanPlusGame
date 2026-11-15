export type ExperienceStep =
  | "welcome"
  | "data-notice"
  | "online-gate"
  | "language"
  | "character"
  | "home";

export type ConnectionState = "idle" | "checking" | "ready" | "offline" | "service-error";
export type PreviewMode = "full" | "face" | "side";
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
