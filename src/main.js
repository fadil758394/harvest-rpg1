import { Application, audio, input, loader, state, video } from "melonjs";
import { VIEWPORT_WIDTH, VIEWPORT_HEIGHT } from "./config/world.js";
import { ALL_ASSETS } from "./config/assets.js";
import { FarmStage } from "./scenes/FarmStage.js";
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

  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
  });

  await loader.preload(ALL_ASSETS);

  const farmStage = new FarmStage();
  state.set(state.PLAY, farmStage);
  state.change(state.PLAY);

  initModals();
  initTouchControls({
    onAction: () => farmStage.triggerPrimaryAction(),
  });
  initHUD({
    onSleepClick: () => farmStage.triggerSleepNow(),
    onOpenModal: (type, subTab) => openModal(type, subTab),
  });

  showToast("Harvest Valley melonJS (Tahap 3) siap! Kunjungi Kios 🏪, Kandang 🐔 & Papan Misi 📋.");
}

void bootstrap().catch((err) => {
  console.error("[Harvest Valley melonJS] Gagal inisialisasi:", err);
});
