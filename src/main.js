import { Application, audio, input, loader, state, video } from "melonjs";
import { VIEWPORT_WIDTH, VIEWPORT_HEIGHT, SEASONS } from "./config/world.js";
import { ALL_ASSETS } from "./config/assets.js";
import { FarmStage } from "./scenes/FarmStage.js";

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

  // Binding keyboard gerakan (Arrow + WASD)
  input.bindKey(input.KEY.LEFT, "left");
  input.bindKey(input.KEY.A, "left");
  input.bindKey(input.KEY.RIGHT, "right");
  input.bindKey(input.KEY.D, "right");
  input.bindKey(input.KEY.UP, "up");
  input.bindKey(input.KEY.W, "up");
  input.bindKey(input.KEY.DOWN, "down");
  input.bindKey(input.KEY.S, "down");

  // Preload seluruh aset gambar & audio
  await loader.preload(ALL_ASSETS);

  const farmStage = new FarmStage();
  state.set(state.PLAY, farmStage);
  state.change(state.PLAY);

  // Hubungkan tombol kecil HUD demo (ganti musim untuk cek render musiman)
  const seasonBtn = document.getElementById("btn-cycle-season");
  const seasonLabel = document.getElementById("ui-season");
  if (seasonBtn && seasonLabel) {
    seasonBtn.addEventListener("click", () => {
      const idx = farmStage.cycleSeason();
      const s = SEASONS[idx];
      seasonLabel.textContent = `${s.icon} ${s.name}`;
    });
  }
}

void bootstrap().catch((err) => {
  console.error("[Harvest Valley melonJS] Gagal inisialisasi:", err);
});
