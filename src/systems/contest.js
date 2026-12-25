import { ITEMS } from "../config/world.js";
import { store } from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { showToast } from "../ui/hud.js";

/**
 * Sistem Lomba 90 Detik + Pesanan Kilat (Rush Order + Combo Streak).
 */
export const contest = {
  active: false,
  remaining: 0,
  score: 0,
};

export const rushOrder = {
  itemId: "turnip",
  qty: 2,
  rewardGold: 26,
  remaining: 90,
  combo: 0,
};

const RUSH_CANDIDATES = ["turnip", "strawberry", "corn", "egg", "carp", "catfish", "milk"];

export function generateRushOrder() {
  const id = RUSH_CANDIDATES[Math.floor(Math.random() * RUSH_CANDIDATES.length)];
  const item = ITEMS[id] || ITEMS.turnip;
  const qty = item.sell >= 20 ? 1 : 2;
  const comboBonus = 1 + Math.min(0.6, rushOrder.combo * 0.15);
  rushOrder.itemId = id;
  rushOrder.qty = qty;
  rushOrder.rewardGold = Math.round(item.sell * qty * 1.65 * comboBonus);
  rushOrder.remaining = 95;
  renderRushCard();
}

export function renderRushCard() {
  const card = document.getElementById("rush-card");
  const titleEl = document.getElementById("rush-title");
  const subEl = document.getElementById("rush-sub");
  const btn = document.getElementById("btn-rush-deliver");
  if (!card || !titleEl || !subEl || !btn) return;

  const item = ITEMS[rushOrder.itemId] || ITEMS.turnip;
  const have = store.state.basket?.[rushOrder.itemId] || 0;
  titleEl.textContent = `⚡ Pesanan Kilat${rushOrder.combo > 0 ? ` 🔥×${rushOrder.combo}` : ""}`;
  subEl.textContent = `${item.icon} ${item.name} (${have}/${rushOrder.qty}) → 💰${rushOrder.rewardGold}G · ${Math.ceil(rushOrder.remaining)}d`;
  btn.disabled = have < rushOrder.qty;
}

export function fulfillRushOrder() {
  const st = store.state;
  const have = st.basket?.[rushOrder.itemId] || 0;
  if (have < rushOrder.qty) {
    AudioFX.error();
    showToast("Stok keranjang belum cukup untuk Pesanan Kilat ini!");
    return;
  }
  st.basket[rushOrder.itemId] -= rushOrder.qty;
  st.gold += rushOrder.rewardGold;
  rushOrder.combo += 1;
  AudioFX.coin();
  addContestScore(30 + rushOrder.combo * 5, "Pesanan Kilat");
  showToast(`⚡ Pesanan Kilat terkirim! +${rushOrder.rewardGold}G (Combo ×${rushOrder.combo})!`);
  store.save();
  store.notify();
  generateRushOrder();
}

export function startContest() {
  if (contest.active) {
    showToast(`🏆 Lomba sedang berjalan! Skor: ${contest.score} (${Math.ceil(contest.remaining)}d lagi)`);
    return;
  }
  contest.active = true;
  contest.remaining = 90;
  contest.score = 0;
  AudioFX.upgrade();
  renderContestBanner();
  showToast("🏆 Lomba 90 Detik dimulai! Panen, kirim Pesanan Kilat, atau kalahkan monster untuk skor!");
}

export function addContestScore(pts, reason = "") {
  if (!contest.active || pts <= 0) return;
  contest.score += pts;
  renderContestBanner();
  if (reason) {
    showToast(`🏆 +${pts} pts (${reason})! Total: ${contest.score}`);
  }
}

export function renderContestBanner() {
  const el = document.getElementById("contest-banner");
  if (!el) return;
  if (!contest.active) {
    el.classList.add("hidden");
    return;
  }
  el.textContent = `🏆 Lomba 90d: ${contest.score} pts · ⏱️ ${Math.ceil(contest.remaining)}d (Rekor: ${store.state.bestContestScore || 0})`;
  el.classList.remove("hidden");
}

export function tickContestAndRush(dtSec) {
  if (store.isSleeping || store.activeModal) return;

  // Tick Rush Order
  rushOrder.remaining -= dtSec;
  if (rushOrder.remaining <= 0) {
    rushOrder.combo = 0;
    generateRushOrder();
  } else {
    renderRushCard();
  }

  // Tick Contest 90s
  if (contest.active) {
    contest.remaining -= dtSec;
    if (contest.remaining <= 0) {
      contest.active = false;
      const reward = Math.max(15, Math.round(contest.score * 0.45));
      store.state.gold += reward;
      if (contest.score > (store.state.bestContestScore || 0)) {
        store.state.bestContestScore = contest.score;
      }
      AudioFX.upgrade();
      store.save();
      store.notify();
      renderContestBanner();
      showToast(`🏆 Lomba 90 Detik selesai! Skor: ${contest.score} pts → Hadiah +${reward}G!`);
    } else {
      renderContestBanner();
    }
  }
}

export function initContestUI() {
  generateRushOrder();
  document.getElementById("btn-rush-deliver")?.addEventListener("click", fulfillRushOrder);
  document.getElementById("btn-contest")?.addEventListener("click", startContest);
  store.subscribe(() => renderRushCard());
}
