import { Renderable, input, loader } from "melonjs";
import {
  TILE,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  isSolidFarmTile,
} from "../config/world.js";
import { store } from "../state/gameState.js";
import { AudioFX } from "../systems/audio.js";
import { touchInput } from "../ui/touchControls.js";

const DIR_OFFSETS = {
  down: { dx: 0, dy: 1 },
  up: { dx: 0, dy: -1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

/**
 * Karakter pemain lintas-scene (Farm, Mine, Village):
 * - Gerak keyboard + analog sentuh HP
 * - Collision callback per-scene (isSolidTile) & batas dunia kustom
 * - Aksi interaksi (Space/E) & tebas pedang (F) + animasi slash
 */
export class Player extends Renderable {
  constructor(x, y, onAction = null, options = {}) {
    super(x, y, TILE, TILE);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;

    this.speed = 185;
    this.facing = options.facing || "down";
    this.walkTimer = 0;
    this.stepSfxTimer = 0;
    this.swingTimer = 0;
    this.slashTimer = 0;
    this.invulnTimer = 0;
    this.moving = false;

    this.onAction = onAction;
    this.onAttack = options.onAttack || null;
    this.isSolidTile = options.isSolidTile || isSolidFarmTile;
    this.worldWidth = options.worldWidth || WORLD_WIDTH;
    this.worldHeight = options.worldHeight || WORLD_HEIGHT;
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

  triggerActionOn(tx, ty) {
    this.swingTimer = 0.16;
    if (this.onAction) {
      this.onAction(tx, ty, this.facing);
    }
  }

  triggerAttack() {
    if (this.slashTimer > 0.08) return;
    this.slashTimer = 0.22;
    this.swingTimer = 0.16;
    AudioFX.slash();
    if (this.onAttack) {
      this.onAttack(this.getCenter(), this.facing);
    }
  }

  canOccupy(nextX, nextY) {
    const padX = 12;
    const padTop = 20;
    const padBottom = 6;

    const left = nextX + padX;
    const right = nextX + this.width - padX;
    const top = nextY + padTop;
    const bottom = nextY + this.height - padBottom;

    if (left < 0 || top < 0 || right > this.worldWidth || bottom > this.worldHeight) {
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
      if (this.isSolidTile(tx, ty)) return false;
    }
    return true;
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - dtSec);
    if (this.slashTimer > 0) this.slashTimer = Math.max(0, this.slashTimer - dtSec);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dtSec);

    if (store.isSleeping || store.activeModal) {
      this.moving = false;
      return true;
    }

    let vx = 0;
    let vy = 0;

    if (input.isKeyPressed("left")) vx -= 1;
    if (input.isKeyPressed("right")) vx += 1;
    if (input.isKeyPressed("up")) vy -= 1;
    if (input.isKeyPressed("down")) vy += 1;

    if (vx === 0 && vy === 0 && touchInput.active) {
      vx = touchInput.x;
      vy = touchInput.y;
    }

    const mag = Math.hypot(vx, vy);
    this.moving = mag > 0.08;

    if (this.moving) {
      if (mag > 1) {
        vx /= mag;
        vy /= mag;
      }

      if (Math.abs(vx) > Math.abs(vy)) {
        this.facing = vx < 0 ? "left" : "right";
      } else {
        this.facing = vy < 0 ? "up" : "down";
      }

      let mult = 1;
      if (store.speedBuffTimer > 0) mult *= 1.35;
      if (store.state.gear?.wind_boots) mult *= 1.18;

      const stepX = vx * this.speed * mult * dtSec;
      const stepY = vy * this.speed * mult * dtSec;

      if (stepX !== 0 && this.canOccupy(this.pos.x + stepX, this.pos.y)) {
        this.pos.x += stepX;
      }
      if (stepY !== 0 && this.canOccupy(this.pos.x, this.pos.y + stepY)) {
        this.pos.y += stepY;
      }

      this.walkTimer += dtSec * 10;
      this.stepSfxTimer -= dtSec;
      if (this.stepSfxTimer <= 0) {
        AudioFX.footstep();
        this.stepSfxTimer = 0.28;
      }
    } else {
      this.walkTimer = 0;
      this.stepSfxTimer = 0.08;
    }

    if (input.isKeyPressed("action")) {
      if (!this._actionHeld) {
        this._actionHeld = true;
        const { tx, ty } = this.getTargetTile();
        this.triggerActionOn(tx, ty);
      }
    } else {
      this._actionHeld = false;
    }

    if (input.isKeyPressed("attack")) {
      if (!this._attackHeld) {
        this._attackHeld = true;
        this.triggerAttack();
      }
    } else {
      this._attackHeld = false;
    }

    return true;
  }

  draw(renderer) {
    const { tx, ty } = this.getTargetTile();
    renderer.setColor(
      this.swingTimer > 0 ? "rgba(253, 224, 71, 0.85)" : "rgba(255, 245, 180, 0.4)"
    );
    renderer.strokeRect(tx * TILE + 2, ty * TILE + 2, TILE - 4, TILE - 4);

    // Efek tebasan pedang
    if (this.slashTimer > 0) {
      const dir = DIR_OFFSETS[this.facing] || DIR_OFFSETS.down;
      const { cx, cy } = this.getCenter();
      const sx = cx + dir.dx * 30 - 22;
      const sy = cy + dir.dy * 30 - 22;
      renderer.setColor("rgba(254, 240, 138, 0.55)");
      renderer.fillRect(sx, sy, 44, 44);
      renderer.setColor("#ffffff");
      renderer.strokeRect(sx + 4, sy + 4, 36, 36);
    }

    // Kedip saat kebal (invuln) setelah terkena serang
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
      return;
    }

    renderer.setColor("rgba(15, 25, 12, 0.30)");
    renderer.fillRect(this.pos.x + 12, this.pos.y + this.height - 9, this.width - 24, 7);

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
    const lunge = this.swingTimer > 0 ? 3 : 0;
    const dir = DIR_OFFSETS[this.facing] || DIR_OFFSETS.down;
    const drawW = 44;
    const drawH = 52;
    const drawX = this.pos.x + (this.width - drawW) / 2 + dir.dx * lunge;
    const drawY = this.pos.y + this.height - drawH - 2 - bob + dir.dy * lunge;

    renderer.drawImage(img, 0, 0, img.width, img.height, drawX, drawY, drawW, drawH);
  }
}
