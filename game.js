const SAVE_KEY = "harvest_rpg1_save_v1";
const COLS = 10;
const ROWS = 6;

const CROPS = {
  turnip: { name: "Lobak", cost: 10, sell: 28, days: 2, iconSeed: "🌱", iconGrow: "🌿", iconReady: "🥕" },
  corn: { name: "Jagung", cost: 25, sell: 70, days: 4, iconSeed: "🌱", iconGrow: "🌾", iconReady: "🌽" },
  strawberry: { name: "Stroberi", cost: 50, sell: 140, days: 6, iconSeed: "🌱", iconGrow: "☘️", iconReady: "🍓" },
};

const NPC_TIPS = [
  "Siram tanamanmu setiap hari agar bisa tumbuh saat kamu tidur.",
  "Lobak cepat panen, cocok untuk modal awal!",
  "Stroberi butuh 6 hari, tapi harga jualnya paling tinggi.",
  "Kalau stamina habis, klik tombol Tidur untuk lanjut ke besok.",
];

let state = loadState();
let currentTool = "hoe";

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(freq = 440, duration = 0.08, type = "square") {
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (_) {}
}

function createEmptyGrid() {
  return Array.from({ length: ROWS * COLS }, () => ({
    tilled: false,
    watered: false,
    crop: null,
    growth: 0,
  }));
}

function defaultState() {
  return {
    day: 1,
    gold: 100,
    stamina: 100,
    seeds: { turnip: 3, corn: 1, strawberry: 0 },
    grid: createEmptyGrid(),
  };
}

function loadState() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return defaultState();
  try {
    return JSON.parse(raw);
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function sayNPC(msg) {
  document.getElementById("npc-text").textContent = msg;
}

function useStamina(amount) {
  if (state.stamina < amount) {
    sayNPC("Stamina tidak cukup! Klik 'Tidur (Besok)' untuk memulihkan energi.");
    playSound(180, 0.12, "sawtooth");
    return false;
  }
  state.stamina -= amount;
  return true;
}

function handleTileClick(index) {
  const tile = state.grid[index];

  if (currentTool === "hoe") {
    if (!tile.tilled) {
      if (!useStamina(4)) return;
      tile.tilled = true;
      playSound(240, 0.06, "triangle");
      sayNPC("Tanah berhasil dicangkul.");
    }
  } else if (currentTool === "water") {
    if (tile.tilled && !tile.watered) {
      if (!useStamina(3)) return;
      tile.watered = true;
      playSound(520, 0.07, "sine");
      sayNPC("Tanah disiram! Tanaman akan tumbuh besok pagi.");
    }
  } else if (currentTool.startsWith("seed-")) {
    const type = currentTool.replace("seed-", "");
    const crop = CROPS[type];
    if (!tile.tilled) {
      sayNPC("Cangkul tanahnya dulu sebelum menanam bibit!");
      return;
    }
    if (tile.crop) {
      sayNPC("Petak ini sudah ada tanamannya.");
      return;
    }
    if (state.seeds[type] <= 0) {
      if (state.gold >= crop.cost) {
        state.gold -= crop.cost;
        state.seeds[type] += 1;
      } else {
        sayNPC(`Uang tidak cukup untuk membeli bibit ${crop.name} (${crop.cost}G).`);
        playSound(180, 0.1, "sawtooth");
        return;
      }
    }
    state.seeds[type] -= 1;
    tile.crop = type;
    tile.growth = 0;
    playSound(380, 0.06, "square");
    sayNPC(`Menanam ${crop.name}. Jangan lupa disiram!`);
  } else if (currentTool === "harvest") {
    if (!tile.crop) return;
    const crop = CROPS[tile.crop];
    if (tile.growth >= crop.days) {
      state.gold += crop.sell;
      tile.crop = null;
      tile.growth = 0;
      playSound(660, 0.1, "triangle");
      sayNPC(`Panen ${crop.name}! Terjual seharga ${crop.sell}G.`);
    } else {
      sayNPC(`${crop.name} belum siap panen (${tile.growth}/${crop.days} hari).`);
    }
  }

  saveState();
  render();
}

function nextDay() {
  state.day += 1;
  state.stamina = 100;

  for (const tile of state.grid) {
    if (tile.crop && tile.watered) {
      tile.growth += 1;
    }
    tile.watered = false;
  }

  playSound(523, 0.12, "sine");
  sayNPC(`Selamat pagi, Hari ke-${state.day}! ${NPC_TIPS[state.day % NPC_TIPS.length]}`);
  saveState();
  render();
}

function render() {
  document.getElementById("day").textContent = state.day;
  document.getElementById("gold").textContent = state.gold;
  document.getElementById("stamina").textContent = state.stamina;
  document.getElementById("stock-turnip").textContent = state.seeds.turnip;
  document.getElementById("stock-corn").textContent = state.seeds.corn;
  document.getElementById("stock-strawberry").textContent = state.seeds.strawberry;

  const gridEl = document.getElementById("grid");
  gridEl.innerHTML = "";

  state.grid.forEach((tile, idx) => {
    const el = document.createElement("div");
    el.className = "tile";
    if (tile.tilled) el.classList.add("tilled");
    if (tile.watered) el.classList.add("watered");

    if (tile.crop) {
      const crop = CROPS[tile.crop];
      if (tile.growth >= crop.days) {
        el.textContent = crop.iconReady;
        el.classList.add("ready");
      } else if (tile.growth >= Math.ceil(crop.days / 2)) {
        el.textContent = crop.iconGrow;
      } else {
        el.textContent = crop.iconSeed;
      }
    }

    el.addEventListener("click", () => handleTileClick(idx));
    gridEl.appendChild(el);
  });
}

document.querySelectorAll(".tool").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tool").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentTool = btn.dataset.tool;
  });
});

document.getElementById("btn-sleep").addEventListener("click", nextDay);
document.getElementById("btn-reset").addEventListener("click", () => {
  if (confirm("Yakin ingin mereset semua progres kebun?")) {
    state = defaultState();
    saveState();
    sayNPC("Save direset. Selamat memulai kebun baru!");
    render();
  }
});

render();
