import { audio } from "melonjs";

/**
 * Audio Engine modular:
 * - SFX prosedural ringan via Web Audio API (sama seperti game.js)
 * - BGM loop memakai melonJS audio (aset bgm_farm.mp3)
 */
let ctx = null;
let sfxMuted = false;
let bgmEnabled = false;
let currentBgmTrack = null;

function ensureCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

function tone(freq, dur = 0.08, type = "triangle", vol = 0.07, slideTo = null) {
  if (sfxMuted) return;
  ensureCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur);
}

function playTrack(trackName) {
  if (!bgmEnabled) return;
  if (currentBgmTrack === trackName) return;
  if (currentBgmTrack) {
    try {
      audio.stop(currentBgmTrack);
    } catch {
      // abaikan
    }
  }
  try {
    audio.play(trackName, true, null, 0.35);
    currentBgmTrack = trackName;
  } catch {
    currentBgmTrack = null;
  }
}

export const AudioFX = {
  isMuted: () => sfxMuted,
  toggleMute: () => {
    sfxMuted = !sfxMuted;
    return sfxMuted;
  },
  isBgmEnabled: () => bgmEnabled,
  playBgmForZone: (zone) => {
    const track = zone === "mine" ? "bgm_dungeon" : "bgm_farm";
    if (bgmEnabled) playTrack(track);
  },
  toggleBgm: (zone = "farm") => {
    bgmEnabled = !bgmEnabled;
    if (bgmEnabled) {
      playTrack(zone === "mine" ? "bgm_dungeon" : "bgm_farm");
    } else if (currentBgmTrack) {
      try {
        audio.stop(currentBgmTrack);
      } catch {
        // abaikan
      }
      currentBgmTrack = null;
    }
    return bgmEnabled;
  },
  hoe: () => tone(190, 0.08, "square", 0.055, 95),
  water: () => {
    tone(520, 0.07, "sine", 0.06, 760);
    setTimeout(() => tone(640, 0.08, "sine", 0.05, 420), 40);
  },
  plant: () => tone(360, 0.07, "triangle", 0.07, 480),
  harvest: () => {
    tone(523, 0.07, "triangle", 0.07);
    setTimeout(() => tone(659, 0.08, "triangle", 0.07), 55);
    setTimeout(() => tone(784, 0.11, "triangle", 0.07), 110);
  },
  egg: () => {
    tone(660, 0.06, "sine", 0.07, 880);
    setTimeout(() => tone(880, 0.09, "sine", 0.06), 60);
  },
  coin: () => {
    tone(987, 0.06, "square", 0.05);
    setTimeout(() => tone(1318, 0.14, "square", 0.05), 60);
  },
  upgrade: () => {
    [440, 554, 659, 880].forEach((f, i) =>
      setTimeout(() => tone(f, 0.1, "triangle", 0.07), i * 65)
    );
  },
  slash: () => tone(420, 0.06, "sawtooth", 0.05, 170),
  hit: () => {
    tone(260, 0.07, "square", 0.06, 120);
    setTimeout(() => tone(520, 0.05, "triangle", 0.05), 35);
  },
  hurt: () => tone(145, 0.14, "sawtooth", 0.07, 78),
  boom: () => {
    tone(110, 0.22, "sawtooth", 0.08, 42);
    setTimeout(() => tone(220, 0.12, "square", 0.05, 70), 60);
  },
  error: () => tone(160, 0.12, "sawtooth", 0.05, 110),
  cluck: () => {
    tone(540, 0.05, "triangle", 0.045, 760);
    setTimeout(() => tone(420, 0.06, "triangle", 0.04, 340), 55);
  },
  footstep: () => {
    tone(115 + Math.random() * 28, 0.032, "triangle", 0.02, 72);
  },
  cookStart: () => {
    tone(310, 0.07, "sawtooth", 0.035, 190);
    setTimeout(() => tone(240, 0.09, "triangle", 0.035, 160), 65);
  },
  cookDone: () => {
    tone(880, 0.12, "sine", 0.07);
    setTimeout(() => tone(1174, 0.18, "sine", 0.065), 90);
  },
  sleep: () => {
    [523, 440, 392, 330].forEach((n, i) =>
      setTimeout(() => tone(n, 0.16, "sine", 0.06), i * 105)
    );
  },
};
