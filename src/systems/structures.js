import {
  AUTO_CROP_STATION,
  CROPS,
  FARM_MAX,
  ORE_INFO,
  STRUCT_DEFS,
  TILE,
} from "../config/world.js";
import {
  getBasketMax,
  getBasketTotal,
  isPlotUnlocked,
  store,
} from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { spawnParticles, spawnText } from "./effects.js";
import { closeDialogue, openDialogue } from "../ui/dialogue.js";
import { showToast } from "../ui/hud.js";

let autoCropTimer = 0;

/**
 * Siram otomatis 3x3 di sekitar setiap Sprinkler saat pagi hari.
 */
export function applyMorningSprinklers() {
  const st = store.state;
  const structs = st.structures || {};
  for (const [key, type] of Object.entries(structs)) {
    if (type !== "sprinkler") continue;
    const [sx, sy] = key.split(",").map(Number);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const plot = st.farm[`${sx + dx},${sy + dy}`];
        if (plot && plot.tilled) {
          plot.watered = true;
        }
      }
    }
  }
}

export function setBuildMode(mode) {
  store.buildMode = mode;
  const banner = document.getElementById("build-banner");
  const textEl = document.getElementById("build-banner-text");
  if (!banner || !textEl) return;

  if (!mode) {
    banner.classList.add("hidden");
    return;
  }

  if (mode === "dismantle") {
    textEl.textContent = "🔨 Mode Bongkar: Klik / Space pada struktur di kebun untuk membongkar";
  } else {
    const def = STRUCT_DEFS[mode];
    textEl.textContent = `🏗️ Mode Pasang ${def?.icon || ""} ${def?.name || mode}: Klik / Space di petak kebun`;
  }
  banner.classList.remove("hidden");
}

export function handleBuildAt(tx, ty) {
  const mode = store.buildMode;
  if (!mode) return false;
  const st = store.state;
  if (!st.structures) st.structures = {};
  const key = `${tx},${ty}`;
  const wx = (tx + 0.5) * TILE;
  const wy = (ty + 0.5) * TILE;

  if (mode === "dismantle") {
    if (!st.structures[key]) {
      AudioFX.error();
      showToast("Tidak ada struktur di petak ini.");
      return true;
    }
    const old = STRUCT_DEFS[st.structures[key]];
    delete st.structures[key];
    if (old) st.gold += Math.round(old.costGold * 0.5);
    AudioFX.hit();
    spawnParticles(wx, wy, "#fca5a5", 10);
    showToast(`🔨 Membongkar ${old?.name || "struktur"} (+50% refund Gold).`);
    store.save();
    store.notify();
    if (Object.keys(st.structures).length === 0) setBuildMode(null);
    return true;
  }

  const def = STRUCT_DEFS[mode];
  if (!def) return false;

  if (st.structures[key]) {
    AudioFX.error();
    showToast("Petak ini sudah ada struktur!");
    return true;
  }

  const hasOres = Object.entries(def.reqOres).every(([k, q]) => (st.ores?.[k] || 0) >= q);
  if (st.gold < def.costGold || !hasOres) {
    AudioFX.error();
    showToast("Gold atau bijih tidak cukup untuk membangun!");
    setBuildMode(null);
    return true;
  }

  st.gold -= def.costGold;
  for (const [k, q] of Object.entries(def.reqOres)) {
    st.ores[k] -= q;
  }
  st.structures[key] = def.id;
  if (def.id === "sprinkler") applyMorningSprinklers();
  AudioFX.upgrade();
  spawnParticles(wx, wy, "#60d5fa", 14);
  spawnText(wx, wy - 10, `${def.icon} Terpasang!`, "#fde047");
  showToast(`✅ ${def.name} berhasil dipasang di kebun!`);
  store.save();
  store.notify();
  setBuildMode(null);
  return true;
}

export function openBuildMenu() {
  const st = store.state;
  const choices = Object.values(STRUCT_DEFS).map((def) => {
    const reqStr = Object.entries(def.reqOres)
      .map(([k, q]) => `${q}${ORE_INFO[k].icon}`)
      .join("+");
    const hasOres = Object.entries(def.reqOres).every(([k, q]) => (st.ores?.[k] || 0) >= q);
    const canAfford = st.gold >= def.costGold && hasOres;
    return {
      label: `${def.icon} ${def.name} (${def.costGold}G + ${reqStr})`,
      cls: "green",
      disabled: !canAfford,
      onClick: () => {
        closeDialogue();
        setBuildMode(def.id);
        showToast(`Pilih petak di kebun lalu tekan Space/Klik untuk pasang ${def.name}!`);
      },
    };
  });

  if (Object.keys(st.structures || {}).length > 0) {
    choices.push({
      label: "🔨 Bongkar Struktur (Refund 50%)",
      cls: "secondary",
      onClick: () => {
        closeDialogue();
        setBuildMode("dismantle");
      },
    });
  }
  choices.push({ label: "Tutup", onClick: closeDialogue });

  const o = st.ores || {};
  openDialogue(
    "🏗️ Bangun Struktur Kebun",
    `Pasang Sprinkler 3×3 otomatis, Lampu Kebun, atau Menara Penjaga! Bijihmu: 🪨${o.copper || 0} ✨${o.gold_ore || 0} 💎${o.crystal || 0}.`,
    choices
  );
}

/**
 * Siklus Auto-Cropper End-Game (tiap 8 detik otomatis siram, panen & tanam ulang).
 */
export function tickAutoCropper(dtSec) {
  const ac = store.state.autoCropper;
  if (!ac?.owned || !ac.enabled || store.isSleeping || store.activeModal) return;

  autoCropTimer += dtSec;
  if (autoCropTimer < 8) return;
  autoCropTimer = 0;

  const st = store.state;
  let watered = 0;
  let harvested = 0;

  for (let ty = FARM_MAX.y1; ty <= FARM_MAX.y2; ty++) {
    for (let tx = FARM_MAX.x1; tx <= FARM_MAX.x2; tx++) {
      if (!isPlotUnlocked(tx, ty, st)) continue;
      const plot = st.farm[`${tx},${ty}`];
      if (!plot || !plot.tilled) continue;

      if (!plot.watered) {
        plot.watered = true;
        watered++;
      }

      if (plot.crop && plot.growth >= CROPS[plot.crop].days && getBasketTotal(st) < getBasketMax(st)) {
        const crop = CROPS[plot.crop];
        st.basket[crop.id] = (st.basket[crop.id] || 0) + 1;
        ac.totalHarvested = (ac.totalHarvested || 0) + 1;
        harvested++;
        if (crop.regrow) {
          plot.growth = Math.max(0, crop.days - 2);
        } else if (ac.autoReplant && (st.seeds[crop.id] || 0) > 0) {
          st.seeds[crop.id] -= 1;
          plot.growth = 0;
        } else {
          plot.crop = null;
          plot.growth = 0;
        }
      }
    }
  }

  if (watered > 0 || harvested > 0) {
    const ax = (AUTO_CROP_STATION.x + 0.5) * TILE;
    const ay = AUTO_CROP_STATION.y * TILE;
    spawnParticles(ax, ay, "#38bdf8", 10);
    if (harvested > 0) {
      spawnText(ax, ay - 10, `🤖 +${harvested} Panen!`, "#86efac");
    }
    store.save();
    store.notify();
  }
}

export function openAutoCropperModal() {
  const ac = store.state.autoCropper;
  openDialogue(
    "🤖 Auto-Cropper End-Game",
    `Status: ${ac.enabled ? "🟢 AKTIF" : "🔴 MATI"} · Auto-Tanam Ulang: ${ac.autoReplant ? "YA" : "TIDAK"} · Total Panen Otomatis: ${ac.totalHarvested || 0}`,
    [
      {
        label: ac.enabled ? "⏸️ Matikan Mesin" : "▶️ Nyalakan Mesin",
        cls: ac.enabled ? "secondary" : "green",
        onClick: () => {
          ac.enabled = !ac.enabled;
          store.save();
          openAutoCropperModal();
        },
      },
      {
        label: `🌱 Auto-Replant: ${ac.autoReplant ? "ON" : "OFF"}`,
        cls: "secondary",
        onClick: () => {
          ac.autoReplant = !ac.autoReplant;
          store.save();
          openAutoCropperModal();
        },
      },
      { label: "Tutup", onClick: closeDialogue },
    ]
  );
}
