import {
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
  MAX_HP,
  MAX_STAMINA,
  POND,
  QUEST_BOARD,
  SHOP,
  getToolArea,
  inRect,
} from "../config/world.js";
import {
  store,
  gainSkillXp,
  getBasketMax,
  getBasketTotal,
  getItemSellPrice,
  getNpcHearts,
  getSeasonInfo,
  getWaterMax,
  isPlotUnlocked,
  updateQuests,
} from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { startFishing } from "./fishing.js";
import { interactArtisan, interactCowPasture } from "./artisan.js";
import { addContestScore } from "./contest.js";
import {
  DARMA_POS,
  getRT,
  hasDarmaStory,
  interactDarma,
  interactRaka,
  merchant,
  setupMerchantForToday,
} from "./story.js";
import { MINE_GATE, TILE } from "../config/world.js";
import { switchScene } from "../config/scenes.js";

function useStamina(cost, showToast) {
  const st = store.state;
  if (st.stamina < cost) {
    AudioFX.error();
    showToast("Stamina habis! Tidur di pintu rumah atau makan makanan untuk pulih.");
    return false;
  }
  st.stamina -= cost;
  return true;
}

function interactCoop(callbacks) {
  const showToast = callbacks.showToast || (() => {});
  const openModal = callbacks.openModal || (() => {});
  const st = store.state;

  if ((st.coop.chickens || 0) <= 0) {
    showToast("Kandang kosong! Beli Ayam di Kios Pak Tani (tab Ternak).");
    openModal("shop", "coop");
    return;
  }

  // 1. Ambil telur jika tersedia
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
    showToast(`🥚 Mengambil ${take} Telur Segar!`);
    store.save();
    store.notify();
    return;
  }

  // 2. Beri makan ayam yang belum makan hari ini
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
  AudioFX.sleep();

  const st = store.state;
  st.day += 1;
  st.minutes = 360; // 06:00
  st.hp = MAX_HP;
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

  // Produksi telur ayam & susu sapi
  if (st.coop.fedCount > 0) {
    st.coop.eggs = Math.min(12, (st.coop.eggs || 0) + st.coop.fedCount);
    st.coop.fedCount = 0;
  }
  if (st.barn && st.barn.fedCount > 0) {
    st.barn.milk = Math.min(9, (st.barn.milk || 0) + st.barn.fedCount);
    st.barn.fedCount = 0;
  }

  // Hadiah Sahabat 5 Hati di Hari Festival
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

  if (callbacks.onResetPlayer) {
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

  // 0a. Interaksi langsung dengan Raka (saat parkir di jalur timur)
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

  // 1. Pintu Rumah -> Tidur ke hari berikutnya
  if (tx === HOUSE.doorX && ty === HOUSE.doorY) {
    startSleep("Pagi yang cerah! Tenaga pulih penuh.", callbacks);
    return;
  }

  // 2. Dapur Masak (samping rumah)
  if (tx === KITCHEN_SPOT.x && ty === KITCHEN_SPOT.y) {
    openModal("cook");
    return;
  }

  // 3. Shipping Bin -> Jual semua isi keranjang
  if (tx === BIN.x && ty === BIN.y) {
    let totalGold = 0;
    let totalQty = 0;
    for (const [id, qty] of Object.entries(st.basket)) {
      if (qty > 0 && ITEMS[id]) {
        totalGold += qty * getItemSellPrice(id, st);
        totalQty += qty;
        st.basket[id] = 0;
      }
    }
    if (totalQty === 0) {
      AudioFX.error();
      showToast("Keranjang panen masih kosong!");
    } else {
      st.gold += totalGold;
      getRT(st).earnedSeason = (getRT(st).earnedSeason || 0) + totalGold;
      updateQuests("sell_gold", totalGold);
      AudioFX.coin();
      const { isFestival } = getSeasonInfo(st);
      showToast(
        `💰 Menjual ${totalQty} hasil panen seharga ${totalGold}G${isFestival ? " (Bonus Festival +50%!)" : ""}`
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

  // 5. Kios Pak Tani (jika ada cerita baru Pak Darma, putar dialog dulu)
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
    interactCoop(callbacks);
    return;
  }

  // 7. Mesin Olahan (Pembuat Keju & Mesin Selai)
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

  // 9. Kolam -> Mancing (jika pakai Pancing slot 9) atau Isi Air
  if (inRect(tx, ty, POND)) {
    const tool = HOTBAR_ITEMS[store.activeToolIndex];
    if (tool && tool.id === "rod") {
      startFishing();
      return;
    }
    st.water = getWaterMax(st);
    AudioFX.water();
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

  // Auto-panen jika tanaman sudah matang
  if (plot.crop && plot.growth >= CROPS[plot.crop].days) {
    if (getBasketTotal(st) >= getBasketMax(st)) {
      AudioFX.error();
      showToast("Keranjang penuh! Jual dulu di Shipping Bin.");
      return;
    }
    const crop = CROPS[plot.crop];
    st.basket[crop.id] = (st.basket[crop.id] || 0) + 1;
    updateQuests("harvest_any", 1);
    updateQuests("harvest_crop", 1, crop.id);
    gainSkillXp("farming", 10, showToast, () => AudioFX.upgrade());
    AudioFX.harvest();

    if (crop.regrow) {
      plot.growth = Math.max(0, crop.days - 2);
      showToast(`Panen ${crop.icon} ${crop.name}! Akan berbuah lagi 2 hari lagi.`);
    } else {
      plot.crop = null;
      plot.growth = 0;
      showToast(`Panen ${crop.icon} ${crop.name}! (+1 ke keranjang)`);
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
      .map((p) => st.farm[`${p.x},${p.y}`])
      .filter((p) => p && !p.tilled);

    if (area.length === 0) return;
    const stamCost = st.upgrades.hoe === 1 ? 4 : st.upgrades.hoe === 2 ? 6 : 9;
    if (!useStamina(stamCost, showToast)) return;

    for (const targetPlot of area) {
      targetPlot.tilled = true;
      if (st.weather === "rain") targetPlot.watered = true;
    }
    AudioFX.hoe();
    store.save();
    store.notify();
  } else if (tool.id === "water") {
    const area = getToolArea(tx, ty, st.upgrades.water, facing)
      .filter((p) => isPlotUnlocked(p.x, p.y, st))
      .map((p) => st.farm[`${p.x},${p.y}`])
      .filter((p) => p && p.tilled && !p.watered);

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
      area[i].watered = true;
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
