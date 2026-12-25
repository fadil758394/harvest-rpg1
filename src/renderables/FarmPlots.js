import { Renderable, loader } from "melonjs";
import { CROPS, FARM_MAX, TILE, WORLD_WIDTH, WORLD_HEIGHT } from "../config/world.js";
import { store, isPlotUnlocked } from "../state/gameState.js";

/**
 * Layer dinamis untuk petak lahan kebun:
 * - Tanah sudah dicangkul (tilled) & disiram (watered)
 * - Tahap tumbuh tanaman: bibit -> tunas -> dewasa (sprite pixel art + kilau panen)
 */
export class FarmPlots extends Renderable {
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

    for (let ty = FARM_MAX.y1; ty <= FARM_MAX.y2; ty++) {
      for (let tx = FARM_MAX.x1; tx <= FARM_MAX.x2; tx++) {
        if (!isPlotUnlocked(tx, ty, st)) continue;
        const plot = st.farm[`${tx},${ty}`];
        if (!plot || !plot.tilled) continue;

        const px = tx * TILE;
        const py = ty * TILE;

        // 1. Tanah tercangkul / tersiram
        const soilFill = plot.watered ? "#4e331f" : "#785032";
        const furrowColor = plot.watered ? "#3b2414" : "#5e3d24";
        renderer.setColor(soilFill);
        renderer.fillRect(px + 3, py + 3, TILE - 6, TILE - 6);

        // Garis alur cangkul
        renderer.setColor(furrowColor);
        renderer.fillRect(px + 7, py + 11, TILE - 14, 3);
        renderer.fillRect(px + 7, py + 22, TILE - 14, 3);
        renderer.fillRect(px + 7, py + 33, TILE - 14, 3);

        if (plot.watered) {
          renderer.setColor("rgba(96, 213, 250, 0.28)");
          renderer.strokeRect(px + 4, py + 4, TILE - 8, TILE - 8);
        }

        // 2. Tanaman
        if (!plot.crop) continue;
        const crop = CROPS[plot.crop];
        if (!crop) continue;

        const progress = plot.growth / crop.days;
        const cx = px + TILE / 2;
        const cy = py + TILE / 2;

        if (plot.growth >= crop.days) {
          // Tanaman siap panen: sprite pixel art + bobbing + kilau emas
          const bob = Math.sin(t * 4 + tx + ty) * 2;
          const img = loader.getImage(`crop_${crop.id}`);
          if (img) {
            renderer.drawImage(
              img,
              0,
              0,
              img.width,
              img.height,
              px + 8,
              py + 5 + bob,
              32,
              32
            );
          } else {
            renderer.setColor(crop.color);
            renderer.fillRect(cx - 10, cy - 10 + bob, 20, 20);
          }

          // Titik kilau siap panen
          const pulse = 0.55 + 0.45 * Math.sin(t * 6 + tx * 2);
          renderer.setColor(`rgba(254, 240, 138, ${pulse.toFixed(2)})`);
          renderer.fillRect(px + TILE - 12, py + 6, 5, 5);
        } else if (plot.growth === 0) {
          // Tahap bibit baru ditanam
          renderer.setColor("#d9c28c");
          renderer.fillRect(cx - 8, cy - 3, 4, 4);
          renderer.fillRect(cx + 4, cy + 2, 4, 4);
          renderer.fillRect(cx - 2, cy + 6, 4, 4);
        } else {
          // Tahap tunas tumbuh
          const h = Math.round(10 + progress * 14);
          const w = Math.round(10 + progress * 10);
          renderer.setColor("#2f7d32");
          renderer.fillRect(cx - 2, py + TILE - 10 - h, 4, h);
          renderer.setColor("#4caf50");
          renderer.fillRect(cx - w / 2, py + TILE - 12 - h, w, 7);
          if (progress >= 0.5) {
            renderer.setColor(crop.color);
            renderer.fillRect(cx - 3, py + TILE - 10 - h, 6, 5);
          }
        }
      }
    }
  }
}
