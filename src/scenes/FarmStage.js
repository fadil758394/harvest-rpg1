import { Renderable, Stage, game } from "melonjs";
import {
  COLS,
  TILE,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  HOUSE,
  SHOP,
  COOP,
  MINE_GATE,
  BIN,
  QUEST_BOARD,
  CHEESE_STATION,
  JAM_STATION,
} from "../config/world.js";
import { sceneContext, switchScene } from "../config/scenes.js";
import { store } from "../state/gameState.js";
import { FarmTerrain } from "../renderables/FarmTerrain.js";
import { FarmPlots } from "../renderables/FarmPlots.js";
import { FarmAnimals } from "../renderables/FarmAnimals.js";
import { FarmNPCs } from "../renderables/FarmNPCs.js";
import { WorldProp } from "../renderables/WorldProp.js";
import { AtmosphereOverlay } from "../renderables/AtmosphereOverlay.js";
import { Player } from "../entities/Player.js";
import { advanceClock, interactTile, startSleep } from "../systems/farming.js";
import { tickFishing } from "../systems/fishing.js";
import { tickCooking } from "../systems/cooking.js";
import { tickArtisan } from "../systems/artisan.js";
import { setupMerchantForToday, tickMerchant } from "../systems/story.js";
import { tickContestAndRush } from "../systems/contest.js";
import { RemotePlayers, syncMyPosition } from "../systems/multiplayer.js";
import { showSleepOverlay, showToast } from "../ui/hud.js";
import { openModal, refreshOpenModal } from "../ui/modals.js";

class ClockTicker extends Renderable {
  constructor(callbacks, stageRef) {
    super(0, 0, 1, 1);
    this.alwaysUpdate = true;
    this.callbacks = callbacks;
    this.stageRef = stageRef;
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    advanceClock(dtSec, this.callbacks);
    tickFishing(dtSec);
    tickCooking(dtSec, refreshOpenModal);
    tickArtisan(dtSec);
    tickMerchant(dtSec);
    tickContestAndRush(dtSec);

    const p = this.stageRef.player;
    syncMyPosition(p, dtSec);

    // Transisi walk-in ke Desa Lembah lewat jalur timur (x >= COLS - 1.35, y baris 4..5)
    if (p && !store.isSleeping && !store.activeModal && p.pos.x >= (COLS - 1.35) * TILE && p.pos.y >= 3.4 * TILE && p.pos.y <= 5.6 * TILE) {
      switchScene("village", { x: 1.5 * TILE, y: 4.5 * TILE, facing: "right" });
    }
    return true;
  }

  draw() {}
}

/**
 * Scene Kebun (Farm) versi melonJS — Lengkap (Tahap 1–8).
 */
export class FarmStage extends Stage {
  onResetEvent() {
    this.callbacks = {
      showToast,
      openModal,
      onSleepOverlay: showSleepOverlay,
      onResetPlayer: () => {
        if (this.player) {
          this.player.pos.set(2 * TILE, 4 * TILE);
          this.player.facing = "down";
        }
      },
    };

    setupMerchantForToday();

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

    this.animals = new FarmAnimals();
    game.world.addChild(this.animals, 6);

    this.npcs = new FarmNPCs();
    game.world.addChild(this.npcs, 8);

    this.remotes = new RemotePlayers();
    game.world.addChild(this.remotes, 9);

    const spawnX = sceneContext.spawnX ?? 2 * TILE;
    const spawnY = sceneContext.spawnY ?? 4 * TILE;
    this.player = new Player(
      spawnX,
      spawnY,
      (tx, ty, facing) => {
        interactTile(tx, ty, { ...this.callbacks, facing });
      },
      { facing: sceneContext.spawnFacing || "down" }
    );
    game.world.addChild(this.player, 10);

    this.atmosphere = new AtmosphereOverlay();
    game.world.addChild(this.atmosphere, 20);

    this.clock = new ClockTicker(this.callbacks, this);
    game.world.addChild(this.clock, 0);

    game.viewport.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    game.viewport.follow(this.player, game.viewport.AXIS.BOTH, 0.14);

    this._onCanvasClick = (e) => {
      const canvas = game.renderer?.canvas;
      if (!canvas || !this.player) return;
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
    game.renderer?.canvas?.addEventListener("click", this._onCanvasClick);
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
    if (this._onCanvasClick) {
      game.renderer?.canvas?.removeEventListener("click", this._onCanvasClick);
      this._onCanvasClick = null;
    }
    this.terrain = null;
    this.plots = null;
    this.player = null;
    this.atmosphere = null;
    this.clock = null;
  }
}
