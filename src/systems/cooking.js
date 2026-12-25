import { FOOD_DEFS, MAX_HP, MAX_STAMINA } from "../config/world.js";
import { store } from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { showToast } from "../ui/hud.js";

/**
 * Sistem Dapur Masak & Konsumsi Makanan Berenergi/Buff.
 */
export const cookingJob = {
  active: false,
  foodId: null,
  total: 0,
  remaining: 0,
};

export function startCookingFood(foodId, onRenderCook = null) {
  const f = FOOD_DEFS[foodId];
  const st = store.state;
  if (!f) return;
  if (cookingJob.active) {
    AudioFX.error();
    showToast("Dapur sedang memasak! Tunggu sampai selesai dulu.");
    return;
  }
  if (!f.canCook(st)) {
    AudioFX.error();
    showToast("Bahan memasak belum cukup!");
    return;
  }
  f.consume(st);
  cookingJob.active = true;
  cookingJob.foodId = f.id;
  cookingJob.total = f.cookTime || 4;
  cookingJob.remaining = cookingJob.total;
  AudioFX.cookStart();
  store.save();
  store.notify();
  onRenderCook?.();
  showToast(`🔥 Mulai memasak ${f.icon} ${f.name} (${cookingJob.total} detik)...`);
}

export function tickCooking(dtSec, onDoneRefresh = null) {
  // Kurangi timer buff makanan
  if (store.speedBuffTimer > 0) {
    store.speedBuffTimer = Math.max(0, store.speedBuffTimer - dtSec);
  }
  if (store.powerBuffTimer > 0) {
    store.powerBuffTimer = Math.max(0, store.powerBuffTimer - dtSec);
  }

  const pill = document.getElementById("cook-hud-pill");
  const textEl = document.getElementById("cook-hud-text");
  const fillEl = document.getElementById("cook-hud-fill");

  if (!cookingJob.active) {
    pill?.classList.add("hidden");
    return;
  }

  cookingJob.remaining = Math.max(0, cookingJob.remaining - dtSec);
  const f = FOOD_DEFS[cookingJob.foodId];
  const pct = Math.min(
    100,
    Math.max(0, ((cookingJob.total - cookingJob.remaining) / cookingJob.total) * 100)
  );

  if (pill) pill.classList.remove("hidden");
  if (textEl) textEl.textContent = `🍳 ${f ? f.name : "Masak"} (${cookingJob.remaining.toFixed(1)}d)`;
  if (fillEl) fillEl.style.width = `${pct.toFixed(1)}%`;

  if (store.activeModal === "cook") {
    const mFill = document.getElementById("cook-modal-fill");
    const mTime = document.getElementById("cook-modal-time");
    if (mFill) mFill.style.width = `${pct.toFixed(1)}%`;
    if (mTime) mTime.textContent = `${cookingJob.remaining.toFixed(1)} detik tersisa`;
  }

  if (cookingJob.remaining <= 0) {
    const doneId = cookingJob.foodId;
    cookingJob.active = false;
    cookingJob.foodId = null;
    pill?.classList.add("hidden");
    if (doneId && FOOD_DEFS[doneId]) {
      store.state.foods[doneId] = (store.state.foods[doneId] || 0) + 1;
      AudioFX.cookDone();
      showToast(`✅ ${FOOD_DEFS[doneId].icon} ${FOOD_DEFS[doneId].name} matang! Masuk ke Inventory.`);
      store.save();
      store.notify();
      onDoneRefresh?.();
    }
  }
}

export function eatFood(foodId) {
  const def = FOOD_DEFS[foodId];
  const st = store.state;
  if (!def || (st.foods[foodId] || 0) <= 0) return false;

  const healHp = def.hp || 0;
  const healStam = def.stamina || 0;
  const needsHp = healHp > 0 && st.hp < MAX_HP;
  const needsStam = healStam > 0 && st.stamina < MAX_STAMINA;

  if (!needsHp && !needsStam && !def.buffSpeed && !def.buffPower) {
    showToast("HP & Stamina masih penuh!");
    return false;
  }

  st.foods[foodId] -= 1;
  if (healHp > 0) st.hp = Math.min(MAX_HP, st.hp + healHp);
  if (healStam > 0) st.stamina = Math.min(MAX_STAMINA, st.stamina + healStam);
  if (def.buffSpeed > 0) store.speedBuffTimer = Math.max(store.speedBuffTimer, def.buffSpeed);
  if (def.buffPower > 0) store.powerBuffTimer = Math.max(store.powerBuffTimer, def.buffPower);

  AudioFX.harvest();
  const parts = [];
  if (healHp > 0) parts.push(`+${healHp}❤️`);
  if (healStam > 0) parts.push(`+${healStam}⚡`);
  showToast(
    `🍽️ Makan ${def.name}! ${parts.join(" ")}${def.buffSpeed || def.buffPower ? " + Buff Aktif!" : ""}`
  );
  store.save();
  store.notify();
  return true;
}

export function quickEatFirstFood() {
  const st = store.state;
  const order = ["berry_pie", "grilled_fish", "veggie_soup", "omelette", "herbal_tea", "golden_stew"];
  for (const id of order) {
    if ((st.foods[id] || 0) > 0) {
      if (eatFood(id)) return true;
    }
  }
  AudioFX.error();
  showToast("Tidak ada makanan yang bisa dimakan (atau Stamina sudah penuh).");
  return false;
}
