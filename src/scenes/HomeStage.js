import { Renderable, Stage, event, game } from "melonjs";
import {
  HOME_BED,
  HOME_BOOKSHELF,
  HOME_COLS,
  HOME_DOOR,
  HOME_FIREPLACE,
  HOME_FRIDGE,
  HOME_H,
  HOME_PLANTS,
  HOME_ROWS,
  HOME_STOVE,
  HOME_TABLE,
  HOME_W,
  HOUSE,
  TILE,
  inRect,
  isSolidHomeTile,
} from "../config/world.js";
import {
  applyCameraBounds,
  sceneContext,
  switchScene,
  tickTransitionCooldown,
} from "../config/scenes.js";
import { getSeasonInfo, store } from "../state/gameState.js";
import { AudioFX } from "../systems/audio.js";
import { advanceClock, startSleep } from "../systems/farming.js";
import { tickCooking } from "../systems/cooking.js";
import {
  queueWorldLabel,
  spawnParticles,
} from "../systems/effects.js";
import { Player } from "../entities/Player.js";
import { showSleepOverlay, showToast } from "../ui/hud.js";
import { closeDialogue, openDialogue } from "../ui/dialogue.js";
import { openModal, refreshOpenModal } from "../ui/modals.js";

/**
 * Renderer Interior Rumah Kabin Hangat (PATCH V16 — 12×10 tile):
 * Lantai kayu, dinding krem, jendela cuaca/waktu, perapian animasi,
 * rak buku, kompor, kulkas, kasur ganti hari, meja makan, tanaman & keset keluar.
 */
class HomeInterior extends Renderable {
  constructor() {
    super(-600, -600, HOME_W + 1200, HOME_H + 1200);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
    this.elapsed = 0;
  }

  update(dt) {
    this.elapsed += dt / 1000;
    return true;
  }

  draw(renderer) {
    const t = this.elapsed;
    const st = store.state;

    // 1. Latar gelap hangat di luar ruangan kabin
    renderer.setColor("#1c1410");
    renderer.fillRect(-600, -600, HOME_W + 1200, HOME_H + 1200);

    // 2. Lantai papan kayu hangat
    for (let y = 2; y < HOME_ROWS - 1; y++) {
      for (let x = 1; x < HOME_COLS - 1; x++) {
        renderer.setColor((x + y) % 2 === 0 ? "#b07d4b" : "#a37041");
        renderer.fillRect(x * TILE, y * TILE, TILE, TILE);
        renderer.setColor("rgba(68, 40, 20, 0.22)");
        renderer.strokeRect(x * TILE, y * TILE, TILE, TILE);
      }
    }

    // 3. Dinding kayu & wallpaper krem lembut
    renderer.setColor("#6e472b");
    renderer.fillRect(0, 0, HOME_W, 2 * TILE);
    renderer.setColor("#e8d5b7");
    renderer.fillRect(TILE, 14, HOME_W - 2 * TILE, 2 * TILE - 22);
    renderer.setColor("#7c5233");
    renderer.fillRect(TILE, 2 * TILE - 24, HOME_W - 2 * TILE, 24);
    // Bingkai samping & bawah
    renderer.setColor("#4d301d");
    renderer.fillRect(0, 0, TILE, HOME_H);
    renderer.fillRect(HOME_W - TILE, 0, TILE, HOME_H);
    renderer.fillRect(0, HOME_H - TILE, HOME_W, TILE);

    // 4. Keset pintu keluar bawah
    const doorX = HOME_DOOR.x1 * TILE;
    const doorY = (HOME_DOOR.y - 0.15) * TILE;
    renderer.setColor("#9a3412");
    renderer.fillRect(doorX + 4, doorY, 2 * TILE - 8, TILE * 0.78);
    renderer.setColor("#fde68a");
    renderer.strokeRect(doorX + 8, doorY + 4, 2 * TILE - 16, TILE * 0.78 - 8);
    queueWorldLabel(6 * TILE, (HOME_DOOR.y - 0.45) * TILE, "🚪 KELUAR", "rgba(76, 48, 29, 0.92)");

    // 5. Karpet tenun merah di tengah ruangan
    renderer.setColor("#881337");
    renderer.fillRect(3.2 * TILE, 4.4 * TILE, 3.3 * TILE, 3.0 * TILE);
    renderer.setColor("#be123c");
    renderer.fillRect(3.45 * TILE, 4.65 * TILE, 2.8 * TILE, 2.5 * TILE);
    renderer.setColor("#fde68a");
    renderer.strokeRect(3.55 * TILE, 4.75 * TILE, 2.6 * TILE, 2.3 * TILE);

    // 6. Jendela (bereaksi terhadap waktu malam & cuaca hujan)
    const isNight = st.minutes >= 18 * 60;
    renderer.setColor("#5c3a21");
    renderer.fillRect(1.5 * TILE, 22, 1.2 * TILE, 46);
    renderer.setColor(st.weather === "rain" ? "#475569" : isNight ? "#1e293b" : "#7dd3fc");
    renderer.fillRect(1.5 * TILE + 5, 27, 1.2 * TILE - 10, 36);
    renderer.setColor("#e8d5b7");
    renderer.fillRect(2.1 * TILE - 1, 27, 2, 36);
    renderer.fillRect(1.5 * TILE + 5, 44, 1.2 * TILE - 10, 2);

    // 7. Rak Buku
    const bx = HOME_BOOKSHELF.x * TILE;
    renderer.setColor("#5c3a21");
    renderer.fillRect(bx + 2, 16, TILE - 4, 2 * TILE - 20);
    const bookColors = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7"];
    for (let row = 0; row < 3; row++) {
      const ry = 24 + row * 22;
      renderer.setColor("#3f2715");
      renderer.fillRect(bx + 6, ry, TILE - 12, 16);
      for (let b = 0; b < 4; b++) {
        renderer.setColor(bookColors[(row + b) % bookColors.length]);
        renderer.fillRect(bx + 8 + b * 8, ry + 3, 6, 12);
      }
    }
    queueWorldLabel(bx + 24, 12, "📚 BUKU", "rgba(76, 48, 29, 0.88)");

    // 8. Perapian Batu + Api Menyala
    const fpx = HOME_FIREPLACE.x1 * TILE;
    renderer.setColor("#64748b");
    renderer.fillRect(fpx + 6, 14, 2 * TILE - 12, 2 * TILE - 14);
    renderer.setColor("#334155");
    renderer.fillRect(fpx + 20, 42, 2 * TILE - 40, 44);
    const flicker = Math.sin(t * 12) * 3;
    renderer.setColor("#ea580c");
    renderer.fillRect(fpx + TILE - 14, 58 - flicker * 0.4, 28, 22 + flicker * 0.4);
    renderer.setColor("#facc15");
    renderer.fillRect(fpx + TILE - 8, 64 - flicker * 0.3, 16, 16 + flicker * 0.3);
    const glowA = 0.14 + 0.05 * Math.sin(t * 9);
    renderer.setColor(`rgba(251, 146, 60, ${glowA.toFixed(2)})`);
    renderer.fillRect(fpx - 8, 2.05 * TILE, 2 * TILE + 16, 1.0 * TILE);

    // 9. Kompor & Kulkas
    const sx = HOME_STOVE.x * TILE;
    renderer.setColor("#cbd5e1");
    renderer.fillRect(sx + 2, 1.5 * TILE, TILE - 4, TILE * 1.15);
    renderer.setColor("#334155");
    renderer.fillRect(sx + 8, 1.65 * TILE, 14, 14);
    renderer.fillRect(sx + 26, 1.65 * TILE, 14, 14);
    renderer.setColor("#1e293b");
    renderer.fillRect(sx + 8, 2.05 * TILE, TILE - 16, 18);
    queueWorldLabel(sx + 24, 1.25 * TILE, "🍳 DAPUR", "rgba(51, 65, 85, 0.92)");

    const fx = HOME_FRIDGE.x * TILE;
    renderer.setColor("#e2e8f0");
    renderer.fillRect(fx + 6, 1.15 * TILE, TILE - 12, TILE * 1.45);
    renderer.setColor("#94a3b8");
    renderer.strokeRect(fx + 6, 1.15 * TILE, TILE - 12, TILE * 1.45);
    renderer.setColor("#64748b");
    renderer.fillRect(fx + 10, 1.8 * TILE, 4, 12);

    // 10. Kasur Nyaman (Ganti Hari!)
    const bedX = HOME_BED.x1 * TILE;
    const bedY = HOME_BED.y1 * TILE;
    const bedW = 2 * TILE;
    const bedH = 3 * TILE;
    renderer.setColor("#5c3a21");
    renderer.fillRect(bedX + 2, bedY + 4, bedW - 4, bedH - 8);
    renderer.setColor("#fef9c3");
    renderer.fillRect(bedX + 8, bedY + 12, bedW - 16, 36);
    renderer.setColor("#f8fafc");
    renderer.fillRect(bedX + 14, bedY + 16, 28, 20);
    renderer.fillRect(bedX + 50, bedY + 16, 28, 20);
    renderer.setColor("#dc2626");
    renderer.fillRect(bedX + 8, bedY + 46, bedW - 16, bedH - 60);
    renderer.setColor("#ef4444");
    renderer.fillRect(bedX + 12, bedY + 50, bedW - 24, 16);
    queueWorldLabel(bedX + bedW / 2, bedY - 6, "🛏️ KASUR (TIDUR)", "rgba(185, 28, 28, 0.94)");

    // 11. Meja Makan & Cangkir Teh
    const tx = HOME_TABLE.x1 * TILE;
    const ty = HOME_TABLE.y1 * TILE;
    const tw = 3 * TILE;
    const th = 2 * TILE;
    renderer.setColor("rgba(0,0,0,0.24)");
    renderer.fillRect(tx + 8, ty + 14, tw - 12, th - 14);
    renderer.setColor("#7c4d2b");
    renderer.fillRect(tx + 6, ty + 6, tw - 12, th - 16);
    renderer.setColor("#fef3c7");
    renderer.fillRect(tx + 24, ty + 14, tw - 48, th - 32);
    renderer.setColor("#f8fafc");
    renderer.fillRect(tx + tw / 2 - 6, ty + th / 2 - 10, 12, 10);

    // 12. Pot Tanaman Hias di sudut ruangan
    for (const pl of HOME_PLANTS) {
      const px = pl.x * TILE;
      const py = pl.y * TILE;
      renderer.setColor("#9a3412");
      renderer.fillRect(px + 12, py + 24, 24, 18);
      renderer.setColor("#22c55e");
      renderer.fillRect(px + 10, py + 8, 28, 18);
      renderer.setColor("#4ade80");
      renderer.fillRect(px + 16, py + 4, 16, 14);
    }
  }
}

export class HomeStage extends Stage {
  onResetEvent() {
    this.interior = new HomeInterior();
    game.world.addChild(this.interior, 1);

    const spawnX = sceneContext.spawnX ?? 5.5 * TILE;
    const spawnY = sceneContext.spawnY ?? 7.6 * TILE;

    this.player = new Player(
      spawnX,
      spawnY,
      (tx, ty) => this.handleInteract(tx, ty),
      {
        facing: sceneContext.spawnFacing || "up",
        isSolidTile: isSolidHomeTile,
        worldWidth: HOME_W,
        worldHeight: HOME_H,
      }
    );
    game.world.addChild(this.player, 10);

    const stageRef = this;
    this.ticker = new (class extends Renderable {
      constructor() {
        super(0, 0, 1, 1);
        this.alwaysUpdate = true;
      }
      update(dt) {
        const dtSec = Math.min(dt / 1000, 0.05);
        tickTransitionCooldown(dtSec);
        advanceClock(dtSec, {
          showToast,
          onSleepOverlay: showSleepOverlay,
          onResetPlayer: () => {
            if (stageRef.player) {
              stageRef.player.pos.set(3.5 * TILE, 3.5 * TILE);
              stageRef.player.facing = "right";
            }
          },
        });
        tickCooking(dtSec, refreshOpenModal);

        // Auto-keluar rumah saat berjalan ke keset pintu bawah
        const p = stageRef.player;
        if (p && !store.isSleeping && !store.activeModal && sceneContext.transitionCooldown <= 0) {
          const { cx, cy } = p.getCenter();
          const ptx = Math.floor(cx / TILE);
          if ((ptx === HOME_DOOR.x1 || ptx === HOME_DOOR.x2) && cy >= (HOME_DOOR.y - 0.15) * TILE) {
            stageRef.leaveHome();
          }
        }
        return true;
      }
      draw() {}
    })();
    game.world.addChild(this.ticker, 0);

    this._onResize = () => applyCameraBounds(HOME_W, HOME_H, this.player, 0.18);
    this._onResize();
    event.on(event.VIEWPORT_ONRESIZE, this._onResize);

    // Klik langsung furnitur rumah
    this._canvasEl = game.renderer?.getCanvas?.() || document.querySelector("#melon-screen canvas");
    this._onCanvasClick = (e) => {
      const canvas = this._canvasEl;
      if (!canvas || !this.player || store.activeModal) return;
      const rect = canvas.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) / rect.width) * game.viewport.width;
      const sy = ((e.clientY - rect.top) / rect.height) * game.viewport.height;
      const wx = sx + game.viewport.pos.x;
      const wy = sy + game.viewport.pos.y;
      const tx = Math.floor(wx / TILE);
      const ty = Math.floor(wy / TILE);

      const { cx, cy } = this.player.getCenter();
      const ptx = Math.floor(cx / TILE);
      const pty = Math.floor(cy / TILE);
      if (Math.abs(tx - ptx) + Math.abs(ty - pty) <= 3) {
        this.player.triggerActionOn(tx, ty);
      }
    };
    this._canvasEl?.addEventListener("click", this._onCanvasClick);

    const el = document.getElementById("zone-hud-pill");
    if (el) {
      el.textContent = "🏠 Dalam Rumah · 🛏️ Kasur (Tidur) · 🍳 Dapur · 🚪 Bawah (Keluar)";
      el.classList.remove("hidden");
    }
    showToast("🏠 Selamat datang di rumah! Dekati 🛏️ Kasur untuk tidur & ganti hari.");
  }

  leaveHome() {
    AudioFX.plant();
    switchScene("farm", {
      x: HOUSE.doorX * TILE,
      y: (HOUSE.doorY + 1.15) * TILE,
      facing: "down",
    });
    showToast("🌾 Keluar ke kebun!");
  }

  handleInteract(tx, ty) {
    if (store.isSleeping || store.activeModal) return;

    // 1. Pintu keluar bawah
    if ((tx === HOME_DOOR.x1 || tx === HOME_DOOR.x2) && ty >= HOME_DOOR.y - 1) {
      this.leaveHome();
      return;
    }

    // 2. Kasur Nyaman -> Dialog konfirmasi tidur & ganti hari
    if (inRect(tx, ty, HOME_BED) || (tx >= 1 && tx <= 3 && ty >= 2 && ty <= 4)) {
      openDialogue(
        "🛏️ Kasur Nyaman",
        "Mau tidur sekarang untuk berganti ke hari berikutnya? HP & Stamina akan pulih penuh dan tanaman tersiram akan tumbuh.",
        [
          {
            label: "🌙 Tidur & Ganti Hari",
            cls: "green",
            onClick: () => {
              closeDialogue();
              startSleep("Tidur nyenyak di kasur...", {
                showToast,
                onSleepOverlay: showSleepOverlay,
                onResetPlayer: () => {
                  if (this.player) {
                    this.player.pos.set(3.5 * TILE, 3.5 * TILE);
                    this.player.facing = "right";
                  }
                },
              });
            },
          },
          { label: "Belum, masih mau aktivitas", onClick: closeDialogue },
        ]
      );
      return;
    }

    // 3. Kompor & Kulkas -> Dapur Masak
    if ((tx === HOME_STOVE.x && ty === HOME_STOVE.y) || (tx === HOME_FRIDGE.x && ty === HOME_FRIDGE.y)) {
      openModal("cook");
      return;
    }

    // 4. Perapian
    if (tx >= HOME_FIREPLACE.x1 && tx <= HOME_FIREPLACE.x2 && ty <= 2) {
      AudioFX.cookStart();
      spawnParticles(6 * TILE, 2 * TILE, "#fb923c", 12);
      showToast("🔥 Perapian hangat sekali... cocok untuk melepas penat!");
      return;
    }

    // 5. Rak Buku
    if (tx === HOME_BOOKSHELF.x && ty <= 2) {
      const { season, isFestival } = getSeasonInfo();
      openDialogue(
        "📚 Rak Buku Lembah",
        `Musim: ${season.name}${isFestival ? ` (${season.festivalName}!)` : ""} · Cuaca: ${store.state.weather === "rain" ? "🌧️ Hujan (lahan basah otomatis)" : "☀️ Cerah"}. Jangan lupa siram tanaman sebelum tidur di Kasur!`,
        [{ label: "Tutup", onClick: closeDialogue }]
      );
      return;
    }

    // 6. Meja Makan
    if (inRect(tx, ty, HOME_TABLE)) {
      showToast("☕ Meja makan kayu yang hangat dengan secangkir teh.");
    }
  }

  triggerPrimaryAction() {
    if (!this.player) return;
    const { tx, ty } = this.player.getTargetTile();
    this.player.triggerActionOn(tx, ty);
  }

  onDestroyEvent() {
    document.getElementById("zone-hud-pill")?.classList.add("hidden");
    if (this._onResize) {
      event.off(event.VIEWPORT_ONRESIZE, this._onResize);
      this._onResize = null;
    }
    if (this._onCanvasClick) {
      this._canvasEl?.removeEventListener("click", this._onCanvasClick);
      this._onCanvasClick = null;
      this._canvasEl = null;
    }
    this.interior = null;
    this.player = null;
    this.ticker = null;
  }
}
