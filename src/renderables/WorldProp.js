import { Renderable, loader } from "melonjs";

/**
 * Objek/bangunan statis di dunia (Rumah, Toko, Kandang, Gerbang Tambang, Shipping Bin, dll.)
 */
export class WorldProp extends Renderable {
  constructor(x, y, width, height, spriteKey, options = {}) {
    super(x, y, width, height);
    this.anchorPoint.set(0, 0);
    this.spriteKey = spriteKey;
    this.drawOffsetX = options.drawOffsetX ?? 0;
    this.drawOffsetY = options.drawOffsetY ?? 0;
    this.drawWidth = options.drawWidth ?? width;
    this.drawHeight = options.drawHeight ?? height;
    this.shadow = options.shadow ?? true;
  }

  draw(renderer) {
    const img = loader.getImage(this.spriteKey);
    if (!img) return;

    if (this.shadow) {
      renderer.setColor("rgba(15, 25, 12, 0.24)");
      renderer.fillRect(
        this.pos.x + 6,
        this.pos.y + this.height - 10,
        this.width - 12,
        10
      );
    }

    renderer.drawImage(
      img,
      0,
      0,
      img.width,
      img.height,
      this.pos.x + this.drawOffsetX,
      this.pos.y + this.drawOffsetY,
      this.drawWidth,
      this.drawHeight
    );
  }
}
