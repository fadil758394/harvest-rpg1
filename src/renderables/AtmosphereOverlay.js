import { Renderable } from "melonjs";
import { WORLD_WIDTH, WORLD_HEIGHT } from "../config/world.js";
import { store } from "../state/gameState.js";

/**
 * Efek atmosfer di atas dunia:
 * - Tetesan hujan saat cuaca "rain"
 * - Tint sore/malam lembut setelah jam 18:00
 */
export class AtmosphereOverlay extends Renderable {
  constructor() {
    super(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
    this.drops = Array.from({ length: 70 }, () => ({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      len: 10 + Math.random() * 8,
      speed: 380 + Math.random() * 140,
    }));
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    if (store.state.weather === "rain") {
      for (const d of this.drops) {
        d.x -= d.speed * 0.22 * dtSec;
        d.y += d.speed * dtSec;
        if (d.y > WORLD_HEIGHT) {
          d.y = -d.len;
          d.x = Math.random() * WORLD_WIDTH;
        }
        if (d.x < 0) d.x += WORLD_WIDTH;
      }
    }
    return true;
  }

  draw(renderer) {
    const st = store.state;

    if (st.weather === "rain") {
      renderer.setColor("rgba(186, 230, 253, 0.45)");
      for (const d of this.drops) {
        renderer.fillRect(d.x, d.y, 2, d.len);
      }
    }

    if (st.minutes >= 18 * 60) {
      const alpha = Math.min(0.42, ((st.minutes - 18 * 60) / 240) * 0.42);
      renderer.setColor(`rgba(15, 23, 52, ${alpha.toFixed(3)})`);
      renderer.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }
  }
}
