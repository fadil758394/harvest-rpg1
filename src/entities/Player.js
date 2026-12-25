import { Renderable, input, loader } from "melonjs";
import {
  TILE,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  isSolidFarmTile,
} from "../config/world.js";

const DIR_OFFSETS = {
  down: { dx: 0, dy: 1 },
  up: { dx: 0, dy: -1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

/**
 * Karakter pemain dengan gerak 4 arah, animasi langkah ringan,
 * collision berbasis tile, dan indikator petak target di depannya.
 */
export class Player extends Renderable {
  constructor(x, y) {
    super(x, y, TILE, TILE);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;

    this.speed = 185; // px/detik (sama dengan game.js)
    this.facing = "down";
    this.walkTimer = 0;
    this.moving = false;
  }

  getCenter() {
    return {
      cx: this.pos.x + this.width / 2,
      cy: this.pos.y + this.height / 2,
    };
  }

  getTargetTile() {
    const { cx, cy } = this.getCenter();
    const tx = Math.floor(cx / TILE);
    const ty = Math.floor(cy / TILE);
    const dir = DIR_OFFSETS[this.facing] || DIR_OFFSETS.down;
    return { tx: tx + dir.dx, ty: ty + dir.dy };
  }

  canOccupy(nextX, nextY) {
    // Hitbox kaki yang sedikit lebih ramping dari 1 tile agar enak melewati celah
    const padX = 12;
    const padTop = 20;
    const padBottom = 6;

    const left = nextX + padX;
    const right = nextX + this.width - padX;
    const top = nextY + padTop;
    const bottom = nextY + this.height - padBottom;

    if (left < 0 || top < 0 || right > WORLD_WIDTH || bottom > WORLD_HEIGHT) {
      return false;
    }

    const corners = [
      [left, top],
      [right, top],
      [left, bottom],
      [right, bottom],
    ];

    for (const [cx, cy] of corners) {
      const tx = Math.floor(cx / TILE);
      const ty = Math.floor(cy / TILE);
      if (isSolidFarmTile(tx, ty)) return false;
    }
    return true;
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    let vx = 0;
    let vy = 0;

    if (input.isKeyPressed("left")) vx -= 1;
    if (input.isKeyPressed("right")) vx += 1;
    if (input.isKeyPressed("up")) vy -= 1;
    if (input.isKeyPressed("down")) vy += 1;

    this.moving = vx !== 0 || vy !== 0;

    if (this.moving) {
      // Normalisasi diagonal
      if (vx !== 0 && vy !== 0) {
        const inv = 1 / Math.SQRT2;
        vx *= inv;
        vy *= inv;
      }

      if (Math.abs(vx) > Math.abs(vy)) {
        this.facing = vx < 0 ? "left" : "right";
      } else {
        this.facing = vy < 0 ? "up" : "down";
      }

      const stepX = vx * this.speed * dtSec;
      const stepY = vy * this.speed * dtSec;

      if (stepX !== 0 && this.canOccupy(this.pos.x + stepX, this.pos.y)) {
        this.pos.x += stepX;
      }
      if (stepY !== 0 && this.canOccupy(this.pos.x, this.pos.y + stepY)) {
        this.pos.y += stepY;
      }

      this.walkTimer += dtSec * 10;
    } else {
      this.walkTimer = 0;
    }

    return true;
  }

  draw(renderer) {
    // 1. Sorotan petak target di depan player (siap untuk aksi cangkul/tanam)
    const { tx, ty } = this.getTargetTile();
    renderer.setColor("rgba(255, 245, 180, 0.45)");
    renderer.strokeRect(tx * TILE + 2, ty * TILE + 2, TILE - 4, TILE - 4);

    // 2. Bayangan kaki
    renderer.setColor("rgba(15, 25, 12, 0.30)");
    renderer.fillRect(this.pos.x + 12, this.pos.y + this.height - 9, this.width - 24, 7);

    // 3. Sprite sesuai arah hadap + bobbing ringan saat berjalan
    const spriteKey =
      this.facing === "up"
        ? "player_up"
        : this.facing === "left"
          ? "player_left"
          : this.facing === "right"
            ? "player_right"
            : "player";

    const img = loader.getImage(spriteKey) || loader.getImage("player");
    if (!img) return;

    const bob = this.moving ? Math.abs(Math.sin(this.walkTimer)) * 3 : 0;
    const drawW = 44;
    const drawH = 52;
    const drawX = this.pos.x + (this.width - drawW) / 2;
    const drawY = this.pos.y + this.height - drawH - 2 - bob;

    renderer.drawImage(img, 0, 0, img.width, img.height, drawX, drawY, drawW, drawH);
  }
}
