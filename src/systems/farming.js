import {
  AUTO_CROP_STATION,
  BIN,
  CHEESE_STATION,
  COOP,
  COW_PASTURE,
  CROPS,
  FARM_MAX,
  HOTBAR_ITEMS,
  HOUSE,
  ITEMS,
  JAM_STATION,
  KITCHEN_SPOT,
  MAX_STAMINA,
  MINE_GATE,
  POND,
  QUEST_BOARD,
  SHOP,
  TILE,
  getToolArea,
  inRect,
} from "../config/world.js";
import { sceneContext, switchScene } from "../config/scenes.js";
import {
  store,
  gainSkillXp,
  getBasketMax,
  getBasketTotal,
  getItemSellPrice,
  getMaxHp,
  getNpcHearts,
  getSeasonInfo,
  getWaterMax,
  isPlotUnlocked,
  rollCropQuality,
  updateQuests,
} from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { startFishing } from "./fishing.js";
import { interactArtisan, interactCowPasture } from "./artisan.js";
import { addContestScore } from "./contest.js";
import { spawnParticles, spawnText } from "./effects.js";
import { collectForageAt, spawnDailyForage } from "./forage.js";
import { applyMorningSprinklers, handleBuildAt, openAutoCropperModal, setBuildMode } from "./structures.js";
import {
  DARMA_POS,
  getRT,
  hasDarmaStory,
  interactDarma,
  interactRaka,
  merchant,
  setupMerchantForToday,
} from "./story.js";

function useStamina(cost, showToast) {
  const st = store.state;
  if (st.stamina < cost) {
    AudioFX.error();
    showToast("Stamina habis! Masuk rumah tidur di 🛏️ Kasur atau makan makanan.");
    return false;
  }
  st.stamina -= cost;
  return true;
}

function interactCoop(wx, wy, callbacks) {
  const showToast = callbacks.showToast || (() => {});
  const openModal = callbacks.openModal || (() => {});
  const st = store.state;

  if ((st.coop.chickens || 0) <= 0) {
    showToast("Kandang kosong! Beli Ayam di Kios Pak Tani (tab Ternak).");
    openModal("shop", "coop");
    return;
  }

  if (st.coop.eggs > 0) {
    const space = getBasketMax(st) - getBasketTotal(st);
    if (space <= 0) {
      AudioFX.error();
      showToast("Keranjang penuh! Jual dulu di Shipping Bin.");
      return;
    }
    const take = Math.min(space, st.coop.eggs);
    st.coop.eggs -= take;
    st.basket.egg = (st.basket.egg || 0) + take;
    updateQuests("collect_egg", take);
    gainSkillXp("farming", 8 * take, showToast, () => AudioFX.upgrade());
    AudioFX.egg();
    spawnParticles(wx, wy, "#fef08a", 12);
    spawnText(wx, wy - 12, `+${take} 🥚 Telur`, "#fef08a");
    showToast(`🥚 Mengambil ${take} Telur Segar!`);
    store.save();
    store.notify();
    return;
  }

  const hungry = st.coop.chickens - st.coop.fedCount;
  if (hungry > 0) {
    if (st.coop.feed <= 0) {
      AudioFX.error();
      showToast("Pakan ayam habis! Beli di Kios Pak Tani (tab Ternak).");
      return;
    }
    const feedNow = Math.min(hungry, st.coop.feed);
    st.coop.feed -= feedNow;
    st.coop.fedCount += feedNow;
    AudioFX.cluck();
    spawnParticles(wx, wy, "#eab308", 10);
    spawnText(wx, wy - 12, `Pakan -${feedNow}`, "#fde047");
    showToast(`🌾 Memberi makan ${feedNow} ayam! Besok pagi mereka akan bertelur.`);
    store.save();
    store.notify();
    return;
  }

  AudioFX.cluck();
  showToast(`Semua ${st.coop.chickens} ayam sudah kenyang hari ini! (Sisa pakan: ${st.coop.feed})`);
}

export function startSleep(reason, callbacks = {}) {
  if (store.isSleeping) return;
  store.isSleeping = true;
  setBuildMode(null);
  AudioFX.sleep();

  const st = store.state;
  st.day += 1;
  st.minutes = 360; // 06:00
  st.hp = getMaxHp(st);
  st.stamina = MAX_STAMINA;
  st.npc.talkedToday = false;
  st.npc.giftedToday = false;

  const { season, dayInSeason, isFestival } = getSeasonInfo(st);
  st.weather = isFestival ? "sunny" : Math.random() < 0.26 ? "rain" : "sunny";

  // Pertumbuhan tanaman yang disiram kemarin
  for (const plot of Object.values(st.farm)) {
    if (plot.crop && plot.watered) {
      plot.growth += 1;
    }
    plot.watered = st.weather === "rain" && plot.tilled;
  }

  // Sprinkler 3x3 menyiram otomatis tiap pagi
  applyMorningSprinklers();

  // Foraging harian baru
  spawnDailyForage(true);

  // Produksi telur ayam & susu sapi
  if (st.coop.fedCount > 0) {
    st.coop.eggs = Math.min(12, (st.coop.eggs || 0) + st.coop.fedCount);
    st.coop.fedCount = 0;
  }
  if (st.barn && st.barn.fedCount > 0) {
    st.barn.milk = Math.min(9, (st.barn.milk || 0) + st.barn.fedCount);
    st.barn.fedCount = 0;
  }

  let festivalGiftMsg = "";
  if (isFestival && getNpcHearts(st) >= 5) {
    const seasonCrop = Object.values(CROPS).find((c) => c.season === season.id);
    if (seasonCrop) {
      st.seeds[seasonCrop.id] = (st.seeds[seasonCrop.id] || 0) + 2;
      festivalGiftMsg = ` Pak Tani mengirim hadiah +2 Bibit ${seasonCrop.name}!`;
    }
  }

  const title = `${season.icon} ${season.name} — Hari ${dayInSeason}/7`;
  let subtitle = `☀️ ${reason}`;
  if (isFestival) {
    subtitle = `🎉 Selamat ${season.festivalName}! Semua hasil panen dijual +50% hari ini.${festivalGiftMsg}`;
  } else if (st.weather === "rain") {
    subtitle = "🌧️ Hari ini hujan! Semua lahan otomatis tersiram.";
  }

  store.save();
  store.notify();
  setupMerchantForToday();

  // Bangun pagi di samping kasur di dalam rumah (sama seperti PATCH V16)
  if (sceneContext.current !== "home") {
    switchScene("home", { x: 3.5 * TILE, y: 3.5 * TILE, facing: "right" });
  } else if (callbacks.onResetPlayer) {
    callbacks.onResetPlayer();
  }

  if (callbacks.onSleepOverlay) {
    callbacks.onSleepOverlay(title, subtitle, () => {
      store.isSleeping = false;
    });
  } else {
    store.isSleeping = false;
  }
}

export function interactTile(tx, ty, callbacks = {}) {
  if (store.isSleeping || store.activeModal) return;
  const showToast = callbacks.showToast || (() => {});
  const openModal = callbacks.openModal || (() => {});
  const facing = callbacks.facing || "down";
  const st = store.state;
  const wx = (tx + 0.5) * TILE;
  const wy = (ty + 0.5) * TILE;

  // Mode Bangun Struktur Kebun (Sprinkler / Lampu / Menara / Bongkar)
  if (store.buildMode && handleBuildAt(tx, ty)) {
    return;
  }

  // Pungut item Forage jika diklik/ditekan Space
  const farmForage = st.forage?.farm;
  if (Array.isArray(farmForage)) {
    const fIdx = farmForage.findIndex((f) => f.x === tx && f.y === ty);
    if (fIdx >= 0) {
      collectForageAt("farm", fIdx);
      return;
    }
  }

  // 0a. Interaksi langsung dengan Raka
  if (merchant.state === "parked") {
    const rtx = Math.floor((merchant.x + 22) / TILE);
    const rty = Math.floor((merchant.y + 24) / TILE);
    if (Math.abs(tx - rtx) <= 1 && Math.abs(ty - rty) <= 1) {
      interactRaka();
      return;
    }
  }

  // 0b. Interaksi langsung dengan Pak Darma di depan Kios
  if (tx === DARMA_POS.tx && ty === DARMA_POS.ty) {
    interactDarma(openModal);
    return;
  }

  // 1. Pintu Rumah -> Masuk ke Interior Rumah (HomeStage!)
  if (tx === HOUSE.doorX && ty === HOUSE.doorY) {
    AudioFX.plant();
    switchScene("home", { x: 5.5 * TILE, y: 7.6 * TILE, facing: "up" });
    return;
  }

  // 2. Dapur Masak luar (samping rumah)
  if (tx === KITCHEN_SPOT.x && ty === KITCHEN_SPOT.y) {
    openModal("cook");
    return;
  }

  // 3. Shipping Bin -> Jual semua isi keranjang (+ bonus kualitas Perak/Emas!)
  if (tx === BIN.x && ty === BIN.y) {
    let totalGold = 0;
    let totalQty = 0;
    let qualityBonusGold = 0;
    let starCount = 0;

    for (const [id, qty] of Object.entries(st.basket)) {
      if (qty > 0 && ITEMS[id]) {
        const basePrice = getItemSellPrice(id, st);
        totalGold += qty * basePrice;
        totalQty += qty;

        const qObj = st.cropQuality?.[id];
        if (qObj) {
          const gCnt = Math.min(qty, qObj.gold || 0);
          const sCnt = Math.min(Math.max(0, qty - gCnt), qObj.silver || 0);
          qualityBonusGold +=
            Math.round(gCnt * basePrice * 0.5) + Math.round(sCnt * basePrice * 0.25);
          starCount += gCnt + sCnt;
          qObj.gold = 0;
          qObj.silver = 0;
        }
        st.basket[id] = 0;
      }
    }
    totalGold += qualityBonusGold;

    if (totalQty === 0) {
      AudioFX.error();
      showToast("Keranjang panen masih kosong!");
    } else {
      st.gold += totalGold;
      getRT(st).earnedSeason = (getRT(st).earnedSeason || 0) + totalGold;
      updateQuests("sell_gold", totalGold);
      addContestScore(Math.round(totalGold * 0.5), "Jual Panen");
      AudioFX.coin();
      spawnParticles(wx, wy, "#ffd866", 16);
      spawnText(wx, wy - 10, `+${totalGold}G`, "#ffd866");
      const { isFestival } = getSeasonInfo(st);
      showToast(
        `💰 Menjual ${totalQty} item seharga ${totalGold}G${starCount > 0 ? ` (⭐ ${starCount} bonus +${qualityBonusGold}G!)` : ""}${isFestival ? " (Bonus Festival +50%!)" : ""}`
      );
      store.save();
      store.notify();
    }
    return;
  }

  // 4. Papan Misi
  if (tx === QUEST_BOARD.x && ty === QUEST_BOARD.y) {
    openModal("quest");
    return;
  }

  // 5. Kios Pak Tani
  if (inRect(tx, ty, SHOP)) {
    if (hasDarmaStory()) {
      interactDarma(openModal);
    } else {
      openModal("shop");
    }
    return;
  }

  // 5b. Gerbang Gua Tambang -> masuk ke MineStage
  if (inRect(tx, ty, MINE_GATE)) {
    AudioFX.footstep();
    switchScene("mine", { mineFloor: 1 });
    return;
  }

  // 6. Kandang Ayam
  if (inRect(tx, ty, COOP)) {
    interactCoop(wx, wy, callbacks);
    return;
  }

  // 7. Auto-Cropper & Mesin Olahan (Keju / Selai)
  if (st.autoCropper?.owned && tx === AUTO_CROP_STATION.x && ty === AUTO_CROP_STATION.y) {
    openAutoCropperModal();
    return;
  }
  if (tx === CHEESE_STATION.x && ty === CHEESE_STATION.y) {
    interactArtisan("cheese");
    return;
  }
  if (tx === JAM_STATION.x && ty === JAM_STATION.y) {
    interactArtisan("jam");
    return;
  }

  // 8. Padang Sapi (selatan)
  if (inRect(tx, ty, COW_PASTURE)) {
    interactCowPasture(openModal);
    return;
  }

  // 9. Kolam -> Mancing (slot 9) atau Isi Air
  if (inRect(tx, ty, POND)) {
    const tool = HOTBAR_ITEMS[store.activeToolIndex];
    if (tool && tool.id === "rod") {
      startFishing();
      return;
    }
    st.water = getWaterMax(st);
    AudioFX.water();
    spawnParticles(wx, wy, "#60d5fa", 12);
    spawnText(wx, wy - 10, "💧 Air Penuh!", "#60d5fa");
    showToast("💧 Air penyiram penuh! Pilih 🎣 Pancing (tombol 9) untuk memancing.");
    store.save();
    store.notify();
    return;
  }

  // 10. Lahan Kebun
  if (inRect(tx, ty, FARM_MAX) && !isPlotUnlocked(tx, ty, st)) {
    AudioFX.error();
    showToast("Lahan masih terkunci! Beli Perluasan Lahan di Kios Pak Tani.");
    return;
  }
  if (!isPlotUnlocked(tx, ty, st)) return;

  const plot = st.farm[`${tx},${ty}`];
  if (!plot) return;

  // Auto-panen jika tanaman sudah matang (+ kualitas Perak/Emas + bonus Rumah Kaca!)
  if (plot.crop && plot.growth >= CROPS[plot.crop].days) {
    if (getBasketTotal(st) >= getBasketMax(st)) {
      AudioFX.error();
      showToast("Keranjang penuh! Jual dulu di Shipping Bin.");
      return;
    }
    const crop = CROPS[plot.crop];
    const doubleHarvest = st.bundlePerks?.greenhouse && Math.random() < 0.2 ? 2 : 1;
    const addQty = Math.min(doubleHarvest, getBasketMax(st) - getBasketTotal(st));
    st.basket[crop.id] = (st.basket[crop.id] || 0) + addQty;

    const qTier = rollCropQuality(st);
    if (qTier !== "normal") {
      if (!st.cropQuality) st.cropQuality = {};
      if (!st.cropQuality[crop.id]) st.cropQuality[crop.id] = { silver: 0, gold: 0 };
      st.cropQuality[crop.id][qTier] = (st.cropQuality[crop.id][qTier] || 0) + addQty;
    }

    updateQuests("harvest_any", addQty);
    updateQuests("harvest_crop", addQty, crop.id);
    gainSkillXp("farming", 10 * addQty, showToast, () => AudioFX.upgrade());
    addContestScore(15 * addQty, `Panen ${crop.name}`);
    AudioFX.harvest();

    const qBadge = qTier === "gold" ? " 🌟EMAS" : qTier === "silver" ? " ⭐PERAK" : "";
    spawnParticles(wx, wy, qTier === "gold" ? "#facc15" : qTier === "silver" ? "#e2e8f0" : crop.color, 14);
    spawnText(
      wx,
      wy - 8,
      `+${addQty} ${crop.name}${qBadge}`,
      qTier === "gold" ? "#fde047" : qTier === "silver" ? "#e2e8f0" : "#a7f3d0"
    );

    if (crop.regrow) {
      plot.growth = Math.max(0, crop.days - 2);
      showToast(`Panen ${crop.icon} ${crop.name}${qBadge}! Akan berbuah lagi 2 hari lagi.`);
    } else {
      plot.crop = null;
      plot.growth = 0;
      showToast(`Panen +${addQty} ${crop.icon} ${crop.name}${qBadge}!`);
    }
    store.save();
    store.notify();
    return;
  }

  const tool = HOTBAR_ITEMS[store.activeToolIndex];
  if (!tool) return;

  if (tool.id === "hoe") {
    const area = getToolArea(tx, ty, st.upgrades.hoe, facing)
      .filter((p) => isPlotUnlocked(p.x, p.y, st))
      .map((p) => ({ ...p, plot: st.farm[`${p.x},${p.y}`] }))
      .filter((p) => p.plot && !p.plot.tilled);

    if (area.length === 0) return;
    const stamCost = st.upgrades.hoe === 1 ? 4 : st.upgrades.hoe === 2 ? 6 : 9;
    if (!useStamina(stamCost, showToast)) return;

    for (const item of area) {
      item.plot.tilled = true;
      if (st.weather === "rain") item.plot.watered = true;
      spawnParticles((item.x + 0.5) * TILE, (item.y + 0.5) * TILE, "#8b5a2b", 6);
    }
    AudioFX.hoe();
    spawnText(wx, wy - 8, `-${stamCost}⚡`, "#fca5a5");
    store.save();
    store.notify();
  } else if (tool.id === "water") {
    const area = getToolArea(tx, ty, st.upgrades.water, facing)
      .filter((p) => isPlotUnlocked(p.x, p.y, st))
      .map((p) => ({ ...p, plot: st.farm[`${p.x},${p.y}`] }))
      .filter((p) => p.plot && p.plot.tilled && !p.plot.watered);

    if (area.length === 0) {
      if (!plot.tilled) {
        AudioFX.error();
        showToast("Cangkul tanahnya dulu!");
      }
      return;
    }
    if (st.water <= 0) {
      AudioFX.error();
      showToast("Air habis! Isi ulang di kolam kanan bawah.");
      return;
    }
    const waterUse = Math.min(st.water, area.length);
    const stamCost = st.upgrades.water === 1 ? 2 : st.upgrades.water === 2 ? 4 : 6;
    if (!useStamina(stamCost, showToast)) return;

    for (let i = 0; i < waterUse; i++) {
      area[i].plot.watered = true;
      spawnParticles((area[i].x + 0.5) * TILE, (area[i].y + 0.5) * TILE, "#38bdf8", 7);
    }
    st.water -= waterUse;
    AudioFX.water();
    store.save();
    store.notify();
  } else if (tool.seed) {
    const crop = CROPS[tool.seed];
    if (!crop) return;
    if (!plot.tilled) {
      AudioFX.error();
      showToast("Cangkul tanahnya dulu sebelum menanam!");
      return;
    }
    if (plot.crop) {
      showToast("Petak ini sudah ada tanamannya.");
      return;
    }
    if ((st.seeds[crop.id] || 0) <= 0) {
      AudioFX.error();
      showToast(`Bibit ${crop.name} habis! Beli di Kios Pak Tani.`);
      return;
    }
    st.seeds[crop.id] -= 1;
    plot.crop = crop.id;
    plot.growth = 0;
    AudioFX.plant();
    spawnParticles(wx, wy, "#86efac", 8);
    showToast(`Menanam ${crop.icon} ${crop.name}! Jangan lupa disiram.`);
    store.save();
    store.notify();
  }
}

export function advanceClock(dtSec, callbacks = {}) {
  if (store.isSleeping || store.activeModal) return;
  const st = store.state;
  const prevMinute = Math.floor(st.minutes);
  st.minutes += dtSec * 1.8;

  if (st.minutes >= 24 * 60) {
    startSleep("Ketiduran karena sudah tengah malam!", callbacks);
    return;
  }

  if (Math.floor(st.minutes) !== prevMinute) {
    store.notify();
  }
}
