import { Application, audio, input, loader, state, video } from "melonjs";
import { ALL_ASSETS } from "./config/assets.js";
import {
  SCENE_FARM,
  SCENE_HOME,
  SCENE_MINE,
  SCENE_VILLAGE,
  sceneContext,
} from "./config/scenes.js";
import { FarmStage } from "./scenes/FarmStage.js";
import { HomeStage } from "./scenes/HomeStage.js";
import { MineStage } from "./scenes/MineStage.js";
import { VillageStage } from "./scenes/VillageStage.js";
import { initFishingUI } from "./systems/fishing.js";
import { quickEatFirstFood } from "./systems/cooking.js";
import { initContestUI } from "./systems/contest.js";
import { openFastTravelModal } from "./systems/bundles.js";
import { initOverlayLoop } from "./systems/effects.js";
import { openBuildMenu, setBuildMode } from "./systems/structures.js";
import { initHUD, showToast } from "./ui/hud.js";
import { initModals, openModal } from "./ui/modals.js";
import { initTouchControls } from "./ui/touchControls.js";

async function bootstrap() {
  const screenEl = document.getElementById("melon-screen");

  // Fullscreen 1-layar proporsional (1:1 square pixel, anti-gepeng):
  // scaleMethod "fill-max" mengisi 100% layar edge-to-edge dengan rasio desain 840x560 (3:2)
  const app = new Application(840, 560, {
    parent: "melon-screen",
    scaleTarget: screenEl,
    renderer: video.AUTO,
    scale: "auto",
    scaleMethod: "fill-max",
    antiAlias: false,
    textureFilter: "nearest",
    backgroundColor: "#1c1410",
  });

  await app.init();
  initOverlayLoop();
  audio.init("mp3");

  // Binding keyboard gerak, aksi & tebas pedang
  input.bindKey(input.KEY.LEFT, "left");
  input.bindKey(input.KEY.A, "left");
  input.bindKey(input.KEY.RIGHT, "right");
  input.bindKey(input.KEY.D, "right");
  input.bindKey(input.KEY.UP, "up");
  input.bindKey(input.KEY.W, "up");
  input.bindKey(input.KEY.DOWN, "down");
  input.bindKey(input.KEY.S, "down");
  input.bindKey(input.KEY.SPACE, "action");
  input.bindKey(input.KEY.E, "action");
  input.bindKey(input.KEY.F, "attack");

  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
  });

  await loader.preload(ALL_ASSETS);

  const stages = {
    farm: new FarmStage(),
    home: new HomeStage(),
    mine: new MineStage(),
    village: new VillageStage(),
  };

  state.set(SCENE_FARM, stages.farm);
  state.set(SCENE_HOME, stages.home);
  state.set(SCENE_MINE, stages.mine);
  state.set(SCENE_VILLAGE, stages.village);
  state.change(SCENE_FARM);

  const getActiveStage = () => stages[sceneContext.current] || stages.farm;

  initModals();
  initFishingUI();
  initContestUI();
  initTouchControls({
    onAction: () => getActiveStage().triggerPrimaryAction?.(),
    onAttack: () => getActiveStage().triggerAttackAction?.(),
    onInventory: () => openModal("inventory"),
    onQuickEat: () => quickEatFirstFood(),
  });
  initHUD({
    onSleepClick: () => stages.farm.triggerSleepNow(),
    onOpenModal: (type, subTab) => openModal(type, subTab),
    onBuildClick: () => {
      if (sceneContext.current !== "farm") {
        showToast("🏗️ Mode Bangun hanya bisa dipakai di Kebun!");
        return;
      }
      openBuildMenu();
    },
    onCancelBuild: () => setBuildMode(null),
    onWarpClick: () => openFastTravelModal(),
  });

  // Resize ulang saat fullscreen berubah
  document.addEventListener("fullscreenchange", () => {
    setTimeout(() => app.resize(), 80);
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  showToast("🌾 Selamat datang! Masuk 🏠 Rumah untuk tidur di kasur, atau jelajahi ⚔️ Gua & 🏘️ Desa!");
}

void bootstrap().catch((err) => {
  console.error("[Harvest Valley melonJS] Gagal inisialisasi:", err);
});
