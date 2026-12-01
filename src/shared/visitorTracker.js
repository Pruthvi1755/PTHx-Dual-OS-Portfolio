import { useEffect, useSyncExternalStore } from "react";

const VISITOR_STORAGE_KEY = "pruthvios_visitor_id";
const VISITOR_COOKIE_NAME = "pruthvios_visitor_id";
const CONSENT_STORAGE_KEY = "pruthvios_telemetry_consent";
const CONSENT_COOKIE_NAME = "pruthvios_telemetry_consent";
const SESSION_MARKER_KEY = "pruthvios_visit_session_active";
const BROADCAST_CHANNEL_NAME = "pruthvios_visitor_sync";
const POLL_INTERVAL_MS = 25000;
const TELEMETRY_FLUSH_INTERVAL_MS = 30000;
const MIN_REFRESH_GAP_MS = 8000;
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365 * 5; // 5 years

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUuid(value) {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

function generateUuidV4() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID().toLowerCase();
  }

  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
    return [
      hex.slice(0, 4).join(""),
      hex.slice(4, 6).join(""),
      hex.slice(6, 8).join(""),
      hex.slice(8, 10).join(""),
      hex.slice(10, 16).join(""),
    ].join("-");
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readCookie(name) {
  if (typeof document === "undefined" || !document.cookie) return null;
  const cookies = document.cookie.split(";");
  for (const part of cookies) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(`${name}=`)) continue;
    const rawValue = trimmed.slice(name.length + 1);
    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }
  return null;
}

function writeCookie(name, value) {
  if (typeof document === "undefined") return;
  const isHttps =
    typeof window !== "undefined" && window.location?.protocol === "https:";
  const secureFlag = isHttps ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
}

function readLocalStorage(key) {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors cleanly
  }
}

function readStoredConsent() {
  const fromLs = readLocalStorage(CONSENT_STORAGE_KEY);
  const fromCookie = readCookie(CONSENT_COOKIE_NAME);
  if (fromLs === "true" || fromCookie === "true") {
    if (fromLs !== "true") writeLocalStorage(CONSENT_STORAGE_KEY, "true");
    if (fromCookie !== "true") writeCookie(CONSENT_COOKIE_NAME, "true");
    return true;
  }
  if (fromLs === "false" || fromCookie === "false") {
    if (fromLs !== "false") writeLocalStorage(CONSENT_STORAGE_KEY, "false");
    if (fromCookie !== "false") writeCookie(CONSENT_COOKIE_NAME, "false");
    return false;
  }
  return false;
}

function persistConsentFlag(enabled) {
  const serialized = enabled ? "true" : "false";
  writeLocalStorage(CONSENT_STORAGE_KEY, serialized);
  writeCookie(CONSENT_COOKIE_NAME, serialized);
}

let cachedVisitorId = null;

export function getOrCreateVisitorId() {
  const fromStorage = readLocalStorage(VISITOR_STORAGE_KEY);
  const fromCookie = readCookie(VISITOR_COOKIE_NAME);

  let visitorId = null;
  if (cachedVisitorId && isValidUuid(cachedVisitorId)) {
    visitorId = cachedVisitorId;
  } else if (isValidUuid(fromStorage)) {
    visitorId = fromStorage.trim().toLowerCase();
  } else if (isValidUuid(fromCookie)) {
    visitorId = fromCookie.trim().toLowerCase();
  } else {
    visitorId = generateUuidV4();
  }

  if (fromStorage !== visitorId) {
    writeLocalStorage(VISITOR_STORAGE_KEY, visitorId);
  }
  if (fromCookie !== visitorId) {
    writeCookie(VISITOR_COOKIE_NAME, visitorId);
  }

  // Keep consent synced alongside visitor ID if localStorage was wiped
  if (storeState.telemetryConsent) {
    persistConsentFlag(true);
  } else {
    readStoredConsent();
  }

  cachedVisitorId = visitorId;
  return visitorId;
}

let isSessionInitialized = false;
let currentSessionIsNew = false;

function consumeSessionNewFlag() {
  if (typeof window === "undefined") return false;
  if (isSessionInitialized) return currentSessionIsNew;
  isSessionInitialized = true;
  try {
    const alreadyActive = window.sessionStorage.getItem(SESSION_MARKER_KEY);
    if (alreadyActive === "1") {
      currentSessionIsNew = false;
    } else {
      window.sessionStorage.setItem(SESSION_MARKER_KEY, "1");
      currentSessionIsNew = true;
    }
  } catch {
    currentSessionIsNew = true;
  }
  return currentSessionIsNew;
}

let storeState = {
  count: null,
  visitorId: null,
  hasLoaded: false,
  telemetryConsent: typeof window !== "undefined" ? readStoredConsent() : false,
  error: null,
};

const listeners = new Set();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function setStoreState(partial) {
  storeState = { ...storeState, ...partial };
  emitChange();
}

let broadcastChannel = null;
function getBroadcastChannel() {
  if (
    broadcastChannel ||
    typeof window === "undefined" ||
    typeof BroadcastChannel === "undefined"
  ) {
    return broadcastChannel;
  }

  try {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    broadcastChannel.onmessage = (event) => {
      const payload = event?.data || {};
      const nextPatch = {};
      if (
        typeof payload.count === "number" &&
        Number.isFinite(payload.count) &&
        storeState.count !== payload.count
      ) {
        nextPatch.count = payload.count;
        nextPatch.hasLoaded = true;
        nextPatch.error = null;
      }
      if (
        typeof payload.telemetryConsent === "boolean" &&
        storeState.telemetryConsent !== payload.telemetryConsent
      ) {
        nextPatch.telemetryConsent = payload.telemetryConsent;
        persistConsentFlag(payload.telemetryConsent);
      }
      if (Object.keys(nextPatch).length > 0) {
        setStoreState(nextPatch);
      }
    };
  } catch {
    broadcastChannel = null;
  }

  return broadcastChannel;
}

function publishBroadcast(payload) {
  const channel = getBroadcastChannel();
  if (!channel) return;
  try {
    channel.postMessage(payload);
  } catch {
    // Ignore closed channel
  }
}

let registeredVisitorIdForSession = null;
let inFlightRegisterPromise = null;
let inFlightCountPromise = null;
let inFlightTelemetryPromise = null;
let lastFetchTimestamp = 0;
let pollTimerId = null;
let activeTimerId = null;
let telemetryFlushTimerId = null;
let globalListenersAttached = false;

let activeThemeLabel = null;
let pendingActiveSeconds = 0;
let pendingResumeDownloaded = false;
let pendingSessionIncrementForTelemetry = false;

function getSafeTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

function getSafeBrowserLanguage() {
  if (typeof navigator === "undefined") return null;
  return navigator.language || navigator.languages?.[0] || null;
}

export async function flushTelemetry({ useBeacon = false, force = false } = {}) {
  if (typeof window === "undefined") return;
  if (!storeState.telemetryConsent) return;

  const visitorId = getOrCreateVisitorId();
  const deltaSeconds = pendingActiveSeconds;
  const resumeFlag = pendingResumeDownloaded;
  const sessionFlag = pendingSessionIncrementForTelemetry;

  if (!force && deltaSeconds <= 0 && !resumeFlag && !sessionFlag && !activeThemeLabel) {
    return;
  }

  pendingActiveSeconds = 0;
  pendingResumeDownloaded = false;
  pendingSessionIncrementForTelemetry = false;

  const payload = {
    visitorId,
    consent: true,
    timeZone: getSafeTimezone(),
    browserLanguage: getSafeBrowserLanguage(),
    themeUsed: activeThemeLabel,
    activeTimeDeltaSeconds: deltaSeconds,
    resumeDownloaded: resumeFlag,
    isNewSession: sessionFlag,
  };

  if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    try {
      const blob = new Blob([JSON.stringify(payload)], {
        type: "application/json",
      });
      const queued = navigator.sendBeacon("/api/visitors/telemetry", blob);
      if (queued) return;
    } catch {
      // Fall through to keepalive fetch
    }
  }

  if (inFlightTelemetryPromise && !force) {
    pendingActiveSeconds += deltaSeconds;
    pendingResumeDownloaded = pendingResumeDownloaded || resumeFlag;
    pendingSessionIncrementForTelemetry =
      pendingSessionIncrementForTelemetry || sessionFlag;
    return inFlightTelemetryPromise;
  }

  inFlightTelemetryPromise = (async () => {
    try {
      const response = await fetch("/api/visitors/telemetry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        keepalive: true,
      });
      if (!response.ok) {
        throw new Error(`Telemetry HTTP ${response.status}`);
      }
    } catch {
      // Re-queue unsent counters cleanly on transient error
      pendingActiveSeconds += deltaSeconds;
      pendingResumeDownloaded = pendingResumeDownloaded || resumeFlag;
      pendingSessionIncrementForTelemetry =
        pendingSessionIncrementForTelemetry || sessionFlag;
    } finally {
      inFlightTelemetryPromise = null;
    }
  })();

  return inFlightTelemetryPromise;
}

export function setActiveThemeUsed(os) {
  const normalized = os === "macos" ? "macOS" : os === "win95" ? "Windows 95" : null;
  if (!normalized || activeThemeLabel === normalized) return;
  activeThemeLabel = normalized;
  if (storeState.telemetryConsent) {
    void flushTelemetry({ force: true });
  }
}

export function trackResumeDownload() {
  pendingResumeDownloaded = true;
  if (storeState.telemetryConsent) {
    void flushTelemetry({ force: true });
  }
}

export async function setTelemetryConsent(enabled) {
  const nextConsent = Boolean(enabled);
  persistConsentFlag(nextConsent);
  setStoreState({ telemetryConsent: nextConsent });
  publishBroadcast({ telemetryConsent: nextConsent });

  const visitorId = getOrCreateVisitorId();
  if (nextConsent) {
    pendingSessionIncrementForTelemetry = false;
    await flushTelemetry({ force: true });
    return true;
  }

  pendingActiveSeconds = 0;
  pendingResumeDownloaded = false;
  pendingSessionIncrementForTelemetry = false;

  try {
    await fetch("/api/visitors/telemetry", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({ visitorId, consent: false }),
      cache: "no-store",
      keepalive: true,
    });
  } catch {
    // Ignore transient network errors on opt-out
  }
  return false;
}

export async function registerCurrentVisitor() {
  if (typeof window === "undefined") return storeState.count;

  const visitorId = getOrCreateVisitorId();
  const isNewSession = consumeSessionNewFlag();

  if (storeState.visitorId !== visitorId) {
    setStoreState({ visitorId });
  }

  if (registeredVisitorIdForSession === visitorId && storeState.hasLoaded) {
    return storeState.count;
  }

  if (inFlightRegisterPromise) {
    return inFlightRegisterPromise;
  }

  inFlightRegisterPromise = (async () => {
    try {
      const response = await fetch("/api/visitors/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({ visitorId, isNewSession }),
        cache: "no-store",
        keepalive: true,
      });

      if (!response.ok) {
        throw new Error(`Register HTTP ${response.status}`);
      }

      const data = await response.json();
      if (
        typeof data?.count === "number" &&
        Number.isFinite(data.count) &&
        data.count >= 0
      ) {
        registeredVisitorIdForSession = visitorId;
        lastFetchTimestamp = Date.now();
        const serverConsent =
          typeof data.telemetryConsent === "boolean"
            ? data.telemetryConsent
            : storeState.telemetryConsent;

        const effectiveConsent = storeState.telemetryConsent || serverConsent;
        if (effectiveConsent !== storeState.telemetryConsent) {
          persistConsentFlag(effectiveConsent);
        }

        setStoreState({
          count: data.count,
          visitorId,
          hasLoaded: true,
          telemetryConsent: effectiveConsent,
          error: null,
        });
        publishBroadcast({ count: data.count, telemetryConsent: effectiveConsent });

        if (effectiveConsent) {
          void flushTelemetry({ force: true });
        }
        return data.count;
      }

      throw new Error("Invalid count returned by register endpoint");
    } catch (error) {
      setStoreState({
        visitorId,
        error: error instanceof Error ? error.message : "Failed to register visitor",
      });
      return storeState.count;
    } finally {
      inFlightRegisterPromise = null;
    }
  })();

  return inFlightRegisterPromise;
}

export async function refreshVisitorCount({ force = false } = {}) {
  if (typeof window === "undefined") return storeState.count;

  const visitorId = getOrCreateVisitorId();

  if (registeredVisitorIdForSession !== visitorId) {
    return registerCurrentVisitor();
  }

  const now = Date.now();
  if (!force && now - lastFetchTimestamp < MIN_REFRESH_GAP_MS) {
    return storeState.count;
  }

  if (inFlightCountPromise) {
    return inFlightCountPromise;
  }

  inFlightCountPromise = (async () => {
    try {
      const response = await fetch("/api/visitors/count", {
        method: "GET",
        headers: { "Accept": "application/json" },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Count HTTP ${response.status}`);
      }

      const data = await response.json();
      if (
        typeof data?.count === "number" &&
        Number.isFinite(data.count) &&
        data.count >= 0
      ) {
        lastFetchTimestamp = Date.now();
        if (storeState.count !== data.count || storeState.error !== null) {
          setStoreState({
            count: data.count,
            hasLoaded: true,
            error: null,
          });
        }
        publishBroadcast({ count: data.count });
        return data.count;
      }

      throw new Error("Invalid count payload");
    } catch (error) {
      setStoreState({
        error: error instanceof Error ? error.message : "Failed to refresh count",
      });
      return storeState.count;
    } finally {
      inFlightCountPromise = null;
    }
  })();

  return inFlightCountPromise;
}

function attachGlobalLifecycle() {
  if (globalListenersAttached || typeof window === "undefined") return;
  globalListenersAttached = true;

  getBroadcastChannel();

  const handleVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      void flushTelemetry({ useBeacon: true });
      return;
    }
    void refreshVisitorCount();
  };

  const handlePageHide = () => {
    void flushTelemetry({ useBeacon: true });
  };

  const handleOnline = () => {
    void refreshVisitorCount({ force: true });
    if (storeState.telemetryConsent) {
      void flushTelemetry({ force: true });
    }
  };

  window.addEventListener("online", handleOnline);
  window.addEventListener("pagehide", handlePageHide);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  window.setTimeout(() => {
    getOrCreateVisitorId();
  }, 150);
  window.setTimeout(() => {
    getOrCreateVisitorId();
  }, 1000);

  activeTimerId = window.setInterval(() => {
    if (
      storeState.telemetryConsent &&
      typeof document !== "undefined" &&
      document.visibilityState === "visible"
    ) {
      pendingActiveSeconds += 1;
    }
  }, 1000);

  telemetryFlushTimerId = window.setInterval(() => {
    if (storeState.telemetryConsent && pendingActiveSeconds > 0) {
      void flushTelemetry();
    }
  }, TELEMETRY_FLUSH_INTERVAL_MS);

  pollTimerId = window.setInterval(() => {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") {
      return;
    }
    void refreshVisitorCount();
  }, POLL_INTERVAL_MS);
}

function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (pollTimerId !== null) {
        window.clearInterval(pollTimerId);
        pollTimerId = null;
      }
      if (activeTimerId !== null) {
        window.clearInterval(activeTimerId);
        activeTimerId = null;
      }
      if (telemetryFlushTimerId !== null) {
        window.clearInterval(telemetryFlushTimerId);
        telemetryFlushTimerId = null;
      }
      globalListenersAttached = false;
    }
  };
}

function getSnapshot() {
  return storeState;
}

export function formatVisitorDigits(count) {
  if (typeof count !== "number" || !Number.isFinite(count) || count < 0) {
    return ["-", "-", "-", "-"];
  }
  const raw = String(Math.floor(count));
  const padded = raw.length >= 4 ? raw : raw.padStart(4, "0");
  return padded.split("");
}

export function useVisitorCounter() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    attachGlobalLifecycle();
    void registerCurrentVisitor();
  }, []);

  return snapshot;
}
