// Original system & UI audio engine for PruthviOS (Windows 95 + Apple macOS).
import win95StartupSrc from "../assets/startup.mp3";
import win95ChimesSrc from "../assets/chimes.mp3";
import win95DingSrc from "../assets/ding.mp3";
import win95ChordSrc from "../assets/chord.mp3";
import win95TadaSrc from "../assets/tada.mp3";
import win95MaximizeSrc from "../assets/windows-95-sfx-maximize.wav";
import win95MinimizeSrc from "../assets/windows-95-sfx-minimize.wav";

import macBootChimeSrc from "../assets/macos/mac_boot_chime.wav";
import macTinkSrc from "../assets/macos/mac_tink.wav";
import macBlowSrc from "../assets/macos/mac_blow.wav";

const WIN95_SOUNDS = {
  startup: { src: win95StartupSrc, volume: 0.55 },
  chimes: { src: win95ChimesSrc, volume: 0.45 },
  ding: { src: win95DingSrc, volume: 0.28 },
  chord: { src: win95ChordSrc, volume: 0.35 },
  tada: { src: win95TadaSrc, volume: 0.45 },
  open: { src: win95MaximizeSrc, volume: 0.42 },
  maximize: { src: win95MaximizeSrc, volume: 0.42 },
  minimize: { src: win95MinimizeSrc, volume: 0.42 },
  close: { src: win95MinimizeSrc, volume: 0.32 },
  shutdown: { src: win95ChimesSrc, volume: 0.48 },
};

const MACOS_SOUNDS = {
  startup: { src: macBootChimeSrc, volume: 0.72 },
  appClick: { src: macTinkSrc, volume: 0.26 },
  click: { src: macTinkSrc, volume: 0.24 },
  close: { src: macBlowSrc, volume: 0.26 },
  shutdown: { src: macBlowSrc, volume: 0.38 },
};

const templateCache = new Map();
let activeBootAudio = null;

function isAudioAllowed(explicitEnabled) {
  if (typeof explicitEnabled === "boolean") return explicitEnabled;
  if (typeof window === "undefined") return false;
  try {
    const stored = window.localStorage.getItem("pruthvios_sound_enabled");
    return stored !== "false";
  } catch {
    return true;
  }
}

function getTemplate(src) {
  if (typeof Audio === "undefined") return null;
  let audio = templateCache.get(src);
  if (!audio) {
    audio = new Audio(src);
    audio.preload = "auto";
    templateCache.set(src, audio);
  }
  return audio;
}

function playSample(entry, { isBoot = false } = {}) {
  if (!entry || typeof Audio === "undefined") return;
  try {
    if (isBoot && activeBootAudio) {
      activeBootAudio.pause();
      activeBootAudio.currentTime = 0;
      activeBootAudio = null;
    }

    const template = getTemplate(entry.src);
    if (!template) return;

    const player = isBoot ? template : template.cloneNode();
    player.currentTime = 0;
    player.volume = Math.max(0, Math.min(1, entry.volume ?? 0.45));

    if (isBoot) {
      activeBootAudio = player;
    }

    const playPromise = player.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  } catch {
    // Ignore autoplay/browser audio restrictions gracefully
  }
}

// Pre-warm core UI clips silently after module load so first click is instant
export function preloadPruthviOSSounds() {
  if (typeof Audio === "undefined") return;
  [
    win95StartupSrc,
    win95ChimesSrc,
    win95DingSrc,
    win95MaximizeSrc,
    win95MinimizeSrc,
    macBootChimeSrc,
    macTinkSrc,
    macBlowSrc,
  ].forEach(getTemplate);
}

export function playStartupSound(os, enabled) {
  if (!isAudioAllowed(enabled)) return;
  const entry = os === "macos" ? MACOS_SOUNDS.startup : WIN95_SOUNDS.startup;
  playSample(entry, { isBoot: true });
}

export function playShutdownSound(os, enabled) {
  if (!isAudioAllowed(enabled)) return;
  const entry = os === "macos" ? MACOS_SOUNDS.shutdown : WIN95_SOUNDS.shutdown;
  playSample(entry, { isBoot: true });
}

export function playClickTone(enabled, os = "win95") {
  if (!isAudioAllowed(enabled)) return;
  const entry = os === "macos" ? MACOS_SOUNDS.click : WIN95_SOUNDS.ding;
  playSample(entry);
}

export function playMacSound(kind = "appClick", enabled) {
  if (!isAudioAllowed(enabled)) return;
  const entry = MACOS_SOUNDS[kind];
  if (entry) playSample(entry);
}

export function playWin95Sound(kind = "ding", enabled) {
  if (!isAudioAllowed(enabled)) return;
  const entry = WIN95_SOUNDS[kind] || WIN95_SOUNDS.ding;
  playSample(entry);
}
