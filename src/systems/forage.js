import { MAX_STAMINA, TILE } from "../config/world.js";
import { gainSkillXp, getSeasonInfo, store } from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { queueWorldIcon, spawnParticles, spawnText } from "./effects.js";
import { showToast } from "../ui/hud.js";

const FORAGE_POOL = {
  spring: [
    { id: "wild_flower", name: "Bunga Liar", icon: "🌸", gold: 7, stamina: 12, color: "#f9a8d4" },
    { id: "forest_shroom", name: "Jamur Hutan", icon: "🍄", gold: 9, stamina: 18, color: "#fca5a5" },
  ],
  summer: [
    { id: "wild_berry", name: "Beri Liar", icon: "🫐", gold: 9, stamina: 20, color: "#93c5fd" },
    { id: "sun_bloom", name: "Bunga Matahari", icon: "🌻", gold: 10, stamina: 14, color: "#fde047" },
  ],
  autumn: [
    { id: "walnut", name: "Kacang Kenari", icon: "🌰", gold: 11, stamina: 22, color: "#d97706" },
    { id: "gold_shroom", name: "Jamur Emas", icon: "🍄", gold: 13, stamina: 26, color: "#facc15" },
  ],
};

const FARM_SPOTS = [
  [1, 10], [3, 11], [10, 12], [13, 11], [14, 4], [15, 5], [16, 10], [18, 11], [20, 4], [21, 5],
  [11, 4], [14, 13], [17, 13], [22, 9], [1, 12],
];

const VILLAGE_SPOTS = [
  [3, 7], [4, 10], [8, 12], [9, 6], [10, 13], [15, 6], [16, 12], [17, 6], [21, 8], [22, 10],
];

export function spawnDailyForage(force = false) {
  const st = store.state;
  if (!st.forage) st.forage = { day: 0, farm: [], village: [], totalCollected: 0 };
  if (!force && st.forage.day === st.day) return;

  const { season } = getSeasonInfo(st);
  const pool = FORAGE_POOL[season.id] || FORAGE_POOL.spring;

  const pick = (arr, count) => {
    const shuffled = [...arr].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count).map(([x, y]) => {
      const def = pool[Math.floor(Math.random() * pool.length)];
      return { x, y, ...def };
    });
  };

  st.forage.day = st.day;
  st.forage.farm = pick(FARM_SPOTS, 3);
  st.forage.village = pick(VILLAGE_SPOTS, 3);
}

export function collectForageAt(zone, idx) {
  const st = store.state;
  const list = st.forage?.[zone];
  if (!Array.isArray(list) || !list[idx]) return false;

  const item = list.splice(idx, 1)[0];
  st.gold += item.gold;
  st.stamina = Math.min(MAX_STAMINA, st.stamina + item.stamina);
  st.forage.totalCollected = (st.forage.totalCollected || 0) + 1;
  gainSkillXp("farming", 8, showToast, () => AudioFX.upgrade());

  const wx = (item.x + 0.5) * TILE;
  const wy = (item.y + 0.5) * TILE;
  AudioFX.harvest();
  spawnParticles(wx, wy, item.color || "#fde047", 12);
  spawnText(wx, wy - 10, `${item.icon} +${item.gold}G +${item.stamina}⚡`, "#fef08a");
  showToast(`🌿 Memungut ${item.name}! (+${item.gold}G & +${item.stamina}⚡)`);
  store.save();
  store.notify();
  return true;
}

export function checkAutoCollectForage(zone, player) {
  if (!player || store.isSleeping || store.activeModal) return;
  const list = store.state.forage?.[zone];
  if (!Array.isArray(list) || list.length === 0) return;
  const { cx, cy } = player.getCenter();
  const ptx = Math.floor(cx / TILE);
  const pty = Math.floor(cy / TILE);
  const idx = list.findIndex((f) => f.x === ptx && f.y === pty);
  if (idx >= 0) {
    collectForageAt(zone, idx);
  }
}

export function queueForageIcons(zone, elapsed) {
  const list = store.state.forage?.[zone];
  if (!Array.isArray(list)) return;
  for (const f of list) {
    const bob = Math.sin(elapsed * 3.2 + f.x + f.y) * 2.5;
    queueWorldIcon((f.x + 0.5) * TILE, (f.y + 0.5) * TILE + bob, f.icon);
  }
}
