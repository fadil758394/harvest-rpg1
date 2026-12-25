import { CROPS } from "../config/world.js";
import {
  store,
  gainSkillXp,
  getBasketMax,
  getBasketTotal,
} from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { showToast } from "../ui/hud.js";

/**
 * Mesin Olahan Artisan (Pembuat Keju & Mesin Selai) + Padang Sapi.
 */
export const artisanJobs = {
  cheese: { active: false, total: 6, remaining: 0, ready: false },
  jam: { active: false, total: 6, remaining: 0, ready: false },
};

export function tickArtisan(dtSec) {
  for (const [kind, job] of Object.entries(artisanJobs)) {
    if (!job.active) continue;
    job.remaining = Math.max(0, job.remaining - dtSec);
    if (job.remaining <= 0) {
      job.active = false;
      job.ready = true;
      AudioFX.cookDone();
      showToast(
        kind === "cheese"
          ? "🧀 Keju Artisan selesai diproses! Ambil di Mesin Keju."
          : "🫙 Selai Buah Premium selesai diproses! Ambil di Mesin Selai."
      );
    }
  }
}

export function interactArtisan(kind) {
  const job = artisanJobs[kind];
  const st = store.state;
  if (!job) return;

  if (job.ready) {
    const itemId = kind === "cheese" ? "cheese" : "jam";
    if (getBasketTotal(st) >= getBasketMax(st)) {
      AudioFX.error();
      showToast("Keranjang penuh! Jual dulu di Shipping Bin.");
      return;
    }
    st.basket[itemId] = (st.basket[itemId] || 0) + 1;
    job.ready = false;
    AudioFX.harvest();
    gainSkillXp("farming", 14, showToast, () => AudioFX.upgrade());
    store.save();
    store.notify();
    showToast(
      kind === "cheese"
        ? "🧀 Mengambil Keju Artisan (+1)!"
        : "🫙 Mengambil Selai Buah Premium (+1)!"
    );
    return;
  }

  if (job.active) {
    showToast(`⏱️ Masih memproses... (${job.remaining.toFixed(1)} detik lagi)`);
    return;
  }

  if (kind === "cheese") {
    if ((st.basket.milk || 0) < 1) {
      AudioFX.error();
      showToast("Butuh 1× 🥛 Susu Segar (dari Padang Sapi) untuk membuat Keju!");
      return;
    }
    st.basket.milk -= 1;
    job.active = true;
    job.remaining = job.total;
    AudioFX.cookStart();
    store.save();
    store.notify();
    showToast("🧀 Memproses Susu menjadi Keju Artisan (6 detik)...");
  } else {
    const fruitKey = ["pumpkin", "melon", "strawberry"].find((k) => (st.basket[k] || 0) >= 1);
    if (!fruitKey) {
      AudioFX.error();
      showToast("Butuh 1× 🍓 Stroberi / 🍈 Melon / 🎃 Labu untuk membuat Selai!");
      return;
    }
    st.basket[fruitKey] -= 1;
    job.active = true;
    job.remaining = job.total;
    AudioFX.cookStart();
    store.save();
    store.notify();
    showToast(`🫙 Mengolah ${CROPS[fruitKey].name} menjadi Selai Buah Premium (6 detik)...`);
  }
}

export function interactCowPasture(openModal = null) {
  const st = store.state;
  if ((st.barn.cows || 0) <= 0) {
    showToast("🐄 Padang Sapi masih kosong! Beli Sapi Perah di Kios Pak Tani (tab Ternak).");
    openModal?.("shop", "coop");
    return;
  }

  if ((st.barn.milk || 0) > 0) {
    const space = getBasketMax(st) - getBasketTotal(st);
    if (space <= 0) {
      AudioFX.error();
      showToast("Keranjang penuh! Jual hasil panen dulu.");
      return;
    }
    const take = Math.min(space, st.barn.milk);
    st.barn.milk -= take;
    st.basket.milk = (st.basket.milk || 0) + take;
    AudioFX.harvest();
    gainSkillXp("farming", 10 * take, showToast, () => AudioFX.upgrade());
    store.save();
    store.notify();
    showToast(`🥛 Mengambil ${take} Susu Segar! Bisa dijual atau diolah di Mesin Keju.`);
    return;
  }

  const hungry = st.barn.cows - (st.barn.fedCount || 0);
  if (hungry > 0) {
    if ((st.coop.feed || 0) <= 0) {
      AudioFX.error();
      showToast("Pakan habis! Beli Pakan di Kios Pak Tani.");
      return;
    }
    const feedNow = Math.min(hungry, st.coop.feed);
    st.coop.feed -= feedNow;
    st.barn.fedCount = (st.barn.fedCount || 0) + feedNow;
    AudioFX.plant();
    store.save();
    store.notify();
    showToast(`🐄 Memberi makan ${feedNow} sapi! Besok pagi mereka menghasilkan Susu Segar.`);
    return;
  }

  showToast(`Semua ${st.barn.cows} sapi sudah kenyang hari ini! (Sisa pakan: ${st.coop.feed})`);
}
