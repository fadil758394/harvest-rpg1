import { state } from "melonjs";
import { AudioFX } from "../systems/audio.js";

export const SCENE_FARM = state.PLAY;
export const SCENE_MINE = state.USER + 1;
export const SCENE_VILLAGE = state.USER + 2;

export const sceneContext = {
  current: "farm", // "farm" | "mine" | "village"
  spawnX: null,
  spawnY: null,
  spawnFacing: "down",
  mineFloor: 1,
};

export function switchScene(zone, opts = {}) {
  sceneContext.current = zone;
  sceneContext.spawnX = opts.x ?? null;
  sceneContext.spawnY = opts.y ?? null;
  sceneContext.spawnFacing = opts.facing ?? "down";
  if (typeof opts.mineFloor === "number") {
    sceneContext.mineFloor = Math.max(1, opts.mineFloor);
  }

  AudioFX.playBgmForZone(zone);

  if (zone === "mine") {
    state.change(SCENE_MINE);
  } else if (zone === "village") {
    state.change(SCENE_VILLAGE);
  } else {
    state.change(SCENE_FARM);
  }
}
