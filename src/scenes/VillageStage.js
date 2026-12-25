import { Renderable, Stage, event, game, loader } from "melonjs";
import {
  COLS,
  FOOD_DEFS,
  GEAR_DEFS,
  MAX_STAMINA,
  ORE_INFO,
  ROWS,
  TILE,
  V_BAKERY,
  V_DONATION_STATUE,
  V_FOUNTAIN,
  V_HOUSE1,
  V_HOUSE2,
  V_HOUSE3,
  V_NEWS_BOARD,
  V_SMITHY,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  inRect,
  isSolidVillageTile,
} from "../config/world.js";
import {
  applyCameraBounds,
  sceneContext,
  switchScene,
  tickTransitionCooldown,
} from "../config/scenes.js";
import { getMaxHp, getSeasonInfo, store } from "../state/gameState.js";
import { AudioFX } from "../systems/audio.js";
import { advanceClock } from "../systems/farming.js";
import { tickCooking } from "../systems/cooking.js";
import { openBundlesModal, countCompletedBundles, BUNDLE_DEFS } from "../systems/bundles.js";
import { checkAutoCollectForage, collectForageAt, queueForageIcons, spawnDailyForage } from "../systems/forage.js";
import { queueWorldLabel } from "../systems/effects.js";
import { RemotePlayers, syncMyPosition } from "../systems/multiplayer.js";
import { WorldProp } from "../renderables/WorldProp.js";
import { AtmosphereOverlay } from "../renderables/AtmosphereOverlay.js";
import { Player } from "../entities/Player.js";
import { showSleepOverlay, showToast } from "../ui/hud.js";
import { closeDialogue, openDialogue } from "../ui/dialogue.js";
import { refreshOpenModal } from "../ui/modals.js";

class VillageTerrain extends Renderable {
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
    const t = this.elapsed;

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        renderer.setColor((x + y) % 2 === 0 ? season.grassA : season.grassB);
        renderer.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
    }

    this.drawPlaza(renderer, 0, 4 * TILE + 6, 22 * TILE, 72);
    this.drawPlaza(renderer, 10 * TILE, 5 * TILE, 5 * TILE, 9 * TILE);
    this.drawPlaza(renderer, 4 * TILE, 9 * TILE + 8, 17 * TILE, 56);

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
        if (x === 0 && (y === 4 || y === 5)) continue;
        const tx = x * TILE;
        const ty = y * TILE;
        const sway = Math.sin(t * 1.5 + x + y) * 1.1;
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

    // Item Forage & Label Dunia Desa Lembah
    queueForageIcons("village", t);
    queueWorldLabel(1.2 * TILE, 3.6 * TILE, "⬅️ KE KEBUN", "rgba(22, 101, 52, 0.94)");
    queueWorldLabel(((V_BAKERY.x1 + V_BAKERY.x2 + 1) / 2) * TILE, V_BAKERY.y1 * TILE + 4, "🍞 KEDAI BU SARI");
    queueWorldLabel(((V_SMITHY.x1 + V_SMITHY.x2 + 1) / 2) * TILE, V_SMITHY.y1 * TILE + 4, "⚒️ BENGKEL BIMA");
    queueWorldLabel(((V_FOUNTAIN.x1 + V_FOUNTAIN.x2 + 1) / 2) * TILE, V_FOUNTAIN.y1 * TILE - 4, "⛲ AIR MANCUR");
    queueWorldLabel(V_NEWS_BOARD.x * TILE + 24, V_NEWS_BOARD.y * TILE - 4, "📋 BERITA");
    queueWorldLabel(
      V_DONATION_STATUE.x * TILE + 24,
      V_DONATION_STATUE.y * TILE - 14,
      `🏛️ BUNDLE (${countCompletedBundles()}/${BUNDLE_DEFS.length})`,
      "rgba(161, 98, 7, 0.94)"
    );
  }

  drawPlaza(renderer, x, y, w, h) {
    renderer.setColor("#c5ad85");
    renderer.fillRect(x, y, w, h);
    renderer.setColor("rgba(116, 84, 48, 0.35)");
    renderer.strokeRect(x, y, w, h);
    for (let py = y + 6; py < y + h - 8; py += 16) {
      for (let px = x + 6; px < x + w - 12; px += 20) {
        renderer.setColor("#d8c49e");
        renderer.fillRect(px, py, 14, 10);
      }
    }
  }
}

class VillageNPCs extends Renderable {
  constructor(npcs) {
    super(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
    this.npcs = npcs;
    this.elapsed = 0;
  }

  update(dt) {
    const dtSec = Math.min(dt / 1000, 0.05);
    this.elapsed += dtSec;
    if (store.activeModal) return true;

    for (const n of this.npcs) {
      if (n.waitTimer > 0) {
        n.waitTimer -= dtSec;
        continue;
      }
      n.x += n.dir * n.speed * dtSec;
      n.walkTimer += dtSec * 7;
      if (n.x <= n.minX) {
        n.x = n.minX;
        n.dir = 1;
        n.waitTimer = 1.2;
      } else if (n.x >= n.maxX) {
        n.x = n.maxX;
        n.dir = -1;
        n.waitTimer = 1.2;
      }
    }
    return true;
  }

  draw(renderer) {
    for (const n of this.npcs) {
      const img = loader.getImage(n.sprite);
      if (!img) continue;
      const bob = n.waitTimer > 0 ? 0 : Math.abs(Math.sin(n.walkTimer)) * 2.5;
      renderer.setColor("rgba(15, 25, 12, 0.28)");
      renderer.fillRect(n.x + 8, n.y + 42, 28, 7);
      renderer.drawImage(img, 0, 0, img.width, img.height, n.x, n.y - 4 - bob, 44, 50);
    }
  }
}

export class VillageStage extends Stage {
  onResetEvent() {
    spawnDailyForage(false);

    this.npcs = [
      { id: "sari", name: "Bu Sari", sprite: "npc_sari", x: 6.2 * TILE, y: 5.5 * TILE, minX: 4.5 * TILE, maxX: 8.5 * TILE, dir: 1, speed: 24, waitTimer: 0, walkTimer: 0 },
      { id: "bima", name: "Pandai Besi Bima", sprite: "npc_bima", x: 12.2 * TILE, y: 5.2 * TILE, minX: 10.5 * TILE, maxX: 14.5 * TILE, dir: -1, speed: 20, waitTimer: 0, walkTimer: 0 },
      { id: "lani", name: "Lani", sprite: "npc_lani", x: 12.0 * TILE, y: 10.4 * TILE, minX: 9.5 * TILE, maxX: 15.0 * TILE, dir: 1, speed: 22, waitTimer: 0, walkTimer: 0 },
    ];

    this.terrain = new VillageTerrain();
    game.world.addChild(this.terrain, 1);

    this.addBuilding(V_BAKERY, "bakery", { drawOffsetY: -14, drawHeight: (V_BAKERY.y2 - V_BAKERY.y1 + 1) * TILE + 14 });
    this.addBuilding(V_SMITHY, "smithy", { drawOffsetY: -14, drawHeight: (V_SMITHY.y2 - V_SMITHY.y1 + 1) * TILE + 14 });
    this.addBuilding(V_HOUSE1, "house", { drawOffsetY: -12, drawHeight: (V_HOUSE1.y2 - V_HOUSE1.y1 + 1) * TILE + 12 });
    this.addBuilding(V_HOUSE2, "house", { drawOffsetY: -12, drawHeight: (V_HOUSE2.y2 - V_HOUSE2.y1 + 1) * TILE + 12 });
    this.addBuilding(V_HOUSE3, "house", { drawOffsetY: -12, drawHeight: (V_HOUSE3.y2 - V_HOUSE3.y1 + 1) * TILE + 12 });
    this.addBuilding(V_FOUNTAIN, "fountain");

    game.world.addChild(new WorldProp(V_NEWS_BOARD.x * TILE, V_NEWS_BOARD.y * TILE, TILE, TILE, "notice_board"), 4);
    game.world.addChild(new WorldProp(V_DONATION_STATUE.x * TILE, V_DONATION_STATUE.y * TILE, TILE, TILE + 12, "statue", { drawOffsetY: -12 }), 4);

    this.npcLayer = new VillageNPCs(this.npcs);
    game.world.addChild(this.npcLayer, 8);

    this.remotes = new RemotePlayers();
    game.world.addChild(this.remotes, 9);

    const startX = sceneContext.spawnX ?? 1.5 * TILE;
    const startY = sceneContext.spawnY ?? 4.5 * TILE;
    this.player = new Player(startX, startY, (tx, ty) => this.handleInteract(tx, ty), {
      facing: sceneContext.spawnFacing || "right",
      isSolidTile: isSolidVillageTile,
    });
    game.world.addChild(this.player, 10);

    this.atmosphere = new AtmosphereOverlay();
    game.world.addChild(this.atmosphere, 20);

    const stageRef = this;
    this.ticker = new (class extends Renderable {
      constructor() {
        super(0, 0, 1, 1);
        this.alwaysUpdate = true;
      }
      update(dt) {
        const dtSec = Math.min(dt / 1000, 0.05);
        tickTransitionCooldown(dtSec);
        advanceClock(dtSec, { showToast, onSleepOverlay: showSleepOverlay });
        tickCooking(dtSec, refreshOpenModal);

        const p = stageRef.player;
        syncMyPosition(p, dtSec);
        checkAutoCollectForage("village", p);

        if (p && !store.activeModal && sceneContext.transitionCooldown <= 0 && p.pos.x <= 0.35 * TILE && p.pos.y >= 3.4 * TILE && p.pos.y <= 5.6 * TILE) {
          switchScene("farm", { x: (COLS - 2.2) * TILE, y: 4.5 * TILE, facing: "left" });
        }
        return true;
      }
      draw() {}
    })();
    game.world.addChild(this.ticker, 0);

    this._onResize = () => applyCameraBounds(WORLD_WIDTH, WORLD_HEIGHT, this.player, 0.14);
    this._onResize();
    event.on(event.VIEWPORT_ONRESIZE, this._onResize);

    const el = document.getElementById("zone-hud-pill");
    if (el) {
      el.textContent = "🏘️ Desa Lembah · Kedai Bu Sari · Bengkel Bima · Bundle Desa (Barat: Kebun)";
      el.classList.remove("hidden");
    }
    showToast("🏘️ Selamat datang di Desa Lembah! Cek 🏛️ Bundle Desa di Patung atau temui Lani!");
  }

  addBuilding(rect, spriteKey, options = {}) {
    const x = rect.x1 * TILE;
    const y = rect.y1 * TILE;
    const w = (rect.x2 - rect.x1 + 1) * TILE;
    const h = (rect.y2 - rect.y1 + 1) * TILE;
    game.world.addChild(new WorldProp(x, y, w, h, spriteKey, options), 4);
  }

  handleInteract(tx, ty) {
    // Cek forage klik
    const vForage = store.state.forage?.village;
    if (Array.isArray(vForage)) {
      const idx = vForage.findIndex((f) => f.x === tx && f.y === ty);
      if (idx >= 0) {
        collectForageAt("village", idx);
        return;
      }
    }

    for (const n of this.npcs) {
      const ntx = Math.floor((n.x + 22) / TILE);
      const nty = Math.floor((n.y + 24) / TILE);
      if (Math.abs(tx - ntx) <= 1 && Math.abs(ty - nty) <= 1) {
        if (n.id === "sari") return this.openBakeryMenu();
        if (n.id === "bima") return this.openSmithyMenu();
        if (n.id === "lani") return this.openLaniMenu();
      }
    }

    if (inRect(tx, ty, V_BAKERY)) return this.openBakeryMenu();
    if (inRect(tx, ty, V_SMITHY)) return this.openSmithyMenu();
    if (inRect(tx, ty, V_FOUNTAIN)) return this.useFountain();
    if (tx === V_DONATION_STATUE.x && ty === V_DONATION_STATUE.y) return openBundlesModal();
    if (tx === V_NEWS_BOARD.x && ty === V_NEWS_BOARD.y) {
      openDialogue(
        "📋 Papan Berita Desa Lembah",
        `Bundle Desa: ${countCompletedBundles()}/${BUNDLE_DEFS.length} • Donasi Desa: ${store.state.villageDonation || 0}G • Lantai Gua Terdalam: Lt.${store.state.deepestFloor || 1} • Rekor Lomba: ${store.state.bestContestScore || 0} pts.`,
        [
          { label: "🏛️ Lihat Bundle Desa", cls: "green", onClick: () => openBundlesModal() },
          { label: "Tutup", onClick: closeDialogue },
        ]
      );
    }
  }

  openBakeryMenu() {
    const st = store.state;
    const menu = [
      { id: "omelette", price: 32 },
      { id: "herbal_tea", price: 42 },
      { id: "berry_pie", price: 65 },
      { id: "golden_stew", price: 110 },
    ];
    const choices = menu.map((m) => {
      const f = FOOD_DEFS[m.id];
      return {
        label: `${f.icon} ${f.name} (${m.price}G)`,
        cls: "green",
        disabled: st.gold < m.price,
        onClick: () => {
          if (st.gold < m.price) return;
          st.gold -= m.price;
          st.foods[m.id] = (st.foods[m.id] || 0) + 1;
          AudioFX.coin();
          store.save();
          store.notify();
          showToast(`🥐 Membeli ${f.name}! Masuk ke Inventory.`);
          this.openBakeryMenu();
        },
      };
    });
    choices.push({ label: "Tutup", onClick: closeDialogue });
    openDialogue(
      "👩‍🍳 Bu Sari — Kedai Roti Lembah",
      "Aroma roti hangat selalu siap menemani petanimu! Mau beli bekal untuk berkebun atau masuk Gua Tambang?",
      choices
    );
  }

  openSmithyMenu() {
    const st = store.state;
    const swordLv = st.upgrades.sword || 1;
    const choices = [];

    if (swordLv < 3) {
      const costG = swordLv === 1 ? 260 : 620;
      const needOre = swordLv === 1 ? "copper" : "gold_ore";
      const needQty = swordLv === 1 ? 4 : 4;
      const oreMeta = ORE_INFO[needOre];
      const canForge = st.gold >= costG && (st.ores[needOre] || 0) >= needQty;
      choices.push({
        label: `⚔️ Tempa Pedang Lv.${swordLv + 1} (${costG}G + ${needQty}${oreMeta.icon})`,
        cls: "green",
        disabled: !canForge,
        onClick: () => {
          if (!canForge) return;
          st.gold -= costG;
          st.ores[needOre] -= needQty;
          st.upgrades.sword = swordLv + 1;
          AudioFX.upgrade();
          store.save();
          store.notify();
          showToast(`⚔️ Pedang ditempa ke Lv.${swordLv + 1}! Damage meningkat drastis!`);
          this.openSmithyMenu();
        },
      });
    }

    for (const g of Object.values(GEAR_DEFS)) {
      const owned = !!st.gear?.[g.id];
      const reqStr = Object.entries(g.reqOres)
        .map(([k, q]) => `${q}${ORE_INFO[k].icon}`)
        .join("+");
      const hasOres = Object.entries(g.reqOres).every(([k, q]) => (st.ores[k] || 0) >= q);
      const canCraft = !owned && st.gold >= g.costGold && hasOres;
      choices.push({
        label: owned ? `✅ ${g.icon} ${g.name} (Aktif)` : `${g.icon} ${g.name} (${g.costGold}G + ${reqStr})`,
        cls: owned ? "secondary" : "green",
        disabled: owned || !canCraft,
        onClick: () => {
          if (!canCraft) return;
          st.gold -= g.costGold;
          for (const [k, q] of Object.entries(g.reqOres)) st.ores[k] -= q;
          st.gear[g.id] = true;
          if (g.id === "crit_amulet") st.hp = getMaxHp(st);
          AudioFX.upgrade();
          store.save();
          store.notify();
          showToast(`✨ ${g.name} berhasil ditempa! (${g.desc})`);
          this.openSmithyMenu();
        },
      });
    }

    choices.push({ label: "Tutup", onClick: closeDialogue });
    const o = st.ores || {};
    openDialogue(
      "⚒️ Pandai Besi Bima — Bengkel Desa",
      `Bawa bijih dari Gua Tambang ke sini! Stokmu: 🪨${o.copper || 0} Tembaga · ✨${o.gold_ore || 0} Emas · 💎${o.crystal || 0} Kristal.`,
      choices
    );
  }

  useFountain() {
    const st = store.state;
    if (st.fountainRestDay === st.day) {
      showToast("⛲ Kamu sudah beristirahat di Air Mancur hari ini. Kembali lagi besok!");
      return;
    }
    st.fountainRestDay = st.day;
    st.hp = getMaxHp(st);
    st.stamina = MAX_STAMINA;
    AudioFX.upgrade();
    store.save();
    store.notify();
    showToast("⛲ Segar sekali! HP & Stamina pulih penuh di Air Mancur Desa!");
  }

  openLaniMenu() {
    openDialogue(
      "🌸 Lani — Penjaga Alun-Alun",
      "Selesaikan Bundle Komunitas Desa di Patung untuk membuka bonus permanen & 🧭 Batu Teleport! Air Mancur juga bisa memulihkan tenaga 1× sehari.",
      [
        { label: `🏛️ Bundle Komunitas (${countCompletedBundles()}/${BUNDLE_DEFS.length})`, cls: "green", onClick: () => openBundlesModal() },
        { label: "⛲ Istirahat di Air Mancur", cls: "secondary", onClick: () => { closeDialogue(); this.useFountain(); } },
        { label: "🗿 Donasi Patung Desa", cls: "secondary", onClick: () => this.openDonationMenu() },
        { label: "Tutup", onClick: closeDialogue },
      ]
    );
  }

  openDonationMenu() {
    const st = store.state;
    openDialogue(
      "🗿 Patung Pembangunan Desa",
      `Total donasi desa saat ini: ${st.villageDonation || 0}G. Setiap donasi 50G meningkatkan semangat warga lembah!`,
      [
        {
          label: "💛 Donasi 50G",
          cls: "green",
          disabled: st.gold < 50,
          onClick: () => {
            if (st.gold < 50) return;
            st.gold -= 50;
            st.villageDonation = (st.villageDonation || 0) + 50;
            st.npc.points = Math.min(100, st.npc.points + 8);
            AudioFX.upgrade();
            store.save();
            store.notify();
            showToast(`💛 Terima kasih! Total donasi desa kini ${st.villageDonation}G (+8 ❤️ Pak Darma)!`);
            this.openDonationMenu();
          },
        },
        { label: "🏛️ Lihat Bundle Desa", cls: "secondary", onClick: () => openBundlesModal() },
        { label: "Tutup", onClick: closeDialogue },
      ]
    );
  }

  triggerPrimaryAction() {
    if (!this.player) return;
    const { tx, ty } = this.player.getTargetTile();
    this.player.triggerActionOn(tx, ty);
  }

  onDestroyEvent() {
    document.getElementById("zone-hud-pill")?.classList.add("hidden");
    if (this._onResize) {
      event.off(event.VIEWPORT_ONRESIZE, this._onResize);
      this._onResize = null;
    }
    this.terrain = null;
    this.npcLayer = null;
    this.remotes = null;
    this.player = null;
    this.atmosphere = null;
    this.ticker = null;
  }
}
