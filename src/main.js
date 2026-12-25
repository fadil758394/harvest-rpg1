import { Application, audio, input, loader, state, video } from "melonjs";
import { VIEWPORT_WIDTH, VIEWPORT_HEIGHT } from "./config/world.js";
import { ALL_ASSETS } from "./config/assets.js";
import { SCENE_FARM, SCENE_MINE, SCENE_VILLAGE, sceneContext } from "./config/scenes.js";
import { FarmStage } from "./scenes/FarmStage.js";
import { MineStage } from "./scenes/MineStage.js";
import { VillageStage } from "./scenes/VillageStage.js";
import { initFishingUI } from "./systems/fishing.js";
import { quickEatFirstFood } from "./systems/cooking.js";
import { initContestUI } from "./systems/contest.js";
import { initHUD, showToast } from "./ui/hud.js";
import { initModals, openModal } from "./ui/modals.js";
import { initTouchControls } from "./ui/touchControls.js";

async function bootstrap() {
  const app = new Application(VIEWPORT_WIDTH, VIEWPORT_HEIGHT, {
    parent: "melon-screen",
    renderer: video.AUTO,
    scale: 1,
    antiAlias: false,
    textureFilter: "nearest",
    backgroundColor: "#243b24",
  });

  await app.init();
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
    mine: new MineStage(),
    village: new VillageStage(),
  };

  state.set(SCENE_FARM, stages.farm);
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
  });

  // Daftarkan Service Worker PWA
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  showToast("🌾 Harvest Valley (melonJS Edition) siap! Jelajahi Kebun, Gua Tambang ⛏️ & Desa Lembah 🏘️!");
}

void bootstrap().catch((err) => {
  console.error("[Harvest Valley melonJS] Gagal inisialisasi:", err);
});
