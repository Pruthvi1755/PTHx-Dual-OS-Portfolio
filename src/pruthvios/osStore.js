import { create } from "zustand";
import {
  playClickTone,
  playShutdownSound,
  playStartupSound,
  preloadPruthviOSSounds,
} from "./soundEffects";

if (typeof window !== "undefined") {
  preloadPruthviOSSounds();
}

export const OS_ROUTES = {
  win95: "/windows95",
  macos: "/macos",
};

const LAST_OS_KEY = "pruthvios_last_os";
const SESSION_ACTIVE_KEY = "pruthvios_active_os";
const SOUND_KEY = "pruthvios_sound_enabled";

function parseOsFromPath(pathname) {
  const clean = (pathname || "/").toLowerCase().replace(/\/+$/, "");
  if (clean === "/windows95" || clean === "/win95") return "win95";
  if (clean === "/macos" || clean === "/mac") return "macos";
  return null;
}

function readStoredSoundEnabled() {
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === "true" || saved === "false") return saved === "true";
  } catch {
    // ignore
  }
  return true;
}

function readReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getInitialBootState() {
  if (typeof window === "undefined") {
    return {
      phase: "desktop",
      activeOS: "macos",
      targetOS: "macos",
      selectedLoginOS: "macos",
    };
  }

  const routeOS = parseOsFromPath(window.location.pathname);
  let sessionOS = null;
  try {
    const rawSession = sessionStorage.getItem(SESSION_ACTIVE_KEY);
    if (rawSession === "win95" || rawSession === "macos") {
      sessionOS = rawSession;
    }
  } catch {
    // ignore
  }

  // Refreshing while actively inside an OS keeps the desktop alive without forcing re-login
  if (routeOS && sessionOS === routeOS) {
    return {
      phase: "desktop",
      activeOS: routeOS,
      targetOS: routeOS,
      selectedLoginOS: routeOS,
    };
  }

  // Direct link to /windows95 or /macos boots seamlessly into that OS
  if (routeOS) {
    return {
      phase: readReducedMotion() ? "desktop" : "booting",
      activeOS: routeOS,
      targetOS: routeOS,
      selectedLoginOS: routeOS,
    };
  }

  // Default entry (/) always opens Apple macOS directly without the dual-boot logon screen
  persistSession("macos", true);
  return {
    phase: "desktop",
    activeOS: "macos",
    targetOS: "macos",
    selectedLoginOS: "macos",
  };
}

function pushOsUrl(os, phase) {
  if (typeof window === "undefined") return;
  const desiredPath = phase === "desktop" || phase === "booting" ? OS_ROUTES[os] : "/";
  if (window.location.pathname !== desiredPath) {
    window.history.pushState({ os, phase }, "", desiredPath);
  }
}

function persistSession(os, active) {
  try {
    localStorage.setItem(LAST_OS_KEY, os);
    if (active) {
      sessionStorage.setItem(SESSION_ACTIVE_KEY, os);
    } else {
      sessionStorage.removeItem(SESSION_ACTIVE_KEY);
    }
  } catch {
    // ignore
  }
}

const initialState = getInitialBootState();

export const usePruthviOSStore = create((set, get) => ({
  phase: initialState.phase,
  activeOS: initialState.activeOS,
  targetOS: initialState.targetOS,
  selectedLoginOS: initialState.selectedLoginOS,
  shutdownAction: "switch", // 'switch' | 'restart' | 'shutdown'
  username: "Guest",
  soundEnabled: readStoredSoundEnabled(),
  pendingQuickAction: null, // { type: 'resume' | 'projects' | 'contact' } | null
  sessionEpoch: 0,

  setSelectedLoginOS: (os) => {
    playClickTone(get().soundEnabled, os);
    set({ selectedLoginOS: os });
    try {
      localStorage.setItem(LAST_OS_KEY, os);
    } catch {
      // ignore
    }
  },

  setUsername: (username) => set({ username: username || "Guest" }),

  toggleSound: () => {
    const next = !get().soundEnabled;
    const os = get().activeOS || get().selectedLoginOS || "win95";
    set({ soundEnabled: next });
    try {
      localStorage.setItem(SOUND_KEY, next ? "true" : "false");
      localStorage.setItem("win95_muted", next ? "false" : "true");
    } catch {
      // ignore
    }
    if (next) playClickTone(true, os);
  },

  setPendingQuickAction: (action) => set({ pendingQuickAction: action }),

  clearPendingQuickAction: () => set({ pendingQuickAction: null }),

  loginAndBoot: (chosenOS, username = "Guest", quickAction = null) => {
    const os = chosenOS || get().selectedLoginOS || "win95";
    const reduced = readReducedMotion();
    const soundEnabled = get().soundEnabled;
    playStartupSound(os, soundEnabled);

    persistSession(os, true);
    const nextPhase = reduced ? "desktop" : "booting";
    pushOsUrl(os, nextPhase);

    set((state) => ({
      selectedLoginOS: os,
      targetOS: os,
      activeOS: os,
      username: username.trim() || "Guest",
      pendingQuickAction: quickAction,
      phase: nextPhase,
      sessionEpoch: state.sessionEpoch + 1,
    }));
  },

  completeBoot: () => {
    const { targetOS } = get();
    persistSession(targetOS, true);
    pushOsUrl(targetOS, "desktop");
    set({
      activeOS: targetOS,
      phase: "desktop",
    });
  },

  skipBoot: () => {
    get().completeBoot();
  },

  // Triggered when switching from Win95 <-> macOS
  switchOS: (nextOS) => {
    const current = get().activeOS;
    playShutdownSound(current, get().soundEnabled);
    const reduced = readReducedMotion();
    persistSession(nextOS, false);
    if (reduced) {
      persistSession(nextOS, true);
      pushOsUrl(nextOS, "desktop");
      set((state) => ({
        targetOS: nextOS,
        activeOS: nextOS,
        selectedLoginOS: nextOS,
        phase: "desktop",
        pendingQuickAction: null,
        sessionEpoch: state.sessionEpoch + 1,
      }));
      return;
    }

    set({
      targetOS: nextOS,
      shutdownAction: "switch",
      phase: current === "win95" && nextOS === "macos" ? "boot-manager" : "switching-shutdown",
      pendingQuickAction: null,
    });
  },

  restartCurrentOS: () => {
    const current = get().activeOS;
    playShutdownSound(current, get().soundEnabled);
    const reduced = readReducedMotion();
    if (reduced) {
      get().loginAndBoot(current, get().username);
      return;
    }
    persistSession(current, false);
    set({
      targetOS: current,
      shutdownAction: "restart",
      phase: "switching-shutdown",
      pendingQuickAction: null,
    });
  },

  completeShutdownSequence: () => {
    const { shutdownAction } = get();
    if (shutdownAction === "shutdown") {
      try {
        sessionStorage.removeItem(SESSION_ACTIVE_KEY);
      } catch {
        // ignore
      }
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        window.history.pushState({ phase: "powered-off" }, "", "/");
      }
      set({ phase: "powered-off" });
      return;
    }
    // For 'switch' or 'restart', show the retro dual-boot manager
    set({ phase: "boot-manager" });
  },

  bootFromManager: (chosenOS) => {
    const os = chosenOS || get().targetOS || "win95";
    playStartupSound(os, get().soundEnabled);
    persistSession(os, true);
    const reduced = readReducedMotion();
    const nextPhase = reduced ? "desktop" : "booting";
    pushOsUrl(os, nextPhase);
    set((state) => ({
      targetOS: os,
      activeOS: os,
      selectedLoginOS: os,
      phase: nextPhase,
      sessionEpoch: state.sessionEpoch + 1,
    }));
  },

  logOut: () => {
    const current = get().activeOS;
    playShutdownSound(current, get().soundEnabled);
    persistSession("macos", true);
    pushOsUrl("macos", "desktop");
    set((state) => ({
      phase: "desktop",
      activeOS: "macos",
      targetOS: "macos",
      selectedLoginOS: "macos",
      pendingQuickAction: null,
      sessionEpoch: state.sessionEpoch + 1,
    }));
  },

  shutDownComputer: () => {
    const current = get().activeOS;
    playShutdownSound(current, get().soundEnabled);
    try {
      sessionStorage.removeItem(SESSION_ACTIVE_KEY);
    } catch {
      // ignore
    }
    if (typeof window !== "undefined" && window.location.pathname !== "/") {
      window.history.pushState({ phase: "powered-off" }, "", "/");
    }
    set({
      phase: "powered-off",
      pendingQuickAction: null,
    });
  },

  powerOnComputer: () => {
    persistSession("macos", true);
    pushOsUrl("macos", "desktop");
    set((state) => ({
      phase: "desktop",
      activeOS: "macos",
      targetOS: "macos",
      selectedLoginOS: "macos",
      sessionEpoch: state.sessionEpoch + 1,
    }));
  },

  syncFromPopState: () => {
    if (typeof window === "undefined") return;
    const routeOS = parseOsFromPath(window.location.pathname);
    if (!routeOS) {
      persistSession("macos", true);
      set((state) => ({
        phase: "desktop",
        activeOS: "macos",
        targetOS: "macos",
        selectedLoginOS: "macos",
        sessionEpoch: state.sessionEpoch + 1,
      }));
      return;
    }
    if (routeOS !== get().activeOS || get().phase !== "desktop") {
      persistSession(routeOS, true);
      set((state) => ({
        targetOS: routeOS,
        activeOS: routeOS,
        selectedLoginOS: routeOS,
        phase: "desktop",
        sessionEpoch: state.sessionEpoch + 1,
      }));
    }
  },
}));
