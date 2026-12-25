import { FISH_POOL } from "../config/world.js";
import {
  store,
  gainSkillXp,
  getBasketMax,
  getBasketTotal,
  getSeasonInfo,
  updateQuests,
} from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { showToast } from "../ui/hud.js";

/**
 * Mini-game Memancing Kolam (waktu tunggu gigitan + timing bar).
 */
export const fishing = {
  active: false,
  phase: "idle", // "idle" | "waiting" | "reeling"
  waitTimer: 0,
  cursor: 0.5,
  dir: 1,
  fish: null,
  zoneStart: 0.35,
  zoneWidth: 0.25,
  startedAt: 0,
};

function pickFish() {
  const st = store.state;
  const { isFestival } = getSeasonInfo(st);
  const isNight = st.minutes >= 18 * 60;
  const isRain = st.weather === "rain";
  const r = Math.random();
  const koiChance = isNight || isFestival ? 0.16 : 0.07;
  const bassChance = 0.22;
  const catfishChance = isRain ? 0.38 : 0.27;
  if (r < koiChance) return FISH_POOL.koi;
  if (r < koiChance + bassChance) return FISH_POOL.bass;
  if (r < koiChance + bassChance + catfishChance) return FISH_POOL.catfish;
  return FISH_POOL.carp;
}

function getEls() {
  return {
    box: document.getElementById("fishing-box"),
    title: document.getElementById("fish-title"),
    zone: document.getElementById("fish-zone"),
    sweet: document.getElementById("fish-sweet"),
    cursor: document.getElementById("fish-cursor"),
    hint: document.getElementById("fish-hint"),
    btnPull: document.getElementById("btn-fish-pull"),
  };
}

export function stopFishing() {
  if (!fishing.active) return;
  fishing.active = false;
  fishing.phase = "idle";
  getEls().box?.classList.add("hidden");
  if (store.activeModal === "fishing") store.activeModal = null;
}

export function startFishing() {
  if (fishing.active || store.isSleeping || store.activeModal) return;
  const st = store.state;
  if (getBasketTotal(st) >= getBasketMax(st)) {
    AudioFX.error();
    showToast("Keranjang penuh! Jual dulu di Shipping Bin sebelum memancing.");
    return;
  }
  if (st.stamina < 6) {
    AudioFX.error();
    showToast("Stamina tidak cukup untuk memancing! (Butuh 6⚡)");
    return;
  }
  st.stamina -= 6;

  fishing.fish = pickFish();
  // Skill Fishing memperlebar zona tangkap sedikit
  const skillBonus = Math.min(0.1, ((st.skills?.fishing?.lv || 1) - 1) * 0.012);
  fishing.zoneWidth = Math.min(0.42, fishing.fish.zone + skillBonus);
  fishing.zoneStart = 0.14 + Math.random() * (0.72 - fishing.zoneWidth);
  fishing.cursor = 0.08;
  fishing.dir = 1;
  fishing.waitTimer = 0.8 + Math.random() * 1.3;
  fishing.phase = "waiting";
  fishing.active = true;
  fishing.startedAt = performance.now();
  store.activeModal = "fishing";

  const els = getEls();
  if (els.zone) {
    els.zone.style.left = `${fishing.zoneStart * 100}%`;
    els.zone.style.width = `${fishing.zoneWidth * 100}%`;
    els.zone.classList.add("hidden");
  }
  if (els.sweet) {
    const sweetW = fishing.zoneWidth * 0.28;
    const sweetLeft = fishing.zoneStart + (fishing.zoneWidth - sweetW) / 2;
    els.sweet.style.left = `${sweetLeft * 100}%`;
    els.sweet.style.width = `${sweetW * 100}%`;
    els.sweet.classList.add("hidden");
  }
  els.cursor?.classList.add("hidden");
  if (els.title) els.title.textContent = "🎣 Menunggu ikan menggigit...";
  if (els.hint) els.hint.textContent = "Jangan tarik dulu — tunggu tanda (!) muncul";
  if (els.btnPull) els.btnPull.textContent = "⏳ Tunggu...";
  els.box?.classList.remove("hidden");

  AudioFX.water();
  store.save();
  store.notify();
}

export function pullFishing() {
  if (!fishing.active) return;
  if (performance.now() - (fishing.startedAt || 0) < 180) return;

  if (fishing.phase === "waiting") {
    AudioFX.error();
    showToast("Terlalu cepat! Tunggu sampai ikan menggigit dulu.");
    stopFishing();
    return;
  }

  const st = store.state;
  const fish = fishing.fish;
  const inZone =
    fishing.cursor >= fishing.zoneStart &&
    fishing.cursor <= fishing.zoneStart + fishing.zoneWidth;

  if (inZone && fish) {
    const center = fishing.zoneStart + fishing.zoneWidth / 2;
    const isPerfect = Math.abs(fishing.cursor - center) <= fishing.zoneWidth * 0.16;
    st.basket[fish.id] = (st.basket[fish.id] || 0) + 1;
    updateQuests("catch_fish", 1);
    gainSkillXp("fishing", isPerfect ? 20 : 15, showToast, () => AudioFX.upgrade());
    if (isPerfect) st.gold += 6;
    AudioFX.harvest();
    showToast(
      `🎣 Dapat ${fish.icon} ${fish.name} (${fish.rarity})${isPerfect ? " — PERFECT! Bonus +6G!" : "!"}`
    );
    store.save();
    store.notify();
  } else {
    AudioFX.error();
    showToast("Ikan lolos! Coba tarik pas kursor masuk zona hijau.");
  }
  stopFishing();
}

export function tickFishing(dtSec) {
  if (!fishing.active) return;
  const els = getEls();

  if (fishing.phase === "waiting") {
    fishing.waitTimer -= dtSec;
    if (fishing.waitTimer <= 0) {
      fishing.phase = "reeling";
      AudioFX.coin();
      els.zone?.classList.remove("hidden");
      els.sweet?.classList.remove("hidden");
      els.cursor?.classList.remove("hidden");
      if (els.title) els.title.textContent = `❗ IKAN MENGGIGIT! (${fishing.fish?.rarity || "Ikan"})`;
      if (els.hint) els.hint.textContent = "Tekan Spasi atau klik TARIK saat kursor di zona hijau!";
      if (els.btnPull) els.btnPull.textContent = "🎣 TARIK!";
    }
    return;
  }

  if (fishing.phase === "reeling") {
    const speed = fishing.fish?.speed || 1.2;
    fishing.cursor += fishing.dir * speed * dtSec;
    if (fishing.cursor >= 0.96) {
      fishing.cursor = 0.96;
      fishing.dir = -1;
    } else if (fishing.cursor <= 0.04) {
      fishing.cursor = 0.04;
      fishing.dir = 1;
    }
    if (els.cursor) {
      els.cursor.style.left = `${fishing.cursor * 100}%`;
    }
  }
}

export function initFishingUI() {
  document.getElementById("btn-fish-pull")?.addEventListener("click", pullFishing);
  document.getElementById("btn-fish-cancel")?.addEventListener("click", stopFishing);
  window.addEventListener("keydown", (e) => {
    if (!fishing.active) return;
    if (e.code === "Space" || e.code === "KeyE" || e.code === "Enter") {
      e.preventDefault();
      pullFishing();
    } else if (e.key === "Escape") {
      stopFishing();
    }
  });
}
