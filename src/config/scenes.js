import { game, state } from "melonjs";
import { AudioFX } from "../systems/audio.js";
import { clearWorldEffects } from "../systems/effects.js";

export const SCENE_FARM = state.PLAY;
export const SCENE_MINE = state.USER + 1;
export const SCENE_VILLAGE = state.USER + 2;
export const SCENE_HOME = state.USER + 3;

export const sceneContext = {
  current: "farm", // "farm" | "home" | "mine" | "village"
  spawnX: null,
  spawnY: null,
  spawnFacing: "down",
  mineFloor: 1,
  transitionCooldown: 0,
};

export function tickTransitionCooldown(dtSec) {
  if (sceneContext.transitionCooldown > 0) {
    sceneContext.transitionCooldown = Math.max(0, sceneContext.transitionCooldown - dtSec);
  }
}

/**
 * Terapkan batas kamera yang aman di semua ukuran layar:
 * Jika viewport lebih besar dari dunia (misal di dalam Rumah atau Gua),
 * kamera dipusatkan di tengah peta agar tidak pernah terpotong aneh.
 */
export function applyCameraBounds(worldW, worldH, followTarget = null, damping = 0.14) {
  try {
    const vp = game.viewport;
    if (!vp) return;

    const padX = vp.width > worldW ? Math.ceil((vp.width - worldW) / 2) : 0;
    const padY = vp.height > worldH ? Math.ceil((vp.height - worldH) / 2) : 0;

    vp.unfollow();
    vp.setBounds(-padX, -padY, worldW + padX * 2, worldH + padY * 2);

    if (followTarget && padX === 0 && padY === 0) {
      vp.follow(followTarget, vp.AXIS.BOTH, damping);
    } else if (followTarget) {
      const axis =
        padX > 0 && padY > 0
          ? null
          : padX > 0
            ? vp.AXIS.VERTICAL
            : vp.AXIS.HORIZONTAL;
      if (axis !== null) {
        vp.follow(followTarget, axis, damping);
      }
      vp.moveTo(
        padX > 0 ? -padX : vp.pos.x,
        padY > 0 ? -padY : vp.pos.y
      );
    }
  } catch (err) {
    console.error("[applyCameraBounds] error:", err);
  }
}

export function switchScene(zone, opts = {}) {
  const targetState =
    zone === "mine"
      ? SCENE_MINE
      : zone === "village"
        ? SCENE_VILLAGE
        : zone === "home"
          ? SCENE_HOME
          : SCENE_FARM;

  sceneContext.current = zone;
  sceneContext.spawnX = opts.x ?? null;
  sceneContext.spawnY = opts.y ?? null;
  sceneContext.spawnFacing = opts.facing ?? "down";
  sceneContext.transitionCooldown = opts.cooldown ?? 0.65;
  if (typeof opts.mineFloor === "number") {
    sceneContext.mineFloor = Math.max(1, opts.mineFloor);
  }

  clearWorldEffects();
  AudioFX.playBgmForZone(zone);

  try {
    state.change(targetState);
  } catch (err) {
    console.error("[switchScene] Gagal pindah scene ke", zone, err);
  }
}
