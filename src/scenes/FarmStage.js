import { Stage, game } from "melonjs";
import {
  TILE,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  HOUSE,
  SHOP,
  COOP,
  MINE_GATE,
  BIN,
  QUEST_BOARD,
} from "../config/world.js";
import { FarmTerrain } from "../renderables/FarmTerrain.js";
import { WorldProp } from "../renderables/WorldProp.js";
import { Player } from "../entities/Player.js";

/**
 * Scene Kebun (Farm) versi melonJS — Tahap 1:
 * Terrain, bangunan statis, player movement, dan kamera follow.
 */
export class FarmStage extends Stage {
  onResetEvent() {
    this.terrain = new FarmTerrain(0);
    game.world.addChild(this.terrain, 1);

    // Bangunan & prop kebun
    this.addBuilding(HOUSE, "house", { drawOffsetY: -16, drawHeight: (HOUSE.y2 - HOUSE.y1 + 1) * TILE + 16 });
    this.addBuilding(MINE_GATE, "mine_gate", { drawOffsetY: -10, drawHeight: (MINE_GATE.y2 - MINE_GATE.y1 + 1) * TILE + 10 });
    this.addBuilding(SHOP, "shop", { drawOffsetY: -12, drawHeight: (SHOP.y2 - SHOP.y1 + 1) * TILE + 12 });
    this.addBuilding(COOP, "coop", { drawOffsetY: -10, drawHeight: (COOP.y2 - COOP.y1 + 1) * TILE + 10 });

    game.world.addChild(
      new WorldProp(BIN.x * TILE, BIN.y * TILE, TILE, TILE, "shipping_bin"),
      4
    );
    game.world.addChild(
      new WorldProp(QUEST_BOARD.x * TILE, QUEST_BOARD.y * TILE, TILE, TILE, "notice_board"),
      4
    );

    // Player di depan pintu rumah
    this.player = new Player(2 * TILE, 4 * TILE);
    game.world.addChild(this.player, 10);

    // Konfigurasi kamera mengikuti player dengan batas ukuran peta Farm
    game.viewport.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    game.viewport.follow(this.player, game.viewport.AXIS.BOTH, 0.14);
  }

  addBuilding(rect, spriteKey, options = {}) {
    const x = rect.x1 * TILE;
    const y = rect.y1 * TILE;
    const w = (rect.x2 - rect.x1 + 1) * TILE;
    const h = (rect.y2 - rect.y1 + 1) * TILE;
    game.world.addChild(new WorldProp(x, y, w, h, spriteKey, options), 4);
  }

  cycleSeason() {
    if (this.terrain) {
      this.terrain.setSeason(this.terrain.seasonIndex + 1);
      return this.terrain.seasonIndex;
    }
    return 0;
  }

  onDestroyEvent() {
    this.terrain = null;
    this.player = null;
  }
}
