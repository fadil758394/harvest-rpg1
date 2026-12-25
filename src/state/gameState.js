import {
  DAYS_PER_SEASON,
  FARM_BASE,
  FARM_MAX,
  ITEMS,
  MAX_HP,
  MAX_STAMINA,
  QUEST_POOL,
  SEASONS,
  WATER_CAPS,
  BASKET_CAPS,
  inRect,
} from "../config/world.js";

// Kunci save terpisah selama migrasi bertahap agar save versi lama aman
export const MELON_SAVE_KEY = "harvest_rpg1_melon_v1";

export function createFarmData() {
  const farm = {};
  for (let y = FARM_MAX.y1; y <= FARM_MAX.y2; y++) {
    for (let x = FARM_MAX.x1; x <= FARM_MAX.x2; x++) {
      farm[`${x},${y}`] = { tilled: false, watered: false, crop: null, growth: 0 };
    }
  }
  return farm;
}

export function makeQuestFromIndex(idx, uid) {
  const q = QUEST_POOL[idx % QUEST_POOL.length];
  return { ...q, uid, progress: 0 };
}

export function defaultState() {
  return {
    day: 1,
    minutes: 360, // 06:00
    weather: "sunny",
    gold: 25,
    hp: MAX_HP,
    stamina: MAX_STAMINA,
    water: WATER_CAPS[0],
    seeds: { turnip: 4, strawberry: 1, corn: 0, melon: 0, yam: 0, pumpkin: 0 },
    basket: {
      turnip: 0,
      strawberry: 0,
      corn: 0,
      melon: 0,
      yam: 0,
      pumpkin: 0,
      egg: 0,
      milk: 0,
      cheese: 0,
      jam: 0,
      carp: 0,
      catfish: 0,
      bass: 0,
      koi: 0,
    },
    upgrades: { hoe: 1, water: 1, basket: 1, farm: 0, sword: 1 },
    coop: { chickens: 0, feed: 2, fedCount: 0, eggs: 0 },
    npc: { points: 0, talkedToday: false, giftedToday: false },
    quests: [
      makeQuestFromIndex(0, 1),
      makeQuestFromIndex(1, 2),
      makeQuestFromIndex(2, 3),
    ],
    nextQuestIdx: 3,
    farm: createFarmData(),
  };
}

export function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    ...raw,
    seeds: { ...base.seeds, ...(raw.seeds || {}) },
    basket: { ...base.basket, ...(raw.basket || {}) },
    upgrades: { ...base.upgrades, ...(raw.upgrades || {}) },
    coop: { ...base.coop, ...(raw.coop || {}) },
    npc: { ...base.npc, ...(raw.npc || {}) },
    quests: Array.isArray(raw.quests) && raw.quests.length ? raw.quests : base.quests,
    nextQuestIdx: typeof raw.nextQuestIdx === "number" ? raw.nextQuestIdx : base.nextQuestIdx,
    farm: { ...base.farm, ...(raw.farm || {}) },
    hp: typeof raw.hp === "number" ? Math.max(0, Math.min(MAX_HP, raw.hp)) : MAX_HP,
    stamina:
      typeof raw.stamina === "number"
        ? Math.max(0, Math.min(MAX_STAMINA, raw.stamina))
        : MAX_STAMINA,
  };
}

class GameStore {
  constructor() {
    this.state = this.load();
    this.activeToolIndex = 0;
    this.isSleeping = false;
    this.activeModal = null; // "shop" | "quest" | "save" | null
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(MELON_SAVE_KEY);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch {
      return defaultState();
    }
  }

  save() {
    try {
      localStorage.setItem(MELON_SAVE_KEY, JSON.stringify(this.state));
    } catch {
      // Abaikan jika storage penuh / diblokir
    }
  }

  importRawJson(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    this.state = normalizeState(parsed);
    this.save();
    this.notify();
  }

  reset() {
    this.state = defaultState();
    this.activeToolIndex = 0;
    this.isSleeping = false;
    this.activeModal = null;
    this.save();
    this.notify();
  }

  setActiveTool(index) {
    this.activeToolIndex = index;
    this.notify();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) {
      fn(this.state, this);
    }
  }
}

export const store = new GameStore();

// Helper turunan dari state
export function getSeasonInfo(st = store.state) {
  const zeroBased = Math.max(0, st.day - 1);
  const seasonIndex = Math.floor(zeroBased / DAYS_PER_SEASON) % SEASONS.length;
  const dayInSeason = (zeroBased % DAYS_PER_SEASON) + 1;
  const season = SEASONS[seasonIndex];
  const isFestival = dayInSeason === DAYS_PER_SEASON;
  return { seasonIndex, season, dayInSeason, isFestival };
}

export function getWaterMax(st = store.state) {
  return WATER_CAPS[Math.min(WATER_CAPS.length - 1, (st.upgrades.water || 1) - 1)];
}

export function getBasketMax(st = store.state) {
  return BASKET_CAPS[Math.min(BASKET_CAPS.length - 1, (st.upgrades.basket || 1) - 1)];
}

export function getBasketTotal(st = store.state) {
  return Object.values(st.basket).reduce((acc, n) => acc + (n || 0), 0);
}

export function isPlotUnlocked(tx, ty, st = store.state) {
  if (inRect(tx, ty, FARM_BASE)) return true;
  if ((st.upgrades.farm || 0) > 0 && inRect(tx, ty, FARM_MAX)) return true;
  return false;
}

export function getNpcHearts(st = store.state) {
  return Math.min(5, Math.floor((st.npc?.points || 0) / 20));
}

export function getShopDiscount(st = store.state) {
  const hearts = getNpcHearts(st);
  if (hearts >= 5) return 0.2;
  if (hearts >= 3) return 0.12;
  if (hearts >= 1) return 0.05;
  return 0;
}

export function discountedPrice(basePrice, st = store.state) {
  return Math.max(1, Math.round(basePrice * (1 - getShopDiscount(st))));
}

export function getItemSellPrice(itemId, st = store.state) {
  const item = ITEMS[itemId];
  if (!item) return 0;
  const { season, isFestival } = getSeasonInfo(st);
  let price = item.sell;
  if (item.season && item.season === season.id) {
    price = Math.round(price * 1.3);
  }
  if (isFestival) {
    price = Math.round(price * 1.5);
  }
  return price;
}

export function updateQuests(type, amount = 1, cropId = null) {
  const st = store.state;
  if (!Array.isArray(st.quests)) return;
  for (const q of st.quests) {
    if (q.type !== type) continue;
    if (type === "harvest_crop" && q.crop !== cropId) continue;
    q.progress = Math.min(q.target, (q.progress || 0) + amount);
  }
}

export function hasClaimableQuest(st = store.state) {
  return Array.isArray(st.quests) && st.quests.some((q) => q.progress >= q.target);
}

export function formatTime(mins) {
  const total = Math.floor(mins) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}
