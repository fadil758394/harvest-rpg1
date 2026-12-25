import { Renderable, loader } from "melonjs";
import { WORLD_WIDTH, WORLD_HEIGHT } from "../config/world.js";
import { DARMA_POS, hasDarmaStory, hasRakaStory, merchant } from "../systems/story.js";

/**
 * Merender NPC di kebun:
 * - Pak Darma (di depan Kios)
 * - Raka si Pedagang Keliling (saat datang dari jalur timur)
 * Lengkap dengan bayangan & indikator tanda seru emas (!) saat ada babak cerita baru.
 */
export class FarmNPCs extends Renderable {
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
    const t = this.elapsed;

    // 1. Pak Darma di depan Kios
    const darmaImg = loader.getImage("npc_darma");
    if (darmaImg) {
      const bob = Math.sin(t * 2.2) * 1;
      renderer.setColor("rgba(15, 25, 12, 0.28)");
      renderer.fillRect(DARMA_POS.x + 8, DARMA_POS.y + 40, 28, 7);
      renderer.drawImage(
        darmaImg,
        0,
        0,
        darmaImg.width,
        darmaImg.height,
        DARMA_POS.x,
        DARMA_POS.y - 4 + bob,
        44,
        50
      );
      if (hasDarmaStory()) {
        this.drawStoryMarker(renderer, DARMA_POS.x + 22, DARMA_POS.y - 16);
      }
    }

    // 2. Raka si Pedagang Keliling (saat entering / parked / leaving)
    if (merchant.state !== "away") {
      const rakaImg = loader.getImage("npc_merchant");
      if (rakaImg) {
        const walkBob = merchant.state === "parked" ? Math.sin(t * 2.4) * 1 : Math.abs(Math.sin(merchant.walkTimer)) * 3;
        renderer.setColor("rgba(15, 25, 12, 0.28)");
        renderer.fillRect(merchant.x + 8, merchant.y + 42, 28, 7);
        renderer.drawImage(
          rakaImg,
          0,
          0,
          rakaImg.width,
          rakaImg.height,
          merchant.x,
          merchant.y - 4 - walkBob,
          44,
          50
        );
        if (hasRakaStory()) {
          this.drawStoryMarker(renderer, merchant.x + 22, merchant.y - 16);
        }
      }
    }
  }

  drawStoryMarker(renderer, cx, cy) {
    const floatY = Math.sin(this.elapsed * 5) * 3;
    const y = cy + floatY;
    // Kotak badge emas "!"
    renderer.setColor("#facc15");
    renderer.fillRect(cx - 7, y - 9, 14, 16);
    renderer.setColor("#713f12");
    renderer.strokeRect(cx - 7, y - 9, 14, 16);
    // Tanda seru
    renderer.fillRect(cx - 1.5, y - 6, 3, 7);
    renderer.fillRect(cx - 1.5, y + 3, 3, 3);
  }
}
