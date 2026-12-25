import {
  BIN,
  CROPS,
  FARM_MAX,
  HOTBAR_ITEMS,
  HOUSE,
  ITEMS,
  MAX_HP,
  MAX_STAMINA,
  POND,
  inRect,
} from "../config/world.js";
import {
  store,
  getBasketMax,
  getBasketTotal,
  getItemSellPrice,
  getSeasonInfo,
  getWaterMax,
  isPlotUnlocked,
} from "../state/gameState.js";

function useStamina(cost, showToast) {
  const st = store.state;
  if (st.stamina < cost) {
    showToast("Stamina habis! Tidur di pintu rumah untuk pulih.");
    return false;
  }
  st.stamina -= cost;
  return true;
}

export function startSleep(reason, callbacks = {}) {
  if (store.isSleeping) return;
  store.isSleeping = true;

  const st = store.state;
  st.day += 1;
  st.minutes = 360; // 06:00
  st.hp = MAX_HP;
  st.stamina = MAX_STAMINA;

  const { season, dayInSeason, isFestival } = getSeasonInfo(st);
  st.weather = isFestival ? "sunny" : Math.random() < 0.26 ? "rain" : "sunny";

  // Pertumbuhan tanaman yang disiram kemarin
  for (const plot of Object.values(st.farm)) {
    if (plot.crop && plot.watered) {
      plot.growth += 1;
    }
    plot.watered = st.weather === "rain" && plot.tilled;
  }

  const title = `${season.icon} ${season.name} — Hari ${dayInSeason}/7`;
  let subtitle = `☀️ ${reason}`;
  if (isFestival) {
    subtitle = `🎉 Selamat ${season.festivalName}! Semua hasil panen dijual +50% hari ini.`;
  } else if (st.weather === "rain") {
    subtitle = "🌧️ Hari ini hujan! Semua lahan otomatis tersiram.";
  }

  store.save();
  store.notify();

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
  if (store.isSleeping) return;
  const showToast = callbacks.showToast || (() => {});
  const st = store.state;

  // 1. Pintu Rumah -> Tidur ke hari berikutnya
  if (tx === HOUSE.doorX && ty === HOUSE.doorY) {
    startSleep("Pagi yang cerah! Tenaga pulih penuh.", callbacks);
    return;
  }

  // 2. Shipping Bin -> Jual semua isi keranjang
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
      showToast("Keranjang panen masih kosong!");
    } else {
      st.gold += totalGold;
      const { isFestival } = getSeasonInfo(st);
      showToast(
        `Menjual ${totalQty} hasil panen seharga ${totalGold}G${isFestival ? " (Bonus Festival +50%!)" : ""}`
      );
      store.save();
      store.notify();
    }
    return;
  }

  // 3. Kolam -> Isi ulang air penyiram
  if (inRect(tx, ty, POND)) {
    st.water = getWaterMax(st);
    showToast("💧 Air penyiram sudah diisi penuh!");
    store.save();
    store.notify();
    return;
  }

  // 4. Lahan Kebun
  if (inRect(tx, ty, FARM_MAX) && !isPlotUnlocked(tx, ty, st)) {
    showToast("Lahan masih terkunci! Perluasan lahan menyusul di tahap Toko.");
    return;
  }
  if (!isPlotUnlocked(tx, ty, st)) return;

  const plot = st.farm[`${tx},${ty}`];
  if (!plot) return;

  // Auto-panen jika tanaman sudah matang
  if (plot.crop && plot.growth >= CROPS[plot.crop].days) {
    if (getBasketTotal(st) >= getBasketMax(st)) {
      showToast("Keranjang penuh! Jual dulu di Shipping Bin.");
      return;
    }
    const crop = CROPS[plot.crop];
    st.basket[crop.id] = (st.basket[crop.id] || 0) + 1;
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
    if (plot.tilled) return;
    if (!useStamina(4, showToast)) return;
    plot.tilled = true;
    if (st.weather === "rain") plot.watered = true;
    store.save();
    store.notify();
  } else if (tool.id === "water") {
    if (!plot.tilled) {
      showToast("Cangkul tanahnya dulu!");
      return;
    }
    if (plot.watered) return;
    if (st.water <= 0) {
      showToast("Air habis! Isi ulang di kolam kanan bawah.");
      return;
    }
    if (!useStamina(2, showToast)) return;
    plot.watered = true;
    st.water -= 1;
    store.save();
    store.notify();
  } else if (tool.seed) {
    const crop = CROPS[tool.seed];
    if (!crop) return;
    if (!plot.tilled) {
      showToast("Cangkul tanahnya dulu sebelum menanam!");
      return;
    }
    if (plot.crop) {
      showToast("Petak ini sudah ada tanamannya.");
      return;
    }
    if ((st.seeds[crop.id] || 0) <= 0) {
      showToast(`Bibit ${crop.name} habis!`);
      return;
    }
    st.seeds[crop.id] -= 1;
    plot.crop = crop.id;
    plot.growth = 0;
    showToast(`Menanam ${crop.icon} ${crop.name}! Jangan lupa disiram.`);
    store.save();
    store.notify();
  }
}

export function advanceClock(dtSec, callbacks = {}) {
  if (store.isSleeping) return;
  const st = store.state;
  const prevMinute = Math.floor(st.minutes);
  st.minutes += dtSec * 1.8; // ~1.8 menit game per detik nyata

  if (st.minutes >= 24 * 60) {
    startSleep("Ketiduran karena sudah tengah malam!", callbacks);
    return;
  }

  if (Math.floor(st.minutes) !== prevMinute) {
    store.notify();
  }
}
