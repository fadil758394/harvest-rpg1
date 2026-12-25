import { Renderable, loader } from "melonjs";
import {
  COLS,
  COW_PASTURE,
  ROWS,
  TILE,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  FARM_MAX,
  POND,
} from "../config/world.js";
import { getSeasonInfo, isPlotUnlocked, store } from "../state/gameState.js";

/**
 * Layer terrain untuk area Kebun (Farm):
 * - Rumput kotak-kotak musiman + bunga liar
 * - Jalan setapak berbatu
 * - Lahan kebun (FARM_BASE / FARM_MAX sesuai upgrade)
 * - Kolam air dengan riak animasi
 * - Pohon pembatas di tepi peta (menyisakan jalur timur y=4..5)
 */
export class FarmTerrain extends Renderable {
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
    const { season } = getSeasonInfo();
    const st = store.state;
    const t = this.elapsed;

    // 1. Rumput kotak-kotak musiman
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * TILE;
        const py = y * TILE;
        renderer.setColor((x + y) % 2 === 0 ? season.grassA : season.grassB);
        renderer.fillRect(px, py, TILE, TILE);

        const h = (x * 17 + y * 31) % 19;
        if (h < 5) {
          renderer.setColor(season.tuft);
          renderer.fillRect(px + 9 + ((h * 5) % 14), py + 12 + ((h * 7) % 16), 3, 6);
          renderer.fillRect(px + 14 + ((h * 5) % 14), py + 15 + ((h * 7) % 16), 3, 4);
        } else if (h === 7 && x > 0 && x < COLS - 1 && y > 3 && y < ROWS - 1) {
          const fx = px + 14 + ((x * 7) % 18);
          const fy = py + 14 + ((y * 11) % 18);
          renderer.setColor(
            season.id === "spring" ? "#ffd1e6" : season.id === "summer" ? "#fff07c" : "#f6ad55"
          );
          renderer.fillRect(fx, fy, 4, 4);
          renderer.setColor("#fff8dc");
          renderer.fillRect(fx + 1, fy + 1, 2, 2);
        }
      }
    }

    // 2. Jalan setapak utama (disamakan dengan koordinat game.js)
    this.drawCobblePath(renderer, 2 * TILE, 4 * TILE + 8, 13.5 * TILE, 32);
    this.drawCobblePath(renderer, 5 * TILE + 8, 4 * TILE + 8, 32, 2 * TILE);
    this.drawCobblePath(renderer, 8 * TILE + 8, 3 * TILE, 32, 1.4 * TILE);
    // Jalur timur menuju Desa Lembah
    this.drawCobblePath(renderer, 15.5 * TILE, 4 * TILE + 8, (COLS - 15.5) * TILE, 64);

    // 3. Area lahan kebun (terbuka sesuai upgrade farm)
    for (let ty = FARM_MAX.y1; ty <= FARM_MAX.y2; ty++) {
      for (let tx = FARM_MAX.x1; tx <= FARM_MAX.x2; tx++) {
        const px = tx * TILE;
        const py = ty * TILE;
        if (isPlotUnlocked(tx, ty, st)) {
          renderer.setColor("#7c5938");
          renderer.fillRect(px, py, TILE, TILE);
          renderer.setColor((tx + ty) % 2 === 0 ? "#9c7248" : "#936a42");
          renderer.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
          renderer.setColor("rgba(62, 41, 22, 0.25)");
          renderer.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
        } else {
          // Penanda halus lahan terkunci yang bisa diperluas di Kios
          renderer.setColor("rgba(62, 41, 22, 0.14)");
          renderer.strokeRect(px + 4, py + 4, TILE - 8, TILE - 8);
        }
      }
    }

    // 4. Kolam air (POND)
    const px = POND.x1 * TILE;
    const py = POND.y1 * TILE;
    const pw = (POND.x2 - POND.x1 + 1) * TILE;
    const ph = (POND.y2 - POND.y1 + 1) * TILE;

    renderer.setColor("#a38d68");
    renderer.fillRect(px - 6, py - 6, pw + 12, ph + 12);
    renderer.setColor("#c9b38b");
    renderer.fillRect(px - 3, py - 3, pw + 6, ph + 6);
    renderer.setColor("#2579b8");
    renderer.fillRect(px, py, pw, ph);
    renderer.setColor("#38a3d1");
    renderer.fillRect(px + 6, py + 6, pw - 12, ph - 12);

    // Riak air sederhana
    const ripple = Math.sin(t * 3) * 4;
    renderer.setColor("rgba(255, 255, 255, 0.45)");
    renderer.fillRect(px + 20 + ripple, py + 40, 32, 3);
    renderer.fillRect(px + 70 - ripple, py + 90, 40, 3);

    // 4b. Padang Sapi selatan (pagar kayu)
    const cx = COW_PASTURE.x1 * TILE;
    const cy = COW_PASTURE.y1 * TILE;
    const cw = (COW_PASTURE.x2 - COW_PASTURE.x1 + 1) * TILE;
    const ch = (COW_PASTURE.y2 - COW_PASTURE.y1 + 1) * TILE;
    renderer.setColor("rgba(118, 178, 72, 0.35)");
    renderer.fillRect(cx, cy, cw, ch);
    renderer.setColor("#7c4f28");
    renderer.strokeRect(cx + 2, cy + 2, cw - 4, ch - 4);
    renderer.strokeRect(cx + 5, cy + 5, cw - 10, ch - 10);

    // 5. Pohon pembatas pinggir peta
    const treeKey =
      season.id === "autumn"
        ? "tree_autumn"
        : season.id === "spring"
          ? "tree_spring"
          : "tree";
    const treeImg = loader.getImage(treeKey) || loader.getImage("tree");

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!(x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1)) continue;
        if (x === COLS - 1 && (y === 4 || y === 5)) continue; // Jalur timur terbuka
        const tx = x * TILE;
        const ty = y * TILE;
        const sway = Math.sin(t * 1.6 + x * 0.9 + y * 0.7) * 1.2;

        if (treeImg) {
          renderer.drawImage(
            treeImg,
            0,
            0,
            treeImg.width,
            treeImg.height,
            tx - 3 + sway * 0.5,
            ty - 14,
            54,
            60
          );
        }
      }
    }
  }

  drawCobblePath(renderer, x, y, w, h) {
    renderer.setColor("#bda073");
    renderer.fillRect(x, y, w, h);
    renderer.setColor("rgba(116, 84, 48, 0.35)");
    renderer.strokeRect(x, y, w, h);

    const step = 18;
    for (let py = y + 4; py < y + h - 8; py += 14) {
      for (let px = x + 4; px < x + w - 10; px += step) {
        const hash = Math.floor(px * 3 + py * 7) % 5;
        const ox = (Math.floor(py / 14) % 2) * 7;
        const sx = Math.min(x + w - 14, px + ox);
        renderer.setColor(hash === 0 ? "#d9c198" : hash === 1 ? "#c9ae82" : "#cfb68c");
        renderer.fillRect(sx, py, 13, 9);
      }
    }
  }
}
