import { Renderable, Stage, event, game, loader } from "melonjs";
import { HOTBAR_ITEMS, MINE_GATE, ORE_INFO, TILE } from "../config/world.js";
import {
  applyCameraBounds,
  sceneContext,
  switchScene,
  tickTransitionCooldown,
} from "../config/scenes.js";
import {
  store,
  gainSkillXp,
  getMaxHp,
  getSwordDamage,
  updateQuests,
} from "../state/gameState.js";
import { AudioFX } from "../systems/audio.js";
import { tickCooking } from "../systems/cooking.js";
import {
  queueWorldLabel,
  spawnParticles,
  spawnText,
} from "../systems/effects.js";
import { Player } from "../entities/Player.js";
import { showSleepOverlay, showToast } from "../ui/hud.js";
import { refreshOpenModal } from "../ui/modals.js";
import { startSleep } from "../systems/farming.js";
import { addContestScore } from "../systems/contest.js";

const MINE_COLS = 18;
const MINE_ROWS = 14;
const MINE_W = MINE_COLS * TILE;
const MINE_H = MINE_ROWS * TILE;
const EXIT_TILE = { x: 9, y: 1 };

/**
 * Layer Gua Tambang: latar batu gelap meluas, lantai gua, tangga keluar/turun,
 * batu bijih, monster Slime & Boss, plus Label Dunia & FX Overlay.
 */
class MineWorld extends Renderable {
  constructor(mineState) {
    super(-500, -500, MINE_W + 1000, MINE_H + 1000);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
    this.mine = mineState;
    this.elapsed = 0;
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    this.elapsed += dtSec;
    tickTransitionCooldown(dtSec);
    if (store.isSleeping || store.activeModal) return true;

    tickCooking(dtSec, refreshOpenModal);

    const p = this.mine.player;
    if (!p) return true;
    const { cx: px, cy: py } = p.getCenter();

    // Walk-in keluar gua / turun lantai otomatis
    if (sceneContext.transitionCooldown <= 0) {
      const ptx = Math.floor(px / TILE);
      const pty = Math.floor(py / TILE);
      if (ptx === EXIT_TILE.x && pty === EXIT_TILE.y) {
        AudioFX.footstep();
        switchScene("farm", {
          x: (MINE_GATE.x1 + 0.5) * TILE,
          y: (MINE_GATE.y2 + 1.15) * TILE,
          facing: "down",
        });
        return true;
      }
      const stDown = this.mine.stairsDown;
      const aliveBoss = this.mine.monsters.some((m) => m.isBoss && m.hp > 0);
      if (!aliveBoss && stDown && ptx === stDown.x && pty === stDown.y) {
        AudioFX.upgrade();
        switchScene("mine", { mineFloor: this.mine.floor + 1 });
        return true;
      }
    }

    // Update monster AI
    for (const m of this.mine.monsters) {
      if (m.hp <= 0) continue;
      if (m.hurtTimer > 0) m.hurtTimer = Math.max(0, m.hurtTimer - dtSec);

      const dx = px - m.x;
      const dy = py - m.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 260 && dist > 6) {
        const spd = m.speed;
        const nx = m.x + (dx / dist) * spd * dtSec;
        const ny = m.y + (dy / dist) * spd * dtSec;
        const tx = Math.floor(nx / TILE);
        const ty = Math.floor(ny / TILE);
        if (tx > 0 && tx < MINE_COLS - 1 && ty > 0 && ty < MINE_ROWS - 1) {
          m.x = nx;
          m.y = ny;
        }
      }

      const hitDist = m.isBoss ? 34 : 24;
      if (dist < hitDist && p.invulnTimer <= 0) {
        let dmg = m.dmg;
        if (store.state.gear?.stone_ring) dmg = Math.max(4, Math.round(dmg * 0.7));
        store.state.hp = Math.max(0, store.state.hp - dmg);
        p.invulnTimer = 0.85;
        AudioFX.hurt();
        spawnParticles(px, py, "#f43f5e", 10);
        spawnText(px, py - 14, `-${dmg}❤️`, "#fda4af");
        store.notify();

        if (store.state.hp <= 0) {
          showToast("😵 Pingsan di Gua Tambang! Dibawa pulang ke rumah...");
          store.state.hp = getMaxHp();
          startSleep("Kamu pingsan di gua dan bangun di rumah keesokan paginya.", {
            showToast,
            onSleepOverlay: showSleepOverlay,
          });
          return true;
        }
      }
    }

    return true;
  }

  draw(renderer) {
    const t = this.elapsed;

    // Latar gelap luar gua agar fullscreen tetap rapi
    renderer.setColor("#15131c");
    renderer.fillRect(-500, -500, MINE_W + 1000, MINE_H + 1000);

    // 1. Lantai & Dinding Gua
    for (let y = 0; y < MINE_ROWS; y++) {
      for (let x = 0; x < MINE_COLS; x++) {
        const px = x * TILE;
        const py = y * TILE;
        const isWall = x === 0 || x === MINE_COLS - 1 || y === 0 || y === MINE_ROWS - 1;
        if (isWall) {
          renderer.setColor((x + y) % 2 === 0 ? "#242430" : "#1d1d28");
          renderer.fillRect(px, py, TILE, TILE);
          renderer.setColor("#343448");
          renderer.fillRect(px + 2, py + 2, TILE - 4, 8);
        } else {
          renderer.setColor((x + y) % 2 === 0 ? "#383544" : "#322f3d");
          renderer.fillRect(px, py, TILE, TILE);
        }
      }
    }

    // 2. Tangga Keluar (ke Kebun)
    const ex = EXIT_TILE.x * TILE;
    const ey = EXIT_TILE.y * TILE;
    renderer.setColor("#6b4423");
    renderer.fillRect(ex + 8, ey + 4, TILE - 16, TILE - 8);
    renderer.setColor("#c28e52");
    for (let r = 0; r < 4; r++) {
      renderer.fillRect(ex + 12, ey + 8 + r * 9, TILE - 24, 4);
    }
    queueWorldLabel(ex + 24, ey - 4, "🪜 KE KEBUN", "rgba(120, 53, 15, 0.94)");

    // 3. Tangga Turun ke Lantai Berikutnya
    if (this.mine.stairsDown) {
      const sx = this.mine.stairsDown.x * TILE;
      const sy = this.mine.stairsDown.y * TILE;
      renderer.setColor("#14121d");
      renderer.fillRect(sx + 6, sy + 6, TILE - 12, TILE - 12);
      renderer.setColor("#facc15");
      renderer.strokeRect(sx + 6, sy + 6, TILE - 12, TILE - 12);
      renderer.setColor("#a16207");
      for (let r = 0; r < 3; r++) {
        renderer.fillRect(sx + 12, sy + 12 + r * 9, TILE - 24, 4);
      }
      queueWorldLabel(sx + 24, sy - 6, `⬇️ LT.${this.mine.floor + 1}`, "rgba(30, 27, 58, 0.94)");
    }

    // 4. Batu Bijih
    for (const rock of this.mine.rocks) {
      if (rock.hp <= 0) continue;
      const rx = rock.x * TILE;
      const ry = rock.y * TILE;
      const ore = ORE_INFO[rock.ore] || ORE_INFO.copper;
      renderer.setColor("#52525b");
      renderer.fillRect(rx + 6, ry + 10, TILE - 12, TILE - 16);
      renderer.setColor("#71717a");
      renderer.fillRect(rx + 10, ry + 12, TILE - 20, 10);
      // Kilau bijih
      renderer.setColor(ore.color);
      renderer.fillRect(rx + 14, ry + 18, 7, 7);
      renderer.fillRect(rx + 26, ry + 24, 6, 6);
    }

    // 5. Monster & Boss
    for (const m of this.mine.monsters) {
      if (m.hp <= 0) continue;
      const img = loader.getImage(m.sprite);
      const size = m.isBoss ? 64 : 38;
      const bob = Math.abs(Math.sin(t * 5 + m.x * 0.05)) * 4;

      renderer.setColor("rgba(0,0,0,0.35)");
      renderer.fillRect(m.x - size / 3, m.y + size / 3, (size * 2) / 3, 7);

      if (img) {
        renderer.drawImage(
          img,
          0,
          0,
          img.width,
          img.height,
          m.x - size / 2,
          m.y - size / 2 - bob,
          size,
          size
        );
      } else {
        renderer.setColor(m.isBoss ? "#ef4444" : "#22c55e");
        renderer.fillRect(m.x - size / 2, m.y - size / 2 - bob, size, size);
      }

      if (m.hurtTimer > 0) {
        renderer.setColor("rgba(255,255,255,0.45)");
        renderer.fillRect(m.x - size / 2, m.y - size / 2 - bob, size, size);
      }

      // HP bar monster
      const bw = m.isBoss ? 56 : 32;
      const pct = Math.max(0, m.hp / m.maxHp);
      renderer.setColor("rgba(0,0,0,0.7)");
      renderer.fillRect(m.x - bw / 2, m.y - size / 2 - 10, bw, 5);
      renderer.setColor(m.isBoss ? "#f43f5e" : "#4ade80");
      renderer.fillRect(m.x - bw / 2 + 1, m.y - size / 2 - 9, (bw - 2) * pct, 3);
    }
  }
}

/**
 * Scene Gua Tambang (Dungeon) — Tahap 6.
 */
export class MineStage extends Stage {
  onResetEvent() {
    this.floor = sceneContext.mineFloor || 1;
    if (this.floor > (store.state.deepestFloor || 1)) {
      store.state.deepestFloor = this.floor;
      store.save();
    }

    this.mineState = this.generateFloor(this.floor);
    this.worldLayer = new MineWorld(this.mineState);
    game.world.addChild(this.worldLayer, 1);

    const isSolidMine = (tx, ty) => {
      if (tx <= 0 || tx >= MINE_COLS - 1 || ty <= 0 || ty >= MINE_ROWS - 1) return true;
      return this.mineState.rocks.some((r) => r.hp > 0 && r.x === tx && r.y === ty);
    };

    this.player = new Player(
      EXIT_TILE.x * TILE,
      (EXIT_TILE.y + 1) * TILE,
      (tx, ty) => this.handleInteract(tx, ty),
      {
        facing: "down",
        isSolidTile: isSolidMine,
        worldWidth: MINE_W,
        worldHeight: MINE_H,
        onAttack: (center, facing) => this.handleSwordAttack(center, facing),
      }
    );
    this.mineState.player = this.player;
    game.world.addChild(this.player, 10);

    this._onResize = () => applyCameraBounds(MINE_W, MINE_H, this.player, 0.16);
    this._onResize();
    event.on(event.VIEWPORT_ONRESIZE, this._onResize);

    this.updateZoneHud();
    showToast(
      this.mineState.isBossFloor
        ? `⚠️ Gua Lantai ${this.floor} — BOSS MUNCUL! Tekan F / ⚔️ untuk menebas!`
        : `⛏️ Gua Tambang Lantai ${this.floor} — Tambang bijih & kalahkan monster!`
    );
  }

  generateFloor(floor) {
    const isBossFloor = floor % 3 === 0;
    const rocks = [];
    const used = new Set([`${EXIT_TILE.x},${EXIT_TILE.y}`, `${EXIT_TILE.x},${EXIT_TILE.y + 1}`]);

    const rockCount = 10 + Math.min(8, floor);
    for (let i = 0; i < rockCount; i++) {
      const rx = 2 + Math.floor(Math.random() * (MINE_COLS - 4));
      const ry = 3 + Math.floor(Math.random() * (MINE_ROWS - 5));
      const key = `${rx},${ry}`;
      if (used.has(key)) continue;
      used.add(key);
      const r = Math.random();
      const ore =
        floor >= 3 && r < 0.22
          ? "crystal"
          : floor >= 2 && r < 0.55
            ? "gold_ore"
            : "copper";
      rocks.push({ x: rx, y: ry, ore, hp: 2 });
    }

    const monsters = [];
    if (isBossFloor) {
      const isGolem = floor % 6 === 0;
      monsters.push({
        name: isGolem ? "Boss Golem Batu" : "Boss Raja Slime",
        sprite: isGolem ? "boss_golem" : "boss_slime",
        isBoss: true,
        x: (MINE_COLS / 2) * TILE,
        y: (MINE_ROWS / 2 + 1) * TILE,
        hp: 160 + floor * 30,
        maxHp: 160 + floor * 30,
        speed: isGolem ? 48 : 62,
        dmg: 14 + floor * 2,
        hurtTimer: 0,
      });
    } else {
      const mCount = 2 + Math.min(4, Math.floor(floor / 2));
      for (let i = 0; i < mCount; i++) {
        monsters.push({
          name: "Slime Gua",
          sprite: "slime",
          isBoss: false,
          x: (3 + Math.random() * (MINE_COLS - 6)) * TILE,
          y: (5 + Math.random() * (MINE_ROWS - 7)) * TILE,
          hp: 40 + floor * 10,
          maxHp: 40 + floor * 10,
          speed: 55 + Math.min(25, floor * 4),
          dmg: 8 + floor,
          hurtTimer: 0,
        });
      }
    }

    return {
      floor,
      isBossFloor,
      rocks,
      monsters,
      stairsDown: { x: MINE_COLS - 3, y: MINE_ROWS - 3 },
      player: null,
    };
  }

  handleInteract(tx, ty) {
    // 1. Keluar ke Kebun
    if (Math.abs(tx - EXIT_TILE.x) <= 1 && ty <= EXIT_TILE.y + 1 && this.player.pos.y <= 2.3 * TILE) {
      AudioFX.footstep();
      switchScene("farm", {
        x: (MINE_GATE.x1 + 0.5) * TILE,
        y: (MINE_GATE.y2 + 1) * TILE,
        facing: "down",
      });
      return;
    }

    // 2. Turun ke lantai berikutnya
    const stDown = this.mineState.stairsDown;
    if (stDown && tx === stDown.x && ty === stDown.y) {
      const aliveBoss = this.mineState.monsters.some((m) => m.isBoss && m.hp > 0);
      if (aliveBoss) {
        AudioFX.error();
        showToast("⚠️ Kalahkan Boss dulu untuk turun ke lantai berikutnya!");
        return;
      }
      AudioFX.upgrade();
      switchScene("mine", { mineFloor: this.floor + 1 });
      return;
    }

    // 3. Jika sedang pegang Pedang -> tebas!
    const tool = HOTBAR_ITEMS[store.activeToolIndex];
    if (tool && tool.id === "sword") {
      this.player.triggerAttack();
      return;
    }

    // 4. Tambang batu bijih
    const rock = this.mineState.rocks.find((r) => r.hp > 0 && r.x === tx && r.y === ty);
    if (rock) {
      if (store.state.stamina < 3) {
        AudioFX.error();
        showToast("Stamina habis! Makan makanan atau pulang tidur.");
        return;
      }
      store.state.stamina -= 3;
      rock.hp -= 1;
      AudioFX.hit();
      if (rock.hp <= 0) {
        const ore = ORE_INFO[rock.ore];
        store.state.ores[rock.ore] = (store.state.ores[rock.ore] || 0) + 1;
        updateQuests("mine_ore", 1);
        gainSkillXp("mining", 12, showToast, () => AudioFX.upgrade());
        addContestScore(15, `Tambang ${ore.name}`);
        spawnParticles((tx + 0.5) * TILE, (ty + 0.5) * TILE, ore.color, 12);
        spawnText((tx + 0.5) * TILE, ty * TILE, `+1 ${ore.icon}`, ore.color);
        showToast(`${ore.icon} Dapat +1 ${ore.name}!`);
      } else {
        spawnParticles((tx + 0.5) * TILE, (ty + 0.5) * TILE, "#9ca3af", 6);
      }
      store.save();
      store.notify();
      this.updateZoneHud();
      return;
    }

    // Default: tebas kalau dekat monster
    this.player.triggerAttack();
  }

  handleSwordAttack(center, facing) {
    const dir =
      facing === "up"
        ? { dx: 0, dy: -1 }
        : facing === "left"
          ? { dx: -1, dy: 0 }
          : facing === "right"
            ? { dx: 1, dy: 0 }
            : { dx: 0, dy: 1 };
    const hitX = center.cx + dir.dx * 36;
    const hitY = center.cy + dir.dy * 36;

    const baseDmg = getSwordDamage();
    const isCrit = Math.random() < (store.state.gear?.crit_amulet ? 0.35 : 0.12);
    const dmg = isCrit ? Math.round(baseDmg * 1.6) : baseDmg;

    let hitAny = false;
    for (const m of this.mineState.monsters) {
      if (m.hp <= 0) continue;
      const dist = Math.hypot(m.x - hitX, m.y - hitY);
      if (dist <= (m.isBoss ? 60 : 46)) {
        m.hp -= dmg;
        m.hurtTimer = 0.2;
        m.x += dir.dx * 16;
        m.y += dir.dy * 16;
        hitAny = true;
        AudioFX.hit();
        spawnParticles(m.x, m.y, isCrit ? "#fde047" : "#fca5a5", isCrit ? 14 : 8);
        spawnText(m.x, m.y - 18, isCrit ? `💥 ${dmg}!` : `-${dmg}`, isCrit ? "#fde047" : "#ffffff");

        if (m.hp <= 0) {
          const goldDrop = m.isBoss ? 65 + this.floor * 12 : 12 + this.floor * 3;
          store.state.gold += goldDrop;
          if (m.isBoss) {
            store.state.ores.crystal = (store.state.ores.crystal || 0) + 2;
            AudioFX.boom();
            spawnParticles(m.x, m.y, "#38bdf8", 24);
            showToast(`🏆 ${m.name} KALAH! +${goldDrop}G & +2 💎 Kristal!`);
            addContestScore(80, "Kalahkan Boss");
          } else {
            AudioFX.coin();
            showToast(`⚔️ ${m.name} kalah! +${goldDrop}G`);
            addContestScore(25, "Kalahkan Slime");
          }
          updateQuests("slay_monster", 1);
          gainSkillXp("combat", m.isBoss ? 35 : 14, showToast, () => AudioFX.upgrade());
          store.save();
          store.notify();
          this.updateZoneHud();
        }
      }
    }

    if (hitAny && isCrit) {
      showToast(`💥 CRITICAL HIT! (-${dmg} HP)`);
    }
  }

  triggerPrimaryAction() {
    if (!this.player) return;
    const { tx, ty } = this.player.getTargetTile();
    this.player.triggerActionOn(tx, ty);
  }

  triggerAttackAction() {
    this.player?.triggerAttack();
  }

  updateZoneHud() {
    const el = document.getElementById("zone-hud-pill");
    if (!el) return;
    const o = store.state.ores || {};
    el.textContent = `⛏️ Gua Lt.${this.floor} · 🪨${o.copper || 0} ✨${o.gold_ore || 0} 💎${o.crystal || 0}`;
    el.classList.remove("hidden");
  }

  onDestroyEvent() {
    document.getElementById("zone-hud-pill")?.classList.add("hidden");
    if (this._onResize) {
      event.off(event.VIEWPORT_ONRESIZE, this._onResize);
      this._onResize = null;
    }
    this.worldLayer = null;
    this.player = null;
    this.mineState = null;
  }
}
