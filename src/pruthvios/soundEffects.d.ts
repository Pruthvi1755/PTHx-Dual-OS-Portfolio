export type SoundOS = "win95" | "macos";

export type MacSoundKind =
  | "startup"
  | "appClick"
  | "click"
  | "close"
  | "shutdown";

export type Win95SoundKind =
  | "startup"
  | "chimes"
  | "ding"
  | "chord"
  | "tada"
  | "open"
  | "maximize"
  | "minimize"
  | "close"
  | "shutdown";

export function preloadPruthviOSSounds(): void;
export function playStartupSound(os: SoundOS, enabled?: boolean): void;
export function playShutdownSound(os: SoundOS, enabled?: boolean): void;
export function playClickTone(enabled?: boolean, os?: SoundOS): void;
export function playMacSound(kind?: MacSoundKind, enabled?: boolean): void;
export function playWin95Sound(kind?: Win95SoundKind, enabled?: boolean): void;
