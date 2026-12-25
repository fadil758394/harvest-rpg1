import { HOTBAR_ITEMS, MAX_STAMINA } from "../config/world.js";
import { sceneContext } from "../config/scenes.js";
import {
  store,
  formatTime,
  getBasketMax,
  getBasketTotal,
  getMaxHp,
  getSeasonInfo,
  getWaterMax,
  hasClaimableQuest,
} from "../state/gameState.js";
import { AudioFX } from "../systems/audio.js";

const TOOL_SPRITE_PATHS = {
  hoe: "assets/items/hoe.png",
  water: "assets/items/water.png",
  rod: "assets/items/rod.png",
  sword: "assets/items/sword.png",
  "seed-turnip": "assets/items/turnip.png",
  "seed-strawberry": "assets/items/strawberry.png",
  "seed-corn": "assets/items/corn.png",
  "seed-melon": "assets/items/melon.png",
  "seed-yam": "assets/items/yam.png",
  "seed-pumpkin": "assets/items/pumpkin.png",
};

let toastTimer = null;

export function showToast(msg, durationMs = 2600) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, durationMs);
}

export function showSleepOverlay(title, subtitle, onDone) {
  const overlay = document.getElementById("fade-overlay");
  const titleEl = document.getElementById("fade-title");
  const subEl = document.getElementById("fade-sub");
  if (!overlay || !titleEl || !subEl) {
    if (onDone) onDone();
    return;
  }

  titleEl.textContent = title;
  subEl.textContent = subtitle;
  overlay.classList.remove("hidden");

  setTimeout(() => {
    overlay.classList.add("hidden");
    if (onDone) onDone();
  }, 1500);
}

export function renderHUD() {
  const st = store.state;
  const { season, dayInSeason } = getSeasonInfo(st);

  const elSeason = document.getElementById("ui-season");
  const elDay = document.getElementById("ui-day");
  const elTime = document.getElementById("ui-time");
  const elWeather = document.getElementById("ui-weather");
  const elHpBar = document.getElementById("ui-hp-bar");
  const elHpText = document.getElementById("ui-hp-text");
  const elStamBar = document.getElementById("ui-stamina-bar");
  const elStamText = document.getElementById("ui-stamina-text");
  const elWaterBar = document.getElementById("ui-water-bar");
  const elWaterText = document.getElementById("ui-water-text");
  const elGold = document.getElementById("ui-gold");
  const elBasket = document.getElementById("ui-basket");
  const questDot = document.getElementById("quest-dot");

  if (elSeason) elSeason.textContent = `${season.icon} ${season.name}`;
  if (elDay) elDay.textContent = String(dayInSeason);
  if (elTime) elTime.textContent = formatTime(st.minutes);
  if (elWeather) elWeather.textContent = st.weather === "rain" ? "🌧️ Hujan" : "☀️ Cerah";

  const maxHp = getMaxHp(st);
  const hpPct = Math.max(0, Math.min(100, (st.hp / maxHp) * 100));
  if (elHpBar) elHpBar.style.width = `${hpPct}%`;
  if (elHpText) elHpText.textContent = String(Math.floor(st.hp));

  const stamPct = Math.max(0, Math.min(100, (st.stamina / MAX_STAMINA) * 100));
  if (elStamBar) elStamBar.style.width = `${stamPct}%`;
  if (elStamText) elStamText.textContent = String(Math.floor(st.stamina));

  const wMax = getWaterMax(st);
  const waterPct = Math.max(0, Math.min(100, (st.water / wMax) * 100));
  if (elWaterBar) elWaterBar.style.width = `${waterPct}%`;
  if (elWaterText) elWaterText.textContent = `${st.water}/${wMax}`;

  if (elGold) elGold.textContent = String(st.gold);
  if (elBasket) elBasket.textContent = `${getBasketTotal(st)}/${getBasketMax(st)}`;
  if (questDot) questDot.classList.toggle("hidden", !hasClaimableQuest(st));

  const warpBtn = document.getElementById("btn-warp");
  if (warpBtn) warpBtn.classList.toggle("hidden", !st.bundlePerks?.fastTravel);
}

export function renderHotbar() {
  const container = document.getElementById("hotbar");
  if (!container) return;

  const st = store.state;
  container.innerHTML = "";

  HOTBAR_ITEMS.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `slot${idx === store.activeToolIndex ? " active" : ""}`;
    btn.dataset.toolId = item.id;
    btn.title = `${item.label} (Tombol ${idx === 9 ? 0 : idx + 1})`;

    const keyNum = idx === 9 ? "0" : String(idx + 1);
    const spriteSrc = TOOL_SPRITE_PATHS[item.id];
    const iconHtml = spriteSrc
      ? `<img src="${spriteSrc}" alt="${item.label}" class="px-icon px-icon-md" />`
      : `<span>${item.icon}</span>`;

    const qtyBadge = item.seed
      ? `<span class="qty">${st.seeds[item.seed] || 0}</span>`
      : "";

    btn.innerHTML = `
      <span class="key">${keyNum}</span>
      <span class="icon">${iconHtml}</span>
      <span class="label">${item.label}</span>
      ${qtyBadge}
    `;

    btn.addEventListener("click", () => {
      store.setActiveTool(idx);
    });

    container.appendChild(btn);
  });
}

export function initHUD({ onSleepClick, onOpenModal, onBuildClick, onWarpClick, onCancelBuild } = {}) {
  const sync = () => {
    renderHUD();
    renderHotbar();
  };

  store.subscribe(sync);
  sync();

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      return;
    }
    if (e.key === "Escape" && store.buildMode) {
      onCancelBuild?.();
      return;
    }
    if (store.activeModal) return;
    if (e.key >= "1" && e.key <= "9") {
      const idx = Number(e.key) - 1;
      if (idx < HOTBAR_ITEMS.length) store.setActiveTool(idx);
    } else if (e.key === "0" && HOTBAR_ITEMS.length >= 10) {
      store.setActiveTool(9);
    } else if (e.key === "i" || e.key === "I") {
      onOpenModal?.("inventory");
    } else if (e.key === "b" || e.key === "B") {
      onBuildClick?.();
    }
  });

  document.getElementById("btn-inventory")?.addEventListener("click", () => {
    onOpenModal?.("inventory");
  });

  document.getElementById("btn-cook")?.addEventListener("click", () => {
    onOpenModal?.("cook");
  });

  document.getElementById("btn-build")?.addEventListener("click", () => {
    onBuildClick?.();
  });

  document.getElementById("btn-build-cancel")?.addEventListener("click", () => {
    onCancelBuild?.();
  });

  document.getElementById("btn-warp")?.addEventListener("click", () => {
    onWarpClick?.();
  });

  document.getElementById("btn-journal")?.addEventListener("click", () => {
    onOpenModal?.("journal");
  });

  document.getElementById("btn-shop")?.addEventListener("click", () => {
    onOpenModal?.("shop");
  });

  document.getElementById("btn-quest")?.addEventListener("click", () => {
    onOpenModal?.("quest");
  });

  document.getElementById("btn-save")?.addEventListener("click", () => {
    onOpenModal?.("save");
  });

  document.getElementById("btn-coop")?.addEventListener("click", () => {
    onOpenModal?.("coop");
  });

  document.getElementById("btn-quick-sleep")?.addEventListener("click", () => {
    onSleepClick?.();
  });

  const btnFs = document.getElementById("btn-fullscreen");
  if (btnFs) {
    btnFs.addEventListener("click", async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen?.();
          showToast("⛶ Mode Layar Penuh aktif!");
        } else {
          await document.exitFullscreen?.();
        }
      } catch {
        showToast("Browser tidak mendukung fullscreen otomatis.");
      }
    });
  }

  const btnBgm = document.getElementById("btn-bgm");
  if (btnBgm) {
    btnBgm.addEventListener("click", () => {
      const on = AudioFX.toggleBgm(sceneContext.current);
      btnBgm.textContent = on ? "🎶" : "🎵";
      showToast(on ? "🎶 Musik latar menyala" : "🎵 Musik latar dimatikan");
    });
  }

  const btnMute = document.getElementById("btn-mute");
  if (btnMute) {
    btnMute.addEventListener("click", () => {
      const muted = AudioFX.toggleMute();
      btnMute.textContent = muted ? "🔇" : "🔊";
      showToast(muted ? "🔇 Efek suara dimatikan" : "🔊 Efek suara aktif");
    });
  }
}
