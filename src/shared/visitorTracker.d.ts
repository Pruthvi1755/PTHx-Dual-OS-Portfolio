export interface VisitorCounterSnapshot {
  count: number | null;
  visitorId: string | null;
  hasLoaded: boolean;
  telemetryConsent: boolean;
  error: string | null;
}

export function getOrCreateVisitorId(): string;
export function registerCurrentVisitor(): Promise<number | null>;
export function refreshVisitorCount(options?: { force?: boolean }): Promise<number | null>;
export function setTelemetryConsent(enabled: boolean): Promise<boolean>;
export function setActiveThemeUsed(os: "win95" | "macos"): void;
export function trackResumeDownload(): void;
export function flushTelemetry(options?: { useBeacon?: boolean; force?: boolean }): Promise<void>;
export function formatVisitorDigits(count: number | null): string[];
export function useVisitorCounter(): VisitorCounterSnapshot;
