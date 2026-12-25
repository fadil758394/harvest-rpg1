// Konfigurasi & data dunia diekstrak dari game.js agar modular

export const SAVE_KEY = "harvest_rpg1_dev_v3";

export const TILE = 48;
export const COLS = 26;
export const ROWS = 18;
export const WORLD_WIDTH = COLS * TILE;
export const WORLD_HEIGHT = ROWS * TILE;

export const VIEWPORT_WIDTH = 864;
export const VIEWPORT_HEIGHT = 624;

export const MAX_STAMINA = 100;
export const MAX_HP = 100;
export const DAYS_PER_SEASON = 7;

export const COW_PRICE = 950;
export const MAX_COWS = 3;
export const CHICKEN_PRICE = 380;
export const FEED_PRICE = 5;
export const MAX_CHICKENS = 4;

export const WATER_CAPS = [12, 24, 40];
export const BASKET_CAPS = [12, 25, 50];

// Area Lahan Kebun (Base: 8x4 = 32 petak | Expanded: 10x5 = 50 petak)
export const FARM_BASE = { x1: 2, x2: 9, y1: 6, y2: 9 };
export const FARM_MAX = { x1: 2, x2: 12, y1: 6, y2: 11 };

// Bangunan & Objek Dunia (koordinat tile)
export const HOUSE = { x1: 1, x2: 4, y1: 1, y2: 3, doorX: 2, doorY: 3 };
export const BIN = { x: 5, y: 3 };
export const QUEST_BOARD = { x: 7, y: 3 };
export const MINE_GATE = { x1: 8, x2: 9, y1: 1, y2: 2 };
export const SHOP = { x1: 10, x2: 12, y1: 1, y2: 3 };
export const COOP = { x1: 14, x2: 16, y1: 1, y2: 3 };
export const POND = { x1: 13, x2: 15, y1: 7, y2: 9 };
export const KITCHEN_SPOT = { x: 1, y: 5 };
export const COW_PASTURE = { x1: 2, x2: 8, y1: 13, y2: 16 };
export const AUTO_CROP_STATION = { x: 15, y: 7 };
export const CHEESE_STATION = { x: 17, y: 7 };
export const JAM_STATION = { x: 19, y: 7 };

export const SEASONS = [
  {
    id: "spring",
    name: "Semi",
    icon: "🌸",
    festivalName: "Festival Bunga",
    grassA: "#5c9449",
    grassB: "#558a43",
    tuft: "#6ea856",
    treeDark: "#2d5a27",
    treeLight: "#3f7d36",
  },
  {
    id: "summer",
    name: "Panas",
    icon: "🌻",
    festivalName: "Festival Matahari",
    grassA: "#659e3e",
    grassB: "#5c9338",
    tuft: "#79b54e",
    treeDark: "#1f592c",
    treeLight: "#2e7a3e",
  },
  {
    id: "autumn",
    name: "Gugur",
    icon: "🍁",
    festivalName: "Festival Panen",
    grassA: "#9b8e44",
    grassB: "#8f833e",
    tuft: "#b3a452",
    treeDark: "#8f3f1d",
    treeLight: "#c96a28",
  },
];

export const CROPS = {
  turnip: { id: "turnip", name: "Wortel", icon: "🥕", cost: 5, sell: 8, days: 2, regrow: false, season: "spring", color: "#f97316" },
  strawberry: { id: "strawberry", name: "Stroberi", icon: "🍓", cost: 24, sell: 17, days: 5, regrow: true, season: "spring", color: "#ef4444" },
  corn: { id: "corn", name: "Jagung", icon: "🌽", cost: 16, sell: 16, days: 4, regrow: true, season: "summer", color: "#facc15" },
  melon: { id: "melon", name: "Melon", icon: "🍈", cost: 31, sell: 53, days: 5, regrow: false, season: "summer", color: "#86efac" },
  yam: { id: "yam", name: "Ubi Ungu", icon: "🍠", cost: 16, sell: 26, days: 3, regrow: false, season: "autumn", color: "#c084fc" },
  pumpkin: { id: "pumpkin", name: "Labu Emas", icon: "🎃", cost: 39, sell: 66, days: 6, regrow: false, season: "autumn", color: "#fb923c" },
};

export const FISH_POOL = {
  carp: { id: "carp", name: "Ikan Mas", icon: "🐟", sell: 9, season: null, color: "#60a5fa", rarity: "Biasa", speed: 1.05, zone: 0.28 },
  catfish: { id: "catfish", name: "Ikan Lele", icon: "🐠", sell: 14, season: null, color: "#34d399", rarity: "Unik", speed: 1.35, zone: 0.22 },
  bass: { id: "bass", name: "Ikan Nila", icon: "🐡", sell: 22, season: null, color: "#f59e0b", rarity: "Langka", speed: 1.65, zone: 0.18 },
  koi: { id: "koi", name: "Koi Emas", icon: "🎏", sell: 46, season: null, color: "#fb7185", rarity: "Legendaris", speed: 1.95, zone: 0.14 },
};

export const ITEMS = {
  ...CROPS,
  egg: { id: "egg", name: "Telur Segar", icon: "🥚", sell: 10, season: null, color: "#fef3c7" },
  milk: { id: "milk", name: "Susu Segar", icon: "🥛", sell: 21, season: null, color: "#f8fafc" },
  cheese: { id: "cheese", name: "Keju Artisan", icon: "🧀", sell: 49, season: null, color: "#facc15" },
  jam: { id: "jam", name: "Selai Buah Premium", icon: "🫙", sell: 53, season: null, color: "#fb7185" },
  ...FISH_POOL,
};

export const HOTBAR_ITEMS = [
  { id: "hoe", label: "Cangkul", icon: "⛏️" },
  { id: "water", label: "Siram", icon: "🚿" },
  { id: "seed-turnip", label: "Wortel", icon: "🥕", seed: "turnip" },
  { id: "seed-strawberry", label: "Stroberi", icon: "🍓", seed: "strawberry" },
  { id: "seed-corn", label: "Jagung", icon: "🌽", seed: "corn" },
  { id: "seed-melon", label: "Melon", icon: "🍈", seed: "melon" },
  { id: "seed-yam", label: "Ubi", icon: "🍠", seed: "yam" },
  { id: "seed-pumpkin", label: "Labu", icon: "🎃", seed: "pumpkin" },
  { id: "rod", label: "Pancing", icon: "🎣" },
  { id: "sword", label: "Pedang", icon: "⚔️" },
];

export const QUEST_POOL = [
  { type: "harvest_any", title: "Petani Rajin", desc: "Panen 5 tanaman apa saja", target: 5, rewardGold: 14, rewardPts: 8 },
  { type: "sell_gold", title: "Hasil Pasar", desc: "Dapatkan 65G dari Shipping Bin", target: 65, rewardGold: 19, rewardPts: 10 },
  { type: "collect_egg", title: "Peternak Pemula", desc: "Ambil 3 Telur dari Kandang Ayam", target: 3, rewardGold: 21, rewardPts: 10 },
  { type: "harvest_crop", crop: "turnip", title: "Panen Wortel", desc: "Panen 4 Wortel segar", target: 4, rewardGold: 16, rewardPts: 8 },
  { type: "harvest_crop", crop: "strawberry", title: "Manisnya Stroberi", desc: "Panen 3 Stroberi", target: 3, rewardGold: 24, rewardPts: 12 },
  { type: "harvest_crop", crop: "corn", title: "Ladang Jagung", desc: "Panen 4 Jagung", target: 4, rewardGold: 26, rewardPts: 12 },
  { type: "harvest_crop", crop: "pumpkin", title: "Raja Labu", desc: "Panen 2 Labu Emas", target: 2, rewardGold: 41, rewardPts: 15 },
  { type: "gift_npc", title: "Tetangga Baik", desc: "Beri 2 hadiah untuk Pak Tani", target: 2, rewardGold: 20, rewardPts: 15 },
  { type: "sell_gold", title: "Juragan Desa", desc: "Dapatkan 200G dari Shipping Bin", target: 200, rewardGold: 45, rewardPts: 15 },
];

export function inRect(tx, ty, rect) {
  return tx >= rect.x1 && tx <= rect.x2 && ty >= rect.y1 && ty <= rect.y2;
}

/**
 * Area kerja alat berdasarkan level upgrade (Lv.1: 1x1, Lv.2: 1x3 ke depan, Lv.3: 3x3).
 */
export function getToolArea(tx, ty, level = 1, facing = "down") {
  if (level <= 1) return [{ x: tx, y: ty }];
  if (level === 2) {
    const dir =
      facing === "up"
        ? { dx: 0, dy: -1 }
        : facing === "left"
          ? { dx: -1, dy: 0 }
          : facing === "right"
            ? { dx: 1, dy: 0 }
            : { dx: 0, dy: 1 };
    return [
      { x: tx, y: ty },
      { x: tx + dir.dx, y: ty + dir.dy },
      { x: tx + dir.dx * 2, y: ty + dir.dy * 2 },
    ];
  }
  const tiles = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      tiles.push({ x: tx + dx, y: ty + dy });
    }
  }
  return tiles;
}

/**
 * Cek apakah tile (tx, ty) di map Farm padat (tidak bisa dilewati player).
 */
export function isSolidFarmTile(tx, ty) {
  // Pembatas pinggir peta (kecuali jalur timur di y=4..5 menuju desa)
  if (tx <= 0 || ty <= 0 || ty >= ROWS - 1) return true;
  if (tx >= COLS - 1 && !(ty === 4 || ty === 5)) return true;

  // Bangunan & kolam
  if (inRect(tx, ty, HOUSE)) return true;
  if (inRect(tx, ty, MINE_GATE)) return true;
  if (inRect(tx, ty, SHOP)) return true;
  if (inRect(tx, ty, COOP)) return true;
  if (inRect(tx, ty, POND)) return true;
  if (tx === BIN.x && ty === BIN.y) return true;
  if (tx === QUEST_BOARD.x && ty === QUEST_BOARD.y) return true;

  return false;
}
