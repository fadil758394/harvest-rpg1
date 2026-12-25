import { Renderable, loader } from "melonjs";
import {
  CHEESE_STATION,
  COOP,
  COW_PASTURE,
  JAM_STATION,
  MAX_CHICKENS,
  MAX_COWS,
  TILE,
  WORLD_WIDTH,
  WORLD_HEIGHT,
} from "../config/world.js";
import { store } from "../state/gameState.js";
import { artisanJobs } from "../systems/artisan.js";

/**
 * Merender hewan ternak yang bergerak pelan (Ayam di dekat kandang,
 * Sapi di Padang Sapi) serta indikator status Mesin Keju & Mesin Selai.
 */
export class FarmAnimals extends Renderable {
  constructor() {
    super(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
    this.elapsed = 0;

    this.chickens = Array.from({ length: MAX_CHICKENS }, (_, i) => ({
      x: (COOP.x1 + 0.4 + (i % 2) * 1.3) * TILE,
      y: (COOP.y2 + 0.35 + Math.floor(i / 2) * 0.45) * TILE,
      vx: i % 2 === 0 ? 14 : -14,
      timer: 1.2 + i * 0.6,
    }));

    this.cows = Array.from({ length: MAX_COWS }, (_, i) => ({
      x: (COW_PASTURE.x1 + 1.1 + i * 2.0) * TILE,
      y: (COW_PASTURE.y1 + 1.2 + (i % 2) * 1.1) * TILE,
      vx: i % 2 === 0 ? 12 : -12,
      timer: 1.8 + i * 0.7,
    }));
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    this.elapsed += dtSec;

    const st = store.state;
    const chCount = Math.min(MAX_CHICKENS, st.coop?.chickens || 0);
    for (let i = 0; i < chCount; i++) {
      const b = this.chickens[i];
      b.timer -= dtSec;
      if (b.timer <= 0) {
        b.vx = (Math.random() - 0.5) * 28;
        b.timer = 1.5 + Math.random() * 2;
      }
      b.x += b.vx * dtSec;
      const minX = COOP.x1 * TILE + 8;
      const maxX = (COOP.x2 + 1) * TILE - 32;
      if (b.x < minX) { b.x = minX; b.vx = Math.abs(b.vx); }
      if (b.x > maxX) { b.x = maxX; b.vx = -Math.abs(b.vx); }
    }

    const cowCount = Math.min(MAX_COWS, st.barn?.cows || 0);
    for (let i = 0; i < cowCount; i++) {
      const c = this.cows[i];
      c.timer -= dtSec;
      if (c.timer <= 0) {
        c.vx = (Math.random() - 0.5) * 22;
        c.timer = 2 + Math.random() * 2.5;
      }
      c.x += c.vx * dtSec;
      const minX = COW_PASTURE.x1 * TILE + 12;
      const maxX = (COW_PASTURE.x2 + 1) * TILE - 52;
      if (c.x < minX) { c.x = minX; c.vx = Math.abs(c.vx); }
      if (c.x > maxX) { c.x = maxX; c.vx = -Math.abs(c.vx); }
    }

    return true;
  }

  draw(renderer) {
    const st = store.state;
    const t = this.elapsed;

    // 1. Ayam di depan kandang
    const chickenImg = loader.getImage("chicken");
    const chCount = Math.min(MAX_CHICKENS, st.coop?.chickens || 0);
    if (chickenImg) {
      for (let i = 0; i < chCount; i++) {
        const b = this.chickens[i];
        const hop = Math.abs(Math.sin(t * 5 + i)) * 2;
        renderer.drawImage(chickenImg, 0, 0, chickenImg.width, chickenImg.height, b.x, b.y - hop, 28, 28);
      }
    }

    // 2. Sapi di Padang Sapi selatan
    const cowImg = loader.getImage("cow");
    const cowCount = Math.min(MAX_COWS, st.barn?.cows || 0);
    if (cowImg) {
      for (let i = 0; i < cowCount; i++) {
        const c = this.cows[i];
        const bob = Math.sin(t * 3 + i) * 1.5;
        renderer.drawImage(cowImg, 0, 0, cowImg.width, cowImg.height, c.x, c.y + bob, 48, 42);
      }
    }

    // 3. Indikator status Mesin Keju & Mesin Selai
    this.drawMachineBadge(renderer, CHEESE_STATION, artisanJobs.cheese, "#facc15");
    this.drawMachineBadge(renderer, JAM_STATION, artisanJobs.jam, "#fb7185");
  }

  drawMachineBadge(renderer, station, job, readyColor) {
    const x = station.x * TILE;
    const y = station.y * TILE;
    if (job.active) {
      const pct = Math.max(0, Math.min(1, (job.total - job.remaining) / job.total));
      renderer.setColor("rgba(15, 23, 42, 0.8)");
      renderer.fillRect(x + 4, y - 10, TILE - 8, 7);
      renderer.setColor("#38bdf8");
      renderer.fillRect(x + 5, y - 9, (TILE - 10) * pct, 5);
    } else if (job.ready) {
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 7);
      renderer.setColor(readyColor);
      renderer.fillRect(x + TILE / 2 - 5, y - 12 - pulse * 2, 10, 10);
    }
  }
}
