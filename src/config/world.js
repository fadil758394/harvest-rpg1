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

export const FOOD_DEFS = {
  omelette: {
    id: "omelette",
    name: "Telur Dadar Hangat",
    icon: "🍳",
    sprite: "assets/items/omelette.png",
    hp: 0,
    stamina: 45,
    buffSpeed: 0,
    buffPower: 0,
    cookTime: 3,
    desc: "Pulihkan +45⚡ Stamina (Masak: 3 dtk)",
    reqText: "1× 🥚 Telur Segar",
    canCook: (st) => (st.basket.egg || 0) >= 1,
    consume: (st) => { st.basket.egg -= 1; },
  },
  herbal_tea: {
    id: "herbal_tea",
    name: "Teh Herbal Madu",
    icon: "🍵",
    sprite: "assets/items/herbal_tea.png",
    hp: 45,
    stamina: 20,
    buffSpeed: 0,
    buffPower: 0,
    cookTime: 4,
    desc: "+45❤️ HP & +20⚡ Stamina (Masak: 4 dtk)",
    reqText: "1× 🍓 Stroberi atau 2× 🥕 Wortel",
    canCook: (st) => (st.basket.strawberry || 0) >= 1 || (st.basket.turnip || 0) >= 2,
    consume: (st) => {
      if ((st.basket.strawberry || 0) >= 1) st.basket.strawberry -= 1;
      else st.basket.turnip -= 2;
    },
  },
  veggie_soup: {
    id: "veggie_soup",
    name: "Sup Sayur Kebun",
    icon: "🥣",
    sprite: "assets/items/veggie_soup.png",
    hp: 15,
    stamina: 55,
    buffSpeed: 0,
    buffPower: 0,
    cookTime: 5,
    desc: "+55⚡ Stamina & +15❤️ HP (Masak: 5 dtk)",
    reqText: "2× Tanaman Panen apa saja",
    canCook: (st) => Object.keys(CROPS).reduce((s, k) => s + (st.basket[k] || 0), 0) >= 2,
    consume: (st) => {
      let need = 2;
      for (const k of Object.keys(CROPS)) {
        while (need > 0 && (st.basket[k] || 0) > 0) {
          st.basket[k] -= 1;
          need -= 1;
        }
      }
    },
  },
  grilled_fish: {
    id: "grilled_fish",
    name: "Ikan Bakar Bumbu",
    icon: "🐟",
    sprite: "assets/items/grilled_fish.png",
    hp: 0,
    stamina: 65,
    buffSpeed: 45,
    buffPower: 0,
    cookTime: 6,
    desc: "+65⚡ Stamina & 🏃 Lari Cepat +35% (45 dtk · Masak: 6 dtk)",
    reqText: "1× Ikan apa saja",
    canCook: (st) => Object.keys(FISH_POOL).reduce((s, k) => s + (st.basket[k] || 0), 0) >= 1,
    consume: (st) => {
      for (const k of Object.keys(FISH_POOL)) {
        if ((st.basket[k] || 0) > 0) {
          st.basket[k] -= 1;
          break;
        }
      }
    },
  },
  berry_pie: {
    id: "berry_pie",
    name: "Pai Buah Manis",
    icon: "🥧",
    sprite: "assets/items/berry_pie.png",
    hp: 25,
    stamina: 80,
    buffSpeed: 30,
    buffPower: 0,
    cookTime: 6,
    desc: "+80⚡ Stamina, +25❤️ HP & 🏃 Lari Cepat (30 dtk)",
    reqText: "1× 🍓 Stroberi/🍈 Melon + 1× 🥚 Telur",
    canCook: (st) => ((st.basket.strawberry || 0) >= 1 || (st.basket.melon || 0) >= 1) && (st.basket.egg || 0) >= 1,
    consume: (st) => {
      if ((st.basket.strawberry || 0) >= 1) st.basket.strawberry -= 1;
      else st.basket.melon -= 1;
      st.basket.egg -= 1;
    },
  },
  golden_stew: {
    id: "golden_stew",
    name: "Semur Emas Spesial",
    icon: "🍲",
    sprite: "assets/items/golden_stew.png",
    hp: 75,
    stamina: 100,
    buffSpeed: 60,
    buffPower: 60,
    cookTime: 7,
    desc: "Pulih penuh +100⚡, +75❤️ HP & Buff Lari+Kekuatan (60 dtk)",
    reqText: "1× 🧀 Keju atau 🥛 Susu + 1× 🎃 Labu/🌽 Jagung",
    canCook: (st) => ((st.basket.cheese || 0) >= 1 || (st.basket.milk || 0) >= 1) && ((st.basket.pumpkin || 0) >= 1 || (st.basket.corn || 0) >= 1),
    consume: (st) => {
      if ((st.basket.cheese || 0) >= 1) st.basket.cheese -= 1;
      else st.basket.milk -= 1;
      if ((st.basket.pumpkin || 0) >= 1) st.basket.pumpkin -= 1;
      else st.basket.corn -= 1;
    },
  },
};

export const ORE_INFO = {
  copper: { id: "copper", name: "Tembaga", icon: "🪨", color: "#d97706", sell: 12 },
  gold_ore: { id: "gold_ore", name: "Bijih Emas", icon: "✨", color: "#facc15", sell: 28 },
  crystal: { id: "crystal", name: "Kristal Bintang", icon: "💎", color: "#38bdf8", sell: 55 },
};

export const GEAR_DEFS = {
  stone_ring: {
    id: "stone_ring",
    name: "Cincin Batu Penjaga",
    icon: "💍",
    desc: "Mengurangi damage monster -30%",
    costGold: 220,
    reqOres: { copper: 4 },
  },
  wind_boots: {
    id: "wind_boots",
    name: "Sepatu Angin",
    icon: "👢",
    desc: "Kecepatan gerak permanen +18%",
    costGold: 320,
    reqOres: { copper: 3, gold_ore: 2 },
  },
  crit_amulet: {
    id: "crit_amulet",
    name: "Jimat Kristal",
    icon: "🔮",
    desc: "Max HP +20 & peluang Crit +25%",
    costGold: 480,
    reqOres: { gold_ore: 3, crystal: 2 },
  },
};

// Koordinat Desa Lembah (26x18)
export const V_GATE_TO_FARM = { x1: 0, x2: 1, y1: 4, y2: 5 };
export const V_BAKERY = { x1: 5, x2: 7, y1: 2, y2: 4 };
export const V_SMITHY = { x1: 11, x2: 13, y1: 2, y2: 4 };
export const V_HOUSE1 = { x1: 18, x2: 20, y1: 2, y2: 4 };
export const V_HOUSE2 = { x1: 18, x2: 20, y1: 11, y2: 13 };
export const V_HOUSE3 = { x1: 5, x2: 7, y1: 11, y2: 13 };
export const V_FOUNTAIN = { x1: 11, x2: 13, y1: 7, y2: 9 };
export const V_NEWS_BOARD = { x: 4, y: 6 };
export const V_DONATION_STATUE = { x: 12, y: 12 };

export const QUEST_POOL = [
  { type: "harvest_any", title: "Petani Rajin", desc: "Panen 5 tanaman apa saja", target: 5, rewardGold: 14, rewardPts: 8 },
  { type: "sell_gold", title: "Hasil Pasar", desc: "Dapatkan 65G dari Shipping Bin", target: 65, rewardGold: 19, rewardPts: 10 },
  { type: "catch_fish", title: "Pemancing Andal", desc: "Tangkap 3 ikan di Kolam", target: 3, rewardGold: 24, rewardPts: 12 },
  { type: "slay_monster", title: "Penjaga Lembah", desc: "Kalahkan 4 Monster di Gua Tambang", target: 4, rewardGold: 30, rewardPts: 14 },
  { type: "mine_ore", title: "Penambang Gua", desc: "Tambang 5 batu bijih di Gua Tambang", target: 5, rewardGold: 28, rewardPts: 12 },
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

// Koordinat Interior Rumah (12x10)
export const HOME_COLS = 12;
export const HOME_ROWS = 10;
export const HOME_W = HOME_COLS * TILE;
export const HOME_H = HOME_ROWS * TILE;
export const HOME_DOOR = { x1: 5, x2: 6, y: 9 };
export const HOME_BED = { x1: 1, x2: 2, y1: 2, y2: 4 };
export const HOME_STOVE = { x: 8, y: 2 };
export const HOME_FRIDGE = { x: 10, y: 2 };
export const HOME_FIREPLACE = { x1: 5, x2: 6, y: 1 };
export const HOME_BOOKSHELF = { x: 3, y: 1 };
export const HOME_TABLE = { x1: 7, x2: 9, y1: 5, y2: 6 };
export const HOME_PLANTS = [
  { x: 1, y: 7 },
  { x: 10, y: 7 },
];

// Struktur yang bisa dibangun di Kebun
export const STRUCT_DEFS = {
  sprinkler: {
    id: "sprinkler",
    name: "Sprinkler 3×3",
    icon: "💦",
    costGold: 120,
    reqOres: { copper: 2 },
    desc: "Otomatis menyiram petak lahan 3×3 di sekitarnya setiap pagi!",
  },
  lamp: {
    id: "lamp",
    name: "Lampu Kebun",
    icon: "🏮",
    costGold: 65,
    reqOres: { copper: 1 },
    desc: "Menerangi area kebun saat malam hari dengan cahaya hangat.",
  },
  turret: {
    id: "turret",
    name: "Menara Penjaga",
    icon: "🗼",
    costGold: 180,
    reqOres: { copper: 2, gold_ore: 1 },
    desc: "Menembak otomatis Slime hama liar yang masuk ke kebun!",
  },
};

export function isSolidHomeTile(tx, ty) {
  if (tx < 0 || tx >= HOME_COLS || ty < 0 || ty >= HOME_ROWS) return true;
  if ((tx === HOME_DOOR.x1 || tx === HOME_DOOR.x2) && ty === HOME_DOOR.y) return false;
  if (tx === 0 || tx === HOME_COLS - 1 || ty <= 1 || ty === HOME_ROWS - 1) return true;
  if (inRect(tx, ty, HOME_BED)) return true;
  if (tx === HOME_STOVE.x && ty === HOME_STOVE.y) return true;
  if (tx === HOME_FRIDGE.x && ty === HOME_FRIDGE.y) return true;
  if (inRect(tx, ty, HOME_TABLE)) return true;
  if (HOME_PLANTS.some((p) => p.x === tx && p.y === ty)) return true;
  return false;
}

export function isSolidFarmTile(tx, ty, st = null) {
  if (tx <= 0 || ty <= 0 || ty >= ROWS - 1) return true;
  if (tx >= COLS - 1 && !(ty === 4 || ty === 5)) return true;

  // Pintu rumah & mulut Gua Tambang bisa diinjak untuk walk-in otomatis!
  if (tx === HOUSE.doorX && ty === HOUSE.doorY) return false;
  if ((tx === MINE_GATE.x1 || tx === MINE_GATE.x2) && ty === MINE_GATE.y2) return false;

  if (inRect(tx, ty, HOUSE)) return true;
  if (inRect(tx, ty, MINE_GATE)) return true;
  if (inRect(tx, ty, SHOP)) return true;
  if (inRect(tx, ty, COOP)) return true;
  if (inRect(tx, ty, POND)) return true;
  if (tx === BIN.x && ty === BIN.y) return true;
  if (tx === QUEST_BOARD.x && ty === QUEST_BOARD.y) return true;
  if (tx === CHEESE_STATION.x && ty === CHEESE_STATION.y) return true;
  if (tx === JAM_STATION.x && ty === JAM_STATION.y) return true;
  if (st?.autoCropper?.owned && tx === AUTO_CROP_STATION.x && ty === AUTO_CROP_STATION.y) return true;

  return false;
}

export function isSolidVillageTile(tx, ty) {
  if (ty <= 0 || ty >= ROWS - 1 || tx >= COLS - 1) return true;
  if (tx <= 0 && !(ty === 4 || ty === 5)) return true;

  if (inRect(tx, ty, V_BAKERY)) return true;
  if (inRect(tx, ty, V_SMITHY)) return true;
  if (inRect(tx, ty, V_HOUSE1)) return true;
  if (inRect(tx, ty, V_HOUSE2)) return true;
  if (inRect(tx, ty, V_HOUSE3)) return true;
  if (inRect(tx, ty, V_FOUNTAIN)) return true;
  if (tx === V_NEWS_BOARD.x && ty === V_NEWS_BOARD.y) return true;
  if (tx === V_DONATION_STATUE.x && ty === V_DONATION_STATUE.y) return true;

  return false;
}
