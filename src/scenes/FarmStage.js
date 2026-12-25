import { Renderable, Stage, event, game, loader } from "melonjs";
import {
  AUTO_CROP_STATION,
  BIN,
  CHEESE_STATION,
  COLS,
  COOP,
  COW_PASTURE,
  HOUSE,
  JAM_STATION,
  KITCHEN_SPOT,
  MAX_CHICKENS,
  MINE_GATE,
  POND,
  QUEST_BOARD,
  SHOP,
  STRUCT_DEFS,
  TILE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  isSolidFarmTile,
} from "../config/world.js";
import {
  applyCameraBounds,
  sceneContext,
  switchScene,
  tickTransitionCooldown,
} from "../config/scenes.js";
import { store } from "../state/gameState.js";
import { FarmTerrain } from "../renderables/FarmTerrain.js";
import { FarmPlots } from "../renderables/FarmPlots.js";
import { FarmAnimals } from "../renderables/FarmAnimals.js";
import { FarmNPCs } from "../renderables/FarmNPCs.js";
import { WorldProp } from "../renderables/WorldProp.js";
import { AtmosphereOverlay } from "../renderables/AtmosphereOverlay.js";
import { Player } from "../entities/Player.js";
import { AudioFX } from "../systems/audio.js";
import { advanceClock, interactTile, startSleep } from "../systems/farming.js";
import { tickFishing } from "../systems/fishing.js";
import { tickCooking } from "../systems/cooking.js";
import { artisanJobs, tickArtisan } from "../systems/artisan.js";
import { hasDarmaStory, hasRakaStory, merchant, setupMerchantForToday, tickMerchant } from "../systems/story.js";
import { tickContestAndRush } from "../systems/contest.js";
import { RemotePlayers, syncMyPosition } from "../systems/multiplayer.js";
import { checkAutoCollectForage, queueForageIcons, spawnDailyForage } from "../systems/forage.js";
import { tickAutoCropper } from "../systems/structures.js";
import { queueWorldLabel } from "../systems/effects.js";
import { showSleepOverlay, showToast } from "../ui/hud.js";
import { openModal, refreshOpenModal } from "../ui/modals.js";

/**
 * Render struktur buatan pemain (Sprinkler, Lampu Kebun, Menara Penjaga),
 * Auto-Cropper (jika sudah dimiliki), dan seluruh Label Dunia di Kebun.
 */
class FarmExtrasAndLabels extends Renderable {
  constructor() {
    super(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
    this.elapsed = 0;
  }

  update(dt) {
    this.elapsed += dt / 1000;
    return true;
  }

  draw(renderer) {
    const st = store.state;
    const t = this.elapsed;

    // 1. Auto-Cropper (jika sudah dibeli di Kios -> Upgrade)
    if (st.autoCropper?.owned) {
      const img = loader.getImage("auto_cropper");
      const ax = AUTO_CROP_STATION.x * TILE;
      const ay = AUTO_CROP_STATION.y * TILE;
      if (img) {
        renderer.drawImage(img, 0, 0, img.width, img.height, ax, ay - 6, TILE, TILE + 6);
      }
      queueWorldLabel(
        ax + 24,
        ay - 10,
        st.autoCropper.enabled ? "🤖 AUTO ON" : "🤖 AUTO OFF",
        st.autoCropper.enabled ? "rgba(21, 128, 61, 0.92)" : "rgba(100, 116, 139, 0.92)"
      );
    }

    // 2. Struktur buatan pemain (Sprinkler, Lampu, Menara)
    for (const [key, type] of Object.entries(st.structures || {})) {
      const [sx, sy] = key.split(",").map(Number);
      const px = sx * TILE;
      const py = sy * TILE;
      if (type === "sprinkler") {
        renderer.setColor("#475569");
        renderer.fillRect(px + 14, py + 14, 20, 20);
        renderer.setColor("#38bdf8");
        renderer.fillRect(px + 19, py + 19, 10, 10);
      } else if (type === "lamp") {
        renderer.setColor("#78350f");
        renderer.fillRect(px + 20, py + 18, 8, 22);
        renderer.setColor("#fde047");
        renderer.fillRect(px + 16, py + 8, 16, 12);
        if (st.minutes >= 18 * 60) {
          renderer.setColor("rgba(253, 224, 71, 0.22)");
          renderer.fillRect(px - 24, py - 24, TILE + 48, TILE + 48);
        }
      } else if (type === "turret") {
        renderer.setColor("#334155");
        renderer.fillRect(px + 10, py + 10, 28, 30);
        renderer.setColor("#f43f5e");
        renderer.fillRect(px + 18, py + 14, 12, 10);
      }
      const def = STRUCT_DEFS[type];
      if (def) queueWorldLabel(px + 24, py - 4, def.icon);
    }

    // 3. Item Forage harian di Kebun
    queueForageIcons("farm", t);

    // 4. Label Dunia untuk setiap bangunan & stasiun
    queueWorldLabel(HOUSE.doorX * TILE + 24, HOUSE.doorY * TILE - 4, "🏠 MASUK", "rgba(120, 53, 15, 0.92)");
    queueWorldLabel(KITCHEN_SPOT.x * TILE + 24, KITCHEN_SPOT.y * TILE - 2, "🍳 MASAK");
    queueWorldLabel(BIN.x * TILE + 24, BIN.y * TILE - 4, "💰 JUAL");
    queueWorldLabel(QUEST_BOARD.x * TILE + 24, QUEST_BOARD.y * TILE - 4, "📋 MISI");
    queueWorldLabel(
      ((MINE_GATE.x1 + MINE_GATE.x2 + 1) / 2) * TILE,
      MINE_GATE.y1 * TILE + 2,
      `⚔️ GUA TAMBANG (Lt.${st.deepestFloor || 1})`,
      "rgba(30, 27, 58, 0.94)"
    );
    queueWorldLabel(
      ((SHOP.x1 + SHOP.x2 + 1) / 2) * TILE,
      SHOP.y1 * TILE + 4,
      hasDarmaStory() ? "❗ Pak Darma" : "🏪 KIOS PAK TANI",
      hasDarmaStory() ? "rgba(180, 83, 9, 0.95)" : "rgba(38, 24, 15, 0.9)"
    );

    const coopCx = ((COOP.x1 + COOP.x2 + 1) / 2) * TILE;
    const coopY = COOP.y1 * TILE + 4;
    if ((st.coop?.eggs || 0) > 0) {
      queueWorldLabel(coopCx, coopY, `🥚 AMBIL (${st.coop.eggs})`, "rgba(161, 98, 7, 0.94)");
    } else if ((st.coop?.chickens || 0) > (st.coop?.fedCount || 0)) {
      queueWorldLabel(coopCx, coopY, "🌾 BERI PAKAN", "rgba(153, 27, 27, 0.92)");
    } else {
      queueWorldLabel(coopCx, coopY, `🐔 KANDANG (${st.coop?.chickens || 0}/${MAX_CHICKENS})`);
    }

    const pondCx = ((POND.x1 + POND.x2 + 1) / 2) * TILE;
    const pondBottom = (POND.y2 + 1) * TILE - 10;
    queueWorldLabel(pondCx, pondBottom, "💧 AIR / 🎣 MANCING");

    queueWorldLabel(
      CHEESE_STATION.x * TILE + 24,
      CHEESE_STATION.y * TILE - 8,
      artisanJobs.cheese.ready ? "🧀 AMBIL KEJU!" : "🧀 KEJU",
      artisanJobs.cheese.ready ? "rgba(161, 98, 7, 0.95)" : "rgba(38, 24, 15, 0.88)"
    );
    queueWorldLabel(
      JAM_STATION.x * TILE + 24,
      JAM_STATION.y * TILE - 8,
      artisanJobs.jam.ready ? "🫙 AMBIL SELAI!" : "🫙 SELAI",
      artisanJobs.jam.ready ? "rgba(190, 18, 60, 0.95)" : "rgba(38, 24, 15, 0.88)"
    );

    const cowCx = ((COW_PASTURE.x1 + COW_PASTURE.x2 + 1) / 2) * TILE;
    const cowY = COW_PASTURE.y1 * TILE - 4;
    if ((st.barn?.milk || 0) > 0) {
      queueWorldLabel(cowCx, cowY, `🥛 PERAH SUSU (${st.barn.milk})`, "rgba(3, 105, 161, 0.94)");
    } else {
      queueWorldLabel(cowCx, cowY, `🐄 PADANG SAPI (${st.barn?.cows || 0}/3)`);
    }

    queueWorldLabel((COLS - 1.5) * TILE, 3.6 * TILE, "➡️ DESA LEMBAH", "rgba(22, 101, 52, 0.94)");

    if (merchant.state === "parked") {
      queueWorldLabel(
        merchant.x + 22,
        merchant.y - 16,
        hasRakaStory() ? "❗ Raka" : "🎒 RAKA",
        "rgba(107, 33, 168, 0.94)"
      );
    }
  }
}

class ClockTicker extends Renderable {
  constructor(callbacks, stageRef) {
    super(0, 0, 1, 1);
    this.alwaysUpdate = true;
    this.callbacks = callbacks;
    this.stageRef = stageRef;
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    tickTransitionCooldown(dtSec);
    advanceClock(dtSec, this.callbacks);
    tickFishing(dtSec);
    tickCooking(dtSec, refreshOpenModal);
    tickArtisan(dtSec);
    tickMerchant(dtSec);
    tickContestAndRush(dtSec);
    tickAutoCropper(dtSec);

    const p = this.stageRef.player;
    syncMyPosition(p, dtSec);
    checkAutoCollectForage("farm", p);

    // Transisi Walk-in Otomatis (dengan cooldown agar tidak bolak-balik!)
    if (p && !store.isSleeping && !store.activeModal && sceneContext.transitionCooldown <= 0) {
      const { cx, cy } = p.getCenter();
      const ptx = Math.floor(cx / TILE);
      const pty = Math.floor(cy / TILE);

      // 1. Masuk Rumah (jalan ke atas masuk pintu rumah)
      const doorCenterX = (HOUSE.doorX + 0.5) * TILE;
      if (
        p.facing === "up" &&
        Math.abs(cx - doorCenterX) <= 26 &&
        cy <= (HOUSE.doorY + 1.02) * TILE
      ) {
        AudioFX.plant();
        switchScene("home", { x: 5.5 * TILE, y: 7.6 * TILE, facing: "up" });
        return true;
      }

      // 2. Masuk Gua Tambang (jalan ke mulut gua)
      if (
        p.facing === "up" &&
        cx >= MINE_GATE.x1 * TILE + 6 &&
        cx <= (MINE_GATE.x2 + 1) * TILE - 6 &&
        cy <= (MINE_GATE.y2 + 1.02) * TILE
      ) {
        AudioFX.footstep();
        switchScene("mine", { mineFloor: 1 });
        return true;
      }

      // 3. Masuk Desa Lembah (jalan ke timur lewat jalur y=4..5)
      if (p.pos.x >= (COLS - 1.35) * TILE && p.pos.y >= 3.4 * TILE && p.pos.y <= 5.6 * TILE) {
        switchScene("village", { x: 1.5 * TILE, y: 4.5 * TILE, facing: "right" });
        return true;
      }
    }

    return true;
  }

  draw() {}
}

/**
 * Scene Kebun (Farm) versi melonJS — Full Overhaul.
 */
export class FarmStage extends Stage {
  onResetEvent() {
    this.callbacks = {
      showToast,
      openModal,
      onSleepOverlay: showSleepOverlay,
      onResetPlayer: () => {
        if (this.player) {
          this.player.pos.set(2 * TILE, 4.2 * TILE);
          this.player.facing = "down";
        }
      },
    };

    setupMerchantForToday();
    spawnDailyForage(false);

    this.terrain = new FarmTerrain();
    game.world.addChild(this.terrain, 1);

    this.plots = new FarmPlots();
    game.world.addChild(this.plots, 2);

    this.addBuilding(HOUSE, "house", {
      drawOffsetY: -16,
      drawHeight: (HOUSE.y2 - HOUSE.y1 + 1) * TILE + 16,
    });
    this.addBuilding(MINE_GATE, "mine_gate", {
      drawOffsetY: -10,
      drawHeight: (MINE_GATE.y2 - MINE_GATE.y1 + 1) * TILE + 10,
    });
    this.addBuilding(SHOP, "shop", {
      drawOffsetY: -12,
      drawHeight: (SHOP.y2 - SHOP.y1 + 1) * TILE + 12,
    });
    this.addBuilding(COOP, "coop", {
      drawOffsetY: -10,
      drawHeight: (COOP.y2 - COOP.y1 + 1) * TILE + 10,
    });

    game.world.addChild(
      new WorldProp(BIN.x * TILE, BIN.y * TILE, TILE, TILE, "shipping_bin"),
      4
    );
    game.world.addChild(
      new WorldProp(QUEST_BOARD.x * TILE, QUEST_BOARD.y * TILE, TILE, TILE, "notice_board"),
      4
    );
    game.world.addChild(
      new WorldProp(CHEESE_STATION.x * TILE, CHEESE_STATION.y * TILE, TILE, TILE, "cheese_press"),
      4
    );
    game.world.addChild(
      new WorldProp(JAM_STATION.x * TILE, JAM_STATION.y * TILE, TILE, TILE, "jam_maker"),
      4
    );

    this.extras = new FarmExtrasAndLabels();
    game.world.addChild(this.extras, 5);

    this.animals = new FarmAnimals();
    game.world.addChild(this.animals, 6);

    this.npcs = new FarmNPCs();
    game.world.addChild(this.npcs, 8);

    this.remotes = new RemotePlayers();
    game.world.addChild(this.remotes, 9);

    const spawnX = sceneContext.spawnX ?? 2 * TILE;
    const spawnY = sceneContext.spawnY ?? 4.2 * TILE;
    this.player = new Player(
      spawnX,
      spawnY,
      (tx, ty, facing) => {
        interactTile(tx, ty, { ...this.callbacks, facing });
      },
      {
        facing: sceneContext.spawnFacing || "down",
        isSolidTile: (tx, ty) => isSolidFarmTile(tx, ty, store.state),
      }
    );
    game.world.addChild(this.player, 10);

    this.atmosphere = new AtmosphereOverlay();
    game.world.addChild(this.atmosphere, 20);

    this.clock = new ClockTicker(this.callbacks, this);
    game.world.addChild(this.clock, 0);

    this._onResize = () => applyCameraBounds(WORLD_WIDTH, WORLD_HEIGHT, this.player, 0.14);
    this._onResize();
    event.on(event.VIEWPORT_ONRESIZE, this._onResize);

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

      // Saat mode Bangun, boleh klik petak mana saja yang terlihat di layar!
      if (store.buildMode) {
        this.player.triggerActionOn(tx, ty);
        return;
      }

      const { cx, cy } = this.player.getCenter();
      const ptx = Math.floor(cx / TILE);
      const pty = Math.floor(cy / TILE);
      const dist = Math.abs(tx - ptx) + Math.abs(ty - pty);
      if (dist <= 2) {
        if (Math.abs(tx - ptx) > Math.abs(ty - pty)) {
          this.player.facing = tx < ptx ? "left" : "right";
        } else if (ty !== pty) {
          this.player.facing = ty < pty ? "up" : "down";
        }
        this.player.triggerActionOn(tx, ty);
      }
    };
    this._canvasEl?.addEventListener("click", this._onCanvasClick);
  }

  addBuilding(rect, spriteKey, options = {}) {
    const x = rect.x1 * TILE;
    const y = rect.y1 * TILE;
    const w = (rect.x2 - rect.x1 + 1) * TILE;
    const h = (rect.y2 - rect.y1 + 1) * TILE;
    game.world.addChild(new WorldProp(x, y, w, h, spriteKey, options), 4);
  }

  triggerPrimaryAction() {
    if (!this.player) return;
    const { tx, ty } = this.player.getTargetTile();
    this.player.triggerActionOn(tx, ty);
  }

  triggerSleepNow() {
    startSleep("Pagi yang cerah! Tenaga pulih penuh.", this.callbacks);
  }

  onDestroyEvent() {
    if (this._onResize) {
      event.off(event.VIEWPORT_ONRESIZE, this._onResize);
      this._onResize = null;
    }
    if (this._onCanvasClick) {
      this._canvasEl?.removeEventListener("click", this._onCanvasClick);
      this._onCanvasClick = null;
      this._canvasEl = null;
    }
    this.terrain = null;
    this.plots = null;
    this.extras = null;
    this.animals = null;
    this.npcs = null;
    this.remotes = null;
    this.player = null;
    this.atmosphere = null;
    this.clock = null;
  }
}
