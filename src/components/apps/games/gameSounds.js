// Web Audio synthesizer for retro Windows 95 games (Snake, Chess, Solitaire).
// Shared module so zero audio logic is duplicated across game components.

let gameAudioCtx = null;

function getCtx() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!gameAudioCtx) {
    gameAudioCtx = new Ctx();
  }
  if (gameAudioCtx.state === "suspended") {
    gameAudioCtx.resume().catch(() => {});
  }
  return gameAudioCtx;
}

function playTone({
  freq = 440,
  endFreq = null,
  type = "square",
  duration = 0.08,
  gain = 0.05,
  delay = 0,
}) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + duration);
    }

    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  } catch {
    // Ignore blocked audio context safely
  }
}

function playSequence(notes, enabled = true) {
  if (!enabled) return;
  notes.forEach((n) => playTone(n));
}

// ---------------- Snake SFX ----------------
export function playSnakeEat(enabled = true) {
  playSequence(
    [
      { freq: 523.25, duration: 0.055, gain: 0.055, type: "square", delay: 0 },
      { freq: 783.99, duration: 0.09, gain: 0.06, type: "square", delay: 0.045 },
    ],
    enabled,
  );
}

export function playSnakeTurn(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 240, endFreq: 200, type: "triangle", duration: 0.02, gain: 0.018 });
}

export function playSnakeCrash(enabled = true) {
  playSequence(
    [
      { freq: 240, endFreq: 110, type: "sawtooth", duration: 0.16, gain: 0.07, delay: 0 },
      { freq: 130, endFreq: 55, type: "sawtooth", duration: 0.24, gain: 0.07, delay: 0.14 },
    ],
    enabled,
  );
}

// ---------------- Chess SFX ----------------
export function playChessSelect(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 480, endFreq: 380, type: "sine", duration: 0.025, gain: 0.025 });
}

export function playChessMove(enabled = true) {
  playSequence(
    [
      { freq: 210, endFreq: 115, type: "triangle", duration: 0.055, gain: 0.08, delay: 0 },
      { freq: 520, endFreq: 280, type: "sine", duration: 0.022, gain: 0.025, delay: 0.005 },
    ],
    enabled,
  );
}

export function playChessCapture(enabled = true) {
  playSequence(
    [
      { freq: 280, endFreq: 95, type: "sawtooth", duration: 0.075, gain: 0.07, delay: 0 },
      { freq: 160, endFreq: 75, type: "triangle", duration: 0.09, gain: 0.08, delay: 0.025 },
    ],
    enabled,
  );
}

export function playChessCheck(enabled = true) {
  playSequence(
    [
      { freq: 659.25, duration: 0.07, gain: 0.05, type: "triangle", delay: 0 },
      { freq: 880, duration: 0.13, gain: 0.055, type: "triangle", delay: 0.065 },
    ],
    enabled,
  );
}

export function playChessGameOver(won, enabled = true) {
  if (won) {
    playSequence(
      [
        { freq: 523.25, duration: 0.09, gain: 0.055, type: "triangle", delay: 0 },
        { freq: 659.25, duration: 0.09, gain: 0.055, type: "triangle", delay: 0.09 },
        { freq: 783.99, duration: 0.18, gain: 0.065, type: "triangle", delay: 0.18 },
      ],
      enabled,
    );
  } else {
    playSequence(
      [
        { freq: 392, duration: 0.11, gain: 0.055, type: "triangle", delay: 0 },
        { freq: 349.23, duration: 0.11, gain: 0.055, type: "triangle", delay: 0.11 },
        { freq: 293.66, duration: 0.2, gain: 0.06, type: "triangle", delay: 0.22 },
      ],
      enabled,
    );
  }
}

// ---------------- Solitaire SFX ----------------
export function playCardFlip(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 840, endFreq: 420, type: "triangle", duration: 0.032, gain: 0.035 });
}

export function playCardPlace(enabled = true) {
  if (!enabled) return;
  playTone({ freq: 290, endFreq: 170, type: "sine", duration: 0.04, gain: 0.05 });
}

export function playCardFoundation(enabled = true) {
  playSequence(
    [
      { freq: 587.33, duration: 0.06, gain: 0.05, type: "triangle", delay: 0 },
      { freq: 880, duration: 0.1, gain: 0.055, type: "triangle", delay: 0.05 },
    ],
    enabled,
  );
}

export function playSolitaireDeal(enabled = true) {
  playSequence(
    [0, 0.045, 0.09, 0.135].map((delay, idx) => ({
      freq: 540 + idx * 70,
      endFreq: 380,
      type: "triangle",
      duration: 0.03,
      gain: 0.035,
      delay,
    })),
    enabled,
  );
}

export function playSolitaireWin(enabled = true) {
  playSequence(
    [523.25, 659.25, 783.99, 1046.5].map((freq, idx) => ({
      freq,
      type: "triangle",
      duration: 0.14,
      gain: 0.06,
      delay: idx * 0.09,
    })),
    enabled,
  );
}
