import { Application, audio, input, loader, state, video } from "melonjs";
import { VIEWPORT_WIDTH, VIEWPORT_HEIGHT } from "./config/world.js";
import { ALL_ASSETS } from "./config/assets.js";
import { store } from "./state/gameState.js";
import { FarmStage } from "./scenes/FarmStage.js";
import { initHUD, showToast } from "./ui/hud.js";

async function bootstrap() {
  const app = new Application(VIEWPORT_WIDTH, VIEWPORT_HEIGHT, {
    parent: "melon-screen",
    renderer: video.AUTO,
    scale: "auto",
    scaleMethod: "fit",
    antiAlias: false,
    textureFilter: "nearest",
    backgroundColor: "#243b24",
  });

  // Wajib di melonJS 20.x: tunggu init() selesai sebelum load aset / buat scene
  await app.init();

  // Inisialisasi audio sebelum preload file mp3
  audio.init("mp3");

  // Binding keyboard gerakan & aksi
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

  // Cegah tombol Space & Panah men-scroll halaman browser saat bermain
  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
  });

  // Preload seluruh aset gambar & audio
  await loader.preload(ALL_ASSETS);

  const farmStage = new FarmStage();
  state.set(state.PLAY, farmStage);
  state.change(state.PLAY);

  // Inisialisasi HUD, Hotbar, dan tombol bantuan
  initHUD({
    onSleepClick: () => farmStage.triggerSleepNow(),
    onResetClick: () => {
      store.reset();
      showToast("Save melonJS direset ke Hari 1!");
    },
  });

  showToast("Selamat datang! Gunakan WASD + Space/Klik untuk mencangkul, menanam & menyiram.");
}

void bootstrap().catch((err) => {
  console.error("[Harvest Valley melonJS] Gagal inisialisasi:", err);
});
