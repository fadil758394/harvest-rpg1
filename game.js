(() => {
  "use strict";

  // =========================
  // 1. KONFIGURASI & DATA DUNIA
  // =========================
  const SAVE_KEY = "harvest_rpg1_dev_v3";
  const TILE = 48;
  const COLS = 26;
  const ROWS = 18;
  const COW_PASTURE = { x1: 2, x2: 8, y1: 13, y2: 16 };
  const AUTO_CROP_STATION = { x: 15, y: 7 };
  const CHEESE_STATION = { x: 17, y: 7 };
  const JAM_STATION = { x: 19, y: 7 };
  const COW_PRICE = 950;
  const MAX_COWS = 3;
  const MAX_STAMINA = 100;
  const MAX_HP = 100;
  const DAYS_PER_SEASON = 7;

  // Area Lahan Kebun (Base: 8x4 = 32 petak | Expanded: 10x5 = 50 petak)
  const FARM_BASE = { x1: 2, x2: 9, y1: 6, y2: 9 };
  const FARM_MAX = { x1: 2, x2: 12, y1: 6, y2: 11 };

  // Bangunan & Objek Dunia
  const HOUSE = { x1: 1, x2: 4, y1: 1, y2: 3, doorX: 2, doorY: 3 };
  const BIN = { x: 5, y: 3 };
  const QUEST_BOARD = { x: 7, y: 3 };
  const MINE_GATE = { x1: 8, x2: 9, y1: 1, y2: 2 };
  const SHOP = { x1: 10, x2: 12, y1: 1, y2: 3 };
  const COOP = { x1: 14, x2: 16, y1: 1, y2: 3 };
  const POND = { x1: 13, x2: 15, y1: 7, y2: 9 };
  const KITCHEN_SPOT = { x: 1, y: 5 };

  const SEASONS = [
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

  const CROPS = {
    turnip: { id: "turnip", name: "Wortel", icon: "🥕", cost: 5, sell: 8, days: 2, regrow: false, season: "spring", color: "#f97316" },
    strawberry: { id: "strawberry", name: "Stroberi", icon: "🍓", cost: 24, sell: 17, days: 5, regrow: true, season: "spring", color: "#ef4444" },
    corn: { id: "corn", name: "Jagung", icon: "🌽", cost: 16, sell: 16, days: 4, regrow: true, season: "summer", color: "#facc15" },
    melon: { id: "melon", name: "Melon", icon: "🍈", cost: 31, sell: 53, days: 5, regrow: false, season: "summer", color: "#86efac" },
    yam: { id: "yam", name: "Ubi Ungu", icon: "🍠", cost: 16, sell: 26, days: 3, regrow: false, season: "autumn", color: "#c084fc" },
    pumpkin: { id: "pumpkin", name: "Labu Emas", icon: "🎃", cost: 39, sell: 66, days: 6, regrow: false, season: "autumn", color: "#fb923c" },
  };

  const FISH_POOL = {
    carp: { id: "carp", name: "Ikan Mas", icon: "🐟", sell: 9, season: null, color: "#60a5fa", rarity: "Biasa", speed: 1.05, zone: 0.28 },
    catfish: { id: "catfish", name: "Ikan Lele", icon: "🐠", sell: 14, season: null, color: "#34d399", rarity: "Unik", speed: 1.35, zone: 0.22 },
    bass: { id: "bass", name: "Ikan Nila", icon: "🐡", sell: 22, season: null, color: "#f59e0b", rarity: "Langka", speed: 1.65, zone: 0.18 },
    koi: { id: "koi", name: "Koi Emas", icon: "🎏", sell: 46, season: null, color: "#fb7185", rarity: "Legendaris", speed: 1.95, zone: 0.14 },
  };

  const ITEMS = {
    ...CROPS,
    egg: { id: "egg", name: "Telur Segar", icon: "🥚", sell: 10, season: null, color: "#fef3c7" },
    milk: { id: "milk", name: "Susu Segar", icon: "🥛", sell: 21, season: null, color: "#f8fafc" },
    cheese: { id: "cheese", name: "Keju Artisan", icon: "🧀", sell: 49, season: null, color: "#facc15" },
    jam: { id: "jam", name: "Selai Buah Premium", icon: "🫙", sell: 53, season: null, color: "#fb7185" },
    ...FISH_POOL,
  };

  const HOTBAR_ITEMS = [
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

  const ITEM_SPRITE_PATHS = {
    turnip: "assets/items/turnip.png",
    strawberry: "assets/items/strawberry.png",
    corn: "assets/items/corn.png",
    melon: "assets/items/melon.png",
    yam: "assets/items/yam.png",
    pumpkin: "assets/items/pumpkin.png",
    egg: "assets/items/egg.png",
    feed: "assets/items/feed.png",
    carp: "assets/items/carp.png",
    catfish: "assets/items/catfish.png",
    bass: "assets/items/bass.png",
    koi: "assets/items/koi.png",
    copper: "assets/items/copper.png",
    gold_ore: "assets/items/gold_ore.png",
    crystal: "assets/items/crystal.png",
    omelette: "assets/items/omelette.png",
    veggie_soup: "assets/items/veggie_soup.png",
    grilled_fish: "assets/items/grilled_fish.png",
    berry_pie: "assets/items/berry_pie.png",
    herbal_tea: "assets/items/herbal_tea.png",
    golden_stew: "assets/items/golden_stew.png",
    milk: "assets/items/milk.png",
    cheese: "assets/items/cheese.png",
    jam: "assets/items/jam.png",
    stone_ring: "assets/items/stone_ring.png",
    wind_boots: "assets/items/wind_boots.png",
    crit_amulet: "assets/items/crit_amulet.png",
    hoe: "assets/items/hoe.png",
    water: "assets/items/water.png",
    rod: "assets/items/rod.png",
    sword: "assets/items/sword.png",
    golden_elixir: "assets/items/golden_elixir.png",
    miracle_fertilizer: "assets/items/miracle_fertilizer.png",
    golden_charm: "assets/items/golden_charm.png",
    star_pack: "assets/items/star_pack.png",
    miner_crate: "assets/items/miner_crate.png",
  };

  function renderPixelIcon(itemKey, sizeCls = "px-icon-md", fallback = "📦", altText = "") {
    const src = ITEM_SPRITE_PATHS[itemKey];
    if (!src) return `<span>${fallback}</span>`;
    const safeAlt = (altText || itemKey).replace(/"/g, "&quot;");
    return `<img src="${src}" alt="${safeAlt}" class="px-icon ${sizeCls}" />`;
  }

  const WATER_CAPS = [12, 24, 40];
  const BASKET_CAPS = [12, 25, 50];
  const CHICKEN_PRICE = 380;
  const FEED_PRICE = 5;
  const MAX_CHICKENS = 4;

  const QUEST_POOL = [
    { type: "harvest_any", title: "Petani Rajin", desc: "Panen 5 tanaman apa saja", target: 5, rewardGold: 14, rewardPts: 8 },
    { type: "sell_gold", title: "Hasil Pasar", desc: "Dapatkan 65G dari Shipping Bin", target: 65, rewardGold: 19, rewardPts: 10 },
    { type: "collect_egg", title: "Peternak Pemula", desc: "Ambil 3 Telur dari Kandang Ayam", target: 3, rewardGold: 21, rewardPts: 10 },
    { type: "catch_fish", title: "Pemancing Andal", desc: "Tangkap 3 ikan di Kolam", target: 3, rewardGold: 24, rewardPts: 12 },
    { type: "slay_monster", title: "Penjaga Lembah", desc: "Kalahkan 4 Monster Gua / Hama Kebun", target: 4, rewardGold: 30, rewardPts: 14 },
    { type: "mine_ore", title: "Penambang Gua", desc: "Tambang 5 batu bijih di Gua Tambang", target: 5, rewardGold: 28, rewardPts: 12 },
    { type: "harvest_crop", crop: "turnip", title: "Panen Wortel", desc: "Panen 4 Wortel segar", target: 4, rewardGold: 16, rewardPts: 8 },
    { type: "harvest_crop", crop: "strawberry", title: "Manisnya Stroberi", desc: "Panen 3 Stroberi", target: 3, rewardGold: 24, rewardPts: 12 },
    { type: "harvest_crop", crop: "corn", title: "Ladang Jagung", desc: "Panen 4 Jagung", target: 4, rewardGold: 26, rewardPts: 12 },
    { type: "harvest_crop", crop: "pumpkin", title: "Raja Labu", desc: "Panen 2 Labu Emas", target: 2, rewardGold: 41, rewardPts: 15 },
    { type: "gift_npc", title: "Tetangga Baik", desc: "Beri 2 hadiah untuk Pak Tani", target: 2, rewardGold: 20, rewardPts: 15 },
    { type: "sell_gold", title: "Juragan Desa", desc: "Dapatkan 200G dari Shipping Bin", target: 200, rewardGold: 45, rewardPts: 15 },
  ];

  // =========================
  // 2. AUDIO ENGINE (WEB AUDIO)
  // =========================
  const AudioFX = (() => {
    let ctx = null;
    let muted = false;

    function ensure() {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === "suspended") ctx.resume();
    }

    function tone(freq, dur = 0.08, type = "triangle", vol = 0.07, slideTo = null) {
      if (muted) return;
      ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    }

    return {
      toggleMute: () => { muted = !muted; return muted; },
      hoe: () => tone(190, 0.08, "square", 0.055, 95),
      water: () => {
        tone(520, 0.07, "sine", 0.06, 760);
        setTimeout(() => tone(640, 0.08, "sine", 0.05, 420), 40);
      },
      plant: () => tone(360, 0.07, "triangle", 0.07, 480),
      harvest: () => {
        tone(523, 0.07, "triangle", 0.07);
        setTimeout(() => tone(659, 0.08, "triangle", 0.07), 55);
        setTimeout(() => tone(784, 0.11, "triangle", 0.07), 110);
      },
      egg: () => {
        tone(660, 0.06, "sine", 0.07, 880);
        setTimeout(() => tone(880, 0.09, "sine", 0.06), 60);
      },
      coin: () => {
        tone(987, 0.06, "square", 0.05);
        setTimeout(() => tone(1318, 0.14, "square", 0.05), 60);
      },
      upgrade: () => {
        [440, 554, 659, 880].forEach((f, i) => setTimeout(() => tone(f, 0.1, "triangle", 0.07), i * 65));
      },
      slash: () => {
        tone(420, 0.06, "sawtooth", 0.05, 170);
      },
      hit: () => {
        tone(260, 0.07, "square", 0.06, 120);
        setTimeout(() => tone(520, 0.05, "triangle", 0.05), 35);
      },
      hurt: () => {
        tone(145, 0.14, "sawtooth", 0.07, 78);
      },
      boom: () => {
        tone(110, 0.22, "sawtooth", 0.08, 42);
        setTimeout(() => tone(220, 0.12, "square", 0.05, 70), 60);
      },
      zap: () => {
        tone(920, 0.06, "sawtooth", 0.05, 340);
        setTimeout(() => tone(1240, 0.06, "sine", 0.05, 580), 40);
      },
      error: () => tone(160, 0.12, "sawtooth", 0.05, 110),
      footstep: () => {
        tone(115 + Math.random() * 28, 0.032, "triangle", 0.022, 72);
      },
      cluck: () => {
        tone(540, 0.05, "triangle", 0.045, 760);
        setTimeout(() => tone(420, 0.06, "triangle", 0.04, 340), 55);
      },
      cookStart: () => {
        tone(310, 0.07, "sawtooth", 0.035, 190);
        setTimeout(() => tone(240, 0.09, "triangle", 0.035, 160), 65);
      },
      cookDone: () => {
        tone(880, 0.12, "sine", 0.07);
        setTimeout(() => tone(1174, 0.18, "sine", 0.065), 90);
      },
      sleep: () => {
        [523, 440, 392, 330].forEach((n, i) => setTimeout(() => tone(n, 0.16, "sine", 0.06), i * 105));
      },
    };
  })();

  // =========================
  // 3. STATE & SAVE NORMALIZATION
  // =========================
  function createFarmData() {
    const farm = {};
    for (let y = FARM_MAX.y1; y <= FARM_MAX.y2; y++) {
      for (let x = FARM_MAX.x1; x <= FARM_MAX.x2; x++) {
        farm[`${x},${y}`] = { tilled: false, watered: false, crop: null, growth: 0 };
      }
    }
    return farm;
  }

  function makeQuestFromIndex(idx, uid) {
    const q = QUEST_POOL[idx % QUEST_POOL.length];
    return { ...q, uid, progress: 0 };
  }

  function defaultState() {
    return {
      day: 1,
      minutes: 360, // 06:00
      weather: "sunny",
      gold: 25,
      hp: MAX_HP,
      stamina: MAX_STAMINA,
      water: WATER_CAPS[0],
      seeds: { turnip: 4, strawberry: 1, corn: 0, melon: 0, yam: 0, pumpkin: 0 },
      basket: { turnip: 0, strawberry: 0, corn: 0, melon: 0, yam: 0, pumpkin: 0, egg: 0, milk: 0, cheese: 0, jam: 0, carp: 0, catfish: 0, bass: 0, koi: 0 },
      upgrades: { hoe: 1, water: 1, basket: 1, farm: 0, sword: 1 },
      ores: { copper: 0, gold_ore: 0, crystal: 0 },
      foods: { omelette: 1, grilled_fish: 0, veggie_soup: 0, berry_pie: 0, herbal_tea: 0, golden_stew: 0 },
      specialItems: { golden_elixir: 0, miracle_fertilizer: 0, golden_charm: 0 },
      goldenCharmDay: 0,
      merchantSchedule: { day: 0, visits: false },
      structures: {},
      meteor: null,
      deepestFloor: 1,
      bestContestScore: 0,
      coop: { chickens: 0, feed: 2, fedCount: 0, eggs: 0 },
      barn: { cows: 0, fedCount: 0, milk: 0 },
      skills: {
        farming: { lv: 1, xp: 0 },
        mining: { lv: 1, xp: 0 },
        fishing: { lv: 1, xp: 0 },
        combat: { lv: 1, xp: 0 },
      },
      gear: { stone_ring: false, wind_boots: false, crit_amulet: false },
      villageDonation: 0,
      fountainRestDay: 0,
      autoCropper: { owned: false, enabled: true, autoReplant: true, totalHarvested: 0 },
      npc: { points: 0, talkedToday: false, giftedToday: false },
      villageSocial: {
        sari: { points: 0, talkedToday: false, giftedToday: false, seenEvents: [] },
        bima: { points: 0, talkedToday: false, giftedToday: false, seenEvents: [] },
        lani: { points: 0, talkedToday: false, giftedToday: false, seenEvents: [] },
      },
      socialPerks: { bakeryDiscount: false, bimaMastery: false, laniBlessing: false },
      bundles: { crops: {}, artisan: {}, fishing: {}, mining: {}, grandClaimed: false },
      bundlePerks: { greenhouse: false, artisanBonus: false, goldenRod: false, fastTravel: false },
      cropQuality: {},
      forage: { day: 0, farm: [], village: [], totalCollected: 0 },
      quests: [
        makeQuestFromIndex(0, 1),
        makeQuestFromIndex(1, 2),
        makeQuestFromIndex(3, 3),
      ],
      nextQuestIdx: 4,
      farm: createFarmData(),
    };
  }

  function normalizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== "object") return base;
    const merged = {
      ...base,
      ...raw,
      seeds: { ...base.seeds, ...(raw.seeds || {}) },
      basket: { ...base.basket, ...(raw.basket || {}) },
      upgrades: { ...base.upgrades, ...(raw.upgrades || {}) },
      ores: { ...base.ores, ...(raw.ores || {}) },
      foods: { ...base.foods, ...(raw.foods || {}) },
      specialItems: { ...base.specialItems, ...(raw.specialItems || {}) },
      hp: typeof raw.hp === "number" ? Math.max(0, Math.min(MAX_HP, raw.hp)) : MAX_HP,
      goldenCharmDay: typeof raw.goldenCharmDay === "number" ? raw.goldenCharmDay : 0,
      merchantSchedule: raw.merchantSchedule && typeof raw.merchantSchedule === "object"
        ? { ...base.merchantSchedule, ...raw.merchantSchedule }
        : { ...base.merchantSchedule },
      structures: raw.structures && typeof raw.structures === "object" ? { ...raw.structures } : {},
      meteor: raw.meteor && typeof raw.meteor === "object" ? { ...raw.meteor } : null,
      coop: { ...base.coop, ...(raw.coop || {}) },
      barn: { ...base.barn, ...(raw.barn || {}) },
      skills: {
        farming: { ...base.skills.farming, ...((raw.skills && raw.skills.farming) || {}) },
        mining: { ...base.skills.mining, ...((raw.skills && raw.skills.mining) || {}) },
        fishing: { ...base.skills.fishing, ...((raw.skills && raw.skills.fishing) || {}) },
        combat: { ...base.skills.combat, ...((raw.skills && raw.skills.combat) || {}) },
      },
      gear: { ...base.gear, ...(raw.gear || {}) },
      autoCropper: { ...base.autoCropper, ...(raw.autoCropper || {}) },
      villageSocial: {
        sari: { ...base.villageSocial.sari, ...((raw.villageSocial && raw.villageSocial.sari) || {}), seenEvents: Array.isArray(raw.villageSocial?.sari?.seenEvents) ? [...raw.villageSocial.sari.seenEvents] : [] },
        bima: { ...base.villageSocial.bima, ...((raw.villageSocial && raw.villageSocial.bima) || {}), seenEvents: Array.isArray(raw.villageSocial?.bima?.seenEvents) ? [...raw.villageSocial.bima.seenEvents] : [] },
        lani: { ...base.villageSocial.lani, ...((raw.villageSocial && raw.villageSocial.lani) || {}), seenEvents: Array.isArray(raw.villageSocial?.lani?.seenEvents) ? [...raw.villageSocial.lani.seenEvents] : [] },
      },
      socialPerks: { ...base.socialPerks, ...(raw.socialPerks || {}) },
      bundles: {
        crops: { ...((raw.bundles && raw.bundles.crops) || {}) },
        artisan: { ...((raw.bundles && raw.bundles.artisan) || {}) },
        fishing: { ...((raw.bundles && raw.bundles.fishing) || {}) },
        mining: { ...((raw.bundles && raw.bundles.mining) || {}) },
        grandClaimed: !!(raw.bundles && raw.bundles.grandClaimed),
      },
      bundlePerks: { ...base.bundlePerks, ...(raw.bundlePerks || {}) },
      cropQuality: raw.cropQuality && typeof raw.cropQuality === "object" ? { ...raw.cropQuality } : {},
      forage: raw.forage && typeof raw.forage === "object"
        ? {
            day: typeof raw.forage.day === "number" ? raw.forage.day : 0,
            farm: Array.isArray(raw.forage.farm) ? [...raw.forage.farm] : [],
            village: Array.isArray(raw.forage.village) ? [...raw.forage.village] : [],
            totalCollected: typeof raw.forage.totalCollected === "number" ? raw.forage.totalCollected : 0,
          }
        : { day: 0, farm: [], village: [], totalCollected: 0 },
      villageDonation: typeof raw.villageDonation === "number" ? raw.villageDonation : 0,
      fountainRestDay: typeof raw.fountainRestDay === "number" ? raw.fountainRestDay : 0,
      npc: { ...base.npc, ...(raw.npc || {}) },
      farm: { ...base.farm, ...(raw.farm || {}) },
      quests: Array.isArray(raw.quests) && raw.quests.length ? raw.quests : base.quests,
    };
    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      return normalizeState(JSON.parse(raw));
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }

  // =========================
  // 4. HELPER MUSIM, RELASI & KAPASITAS
  // =========================
  function getSeasonInfo() {
    const seasonIndex = Math.floor((state.day - 1) / DAYS_PER_SEASON) % SEASONS.length;
    const dayInSeason = ((state.day - 1) % DAYS_PER_SEASON) + 1;
    const isFestival = dayInSeason === DAYS_PER_SEASON;
    return { season: SEASONS[seasonIndex], dayInSeason, isFestival };
  }

  function getWaterMax() {
    return WATER_CAPS[Math.min(2, (state.upgrades.water || 1) - 1)];
  }

  function getBasketMax() {
    return BASKET_CAPS[Math.min(2, (state.upgrades.basket || 1) - 1)];
  }

  function getBasketTotal() {
    return Object.values(state.basket).reduce((sum, n) => sum + (Number(n) || 0), 0);
  }

  function getNpcHearts() {
    return Math.min(5, Math.floor((state.npc.points || 0) / 20));
  }

  function getShopDiscount() {
    const h = getNpcHearts();
    if (h >= 5) return 0.2;
    if (h >= 3) return 0.12;
    if (h >= 1) return 0.05;
    return 0;
  }

  function discountedPrice(basePrice) {
    return Math.max(1, Math.round(basePrice * (1 - getShopDiscount())));
  }

  function getItemSellPrice(itemId) {
    const item = ITEMS[itemId];
    if (!item) return 0;
    const { season, isFestival } = getSeasonInfo();
    let mult = 1;
    if (item.season && item.season === season.id) mult += 0.2;
    if (isFestival) mult += 0.35;
    if (state.goldenCharmDay === state.day) mult += 0.45;
    if ((state.villageDonation || 0) >= 2500) mult += 0.12;
    if (FISH_POOL[itemId]) {
      const fLv = (state.skills && state.skills.fishing && state.skills.fishing.lv) || 1;
      mult += (fLv - 1) * 0.06;
      if (state.bundlePerks && state.bundlePerks.goldenRod) mult += 0.15;
    } else {
      const fmLv = (state.skills && state.skills.farming && state.skills.farming.lv) || 1;
      mult += (fmLv - 1) * 0.05;
      if (state.bundlePerks && state.bundlePerks.artisanBonus && ["egg", "milk", "cheese", "jam"].includes(itemId)) {
        mult += 0.25;
      }
    }
    return Math.round(item.sell * mult);
  }

  function isPlotUnlocked(tx, ty) {
    const rect = state.upgrades.farm >= 1 ? FARM_MAX : FARM_BASE;
    return tx >= rect.x1 && tx <= rect.x2 && ty >= rect.y1 && ty <= rect.y2;
  }

  function updateQuests(type, amount = 1, cropId = null) {
    for (const q of state.quests) {
      if (q.progress >= q.target) continue;
      if (q.type === type) {
        if (type === "harvest_crop" && q.crop !== cropId) continue;
        q.progress = Math.min(q.target, q.progress + amount);
      }
    }
    updateQuestIndicator();
  }

  function hasClaimableQuest() {
    return state.quests.some((q) => q.progress >= q.target);
  }

  // =========================
  // 5. PLAYER, VISUAL ENTITIES & INPUT
  // =========================
  const player = {
    x: 2.5 * TILE,
    y: 4.4 * TILE,
    speed: 185,
    facing: "down",
    walkTimer: 0,
    swingTimer: 0,
    moving: false,
  };

  // Visual Ayam di dalam kandang
  const coopBirds = Array.from({ length: MAX_CHICKENS }, (_, i) => ({
    x: (COOP.x1 + 0.5 + (i % 2) * 1.4) * TILE,
    y: (COOP.y1 + 1.85 + Math.floor(i / 2) * 0.65) * TILE,
    vx: 14 * (i % 2 === 0 ? 1 : -1),
    vy: 6,
    timer: 1 + i * 0.6,
  }));

  let activeToolIndex = 0;
  let activeShopTab = "seeds";
  let isSleeping = false;
  let activeModal = null; // "shop" | "quest" | "save" | null
  let toastTimer = 0;
  let currentZone = "farm"; // "farm" | "mine"
  const zoneHooks = {
    isSolidMine: null,
    isSolidFarmExtra: null,
    renderMine: null,
    renderFarmStructures: null,
    renderFarmEntities: null,
    onCanvasClick: null,
  };

  const keys = {};
  const touchDir = { up: false, down: false, left: false, right: false };
  const analogInput = { x: 0, y: 0, active: false, pointerId: null };
  const particles = [];
  const floatingTexts = [];
  const raindrops = Array.from({ length: 80 }, () => ({
    x: Math.random() * COLS * TILE,
    y: Math.random() * ROWS * TILE,
    len: 10 + Math.random() * 8,
    speed: 380 + Math.random() * 140,
  }));
  const petals = Array.from({ length: 26 }, () => ({
    x: Math.random() * COLS * TILE,
    y: Math.random() * ROWS * TILE,
    r: 2.5 + Math.random() * 2,
    spd: 22 + Math.random() * 24,
    phase: Math.random() * Math.PI * 2,
  }));

  // =========================
  // 6. DOM REFERENCES
  // =========================
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const uiSeason = document.getElementById("ui-season");
  const uiDay = document.getElementById("ui-day");
  const uiTime = document.getElementById("ui-time");
  const uiWeather = document.getElementById("ui-weather");
  const uiGold = document.getElementById("ui-gold");
  const uiBasket = document.getElementById("ui-basket");
  const uiHpBar = document.getElementById("ui-hp-bar");
  const uiHpText = document.getElementById("ui-hp-text");
  const uiStaminaBar = document.getElementById("ui-stamina-bar");
  const uiStaminaText = document.getElementById("ui-stamina-text");
  const uiWaterBar = document.getElementById("ui-water-bar");
  const uiWaterText = document.getElementById("ui-water-text");
  const questDot = document.getElementById("quest-dot");
  const hotbarEl = document.getElementById("hotbar");
  const toastEl = document.getElementById("toast");
  const fadeOverlay = document.getElementById("fade-overlay");
  const fadeTitle = document.getElementById("fade-title");
  const fadeSub = document.getElementById("fade-sub");

  const shopModal = document.getElementById("shop-modal");
  const shopBody = document.getElementById("shop-body");
  const questModal = document.getElementById("quest-modal");
  const questList = document.getElementById("quest-list");
  const saveModal = document.getElementById("save-modal");
  const saveTextarea = document.getElementById("save-textarea");

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    toastTimer = 2.8;
  }

  function spawnParticles(wx, wy, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 30 + Math.random() * 85;
      particles.push({
        x: wx,
        y: wy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        size: 3 + Math.random() * 3,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
      });
    }
  }

  function spawnText(wx, wy, text, color = "#fff") {
    floatingTexts.push({ x: wx, y: wy, text, color, life: 1.05, maxLife: 1.05 });
  }

  // =========================
  // 7. COLLISION & TARGET AREA
  // =========================
  function inRect(tx, ty, rect) {
    return tx >= rect.x1 && tx <= rect.x2 && ty >= rect.y1 && ty <= rect.y2;
  }

  function isSolidTile(tx, ty) {
    if (currentZone === "farm" && tx === COLS - 1 && (ty === 4 || ty === 5)) return false;
    if (currentZone === "farm" && (tx === 8 || tx === 9) && ty === 2) return false;
    if (tx <= 0 || tx >= COLS - 1 || ty <= 0 || ty >= ROWS - 1) return true;
    if (currentZone === "mine") {
      return zoneHooks.isSolidMine ? zoneHooks.isSolidMine(tx, ty) : false;
    }
    if (inRect(tx, ty, HOUSE)) return true;
    if (tx === BIN.x && ty === BIN.y) return true;
    if (tx === QUEST_BOARD.x && ty === QUEST_BOARD.y) return true;
    if (inRect(tx, ty, MINE_GATE)) return true;
    if (tx === KITCHEN_SPOT.x && ty === KITCHEN_SPOT.y) return true;
    if (inRect(tx, ty, SHOP)) return true;
    if (inRect(tx, ty, COOP)) return true;
    if (inRect(tx, ty, POND)) return true;
    if (zoneHooks.isSolidFarmExtra && zoneHooks.isSolidFarmExtra(tx, ty)) return true;
    return false;
  }

  function canMoveTo(nx, ny) {
    const hw = 11;
    const hh = 8;
    const pts = [
      [nx - hw, ny - hh],
      [nx + hw, ny - hh],
      [nx - hw, ny + hh],
      [nx + hw, ny + hh],
    ];
    return pts.every(([px, py]) => !isSolidTile(Math.floor(px / TILE), Math.floor(py / TILE)));
  }

  function getFacingTile() {
    const cx = Math.floor(player.x / TILE);
    const cy = Math.floor(player.y / TILE);
    if (player.facing === "up") return { x: cx, y: cy - 1 };
    if (player.facing === "down") return { x: cx, y: cy + 1 };
    if (player.facing === "left") return { x: cx - 1, y: cy };
    return { x: cx + 1, y: cy };
  }

  function getToolArea(tx, ty, level) {
    if (level <= 1) return [{ x: tx, y: ty }];
    if (level === 2) {
      const tiles = [];
      for (let i = 0; i < 3; i++) {
        if (player.facing === "up") tiles.push({ x: tx, y: ty - i });
        else if (player.facing === "down") tiles.push({ x: tx, y: ty + i });
        else if (player.facing === "left") tiles.push({ x: tx - i, y: ty });
        else tiles.push({ x: tx + i, y: ty });
      }
      return tiles;
    }
    const tiles = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        tiles.push({ x: tx + dx, y: ty + dy });
      }
    }
    return tiles;
  }

  // =========================
  // 8. INTERAKSI GAMEPLAY
  // =========================
  function useStamina(cost) {
    if (state.stamina < cost) {
      AudioFX.error();
      showToast("Stamina habis! Tidur di pintu rumah untuk pulih.");
      return false;
    }
    state.stamina -= cost;
    return true;
  }

  function interactCoop(wx, wy) {
    if (state.coop.chickens <= 0) {
      showToast("Kandang kosong! Beli Ayam di Kios Pak Tani (tab Ternak).");
      openModal("shop", "coop");
      return;
    }

    // 1. Ambil telur jika tersedia
    if (state.coop.eggs > 0) {
      const space = getBasketMax() - getBasketTotal();
      if (space <= 0) {
        AudioFX.error();
        showToast("Keranjang penuh! Jual dulu di Shipping Bin.");
        return;
      }
      const take = Math.min(space, state.coop.eggs);
      state.coop.eggs -= take;
      state.basket.egg = (state.basket.egg || 0) + take;
      updateQuests("collect_egg", take);
      AudioFX.cluck();
      spawnParticles(wx, wy, "#fef08a", 12);
      spawnText(wx, wy - 12, `+${take} Telur`, "#fef08a");
      showToast(`Mengambil ${take} Telur Segar!`);
      saveState();
      updateHUD();
      return;
    }

    // 2. Beri makan ayam yang belum makan hari ini
    const hungry = state.coop.chickens - state.coop.fedCount;
    if (hungry > 0) {
      if (state.coop.feed <= 0) {
        AudioFX.error();
        showToast("Pakan ayam habis! Beli di Kios Pak Tani (tab Ternak).");
        return;
      }
      const feedNow = Math.min(hungry, state.coop.feed);
      state.coop.feed -= feedNow;
      state.coop.fedCount += feedNow;
      AudioFX.plant();
      spawnParticles(wx, wy, "#eab308", 10);
      spawnText(wx, wy - 12, `Pakan -${feedNow}`, "#fde047");
      showToast(`Memberi makan ${feedNow} ayam! Besok pagi mereka akan bertelur.`);
      saveState();
      updateHUD();
      return;
    }

    showToast(`Semua ${state.coop.chickens} ayam sudah kenyang hari ini! (Sisa pakan: ${state.coop.feed})`);
  }

  function interactTile(tx, ty) {
    if (isSleeping || activeModal) return;

    player.swingTimer = 0.18;
    const wx = (tx + 0.5) * TILE;
    const wy = (ty + 0.5) * TILE;

    // 1. Pintu Rumah -> Tidur
    if (tx === HOUSE.doorX && ty === HOUSE.doorY) {
      if (typeof enterHome === "function") enterHome();
      return;
    }

    // 2. Shipping Bin -> Jual semua isi keranjang
    if (tx === BIN.x && ty === BIN.y) {
      let totalGold = 0;
      let totalQty = 0;
      let qualityBonusGold = 0;
      let starCount = 0;
      for (const [id, qty] of Object.entries(state.basket)) {
        if (qty > 0 && ITEMS[id]) {
          const basePrice = getItemSellPrice(id);
          totalGold += qty * basePrice;
          totalQty += qty;
          const qObj = state.cropQuality && state.cropQuality[id];
          if (qObj) {
            const gCnt = Math.min(qty, qObj.gold || 0);
            const sCnt = Math.min(Math.max(0, qty - gCnt), qObj.silver || 0);
            qualityBonusGold += Math.round(gCnt * basePrice * 0.50) + Math.round(sCnt * basePrice * 0.25);
            starCount += gCnt + sCnt;
            qObj.gold = 0;
            qObj.silver = 0;
          }
          state.basket[id] = 0;
        }
      }
      totalGold += qualityBonusGold;
      if (totalQty === 0) {
        AudioFX.error();
        showToast("Keranjang panen masih kosong!");
      } else {
        state.gold += totalGold;
        updateQuests("sell_gold", totalGold);
        AudioFX.coin();
        spawnParticles(wx, wy, "#ffd866", 16);
        spawnText(wx, wy - 10, `+${totalGold}G`, "#ffd866");
        const { isFestival } = getSeasonInfo();
        showToast(`Menjual ${totalQty} hasil panen seharga ${totalGold}G${starCount > 0 ? ` (⭐ ${starCount} bonus kualitas +${qualityBonusGold}G!)` : ""}${isFestival ? " (Bonus Festival!)" : ""}`);
        saveState();
        updateHUD();
      }
      return;
    }

    // 3. Papan Misi
    if (tx === QUEST_BOARD.x && ty === QUEST_BOARD.y) {
      openModal("quest");
      return;
    }

    // 4. Kios Pak Tani
    if (inRect(tx, ty, SHOP)) {
      openModal("shop", activeShopTab);
      return;
    }

    // 5. Kandang Ayam
    if (inRect(tx, ty, COOP)) {
      interactCoop(wx, wy);
      return;
    }

    // 6. Kolam -> Mancing (jika pakai Pancing) atau Isi Air
    if (inRect(tx, ty, POND)) {
      const currentTool = HOTBAR_ITEMS[activeToolIndex];
      if (currentTool && currentTool.id === "rod") {
        startFishing(wx, wy);
        return;
      }
      state.water = getWaterMax();
      AudioFX.water();
      spawnParticles(wx, wy, "#60d5fa", 12);
      spawnText(wx, wy - 10, "Air Penuh!", "#60d5fa");
      showToast("Air penyiram penuh! Pilih 🎣 (tombol 9) di kolam untuk memancing.");
      saveState();
      updateHUD();
      return;
    }

    // 7. Lahan Kebun
    if (inRect(tx, ty, FARM_MAX) && !isPlotUnlocked(tx, ty)) {
      AudioFX.error();
      showToast("Lahan masih terkunci! Beli Perluasan Lahan di Kios Pak Tani.");
      return;
    }
    if (!isPlotUnlocked(tx, ty)) return;

    const plot = state.farm[`${tx},${ty}`];
    if (!plot) return;

    // Auto-panen jika tanaman sudah matang
    if (plot.crop && plot.growth >= CROPS[plot.crop].days) {
      if (getBasketTotal() >= getBasketMax()) {
        AudioFX.error();
        showToast("Keranjang penuh! Jual di Shipping Bin atau upgrade keranjang.");
        return;
      }
      const crop = CROPS[plot.crop];
      state.basket[crop.id] = (state.basket[crop.id] || 0) + 1;
      const qTier = typeof rollCropQuality === "function" ? rollCropQuality() : "normal";
      if (qTier !== "normal") {
        if (!state.cropQuality) state.cropQuality = {};
        if (!state.cropQuality[crop.id]) state.cropQuality[crop.id] = { silver: 0, gold: 0 };
        state.cropQuality[crop.id][qTier] = (state.cropQuality[crop.id][qTier] || 0) + 1;
      }
      updateQuests("harvest_any", 1); gainSkillXp("farming", 10);
      updateQuests("harvest_crop", 1, crop.id);
      AudioFX.harvest();
      spawnParticles(wx, wy, qTier === "gold" ? "#facc15" : qTier === "silver" ? "#e2e8f0" : crop.color, qTier === "normal" ? 12 : 18);
      const qBadge = qTier === "gold" ? " 🌟EMAS" : qTier === "silver" ? " ⭐PERAK" : "";
      spawnText(wx, wy - 8, `+1 ${crop.name}${qBadge}`, qTier === "gold" ? "#fde047" : qTier === "silver" ? "#e2e8f0" : "#a7f3d0");

      if (crop.regrow) {
        plot.growth = crop.days - 2;
        showToast(`Panen ${crop.name}! Akan berbuah lagi 2 hari lagi.`);
      } else {
        plot.crop = null;
        plot.growth = 0;
      }
      saveState();
      updateHUD();
      return;
    }

    const tool = HOTBAR_ITEMS[activeToolIndex];

    if (tool.id === "hoe") {
      const area = getToolArea(tx, ty, state.upgrades.hoe)
        .filter((p) => isPlotUnlocked(p.x, p.y))
        .map((p) => ({ ...p, plot: state.farm[`${p.x},${p.y}`] }))
        .filter((p) => p.plot && !p.plot.tilled);

      if (area.length === 0) return;
      const stamCost = state.upgrades.hoe === 1 ? 4 : state.upgrades.hoe === 2 ? 6 : 9;
      if (!useStamina(stamCost)) return;

      for (const item of area) {
        item.plot.tilled = true;
        if (state.weather === "rain") item.plot.watered = true;
        spawnParticles((item.x + 0.5) * TILE, (item.y + 0.5) * TILE, "#8b5a2b", 6);
      }
      AudioFX.hoe();
      spawnText(wx, wy - 8, `-${stamCost}⚡`, "#fca5a5");
    } else if (tool.id === "water") {
      const area = getToolArea(tx, ty, state.upgrades.water)
        .filter((p) => isPlotUnlocked(p.x, p.y))
        .map((p) => ({ ...p, plot: state.farm[`${p.x},${p.y}`] }))
        .filter((p) => p.plot && p.plot.tilled && !p.plot.watered);

      if (area.length === 0) {
        if (!plot.tilled) {
          showToast("Cangkul tanahnya dulu!");
          AudioFX.error();
        }
        return;
      }
      if (state.water <= 0) {
        AudioFX.error();
        showToast("Air habis! Isi ulang di kolam kanan bawah.");
        return;
      }
      const waterUse = Math.min(state.water, area.length);
      const stamCost = state.upgrades.water === 1 ? 2 : state.upgrades.water === 2 ? 4 : 6;
      if (!useStamina(stamCost)) return;

      for (let i = 0; i < waterUse; i++) {
        const item = area[i];
        item.plot.watered = true;
        spawnParticles((item.x + 0.5) * TILE, (item.y + 0.5) * TILE, "#38bdf8", 7);
      }
      state.water -= waterUse;
      AudioFX.water();
    } else if (tool.seed) {
      const crop = CROPS[tool.seed];
      if (!plot.tilled) {
        showToast("Cangkul tanahnya dulu sebelum menanam!");
        AudioFX.error();
        return;
      }
      if (plot.crop) {
        showToast("Petak ini sudah ada tanamannya.");
        return;
      }
      if ((state.seeds[crop.id] || 0) <= 0) {
        AudioFX.error();
        showToast(`Bibit ${crop.name} habis! Beli di Kios Pak Tani.`);
        return;
      }
      state.seeds[crop.id] -= 1;
      plot.crop = crop.id;
      plot.growth = 0;
      AudioFX.plant();
      spawnParticles(wx, wy, "#86efac", 8);
      renderHotbar();
    }

    saveState();
    updateHUD();
  }

  function startSleep(reason) {
    if (isSleeping) return;
    isSleeping = true;
    AudioFX.sleep();

    state.day += 1;
    state.minutes = 360; // 06:00
    state.hp = getMaxHp();
    state.stamina = MAX_STAMINA;
    state.npc.talkedToday = false;
    state.npc.giftedToday = false;
    if (state.villageSocial) {
      for (const vid of ["sari", "bima", "lani"]) {
        if (state.villageSocial[vid]) {
          state.villageSocial[vid].talkedToday = false;
          state.villageSocial[vid].giftedToday = false;
        }
      }
    }
    if (typeof spawnDailyForage === "function") spawnDailyForage(true);

    const { season, dayInSeason, isFestival } = getSeasonInfo();
    state.weather = isFestival ? "sunny" : Math.random() < 0.26 ? "rain" : "sunny";

    // Pertumbuhan tanaman
    for (const plot of Object.values(state.farm)) {
      if (plot.crop && plot.watered) {
        plot.growth += 1;
      }
      plot.watered = state.weather === "rain" && plot.tilled;
    }

    // Produksi telur ayam
    if (state.coop.fedCount > 0) {
      state.coop.eggs = Math.min(12, state.coop.eggs + state.coop.fedCount);
      state.coop.fedCount = 0;
    }
    // Produksi susu sapi perah
    if (state.barn && state.barn.fedCount > 0) {
      state.barn.milk = Math.min(9, (state.barn.milk || 0) + state.barn.fedCount);
      state.barn.fedCount = 0;
    }
    state.hp = getMaxHp();

    // Bonus Sahabat (5 Hati) di Hari Festival
    let festivalGiftMsg = "";
    if (isFestival && getNpcHearts() >= 5) {
      const seasonCrop = Object.values(CROPS).find((c) => c.season === season.id);
      if (seasonCrop) {
        state.seeds[seasonCrop.id] = (state.seeds[seasonCrop.id] || 0) + 2;
        festivalGiftMsg = ` Pak Tani mengirim hadiah +2 Bibit ${seasonCrop.name}!`;
      }
    }

    if (currentZone === "home") {
      player.x = 3.5 * TILE;
      player.y = 3.5 * TILE;
      player.facing = "right";
      if (typeof cam !== "undefined") {
        cam.x = 0;
        cam.y = 0;
      }
    } else {
      player.x = 2.5 * TILE;
      player.y = 4.4 * TILE;
      player.facing = "down";
    }

    fadeTitle.textContent = `${season.icon} ${season.name} — Hari ${dayInSeason}/7`;
    if (isFestival) {
      fadeSub.textContent = `🎉 Selamat ${season.festivalName}! Semua hasil panen dijual +50% hari ini.${festivalGiftMsg}`;
    } else if (state.weather === "rain") {
      fadeSub.textContent = "🌧️ Hari ini hujan! Semua lahan otomatis tersiram.";
    } else {
      fadeSub.textContent = `☀️ ${reason}`;
    }
    fadeOverlay.classList.remove("hidden");

    saveState();
    updateHUD();
    renderHotbar();

    setTimeout(() => {
      fadeOverlay.classList.add("hidden");
      isSleeping = false;
    }, 1700);
  }

  // =========================
  // 9. MODALS (TOKO, MISI, SAVE)
  // =========================
  function openModal(type, subTab = null) {
    activeModal = type;
    shopModal.classList.add("hidden");
    questModal.classList.add("hidden");
    saveModal.classList.add("hidden");

    if (type === "shop") {
      if (subTab) activeShopTab = subTab;
      renderShop();
      shopModal.classList.remove("hidden");
    } else if (type === "quest") {
      renderQuests();
      questModal.classList.remove("hidden");
    } else if (type === "save") {
      saveTextarea.value = JSON.stringify(state);
      saveModal.classList.remove("hidden");
    }
  }

  function closeModals() {
    activeModal = null;
    shopModal.classList.add("hidden");
    questModal.classList.add("hidden");
    saveModal.classList.add("hidden");
  }

  function renderShop() {
    document.querySelectorAll("#shop-tabs .tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === activeShopTab);
    });

    const { season, isFestival } = getSeasonInfo();
    const discPct = Math.round(getShopDiscount() * 100);
    shopBody.innerHTML = "";

    if (activeShopTab === "seeds") {
      const note = document.createElement("p");
      note.className = "modal-sub";
      note.textContent = `Musim ${season.name}: tanaman bertanda ⭐ mendapat bonus harga jual +30%!${discPct ? ` (Diskon Hati -${discPct}%)` : ""}`;
      shopBody.appendChild(note);

      const list = document.createElement("div");
      list.className = "item-list";
      Object.values(CROPS).forEach((crop) => {
        const price = discountedPrice(crop.cost);
        const inSeason = crop.season === season.id;
        const sellNow = getItemSellPrice(crop.id);
        const row = document.createElement("div");
        row.className = "list-row";
        row.innerHTML = `
          <div class="list-info">
            <strong>${crop.icon} ${crop.name} (Stok: ${state.seeds[crop.id] || 0})
              ${inSeason ? '<span class="tag bonus">⭐ Musim Ini</span>' : ""}
              ${crop.regrow ? '<span class="tag">Regrow</span>' : ""}
            </strong>
            <small>Tumbuh ${crop.days} hr • Jual skrg ${sellNow}G</small>
          </div>
          <button class="action-btn" ${state.gold < price ? "disabled" : ""}>Beli ${price}G</button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          if (state.gold < price) return;
          state.gold -= price;
          state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
          AudioFX.coin();
          saveState();
          updateHUD();
          renderHotbar();
          renderShop();
        });
        list.appendChild(row);
      });
      shopBody.appendChild(list);
    } else if (activeShopTab === "coop") {
      const chickPrice = discountedPrice(CHICKEN_PRICE);
      const feed1 = discountedPrice(FEED_PRICE);
      const feed5 = discountedPrice(FEED_PRICE * 5);
      const list = document.createElement("div");
      list.className = "item-list";

      const info = document.createElement("p");
      info.className = "modal-sub";
      info.textContent = `Ayam: ${state.coop.chickens}/${MAX_CHICKENS} (Telur: ${state.coop.eggs}) • Sapi: ${state.barn.cows}/${MAX_COWS} (Susu: ${state.barn.milk}) • Pakan: ${state.coop.feed}`;
      shopBody.appendChild(info);

      // Beli Ayam
      const r1 = document.createElement("div");
      r1.className = "list-row";
      const fullChick = state.coop.chickens >= MAX_CHICKENS;
      r1.innerHTML = `
        <div class="list-info">
          <strong>🐔 Ayam Petelur (${state.coop.chickens}/${MAX_CHICKENS})</strong>
          <small>Beri makan tiap hari di kandang untuk 1 Telur (${getItemSellPrice("egg")}G)</small>
        </div>
        <button class="action-btn" ${fullChick || state.gold < chickPrice ? "disabled" : ""}>${fullChick ? "Penuh" : `Beli ${chickPrice}G`}</button>
      `;
      r1.querySelector("button").addEventListener("click", () => {
        if (fullChick || state.gold < chickPrice) return;
        state.gold -= chickPrice;
        state.coop.chickens += 1;
        AudioFX.upgrade();
        saveState();
        updateHUD();
        renderShop();
      });
      list.appendChild(r1);

      // Beli Sapi Perah
      const cowPrice = discountedPrice(COW_PRICE);
      const fullCow = (state.barn.cows || 0) >= MAX_COWS;
      const rCow = document.createElement("div");
      rCow.className = "list-row";
      rCow.innerHTML = `
        <div class="list-info">
          <strong>🐄 Sapi Perah (${state.barn.cows || 0}/${MAX_COWS})</strong>
          <small>Merumput di Padang Sapi selatan. Beri pakan tiap hari untuk 🥛 Susu Segar (${getItemSellPrice("milk")}G / olah jadi 🧀 Keju ${getItemSellPrice("cheese")}G)</small>
        </div>
        <button class="action-btn" ${fullCow || state.gold < cowPrice ? "disabled" : ""}>${fullCow ? "Penuh" : `Beli ${cowPrice}G`}</button>
      `;
      rCow.querySelector("button").addEventListener("click", () => {
        if (fullCow || state.gold < cowPrice) return;
        state.gold -= cowPrice;
        state.barn.cows = (state.barn.cows || 0) + 1;
        AudioFX.upgrade();
        saveState();
        updateHUD();
        renderShop();
        showToast("🐄 Sapi Perah baru hadir di Padang Sapi bagian selatan!");
      });
      list.appendChild(rCow);

      // Beli Pakan x1
      const r2 = document.createElement("div");
      r2.className = "list-row";
      r2.innerHTML = `
        <div class="list-info">
          <strong>🌾 Pakan Ayam x1 (Stok: ${state.coop.feed})</strong>
          <small>1 pakan cukup untuk 1 ayam per hari</small>
        </div>
        <button class="action-btn" ${state.gold < feed1 ? "disabled" : ""}>Beli ${feed1}G</button>
      `;
      r2.querySelector("button").addEventListener("click", () => {
        if (state.gold < feed1) return;
        state.gold -= feed1;
        state.coop.feed += 1;
        AudioFX.coin();
        saveState();
        updateHUD();
        renderShop();
      });
      list.appendChild(r2);

      // Beli Pakan x5
      const r3 = document.createElement("div");
      r3.className = "list-row";
      r3.innerHTML = `
        <div class="list-info">
          <strong>🌾 Paket Pakan x5</strong>
          <small>Praktis untuk stok kandang beberapa hari</small>
        </div>
        <button class="action-btn" ${state.gold < feed5 ? "disabled" : ""}>Beli ${feed5}G</button>
      `;
      r3.querySelector("button").addEventListener("click", () => {
        if (state.gold < feed5) return;
        state.gold -= feed5;
        state.coop.feed += 5;
        AudioFX.coin();
        saveState();
        updateHUD();
        renderShop();
      });
      list.appendChild(r3);

      shopBody.appendChild(list);
    } else if (activeShopTab === "upgrades") {
      const list = document.createElement("div");
      list.className = "item-list";

      const upgradeDefs = [
        {
          key: "hoe",
          icon: "⛏️",
          name: "Upgrade Cangkul",
          lv: state.upgrades.hoe,
          max: 3,
          costs: [0, 480, 1250],
          descs: ["1 petak", "Area 1×3 ke depan (hemat waktu)", "Area 3×3 sekaligus!"],
        },
        {
          key: "water",
          icon: "🚿",
          name: "Upgrade Penyiram",
          lv: state.upgrades.water,
          max: 3,
          costs: [0, 480, 1250],
          descs: ["1 petak, 12 air", "Area 1×3, kapasitas 24 air", "Area 3×3, kapasitas 40 air!"],
        },
        {
          key: "basket",
          icon: "🧺",
          name: "Upgrade Keranjang",
          lv: state.upgrades.basket,
          max: 3,
          costs: [0, 400, 1050],
          descs: ["12 item", "Kapasitas 25 item panen", "Kapasitas 50 item panen!"],
        },
        {
          key: "farm",
          icon: "🌾",
          name: "Perluas Lahan Kebun",
          lv: state.upgrades.farm,
          max: 1,
          costs: [850],
          descs: ["Buka 18 petak baru (total 50 petak kebun!)"],
        },
      ];

      upgradeDefs.forEach((u) => {
        const isMax = u.lv >= u.max;
        const nextCost = isMax ? 0 : discountedPrice(u.key === "farm" ? u.costs[0] : u.costs[u.lv]);
        const nextDesc = u.key === "farm" ? u.descs[0] : u.descs[Math.min(u.max - 1, u.lv)];

        const row = document.createElement("div");
        row.className = "list-row";
        row.innerHTML = `
          <div class="list-info">
            <strong>${u.icon} ${u.name} ${u.key === "farm" ? (isMax ? "(Terbuka)" : "") : `(Lv.${u.lv}/${u.max})`}</strong>
            <small>${isMax ? "Sudah level maksimal!" : `Berikutnya: ${nextDesc}`}</small>
          </div>
          <button class="action-btn green" ${isMax || state.gold < nextCost ? "disabled" : ""}>${isMax ? "MAX" : `${nextCost}G`}</button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          if (isMax || state.gold < nextCost) return;
          state.gold -= nextCost;
          state.upgrades[u.key] += 1;
          if (u.key === "water") state.water = getWaterMax();
          AudioFX.upgrade();
          saveState();
          updateHUD();
          renderHotbar();
          renderShop();
          showToast(`${u.name} berhasil ditingkatkan!`);
        });
        list.appendChild(row);
      });
      shopBody.appendChild(list);
    } else if (activeShopTab === "npc") {
      const hearts = getNpcHearts();
      const heartIcons = "❤️".repeat(hearts) + "🤍".repeat(5 - hearts);

      let line = `"Halo nak! Musim ${season.name} ini cuaca bagus untuk berkebun."`;
      if (isFestival) {
        line = `"Selamat ${season.festivalName}! Hari ini harga jual di Shipping Bin naik +50%!"`;
      } else if (state.weather === "rain") {
        line = `"Hujan deras ya hari ini. Baguslah, kamu tidak perlu capek menyiram kebun!"`;
      } else if (hearts >= 5) {
        line = `"Kamu sudah seperti keluarga sendiri! Nikmati diskon 20% dan hadiah bibit tiap Festival."`;
      } else if (hearts >= 3) {
        line = `"Kebunmu makin maju! Aku kasih diskon 12% khusus untuk pelanggan setia."`;
      }

      const card = document.createElement("div");
      card.className = "npc-card";
      card.innerHTML = `
        <div class="npc-header">
          <strong>👨‍🌾 Pak Tani (${state.npc.points}/100 Poin)</strong>
          <span class="npc-hearts">${heartIcons}</span>
        </div>
        <p class="npc-dialogue">${line}</p>
        <small style="color:var(--muted);display:block;margin-bottom:8px;">
          Bonus Relasi: 1❤️ Diskon 5% • 3❤️ Diskon 12% • 5❤️ Diskon 20% + Hadiah Festival
        </small>
        <button id="btn-npc-talk" class="action-btn secondary" ${state.npc.talkedToday ? "disabled" : ""}>
          ${state.npc.talkedToday ? "Sudah Ngobrol Hari Ini" : "💬 Sapa Pak Tani (+5 Poin)"}
        </button>
      `;
      card.querySelector("#btn-npc-talk").addEventListener("click", () => {
        if (state.npc.talkedToday) return;
        state.npc.talkedToday = true;
        state.npc.points = Math.min(100, state.npc.points + 5);
        AudioFX.harvest();
        saveState();
        renderShop();
        showToast("Pak Tani senang kamu menyapanya! (+5 Poin)");
      });
      shopBody.appendChild(card);

      // Hadiah dari keranjang
      const giftBox = document.createElement("div");
      giftBox.className = "npc-card";
      giftBox.innerHTML = `
        <strong>🎁 Beri Hadiah (1× per hari)</strong>
        <small style="color:var(--muted);display:block;margin-top:2px;">
          Favorit Pak Tani: 🥚 Telur, 🍓 Stroberi, 🎃 Labu Emas (+22 Poin${isFestival ? " ×2 Festival!" : ""})
        </small>
        <div class="gift-grid" id="gift-grid"></div>
      `;
      const giftGrid = giftBox.querySelector("#gift-grid");
      const owned = Object.entries(state.basket).filter(([, qty]) => qty > 0);

      if (state.npc.giftedToday) {
        giftGrid.innerHTML = `<small style="color:var(--muted)">Kamu sudah memberi hadiah hari ini. Kembali lagi besok!</small>`;
      } else if (owned.length === 0) {
        giftGrid.innerHTML = `<small style="color:var(--muted)">Keranjangmu kosong. Panen tanaman atau ambil telur dulu!</small>`;
      } else {
        owned.forEach(([id, qty]) => {
          const item = ITEMS[id];
          const isFav = ["egg", "strawberry", "pumpkin"].includes(id);
          const btn = document.createElement("button");
          btn.className = `action-btn ${isFav ? "green" : ""}`;
          btn.textContent = `${item.icon} ${item.name} (${qty})`;
          btn.addEventListener("click", () => {
            state.basket[id] -= 1;
            state.npc.giftedToday = true;
            const gain = (isFav ? 22 : 12) * (isFestival ? 2 : 1);
            state.npc.points = Math.min(100, state.npc.points + gain);
            updateQuests("gift_npc", 1);
            AudioFX.upgrade();
            saveState();
            updateHUD();
            renderShop();
            showToast(`Pak Tani ${isFav ? "sangat menyukai" : "menyukai"} ${item.name}! (+${gain} Poin)`);
          });
          giftGrid.appendChild(btn);
        });
      }
      shopBody.appendChild(giftBox);
    }
  }

  function renderQuests() {
    questList.innerHTML = "";
    state.quests.forEach((q, idx) => {
      const done = q.progress >= q.target;
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>${done ? "✅" : "📌"} ${q.title} (${q.progress}/${q.target})</strong>
          <small>${q.desc} • Hadiah: ${q.rewardGold}G &amp; +${q.rewardPts} ❤️ Pak Tani</small>
        </div>
        <button class="action-btn ${done ? "green" : ""}" ${done ? "" : "disabled"}>
          ${done ? "Klaim!" : "Berjalan"}
        </button>
      `;
      if (done) {
        row.querySelector("button").addEventListener("click", () => {
          state.gold += q.rewardGold;
          state.npc.points = Math.min(100, state.npc.points + q.rewardPts);
          state.quests[idx] = makeQuestFromIndex(state.nextQuestIdx, Date.now() + idx);
          state.nextQuestIdx += 1;
          AudioFX.upgrade();
          saveState();
          updateHUD();
          renderQuests();
          showToast(`Misi selesai! +${q.rewardGold}G & +${q.rewardPts} Poin Pak Tani!`);
        });
      }
      questList.appendChild(row);
    });
  }

  // =========================
  // 10. HUD & HOTBAR RENDER
  // =========================
  function formatTime(mins) {
    const h = Math.floor(mins / 60);
    const m = Math.floor((mins % 60) / 10) * 10;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function updateQuestIndicator() {
    questDot.classList.toggle("hidden", !hasClaimableQuest());
  }

  function updateHUD() {
    const { season, dayInSeason, isFestival } = getSeasonInfo();
    uiSeason.textContent = isFestival ? `🎉 ${season.festivalName}` : `${season.icon} ${season.name}`;
    uiSeason.classList.toggle("festival", isFestival);
    uiDay.textContent = dayInSeason;
    uiTime.textContent = formatTime(state.minutes);
    uiWeather.textContent = state.weather === "rain" ? "🌧️ Hujan" : "☀️ Cerah";
    uiGold.textContent = state.gold;
    uiBasket.textContent = `${getBasketTotal()}/${getBasketMax()}`;

    const hpVal = typeof state.hp === "number" ? state.hp : MAX_HP;
    const maxHp = getMaxHp();
    const hpPct = Math.max(0, Math.min(100, (hpVal / maxHp) * 100));
    if (uiHpBar) uiHpBar.style.width = `${hpPct}%`;
    if (uiHpText) uiHpText.textContent = Math.ceil(hpVal);

    const stamPct = Math.max(0, Math.min(100, (state.stamina / MAX_STAMINA) * 100));
    uiStaminaBar.style.width = `${stamPct}%`;
    uiStaminaText.textContent = Math.ceil(state.stamina);

    const wMax = getWaterMax();
    uiWaterBar.style.width = `${Math.min(100, (state.water / wMax) * 100)}%`;
    uiWaterText.textContent = `${state.water}/${wMax}`;

    updateQuestIndicator();
  }

  function renderHotbar() {
    hotbarEl.innerHTML = "";
    HOTBAR_ITEMS.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.className = `slot ${idx === activeToolIndex ? "active" : ""}`;
      const qtyHtml = item.seed ? `<span class="slot-qty">${state.seeds[item.seed] || 0}</span>` : "";
      const lvHtml =
        item.id === "hoe"
          ? `<span class="slot-lv">L${state.upgrades.hoe}</span>`
          : item.id === "water"
          ? `<span class="slot-lv">L${state.upgrades.water}</span>`
          : item.id === "sword"
          ? `<span class="slot-lv">L${state.upgrades.sword || 1}</span>`
          : "";
      const keyLabel = idx === 9 ? "0" : String(idx + 1);
      btn.innerHTML = `
        <span class="slot-key">${keyLabel}</span>
        ${lvHtml}
        <span class="slot-icon">${renderPixelIcon(item.seed || item.id, "px-icon-slot", item.icon, item.label)}</span>
        <span class="slot-label">${item.label}</span>
        ${qtyHtml}
      `;
      btn.addEventListener("click", () => {
        activeToolIndex = idx;
        renderHotbar();
      });
      hotbarEl.appendChild(btn);
    });
  }

  // =========================
  // 11. SIMULATION LOOP (UPDATE)
  // =========================
  function update(dt) {
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.add("hidden");
    }

    // Animasi ayam di kandang tetap jalan halus
    for (let i = 0; i < state.coop.chickens; i++) {
      const b = coopBirds[i];
      b.timer -= dt;
      if (b.timer <= 0) {
        b.timer = 1.2 + Math.random() * 2;
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() < 0.35 ? 0 : 18;
        b.vx = Math.cos(ang) * spd;
        b.vy = Math.sin(ang) * spd;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const minX = COOP.x1 * TILE + 14;
      const maxX = (COOP.x2 + 1) * TILE - 14;
      const minY = (COOP.y1 + 1.45) * TILE;
      const maxY = (COOP.y2 + 1) * TILE - 12;
      if (b.x < minX || b.x > maxX) b.vx *= -1;
      if (b.y < minY || b.y > maxY) b.vy *= -1;
      b.x = Math.max(minX, Math.min(maxX, b.x));
      b.y = Math.max(minY, Math.min(maxY, b.y));
    }

    if (isSleeping || activeModal) return;

    // Jam berjalan (5 menit in-game per 1 detik)
    if (state.minutes < 23 * 60 + 59) {
      state.minutes = Math.min(23 * 60 + 59, state.minutes + dt * 5);
    } else if (typeof lateNightWarnedDay !== "undefined" && lateNightWarnedDay !== state.day) {
      lateNightWarnedDay = state.day;
      showToast("🌙 Sudah larut malam! Masuk ke rumah dan tidur di 🛏️ Kasur untuk ganti hari.");
    }
    uiTime.textContent = formatTime(state.minutes);

    // Gerakan Pemain (Keyboard + Analog Sentuh 360°)
    let kx = 0;
    let ky = 0;
    if (keys["KeyW"] || keys["ArrowUp"] || touchDir.up) ky -= 1;
    if (keys["KeyS"] || keys["ArrowDown"] || touchDir.down) ky += 1;
    if (keys["KeyA"] || keys["ArrowLeft"] || touchDir.left) kx -= 1;
    if (keys["KeyD"] || keys["ArrowRight"] || touchDir.right) kx += 1;
    if (kx !== 0 || ky !== 0) {
      const kLen = Math.hypot(kx, ky);
      kx /= kLen;
      ky /= kLen;
    }

    let dx = kx + analogInput.x;
    let dy = ky + analogInput.y;
    const len = Math.hypot(dx, dy);

    player.moving = len > 0.001;
    if (player.moving) {
      if (len > 1) {
        dx /= len;
        dy /= len;
      }

      if (Math.abs(dx) > Math.abs(dy)) {
        player.facing = dx > 0 ? "right" : "left";
      } else {
        player.facing = dy > 0 ? "down" : "up";
      }

      const bootMult = state.gear && state.gear.wind_boots ? 1.25 : 1;
      const nx = player.x + dx * player.speed * bootMult * dt;
      const ny = player.y + dy * player.speed * bootMult * dt;
      if (canMoveTo(nx, player.y)) player.x = nx;
      if (canMoveTo(player.x, ny)) player.y = ny;

      player.walkTimer += dt * 10 * Math.max(0.45, Math.min(1, len));
    } else {
      player.walkTimer = 0;
    }

    if (player.swingTimer > 0) player.swingTimer -= dt;

    // Partikel
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Floating Text
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i];
      t.y -= 28 * dt;
      t.life -= dt;
      if (t.life <= 0) floatingTexts.splice(i, 1);
    }

    // Hujan / Kelopak Festival
    if (state.weather === "rain") {
      for (const r of raindrops) {
        r.y += r.speed * dt;
        r.x -= 60 * dt;
        if (r.y > ROWS * TILE) {
          r.y = -10;
          r.x = Math.random() * COLS * TILE;
        }
        if (r.x < 0) r.x += COLS * TILE;
      }
    } else {
      const { season, isFestival } = getSeasonInfo();
      if (isFestival || season.id === "autumn") {
        for (const p of petals) {
          p.y += p.spd * dt;
          p.x += Math.sin(p.y * 0.02 + p.phase) * 18 * dt;
          if (p.y > ROWS * TILE) {
            p.y = -8;
            p.x = Math.random() * COLS * TILE;
          }
        }
      }
    }
  }

  // =========================
  // 12. CANVAS RENDERER (16-BIT PIXEL ART & COZY TEXTURES)
  // =========================
  const SPRITE_MANIFEST = {
    house: "assets/house.png",
    shop: "assets/shop.png",
    coop: "assets/coop.png",
    mine_gate: "assets/mine_gate.png",
    shipping_bin: "assets/shipping_bin.png",
    tree: "assets/tree.png",
    tree_spring: "assets/tree_spring.png",
    tree_autumn: "assets/tree_autumn.png",
    player: "assets/player.png",
    player_up: "assets/player_up.png",
    player_right: "assets/player_right.png",
    player_left: "assets/player_left.png",
    npc_darma: "assets/npc_darma.png",
    npc_merchant: "assets/npc_merchant.png",
    chicken: "assets/chicken.png",
    tool_hoe: "assets/items/hoe.png",
    tool_water: "assets/items/water.png",
    tool_rod: "assets/items/rod.png",
    tool_sword: "assets/items/sword.png",
    slime: "assets/slime.png",
    boss_slime: "assets/boss_slime.png",
    boss_golem: "assets/boss_golem.png",
    cow: "assets/cow.png",
    npc_sari: "assets/npc_sari.png",
    npc_bima: "assets/npc_bima.png",
    npc_lani: "assets/npc_lani.png",
    bakery: "assets/bakery.png",
    smithy: "assets/smithy.png",
    fountain: "assets/fountain.png",
    npc_sari_right: "assets/npc_sari_right.png",
    npc_sari_left: "assets/npc_sari_left.png",
    npc_bima_right: "assets/npc_bima_right.png",
    npc_bima_left: "assets/npc_bima_left.png",
    npc_lani_right: "assets/npc_lani_right.png",
    npc_lani_left: "assets/npc_lani_left.png",
    cheese_press: "assets/cheese_press.png",
    jam_maker: "assets/jam_maker.png",
    auto_cropper: "assets/auto_cropper.png",
    notice_board: "assets/notice_board.png",
    statue: "assets/statue.png",
  };
  const SPRITES = {};
  for (const [k, src] of Object.entries(SPRITE_MANIFEST)) {
    const img = new Image();
    img.src = src;
    SPRITES[k] = img;
  }

  function spriteReady(key) {
    const im = SPRITES[key];
    return im && im.complete && im.naturalWidth > 0 ? im : null;
  }

  const cameraShake = { time: 0, maxTime: 0.01, mag: 0 };
  function triggerShake(mag = 4, dur = 0.14) {
    if (mag >= cameraShake.mag || cameraShake.time <= 0) {
      cameraShake.mag = mag;
      cameraShake.time = dur;
      cameraShake.maxTime = dur;
    }
  }

  function drawWorldLabel(cx, cy, text, bg = "rgba(38, 24, 15, 0.88)") {
    ctx.save();
    ctx.font = "bold 11px 'Fredoka', 'Segoe UI', sans-serif";
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = bg;
    ctx.strokeStyle = "rgba(240, 192, 90, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 11, w, 17, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff7e0";
    ctx.textAlign = "center";
    ctx.fillText(text, cx, cy + 1.5);
    ctx.restore();
  }

  function drawCobblePathRect(x, y, w, h) {
    ctx.fillStyle = "#bda073";
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(116, 84, 48, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Batu jalan setapak bergaya 16-bit
    const step = 18;
    for (let py = y + 4; py < y + h - 8; py += 14) {
      for (let px = x + 4; px < x + w - 10; px += step) {
        const hash = (Math.floor(px * 3 + py * 7) % 5);
        const ox = (Math.floor(py / 14) % 2) * 7;
        const sx = Math.min(x + w - 14, px + ox);
        ctx.fillStyle = hash === 0 ? "#d9c198" : hash === 1 ? "#c9ae82" : "#cfb68c";
        ctx.beginPath();
        ctx.roundRect(sx, py, 13, 9, 3);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 248, 224, 0.25)";
        ctx.fillRect(sx + 2, py + 1, 7, 2);
      }
    }
  }

  function drawTerrain(timeSec) {
    const { season } = getSeasonInfo();
    const treeKey = season.id === "autumn" ? "tree_autumn" : season.id === "spring" ? "tree_spring" : "tree";
    const treeImg = spriteReady(treeKey) || spriteReady("tree");

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * TILE;
        const py = y * TILE;
        ctx.fillStyle = (x + y) % 2 === 0 ? season.grassA : season.grassB;
        ctx.fillRect(px, py, TILE, TILE);

        // Tekstur rumput halus & bunga liar musiman
        const h = (x * 17 + y * 31) % 19;
        if (h < 5) {
          ctx.fillStyle = season.tuft;
          ctx.fillRect(px + 9 + (h * 5) % 14, py + 12 + (h * 7) % 16, 3, 6);
          ctx.fillRect(px + 14 + (h * 5) % 14, py + 15 + (h * 7) % 16, 3, 4);
        } else if (h === 7 && x > 0 && x < COLS - 1 && y > 3 && y < ROWS - 1) {
          const fx = px + 14 + ((x * 7) % 18);
          const fy = py + 14 + ((y * 11) % 18);
          ctx.fillStyle = season.id === "spring" ? "#ffd1e6" : season.id === "summer" ? "#fff07c" : "#f6ad55";
          ctx.fillRect(fx, fy, 4, 4);
          ctx.fillStyle = "#fff8dc";
          ctx.fillRect(fx + 1, fy + 1, 2, 2);
        } else if (h === 12) {
          ctx.fillStyle = "rgba(255,255,255,0.08)";
          ctx.fillRect(px + 20, py + 26, 4, 3);
        }
      }
    }

    // Jalan setapak berbatu utama
    drawCobblePathRect(2 * TILE, 4 * TILE + 8, 13.5 * TILE, 32);
    drawCobblePathRect(5 * TILE + 8, 4 * TILE + 8, 32, 2 * TILE);
    drawCobblePathRect(8 * TILE + 8, 3 * TILE, 32, 1.4 * TILE);

    // Kolam air 16-bit (gradasi kedalaman, batu tepi, teratai & kilau)
    const px = POND.x1 * TILE;
    const py = POND.y1 * TILE;
    const pw = (POND.x2 - POND.x1 + 1) * TILE;
    const ph = (POND.y2 - POND.y1 + 1) * TILE;

    // Pinggiran pasir & batu alami
    ctx.fillStyle = "#a38d68";
    ctx.beginPath();
    ctx.roundRect(px - 6, py - 6, pw + 12, ph + 12, 20);
    ctx.fill();
    ctx.fillStyle = "#c9b38b";
    ctx.beginPath();
    ctx.roundRect(px - 3, py - 3, pw + 6, ph + 6, 17);
    ctx.fill();

    const waterGrad = ctx.createRadialGradient(px + pw * 0.45, py + ph * 0.4, 14, px + pw * 0.5, py + ph * 0.5, pw * 0.7);
    waterGrad.addColorStop(0, "#38a3d1");
    waterGrad.addColorStop(0.65, "#2579b8");
    waterGrad.addColorStop(1, "#1a568a");
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 14);
    ctx.fill();

    // Garis tepi air dangkal
    ctx.strokeStyle = "rgba(186, 236, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px + 3, py + 3, pw - 6, ph - 6, 12);
    ctx.stroke();

    // Batu-batu kecil di sudut kolam
    const pondStones = [
      [px - 1, py + 8, 9, 6],
      [px + pw - 6, py + 12, 10, 7],
      [px + 8, py + ph - 5, 11, 6],
      [px + pw - 14, py + ph - 4, 9, 6],
    ];
    for (const [sx, sy, rw, rh] of pondStones) {
      ctx.fillStyle = "#6e7278";
      ctx.beginPath();
      ctx.ellipse(sx, sy, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9ca3af";
      ctx.beginPath();
      ctx.ellipse(sx - 2, sy - 2, rw * 0.55, rh * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Riak air & daun teratai + bunga lotus
    ctx.strokeStyle = "rgba(255,255,255,0.38)";
    ctx.lineWidth = 2;
    const ripple = Math.sin(timeSec * 3) * 4;
    ctx.beginPath();
    ctx.moveTo(px + 22 + ripple, py + 42);
    ctx.lineTo(px + 54 + ripple, py + 42);
    ctx.moveTo(px + 72 - ripple, py + 92);
    ctx.lineTo(px + 114 - ripple, py + 92);
    ctx.stroke();

    // Daun Teratai 1 & 2
    const padBob = Math.sin(timeSec * 2.2) * 1.5;
    const pads = [
      [px + 30, py + 106 + padBob, 11, true],
      [px + 114, py + 44 - padBob, 9, false],
    ];
    for (const [lx, ly, lr, hasFlower] of pads) {
      ctx.fillStyle = "#2e8b47";
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0.25, Math.PI * 2 - 0.25);
      ctx.lineTo(lx, ly);
      ctx.closePath();
      ctx.fill();
      if (hasFlower) {
        ctx.fillStyle = "#ff9ec4";
        ctx.beginPath();
        ctx.arc(lx - 1, ly - 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff3a1";
        ctx.beginPath();
        ctx.arc(lx - 1, ly - 2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bayangan ikan berenang di kolam
    const fish1X = px + 36 + Math.sin(timeSec * 0.9) * 26;
    const fish1Y = py + 56 + Math.cos(timeSec * 0.7) * 14;
    const fish2X = px + 96 + Math.cos(timeSec * 0.75 + 1.5) * 24;
    const fish2Y = py + 94 + Math.sin(timeSec * 0.85) * 12;
    ctx.fillStyle = "rgba(12, 52, 92, 0.4)";
    ctx.beginPath();
    ctx.ellipse(fish1X, fish1Y, 9, 4, Math.cos(timeSec * 0.9) * 0.25, 0, Math.PI * 2);
    ctx.ellipse(fish2X, fish2Y, 7, 3.2, -Math.sin(timeSec * 0.75) * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Kilau cahaya bulan di permukaan kolam saat malam
    if (state.minutes >= 18 * 60) {
      const moonA = Math.min(0.48, ((state.minutes - 18 * 60) / 90) * 0.48);
      ctx.fillStyle = `rgba(220, 238, 255, ${moonA * (0.7 + 0.3 * Math.sin(timeSec * 2.4))})`;
      ctx.beginPath();
      ctx.ellipse(px + pw * 0.72, py + 32, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawWorldLabel(px + pw / 2, py + ph - 10, "💧 AIR / 🎣 MANCING");

    // Pohon pembatas pinggir peta memakai sprite pixel art 16-bit
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!(x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1)) continue;
        if (x === COLS - 1 && (y === 4 || y === 5)) continue; // Jalur timur 2 petak ke desa
        const tx = x * TILE;
        const ty = y * TILE;
        const sway = Math.sin(timeSec * 1.6 + x * 0.9 + y * 0.7) * 1.2;

        ctx.fillStyle = "rgba(15, 25, 12, 0.28)";
        ctx.beginPath();
        ctx.ellipse(tx + 24, ty + 42, 17, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        if (treeImg) {
          ctx.drawImage(treeImg, tx - 3 + sway * 0.5, ty - 14, 54, 60);
        } else {
          ctx.fillStyle = "#3c2a1e";
          ctx.fillRect(tx + 18, ty + 26, 12, 16);
          ctx.fillStyle = season.treeDark;
          ctx.beginPath();
          ctx.arc(tx + 24, ty + 20, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = season.treeLight;
          ctx.beginPath();
          ctx.arc(tx + 20, ty + 16, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Bayangan awan lembut melayang pelan di atas lembah
    if (state.weather !== "rain" && state.minutes < 19 * 60) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 32, 20, 0.065)";
      for (let c = 0; c < 3; c++) {
        const cx = (((timeSec * (11 + c * 3) + c * 310) % (canvas.width + 260)) - 130);
        const cy = 110 + c * 175 + Math.sin(timeSec * 0.4 + c) * 14;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 85 + c * 14, 28 + c * 4, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 42, cy - 10, 56, 22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFarmPlots(timeSec) {
    const activeRect = state.upgrades.farm >= 1 ? FARM_MAX : FARM_BASE;

    // Pagar kebun kayu 16-bit dengan tiang sudut
    const fx1 = activeRect.x1 * TILE - 5;
    const fx2 = (activeRect.x2 + 1) * TILE + 1;
    const fy1 = activeRect.y1 * TILE - 7;
    const fy2 = (activeRect.y2 + 1) * TILE + 2;

    ctx.fillStyle = "#5c381c";
    ctx.fillRect(fx1, fy1 + 2, 3 * TILE, 5);
    ctx.fillRect(fx1 + 4 * TILE + 8, fy1 + 2, fx2 - (fx1 + 4 * TILE + 4), 5);
    ctx.fillRect(fx1, fy2 + 2, fx2 - fx1 + 4, 5);
    ctx.fillStyle = "#9c6838";
    ctx.fillRect(fx1, fy1, 3 * TILE, 5);
    ctx.fillRect(fx1 + 4 * TILE + 8, fy1, fx2 - (fx1 + 4 * TILE + 4), 5);
    ctx.fillRect(fx1, fy2, fx2 - fx1 + 4, 5);
    ctx.fillRect(fx1, fy1, 5, fy2 - fy1 + 5);
    ctx.fillRect(fx2, fy1, 5, fy2 - fy1 + 5);

    // Tiang pagar kayu
    ctx.fillStyle = "#7a4a24";
    for (let x = activeRect.x1; x <= activeRect.x2 + 1; x++) {
      if (x === activeRect.x1 + 3) continue;
      ctx.fillRect(x * TILE - 4, fy1 - 4, 7, 11);
      ctx.fillRect(x * TILE - 4, fy2 - 2, 7, 10);
    }

    for (let y = FARM_MAX.y1; y <= FARM_MAX.y2; y++) {
      for (let x = FARM_MAX.x1; x <= FARM_MAX.x2; x++) {
        const px = x * TILE;
        const py = y * TILE;

        if (!isPlotUnlocked(x, y)) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
          ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 6);
          ctx.fillStyle = "rgba(38, 66, 30, 0.5)";
          ctx.beginPath();
          ctx.arc(px + 24, py + 26, 11, 0, Math.PI * 2);
          ctx.fill();
          if (x === 10 && y === 7) {
            drawWorldLabel(px + TILE, py + 24, "🔒 PERLUAS");
          }
          continue;
        }

        const plot = state.farm[`${x},${y}`];
        ctx.fillStyle = "rgba(255, 245, 210, 0.08)";
        ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);

        if (plot.tilled) {
          ctx.fillStyle = plot.watered ? "#472c16" : "#8b5c34";
          ctx.beginPath();
          ctx.roundRect(px + 3, py + 3, TILE - 6, TILE - 6, 6);
          ctx.fill();

          ctx.strokeStyle = plot.watered ? "#2d1a0b" : "#6b4423";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = plot.watered ? "#351f0e" : "#734925";
          ctx.fillRect(px + 8, py + 12, TILE - 16, 3);
          ctx.fillRect(px + 8, py + 23, TILE - 16, 3);
          ctx.fillRect(px + 8, py + 34, TILE - 16, 3);

          if (plot.watered) {
            ctx.fillStyle = "rgba(130, 200, 255, 0.16)";
            ctx.fillRect(px + 9, py + 10, 12, 2);
          }
        }

        if (plot.crop) {
          const crop = CROPS[plot.crop];
          const progress = plot.growth / crop.days;
          const sway = Math.sin(timeSec * 3.5 + x + y) * 2;

          ctx.fillStyle = "rgba(0,0,0,0.2)";
          ctx.beginPath();
          ctx.ellipse(px + 24, py + 34, 11, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();

          if (progress >= 1) {
            ctx.font = "27px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(crop.icon, px + TILE / 2 + sway, py + TILE / 2 + 10);
            if (Math.sin(timeSec * 6 + x) > 0.15) {
              ctx.fillStyle = "#fff799";
              ctx.fillRect(px + TILE - 13, py + 7, 4, 4);
              ctx.fillRect(px + TILE - 15, py + 9, 8, 2);
              ctx.fillRect(px + TILE - 12, py + 6, 2, 8);
            }
          } else if (progress >= 0.5) {
            ctx.fillStyle = "#2b8a44";
            ctx.beginPath();
            ctx.ellipse(px + 24 + sway, py + 27, 12, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#5ad479";
            ctx.beginPath();
            ctx.ellipse(px + 24 + sway, py + 20, 8, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#a7f3d0";
            ctx.fillRect(px + 21 + sway, py + 17, 4, 3);
          } else {
            ctx.fillStyle = "#62cf72";
            ctx.fillRect(px + 22, py + 24, 4, 8);
            ctx.fillRect(px + 17, py + 20, 6, 4);
            ctx.fillRect(px + 25, py + 20, 6, 4);
          }
        }
      }
    }
  }

  function drawBuildings(timeSec) {
    // 1. Rumah Petani (16-bit Sprite + Asap Cerobong)
    const hx = HOUSE.x1 * TILE;
    const hy = HOUSE.y1 * TILE;
    const hw = 4 * TILE;
    const hh = 3 * TILE;

    ctx.fillStyle = "rgba(15, 22, 12, 0.3)";
    ctx.beginPath();
    ctx.ellipse(hx + hw / 2, hy + hh - 4, hw * 0.48, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    const houseImg = spriteReady("house");
    if (houseImg) {
      ctx.drawImage(houseImg, hx - 8, hy - 22, hw + 16, hh + 24);
      // Cahaya hangat jendela saat sore/malam
      if (state.minutes >= 17.5 * 60) {
        const winA = Math.min(0.45, ((state.minutes - 17.5 * 60) / 90) * 0.45);
        ctx.fillStyle = `rgba(255, 224, 102, ${winA})`;
        ctx.fillRect(hx + 125, hy + 72, 26, 22);
        ctx.fillRect(hx + 24, hy + 72, 20, 22);
      }
    } else {
      ctx.fillStyle = "#e8dcc4";
      ctx.fillRect(hx + 6, hy + 42, hw - 12, hh - 42);
      ctx.fillStyle = "#a63d33";
      ctx.beginPath();
      ctx.moveTo(hx - 4, hy + 52);
      ctx.lineTo(hx + hw / 2, hy - 4);
      ctx.lineTo(hx + hw + 4, hy + 52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#6b4226";
      ctx.fillRect(HOUSE.doorX * TILE + 8, HOUSE.doorY * TILE + 6, 32, 42);
      ctx.fillStyle = state.minutes >= 18 * 60 ? "#ffe066" : "#87ceeb";
      ctx.fillRect(hx + 114, hy + 72, 34, 28);
    }

    // Asap lembut mengepul dari cerobong rumah
    for (let s = 0; s < 3; s++) {
      const prog = ((timeSec * 0.42 + s * 0.33) % 1);
      const sx = hx + hw - 44 + Math.sin(timeSec * 2 + s * 2) * 6 + prog * 10;
      const sy = hy - 8 - prog * 30;
      ctx.fillStyle = `rgba(255, 250, 240, ${(1 - prog) * 0.42})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + prog * 7, 0, Math.PI * 2);
      ctx.fill();
    }
    drawWorldLabel(HOUSE.doorX * TILE + 24, HOUSE.doorY * TILE - 4, "🏠 MASUK");

    // 2. Shipping Bin (16-bit Sprite)
    const bx = BIN.x * TILE;
    const by = BIN.y * TILE;
    ctx.fillStyle = "rgba(15, 22, 12, 0.28)";
    ctx.beginPath();
    ctx.ellipse(bx + 24, by + 42, 19, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const binImg = spriteReady("shipping_bin");
    if (binImg) {
      ctx.drawImage(binImg, bx + 1, by + 1, 46, 45);
    } else {
      ctx.fillStyle = "#7a4a24";
      ctx.fillRect(bx + 4, by + 8, 40, 36);
      ctx.fillStyle = "#9c6234";
      ctx.fillRect(bx + 2, by + 4, 44, 12);
      ctx.fillStyle = "#ffd866";
      ctx.fillRect(bx + 20, by + 20, 8, 6);
    }
    drawWorldLabel(bx + 24, by - 2, "💰 JUAL");

    // 3. Papan Misi (Sprite Pixel Art)
    const qx = QUEST_BOARD.x * TILE;
    const qy = QUEST_BOARD.y * TILE;
    ctx.fillStyle = "rgba(15, 22, 12, 0.24)";
    ctx.beginPath();
    ctx.ellipse(qx + 24, qy + 43, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const qbImg = spriteReady("notice_board");
    if (qbImg) {
      const qH = 54;
      const qW = Math.round(qH * (qbImg.naturalWidth / qbImg.naturalHeight));
      ctx.drawImage(qbImg, qx + 24 - qW / 2, qy + 44 - qH, qW, qH);
    } else {
      ctx.fillStyle = "#5c3a21";
      ctx.fillRect(qx + 10, qy + 26, 6, 18);
    }
    if (false) {
    ctx.fillRect(qx + 32, qy + 26, 6, 18);
    ctx.fillStyle = "#8a562d";
    ctx.beginPath();
    ctx.roundRect(qx + 3, qy + 3, 42, 28, 4);
    ctx.fill();
    ctx.strokeStyle = "#4a2c15";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f7eed6";
    ctx.fillRect(qx + 9, qy + 9, 13, 15);
    ctx.fillRect(qx + 25, qy + 11, 13, 12);
    ctx.fillStyle = "#d94f3d";
    ctx.fillRect(qx + 14, qy + 8, 3, 3);
    ctx.fillRect(qx + 30, qy + 10, 3, 3);
        }
    drawWorldLabel(qx + 24, qy - 2, "📋 MISI");
    if (hasClaimableQuest()) {
      const bounce = Math.sin(timeSec * 6) * 3;
      ctx.fillStyle = "#ff5252";
      ctx.beginPath();
      ctx.arc(qx + 40, qy + 2 + bounce, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", qx + 40, qy + 6 + bounce);
    }

    // 4. Kios Pak Tani (16-bit Sprite + Pak Darma Sprite)
    const sx = SHOP.x1 * TILE;
    const sy = SHOP.y1 * TILE;
    const sw = 3 * TILE;
    ctx.fillStyle = "rgba(15, 22, 12, 0.28)";
    ctx.beginPath();
    ctx.ellipse(sx + sw / 2, sy + 122, sw * 0.46, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    const shopImg = spriteReady("shop");
    if (shopImg) {
      ctx.drawImage(shopImg, sx - 6, sy - 6, sw + 12, 132);
    } else {
      ctx.fillStyle = "#7c502b";
      ctx.fillRect(sx + 8, sy + 48, sw - 16, 46);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#d94f3d" : "#f7f3e8";
        ctx.fillRect(sx + i * 24, sy + 18, 24, 32);
      }
    }

    const npcBob = Math.sin(timeSec * 3) * 1.4;
    const nx = (SHOP.x1 + 1.5) * TILE;
    const ny = (SHOP.y2 + 0.42) * TILE + npcBob;
    const darmaImg = spriteReady("npc_darma");
    if (darmaImg) {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath();
      ctx.ellipse(nx, ny + 12, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(darmaImg, nx - 16, ny - 36, 32, 50);
    } else {
      ctx.fillStyle = "#3b6e8c";
      ctx.fillRect(nx - 10, ny - 6, 20, 18);
      ctx.fillStyle = "#f2c6a0";
      ctx.beginPath();
      ctx.arc(nx, ny - 12, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e8c468";
      ctx.fillRect(nx - 14, ny - 20, 28, 5);
      ctx.fillRect(nx - 9, ny - 26, 18, 7);
    }
    drawWorldLabel(nx, sy + 6, "🏪 KIOS PAK TANI");

    // 5. Kandang Ayam (16-bit Sprite + Halaman Pagar)
    const cx = COOP.x1 * TILE;
    const cy = COOP.y1 * TILE;
    const cw = 3 * TILE;
    const ch = 3 * TILE;

    ctx.fillStyle = "#b59665";
    ctx.beginPath();
    ctx.roundRect(cx + 4, cy + 56, cw - 8, ch - 56, 8);
    ctx.fill();

    ctx.strokeStyle = "#7d522d";
    ctx.lineWidth = 4;
    ctx.strokeRect(cx + 4, cy + 60, cw - 8, ch - 62);

    const coopImg = spriteReady("coop");
    if (coopImg) {
      ctx.fillStyle = "rgba(15, 22, 12, 0.25)";
      ctx.beginPath();
      ctx.ellipse(cx + cw / 2, cy + 72, cw * 0.36, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(coopImg, cx + 18, cy - 12, cw - 36, 92);
    } else {
      ctx.fillStyle = "#c95b3c";
      ctx.fillRect(cx + 18, cy + 16, cw - 36, 42);
      ctx.fillStyle = "#7a301e";
      ctx.beginPath();
      ctx.moveTo(cx + 10, cy + 24);
      ctx.lineTo(cx + cw / 2, cy - 2);
      ctx.lineTo(cx + cw - 10, cy + 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#2b1b12";
      ctx.fillRect(cx + cw / 2 - 10, cy + 38, 20, 20);
    }

    // Gambar Ayam hidup dengan sprite pixel art & bayangan
    const chickenImg = spriteReady("chicken");
    for (let i = 0; i < state.coop.chickens; i++) {
      const b = coopBirds[i];
      const hop = Math.abs(Math.sin(timeSec * 6 + i)) * 2.5;
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 6, 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (chickenImg) {
        const flipX = b.vx < 0 ? -1 : 1;
        const cH = 24;
        const cW = Math.round(cH * (chickenImg.naturalWidth / chickenImg.naturalHeight));
        ctx.save();
        ctx.translate(b.x, b.y + 4 - hop);
        ctx.scale(flipX, 1);
        ctx.drawImage(chickenImg, -cW / 2, -cH + 2, cW, cH);
        ctx.restore();
      } else {
        ctx.fillStyle = "#fff9e6";
        ctx.beginPath();
        ctx.ellipse(b.x, b.y - hop, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e53935";
        ctx.fillRect(b.x - 2, b.y - 9 - hop, 4, 3);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(b.vx >= 0 ? b.x + 6 : b.x - 9, b.y - 3 - hop, 3, 2);
      }
    }

    const coopStatusY = cy + 6;
    if (state.coop.eggs > 0) {
      drawWorldLabel(cx + cw / 2, coopStatusY, `🥚 AMBIL (${state.coop.eggs})`, "rgba(154, 98, 18, 0.92)");
    } else if (state.coop.chickens > 0 && state.coop.fedCount < state.coop.chickens) {
      drawWorldLabel(cx + cw / 2, coopStatusY, `🌾 BERI PAKAN`, "rgba(148, 52, 34, 0.9)");
    } else {
      drawWorldLabel(cx + cw / 2, coopStatusY, `🐔 KANDANG (${state.coop.chickens}/${MAX_CHICKENS})`);
    }

    // Dekorasi bendera saat Hari Festival
    const { isFestival } = getSeasonInfo();
    if (isFestival) {
      ctx.strokeStyle = "#fff3c4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(HOUSE.x2 * TILE + 24, 2.2 * TILE);
      ctx.quadraticCurveTo(8.5 * TILE, 3.1 * TILE, SHOP.x1 * TILE + 12, 2.2 * TILE);
      ctx.stroke();

      const flagColors = ["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#ff8fd8"];
      for (let i = 0; i < 9; i++) {
        const t = (i + 1) / 10;
        const fx = (HOUSE.x2 * TILE + 24) * (1 - t) + (SHOP.x1 * TILE + 12) * t;
        const fy = 2.2 * TILE + Math.sin(t * Math.PI) * 24;
        ctx.fillStyle = flagColors[i % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(fx - 6, fy);
        ctx.lineTo(fx + 6, fy);
        ctx.lineTo(fx, fy + 12);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function drawTargetCursor() {
    const t = getFacingTile();
    const tool = HOTBAR_ITEMS[activeToolIndex];
    let tiles = [t];

    if (currentZone === "farm" && isPlotUnlocked(t.x, t.y)) {
      if (tool.id === "hoe") {
        tiles = getToolArea(t.x, t.y, state.upgrades.hoe).filter((p) => isPlotUnlocked(p.x, p.y));
      } else if (tool.id === "water") {
        tiles = getToolArea(t.x, t.y, state.upgrades.water).filter((p) => isPlotUnlocked(p.x, p.y));
      }
    }

    ctx.strokeStyle = "rgba(255, 240, 140, 0.9)";
    ctx.lineWidth = 2.5;
    for (const p of tiles) {
      ctx.beginPath();
      ctx.roundRect(p.x * TILE + 2, p.y * TILE + 2, TILE - 4, TILE - 4, 5);
      ctx.stroke();
    }
  }

  function drawPlayer() {
    const bob = player.moving ? Math.abs(Math.sin(player.walkTimer)) * 4 : 0;
    const px = player.x;
    const py = player.y;

    ctx.fillStyle = "rgba(0,0,0,0.32)";
    ctx.beginPath();
    ctx.ellipse(px, py + 8, 13, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    let heroKey = "player";
    let flipX = 1;
    if (player.facing === "up" && spriteReady("player_up")) {
      heroKey = "player_up";
    } else if (player.facing === "right" && spriteReady("player_right")) {
      heroKey = "player_right";
    } else if (player.facing === "left") {
      if (spriteReady("player_left")) {
        heroKey = "player_left";
      } else if (spriteReady("player_right")) {
        heroKey = "player_right";
        flipX = -1;
      } else {
        flipX = -1;
      }
    }
    const heroImg = spriteReady(heroKey) || spriteReady("player");
    if (heroImg) {
      const stepWave = player.moving ? Math.sin(player.walkTimer) : 0;
      const tilt = player.moving ? stepWave * 0.075 : 0;
      const squashY = player.moving ? 1 + Math.abs(Math.cos(player.walkTimer)) * 0.055 : 1 + Math.sin(performance.now() * 0.004) * 0.012;
      const squashX = 1 / Math.sqrt(squashY);
      const drawH = 52;
      const drawW = Math.round(drawH * (heroImg.naturalWidth / heroImg.naturalHeight));
      ctx.save();
      ctx.translate(px, py + 6 - bob);
      ctx.rotate(tilt);
      ctx.scale(flipX * squashX, squashY);
      ctx.drawImage(heroImg, -drawW / 2, -drawH + 6, drawW, drawH);
      ctx.restore();
    } else {
      const legOff = player.moving ? Math.sin(player.walkTimer) * 3 : 0;
      ctx.fillStyle = "#3d2b1f";
      ctx.fillRect(px - 7, py + 1 + legOff, 5, 7);
      ctx.fillRect(px + 2, py + 1 - legOff, 5, 7);

      ctx.fillStyle = "#d14949";
      ctx.fillRect(px - 10, py - 15 - bob, 20, 17);
      ctx.fillStyle = "#3565a8";
      ctx.fillRect(px - 9, py - 8 - bob, 18, 10);

      ctx.fillStyle = "#f5cca6";
      ctx.beginPath();
      ctx.arc(px, py - 21 - bob, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#1f1a17";
      if (player.facing === "down") {
        ctx.fillRect(px - 4, py - 22 - bob, 2.5, 3);
        ctx.fillRect(px + 2, py - 22 - bob, 2.5, 3);
      } else if (player.facing === "left") {
        ctx.fillRect(px - 6, py - 22 - bob, 2.5, 3);
      } else if (player.facing === "right") {
        ctx.fillRect(px + 4, py - 22 - bob, 2.5, 3);
      }

      ctx.fillStyle = "#e6b84c";
      ctx.fillRect(px - 13, py - 29 - bob, 26, 4);
      ctx.fillRect(px - 8, py - 35 - bob, 16, 7);
    }

    if (player.swingTimer > 0) {
      const tool = HOTBAR_ITEMS[activeToolIndex];
      let ox = 0, oy = 0;
      if (player.facing === "up") oy = -26;
      if (player.facing === "down") oy = 16;
      if (player.facing === "left") ox = -22;
      if (player.facing === "right") ox = 22;
      const toolSprite = tool ? spriteReady(`tool_${tool.id}`) : null;
      if (toolSprite) {
        ctx.save();
        ctx.translate(px + ox, py - 10 + oy);
        ctx.rotate((0.18 - player.swingTimer) * (player.facing === "left" ? -5 : 5));
        ctx.drawImage(toolSprite, -13, -13, 26, 26);
        ctx.restore();
      } else if (tool) {
        ctx.font = "20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(tool.icon, px + ox, py - 8 + oy);
      }
    }
  }

  function drawWarmLamp(x, y, radius, intensity) {
    if (intensity <= 0.01) return;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
    grad.addColorStop(0, `rgba(255, 232, 145, ${0.58 * intensity})`);
    grad.addColorStop(0.45, `rgba(255, 188, 82, ${0.26 * intensity})`);
    grad.addColorStop(1, "rgba(255, 165, 50, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFXAndLighting(timeSec = 0) {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (state.weather === "rain") {
      ctx.strokeStyle = "rgba(180, 220, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const r of raindrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 3, r.y + r.len);
      }
      ctx.stroke();
    } else {
      const { season, isFestival } = getSeasonInfo();
      if (isFestival || season.id === "autumn") {
        ctx.fillStyle = season.id === "autumn" ? "rgba(235, 130, 50, 0.7)" : "rgba(255, 192, 220, 0.8)";
        for (const p of petals) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Transisi Pencahayaan Halus: Pagi -> Siang -> Sore (Golden Hour) -> Senja -> Malam
    const mins = state.minutes;
    if (state.weather === "rain" && mins < 18 * 60) {
      ctx.fillStyle = "rgba(45, 78, 112, 0.13)";
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
    }

    if (mins < 8.5 * 60) {
      // Pagi hangat (06:00 -> 08:30)
      const t = 1 - Math.max(0, (mins - 6 * 60) / (2.5 * 60));
      ctx.fillStyle = `rgba(255, 218, 140, ${t * 0.14})`;
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
    } else if (mins >= 15.5 * 60 && mins < 18.25 * 60) {
      // Sore Golden Hour (15:30 -> 18:15)
      const t = (mins - 15.5 * 60) / (2.75 * 60);
      ctx.fillStyle = `rgba(255, 126, 44, ${t * 0.25})`;
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
    } else if (mins >= 18.25 * 60) {
      // Senja -> Malam (18:15 -> 22:00)
      const t = Math.min(1, (mins - 18.25 * 60) / (3.75 * 60));
      const sunsetFade = Math.max(0, 1 - t * 2.2);
      if (sunsetFade > 0) {
        ctx.fillStyle = `rgba(255, 112, 52, ${sunsetFade * 0.22})`;
        ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
      }
      ctx.fillStyle = `rgba(13, 22, 58, ${0.14 + t * 0.42})`;
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
    }

    // Lampu Bangunan & Lentera (mulai menyala 17:30)
    if (mins >= 17.5 * 60) {
      const lampPower = Math.min(1, (mins - 17.5 * 60) / 90);
      const flicker = 0.93 + 0.07 * Math.sin(timeSec * 7.5);
      const p = lampPower * flicker;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Jendela & lentera pintu Rumah
      drawWarmLamp(HOUSE.x1 * TILE + 131, HOUSE.y1 * TILE + 86, 86, p);
      drawWarmLamp(HOUSE.doorX * TILE + 24, HOUSE.doorY * TILE + 22, 68, p * 0.9);

      // Lampu tenda Kios Pak Tani
      drawWarmLamp((SHOP.x1 + 1.5) * TILE, SHOP.y1 * TILE + 54, 96, p * 0.95);

      // Lampu Kandang Ayam
      drawWarmLamp((COOP.x1 + 1.5) * TILE, COOP.y1 * TILE + 48, 76, p * 0.85);

      // Lentera jalan dekat Shipping Bin & Papan Misi
      drawWarmLamp((BIN.x + 1.45) * TILE, BIN.y * TILE + 20, 62, p * 0.72);

      // Cahaya lentera lembut di sekitar pemain & teman co-op saat malam
      drawWarmLamp(player.x, player.y - 12, 82, p * 0.65);
      if (typeof mp !== "undefined" && mp.connected) {
        for (const r of Object.values(mp.remotes)) {
          drawWarmLamp(r.x, r.y - 12, 74, p * 0.58);
        }
      }

      ctx.restore();

      // Titik bohlam kecil di atap Kios & teras Rumah
      ctx.fillStyle = `rgba(255, 240, 150, ${0.5 + 0.5 * lampPower})`;
      ctx.beginPath();
      ctx.arc(HOUSE.doorX * TILE + 44, HOUSE.doorY * TILE + 10, 3.5, 0, Math.PI * 2);
      ctx.arc((SHOP.x1 + 1.5) * TILE, SHOP.y1 * TILE + 51, 4, 0, Math.PI * 2);
      ctx.arc((COOP.x1 + 1.5) * TILE, COOP.y1 * TILE + 36, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nuansa cahaya Pagi (hangat) & Sore Keemasan (Golden Hour)
    if (mins < 8 * 60) {
      const morningAlpha = ((8 * 60 - mins) / 120) * 0.14;
      ctx.fillStyle = `rgba(255, 224, 160, ${morningAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
    } else if (mins >= 15.5 * 60 && mins < 18.25 * 60) {
      const goldenPeak = Math.sin(((mins - 15.5 * 60) / (2.75 * 60)) * Math.PI);
      ctx.fillStyle = `rgba(255, 160, 72, ${(goldenPeak * 0.18).toFixed(3)})`;
      ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
    }

    // Kunang-kunang (Fireflies) saat malam cerah
    if (mins >= 18.25 * 60 && state.weather !== "rain") {
      const ffAlpha = Math.min(1, (mins - 18.25 * 60) / 75);
      ctx.save();
      for (let i = 0; i < 14; i++) {
        const fx = ((i * 173 + 90) % (canvas.width - 120)) + 60 + Math.sin(timeSec * (0.7 + (i % 4) * 0.25) + i * 2.1) * 26;
        const fy = ((i * 119 + 140) % (canvas.height - 140)) + 80 + Math.cos(timeSec * (0.85 + (i % 3) * 0.22) + i * 1.7) * 18;
        const pulse = 0.25 + 0.75 * Math.max(0, Math.sin(timeSec * (2.2 + (i % 3) * 0.7) + i * 1.3));
        ctx.fillStyle = `rgba(218, 255, 120, ${ffAlpha * pulse * 0.85})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    for (const f of floatingTexts) {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = "#000";
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  const cam = { x: 0, y: 0 };
  function updateCamera() {
    const worldW = COLS * TILE;
    const worldH = ROWS * TILE;
    const maxCamX = Math.max(0, worldW - canvas.width);
    const maxCamY = Math.max(0, worldH - canvas.height);
    const targetX = Math.max(0, Math.min(maxCamX, player.x - canvas.width / 2));
    const targetY = Math.max(0, Math.min(maxCamY, player.y - canvas.height / 2));
    cam.x += (targetX - cam.x) * 0.16;
    cam.y += (targetY - cam.y) * 0.16;
  }

  function render(timeSec) {
    updateCamera();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    let shakeX = 0, shakeY = 0;
    if (cameraShake.time > 0) {
      const ratio = cameraShake.time / Math.max(0.01, cameraShake.maxTime);
      shakeX = (Math.random() - 0.5) * 2 * cameraShake.mag * ratio;
      shakeY = (Math.random() - 0.5) * 2 * cameraShake.mag * ratio;
    }
    ctx.translate(-Math.round(cam.x) + shakeX, -Math.round(cam.y) + shakeY);

    if (currentZone === "mine" && zoneHooks.renderMine) {
      zoneHooks.renderMine(timeSec);
      ctx.restore();
      return;
    }
    if (currentZone === "village" && zoneHooks.renderVillage) {
      zoneHooks.renderVillage(timeSec);
      ctx.restore();
      return;
    }
    if (currentZone === "home" && zoneHooks.renderHome) {
      zoneHooks.renderHome(timeSec);
      ctx.restore();
      return;
    }
    drawTerrain(timeSec);
    drawFarmPlots(timeSec);
    drawBuildings(timeSec);
    if (zoneHooks.renderFarmStructures) zoneHooks.renderFarmStructures(timeSec);
    drawTargetCursor();
    drawPlayer();
    if (zoneHooks.renderFarmEntities) zoneHooks.renderFarmEntities(timeSec);
    drawFXAndLighting(timeSec);
    ctx.restore();
  }
  // =========================
  // PATCH STORY: "RUTE TIMUR" (PAK DARMA & RAKA)
  // =========================
  function getRT() {
    if (!state.ruteTimur) {
      state.ruteTimur = {
        act: 1,
        earnedSeason: 0,
        honestStart: null,
        brokerChoice: null,
        darmaCold: false,
        rakaDiscount: false,
        seen: {},
      };
    }
    return state.ruteTimur;
  }

  function hasDarmaStory() {
    const st = getRT();
    const { isFestival } = getSeasonInfo();
    if (!st.seen.act1) return true;
    if (st.seen.act2 && !st.seen.act3 && (st.earnedSeason >= 250 || state.gold >= 300 || state.coop.chickens >= 1)) return true;
    if ((state.day >= 7 || isFestival) && !st.seen.act5) return true;
    return false;
  }

  function hasRakaStory() {
    const st = getRT();
    const { isFestival } = getSeasonInfo();
    if (merchant.state !== "parked") return false;
    if (!st.seen.act2) return true;
    if (state.day >= 5 && !st.seen.act4) return true;
    if ((state.day >= 7 || isFestival) && !st.seen.act5) return true;
    return false;
  }

  // --- BABAK 1: Paling Tahan Seminggu (Pak Darma) ---
  function playAct1() {
    const st = getRT();
    openDialogue(
      "👨‍🌾 Pak Darma",
      "Oh, jadi kamu yang ambil lahan sebelah? Dulu udah dua orang dari kota nyoba di situ. Yang pertama kabur pas musim hujan, yang kedua nyerah gara-gara pegel.",
      [
        {
          label: "Jujur saya juga belum tahu kuat atau nggak, Pak.",
          cls: "green",
          onClick: () => {
            st.seen.act1 = true;
            st.honestStart = "honest";
            st.act = Math.max(st.act, 2);
            state.npc.points = Math.min(100, state.npc.points + 5);
            saveState();
            openDialogue(
              "👨‍🌾 Pak Darma",
              "Baguslah, nggak sok pintar. Bibit ada di meja kalau butuh. Jangan lupa disiram sebelum tidur, percuma ditanam kalau dibiarin kering.",
              [
                { label: "🏪 Lihat Kios", onClick: () => openModal("shop", "seeds") },
                { label: "Tutup", onClick: closeModals },
              ]
            );
          },
        },
        {
          label: "Tenang Pak, saya beda sama mereka.",
          cls: "secondary",
          onClick: () => {
            st.seen.act1 = true;
            st.honestStart = "bold";
            st.act = Math.max(st.act, 2);
            saveState();
            openDialogue(
              "👨‍🌾 Pak Darma",
              "Halah, yang dulu juga ngomongnya persis gitu. Ya udah, buktiin aja pas panen pertama nanti.",
              [
                { label: "🏪 Lihat Kios", onClick: () => openModal("shop", "seeds") },
                { label: "Tutup", onClick: closeModals },
              ]
            );
          },
        },
      ]
    );
  }

  // --- BABAK 2: Jalan yang Mau Ditutup (Raka) ---
  function playAct2() {
    const st = getRT();
    openDialogue(
      "🎒 Raka",
      "Wih, ada orang ternyata! Kirain kebun ini masih kosong. Kenalin, aku Raka—biasa keliling bawa barang dari kota lewat jalan timur.",
      [
        {
          label: "Lanjut",
          cls: "secondary",
          onClick: () => {
            openDialogue(
              "🎒 Raka",
              "Sebenarnya aku mampir cuma ngecek sisa rute. Bos pengepul di kota mau matiin jalur timur bulan depan—nggak nutup bensin katanya, kiriman dari desa ini makin dikit.",
              [
                {
                  label: "Kalau ditutup, hasil kebun di sini dijual ke mana?",
                  cls: "green",
                  onClick: () => {
                    st.seen.act2 = true;
                    st.act = Math.max(st.act, 3);
                    saveState();
                    openDialogue(
                      "🎒 Raka",
                      "Ya itu masalahnya. Selama masih ada yang rutin ngisi kotak jual, aku masih punya alasan buat nahan bosku. Nih, cek dulu barang bawaanku hari ini.",
                      [{ label: "🎒 Lihat Dagangan", onClick: openRakaTrade }]
                    );
                  },
                },
                {
                  label: "Lihat daganganmu dulu deh, Ka.",
                  onClick: () => {
                    st.seen.act2 = true;
                    st.act = Math.max(st.act, 3);
                    saveState();
                    openRakaTrade();
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }

  // --- BABAK 3: Kenapa Masih Buka? (Pak Darma) ---
  function playAct3() {
    const st = getRT();
    openDialogue(
      "👨‍🌾 Pak Darma",
      "Lumayan juga kamu. Masih bangun pagi, kebun mulai kelihatan bentuknya. Kirain minggu ini koper udah nongol lagi di depan pintu.",
      [
        {
          label: "Lanjut",
          cls: "secondary",
          onClick: () => {
            openDialogue(
              "👨‍🌾 Pak Darma",
              "Istriku udah pindah ikut anak di kota dua tahun lalu. Aku masih buka kios ini bukan karena untung gede... tapi kalau toko bibit tutup, desa ini beneran selesai.",
              [
                {
                  label: "Bapak nggak pernah kepikiran ikut pindah ke kota?",
                  cls: "green",
                  onClick: () => {
                    st.seen.act3 = true;
                    st.act = Math.max(st.act, 4);
                    state.npc.points = Math.min(100, state.npc.points + 8);
                    state.seeds.strawberry = (state.seeds.strawberry || 0) + 2;
                    AudioFX.harvest();
                    saveState();
                    renderHotbar();
                    openDialogue(
                      "👨‍🌾 Pak Darma",
                      "Pernah. Seminggu di sana malah susah tidur, terlalu berisik. Mungkin kita sama-sama lagi nyari tempat tenang aja. Nih, bawa 2 bibit stroberi sisa kemarin.",
                      [{ label: "Makasih, Pak.", onClick: closeModals }]
                    );
                  },
                },
                {
                  label: "Kalau jalur timur ditutup, kios Bapak gimana?",
                  cls: "secondary",
                  onClick: () => {
                    st.seen.act3 = true;
                    st.act = Math.max(st.act, 4);
                    state.npc.points = Math.min(100, state.npc.points + 5);
                    state.seeds.strawberry = (state.seeds.strawberry || 0) + 2;
                    AudioFX.harvest();
                    saveState();
                    renderHotbar();
                    openDialogue(
                      "👨‍🌾 Pak Darma",
                      "Ya buntu. Makanya aku cuma butuh satu musim lagi yang hasilnya kelihatan, biar pengepul nggak jadi nutup rute. Nih, tanam 2 bibit stroberi ini biar makin cepet muter.",
                      [{ label: "Siap, Pak.", onClick: closeModals }]
                    );
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }

  // --- BABAK 4: Tawaran dari Kota (Raka) ---
  function playAct4() {
    const st = getRT();
    openDialogue(
      "🎒 Raka",
      "Eh, bentar—sebelum lihat barang. Aku bawa titipan pesan. Ada makelar kota yang lagi nawar lahan pinggir desa buat gudang logistik, termasuk lahanmu. Harganya jauh di atas modal awalmu.",
      [
        {
          label: "Lanjut",
          cls: "secondary",
          onClick: () => {
            openDialogue(
              "🎒 Raka",
              "Aku cuma nyampein karena kenal orangnya. Kalau kamu jual sekarang, kamu bisa balik kota bawa duit bersih. Tapi ya... habis itu jalan timur beneran jadi jalan truk.",
              [
                {
                  label: "Nggak deh, Ka. Saya baru aja ngerasa tidur nyenyak di sini.",
                  cls: "green",
                  onClick: () => {
                    st.seen.act4 = true;
                    st.brokerChoice = "stay";
                    st.rakaDiscount = true;
                    st.act = Math.max(st.act, 5);
                    AudioFX.upgrade();
                    saveState();
                    openDialogue(
                      "🎒 Raka",
                      "Haha, kuduga sih. Ya udah, nanti aku bilang ke dia lahannya nggak dijual. Khusus buat yang keras kepala, barang bawaanku kupotong harganya hari ini.",
                      [{ label: "🎒 Lihat Dagangan", onClick: openRakaTrade }]
                    );
                  },
                },
                {
                  label: "Saya pikir-pikir dulu, Ka. Duit segitu nggak kecil.",
                  cls: "secondary",
                  onClick: () => {
                    st.seen.act4 = true;
                    st.brokerChoice = "hesitate";
                    st.darmaCold = true;
                    st.act = Math.max(st.act, 5);
                    saveState();
                    openDialogue(
                      "🎒 Raka",
                      "Wajar kok, nggak ada yang salah mikirin hidup sendiri. Kabarin aja nanti... cuma hati-hati, gosip di desa kecil cepet banget nyebarnya.",
                      [{ label: "🎒 Lihat Dagangan", onClick: openRakaTrade }]
                    );
                  },
                },
              ]
            );
          },
        },
      ]
    );
  }

  // --- BABAK 5: Cukup untuk Satu Musim Lagi (Hari 7 / Festival) ---
  function playAct5() {
    const st = getRT();
    const enough = st.earnedSeason >= 300 || state.gold >= 400 || state.coop.chickens >= 1;

    const rakaLine = enough
      ? "Barusan aku rekap kirimanmu dari kotak jual musim ini. Angkanya cukup buat bikin bos pengepul nunda penutupan rute timur—minimal sampai musim depan."
      : "Kiriman musim ini sebenarnya masih agak tipis, tapi untungnya bosku masih mau kasih waktu satu musim lagi sebelum beneran nutup rute timur.";

    openDialogue("🎒 Raka — Akhir Musim 1", rakaLine, [
      {
        label: "Lanjut",
        cls: "green",
        onClick: () => {
          st.seen.act5 = true;
          st.act = 6;
          const wasCold = st.darmaCold;
          st.darmaCold = false;
          state.seeds.corn = (state.seeds.corn || 0) + (enough ? 3 : 2);
          if (enough) state.gold += 38;
          state.npc.points = Math.min(100, state.npc.points + 15);
          AudioFX.upgrade();
          saveState();
          updateHUD();
          renderHotbar();

          const darmaLine = wasCold
            ? "Maaf soal kemarin yang agak ketus. Ternyata kamu beneran bertahan. Nih, bawa bibit jagung buat musim panas—mataharinya lebih nyengat, jangan mati duluan tanamannya."
            : "Nih, ambil bibit jagung buat musim depan. Di musim panas nanti cuacanya lebih nyengat, jangan mati duluan tanamannya.";

          openDialogue("👨‍🌾 Pak Darma", darmaLine, [
            {
              label: enough ? "Siap, Pak! (+3 Bibit Jagung, +150G)" : "Siap, Pak! (+2 Bibit Jagung)",
              cls: "green",
              onClick: closeModals,
            },
          ]);
        },
      },
    ]);
  }

  // --- Catatan Cerita (Jurnal Rute Timur) ---
  function openRuteTimurJournal() {
    const st = getRT();
    const notes = [
      { title: "Babak 1: Paling Tahan Seminggu", body: "Baru pindah ke lahan pinggiran desa. Coba temui Pak Darma di kios untuk mulai." },
      { title: "Babak 2: Jalan yang Mau Ditutup", body: "Pak Darma jelas masih ragu aku bakal betah. Tunggu pedagang keliling yang lewat dari jalan timur." },
      { title: "Babak 3: Kenapa Masih Buka?", body: "Raka bilang rute timur terancam ditutup. Kumpulkan hasil jual 250G atau beli 1 ayam, lalu temui Pak Darma lagi." },
      { title: "Babak 4: Tawaran dari Kota", body: "Pak Darma bertahan demi menjaga desa tetap hidup. Sekitar Hari ke-5, Raka biasanya membawa kabar baru dari kota." },
      { title: "Babak 5: Cukup untuk Satu Musim Lagi", body: "Menjelang Hari ke-7 (Festival). Terus isi kotak jual dan temui Raka atau Pak Darma saat hari festival tiba." },
      { title: "Musim 1 Selesai — Rute Timur Bertahan", body: "Pengepul menunda penutupan jalur timur. Kebun dan desa masih punya waktu untuk musim-musim berikutnya." },
    ];
    const current = notes[Math.min(st.act - 1, notes.length - 1)];
    openDialogue(
      `📖 ${current.title}`,
      `${current.body} (Total kiriman musim ini: ${st.earnedSeason}G)`,
      [{ label: "Tutup", onClick: closeModals }]
    );
  }

  // --- Menu Dagang Raka ---
  function openRakaTrade() {
    const st = getRT();
    const disc = st.rakaDiscount ? 0.75 : 1;
    const deals = [
      {
        id: "tonic",
        name: "🧪 Ramuan +50⚡",
        cost: Math.round(45 * disc),
        apply: () => {
          state.stamina = Math.min(MAX_STAMINA, state.stamina + 50);
          showToast("Stamina pulih +50!");
        },
      },
      {
        id: "fertilizer",
        name: "✨ Pupuk Kilat Semua Tanaman +1 Hr",
        cost: Math.round(90 * disc),
        apply: () => {
          for (const p of Object.values(state.farm)) if (p.crop) p.growth += 1;
          showToast("Semua tanaman tumbuh 1 hari lebih cepat!");
        },
      },
      {
        id: "feedpack",
        name: "🌾 Pakan x5 Promo",
        cost: Math.round(30 * disc),
        apply: () => {
          state.coop.feed += 5;
          showToast("Dapat 5 Pakan Ayam!");
        },
      },
    ];

    const choices = deals.map((d) => ({
      label: merchant.bought[d.id] ? `✅ ${d.name} (Habis)` : `${d.name} (${d.cost}G)`,
      cls: "green",
      disabled: !!merchant.bought[d.id] || state.gold < d.cost,
      onClick: () => {
        state.gold -= d.cost;
        merchant.bought[d.id] = true;
        d.apply();
        AudioFX.coin();
        saveState();
        updateHUD();
        openRakaTrade();
      },
    }));
    choices.push({ label: "Tutup", onClick: closeModals });

    const intro = st.rakaDiscount
      ? "Khusus buat yang milih bertahan di sini, kuberi potongan harga 25%."
      : "Ini barang yang kubawa lewat rute timur hari ini. Aku di sini sampai jam 19:00.";
    openDialogue("🎒 Raka", intro, choices);
  }

  // --- Hubungkan ke NPC, Pedagang, Shipping Bin & Indikator ---
  openPakTaniDialogue = function () {
    const st = getRT();
    const { season, isFestival } = getSeasonInfo();

    if (!st.seen.act1) return playAct1();
    if (st.seen.act2 && !st.seen.act3 && (st.earnedSeason >= 250 || state.gold >= 300 || state.coop.chickens >= 1)) return playAct3();
    if ((state.day >= 7 || isFestival) && !st.seen.act5) return playAct5();

    let msg = `Musim ${season.name} begini tanahnya lagi bagus. Mau cari bibit apa?`;
    if (st.darmaCold) msg = "Katanya lagi nimbang-nimbang tawaran makelar kota ya? Terserah sih, lahan punya kamu.";
    else if (isFestival) msg = `Hari ${season.festivalName} nih. Kotak jual lagi tinggi harganya, jangan lupa setor panen.`;
    else if (state.weather === "rain") msg = "Hujan turun. Lumayan, tenaga nggak habis buat nyiram hari ini.";
    else if (getNpcHearts() >= 3) msg = "Makin kelihatan rapi kebun sebelah. Ada yang kurang buat hari ini?";

    openDialogue("👨‍🌾 Pak Darma", msg, [
      { label: "🏪 Buka Kios", onClick: () => openModal("shop", "seeds") },
      {
        label: state.npc.talkedToday ? "💬 Sudah Ngobrol" : "💬 Ngobrol (+5 ❤️)",
        cls: "secondary",
        disabled: state.npc.talkedToday,
        onClick: () => {
          state.npc.talkedToday = true;
          state.npc.points = Math.min(100, state.npc.points + 5);
          AudioFX.harvest();
          saveState();
          const reply = st.darmaCold
            ? "Hm. Ya udah, kalau masih di sini, urus aja kebunnya baik-baik."
            : "Ngobrol bentar lumayan bikin nggak sepi. Jangan lupa cek papan misi juga.";
          openDialogue("👨‍🌾 Pak Darma", reply, [{ label: "Tutup", onClick: closeModals }]);
        },
      },
      { label: "🎁 Beri Hadiah", cls: "green", onClick: () => openModal("shop", "npc") },
      { label: "📖 Catatan", onClick: openRuteTimurJournal },
      { label: "Tutup", onClick: closeModals },
    ]);
  };

  openMerchantDialogue = function () {
    const st = getRT();
    const { isFestival } = getSeasonInfo();

    if (!st.seen.act2) return playAct2();
    if (state.day >= 5 && !st.seen.act4) return playAct4();
    if ((state.day >= 7 || isFestival) && !st.seen.act5) return playAct5();
    openRakaTrade();
  };

  // Ikuti jadwal Pedagang Keliling (setiap 5 hari sekali dengan kemungkinan 50%)
  const _rtOrigSetupMerchant = setupMerchantForToday;
  setupMerchantForToday = function () {
    _rtOrigSetupMerchant();
  };

  // Catat total hasil jual dari Shipping Bin tanpa ubah fungsi lama
  const _rtOrigInteract = interactTile;
  interactTile = function (tx, ty) {
    const prevGold = state.gold;
    _rtOrigInteract(tx, ty);
    if (tx === BIN.x && ty === BIN.y && state.gold > prevGold) {
      getRT().earnedSeason += state.gold - prevGold;
      saveState();
    }
  };

  // Tanda "❗" saat ada babak cerita siap dipicu
  const _rtOrigDrawPlayer = drawPlayer;
  drawPlayer = function () {
    _rtOrigDrawPlayer();
    if (currentZone !== "farm") return;
    const sx = (SHOP.x1 + 1.5) * TILE;
    const sy = (SHOP.y2 + 0.35) * TILE;
    if (hasDarmaStory()) {
      drawWorldLabel(sx, sy - 46, "❗ Pak Darma", "rgba(176, 86, 22, 0.95)");
    }
    if (hasRakaStory()) {
      drawWorldLabel(merchant.x, merchant.y - 54, "❗ Raka", "rgba(108, 45, 165, 0.95)");
    }
  };

  // Pasang tombol 📖 Catatan otomatis di HUD
  let btnStory = document.getElementById("btn-story");
  if (!btnStory) {
    const hudRight = document.querySelector(".hud-right");
    if (hudRight) {
      btnStory = document.createElement("button");
      btnStory.id = "btn-story";
      btnStory.className = "icon-btn";
      btnStory.title = "Catatan Rute Timur";
      btnStory.textContent = "📖";
      hudRight.prepend(btnStory);
    }
  }
  if (btnStory) {
    const cleanBtn = btnStory.cloneNode(true);
    btnStory.replaceWith(cleanBtn);
    cleanBtn.addEventListener("click", openRuteTimurJournal);
  }

  // =========================
  // 13. EVENT LISTENERS & LOOP
  // =========================
    // =========================
  // PATCH: DIALOG NPC, JALAN TIMUR & PEDAGANG KELILING
  // =========================
  const dialogueBox = document.getElementById("dialogue-box");
  const dlgSpeaker = document.getElementById("dlg-speaker");
  const dlgText = document.getElementById("dlg-text");
  const dlgChoices = document.getElementById("dlg-choices");

  const merchant = {
    state: "away", // "away" | "entering" | "parked" | "leaving"
    lastDay: null,
    x: (COLS + 0.6) * TILE,
    y: 4.5 * TILE,
    visitsToday: false,
    arrivalMin: 480,
    leaveMin: 1140,
    walkTimer: 0,
    bought: {},
  };

  function setupMerchantForToday() {
    merchant.lastDay = state.day;
    merchant.state = "away";
    merchant.x = (COLS + 0.6) * TILE;
    merchant.y = 4.5 * TILE;
    merchant.bought = {};

    // Pedagang keliling hanya berpeluang datang setiap 5 hari sekali (Hari 5, 10, 15, ...) dengan peluang 50%
    const isMerchantCycleDay = state.day >= 5 && state.day % 5 === 0;
    if (isMerchantCycleDay) {
      if (!state.merchantSchedule || state.merchantSchedule.day !== state.day) {
        state.merchantSchedule = { day: state.day, visits: Math.random() < 0.5 };
        saveState();
      }
      merchant.visitsToday = !!state.merchantSchedule.visits;
    } else {
      merchant.visitsToday = false;
    }
    merchant.arrivalMin = 480; // Datang jam 08:00
    merchant.leaveMin = 1140;  // Pulang jam 19:00
  }

  function openDialogue(speaker, text, choices = []) {
    closeModals();
    activeModal = "dialogue";
    dlgSpeaker.textContent = speaker;
    dlgText.textContent = text;
    dlgChoices.innerHTML = "";
    choices.forEach((c) => {
      const btn = document.createElement("button");
      btn.className = `action-btn ${c.cls || ""}`;
      btn.textContent = c.label;
      btn.disabled = !!c.disabled;
      btn.addEventListener("click", c.onClick);
      dlgChoices.appendChild(btn);
    });
    dialogueBox.classList.remove("hidden");
  }

  function openPakTaniDialogue() {
    const { season, isFestival } = getSeasonInfo();
    const hearts = getNpcHearts();
    let msg = `Halo! Musim ${season.name} begini pas banget buat bercocok tanam.`;
    if (isFestival) msg = `Selamat ${season.festivalName}! Jual hasil panenmu hari ini, harganya naik 50%!`;
    else if (state.weather === "rain") msg = "Hujan turun nih, kebunmu otomatis basah semua hari ini.";
    else if (hearts >= 3) msg = "Kebunmu makin ramai aja! Ada yang bisa kubantu?";

    openDialogue("👨‍🌾 Pak Tani", msg, [
      { label: "🏪 Buka Kios", onClick: () => openModal("shop", "seeds") },
      {
        label: state.npc.talkedToday ? "💬 Sudah Ngobrol" : "💬 Ngobrol (+5 ❤️)",
        cls: "secondary",
        disabled: state.npc.talkedToday,
        onClick: () => {
          state.npc.talkedToday = true;
          state.npc.points = Math.min(100, state.npc.points + 5);
          AudioFX.harvest();
          saveState();
          openDialogue("👨‍🌾 Pak Tani", "Makasih sudah mampir ngobrol! Jangan lupa cek papan misi ya.", [
            { label: "Tutup", onClick: closeModals },
          ]);
        },
      },
      { label: "🎁 Beri Hadiah", cls: "green", onClick: () => openModal("shop", "npc") },
      { label: "Tutup", onClick: closeModals },
    ]);
  }

  function openMerchantDialogue() {
    const deals = [
      {
        id: "tonic",
        label: "🧪 Ramuan +50⚡ (45G)",
        cost: 45,
        apply: () => {
          state.stamina = Math.min(MAX_STAMINA, state.stamina + 50);
          showToast("Stamina pulih +50!");
        },
      },
      {
        id: "fertilizer",
        label: "✨ Pupuk Kilat Semua Tanaman +1 Hr (90G)",
        cost: 90,
        apply: () => {
          for (const p of Object.values(state.farm)) {
            if (p.crop) p.growth += 1;
          }
          showToast("Semua tanaman tumbuh 1 hari lebih cepat!");
        },
      },
      {
        id: "feedpack",
        label: "🌾 Pakan x5 Promo (30G)",
        cost: 30,
        apply: () => {
          state.coop.feed += 5;
          showToast("Dapat 5 Pakan Ayam!");
        },
      },
    ];

    const choices = deals.map((d) => ({
      label: merchant.bought[d.id] ? `✅ ${d.label.split(" (")[0]} (Habis)` : d.label,
      cls: "green",
      disabled: !!merchant.bought[d.id] || state.gold < d.cost,
      onClick: () => {
        state.gold -= d.cost;
        merchant.bought[d.id] = true;
        d.apply();
        AudioFX.coin();
        saveState();
        updateHUD();
        openMerchantDialogue();
      },
    }));
    choices.push({ label: "Tutup", onClick: closeModals });

    openDialogue(
      "🎒 Pedagang Keliling",
      "Permisi! Aku baru lewat dari jalan timur. Aku bawa barang langka sampai jam 19:00, mau lihat?",
      choices
    );
  }

  function drawMerchant() {
    if (currentZone !== "farm" || merchant.state === "away") return;
    const mx = merchant.x;
    const my = merchant.y;
    const bob = merchant.state === "parked" ? 0 : Math.abs(Math.sin(merchant.walkTimer)) * 3;

    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(mx, my + 8, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const merchImg = spriteReady("npc_merchant");
    if (merchImg) {
      const mH = 52;
      const mW = Math.round(mH * (merchImg.naturalWidth / merchImg.naturalHeight));
      const flipX = merchant.state === "entering" ? -1 : 1;
      ctx.save();
      ctx.translate(mx, my + 6 - bob);
      ctx.scale(flipX, 1);
      ctx.drawImage(merchImg, -mW / 2, -mH + 6, mW, mH);
      ctx.restore();
    } else {
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(mx - 14, my - 14 - bob, 28, 16);
      ctx.fillStyle = "#6c3fb5";
      ctx.fillRect(mx - 10, my - 15 - bob, 20, 18);

      ctx.fillStyle = "#f2c6a0";
      ctx.beginPath();
      ctx.arc(mx, my - 21 - bob, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#eab308";
      ctx.fillRect(mx - 10, my - 30 - bob, 20, 6);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(mx - 2, my - 29 - bob, 4, 4);
    }

    if (merchant.state === "parked") {
      drawWorldLabel(mx, my - 48, "🎒 PEDAGANG", "rgba(92, 45, 145, 0.92)");
    }
  }

  // Sambungkan otomatis ke fungsi lama tanpa ubah kode lama
  const _origOpenModal = openModal;
  openModal = function (type, subTab = null) {
    dialogueBox.classList.add("hidden");
    _origOpenModal(type, subTab);
  };

  const _origCloseModals = closeModals;
  closeModals = function () {
    dialogueBox.classList.add("hidden");
    _origCloseModals();
  };

  const _origInteractTile = interactTile;
  interactTile = function (tx, ty) {
    if (isSleeping || activeModal) return;
    if (currentZone !== "farm") return _origInteractTile(tx, ty);
    const wx = (tx + 0.5) * TILE;
    const wy = (ty + 0.5) * TILE;

    if (inRect(tx, ty, SHOP)) {
      player.swingTimer = 0.18;
      openPakTaniDialogue();
      return;
    }
    if (merchant.state === "parked" && Math.hypot(wx - merchant.x, wy - merchant.y) < TILE * 1.25) {
      player.swingTimer = 0.18;
      openMerchantDialogue();
      return;
    }
    if (tx >= COLS - 2 && (ty === 4 || ty === 5)) {
      showToast("🛤️ Jalur menuju Desa Lembah — Area desa akan hadir di update berikutnya!");
      return;
    }
    _origInteractTile(tx, ty);
  };

  const _origUpdate = update;
  update = function (dt) {
    _origUpdate(dt);
    if (isSleeping || activeModal) return;

    if (merchant.lastDay !== state.day) setupMerchantForToday();
    if (!merchant.visitsToday) return;

    if (merchant.state === "away" && state.minutes >= merchant.arrivalMin && state.minutes < merchant.leaveMin) {
      merchant.state = "entering";
      AudioFX.harvest();
      showToast("🎒 Pedagang Keliling datang dari jalan timur!");
    } else if (merchant.state === "entering") {
      merchant.walkTimer += dt * 8;
      const targetX = 14.5 * TILE;
      const targetY = 5.5 * TILE;
      if (merchant.x > targetX) merchant.x = Math.max(targetX, merchant.x - 85 * dt);
      else if (merchant.y < targetY) merchant.y = Math.min(targetY, merchant.y + 85 * dt);
      else merchant.state = "parked";
    } else if (merchant.state === "parked" && state.minutes >= merchant.leaveMin) {
      merchant.state = "leaving";
      showToast("🎒 Pedagang Keliling bersiap pulang ke desa...");
    } else if (merchant.state === "leaving") {
      merchant.walkTimer += dt * 8;
      const roadY = 4.5 * TILE;
      if (merchant.y > roadY) merchant.y = Math.max(roadY, merchant.y - 85 * dt);
      else {
        merchant.x += 85 * dt;
        if (merchant.x > (COLS + 0.8) * TILE) {
          merchant.state = "away";
          merchant.visitsToday = false;
        }
      }
    }
  };

  const _origDrawTerrain = drawTerrain;
  drawTerrain = function (timeSec) {
    _origDrawTerrain(timeSec);
    const { season } = getSeasonInfo();
    // Jalur Batu Lebar menuju Desa (Sisi Timur — Persiapan Update Desa)
    for (let py = 4; py <= 5; py++) {
      ctx.fillStyle = (COLS - 1 + py) % 2 === 0 ? season.grassA : season.grassB;
      ctx.fillRect((COLS - 1) * TILE, py * TILE, TILE, TILE);
    }
    const roadStartX = 16 * TILE;
    const roadW = (COLS - 16) * TILE;
    drawCobblePathRect(roadStartX, 4 * TILE + 6, roadW, 2 * TILE - 12);

    // Pagar kayu rapi di sisi utara & selatan jalur menuju desa
    ctx.fillStyle = "#7c4d2b";
    for (let fx = 17; fx < COLS; fx += 2) {
      ctx.fillRect(fx * TILE + 6, 3.82 * TILE, 8, 12);
      ctx.fillRect(fx * TILE + 6, 5.95 * TILE, 8, 12);
    }
    ctx.fillStyle = "#9c663d";
    ctx.fillRect(17 * TILE + 6, 3.9 * TILE, (COLS - 17) * TILE - 12, 4);
    ctx.fillRect(17 * TILE + 6, 6.02 * TILE, (COLS - 17) * TILE - 12, 4);

    // Papan penunjuk jalur desa di ujung timur
    drawWorldLabel((COLS - 1.5) * TILE, 3.7 * TILE, "➡️ JALUR KE DESA", "rgba(52, 84, 48, 0.94)");
  };

  const _origDrawPlayer = drawPlayer;
  drawPlayer = function () {
    drawMerchant();
    _origDrawPlayer();
  };

  window.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) return;
    keys[e.code] = true;

    if (e.code === "Escape" && activeModal) {
      closeModals();
      return;
    }

    if (!activeModal && ["Space", "KeyE", "Enter"].includes(e.code)) {
      e.preventDefault();
      const target = getFacingTile();
      interactTile(target.x, target.y);
    }

    if (!activeModal && e.key >= "1" && e.key <= "9" && Number(e.key) <= HOTBAR_ITEMS.length) {
      activeToolIndex = Number(e.key) - 1;
      renderHotbar();
    } else if (!activeModal && e.key === "0" && HOTBAR_ITEMS.length >= 10) {
      activeToolIndex = 9;
      renderHotbar();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  canvas.addEventListener("click", (e) => {
    if (activeModal) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX + cam.x;
    const my = (e.clientY - rect.top) * scaleY + cam.y;
    const tx = Math.floor(mx / TILE);
    const ty = Math.floor(my / TILE);

    if (zoneHooks.onCanvasClick && zoneHooks.onCanvasClick(tx, ty, mx, my)) {
      return;
    }

    const dist = Math.hypot(tx + 0.5 - player.x / TILE, ty + 0.5 - player.y / TILE);
    if (dist <= 2.4) {
      const dx = tx + 0.5 - player.x / TILE;
      const dy = ty + 0.5 - player.y / TILE;
      player.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
      interactTile(tx, ty);
    } else {
      showToast("Terlalu jauh! Jalan mendekat dulu.");
    }
  });

  // Kontrol Sentuh — Analog Joystick Virtual (360° & Multi-touch)
  const analogStickEl = document.getElementById("analog-stick");
  const analogKnobEl = document.getElementById("analog-knob");

  if (analogStickEl && analogKnobEl) {
    const DEADZONE = 0.14;

    const resetAnalog = () => {
      analogInput.x = 0;
      analogInput.y = 0;
      analogInput.active = false;
      analogInput.pointerId = null;
      analogStickEl.classList.remove("active");
      analogKnobEl.style.transform = "translate(-50%, -50%) translate3d(0px, 0px, 0)";
    };

    const updateAnalogFromPoint = (clientX, clientY) => {
      const rect = analogStickEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const knobRadius = (analogKnobEl.offsetWidth || 50) / 2;
      const maxRadius = Math.max(20, rect.width / 2 - knobRadius * 0.45);

      const rawX = clientX - centerX;
      const rawY = clientY - centerY;
      const dist = Math.hypot(rawX, rawY);
      const clampedDist = Math.min(dist, maxRadius);
      const angle = Math.atan2(rawY, rawX);
      const clampedX = dist > 0 ? Math.cos(angle) * clampedDist : 0;
      const clampedY = dist > 0 ? Math.sin(angle) * clampedDist : 0;

      analogKnobEl.style.transform = `translate(-50%, -50%) translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;

      const norm = clampedDist / maxRadius;
      if (norm <= DEADZONE) {
        analogInput.x = 0;
        analogInput.y = 0;
      } else {
        const scaled = (norm - DEADZONE) / (1 - DEADZONE);
        analogInput.x = Math.cos(angle) * scaled;
        analogInput.y = Math.sin(angle) * scaled;
      }
    };

    analogStickEl.addEventListener("pointerdown", (e) => {
      if (analogInput.active) return;
      e.preventDefault();
      analogInput.active = true;
      analogInput.pointerId = e.pointerId;
      analogStickEl.classList.add("active");
      if (analogStickEl.setPointerCapture) {
        try { analogStickEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
      updateAnalogFromPoint(e.clientX, e.clientY);
    });

    analogStickEl.addEventListener("pointermove", (e) => {
      if (!analogInput.active || e.pointerId !== analogInput.pointerId) return;
      e.preventDefault();
      updateAnalogFromPoint(e.clientX, e.clientY);
    });

    const endAnalog = (e) => {
      if (!analogInput.active) return;
      if (e && e.pointerId !== undefined && e.pointerId !== analogInput.pointerId) return;
      resetAnalog();
    };

    analogStickEl.addEventListener("pointerup", endAnalog);
    analogStickEl.addEventListener("pointercancel", endAnalog);
    analogStickEl.addEventListener("lostpointercapture", endAnalog);
    window.addEventListener("blur", resetAnalog);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) resetAnalog();
    });
  }

  document.getElementById("btn-touch-action").addEventListener("click", () => {
    const target = getFacingTile();
    interactTile(target.x, target.y);
  });

  // Tab Kios
  document.querySelectorAll("#shop-tabs .tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShopTab = btn.dataset.tab;
      renderShop();
    });
  });

  // Tombol HUD & Modal
  document.getElementById("btn-quest").addEventListener("click", () => openModal("quest"));
  document.getElementById("btn-save").addEventListener("click", () => openModal("save"));
  document.getElementById("btn-mute").addEventListener("click", (e) => {
    const muted = AudioFX.toggleMute();
    e.currentTarget.textContent = muted ? "🔇" : "🔊";
  });

  // Mode Landscape & Fullscreen Responsif (HP / Mobile)
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const rotateOverlay = document.getElementById("rotate-overlay");
  const btnEnterLandscapeFs = document.getElementById("btn-enter-landscape-fs");
  const btnDismissRotate = document.getElementById("btn-dismiss-rotate");
  let rotateDismissed = false;

  const isMobileDevice = () =>
    (window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches) ||
    ("ontouchstart" in window && Math.min(window.innerWidth, window.innerHeight) <= 900) ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

  const isFullscreenActive = () =>
    !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement);

  function syncMobileViewport() {
    const vw = (window.visualViewport && window.visualViewport.width) || window.innerWidth;
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const isLandscape = vw > vh;
    const mobile = isMobileDevice();
    const isMobileLandscape = isLandscape && (mobile || vh <= 540);
    const fsActive = isFullscreenActive();

    document.body.classList.toggle("mobile-landscape", isMobileLandscape);
    document.body.classList.toggle("is-fullscreen", fsActive);

    if (btnFullscreen) {
      btnFullscreen.textContent = fsActive ? "🗗" : "⛶";
      btnFullscreen.title = fsActive ? "Keluar Layar Penuh" : "Layar Penuh (Fullscreen)";
    }

    if (rotateOverlay) {
      const shouldShowRotate = mobile && !isLandscape && !rotateDismissed;
      rotateOverlay.classList.toggle("hidden", !shouldShowRotate);
    }

    // Sesuaikan resolusi canvas secara dinamis di mode landscape HP agar penuh tanpa gepeng
    if (isMobileLandscape) {
      const worldW = COLS * TILE;
      const worldH = ROWS * TILE;
      const aspect = Math.max(1.2, vw / Math.max(1, vh));
      let targetH = 540;
      let targetW = Math.round(targetH * aspect);
      if (targetW > worldW) {
        targetW = worldW;
        targetH = Math.round(targetW / aspect);
      }
      targetH = Math.min(worldH, Math.max(360, targetH));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    } else if (canvas.width !== 864 || canvas.height !== 624) {
      canvas.width = 864;
      canvas.height = 624;
    }
  }

  async function enterFullscreenLandscape() {
    const rootEl = document.documentElement;
    try {
      if (!isFullscreenActive()) {
        if (rootEl.requestFullscreen) {
          await rootEl.requestFullscreen({ navigationUI: "hide" });
        } else if (rootEl.webkitRequestFullscreen) {
          await rootEl.webkitRequestFullscreen();
        }
      }
    } catch (_) {}

    if (isMobileDevice() && screen.orientation && screen.orientation.lock) {
      try {
        await screen.orientation.lock("landscape");
      } catch (_) {}
    }

    setTimeout(syncMobileViewport, 80);
  }

  async function toggleFullscreen() {
    if (isFullscreenActive()) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
      } catch (_) {}
      if (screen.orientation && screen.orientation.unlock) {
        try { screen.orientation.unlock(); } catch (_) {}
      }
      setTimeout(syncMobileViewport, 80);
    } else {
      await enterFullscreenLandscape();
    }
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener("click", () => {
      toggleFullscreen();
    });
  }

  if (btnEnterLandscapeFs) {
    btnEnterLandscapeFs.addEventListener("click", async () => {
      await enterFullscreenLandscape();
      if (window.innerWidth <= window.innerHeight) {
        showToast("Putar HP ke posisi mendatar (landscape) untuk layar penuh.");
      }
    });
  }

  if (btnDismissRotate) {
    btnDismissRotate.addEventListener("click", () => {
      rotateDismissed = true;
      if (rotateOverlay) rotateOverlay.classList.add("hidden");
    });
  }

  window.addEventListener("resize", syncMobileViewport);
  window.addEventListener("orientationchange", () => setTimeout(syncMobileViewport, 140));
  document.addEventListener("fullscreenchange", syncMobileViewport);
  document.addEventListener("webkitfullscreenchange", syncMobileViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncMobileViewport);
  }
  syncMobileViewport();

  document.getElementById("btn-close-shop").addEventListener("click", closeModals);
  document.getElementById("btn-close-quest").addEventListener("click", closeModals);
  document.getElementById("btn-close-save").addEventListener("click", closeModals);

  [shopModal, questModal, saveModal].forEach((m) => {
    m.addEventListener("click", (e) => {
      if (e.target === m) closeModals();
    });
  });

  // Ekspor / Impor / Reset Save
  document.getElementById("btn-export-copy").addEventListener("click", async () => {
    saveTextarea.value = JSON.stringify(state);
    saveTextarea.select();
    try {
      await navigator.clipboard.writeText(saveTextarea.value);
      showToast("Save JSON disalin ke clipboard!");
    } catch {
      document.execCommand("copy");
      showToast("Save JSON disalin!");
    }
  });

  document.getElementById("btn-import-load").addEventListener("click", () => {
    try {
      const parsed = JSON.parse(saveTextarea.value.trim());
      if (typeof parsed.day !== "number" || typeof parsed.gold !== "number") {
        throw new Error("Format tidak valid");
      }
      state = normalizeState(parsed);
      saveState();
      updateHUD();
      renderHotbar();
      closeModals();
      AudioFX.upgrade();
      showToast("Save berhasil dimuat!");
    } catch {
      AudioFX.error();
      showToast("Gagal memuat! Pastikan teks JSON valid.");
    }
  });

  document.getElementById("btn-reset-save").addEventListener("click", () => {
    if (!confirm("Reset semua progres Harvest Valley v3 dari awal?")) return;
    state = defaultState();
    player.x = 2.5 * TILE;
    player.y = 4.4 * TILE;
    saveState();
    updateHUD();
    renderHotbar();
    closeModals();
    showToast("Save direset. Selamat bertani dari awal!");
  });

  // =========================
  // PATCH FISHING MINI-GAME (KOLAM)
  // =========================
  const fishing = {
    active: false,
    phase: "idle", // "idle" | "waiting" | "reeling"
    waitTimer: 0,
    cursor: 0.5,
    dir: 1,
    fish: null,
    zoneStart: 0.35,
    zoneWidth: 0.25,
    bobberX: (POND.x1 + 1.5) * TILE,
    bobberY: (POND.y1 + 1.5) * TILE,
  };

  const fishingBox = document.createElement("div");
  fishingBox.id = "fishing-box";
  fishingBox.className = "fishing-box hidden";
  fishingBox.innerHTML = `
    <div class="fishing-head">
      <span id="fish-title">🎣 Melempar kail...</span>
      <button id="btn-fish-cancel" class="icon-btn" title="Batal (Esc)">✕</button>
    </div>
    <div class="fish-track">
      <div id="fish-zone" class="fish-zone hidden"></div>
      <div id="fish-sweet" class="fish-sweet hidden"></div>
      <div id="fish-cursor" class="fish-cursor hidden"></div>
    </div>
    <div class="fishing-actions">
      <span id="fish-hint" class="fishing-hint">Tunggu ikan menggigit...</span>
      <button id="btn-fish-pull" type="button" class="action-btn green">🎣 TARIK!</button>
    </div>
  `;
  document.querySelector(".stage-wrap").appendChild(fishingBox);

  const fishTitleEl = fishingBox.querySelector("#fish-title");
  const fishZoneEl = fishingBox.querySelector("#fish-zone");
  const fishSweetEl = fishingBox.querySelector("#fish-sweet");
  const fishCursorEl = fishingBox.querySelector("#fish-cursor");
  const fishHintEl = fishingBox.querySelector("#fish-hint");
  const btnFishPull = fishingBox.querySelector("#btn-fish-pull");

  function pickFish() {
    const { isFestival } = getSeasonInfo();
    const isNight = state.minutes >= 18 * 60;
    const isRain = state.weather === "rain";
    const r = Math.random();
    const koiChance = isNight || isFestival ? 0.16 : 0.07;
    const bassChance = 0.22;
    const catfishChance = isRain ? 0.38 : 0.27;
    if (r < koiChance) return FISH_POOL.koi;
    if (r < koiChance + bassChance) return FISH_POOL.bass;
    if (r < koiChance + bassChance + catfishChance) return FISH_POOL.catfish;
    return FISH_POOL.carp;
  }

  function stopFishing() {
    if (!fishing.active) return;
    fishing.active = false;
    fishing.phase = "idle";
    fishingBox.classList.add("hidden");
    if (activeModal === "fishing") activeModal = null;
  }

  function startFishing(wx, wy) {
    if (fishing.active || isSleeping || activeModal) return;
    if (getBasketTotal() >= getBasketMax()) {
      AudioFX.error();
      showToast("Keranjang penuh! Jual dulu di Shipping Bin sebelum memancing.");
      return;
    }
    if (!useStamina(6)) return;

    const minX = POND.x1 * TILE + 20;
    const maxX = (POND.x2 + 1) * TILE - 20;
    const minY = POND.y1 * TILE + 20;
    const maxY = (POND.y2 + 1) * TILE - 20;
    fishing.bobberX = Math.max(minX, Math.min(maxX, wx));
    fishing.bobberY = Math.max(minY, Math.min(maxY, wy));

    fishing.fish = pickFish();
    fishing.zoneWidth = fishing.fish.zone;
    fishing.zoneStart = 0.14 + Math.random() * (0.72 - fishing.zoneWidth);
    fishing.cursor = 0.08;
    fishing.dir = 1;
    fishing.waitTimer = 0.85 + Math.random() * 1.45;
    fishing.phase = "waiting";
    fishing.active = true;
    fishing.startedAt = performance.now();
    activeModal = "fishing";
    for (const k of Object.keys(keys)) keys[k] = false;

    fishZoneEl.style.left = `${fishing.zoneStart * 100}%`;
    fishZoneEl.style.width = `${fishing.zoneWidth * 100}%`;
    const sweetW = fishing.zoneWidth * 0.28;
    const sweetLeft = fishing.zoneStart + (fishing.zoneWidth - sweetW) / 2;
    fishSweetEl.style.left = `${sweetLeft * 100}%`;
    fishSweetEl.style.width = `${sweetW * 100}%`;

    fishZoneEl.classList.add("hidden");
    fishSweetEl.classList.add("hidden");
    fishCursorEl.classList.add("hidden");
    fishTitleEl.textContent = "🎣 Menunggu ikan menggigit...";
    fishHintEl.textContent = "Jangan tarik dulu — tunggu tanda (!) di kolam";
    btnFishPull.textContent = "⏳ Tunggu...";
    fishingBox.classList.remove("hidden");

    AudioFX.water();
    spawnParticles(fishing.bobberX, fishing.bobberY, "#60d5fa", 10);
    updateHUD();
  }

  function pullFishing() {
    if (!fishing.active) return;
    if (performance.now() - (fishing.startedAt || 0) < 180) return;
    if (fishing.phase === "waiting") {
      AudioFX.error();
      spawnParticles(fishing.bobberX, fishing.bobberY, "#93c5fd", 8);
      spawnText(fishing.bobberX, fishing.bobberY - 12, "Terlalu cepat!", "#fca5a5");
      showToast("Terlalu cepat! Tunggu sampai ikan menggigit dulu.");
      stopFishing();
      return;
    }

    const fish = fishing.fish;
    const inZone = fishing.cursor >= fishing.zoneStart && fishing.cursor <= fishing.zoneStart + fishing.zoneWidth;
    if (inZone) {
      const center = fishing.zoneStart + fishing.zoneWidth / 2;
      const isPerfect = Math.abs(fishing.cursor - center) <= fishing.zoneWidth * 0.16;
      state.basket[fish.id] = (state.basket[fish.id] || 0) + 1;
      updateQuests("catch_fish", 1); gainSkillXp("fishing", 15);
      if (isPerfect) state.gold += 6;

      AudioFX.harvest();
      spawnParticles(fishing.bobberX, fishing.bobberY, fish.color, 18);
      spawnText(
        fishing.bobberX,
        fishing.bobberY - 14,
        isPerfect ? `✨ ${fish.icon} ${fish.name} (+6G)` : `+1 ${fish.icon} ${fish.name}`,
        isPerfect ? "#ffd866" : "#a7f3d0"
      );
      showToast(
        isPerfect
          ? `✨ Tangkapan Sempurna! Dapat ${fish.icon} ${fish.name} (${fish.rarity}) + bonus 6G!`
          : `Mantap! Dapat ${fish.icon} ${fish.name} (${fish.rarity} • ${getItemSellPrice(fish.id)}G di Shipping Bin)!`
      );
      saveState();
      updateHUD();
    } else {
      AudioFX.error();
      spawnParticles(fishing.bobberX, fishing.bobberY, "#93c5fd", 10);
      spawnText(fishing.bobberX, fishing.bobberY - 12, "Lepas!", "#fca5a5");
      showToast("Ikannya lepas! Tarik pas garis putih masuk zona hijau.");
    }
    stopFishing();
  }

  btnFishPull.addEventListener("click", pullFishing);
  fishingBox.querySelector("#btn-fish-cancel").addEventListener("click", stopFishing);

  const touchActionBtnEl = document.getElementById("btn-touch-action");
  if (touchActionBtnEl) {
    touchActionBtnEl.addEventListener("click", () => {
      if (fishing.active) pullFishing();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (!fishing.active) return;
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) return;
    if (["Space", "Enter", "KeyE"].includes(e.code)) {
      e.preventDefault();
      pullFishing();
    } else if (e.code === "Escape") {
      e.preventDefault();
      stopFishing();
    }
  });

  const _fishOrigCloseModals = closeModals;
  closeModals = function () {
    stopFishing();
    _fishOrigCloseModals();
  };

  const _fishOrigUpdate = update;
  update = function (dt) {
    _fishOrigUpdate(dt);
    if (!fishing.active) return;

    if (fishing.phase === "waiting") {
      fishing.waitTimer -= dt;
      if (fishing.waitTimer <= 0) {
        fishing.phase = "reeling";
        fishZoneEl.classList.remove("hidden");
        fishSweetEl.classList.remove("hidden");
        fishCursorEl.classList.remove("hidden");
        fishTitleEl.textContent = `🐟 IKAN MENGGIGIT! (${fishing.fish.rarity})`;
        fishHintEl.textContent = "Tekan Spasi / Klik TARIK di zona hijau!";
        btnFishPull.textContent = "🎣 TARIK!";
        AudioFX.cluck();
        spawnParticles(fishing.bobberX, fishing.bobberY, "#fff", 12);
        spawnText(fishing.bobberX, fishing.bobberY - 18, "❗ GIGIT!", "#ffd866");
      }
    } else if (fishing.phase === "reeling") {
      fishing.cursor += fishing.dir * fishing.fish.speed * dt;
      if (fishing.cursor >= 0.98) {
        fishing.cursor = 0.98;
        fishing.dir = -1;
      } else if (fishing.cursor <= 0.02) {
        fishing.cursor = 0.02;
        fishing.dir = 1;
      }
      fishCursorEl.style.left = `${fishing.cursor * 100}%`;
    }
  };

  const _fishOrigDrawPlayer = drawPlayer;
  drawPlayer = function () {
    _fishOrigDrawPlayer();
    if (!fishing.active) return;

    const nowSec = performance.now() / 1000;
    const bobOffset = fishing.phase === "reeling" ? Math.sin(nowSec * 22) * 3.5 : Math.sin(nowSec * 4) * 1.8;
    const bx = fishing.bobberX;
    const by = fishing.bobberY + bobOffset;

    ctx.save();
    // Tali pancing melengkung dari tangan pemain ke pelampung
    ctx.strokeStyle = "rgba(245, 248, 255, 0.85)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(player.x + 8, player.y - 14);
    ctx.quadraticCurveTo((player.x + bx) / 2, Math.min(player.y, by) - 28, bx, by);
    ctx.stroke();

    // Riak air di sekitar pelampung
    const ringR = 7 + ((nowSec * 18) % 10);
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, 0.65 - (ringR - 7) / 14)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(bx, by + 3, ringR, ringR * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Pelampung merah-putih
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(bx, by - 2, 4.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(bx, by - 2, 4.5, 0, Math.PI);
    ctx.fill();

    if (fishing.phase === "reeling") {
      drawWorldLabel(bx, by - 16, "❗ TARIK!", "rgba(185, 28, 28, 0.92)");
    }
    ctx.restore();
  };

  // =========================
  // PATCH MULTIPLAYER: FIREBASE REALTIME CO-OP
  // =========================
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCMtwKpYKesnNYHLLg-W8RbqSK3JGTc8Bg",
    authDomain: "multiplayer-harvest-88de5.firebaseapp.com",
    databaseURL: "https://multiplayer-harvest-88de5-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "multiplayer-harvest-88de5",
    storageBucket: "multiplayer-harvest-88de5.firebasestorage.app",
    messagingSenderId: "879895192193",
    appId: "1:879895192193:web:2dfa92671d8e4f24b22380",
  };

  let fbDb = null;
  const mp = {
    connected: false,
    roomCode: "",
    myId: "p_" + Math.random().toString(36).slice(2, 9),
    myName: localStorage.getItem("hv_mp_name") || "Petani",
    myColor: ["#2a9d8f", "#e76f51", "#457b9d", "#9b5de5", "#e9c46a"][Math.floor(Math.random() * 5)],
    roomRef: null,
    myRef: null,
    chatListenerRef: null,
    remotes: {},
    syncTimer: 0,
    lastSent: "",
    joinedAt: 0,
    chatOpen: false,
    chatBubbles: {},
    emotes: {},
    emoteTsSeen: {},
    mySleepVote: false,
    sleepExecuting: false,
    rosterExpanded: true,
  };

  // Tambah tombol 🌐 & 💬 di HUD, Modal Multiplayer, serta Panel Chat Realtime
  const hudRightEl = document.querySelector(".hud-right");
  const btnMp = document.createElement("button");
  btnMp.id = "btn-mp";
  btnMp.className = "icon-btn";
  btnMp.title = "Multiplayer Online";
  btnMp.textContent = "🌐";

  const btnChat = document.createElement("button");
  btnChat.id = "btn-chat";
  btnChat.className = "icon-btn rel-btn";
  btnChat.title = "Chat Co-op (T)";
  btnChat.innerHTML = '💬<span id="chat-dot" class="dot hidden"></span>';

  if (hudRightEl) {
    hudRightEl.prepend(btnChat);
    hudRightEl.prepend(btnMp);
  }
  const chatDot = btnChat.querySelector("#chat-dot");

  const mpModal = document.createElement("div");
  mpModal.className = "modal hidden";
  mpModal.innerHTML = `
    <div class="modal-card">
      <div class="modal-head">
        <h3>🌐 Co-op Online (Firebase)</h3>
        <button id="btn-close-mp" class="icon-btn">✕</button>
      </div>
      <p id="mp-status" class="modal-sub">Status: Mode Solo (Offline)</p>
      <div class="item-list" style="margin-bottom:10px;">
        <input id="mp-name" type="text" maxlength="14" placeholder="Nama kamu..."
          style="padding:8px;border-radius:6px;border:1px solid var(--border);background:#121813;color:#fff;user-select:text;" />
        <input id="mp-room" type="text" maxlength="12" placeholder="Kode Room (contoh: KEBUN1)"
          style="padding:8px;border-radius:6px;border:1px solid var(--border);background:#121813;color:#fff;text-transform:uppercase;user-select:text;" />
      </div>
      <div class="save-actions">
        <button id="btn-mp-join" class="action-btn green">🚀 Buat / Gabung Room</button>
        <button id="btn-mp-leave" class="action-btn danger hidden">🚪 Keluar Room</button>
      </div>
    </div>
  `;
  const stageWrapEl = document.querySelector(".stage-wrap");
  stageWrapEl.appendChild(mpModal);

  const chatPanel = document.createElement("div");
  chatPanel.id = "chat-panel";
  chatPanel.className = "chat-panel hidden";
  chatPanel.innerHTML = `
    <div class="chat-head">
      <div class="chat-title">
        <span>💬 Chat Room</span>
        <span id="chat-room-badge" class="chat-room-badge">Offline</span>
      </div>
      <button id="btn-close-chat" class="icon-btn" title="Tutup Chat (Esc)">✕</button>
    </div>
    <div id="chat-messages" class="chat-messages"></div>
    <form id="chat-form" class="chat-form" autocomplete="off">
      <input id="chat-input" class="chat-input" type="text" maxlength="140" placeholder="Gabung room dulu..." disabled />
      <button id="chat-send" type="submit" class="action-btn green chat-send" disabled>Kirim</button>
    </form>
  `;
  stageWrapEl.appendChild(chatPanel);

  // Daftar Pemain Online + Bar Emote Cepat (tampil saat masuk Room Co-op)
  const coopHudEl = document.createElement("div");
  coopHudEl.id = "coop-hud";
  coopHudEl.className = "coop-hud hidden";
  coopHudEl.innerHTML = `
    <div class="coop-roster">
      <div id="coop-roster-head" class="coop-roster-head" title="Klik untuk sembunyikan/tampilkan daftar">
        <span id="coop-roster-title">🟢 Online (1)</span>
        <span id="coop-roster-arrow">▾</span>
      </div>
      <div id="coop-players" class="coop-players"></div>
    </div>
    <div class="coop-emotes" title="Kirim Emote Cepat">
      <button type="button" class="emote-btn" data-emote="👋">👋</button>
      <button type="button" class="emote-btn" data-emote="❤️">❤️</button>
      <button type="button" class="emote-btn" data-emote="🌾">🌾</button>
      <button type="button" class="emote-btn" data-emote="😂">😂</button>
      <button type="button" class="emote-btn" data-emote="🎉">🎉</button>
    </div>
  `;
  stageWrapEl.appendChild(coopHudEl);

  // Banner Vote Tidur Bareng
  const sleepBannerEl = document.createElement("div");
  sleepBannerEl.id = "sleep-banner";
  sleepBannerEl.className = "sleep-banner hidden";
  sleepBannerEl.innerHTML = `
    <span id="sleep-banner-text">🛏️ Tidur bareng: 1/2 siap</span>
    <button id="btn-sleep-agree" type="button" class="action-btn green">🛏️ Siap Tidur</button>
    <button id="btn-sleep-cancel" type="button" class="action-btn danger hidden">Batal</button>
  `;
  stageWrapEl.appendChild(sleepBannerEl);

  const mpStatus = mpModal.querySelector("#mp-status");
  const mpNameInput = mpModal.querySelector("#mp-name");
  const mpRoomInput = mpModal.querySelector("#mp-room");
  const btnMpJoin = mpModal.querySelector("#btn-mp-join");
  const btnMpLeave = mpModal.querySelector("#btn-mp-leave");
  mpNameInput.value = mp.myName;

  const chatRoomBadge = chatPanel.querySelector("#chat-room-badge");
  const chatMessagesEl = chatPanel.querySelector("#chat-messages");
  const chatForm = chatPanel.querySelector("#chat-form");
  const chatInput = chatPanel.querySelector("#chat-input");
  const chatSendBtn = chatPanel.querySelector("#chat-send");

  const coopRosterHead = coopHudEl.querySelector("#coop-roster-head");
  const coopRosterTitle = coopHudEl.querySelector("#coop-roster-title");
  const coopRosterArrow = coopHudEl.querySelector("#coop-roster-arrow");
  const coopPlayersEl = coopHudEl.querySelector("#coop-players");

  const sleepBannerText = sleepBannerEl.querySelector("#sleep-banner-text");
  const btnSleepAgree = sleepBannerEl.querySelector("#btn-sleep-agree");
  const btnSleepCancel = sleepBannerEl.querySelector("#btn-sleep-cancel");

  coopRosterHead.addEventListener("click", () => {
    mp.rosterExpanded = !mp.rosterExpanded;
    coopPlayersEl.classList.toggle("hidden", !mp.rosterExpanded);
    coopRosterArrow.textContent = mp.rosterExpanded ? "▾" : "▸";
  });

  function sendEmote(icon) {
    mp.emotes[mp.myId] = { icon, expiresAt: performance.now() + 2800 };
    AudioFX.plant();
    if (mp.connected && mp.myRef) {
      mp.myRef.update({ emote: { icon, ts: Date.now() } });
    }
  }

  coopHudEl.querySelectorAll(".emote-btn").forEach((btn) => {
    btn.addEventListener("click", () => sendEmote(btn.dataset.emote));
  });

  function setMySleepVote(flag) {
    if (!mp.connected || !mp.myRef) return;
    mp.mySleepVote = !!flag;
    mp.myRef.update({ sleepVote: mp.mySleepVote });
    if (mp.mySleepVote) {
      showToast("🛏️ Siap tidur! Menunggu teman lainnya ikut tidur...");
    } else {
      showToast("Vote tidur dibatalkan.");
    }
  }

  btnSleepAgree.addEventListener("click", () => setMySleepVote(true));
  btnSleepCancel.addEventListener("click", () => setMySleepVote(false));

  function renderCoopRoster(allPlayers) {
    const entries = Object.entries(allPlayers || {}).filter(([, d]) => !!d);
    const total = Math.max(1, entries.length);
    coopRosterTitle.textContent = `🟢 ${mp.roomCode} (${total} online)`;
    coopPlayersEl.innerHTML = "";

    entries.sort(([idA], [idB]) => (idA === mp.myId ? -1 : idB === mp.myId ? 1 : idA.localeCompare(idB)));
    for (const [id, data] of entries) {
      const chip = document.createElement("div");
      chip.className = "coop-player-chip";

      const dot = document.createElement("span");
      dot.className = "coop-color-dot";
      dot.style.background = data.color || "#2a9d8f";

      const label = document.createElement("span");
      const crown = mp.championId && mp.championId === id ? "👑 " : "";
      const baseName = id === mp.myId ? `${data.name || mp.myName} (Kamu)` : (data.name || "Teman");
      const zoneTag = data.zone === "mine" ? ` [⛏️Lt.${data.mineFloor || 1}]` : "";
      const sleepTag = data.sleepVote ? " 💤" : "";
      label.textContent = `${crown}${baseName}${zoneTag}${sleepTag}`;

      chip.append(dot, label);
      coopPlayersEl.appendChild(chip);
    }
  }

  function updateSleepVoteState(allPlayers) {
    const entries = Object.entries(allPlayers || {}).filter(([, d]) => !!d);
    const total = entries.length;
    const votes = entries.filter(([, d]) => !!d.sleepVote).length;
    const myEntry = allPlayers ? allPlayers[mp.myId] : null;
    mp.mySleepVote = !!(myEntry && myEntry.sleepVote);

    if (total >= 2 && votes > 0 && votes < total) {
      sleepBannerText.textContent = `🛏️ Tidur bareng: ${votes}/${total} siap`;
      btnSleepAgree.classList.toggle("hidden", mp.mySleepVote);
      btnSleepCancel.classList.toggle("hidden", !mp.mySleepVote);
      sleepBannerEl.classList.remove("hidden");
    } else {
      sleepBannerEl.classList.add("hidden");
    }

    if (total >= 2 && votes === total && !mp.sleepExecuting && !isSleeping) {
      mp.sleepExecuting = true;
      const sortedIds = entries.map(([id]) => id).sort();
      const isLeader = sortedIds[0] === mp.myId;
      if (isLeader) {
        _fbOrigSleep("Semua pemain tidur bareng!");
        const resetVotes = {};
        for (const id of sortedIds) {
          resetVotes[`${id}/sleepVote`] = false;
        }
        mp.roomRef.child("players").update(resetVotes);
        mp.roomRef.child("farm").set(state.farm);
        mp.roomRef.child("meta").set({ day: state.day, weather: state.weather });
        mp.mySleepVote = false;
        setTimeout(() => {
          mp.sleepExecuting = false;
        }, 1800);
      }
    }
  }

  function clearMovementKeys() {
    for (const k of Object.keys(keys)) keys[k] = false;
  }

  function formatChatTime(ts) {
    const d = ts ? new Date(ts) : new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function openMpModal() {
    closeModals();
    activeModal = "mp";
    mpModal.classList.remove("hidden");
  }

  function setChatOpen(open, focusInput = false) {
    mp.chatOpen = !!open;
    chatPanel.classList.toggle("hidden", !mp.chatOpen);
    if (mp.chatOpen) {
      chatDot.classList.add("hidden");
      chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
      if (focusInput && mp.connected) {
        clearMovementKeys();
        chatInput.focus();
      }
    } else if (document.activeElement === chatInput) {
      chatInput.blur();
    }
  }

  function renderChatOfflineState() {
    chatRoomBadge.textContent = "Offline";
    chatRoomBadge.classList.remove("online");
    chatInput.disabled = true;
    chatInput.value = "";
    chatInput.placeholder = "Gabung room dulu...";
    chatSendBtn.disabled = true;
    chatMessagesEl.innerHTML = "";

    const note = document.createElement("div");
    note.className = "chat-offline-note";
    const text = document.createElement("span");
    text.textContent = "Gabung Room Co-op dulu untuk chat realtime dengan teman!";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "action-btn green";
    btn.textContent = "🌐 Buat / Gabung Room";
    btn.addEventListener("click", openMpModal);
    note.append(text, btn);
    chatMessagesEl.appendChild(note);
  }

  function appendChatMessage(msg) {
    if (!msg || !msg.text) return;

    const item = document.createElement("div");
    if (msg.type === "system") {
      item.className = "chat-msg system";
      item.textContent = msg.text;
    } else {
      const isMine = msg.senderId === mp.myId;
      item.className = isMine ? "chat-msg mine" : "chat-msg";

      const meta = document.createElement("div");
      meta.className = "chat-msg-meta";

      const author = document.createElement("span");
      author.className = "chat-author";
      author.style.color = msg.color || "#69c97b";
      author.textContent = isMine ? `${msg.name || mp.myName} (Kamu)` : (msg.name || "Teman");

      const time = document.createElement("span");
      time.className = "chat-time";
      time.textContent = formatChatTime(msg.ts);

      const body = document.createElement("div");
      body.className = "chat-text";
      body.textContent = msg.text;

      meta.append(author, time);
      item.append(meta, body);
    }

    chatMessagesEl.appendChild(item);
    while (chatMessagesEl.children.length > 50) {
      chatMessagesEl.removeChild(chatMessagesEl.firstChild);
    }
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  }

  function sendChatMessage(rawText) {
    const text = rawText.trim().slice(0, 140);
    if (!text) return;
    if (!mp.connected || !mp.roomRef) {
      showToast("Gabung Room Co-op dulu untuk mengirim chat!");
      return;
    }
    mp.roomRef.child("chat").push({
      type: "msg",
      senderId: mp.myId,
      name: mp.myName,
      color: mp.myColor,
      text,
      ts: firebase.database.ServerValue.TIMESTAMP,
    });
  }

  renderChatOfflineState();

  [mpNameInput, mpRoomInput].forEach((el) => {
    el.addEventListener("keydown", (e) => e.stopPropagation());
  });

  chatInput.addEventListener("focus", clearMovementKeys);
  chatInput.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.code === "Escape") {
      e.preventDefault();
      setChatOpen(false);
    }
  });

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = chatInput.value;
    if (!val.trim()) return;
    sendChatMessage(val);
    chatInput.value = "";
  });

  btnChat.addEventListener("click", () => {
    setChatOpen(!mp.chatOpen, !mp.chatOpen);
  });
  chatPanel.querySelector("#btn-close-chat").addEventListener("click", () => {
    setChatOpen(false);
  });

  window.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.code === "KeyT" && !activeModal) {
      e.preventDefault();
      setChatOpen(true, true);
    } else if (e.code === "Escape" && !activeModal && mp.chatOpen) {
      e.preventDefault();
      setChatOpen(false);
    }
  });

  function initFirebase() {
    if (fbDb) return true;
    if (typeof window.firebase === "undefined") {
      showToast("Script Firebase belum dipasang di index.html!");
      return false;
    }
    if (!FIREBASE_CONFIG.databaseURL || FIREBASE_CONFIG.databaseURL.includes("GANTI")) {
      showToast("Isi dulu FIREBASE_CONFIG di game.js!");
      return false;
    }
    if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    fbDb = firebase.database();
    return true;
  }

  function leaveRoom() {
    if (!mp.connected) return;
    if (mp.roomRef) {
      mp.roomRef.child("chat").push({
        type: "system",
        text: `${mp.myName} keluar dari room.`,
        ts: firebase.database.ServerValue.TIMESTAMP,
      });
    }
    if (mp.myRef) mp.myRef.remove();
    if (mp.chatListenerRef) {
      mp.chatListenerRef.off();
      mp.chatListenerRef = null;
    }
    if (mp.roomRef) {
      mp.roomRef.child("players").off();
      mp.roomRef.child("farm").off();
      mp.roomRef.child("meta").off();
    }
    mp.connected = false;
    mp.roomCode = "";
    mp.remotes = {};
    mp.chatBubbles = {};
    mp.emotes = {};
    mp.emoteTsSeen = {};
    mp.mySleepVote = false;
    mp.sleepExecuting = false;
    btnMp.textContent = "🌐";
    mpStatus.textContent = "Status: Mode Solo (Offline)";
    btnMpLeave.classList.add("hidden");
    chatDot.classList.add("hidden");
    coopHudEl.classList.add("hidden");
    sleepBannerEl.classList.add("hidden");
    renderChatOfflineState();
    showToast("Keluar dari room. Kembali ke Mode Solo.");
  }

  async function joinRoom() {
    if (!initFirebase()) return;
    const name = (mpNameInput.value.trim() || "Petani").slice(0, 14);
    const code = mpRoomInput.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!code) {
      showToast("Masukkan Kode Room dulu (misal: KEBUN1)!");
      return;
    }

    if (mp.connected) leaveRoom();
    mp.myName = name;
    mp.roomCode = code;
    mp.joinedAt = Date.now();
    mp.chatBubbles = {};
    mp.emotes = {};
    mp.emoteTsSeen = {};
    mp.mySleepVote = false;
    mp.sleepExecuting = false;
    localStorage.setItem("hv_mp_name", name);

    mp.roomRef = fbDb.ref("rooms/" + code);
    mp.myRef = mp.roomRef.child("players/" + mp.myId);

    try {
      // Cek apakah room sudah punya kebun; jika belum, pakai kebun saat ini
      const farmSnap = await mp.roomRef.child("farm").once("value");
      if (!farmSnap.exists()) {
        await mp.roomRef.child("farm").set(state.farm);
        await mp.roomRef.child("meta").set({ day: state.day, weather: state.weather });
      }

      // Daftarkan posisi diri sendiri + hapus otomatis saat tutup tab
      await mp.myRef.set({
        name: mp.myName,
        color: mp.myColor,
        x: Math.round(player.x),
        y: Math.round(player.y),
        facing: player.facing,
        moving: false,
        sleepVote: false,
      });
      mp.myRef.onDisconnect().remove();

      // Sinkronkan pemain lain, daftar online, emote cepat, & vote tidur
      mp.roomRef.child("players").on("value", (snap) => {
        const all = snap.val() || {};
        const next = {};
        for (const [id, data] of Object.entries(all)) {
          if (id === mp.myId || !data) continue;
          const prev = mp.remotes[id];
          next[id] = {
            name: data.name || "Teman",
            color: data.color || "#2a9d8f",
            x: prev ? prev.x : data.x,
            y: prev ? prev.y : data.y,
            tx: data.x,
            ty: data.y,
            facing: data.facing || "down",
            moving: !!data.moving,
            sleepVote: !!data.sleepVote,
            zone: data.zone || "farm",
            mineFloor: Number(data.mineFloor) || 1,
            walkTimer: prev ? prev.walkTimer : 0,
          };

          if (data.emote && data.emote.icon && data.emote.ts) {
            const seenTs = mp.emoteTsSeen[id] || 0;
            if (data.emote.ts > seenTs && data.emote.ts >= mp.joinedAt - 1500) {
              mp.emoteTsSeen[id] = data.emote.ts;
              mp.emotes[id] = { icon: data.emote.icon, expiresAt: performance.now() + 2800 };
            }
          }
        }
        mp.remotes = next;
        renderCoopRoster(all);
        updateSleepVoteState(all);
      });

      // Sinkronkan lahan kebun realtime
      mp.roomRef.child("farm").on("value", (snap) => {
        const fbFarm = snap.val();
        if (!fbFarm) return;
        for (const k of Object.keys(state.farm)) {
          if (fbFarm[k]) {
            state.farm[k] = {
              tilled: !!fbFarm[k].tilled,
              watered: !!fbFarm[k].watered,
              crop: fbFarm[k].crop || null,
              growth: Number(fbFarm[k].growth) || 0,
            };
          }
        }
      });

      // Sinkronkan hari & cuaca saat tidur bareng / ganti hari
      mp.roomRef.child("meta").on("value", (snap) => {
        const meta = snap.val();
        if (!meta) return;
        if (meta.day && meta.day !== state.day) {
          state.day = meta.day;
          state.weather = meta.weather || "sunny";
          state.minutes = 360;
          state.stamina = MAX_STAMINA;
          state.npc.talkedToday = false;
          state.npc.giftedToday = false;
          mp.mySleepVote = false;
          mp.sleepExecuting = false;
          sleepBannerEl.classList.add("hidden");

          const { season, dayInSeason, isFestival } = getSeasonInfo();
          fadeTitle.textContent = `${season.icon} ${season.name} — Hari ${dayInSeason}/7`;
          fadeSub.textContent = isFestival
            ? `🎉 Selamat ${season.festivalName}! Semua hasil panen dijual +50% hari ini.`
            : state.weather === "rain"
            ? "🌧️ Hari ini hujan! Semua lahan otomatis tersiram."
            : "☀️ Selamat pagi! Hari baru dimulai bareng teman room.";
          fadeOverlay.classList.remove("hidden");
          setTimeout(() => fadeOverlay.classList.add("hidden"), 1500);

          saveState();
          updateHUD();
          renderHotbar();
          showToast(`☀️ Hari berganti ke Hari ${state.day} (Sinkron Room)`);
        }
      });

      // Aktifkan Chat Realtime Room
      chatMessagesEl.innerHTML = "";
      chatRoomBadge.textContent = code;
      chatRoomBadge.classList.add("online");
      chatInput.disabled = false;
      chatInput.placeholder = "Ketik pesan... (Enter kirim)";
      chatSendBtn.disabled = false;

      mp.chatListenerRef = mp.roomRef.child("chat").limitToLast(40);
      mp.chatListenerRef.on("child_added", (snap) => {
        const msg = snap.val();
        if (!msg) return;
        appendChatMessage(msg);

        const isLive = !msg.ts || msg.ts >= mp.joinedAt - 1500;
        if (isLive && msg.type !== "system") {
          if (msg.senderId) {
            mp.chatBubbles[msg.senderId] = {
              text: msg.text,
              expiresAt: performance.now() + 4500,
            };
          }
          if (!mp.chatOpen && msg.senderId !== mp.myId) {
            chatDot.classList.remove("hidden");
          }
        }
      });

      mp.roomRef.child("chat").push({
        type: "system",
        text: `${mp.myName} bergabung ke room!`,
        ts: firebase.database.ServerValue.TIMESTAMP,
      });

      mp.connected = true;
      btnMp.textContent = "🟢";
      mpStatus.textContent = `Terhubung di Room: ${code} (Bagikan kode ini ke teman)`;
      btnMpLeave.classList.remove("hidden");
      coopHudEl.classList.remove("hidden");
      closeModals();
      AudioFX.upgrade();
      showToast(`Masuk Room ${code}! Tekan 💬 atau T untuk chat & pakai emote cepat.`);
    } catch (err) {
      AudioFX.error();
      showToast("Gagal terhubung ke Firebase. Cek config & Test Mode.");
      console.error(err);
    }
  }

  const _fbOrigOpenModal = openModal;
  openModal = function (type, subTab = null) {
    mpModal.classList.add("hidden");
    _fbOrigOpenModal(type, subTab);
  };

  const _fbOrigCloseModals = closeModals;
  closeModals = function () {
    mpModal.classList.add("hidden");
    _fbOrigCloseModals();
  };

  btnMp.addEventListener("click", openMpModal);
  mpModal.querySelector("#btn-close-mp").addEventListener("click", () => closeModals());
  mpModal.addEventListener("click", (e) => {
    if (e.target === mpModal) closeModals();
  });
  btnMpJoin.addEventListener("click", joinRoom);
  btnMpLeave.addEventListener("click", leaveRoom);

  // Kirim hanya petak kebun yang berubah saat mencangkul/siram/tanam/panen
  const _fbOrigInteract = interactTile;
  interactTile = function (tx, ty) {
    if (!mp.connected) return _fbOrigInteract(tx, ty);
    const before = {};
    for (const [k, v] of Object.entries(state.farm)) before[k] = JSON.stringify(v);
    _fbOrigInteract(tx, ty);
    const updates = {};
    for (const [k, v] of Object.entries(state.farm)) {
      if (JSON.stringify(v) !== before[k]) updates[k] = v;
    }
    if (Object.keys(updates).length > 0) {
      mp.roomRef.child("farm").update(updates);
    }
  };

  // Sinkronkan ganti hari & Vote Tidur Bareng saat Co-op
  const _fbOrigSleep = startSleep;
  startSleep = function (reason) {
    const isAutoNight = typeof reason === "string" && reason.includes("22:00");
    const remoteCount = Object.keys(mp.remotes).length;

    if (mp.connected && mp.roomRef && !isAutoNight && remoteCount > 0) {
      if (!mp.mySleepVote) {
        setMySleepVote(true);
      } else {
        showToast("Kamu sudah siap tidur! Menunggu teman lainnya...");
      }
      return;
    }

    _fbOrigSleep(reason);
    if (mp.connected && mp.roomRef) {
      mp.mySleepVote = false;
      if (mp.myRef) mp.myRef.update({ sleepVote: false });
      mp.roomRef.child("farm").set(state.farm);
      mp.roomRef.child("meta").set({ day: state.day, weather: state.weather });
    }
  };

  // Update posisi sendiri ke Firebase (tiap 90ms) & haluskan gerakan teman
  const _fbOrigUpdate = update;
  update = function (dt) {
    _fbOrigUpdate(dt);
    if (!mp.connected) return;

    mp.syncTimer += dt;
    if (mp.syncTimer >= 0.09) {
      mp.syncTimer = 0;
      const payload = {
        x: Math.round(player.x),
        y: Math.round(player.y),
        facing: player.facing,
        moving: player.moving,
        zone: currentZone,
        mineFloor: mp.myMineFloor || 1,
      };
      const sig = `${payload.x},${payload.y},${payload.facing},${payload.moving},${payload.zone},${payload.mineFloor}`;
      if (sig !== mp.lastSent) {
        mp.lastSent = sig;
        mp.myRef.update(payload);
      }
    }

    for (const r of Object.values(mp.remotes)) {
      r.x += (r.tx - r.x) * Math.min(1, dt * 12);
      r.y += (r.ty - r.y) * Math.min(1, dt * 12);
      r.walkTimer = r.moving ? r.walkTimer + dt * 10 : 0;
    }
  };

  function drawSpeechBubble(cx, cy, rawText) {
    const text = rawText.length > 34 ? rawText.slice(0, 33) + "…" : rawText;
    ctx.save();
    ctx.font = "bold 11.5px sans-serif";
    const w = Math.max(36, ctx.measureText(text).width + 16);
    const h = 22;
    const bx = Math.max(w / 2 + 8, Math.min(canvas.width - w / 2 - 8, cx));
    const by = Math.max(h + 8, cy);

    ctx.fillStyle = "rgba(255, 252, 240, 0.96)";
    ctx.strokeStyle = "#253326";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx - w / 2, by - h, w, h, 8);
    ctx.fill();
    ctx.stroke();

    const tipX = Math.max(bx - w / 2 + 10, Math.min(bx + w / 2 - 10, cx));
    ctx.beginPath();
    ctx.moveTo(tipX - 5, by - 1);
    ctx.lineTo(tipX + 5, by - 1);
    ctx.lineTo(tipX, by + 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1b241c";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx, by - h / 2 + 0.5);
    ctx.restore();
  }

  function drawEmoteBadge(cx, cy, icon, remainingMs) {
    const t = Math.max(0, Math.min(1, remainingMs / 2800));
    const floatY = (1 - t) * 14 + Math.sin(performance.now() / 130) * 3;
    const alpha = t < 0.2 ? t / 0.2 : 1;
    const y = Math.max(24, cy - floatY);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(24, 33, 25, 0.88)";
    ctx.strokeStyle = "#ffd866";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = "18px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(icon, cx, y + 1);
    ctx.restore();
  }

  // Gambar karakter teman, balon chat, & emote di Canvas (sesuai zona & lantai)
  const _fbOrigDrawPlayer = drawPlayer;
  drawPlayer = function () {
    const now = performance.now();
    const myFloor = mp.myMineFloor || 1;
    for (const [id, r] of Object.entries(mp.remotes)) {
      const rZone = r.zone || "farm";
      if (rZone !== currentZone) continue;
      if (currentZone === "mine" && (r.mineFloor || 1) !== myFloor) continue;

      const bob = r.moving ? Math.abs(Math.sin(r.walkTimer)) * 4 : 0;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + 8, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = r.color;
      ctx.fillRect(r.x - 10, r.y - 15 - bob, 20, 17);
      ctx.fillStyle = "#3565a8";
      ctx.fillRect(r.x - 9, r.y - 8 - bob, 18, 10);

      ctx.fillStyle = "#f5cca6";
      ctx.beginPath();
      ctx.arc(r.x, r.y - 21 - bob, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e6b84c";
      ctx.fillRect(r.x - 13, r.y - 29 - bob, 26, 4);
      ctx.fillRect(r.x - 8, r.y - 35 - bob, 16, 7);

      const crown = mp.championId && mp.championId === id ? "👑 " : "";
      const nameText = `${crown}${r.sleepVote ? `${r.name} 💤` : r.name}`;
      drawWorldLabel(r.x, r.y - 40 - bob, nameText, "rgba(26, 74, 62, 0.9)");

      let hasBubble = false;
      const bubble = mp.chatBubbles[id];
      if (bubble) {
        if (now < bubble.expiresAt) {
          drawSpeechBubble(r.x, r.y - 56 - bob, bubble.text);
          hasBubble = true;
        } else {
          delete mp.chatBubbles[id];
        }
      }

      const em = mp.emotes[id];
      if (em) {
        if (now < em.expiresAt) {
          drawEmoteBadge(r.x, r.y - (hasBubble ? 92 : 66) - bob, em.icon, em.expiresAt - now);
        } else {
          delete mp.emotes[id];
        }
      }
    }

    _fbOrigDrawPlayer();

    const myBob = player.moving ? Math.abs(Math.sin(player.walkTimer)) * 4 : 0;
    if (mp.championId && mp.championId === mp.myId) {
      ctx.font = "16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("👑", player.x, player.y - 40 - myBob);
    }

    let myHasBubble = false;
    const myBubble = mp.chatBubbles[mp.myId];
    if (myBubble) {
      if (now < myBubble.expiresAt) {
        drawSpeechBubble(player.x, player.y - 48 - myBob, myBubble.text);
        myHasBubble = true;
      } else {
        delete mp.chatBubbles[mp.myId];
      }
    }

    const myEmote = mp.emotes[mp.myId];
    if (myEmote) {
      if (now < myEmote.expiresAt) {
        drawEmoteBadge(player.x, player.y - (myHasBubble ? 84 : 58) - myBob, myEmote.icon, myEmote.expiresAt - now);
      } else {
        delete mp.emotes[mp.myId];
      }
    }
  };

  // =========================================================
  // PATCH V4: GUA TAMBANG, PERTAHANAN HAMA & METEOR,
  //           BANGUN DESA, DAPUR MASAK, RUSH ORDER & LOMBA
  // =========================================================
  const ORE_INFO = {
    copper: { id: "copper", name: "Tembaga", icon: "🪨", color: "#d97706" },
    gold_ore: { id: "gold_ore", name: "Bijih Emas", icon: "✨", color: "#facc15" },
    crystal: { id: "crystal", name: "Kristal Bintang", icon: "💎", color: "#38bdf8" },
  };

  const FOOD_DEFS = {
    omelette: {
      id: "omelette",
      name: "Telur Dadar Hangat",
      icon: "🍳",
      hp: 0,
      stamina: 45,
      buffSpeed: 0,
      buffPower: 0,
      cookTime: 3,
      desc: "Pulihkan +45⚡ Stamina (Masak: 3 dtk)",
      reqText: "1× 🥚 Telur Segar",
      canCook: () => (state.basket.egg || 0) >= 1,
      consume: () => { state.basket.egg -= 1; },
    },
    herbal_tea: {
      id: "herbal_tea",
      name: "Teh Herbal Madu",
      icon: "🍵",
      hp: 45,
      stamina: 20,
      buffSpeed: 0,
      buffPower: 0,
      cookTime: 4,
      desc: "❤️ Healing +45 HP & +20⚡ Stamina (Masak: 4 dtk)",
      reqText: "2× 🥕 Wortel atau 1× 🍓 Stroberi",
      canCook: () => (state.basket.strawberry || 0) >= 1 || (state.basket.turnip || 0) >= 2,
      consume: () => {
        if ((state.basket.strawberry || 0) >= 1) state.basket.strawberry -= 1;
        else state.basket.turnip -= 2;
      },
    },
    veggie_soup: {
      id: "veggie_soup",
      name: "Sup Sayur Kebun",
      icon: "🥣",
      hp: 15,
      stamina: 55,
      buffSpeed: 0,
      buffPower: 0,
      cookTime: 5,
      desc: "Pulihkan +55⚡ Stamina & +15❤️ HP (Masak: 5 dtk)",
      reqText: "2× Tanaman Panen apa saja",
      canCook: () => Object.keys(CROPS).reduce((s, k) => s + (state.basket[k] || 0), 0) >= 2,
      consume: () => {
        let need = 2;
        for (const k of Object.keys(CROPS)) {
          while (need > 0 && (state.basket[k] || 0) > 0) {
            state.basket[k] -= 1;
            need -= 1;
          }
        }
      },
    },
    grilled_fish: {
      id: "grilled_fish",
      name: "Ikan Bakar Bumbu",
      icon: "🐟",
      hp: 0,
      stamina: 65,
      buffSpeed: 45,
      buffPower: 0,
      cookTime: 6,
      desc: "+65⚡ Stamina & 🏃 Lari Cepat +35% (45 dtk · Masak: 6 dtk)",
      reqText: "1× Ikan apa saja",
      canCook: () => Object.keys(FISH_POOL).reduce((s, k) => s + (state.basket[k] || 0), 0) >= 1,
      consume: () => {
        for (const k of Object.keys(FISH_POOL)) {
          if ((state.basket[k] || 0) > 0) {
            state.basket[k] -= 1;
            break;
          }
        }
      },
    },
    berry_pie: {
      id: "berry_pie",
      name: "Pai Spesial Lembah",
      icon: "🍰",
      hp: 20,
      stamina: 100,
      buffSpeed: 60,
      buffPower: 60,
      cookTime: 7,
      desc: "+100⚡ Penuh + +20❤️ HP + Buff Lari & Tebas (60 dtk · Masak: 7 dtk)",
      reqText: "1× 🍓/🍈/🎃 + 1× 🥚 Telur",
      canCook: () =>
        (state.basket.egg || 0) >= 1 &&
        ((state.basket.strawberry || 0) + (state.basket.melon || 0) + (state.basket.pumpkin || 0) >= 1),
      consume: () => {
        state.basket.egg -= 1;
        for (const k of ["strawberry", "melon", "pumpkin"]) {
          if ((state.basket[k] || 0) > 0) {
            state.basket[k] -= 1;
            break;
          }
        }
      },
    },
    golden_stew: {
      id: "golden_stew",
      name: "Semur Labu Spesial",
      icon: "🍲",
      hp: 100,
      stamina: 40,
      buffSpeed: 0,
      buffPower: 45,
      cookTime: 8,
      desc: "❤️ Healing +100 HP Penuh + +40⚡ Stamina + Tebas Kuat 45 dtk (Masak: 8 dtk)",
      reqText: "1× 🎃/🍈/🌽 + 1× 🥚 Telur + 1× Ikan",
      canCook: () =>
        (state.basket.egg || 0) >= 1 &&
        ((state.basket.pumpkin || 0) + (state.basket.melon || 0) + (state.basket.corn || 0) >= 1) &&
        Object.keys(FISH_POOL).reduce((s, k) => s + (state.basket[k] || 0), 0) >= 1,
      consume: () => {
        state.basket.egg -= 1;
        for (const k of ["pumpkin", "melon", "corn"]) {
          if ((state.basket[k] || 0) > 0) {
            state.basket[k] -= 1;
            break;
          }
        }
        for (const k of Object.keys(FISH_POOL)) {
          if ((state.basket[k] || 0) > 0) {
            state.basket[k] -= 1;
            break;
          }
        }
      },
    },
  };

  const STRUCTURE_DEFS = {
    sprinkler: {
      id: "sprinkler",
      name: "Sprinkler Otomatis 3×3",
      icon: "💦",
      gold: 260,
      ores: { copper: 4 },
      onFarmPlotOnly: true,
      solid: false,
      desc: "Pasang di petak kebun: otomatis menyiram 3×3 petak tiap pagi!",
    },
    scarecrow: {
      id: "scarecrow",
      name: "Orang-orangan Sawah",
      icon: "🎃",
      gold: 190,
      ores: { copper: 2 },
      onFarmPlotOnly: false,
      solid: false,
      desc: "Otomatis mengusir Gagak Pencuri dalam radius 4.5 petak (+12G).",
    },
    turret: {
      id: "turret",
      name: "Menara Kristal Penjaga",
      icon: "⚡",
      gold: 210,
      ores: { gold_ore: 2, crystal: 1 },
      onFarmPlotOnly: false,
      solid: true,
      desc: "Menembak petir otomatis ke semua Hama (Gagak, Babi Hutan, Slime)!",
    },
    windmill: {
      id: "windmill",
      name: "Kincir Angin Desa",
      icon: "🌬️",
      gold: 300,
      ores: { copper: 3, gold_ore: 2 },
      onFarmPlotOnly: false,
      solid: true,
      desc: "Menghasilkan +85G tiap pagi & mempercepat tumbuh 2 tanaman!",
    },
  };

  const SWORD_TIERS = [
    null,
    { lv: 1, name: "Pedang & Beliung Besi", dmg: 18, range: 1.45 },
    { lv: 2, name: "Pedang Tembaga Tempa", dmg: 32, range: 1.6, gold: 350, ores: { copper: 5 } },
    { lv: 3, name: "Pedang Kristal Bintang", dmg: 54, range: 1.85, gold: 850, ores: { gold_ore: 6, crystal: 4 } },
  ];

  const adv = {
    slashCooldown: 0,
    invulnTimer: 0,
    slashArcs: [],
    turretBeams: [],
    turretTimer: 0,
    speedBuffTimer: 0,
    powerBuffTimer: 0,
    goldenFeverTimer: 0,
    nextEventTimer: 32,
    firstMeteorSpawned: !!state.meteor,
    pestTimer: 26,
    pests: [],
    buildMode: null, // null | "dismantle" | structureId
    rushCollapsed: false,
    rushCombo: 0,
    rushOrder: null,
    rushNextDelay: 2,
    prevFishTotal: Object.keys(FISH_POOL).reduce((s, k) => s + (state.basket[k] || 0), 0),
    contest: {
      active: false,
      id: "",
      endsAt: 0,
      myScore: 0,
      scores: {},
      resolvedId: "",
      attachedRoomRef: null,
    },
  };

  const mine = {
    floor: 1,
    exitTile: { x: 2, y: 2 },
    stairsTile: { x: 15, y: 10 },
    stairsOpen: false,
    clearedCount: 0,
    rocks: {},
    monsters: [],
  };
  mp.myMineFloor = 1;

  // --- Tambah Tombol HUD: 🏗️ Bangun, 🍳 Dapur, 🏆 Lomba ---
  const btnBuild = document.createElement("button");
  btnBuild.id = "btn-build";
  btnBuild.className = "icon-btn";
  btnBuild.title = "Bangun Desa & Tempa Senjata (B)";
  btnBuild.textContent = "🏗️";

  const btnCook = document.createElement("button");
  btnCook.id = "btn-cook";
  btnCook.className = "icon-btn";
  btnCook.title = "Dapur Masak & Makanan (C / Q makan cepat)";
  btnCook.textContent = "🍳";

  const btnContest = document.createElement("button");
  btnContest.id = "btn-contest";
  btnContest.className = "icon-btn";
  btnContest.title = "Mulai Lomba Lembah 90 Detik!";
  btnContest.textContent = "🏆";

  if (hudRightEl) {
    hudRightEl.prepend(btnContest);
    hudRightEl.prepend(btnCook);
    hudRightEl.prepend(btnBuild);
  }

  // --- Overlay HUD Kiri-Atas: Info Gua Tambang / Bijih / Buff / Boss Bar ---
  const zoneHudEl = document.createElement("div");
  zoneHudEl.className = "zone-hud";
  zoneHudEl.innerHTML = `
    <div id="mine-pill" class="zone-pill hidden">
      <span id="mine-pill-text">⛏️ Gua Tambang — Lt. 1</span>
      <button id="btn-mine-exit" type="button" class="action-btn" style="padding:2px 7px;font-size:11px;">🪜 Keluar</button>
    </div>
    <div id="ore-strip" class="ore-strip">
      <span title="Bijih Tembaga">🪨 <strong id="ui-ore-copper">0</strong></span>
      <span title="Bijih Emas">✨ <strong id="ui-ore-gold">0</strong></span>
      <span title="Kristal Bintang">💎 <strong id="ui-ore-crystal">0</strong></span>
    </div>
    <div id="buff-pill" class="buff-pill hidden"></div>
    <div id="boss-bar-wrap" class="boss-bar-wrap hidden">
      <div class="boss-bar-title">
        <span id="boss-bar-name">👑 Raja Slime</span>
        <span id="boss-bar-hp">200/200</span>
      </div>
      <div class="boss-bar-track"><div id="boss-bar-fill" class="boss-bar-fill" style="width:100%"></div></div>
    </div>
  `;
  stageWrapEl.appendChild(zoneHudEl);

  const minePillEl = zoneHudEl.querySelector("#mine-pill");
  const minePillTextEl = zoneHudEl.querySelector("#mine-pill-text");
  const uiOreCopper = zoneHudEl.querySelector("#ui-ore-copper");
  const uiOreGold = zoneHudEl.querySelector("#ui-ore-gold");
  const uiOreCrystal = zoneHudEl.querySelector("#ui-ore-crystal");
  const buffPillEl = zoneHudEl.querySelector("#buff-pill");
  const bossBarWrapEl = zoneHudEl.querySelector("#boss-bar-wrap");
  const bossBarNameEl = zoneHudEl.querySelector("#boss-bar-name");
  const bossBarHpEl = zoneHudEl.querySelector("#boss-bar-hp");
  const bossBarFillEl = zoneHudEl.querySelector("#boss-bar-fill");

  // --- Banner Mode Pasang Bangunan ---
  const buildBannerEl = document.createElement("div");
  buildBannerEl.className = "build-banner hidden";
  buildBannerEl.innerHTML = `
    <span id="build-banner-text">🏗️ Klik petak peta untuk memasang</span>
    <button id="btn-build-cancel" type="button" class="action-btn danger" style="padding:3px 9px;font-size:11.5px;">Selesai (Esc)</button>
  `;
  stageWrapEl.appendChild(buildBannerEl);
  const buildBannerTextEl = buildBannerEl.querySelector("#build-banner-text");

  // --- Kartu Pesanan Kilat (Rush Order + Combo) di Kanan-Bawah ---
  const rushCardEl = document.createElement("div");
  rushCardEl.className = "rush-card";
  rushCardEl.innerHTML = `
    <div id="rush-head" class="rush-head" title="Klik untuk lipat/buka">
      <span>⚡ Pesanan Kilat</span>
      <span id="rush-combo" class="rush-combo">🔥 x1</span>
    </div>
    <div id="rush-body" class="rush-body">
      <div id="rush-desc" class="rush-desc">Menunggu pelanggan desa...</div>
      <div class="rush-timer-track"><div id="rush-timer-fill" class="rush-timer-fill" style="width:100%"></div></div>
      <div class="rush-foot">
        <span id="rush-reward" class="rush-reward">+120G</span>
        <button id="btn-rush-deliver" type="button" class="action-btn green" style="padding:4px 9px;font-size:11.5px;">🚀 Kirim!</button>
      </div>
    </div>
  `;
  stageWrapEl.appendChild(rushCardEl);
  const rushComboEl = rushCardEl.querySelector("#rush-combo");
  const rushBodyEl = rushCardEl.querySelector("#rush-body");
  const rushDescEl = rushCardEl.querySelector("#rush-desc");
  const rushTimerFillEl = rushCardEl.querySelector("#rush-timer-fill");
  const rushRewardEl = rushCardEl.querySelector("#rush-reward");
  const btnRushDeliver = rushCardEl.querySelector("#btn-rush-deliver");

  rushCardEl.querySelector("#rush-head").addEventListener("click", () => {
    adv.rushCollapsed = !adv.rushCollapsed;
    rushBodyEl.classList.toggle("hidden", adv.rushCollapsed);
  });

  // --- Banner Live Scoreboard Lomba 90 Detik ---
  const contestBannerEl = document.createElement("div");
  contestBannerEl.className = "contest-banner hidden";
  contestBannerEl.innerHTML = `
    <div class="contest-top">
      <span id="contest-title">🏆 LOMBA LEMBAH — 90s</span>
    </div>
    <div id="contest-scores" class="contest-scores"></div>
  `;
  stageWrapEl.appendChild(contestBannerEl);
  const contestTitleEl = contestBannerEl.querySelector("#contest-title");
  const contestScoresEl = contestBannerEl.querySelector("#contest-scores");

  // --- Modal Bangun Desa & Tempa Senjata ---
  const buildModal = document.createElement("div");
  buildModal.className = "modal hidden";
  buildModal.innerHTML = `
    <div class="modal-card modal-wide">
      <div class="modal-head">
        <h3>🏗️ Bangun Desa &amp; Tempa Senjata</h3>
        <button id="btn-close-build" class="icon-btn">✕</button>
      </div>
      <div id="build-res-bar" class="resource-bar-modal"></div>
      <div id="build-body" class="modal-body item-list"></div>
    </div>
  `;
  stageWrapEl.appendChild(buildModal);
  const buildResBarEl = buildModal.querySelector("#build-res-bar");
  const buildBodyEl = buildModal.querySelector("#build-body");

  // --- Modal Dapur Masak & Ransel Makanan ---
  const cookModal = document.createElement("div");
  cookModal.className = "modal hidden";
  cookModal.innerHTML = `
    <div class="modal-card modal-wide">
      <div class="modal-head">
        <h3>🍳 Dapur Desa &amp; Ransel Makanan</h3>
        <button id="btn-close-cook" class="icon-btn">✕</button>
      </div>
      <p class="modal-sub">Masak hasil panen, telur &amp; ikan untuk pulihkan Stamina kapan saja (Tombol cepat: <kbd>Q</kbd>).</p>
      <div id="cook-body" class="modal-body item-list"></div>
    </div>
  `;
  stageWrapEl.appendChild(cookModal);
  const cookBodyEl = cookModal.querySelector("#cook-body");

  function updateOreHUD() {
    uiOreCopper.textContent = state.ores.copper || 0;
    uiOreGold.textContent = state.ores.gold_ore || 0;
    uiOreCrystal.textContent = state.ores.crystal || 0;
  }

  function hasOres(req = {}) {
    return Object.entries(req).every(([k, qty]) => (state.ores[k] || 0) >= qty);
  }

  function spendOres(req = {}) {
    for (const [k, qty] of Object.entries(req)) {
      state.ores[k] = Math.max(0, (state.ores[k] || 0) - qty);
    }
    updateOreHUD();
  }

  function refundOres(req = {}) {
    for (const [k, qty] of Object.entries(req)) {
      state.ores[k] = (state.ores[k] || 0) + qty;
    }
    updateOreHUD();
  }

  function formatOreCost(gold, ores = {}) {
    const parts = [`${gold}G`];
    for (const [k, qty] of Object.entries(ores)) {
      if (qty > 0 && ORE_INFO[k]) parts.push(`${qty} ${ORE_INFO[k].icon}`);
    }
    return parts.join(" + ");
  }

  function getGoldMultiplier() {
    return adv.goldenFeverTimer > 0 ? 2 : 1;
  }

  // =========================================================
  // 1. SISTEM LOMBA 90 DETIK (CO-OP FIREBASE & SOLO)
  // =========================================================
  function addContestScore(pts, reasonLabel = "") {
    if (!adv.contest.active || pts <= 0) return;
    adv.contest.myScore += pts;
    spawnText(player.x, player.y - 34, `🏆 +${pts}`, "#ffd866");
    if (mp.connected && mp.roomRef) {
      mp.roomRef.child(`contest/scores/${mp.myId}`).set({
        name: mp.myName,
        color: mp.myColor,
        score: adv.contest.myScore,
      });
    } else {
      adv.contest.scores[mp.myId] = {
        name: mp.myName || "Kamu",
        color: mp.myColor,
        score: adv.contest.myScore,
      };
      renderContestBanner();
    }
    if (reasonLabel) {
      // ringan tanpa spam toast
    }
  }

  function startContest() {
    if (adv.contest.active) {
      showToast("Lomba sedang berlangsung! Kumpulkan poin sebanyak-banyaknya!");
      return;
    }
    const id = "c_" + Date.now();
    const endsAt = Date.now() + 90000;
    adv.contest.active = true;
    adv.contest.id = id;
    adv.contest.endsAt = endsAt;
    adv.contest.myScore = 0;
    adv.contest.scores = {
      [mp.myId]: { name: mp.myName || "Kamu", color: mp.myColor, score: 0 },
    };

    if (mp.connected && mp.roomRef) {
      mp.roomRef.child("contest").set({
        active: true,
        id,
        endsAt,
        startedBy: mp.myName,
        scores: adv.contest.scores,
      });
      mp.roomRef.child("chat").push({
        type: "system",
        text: `🏆 ${mp.myName} memulai Lomba Lembah 90 Detik! Panen, mancing, tambang & basmi monster!`,
        ts: firebase.database.ServerValue.TIMESTAMP,
      });
    }

    contestBannerEl.classList.remove("hidden");
    renderContestBanner();
    AudioFX.upgrade();
    showToast("🏆 LOMBA 90 DETIK DIMULAI! Panen (+15), Mancing (+25), Tambang (+12), Monster (+20), Order (+40)!");
  }

  function renderContestBanner() {
    if (!adv.contest.active) {
      contestBannerEl.classList.add("hidden");
      return;
    }
    const rem = Math.max(0, Math.ceil((adv.contest.endsAt - Date.now()) / 1000));
    contestTitleEl.textContent = `🏆 LOMBA LEMBAH — ⏱️ ${rem}s`;

    const entries = Object.entries(adv.contest.scores || {})
      .filter(([, v]) => v && typeof v.score === "number")
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, 4);

    contestScoresEl.innerHTML = "";
    entries.forEach(([id, data], idx) => {
      const chip = document.createElement("span");
      chip.className = "contest-chip";
      const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : "•";
      const nm = id === mp.myId ? `${data.name} (Kamu)` : data.name;
      chip.textContent = `${medal} ${nm}: ${data.score}`;
      contestScoresEl.appendChild(chip);
    });
  }

  function finishContest() {
    if (!adv.contest.active) return;
    const finishedId = adv.contest.id;
    adv.contest.active = false;
    adv.contest.resolvedId = finishedId;
    contestBannerEl.classList.add("hidden");

    const entries = Object.entries(adv.contest.scores || {})
      .filter(([, v]) => v && typeof v.score === "number")
      .sort((a, b) => b[1].score - a[1].score);

    const top = entries[0];
    const winnerId = top ? top[0] : mp.myId;
    const winnerName = top ? top[1].name : mp.myName;
    const winnerScore = top ? top[1].score : adv.contest.myScore;

    mp.championId = winnerId;
    if (adv.contest.myScore > (state.bestContestScore || 0)) {
      state.bestContestScore = adv.contest.myScore;
    }

    const isWinner = winnerId === mp.myId;
    const prize = isWinner ? 50 : 25;
    state.gold += prize;
    AudioFX.upgrade();
    spawnParticles(player.x, player.y - 16, "#ffd866", 24);
    spawnText(player.x, player.y - 24, `🏆 +${prize}G!`, "#ffd866");
    saveState();
    updateHUD();

    if (mp.connected && mp.roomRef && isWinner) {
      mp.roomRef.child("contest/active").set(false);
    }

    showToast(
      isWinner
        ? `👑 JUARA LOMBA! Skor ${adv.contest.myScore} (Rekor: ${state.bestContestScore}) — Hadiah +${prize}G & Mahkota Juara!`
        : `🏆 Lomba selesai! Juara: ${winnerName} (${winnerScore} poin). Hadiah partisipasi +${prize}G!`
    );
  }

  btnContest.addEventListener("click", startContest);

  // =========================================================
  // 2. PESANAN KILAT (RUSH ORDER + COMBO STREAK)
  // =========================================================
  function generateRushOrder() {
    const templates = [
      {
        customer: "👩‍🍳 Bu Sari",
        kind: "crop_turnip",
        label: "2× 🥕 Wortel",
        baseGold: 34,
        duration: 95,
        check: () => (state.basket.turnip || 0) >= 2,
        take: () => { state.basket.turnip -= 2; },
      },
      {
        customer: "🧺 Pasar Desa",
        kind: "any_crop",
        label: "2× Hasil Kebun apa saja",
        baseGold: 36,
        duration: 90,
        check: () => Object.keys(CROPS).reduce((s, k) => s + (state.basket[k] || 0), 0) >= 2,
        take: () => {
          let n = 2;
          for (const k of Object.keys(CROPS)) {
            while (n > 0 && (state.basket[k] || 0) > 0) {
              state.basket[k] -= 1;
              n -= 1;
            }
          }
        },
      },
      {
        customer: "🎣 Pak Nelayan",
        kind: "any_fish",
        label: "1× 🐟 Ikan apa saja",
        baseGold: 39,
        duration: 95,
        check: () => Object.keys(FISH_POOL).reduce((s, k) => s + (state.basket[k] || 0), 0) >= 1,
        take: () => {
          for (const k of Object.keys(FISH_POOL)) {
            if ((state.basket[k] || 0) > 0) {
              state.basket[k] -= 1;
              break;
            }
          }
        },
      },
      {
        customer: "⚒️ Pandai Besi",
        kind: "copper_ore",
        label: "2× 🪨 Bijih Tembaga (Gua)",
        baseGold: 44,
        duration: 105,
        check: () => (state.ores.copper || 0) >= 2,
        take: () => {
          state.ores.copper -= 2;
          updateOreHUD();
        },
      },
    ];
    if (state.coop.chickens > 0 || (state.basket.egg || 0) > 0) {
      templates.push({
        customer: "🍰 Kafe Lembah",
        kind: "egg_order",
        label: "1× 🥚 Telur Segar",
        baseGold: 35,
        duration: 85,
        check: () => (state.basket.egg || 0) >= 1,
        take: () => { state.basket.egg -= 1; },
      });
    }
    const pick = templates[Math.floor(Math.random() * templates.length)];
    adv.rushOrder = {
      ...pick,
      timeLeft: pick.duration,
    };
    updateRushUI();
  }

  function getRushComboMult() {
    return Math.min(2.5, 1 + adv.rushCombo * 0.25);
  }

  function updateRushUI() {
    const mult = getRushComboMult();
    rushComboEl.textContent = `🔥 x${mult.toFixed(mult % 1 === 0 ? 0 : 2)}`;
    if (!adv.rushOrder) {
      rushDescEl.textContent = "Pelanggan berikutnya sedang menuju kemari...";
      rushTimerFillEl.style.width = "0%";
      rushRewardEl.textContent = "-";
      btnRushDeliver.disabled = true;
      return;
    }
    const ord = adv.rushOrder;
    const reward = Math.round(ord.baseGold * mult * getGoldMultiplier());
    rushDescEl.textContent = `${ord.customer}: Butuh ${ord.label} (${Math.ceil(ord.timeLeft)}s)`;
    const pct = Math.max(0, Math.min(100, (ord.timeLeft / ord.duration) * 100));
    rushTimerFillEl.style.width = `${pct}%`;
    rushRewardEl.textContent = `+${reward}G`;
    btnRushDeliver.disabled = !ord.check();
  }

  btnRushDeliver.addEventListener("click", () => {
    const ord = adv.rushOrder;
    if (!ord || !ord.check()) {
      AudioFX.error();
      showToast("Barang pesanan belum cukup di keranjang/tas bijih!");
      return;
    }
    ord.take();
    const mult = getRushComboMult();
    const reward = Math.round(ord.baseGold * mult * getGoldMultiplier());
    state.gold += reward;
    adv.rushCombo += 1;
    updateQuests("sell_gold", reward);
    addContestScore(40, "Rush Order");

    AudioFX.upgrade();
    spawnParticles(player.x, player.y - 12, "#ffd866", 18);
    spawnText(player.x, player.y - 20, `⚡ +${reward}G (Combo!)`, "#ffd866");
    showToast(`⚡ Pesanan ${ord.customer} terkirim! +${reward}G (Combo 🔥 x${getRushComboMult()})!`);

    adv.rushOrder = null;
    adv.rushNextDelay = 4;
    saveState();
    updateHUD();
    updateRushUI();
  });

  // =========================================================
  // 3. DAPUR MASAK & MAKANAN BERENERGI
  // =========================================================
  const cookingJob = {
    active: false,
    foodId: null,
    total: 0,
    remaining: 0,
  };

  const cookHudPill = document.createElement("div");
  cookHudPill.id = "cook-hud-pill";
  cookHudPill.className = "cook-hud-pill hidden";
  cookHudPill.innerHTML = `<span id="cook-hud-text">🍳 Memasak...</span><div class="cook-hud-mini-bar"><div id="cook-hud-fill" class="cook-hud-mini-fill" style="width:0%"></div></div>`;
  zoneHudEl.appendChild(cookHudPill);
  const cookHudText = cookHudPill.querySelector("#cook-hud-text");
  const cookHudFill = cookHudPill.querySelector("#cook-hud-fill");

  function startCookingFood(foodId) {
    const f = FOOD_DEFS[foodId];
    if (!f) return;
    if (cookingJob.active) {
      AudioFX.error();
      showToast("Dapur sedang memasak! Tunggu sampai selesai dulu.");
      return;
    }
    if (!f.canCook()) {
      AudioFX.error();
      showToast("Bahan memasak belum cukup!");
      return;
    }
    f.consume();
    cookingJob.active = true;
    cookingJob.foodId = f.id;
    cookingJob.total = f.cookTime || 4;
    cookingJob.remaining = cookingJob.total;
    AudioFX.cookStart();
    saveState();
    updateHUD();
    renderCookModal();
    showToast(`🔥 Mulai memasak ${f.name} (${cookingJob.total} detik)...`);
  }

  function tickCooking(dt) {
    if (!cookingJob.active) {
      cookHudPill.classList.add("hidden");
      return;
    }
    cookingJob.remaining = Math.max(0, cookingJob.remaining - dt);
    const f = FOOD_DEFS[cookingJob.foodId];
    const pct = Math.min(100, Math.max(0, ((cookingJob.total - cookingJob.remaining) / cookingJob.total) * 100));

    cookHudPill.classList.remove("hidden");
    cookHudText.textContent = `🍳 ${f ? f.name : "Masak"} (${cookingJob.remaining.toFixed(1)}d)`;
    cookHudFill.style.width = `${pct.toFixed(1)}%`;

    if (activeModal === "cook") {
      const mFill = document.getElementById("cook-modal-fill");
      const mTime = document.getElementById("cook-modal-time");
      if (mFill) mFill.style.width = `${pct.toFixed(1)}%`;
      if (mTime) mTime.textContent = `${cookingJob.remaining.toFixed(1)} detik tersisa`;
    }

    if (cookingJob.remaining <= 0) {
      const doneId = cookingJob.foodId;
      cookingJob.active = false;
      cookingJob.foodId = null;
      cookHudPill.classList.add("hidden");
      if (doneId && FOOD_DEFS[doneId]) {
        state.foods[doneId] = (state.foods[doneId] || 0) + 1;
        AudioFX.cookDone();
        spawnParticles(player.x, player.y - 16, "#fde047", 14);
        showToast(`✅ ${FOOD_DEFS[doneId].name} matang! Masuk ke Inventory.`);
        saveState();
        updateHUD();
        if (activeModal === "cook") renderCookModal();
        if (activeModal === "inventory") renderInventory();
      }
    }
  }

  function eatFood(foodId) {
    const def = FOOD_DEFS[foodId];
    if (!def || (state.foods[foodId] || 0) <= 0) return false;
    const healHp = def.hp || 0;
    const healStam = def.stamina || 0;
    const needsHp = healHp > 0 && state.hp < getMaxHp();
    const needsStam = healStam > 0 && state.stamina < MAX_STAMINA;
    if (!needsHp && !needsStam && !def.buffSpeed && !def.buffPower) {
      showToast(healHp > 0 && healStam <= 0 ? "HP masih penuh!" : "HP & Stamina masih penuh!");
      return false;
    }
    state.foods[foodId] -= 1;
    if (healHp > 0) state.hp = Math.min(getMaxHp(), state.hp + healHp);
    if (healStam > 0) state.stamina = Math.min(MAX_STAMINA, state.stamina + healStam);
    if (def.buffSpeed > 0) adv.speedBuffTimer = Math.max(adv.speedBuffTimer, def.buffSpeed);
    if (def.buffPower > 0) adv.powerBuffTimer = Math.max(adv.powerBuffTimer, def.buffPower);

    AudioFX.harvest();
    spawnParticles(player.x, player.y - 14, healHp > 0 ? "#fb7185" : "#86efac", 14);
    const parts = [];
    if (healHp > 0) parts.push(`+${healHp}❤️`);
    if (healStam > 0) parts.push(`+${healStam}⚡`);
    spawnText(player.x, player.y - 20, `${def.icon} ${parts.join(" ")}`, healHp > 0 ? "#fda4af" : "#86efac");
    showToast(`Makan ${def.name}! ${parts.join(" ")}${def.buffSpeed || def.buffPower ? " + Buff Aktif!" : ""}`);
    saveState();
    updateHUD();
    return true;
  }

  function quickEatFirstFood() {
    const order = state.hp < 55
      ? ["golden_stew", "herbal_tea", "berry_pie", "veggie_soup", "grilled_fish", "omelette"]
      : ["berry_pie", "grilled_fish", "veggie_soup", "omelette", "herbal_tea", "golden_stew"];
    for (const id of order) {
      if ((state.foods[id] || 0) > 0) {
        if (eatFood(id)) return;
      }
    }
    AudioFX.error();
    showToast("Ransel makanan kosong! Masak dulu di 🍳 Dapur Desa.");
  }

  function openCookModal() {
    closeModals();
    activeModal = "cook";
    renderCookModal();
    cookModal.classList.remove("hidden");
  }

  function renderCookModal() {
    cookBodyEl.innerHTML = "";

    const bagHeader = document.createElement("div");
    bagHeader.className = "resource-bar-modal";
    bagHeader.innerHTML = `<span>❤️ HP: <strong>${Math.ceil(state.hp)}/${MAX_HP}</strong> · ⚡ Stamina: <strong>${Math.ceil(state.stamina)}/${MAX_STAMINA}</strong></span>
      <span>🎒 Klik <strong>Makan</strong> atau tekan <kbd>Q</kbd></span>`;
    cookBodyEl.appendChild(bagHeader);

    if (cookingJob.active && FOOD_DEFS[cookingJob.foodId]) {
      const cf = FOOD_DEFS[cookingJob.foodId];
      const pct = Math.min(100, Math.max(0, ((cookingJob.total - cookingJob.remaining) / cookingJob.total) * 100));
      const prog = document.createElement("div");
      prog.className = "cook-progress-card";
      prog.innerHTML = `
        <div class="cook-progress-head">
          <span>🔥 Sedang memasak ${renderPixelIcon(cf.id, "px-icon-sm", cf.icon, cf.name)} ${cf.name}...</span>
          <span id="cook-modal-time">${cookingJob.remaining.toFixed(1)} detik tersisa</span>
        </div>
        <div class="cook-progress-track">
          <div id="cook-modal-fill" class="cook-progress-fill" style="width:${pct.toFixed(1)}%"></div>
        </div>
      `;
      cookBodyEl.appendChild(prog);
    }

    Object.values(FOOD_DEFS).forEach((f) => {
      const owned = state.foods[f.id] || 0;
      const canCook = !cookingJob.active && f.canCook();
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong style="display:flex;align-items:center;gap:6px;">
            ${renderPixelIcon(f.id, "px-icon-sm", f.icon, f.name)}
            <span>${f.name}</span>
            <span class="tag bonus">Tas: ${owned}</span>
            ${f.hp >= 45 ? '<span class="tag" style="background:rgba(220,38,38,0.28);color:#fca5a5;">❤️ HEAL HP</span>' : ""}
          </strong>
          <small>${f.desc}</small>
          <small style="color:#ffd866;">Resep: ${f.reqText} · ⏱️ ${f.cookTime || 4} dtk</small>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
          <button class="action-btn secondary btn-eat" ${owned <= 0 ? "disabled" : ""}>🍽️ Makan</button>
          <button class="action-btn green btn-cook-item" ${!canCook ? "disabled" : ""}>🔥 Masak (${f.cookTime || 4}d)</button>
        </div>
      `;
      row.querySelector(".btn-eat").addEventListener("click", () => {
        if (eatFood(f.id)) renderCookModal();
      });
      row.querySelector(".btn-cook-item").addEventListener("click", () => {
        startCookingFood(f.id);
      });
      cookBodyEl.appendChild(row);
    });
  }

  btnCook.addEventListener("click", openCookModal);
  cookModal.querySelector("#btn-close-cook").addEventListener("click", () => closeModals());
  cookModal.addEventListener("click", (e) => {
    if (e.target === cookModal) closeModals();
  });

  // =========================================================
  // 4. BANGUN DESA, OTOMATISASI & TEMPA SENJATA
  // =========================================================
  function setBuildMode(mode) {
    adv.buildMode = mode;
    if (!mode) {
      buildBannerEl.classList.add("hidden");
      return;
    }
    if (currentZone !== "farm") {
      leaveMine();
    }
    if (mode === "dismantle") {
      buildBannerTextEl.textContent = "🧹 Mode Bongkar: Klik bangunan di kebun untuk bongkar (100% bahan kembali)";
    } else {
      const def = STRUCTURE_DEFS[mode];
      buildBannerTextEl.textContent = `${def.icon} Pasang ${def.name}: Klik ${def.onFarmPlotOnly ? "petak tanah kebun" : "area rumput/kebun"}`;
    }
    buildBannerEl.classList.remove("hidden");
  }

  buildBannerEl.querySelector("#btn-build-cancel").addEventListener("click", () => setBuildMode(null));

  function openBuildModal() {
    closeModals();
    setBuildMode(null);
    activeModal = "build";
    renderBuildModal();
    buildModal.classList.remove("hidden");
  }

  function renderBuildModal() {
    const swLv = state.upgrades.sword || 1;
    buildResBarEl.innerHTML = `
      <span>💰 ${state.gold}G</span>
      <span>🪨 Tembaga: ${state.ores.copper || 0}</span>
      <span>✨ Emas: ${state.ores.gold_ore || 0}</span>
      <span>💎 Kristal: ${state.ores.crystal || 0}</span>
      <span>⚔️ Pedang Lv.${swLv} (${SWORD_TIERS[swLv].dmg} DMG)</span>
    `;
    buildBodyEl.innerHTML = "";

    // 1. Upgrade Tempa Pedang & Beliung
    const isMaxSword = swLv >= 3;
    const nextSw = isMaxSword ? null : SWORD_TIERS[swLv + 1];
    const canForge = nextSw && state.gold >= nextSw.gold && hasOres(nextSw.ores);
    const swRow = document.createElement("div");
    swRow.className = "list-row";
    swRow.innerHTML = `
      <div class="list-info">
        <strong>⚔️ Tempa Senjata &amp; Beliung (Lv.${swLv}/3)</strong>
        <small>${
          isMaxSword
            ? "Pedang Kristal Bintang maksimal! (54 DMG + Tebasan Lebar)"
            : `Berikutnya: ${nextSw.name} (${nextSw.dmg} DMG) • Biaya: ${formatOreCost(nextSw.gold, nextSw.ores)}`
        }</small>
      </div>
      <button class="action-btn green" ${isMaxSword || !canForge ? "disabled" : ""}>${
      isMaxSword ? "MAX" : "⚒️ Tempa"
    }</button>
    `;
    if (!isMaxSword) {
      swRow.querySelector("button").addEventListener("click", () => {
        if (state.gold < nextSw.gold || !hasOres(nextSw.ores)) return;
        state.gold -= nextSw.gold;
        spendOres(nextSw.ores);
        state.upgrades.sword = swLv + 1;
        AudioFX.upgrade();
        saveState();
        updateHUD();
        renderHotbar();
        renderBuildModal();
        showToast(`⚔️ ${nextSw.name} selesai ditempa! (${nextSw.dmg} DMG)`);
      });
    }
    buildBodyEl.appendChild(swRow);

    // 2. Daftar Bangunan Desa & Otomatisasi
    Object.values(STRUCTURE_DEFS).forEach((def) => {
      const affordable = state.gold >= def.gold && hasOres(def.ores);
      const count = Object.values(state.structures).filter((s) => s && s.type === def.id).length;
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>${def.icon} ${def.name} <span class="tag">Terpasang: ${count}</span></strong>
          <small>${def.desc}</small>
          <small style="color:#ffd866;">Biaya: ${formatOreCost(def.gold, def.ores)}</small>
        </div>
        <button class="action-btn green" ${!affordable ? "disabled" : ""}>🏗️ Pasang</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        if (state.gold < def.gold || !hasOres(def.ores)) return;
        closeModals();
        setBuildMode(def.id);
      });
      buildBodyEl.appendChild(row);
    });

    // 3. Tombol Mode Bongkar
    const placedTotal = Object.keys(state.structures).length;
    const disRow = document.createElement("div");
    disRow.className = "list-row";
    disRow.innerHTML = `
      <div class="list-info">
        <strong>🧹 Mode Bongkar / Tata Ulang Desa</strong>
        <small>Klik bangunan yang sudah terpasang untuk membongkar &amp; mengembalikan 100% Gold + Bijih.</small>
      </div>
      <button class="action-btn danger" ${placedTotal === 0 ? "disabled" : ""}>🧹 Bongkar</button>
    `;
    disRow.querySelector("button").addEventListener("click", () => {
      closeModals();
      setBuildMode("dismantle");
    });
    buildBodyEl.appendChild(disRow);

    // 3. Proyek End-Game: Mesin Crop Otomatis
    const acOwned = !!(state.autoCropper && state.autoCropper.owned);
    const acCostGold = 3500;
    const acCostOres = { copper: 12, gold_ore: 8, crystal: 6 };
    const canBuildAC = !acOwned && state.gold >= acCostGold && hasOres(acCostOres);
    const acRow = document.createElement("div");
    acRow.className = "list-row";
    acRow.style.borderColor = "#10b981";
    acRow.innerHTML = `
      <div class="list-info">
        <strong>🤖 Mesin Crop Otomatis <span class="tag" style="background:#065f46;color:#a7f3d0;">END-GAME</span></strong>
        <small>Otomatis mencangkul, menyiram seluruh kebun, memanen tanaman matang (jual otomatis bila keranjang penuh), &amp; menanam ulang benih musiman!</small>
        <small style="color:#ffd866;">${acOwned ? "✅ Sudah terpasang di Kebun (dekat Mesin Keju)!" : `Biaya: ${formatOreCost(acCostGold, acCostOres)}`}</small>
      </div>
      <button class="action-btn green" ${acOwned || !canBuildAC ? "disabled" : ""}>${acOwned ? "TERPASANG" : "🤖 Bangun"}</button>
    `;
    if (!acOwned) {
      acRow.querySelector("button").addEventListener("click", () => {
        if (state.gold < acCostGold || !hasOres(acCostOres)) return;
        state.gold -= acCostGold;
        spendOres(acCostOres);
        state.autoCropper = { owned: true, enabled: true, autoReplant: true, totalHarvested: 0 };
        AudioFX.upgrade();
        saveState();
        updateHUD();
        renderBuildModal();
        showToast("🤖 Mesin Crop Otomatis selesai dibangun di kebunmu! Cek di sebelah Mesin Keju.");
      });
    }
    buildBodyEl.appendChild(acRow);

    // 4. Tempa Aksesori & Gear Dungeon
    const gearDefs = [
      {
        id: "stone_ring",
        name: "Cincin Pelindung Batu",
        gold: 480,
        ores: { copper: 5, gold_ore: 2 },
        desc: "Mengurangi damage serangan monster gua sebesar -30% permanen.",
      },
      {
        id: "wind_boots",
        name: "Sepatu Angin Lembah",
        gold: 650,
        ores: { gold_ore: 4, crystal: 2 },
        desc: "Meningkatkan kecepatan berjalan & lari di kebun maupun gua +25% permanen.",
      },
      {
        id: "crit_amulet",
        name: "Jimat Crit Kristal",
        gold: 880,
        ores: { gold_ore: 6, crystal: 4 },
        desc: "Peluang Critical Hit +25% (1,8× DMG) & +20 Max HP permanen!",
      },
    ];
    gearDefs.forEach((g) => {
      const owned = !!(state.gear && state.gear[g.id]);
      const canBuy = !owned && state.gold >= g.gold && hasOres(g.ores);
      const grow = document.createElement("div");
      grow.className = "list-row";
      grow.innerHTML = `
        <div class="list-info">
          <strong style="display:flex;align-items:center;gap:6px;">
            ${renderPixelIcon(g.id, "px-icon-sm", "💎", g.name)}
            <span>${g.name}</span>
            ${owned ? '<span class="tag bonus">DIPAKAI</span>' : ""}
          </strong>
          <small>${g.desc}</small>
          <small style="color:#ffd866;">Biaya: ${formatOreCost(g.gold, g.ores)}</small>
        </div>
        <button class="action-btn green" ${owned || !canBuy ? "disabled" : ""}>${owned ? "✅ Aktif" : "⚒️ Tempa"}</button>
      `;
      if (!owned) {
        grow.querySelector("button").addEventListener("click", () => {
          if (state.gold < g.gold || !hasOres(g.ores)) return;
          state.gold -= g.gold;
          spendOres(g.ores);
          state.gear[g.id] = true;
          if (g.id === "crit_amulet") state.hp = Math.min(getMaxHp(), state.hp + 20);
          AudioFX.upgrade();
          saveState();
          updateHUD();
          renderBuildModal();
          showToast(`✨ ${g.name} selesai ditempa & langsung dipakai!`);
        });
      }
      buildBodyEl.appendChild(grow);
    });
  }

  btnBuild.addEventListener("click", openBuildModal);
  buildModal.querySelector("#btn-close-build").addEventListener("click", () => closeModals());
  buildModal.addEventListener("click", (e) => {
    if (e.target === buildModal) closeModals();
  });

  function waterSprinklerArea(cx, cy) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const k = `${cx + dx},${cy + dy}`;
        if (isPlotUnlocked(cx + dx, cy + dy) && state.farm[k]) {
          state.farm[k].tilled = true;
          state.farm[k].watered = true;
        }
      }
    }
  }

  function canPlaceStructureAt(def, tx, ty) {
    if (tx <= 0 || tx >= COLS - 1 || ty <= 0 || ty >= ROWS - 1) return false;
    const key = `${tx},${ty}`;
    if (state.structures[key]) return false;
    if (state.meteor && state.meteor.x === tx && state.meteor.y === ty) return false;
    if (def.onFarmPlotOnly) {
      return isPlotUnlocked(tx, ty);
    }
    if (inRect(tx, ty, FARM_MAX)) return false;
    if (inRect(tx, ty, HOUSE) || (tx === HOUSE.doorX && ty === HOUSE.doorY + 1)) return false;
    if (tx === BIN.x && ty === BIN.y) return false;
    if (tx === QUEST_BOARD.x && ty === QUEST_BOARD.y) return false;
    if (inRect(tx, ty, MINE_GATE) || (tx >= MINE_GATE.x1 && tx <= MINE_GATE.x2 && ty === MINE_GATE.y2 + 1)) return false;
    if (tx === KITCHEN_SPOT.x && ty === KITCHEN_SPOT.y) return false;
    if (inRect(tx, ty, SHOP) || inRect(tx, ty, COOP) || inRect(tx, ty, POND)) return false;
    // Jangan tutupi posisi pemain berdiri jika struktur solid
    if (def.solid && Math.floor(player.x / TILE) === tx && Math.floor(player.y / TILE) === ty) return false;
    return true;
  }

  zoneHooks.onCanvasClick = function (tx, ty) {
    if (!adv.buildMode || currentZone !== "farm") return false;
    const key = `${tx},${ty}`;
    const wx = (tx + 0.5) * TILE;
    const wy = (ty + 0.5) * TILE;

    if (adv.buildMode === "dismantle") {
      const existing = state.structures[key];
      if (!existing) {
        AudioFX.error();
        showToast("Tidak ada bangunan di petak itu.");
        return true;
      }
      const def = STRUCTURE_DEFS[existing.type];
      delete state.structures[key];
      if (def) {
        state.gold += def.gold;
        refundOres(def.ores);
      }
      AudioFX.coin();
      spawnParticles(wx, wy, "#ffd866", 14);
      showToast(`${def ? def.name : "Bangunan"} dibongkar! 100% biaya dikembalikan.`);
      saveState();
      updateHUD();
      if (Object.keys(state.structures).length === 0) setBuildMode(null);
      return true;
    }

    const def = STRUCTURE_DEFS[adv.buildMode];
    if (!def) {
      setBuildMode(null);
      return true;
    }
    if (state.gold < def.gold || !hasOres(def.ores)) {
      AudioFX.error();
      showToast("Bahan/Gold habis! Mode pasang selesai.");
      setBuildMode(null);
      return true;
    }
    if (!canPlaceStructureAt(def, tx, ty)) {
      AudioFX.error();
      showToast(
        def.onFarmPlotOnly
          ? "Sprinkler hanya bisa dipasang di atas petak tanah kebun!"
          : "Petak ini tidak kosong! Pilih area rumput terbuka di sekitar kebun."
      );
      return true;
    }

    state.gold -= def.gold;
    spendOres(def.ores);
    state.structures[key] = { type: def.id };
    if (def.id === "sprinkler") {
      waterSprinklerArea(tx, ty);
      if (mp.connected && mp.roomRef) mp.roomRef.child("farm").set(state.farm);
    }
    AudioFX.upgrade();
    spawnParticles(wx, wy, "#69c97b", 18);
    spawnText(wx, wy - 12, `${def.icon} Terpasang!`, "#86efac");
    saveState();
    updateHUD();

    if (state.gold < def.gold || !hasOres(def.ores)) {
      setBuildMode(null);
      showToast(`${def.icon} ${def.name} berhasil dibangun!`);
    } else {
      showToast(`${def.icon} Terpasang! Klik petak lain untuk pasang lagi, atau Esc untuk selesai.`);
    }
    return true;
  };

  zoneHooks.isSolidFarmExtra = function (tx, ty) {
    if (state.meteor && state.meteor.x === tx && state.meteor.y === ty) return true;
    const st = state.structures[`${tx},${ty}`];
    if (st && STRUCTURE_DEFS[st.type] && STRUCTURE_DEFS[st.type].solid) return true;
    return false;
  };

  // =========================================================
  // 5. GUA TAMBANG (DUNGEON, BIJIH, PETI & BOSS) + COMBAT
  // =========================================================
  function generateMineFloor(floor) {
    mine.floor = floor;
    mp.myMineFloor = floor;
    if (floor > (state.deepestFloor || 1)) {
      state.deepestFloor = floor;
      saveState();
    }
    mine.rocks = {};
    mine.monsters = [];
    mine.clearedCount = 0;
    const isBossFloor = floor % 3 === 0;
    mine.stairsOpen = false;

    const reserved = new Set([
      "2,2", "2,3", "3,2", "3,3",
      "15,10", "14,10", "15,9",
    ]);

    // Batu & Bijih
    const rockTarget = isBossFloor ? 10 : Math.min(24, 13 + floor * 2);
    let tries = 0;
    while (Object.keys(mine.rocks).length < rockTarget && tries < 180) {
      tries += 1;
      const rx = 1 + Math.floor(Math.random() * (COLS - 2));
      const ry = 1 + Math.floor(Math.random() * (ROWS - 2));
      const k = `${rx},${ry}`;
      if (reserved.has(k) || mine.rocks[k]) continue;
      if (isBossFloor && rx >= 7 && rx <= 10 && ry >= 5 && ry <= 7) continue;

      const roll = Math.random();
      let type = "rock";
      let hp = 30;
      if (roll < Math.min(0.24, 0.04 + floor * 0.05) && floor >= 2) {
        type = "crystal";
        hp = 68;
      } else if (roll < Math.min(0.46, 0.12 + floor * 0.08) && floor >= 2) {
        type = "gold_ore";
        hp = 52;
      } else if (roll < 0.65) {
        type = "copper";
        hp = 38;
      }
      mine.rocks[k] = { type, hp, maxHp: hp };
    }

    // Peti Harta
    const chestCount = isBossFloor ? 2 : Math.random() < 0.65 ? 1 : 0;
    for (let c = 0; c < chestCount; c++) {
      for (let t = 0; t < 40; t++) {
        const cx = 4 + Math.floor(Math.random() * (COLS - 6));
        const cy = 2 + Math.floor(Math.random() * (ROWS - 4));
        const k = `${cx},${cy}`;
        if (!reserved.has(k) && !mine.rocks[k]) {
          mine.rocks[k] = { type: "chest", hp: 20, maxHp: 20 };
          break;
        }
      }
    }

    // Monster Gua (Lantai 3,9,... Raja Slime | Lantai 6,12,... Golem Obsidian!)
    if (isBossFloor) {
      const isGolem = floor % 6 === 0;
      const bossHp = isGolem ? 280 + floor * 55 : 180 + floor * 45;
      mine.monsters.push({
        id: "boss_" + floor,
        type: "boss",
        bossKind: isGolem ? "golem" : "slime",
        name: isGolem ? `🔥 Golem Obsidian Lt.${floor}` : `👑 Raja Slime Lt.${floor}`,
        x: Math.floor(COLS / 2) * TILE,
        y: Math.floor(ROWS / 2) * TILE,
        vx: 0,
        vy: 0,
        hp: bossHp,
        maxHp: bossHp,
        speed: isGolem ? 56 + floor * 2.5 : 64 + floor * 3,
        dmg: isGolem ? 20 : 14,
        hopTimer: 0,
        hitFlash: 0,
      });
    }

    const mobCount = isBossFloor ? 2 : Math.min(7, 3 + Math.floor(floor * 0.9));
    for (let i = 0; i < mobCount; i++) {
      const mx = (5 + Math.floor(Math.random() * 10) + 0.5) * TILE;
      const my = (3 + Math.floor(Math.random() * 8) + 0.5) * TILE;
      const isBat = floor >= 2 && Math.random() < 0.45;
      const hp = isBat ? 34 + floor * 8 : 42 + floor * 10;
      mine.monsters.push({
        id: `m_${floor}_${i}_${Date.now()}`,
        type: isBat ? "bat" : "slime",
        name: isBat ? "Kelelawar Gua" : "Slime Gua",
        x: mx,
        y: my,
        vx: 0,
        vy: 0,
        hp,
        maxHp: hp,
        speed: isBat ? 98 + floor * 4 : 62 + floor * 3,
        dmg: isBat ? 9 : 10,
        hopTimer: Math.random() * 3,
        hitFlash: 0,
      });
    }

    minePillTextEl.textContent = `⛏️ Gua Tambang — Lt. ${floor}${isBossFloor ? " (👑 BOSS)" : ""}`;
  }

  function enterMine(floor = 1) {
    closeModals();
    setBuildMode(null);
    currentZone = "mine";
    generateMineFloor(floor);
    player.x = (mine.exitTile.x + 0.5) * TILE;
    player.y = (mine.exitTile.y + 1.15) * TILE;
    player.facing = "down";
    minePillEl.classList.remove("hidden");
    AudioFX.boom();
    showToast(
      floor % 3 === 0
        ? `👑 LANTAI BOSS (Lt.${floor})! Kalahkan Raja Slime untuk membuka tangga & Kristal Bintang!`
        : `⛏️ Masuk Gua Tambang Lantai ${floor}! Tekan F / Spasi / Klik untuk menebas & menambang.`
    );
  }

  function leaveMine(customMsg = null) {
    currentZone = "farm";
    mp.myMineFloor = 1;
    minePillEl.classList.add("hidden");
    bossBarWrapEl.classList.add("hidden");
    player.x = 8.5 * TILE;
    player.y = 3.45 * TILE;
    player.facing = "down";
    AudioFX.plant();
    showToast(customMsg || "Kembali ke udara segar Kebun Lembah!");
  }

  zoneHudEl.querySelector("#btn-mine-exit").addEventListener("click", () => {
    if (currentZone === "mine") leaveMine();
  });

  zoneHooks.isSolidMine = function (tx, ty) {
    return !!mine.rocks[`${tx},${ty}`];
  };

  function checkMineProgress() {
    const hasBoss = mine.monsters.some((m) => m.type === "boss");
    if (hasBoss) {
      mine.stairsOpen = false;
      return;
    }
    if (!mine.stairsOpen && (mine.clearedCount >= 2 || (Object.keys(mine.rocks).length === 0 && mine.monsters.length === 0))) {
      mine.stairsOpen = true;
      AudioFX.upgrade();
      spawnParticles((mine.stairsTile.x + 0.5) * TILE, (mine.stairsTile.y + 0.5) * TILE, "#ffd866", 18);
      showToast(`🕳️ Tangga turun ke Lantai ${mine.floor + 1} telah terbuka di pojok kanan bawah!`);
    }
  }

  function damageMineRock(tx, ty, dmg) {
    const key = `${tx},${ty}`;
    const rock = mine.rocks[key];
    if (!rock) return false;

    const wx = (tx + 0.5) * TILE;
    const wy = (ty + 0.5) * TILE;
    const mineLv = (state.skills && state.skills.mining && state.skills.mining.lv) || 1;
    rock.hp -= Math.round(dmg * (1 + (mineLv - 1) * 0.12));
    AudioFX.hit();
    spawnParticles(wx, wy, rock.type === "crystal" ? "#38bdf8" : rock.type === "gold_ore" ? "#facc15" : "#d6d3d1", 8);

    if (rock.hp <= 0) {
      delete mine.rocks[key];
      mine.clearedCount += 1;
      const mult = getGoldMultiplier();

      if (rock.type === "chest") {
        const g = Math.max(1, Math.round((16 + mine.floor * 6) * mult));
        state.gold += g;
        state.ores.copper += 1;
        if (mine.floor >= 2) state.ores.gold_ore += 1;
        if (Math.random() < 0.45) state.ores.crystal += 1;
        AudioFX.upgrade();
        spawnParticles(wx, wy, "#ffd866", 20);
        spawnText(wx, wy - 14, `🎁 +${g}G + Bijih!`, "#ffd866");
        addContestScore(30);
      } else if (rock.type === "crystal") {
        state.ores.crystal += 1;
        const g = Math.max(1, Math.round(9 * mult));
        state.gold += g;
        updateQuests("mine_ore", 1); gainSkillXp("mining", 12);
        AudioFX.coin();
        spawnText(wx, wy - 12, `💎 +1 Kristal (+${g}G)`, "#7dd3fc");
        addContestScore(22);
      } else if (rock.type === "gold_ore") {
        state.ores.gold_ore += 1;
        const g = Math.max(1, Math.round(5 * mult));
        state.gold += g;
        updateQuests("mine_ore", 1); gainSkillXp("mining", 12);
        AudioFX.coin();
        spawnText(wx, wy - 12, `✨ +1 Emas (+${g}G)`, "#fde047");
        addContestScore(16);
      } else if (rock.type === "copper") {
        state.ores.copper += 1;
        updateQuests("mine_ore", 1); gainSkillXp("mining", 12);
        AudioFX.coin();
        spawnText(wx, wy - 12, "🪨 +1 Tembaga", "#fdba74");
        addContestScore(12);
      } else {
        const g = Math.max(1, Math.round((2 + Math.floor(Math.random() * 2)) * mult));
        state.gold += g;
        if (Math.random() < 0.35) {
          state.ores.copper += 1;
          spawnText(wx, wy - 12, `🪨 +1 Tembaga (+${g}G)`, "#fdba74");
        } else {
          spawnText(wx, wy - 12, `+${g}G`, "#e5e7eb");
        }
        updateQuests("mine_ore", 1); gainSkillXp("mining", 12);
        addContestScore(10);
      }
      updateOreHUD();
      saveState();
      updateHUD();
      updateRushUI();
      checkMineProgress();
    }
    return true;
  }

  function damageMeteor(dmg) {
    if (!state.meteor) return false;
    const wx = (state.meteor.x + 0.5) * TILE;
    const wy = (state.meteor.y + 0.5) * TILE;
    state.meteor.hp -= dmg;
    AudioFX.boom();
    triggerShake(5, 0.16);
    spawnParticles(wx, wy, "#c084fc", 14);
    spawnText(wx, wy - 16, `☄️ -${dmg}`, "#f0abfc");

    if (state.meteor.hp <= 0) {
      state.meteor = null;
      triggerShake(8, 0.28);
      const g = Math.max(1, Math.round(40 * getGoldMultiplier()));
      state.gold += g;
      state.ores.crystal += 2;
      state.ores.gold_ore += 2;
      updateQuests("mine_ore", 2);
      addContestScore(45);
      AudioFX.upgrade();
      spawnParticles(wx, wy, "#38bdf8", 28);
      spawnText(wx, wy - 20, `☄️ +${g}G +2💎 +2✨!`, "#ffd866");
      showToast(`☄️ Meteor Bintang pecah! Dapat +${g}G, +2 💎 Kristal Bintang & +2 ✨ Bijih Emas!`);
      updateOreHUD();
      saveState();
      updateHUD();
      updateRushUI();
    }
    return true;
  }

  function getFacingAngle() {
    if (player.facing === "up") return -Math.PI / 2;
    if (player.facing === "down") return Math.PI / 2;
    if (player.facing === "left") return Math.PI;
    return 0;
  }

  function performSlash() {
    if (isSleeping || activeModal || adv.slashCooldown > 0) return false;
    const stamCost = adv.powerBuffTimer > 0 ? 1 : 2;
    if (state.stamina < stamCost) {
      AudioFX.error();
      showToast("Stamina habis! Tekan Q untuk makan makanan atau pulang beristirahat.");
      return false;
    }
    state.stamina -= stamCost;
    adv.slashCooldown = 0.23;
    player.swingTimer = 0.2;

    const tier = SWORD_TIERS[state.upgrades.sword || 1];
    const combatLv = (state.skills && state.skills.combat && state.skills.combat.lv) || 1;
    const critChance = (combatLv - 1) * 0.06 + (state.gear && state.gear.crit_amulet ? 0.25 : 0);
    const isCrit = Math.random() < critChance;
    const baseDmg = tier.dmg * (1 + (combatLv - 1) * 0.15) * (adv.powerBuffTimer > 0 ? 1.35 : 1);
    const dmg = Math.round(baseDmg * (isCrit ? 1.8 : 1));
    const reachPx = tier.range * TILE;
    const angle = getFacingAngle();

    adv.slashArcs.push({
      x: player.x,
      y: player.y - 6,
      angle,
      radius: reachPx * 0.82,
      color: (state.upgrades.sword || 1) >= 3 ? "#38bdf8" : (state.upgrades.sword || 1) === 2 ? "#fb923c" : "#fef08a",
      life: 0.18,
      maxLife: 0.18,
    });
    AudioFX.slash();

    const target = getFacingTile();

    if (currentZone === "mine") {
      // Pukul batu di depan atau tepat di sekitar arah hadap
      if (!damageMineRock(target.x, target.y, dmg)) {
        // Cek petak samping arah tebasan jika petak depan kosong
        const perpX = player.facing === "up" || player.facing === "down" ? 1 : 0;
        const perpY = perpX === 0 ? 1 : 0;
        if (!damageMineRock(target.x + perpX, target.y + perpY, Math.round(dmg * 0.8))) {
          damageMineRock(target.x - perpX, target.y - perpY, Math.round(dmg * 0.8));
        }
      }

      // Tebas semua monster dalam jangkauan
      for (let i = mine.monsters.length - 1; i >= 0; i--) {
        const m = mine.monsters[i];
        const dx = m.x - player.x;
        const dy = m.y - player.y;
        const dist = Math.hypot(dx, dy);
        const hitRadius = m.type === "boss" ? reachPx + 22 : reachPx + 10;
        if (dist <= hitRadius) {
          m.hp -= dmg;
          m.hitFlash = 0.16;
          const len = Math.max(1, dist);
          const kb = m.type === "boss" ? 95 : 185;
          m.vx = (dx / len) * kb;
          m.vy = (dy / len) * kb;
          AudioFX.hit();
          triggerShake(m.type === "boss" ? 5 : 3, 0.12);
          spawnParticles(m.x, m.y - 8, m.type === "boss" ? "#fb7185" : "#86efac", 10);
          spawnText(m.x, m.y - 20, isCrit ? `💥 CRIT -${dmg}!` : `-${dmg}`, isCrit ? "#fde047" : "#fda4af");

          if (m.hp <= 0) {
            mine.monsters.splice(i, 1);
            mine.clearedCount += 1;
            updateQuests("slay_monster", 1);
            gainSkillXp("combat", m.type === "boss" ? 45 : 14);
            const mult = getGoldMultiplier();
            if (m.type === "boss") {
              const g = Math.max(1, Math.round((45 + mine.floor * 10) * mult));
              state.gold += g;
              state.ores.crystal += 3;
              state.ores.gold_ore += 2;
              addContestScore(80);
              AudioFX.upgrade();
              spawnParticles(m.x, m.y, "#ffd866", 32);
              spawnText(m.x, m.y - 24, `👑 BOSS KALAH! +${g}G +3💎`, "#ffd866");
              showToast(`👑 ${m.name} tumbang! Dapat +${g}G, +3 💎 Kristal Bintang & +2 ✨ Emas!`);
              updateOreHUD();
            } else {
              const g = Math.max(1, Math.round((6 + Math.round(mine.floor * 1.5)) * mult));
              state.gold += g;
              if (Math.random() < 0.35) {
                state.ores.copper += 1;
                updateOreHUD();
              }
              addContestScore(20);
              AudioFX.coin();
              spawnText(m.x, m.y - 16, `+${g}G`, "#ffd866");
            }
            saveState();
            checkMineProgress();
          }
        }
      }
    } else {
      // Di Kebun: Cek Meteor & Hama Kebun
      if (
        state.meteor &&
        Math.hypot((state.meteor.x + 0.5) * TILE - player.x, (state.meteor.y + 0.5) * TILE - player.y) <= reachPx + 24
      ) {
        damageMeteor(dmg);
      }

      for (let i = adv.pests.length - 1; i >= 0; i--) {
        const p = adv.pests[i];
        const dist = Math.hypot(p.x - player.x, p.y - player.y);
        if (dist <= reachPx + 20) {
          killOrDamagePest(i, dmg, true);
        }
      }
    }

    updateHUD();
    updateRushUI();
    return true;
  }

  // =========================================================
  // 6. SERANGAN HAMA KEBUN, PERTAHANAN & EVENT ACAK
  // =========================================================
  function spawnFarmPest() {
    const plantedKeys = Object.entries(state.farm)
      .filter(([, p]) => p && p.crop)
      .map(([k]) => k);
    if (plantedKeys.length === 0 || adv.pests.length >= 3) return;

    const targetKey = plantedKeys[Math.floor(Math.random() * plantedKeys.length)];
    const [tx, ty] = targetKey.split(",").map(Number);
    const isNight = state.minutes >= 17.5 * 60;
    const roll = Math.random();
    let kind = "crow";
    if (isNight) {
      kind = roll < 0.5 ? "boar" : "night_slime";
    }

    const fromLeft = Math.random() < 0.5;
    const sx = fromLeft ? 1.2 * TILE : (COLS - 2.2) * TILE;
    const sy = (5.5 + Math.random() * 5) * TILE;

    const cfg =
      kind === "crow"
        ? { name: "Gagak Pencuri", icon: "🐦‍⬛", hp: 24, speed: 92, gold: 9 }
        : kind === "boar"
        ? { name: "Babi Hutan", icon: "🐗", hp: 52, speed: 68, gold: 13 }
        : { name: "Slime Malam", icon: "🟣", hp: 44, speed: 60, gold: 12 };

    adv.pests.push({
      kind,
      ...cfg,
      maxHp: cfg.hp,
      x: sx,
      y: sy,
      targetKey,
      targetX: (tx + 0.5) * TILE,
      targetY: (ty + 0.5) * TILE,
      eatTimer: 0,
      fleeing: false,
      hitFlash: 0,
    });

    if (currentZone === "farm") {
      AudioFX.error();
      showToast(`⚠️ ${cfg.icon} ${cfg.name} mengincar tanamanmu! Tebas (F/Klik) atau pasang pertahanan!`);
    }
  }

  function killOrDamagePest(idx, dmg, byPlayer = false) {
    const p = adv.pests[idx];
    if (!p) return;
    p.hp -= dmg;
    p.hitFlash = 0.16;
    AudioFX.hit();
    spawnParticles(p.x, p.y - 6, "#fca5a5", 8);
    spawnText(p.x, p.y - 18, `-${dmg}`, "#fda4af");

    if (p.hp <= 0) {
      adv.pests.splice(idx, 1);
      const g = p.gold * getGoldMultiplier();
      state.gold += g;
      updateQuests("slay_monster", 1);
      if (byPlayer) addContestScore(20);
      AudioFX.coin();
      spawnParticles(p.x, p.y, "#ffd866", 14);
      spawnText(p.x, p.y - 20, `${p.icon} Kalah! +${g}G`, "#ffd866");
      saveState();
      updateHUD();
    }
  }

  function trySpawnMeteorOnFarm(announce = true) {
    if (state.meteor) return false;
    const candidates = [];
    for (let y = 5; y <= 11; y++) {
      for (let x = 1; x <= 16; x++) {
        if (inRect(x, y, FARM_MAX) || inRect(x, y, POND)) continue;
        if (x === KITCHEN_SPOT.x && y === KITCHEN_SPOT.y) continue;
        if (state.structures[`${x},${y}`]) continue;
        if (Math.floor(player.x / TILE) === x && Math.floor(player.y / TILE) === y) continue;
        candidates.push({ x, y });
      }
    }
    if (candidates.length === 0) return false;
    const spot = candidates[Math.floor(Math.random() * candidates.length)];
    state.meteor = { x: spot.x, y: spot.y, hp: 70, maxHp: 70 };
    saveState();
    if (announce) {
      const wx = (spot.x + 0.5) * TILE;
      const wy = (spot.y + 0.5) * TILE;
      AudioFX.boom();
      spawnParticles(wx, wy, "#c084fc", 26);
      spawnText(wx, wy - 18, "☄️ METEOR JATUH!", "#e879f9");
      showToast("☄️ HUJAN METEOR! Meteor Bintang jatuh di halaman kebun — tebas untuk Kristal & Emas!");
    }
    return true;
  }

  // =========================================================
  // 7. INTEGRASI INTERAKSI, UPDATE LOOP, TIDUR & RENDERER
  // =========================================================
  const _v4OrigOpenModal = openModal;
  openModal = function (type, subTab = null) {
    buildModal.classList.add("hidden");
    cookModal.classList.add("hidden");
    setBuildMode(null);
    _v4OrigOpenModal(type, subTab);
  };

  const _v4OrigCloseModals = closeModals;
  closeModals = function () {
    buildModal.classList.add("hidden");
    cookModal.classList.add("hidden");
    _v4OrigCloseModals();
  };

  const _v4OrigInteractTile = interactTile;
  interactTile = function (tx, ty) {
    if (isSleeping || activeModal) return;

    // Interaksi di dalam Gua Tambang
    if (currentZone === "mine") {
      const standX = Math.floor(player.x / TILE);
      const standY = Math.floor(player.y / TILE);
      const onExit =
        (tx === mine.exitTile.x && ty === mine.exitTile.y) ||
        (standX === mine.exitTile.x && standY === mine.exitTile.y);
      const onStairs =
        (tx === mine.stairsTile.x && ty === mine.stairsTile.y) ||
        (standX === mine.stairsTile.x && standY === mine.stairsTile.y);

      if (onExit) {
        leaveMine();
        return;
      }
      if (onStairs) {
        if (mine.stairsOpen) {
          enterMine(mine.floor + 1);
        } else {
          const hasBoss = mine.monsters.some((m) => m.type === "boss");
          AudioFX.error();
          showToast(
            hasBoss
              ? "🔒 Kalahkan 👑 Raja Slime dulu untuk membuka tangga turun!"
              : "🔒 Hancurkan minimal 2 batu/monster dulu untuk membuka tangga turun!"
          );
        }
        return;
      }
      performSlash();
      return;
    }

    // Interaksi di Kebun
    if (inRect(tx, ty, MINE_GATE)) {
      enterMine(1);
      return;
    }
    if (tx === KITCHEN_SPOT.x && ty === KITCHEN_SPOT.y) {
      openCookModal();
      return;
    }
    if (state.meteor && state.meteor.x === tx && state.meteor.y === ty) {
      performSlash();
      return;
    }

    // Jika ada Hama Kebun tepat di dekat petak yang diklik/dihadap -> langsung tebas!
    const wx = (tx + 0.5) * TILE;
    const wy = (ty + 0.5) * TILE;
    const nearPest = adv.pests.some((p) => Math.hypot(p.x - wx, p.y - wy) < TILE * 1.15);
    const activeTool = HOTBAR_ITEMS[activeToolIndex];
    if (nearPest || (activeTool && activeTool.id === "sword")) {
      performSlash();
      return;
    }

    const prevBasketTotal = getBasketTotal();
    const prevGold = state.gold;
    _v4OrigInteractTile(tx, ty);

    // Bonus Panen untuk Lomba 90 Detik & Bonus Golden Fever di Shipping Bin
    const gainedItems = getBasketTotal() - prevBasketTotal;
    if (gainedItems > 0 && isPlotUnlocked(tx, ty)) {
      addContestScore(15 * gainedItems);
    }
    if (tx === BIN.x && ty === BIN.y && state.gold > prevGold && adv.goldenFeverTimer > 0) {
      const bonus = state.gold - prevGold;
      state.gold += bonus;
      spawnText(wx, wy - 26, `🌟 Bonus 2× +${bonus}G!`, "#fde047");
      saveState();
      updateHUD();
    }
    updateRushUI();
  };

  // Otomatisasi Pagi Hari: Sprinkler 3x3, Kincir Angin, Event Meteor & Kembali dari Tambang
  const _v4OrigStartSleep = startSleep;
  startSleep = function (reason) {
    const prevDay = state.day;
    if (currentZone === "mine") {
      currentZone = "farm";
      mp.myMineFloor = 1;
      minePillEl.classList.add("hidden");
      bossBarWrapEl.classList.add("hidden");
    }
    setBuildMode(null);
    adv.pests = [];

    _v4OrigStartSleep(reason);

    if (state.day > prevDay) {
      let sprinklerCount = 0;
      let windmillCount = 0;
      for (const [k, st] of Object.entries(state.structures)) {
        if (!st) continue;
        const [sx, sy] = k.split(",").map(Number);
        if (st.type === "sprinkler") {
          waterSprinklerArea(sx, sy);
          sprinklerCount += 1;
        } else if (st.type === "windmill") {
          windmillCount += 1;
        }
      }

      if (windmillCount > 0) {
        const gain = windmillCount * 21;
        state.gold += gain;
        const growingPlots = Object.values(state.farm).filter((p) => p && p.crop);
        for (let i = 0; i < windmillCount * 2 && growingPlots.length > 0; i++) {
          const pick = growingPlots[Math.floor(Math.random() * growingPlots.length)];
          pick.growth += 1;
        }
        showToast(`🌬️ ${windmillCount} Kincir Angin menghasilkan +${gain}G${sprinklerCount ? ` & 💦 ${sprinklerCount} Sprinkler menyiram kebun!` : "!"}`);
      } else if (sprinklerCount > 0) {
        showToast(`💦 ${sprinklerCount} Sprinkler otomatis menyiram kebunmu pagi ini!`);
      }

      if (!state.meteor && Math.random() < 0.42) {
        trySpawnMeteorOnFarm(true);
      }

      saveState();
      updateHUD();
      if (mp.connected && mp.roomRef) {
        mp.roomRef.child("farm").set(state.farm);
      }
    }
  };

  // Keyboard Shortcuts: F (Tebas), B (Bangun), C (Masak), Q (Makan Cepat), Esc (Batal Pasang)
  window.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.code === "Escape" && adv.buildMode) {
      e.preventDefault();
      setBuildMode(null);
      return;
    }
    if (activeModal) return;

    if (e.code === "KeyF") {
      e.preventDefault();
      performSlash();
    } else if (e.code === "KeyB") {
      e.preventDefault();
      openBuildModal();
    } else if (e.code === "KeyC") {
      e.preventDefault();
      openCookModal();
    } else if (e.code === "KeyQ") {
      e.preventDefault();
      quickEatFirstFood();
    }
  });

  const touchAttackBtn = document.getElementById("btn-touch-attack");
  if (touchAttackBtn) {
    touchAttackBtn.addEventListener("click", () => performSlash());
  }

  // --- Update Loop Utama Expansion V4 ---
  const _v4OrigUpdate = update;
  update = function (dt) {
    // Sesuaikan kecepatan lari pemain jika punya Buff Makanan
    player.speed = adv.speedBuffTimer > 0 ? 250 : 185;

    _v4OrigUpdate(dt);

    // Sinkronkan listener Lomba Firebase jika terhubung ke Room baru
    if (mp.connected && mp.roomRef && adv.contest.attachedRoomRef !== mp.roomRef) {
      if (adv.contest.attachedRoomRef) adv.contest.attachedRoomRef.child("contest").off();
      adv.contest.attachedRoomRef = mp.roomRef;
      mp.roomRef.child("contest").on("value", (snap) => {
        const c = snap.val();
        if (!c) return;
        adv.contest.scores = c.scores || {};
        if (c.active && c.endsAt > Date.now() && c.id !== adv.contest.resolvedId) {
          const isNew = adv.contest.id !== c.id;
          adv.contest.active = true;
          adv.contest.id = c.id;
          adv.contest.endsAt = c.endsAt;
          if (isNew) {
            const mineEntry = c.scores && c.scores[mp.myId];
            adv.contest.myScore = mineEntry ? mineEntry.score : 0;
            if (!mineEntry) {
              mp.roomRef.child(`contest/scores/${mp.myId}`).set({
                name: mp.myName,
                color: mp.myColor,
                score: 0,
              });
            }
          }
          contestBannerEl.classList.remove("hidden");
          renderContestBanner();
        } else if (adv.contest.active && c.id === adv.contest.id && !c.active) {
          finishContest();
        }
      });
    } else if (!mp.connected && adv.contest.attachedRoomRef) {
      adv.contest.attachedRoomRef.child("contest").off();
      adv.contest.attachedRoomRef = null;
    }

    // Cek tangkapan ikan baru untuk skor lomba
    const curFishTotal = Object.keys(FISH_POOL).reduce((s, k) => s + (state.basket[k] || 0), 0);
    if (curFishTotal > adv.prevFishTotal) {
      addContestScore((curFishTotal - adv.prevFishTotal) * 25);
      updateRushUI();
    }
    adv.prevFishTotal = curFishTotal;

    // Cooldown, Camera Shake & Efek Debu Langkah
    if (adv.slashCooldown > 0) adv.slashCooldown = Math.max(0, adv.slashCooldown - dt);
    if (adv.invulnTimer > 0) adv.invulnTimer = Math.max(0, adv.invulnTimer - dt);
    if (cameraShake.time > 0) cameraShake.time = Math.max(0, cameraShake.time - dt);
    if (player.moving && !isSleeping && !activeModal) {
      adv.dustTimer = (adv.dustTimer || 0) - dt;
      if (adv.dustTimer <= 0) {
        adv.dustTimer = adv.speedBuffTimer > 0 ? 0.11 : 0.19;
        particles.push({
          x: player.x + (Math.random() - 0.5) * 10,
          y: player.y + 6,
          vx: (Math.random() - 0.5) * 18,
          vy: -12 - Math.random() * 14,
          size: 3 + Math.random() * 2,
          color: currentZone === "mine" ? "rgba(180, 175, 200, 0.55)" : "rgba(235, 220, 185, 0.65)",
          life: 0.28,
          maxLife: 0.28,
        });
      }
    }
    for (let i = adv.slashArcs.length - 1; i >= 0; i--) {
      adv.slashArcs[i].life -= dt;
      if (adv.slashArcs[i].life <= 0) adv.slashArcs.splice(i, 1);
    }
    for (let i = adv.turretBeams.length - 1; i >= 0; i--) {
      adv.turretBeams[i].life -= dt;
      if (adv.turretBeams[i].life <= 0) adv.turretBeams.splice(i, 1);
    }

    // Timer Lomba Live
    if (adv.contest.active) {
      if (Date.now() >= adv.contest.endsAt) {
        finishContest();
      } else {
        renderContestBanner();
      }
    }

    if (isSleeping || activeModal) return;

    // Buff & Event Demam Emas
    if (adv.speedBuffTimer > 0) adv.speedBuffTimer = Math.max(0, adv.speedBuffTimer - dt);
    if (adv.powerBuffTimer > 0) adv.powerBuffTimer = Math.max(0, adv.powerBuffTimer - dt);
    if (adv.goldenFeverTimer > 0) adv.goldenFeverTimer = Math.max(0, adv.goldenFeverTimer - dt);

    const buffTags = [];
    if (adv.goldenFeverTimer > 0) buffTags.push(`🌟 Panen Emas 2× (${Math.ceil(adv.goldenFeverTimer)}s)`);
    if (adv.speedBuffTimer > 0) buffTags.push(`🏃 Cepat (${Math.ceil(adv.speedBuffTimer)}s)`);
    if (adv.powerBuffTimer > 0) buffTags.push(`⚔️ Kuat (${Math.ceil(adv.powerBuffTimer)}s)`);
    if (buffTags.length > 0) {
      buffPillEl.textContent = buffTags.join(" • ");
      buffPillEl.classList.remove("hidden");
    } else {
      buffPillEl.classList.add("hidden");
    }

    // Rush Order Timer
    if (adv.rushOrder) {
      adv.rushOrder.timeLeft -= dt;
      if (adv.rushOrder.timeLeft <= 0) {
        if (adv.rushCombo > 0) {
          showToast("⌛ Waktu Pesanan Kilat habis! Combo direset ke x1.");
        }
        adv.rushCombo = 0;
        adv.rushOrder = null;
        adv.rushNextDelay = 5;
      }
      updateRushUI();
    } else {
      adv.rushNextDelay -= dt;
      if (adv.rushNextDelay <= 0) {
        generateRushOrder();
      }
    }

    // Event Acak Kebun (Meteor Pertama Hari 1 & Demam Emas)
    if (!adv.firstMeteorSpawned && state.day === 1 && state.minutes >= 510) {
      adv.firstMeteorSpawned = true;
      trySpawnMeteorOnFarm(true);
    }
    adv.nextEventTimer -= dt;
    if (adv.nextEventTimer <= 0) {
      adv.nextEventTimer = 75 + Math.random() * 45;
      if (Math.random() < 0.55) {
        adv.goldenFeverTimer = 45;
        AudioFX.upgrade();
        showToast("🌟 EVENT DEMAM EMAS! Semua hasil jual, pesanan & hadiah monster 2× LIPAT selama 45 detik!");
      } else if (!state.meteor) {
        trySpawnMeteorOnFarm(true);
      }
    }

    // Simulasi Hama Kebun & Menara Pertahanan
    adv.pestTimer -= dt;
    if (adv.pestTimer <= 0) {
      adv.pestTimer = 38 + Math.random() * 24;
      spawnFarmPest();
    }

    // Menara Kristal Menembak Hama
    adv.turretTimer -= dt;
    if (adv.turretTimer <= 0 && adv.pests.length > 0) {
      let fired = false;
      for (const [k, st] of Object.entries(state.structures)) {
        if (!st || st.type !== "turret") continue;
        const [sx, sy] = k.split(",").map(Number);
        const tx = (sx + 0.5) * TILE;
        const ty = (sy + 0.3) * TILE;
        for (let i = adv.pests.length - 1; i >= 0; i--) {
          const p = adv.pests[i];
          if (!p.fleeing && Math.hypot(p.x - tx, p.y - ty) <= 5.8 * TILE) {
            adv.turretBeams.push({ x1: tx, y1: ty, x2: p.x, y2: p.y - 6, life: 0.22, maxLife: 0.22 });
            AudioFX.zap();
            killOrDamagePest(i, 28, false);
            fired = true;
            break;
          }
        }
      }
      adv.turretTimer = fired ? 1.05 : 0.35;
    }

    for (let i = adv.pests.length - 1; i >= 0; i--) {
      const p = adv.pests[i];
      if (p.hitFlash > 0) p.hitFlash -= dt;

      // Cek Orang-orangan Sawah untuk Gagak
      if (p.kind === "crow" && !p.fleeing) {
        for (const [k, st] of Object.entries(state.structures)) {
          if (st && st.type === "scarecrow") {
            const [sx, sy] = k.split(",").map(Number);
            if (Math.hypot(p.x - (sx + 0.5) * TILE, p.y - (sy + 0.5) * TILE) <= 4.5 * TILE) {
              p.fleeing = true;
              state.gold += 3;
              AudioFX.coin();
              spawnText(p.x, p.y - 16, "🎃 Takut! +3G", "#fde047");
              updateHUD();
              break;
            }
          }
        }
      }

      if (p.fleeing) {
        p.y -= 135 * dt;
        p.x += (p.x < canvas.width / 2 ? -90 : 90) * dt;
        if (p.y < -20 || p.x < -20 || p.x > canvas.width + 20) {
          adv.pests.splice(i, 1);
        }
        continue;
      }

      const plot = state.farm[p.targetKey];
      if (!plot || !plot.crop) {
        p.fleeing = true;
        continue;
      }

      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        p.x += (dx / dist) * p.speed * dt;
        p.y += (dy / dist) * p.speed * dt;
      } else {
        p.eatTimer += dt;
        if (p.eatTimer >= 6.5) {
          if (plot.growth > 0) {
            plot.growth -= 1;
          } else {
            plot.crop = null;
          }
          if (currentZone === "farm") {
            AudioFX.hurt();
            spawnParticles(p.x, p.y, "#ef4444", 12);
            showToast(`😱 ${p.icon} ${p.name} merusak 1 tanaman! Pasang 🎃 Orang-orangan atau ⚡ Menara Kristal!`);
          }
          saveState();
          p.fleeing = true;
        }
      }
    }

    // Simulasi AI Monster di dalam Gua Tambang
    if (currentZone === "mine") {
      let activeBoss = null;
      for (const m of mine.monsters) {
        if (m.type === "boss") activeBoss = m;
        if (m.hitFlash > 0) m.hitFlash -= dt;
        m.hopTimer += dt * (m.type === "bat" ? 11 : 6);

        // Redam knockback
        m.vx *= Math.pow(0.06, dt);
        m.vy *= Math.pow(0.06, dt);

        const dx = player.x - m.x;
        const dy = player.y - m.y;
        const dist = Math.hypot(dx, dy);
        let stepX = m.vx * dt;
        let stepY = m.vy * dt;

        if (dist > 6 && dist < 340) {
          stepX += (dx / dist) * m.speed * dt;
          stepY += (dy / dist) * m.speed * dt;
        }

        const nx = Math.max(TILE + 14, Math.min((COLS - 1) * TILE - 14, m.x + stepX));
        const ny = Math.max(TILE + 14, Math.min((ROWS - 1) * TILE - 14, m.y + stepY));
        if (m.type === "bat" || !zoneHooks.isSolidMine(Math.floor(nx / TILE), Math.floor(m.y / TILE))) {
          m.x = nx;
        }
        if (m.type === "bat" || !zoneHooks.isSolidMine(Math.floor(m.x / TILE), Math.floor(ny / TILE))) {
          m.y = ny;
        }

        // Serang Pemain jika bersentuhan — mengurangi HP, bukan Stamina!
        const hitDist = m.type === "boss" ? 30 : 20;
        if (dist < hitDist && adv.invulnTimer <= 0) {
          adv.invulnTimer = 0.95;
          const rawDmg = state.gear && state.gear.stone_ring ? Math.max(1, Math.round(m.dmg * 0.7)) : m.dmg;
          state.hp = Math.max(0, state.hp - rawDmg);
          AudioFX.hurt();
          triggerShake(5, 0.16);
          spawnParticles(player.x, player.y - 10, "#ef4444", 14);
          spawnText(player.x, player.y - 24, `-${rawDmg}❤️`, "#f87171");

          // Dorong pemain sedikit
          if (dist > 0.1) {
            const kx = player.x + (dx / dist) * 18;
            const ky = player.y + (dy / dist) * 18;
            if (canMoveTo(kx, player.y)) player.x = kx;
            if (canMoveTo(player.x, ky)) player.y = ky;
          }
          updateHUD();

          if (state.hp <= 0) {
            const fee = Math.min(40, Math.floor(state.gold * 0.1));
            state.gold -= fee;
            state.hp = 35;
            saveState();
            updateHUD();
            leaveMine(`💔 HP kamu habis diserang monster! Pak Darma menolongmu pulang (-${fee}G, Bijih aman).`);
            return;
          }
        }
      }

      if (activeBoss) {
        bossBarWrapEl.classList.remove("hidden");
        bossBarNameEl.textContent = `👑 ${activeBoss.name}`;
        bossBarHpEl.textContent = `${Math.max(0, activeBoss.hp)}/${activeBoss.maxHp}`;
        bossBarFillEl.style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
      } else {
        bossBarWrapEl.classList.add("hidden");
      }
    }
  };

  // =========================================================
  // 8. RENDERER KEBUN (GERBANG TAMBANG, DAPUR, STRUKTUR, HAMA)
  //    & RENDERER GUA TAMBANG
  // =========================================================
  function drawSlashArcs() {
    for (const s of adv.slashArcs) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, s.angle - 0.95, s.angle + 0.95);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius - 4, s.angle - 0.75, s.angle + 0.75);
      ctx.stroke();
      ctx.restore();
    }
  }

  zoneHooks.renderFarmStructures = function (timeSec) {
    // 1. Gerbang Gua Tambang di Utara (x: 8..9, y: 1..2)
    const gx = MINE_GATE.x1 * TILE;
    const gy = MINE_GATE.y1 * TILE;
    const gw = 2 * TILE;
    const gh = 2 * TILE;

    ctx.fillStyle = "rgba(15, 22, 12, 0.3)";
    ctx.beginPath();
    ctx.ellipse(gx + gw / 2, gy + gh - 2, gw * 0.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    const gateImg = spriteReady("mine_gate");
    if (gateImg) {
      ctx.drawImage(gateImg, gx - 12, gy - 6, gw + 24, gh + 14);
    } else {
      ctx.fillStyle = "#4b5563";
      ctx.beginPath();
      ctx.roundRect(gx + 2, gy + 4, gw - 4, gh - 6, 16);
      ctx.fill();
      ctx.fillStyle = "#0f141d";
      ctx.beginPath();
      ctx.roundRect(gx + 22, gy + 30, gw - 44, gh - 32, [22, 22, 0, 0]);
      ctx.fill();
    }

    // Kilau obor bergetar halus
    const flicker = 0.75 + 0.25 * Math.sin(timeSec * 11);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    drawWarmLamp(gx + 16, gy + 50, 26, 0.55 * flicker);
    drawWarmLamp(gx + gw - 16, gy + 50, 26, 0.55 * flicker);
    ctx.restore();
    drawWorldLabel(gx + gw / 2, gy + 2, `⚔️ GUA TAMBANG (Lt.${state.deepestFloor || 1})`, "rgba(30, 27, 58, 0.94)");

    // 2. Dapur Desa Outdoor (x: 1, y: 5)
    const kx = KITCHEN_SPOT.x * TILE;
    const ky = KITCHEN_SPOT.y * TILE;
    ctx.fillStyle = "#7c2d12";
    ctx.beginPath();
    ctx.roundRect(kx + 6, ky + 14, 36, 28, 6);
    ctx.fill();
    ctx.fillStyle = "#f97316";
    ctx.fillRect(kx + 16, ky + 28, 16, 10);
    ctx.fillStyle = "#1f2937";
    ctx.beginPath();
    ctx.arc(kx + 24, ky + 16, 11, 0, Math.PI * 2);
    ctx.fill();
    // Uap masakan
    const steamY = (timeSec * 18) % 16;
    ctx.fillStyle = `rgba(255,255,255,${0.6 - steamY / 28})`;
    ctx.beginPath();
    ctx.arc(kx + 22 + Math.sin(timeSec * 4) * 3, ky + 4 - steamY, 4, 0, Math.PI * 2);
    ctx.fill();
    drawWorldLabel(kx + 24, ky - 2, "🍳 MASAK");

    // 3. Meteor Bintang jika ada di Kebun
    if (state.meteor) {
      const mx = state.meteor.x * TILE + 24;
      const my = state.meteor.y * TILE + 24;
      const pulse = Math.sin(timeSec * 5) * 3;
      ctx.fillStyle = "rgba(30, 15, 45, 0.55)";
      ctx.beginPath();
      ctx.ellipse(mx, my + 6, 21, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#581c87";
      ctx.beginPath();
      ctx.arc(mx, my - 2, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(mx - 6, my - 14 - pulse * 0.4);
      ctx.lineTo(mx + 2, my - 4);
      ctx.lineTo(mx - 10, my - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(mx + 6, my - 5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      drawWorldLabel(mx, my - 24, "☄️ METEOR!", "rgba(107, 33, 168, 0.94)");
    }

    // 4. Bangunan Desa & Otomatisasi yang dipasang pemain
    for (const [k, st] of Object.entries(state.structures)) {
      if (!st) continue;
      const [sx, sy] = k.split(",").map(Number);
      const cx = (sx + 0.5) * TILE;
      const cy = (sy + 0.5) * TILE;

      if (st.type === "sprinkler") {
        ctx.fillStyle = "#64748b";
        ctx.beginPath();
        ctx.arc(cx, cy + 4, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2.5;
        const rot = timeSec * 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(rot) * 8, cy + 4 - Math.sin(rot) * 8);
        ctx.lineTo(cx + Math.cos(rot) * 8, cy + 4 + Math.sin(rot) * 8);
        ctx.stroke();
        // Percikan air halus
        ctx.fillStyle = "rgba(96, 213, 250, 0.7)";
        for (let d = 0; d < 3; d++) {
          const a = rot + (d * Math.PI * 2) / 3;
          const r = 10 + ((timeSec * 22 + d * 6) % 14);
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * r, cy + 4 + Math.sin(a) * r * 0.6, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (st.type === "scarecrow") {
        const sway = Math.sin(timeSec * 2.4 + sx) * 2;
        ctx.fillStyle = "#78350f";
        ctx.fillRect(cx - 2, cy - 8, 4, 24);
        ctx.fillRect(cx - 14, cy - 4 + sway * 0.3, 28, 4);
        ctx.fillStyle = "#d97706";
        ctx.fillRect(cx - 8, cy - 8, 16, 14);
        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.arc(cx + sway * 0.4, cy - 15, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#eab308";
        ctx.fillRect(cx - 12 + sway * 0.4, cy - 21, 24, 4);
      } else if (st.type === "turret") {
        const floatY = Math.sin(timeSec * 4 + sx) * 3;
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.roundRect(cx - 11, cy + 2, 22, 14, 4);
        ctx.fill();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.moveTo(cx, cy - 19 + floatY);
        ctx.lineTo(cx + 9, cy - 6 + floatY);
        ctx.lineTo(cx, cy + 3 + floatY);
        ctx.lineTo(cx - 9, cy - 6 + floatY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(125, 211, 252, 0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy - 8 + floatY, 13, 0, Math.PI * 2);
        ctx.stroke();
      } else if (st.type === "windmill") {
        // Menara Kincir Angin
        ctx.fillStyle = "#e7e5e4";
        ctx.beginPath();
        ctx.moveTo(cx - 15, cy + 18);
        ctx.lineTo(cx - 9, cy - 18);
        ctx.lineTo(cx + 9, cy - 18);
        ctx.lineTo(cx + 15, cy + 18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#991b1b";
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy - 18);
        ctx.lineTo(cx, cy - 30);
        ctx.lineTo(cx + 12, cy - 18);
        ctx.closePath();
        ctx.fill();

        // Baling-baling berputar
        ctx.save();
        ctx.translate(cx, cy - 14);
        ctx.rotate(timeSec * 1.45);
        for (let b = 0; b < 4; b++) {
          ctx.rotate(Math.PI / 2);
          ctx.fillStyle = "#78350f";
          ctx.fillRect(-1.5, 0, 3, 24);
          ctx.fillStyle = "rgba(255, 251, 235, 0.92)";
          ctx.fillRect(1.5, 5, 7, 17);
        }
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Highlight grid saat Mode Pasang Bangunan
    if (adv.buildMode && adv.buildMode !== "dismantle") {
      const def = STRUCTURE_DEFS[adv.buildMode];
      if (def) {
        ctx.save();
        ctx.strokeStyle = "rgba(105, 201, 123, 0.35)";
        ctx.lineWidth = 1;
        for (let y = 1; y < ROWS - 1; y++) {
          for (let x = 1; x < COLS - 1; x++) {
            if (canPlaceStructureAt(def, x, y)) {
              ctx.strokeRect(x * TILE + 3, y * TILE + 3, TILE - 6, TILE - 6);
            }
          }
        }
        ctx.restore();
      }
    }
  };

  zoneHooks.renderFarmEntities = function (timeSec) {
    // Sinar Petir Menara Kristal
    for (const b of adv.turretBeams) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo((b.x1 + b.x2) / 2 + (Math.random() - 0.5) * 12, (b.y1 + b.y2) / 2 + (Math.random() - 0.5) * 12);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Hama Kebun
    for (const p of adv.pests) {
      const hop = Math.abs(Math.sin(timeSec * 9)) * 4;
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 8, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.icon, p.x, p.y - 4 - hop);

      if (p.hp < p.maxHp) {
        ctx.fillStyle = "#1f2937";
        ctx.fillRect(p.x - 14, p.y - 22 - hop, 28, 4);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(p.x - 14, p.y - 22 - hop, 28 * Math.max(0, p.hp / p.maxHp), 4);
      }
      ctx.restore();
    }

    drawSlashArcs();
  };

  // --- Renderer Penuh Gua Tambang (currentZone === "mine") ---
  zoneHooks.renderMine = function (timeSec) {
    // 1. Lantai & Dinding Gua Gelap
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * TILE;
        const py = y * TILE;
        const isWall = x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1;
        if (isWall) {
          ctx.fillStyle = "#1e1b26";
          ctx.fillRect(px, py, TILE, TILE);
          ctx.fillStyle = "#2d283a";
          ctx.beginPath();
          ctx.roundRect(px + 3, py + 3, TILE - 6, TILE - 6, 8);
          ctx.fill();
        } else {
          ctx.fillStyle = (x + y) % 2 === 0 ? "#282533" : "#24212e";
          ctx.fillRect(px, py, TILE, TILE);
          if ((x * 11 + y * 7) % 6 === 0) {
            ctx.fillStyle = "#322e40";
            ctx.fillRect(px + 14, py + 18, 4, 4);
          }
        }
      }
    }

    // 2. Tangga Keluar (2,2) & Tangga Turun (15,10)
    const ex = mine.exitTile.x * TILE;
    const ey = mine.exitTile.y * TILE;
    ctx.fillStyle = "#451a03";
    ctx.beginPath();
    ctx.roundRect(ex + 6, ey + 6, 36, 36, 8);
    ctx.fill();
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      ctx.moveTo(ex + 13, ey + 11 + r * 8);
      ctx.lineTo(ex + 35, ey + 11 + r * 8);
      ctx.stroke();
    }
    drawWorldLabel(ex + 24, ey - 2, "🪜 KE KEBUN", "rgba(120, 53, 15, 0.92)");

    const sx = mine.stairsTile.x * TILE;
    const sy = mine.stairsTile.y * TILE;
    ctx.fillStyle = mine.stairsOpen ? "#090d16" : "#374151";
    ctx.beginPath();
    ctx.roundRect(sx + 6, sy + 6, 36, 36, 8);
    ctx.fill();
    ctx.strokeStyle = mine.stairsOpen ? "#38bdf8" : "#6b7280";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sx + 8, sy + 8, 32, 32);
    drawWorldLabel(
      sx + 24,
      sy - 2,
      mine.stairsOpen ? `🕳️ TURUN LT.${mine.floor + 1}` : "🔒 TERKUNCI",
      mine.stairsOpen ? "rgba(14, 116, 144, 0.95)" : "rgba(55, 65, 81, 0.9)"
    );

    // 3. Batu Bijih & Peti Harta
    for (const [k, rock] of Object.entries(mine.rocks)) {
      const [rx, ry] = k.split(",").map(Number);
      const cx = (rx + 0.5) * TILE;
      const cy = (ry + 0.5) * TILE;

      if (rock.type === "chest") {
        ctx.fillStyle = "#92400e";
        ctx.beginPath();
        ctx.roundRect(cx - 15, cy - 11, 30, 22, 5);
        ctx.fill();
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(cx - 15, cy - 3, 30, 4);
        ctx.fillRect(cx - 3, cy - 5, 6, 8);
      } else {
        ctx.fillStyle = "#4b5563";
        ctx.beginPath();
        ctx.arc(cx, cy + 2, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#6b7280";
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 2, 11, 0, Math.PI * 2);
        ctx.fill();

        if (rock.type === "copper") {
          ctx.fillStyle = "#f97316";
          ctx.fillRect(cx - 7, cy - 5, 5, 5);
          ctx.fillRect(cx + 3, cy + 1, 5, 5);
          ctx.fillRect(cx - 2, cy + 5, 4, 4);
        } else if (rock.type === "gold_ore") {
          ctx.fillStyle = "#facc15";
          ctx.fillRect(cx - 8, cy - 6, 6, 6);
          ctx.fillRect(cx + 3, cy - 1, 6, 6);
          ctx.fillRect(cx - 2, cy + 5, 5, 5);
        } else if (rock.type === "crystal") {
          const glow = 0.75 + 0.25 * Math.sin(timeSec * 5 + rx);
          ctx.fillStyle = `rgba(56, 189, 248, ${glow})`;
          ctx.beginPath();
          ctx.moveTo(cx - 4, cy - 16);
          ctx.lineTo(cx + 3, cy - 2);
          ctx.lineTo(cx - 10, cy - 2);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx + 6, cy - 13);
          ctx.lineTo(cx + 12, cy + 1);
          ctx.lineTo(cx + 1, cy + 1);
          ctx.closePath();
          ctx.fill();
        }
      }

      if (rock.hp < rock.maxHp) {
        ctx.fillStyle = "#111827";
        ctx.fillRect(cx - 14, cy - 21, 28, 4);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(cx - 14, cy - 21, 28 * Math.max(0, rock.hp / rock.maxHp), 4);
      }
    }

    // 4. Monster Gua & Raja Slime
    for (const m of mine.monsters) {
      const hop = Math.abs(Math.sin(m.hopTimer)) * (m.type === "boss" ? 8 : 5);
      const r = m.type === "boss" ? 26 : 13;

      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath();
      ctx.ellipse(m.x, m.y + 8, r * 0.95, r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      if (m.type === "bat") {
        const wing = Math.sin(m.hopTimer * 1.8) * 7;
        ctx.fillStyle = m.hitFlash > 0 ? "#ffffff" : "#7e22ce";
        ctx.beginPath();
        ctx.moveTo(m.x, m.y - 8 - hop);
        ctx.lineTo(m.x - 18, m.y - 14 - hop + wing);
        ctx.lineTo(m.x - 8, m.y - 2 - hop);
        ctx.moveTo(m.x, m.y - 8 - hop);
        ctx.lineTo(m.x + 18, m.y - 14 - hop + wing);
        ctx.lineTo(m.x + 8, m.y - 2 - hop);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(m.x, m.y - 7 - hop, 8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sImg = spriteReady(m.type === "boss" ? (m.bossKind === "golem" ? "boss_golem" : "boss_slime") : "slime");
        const squash = 1 + Math.sin(m.hopTimer * 2) * 0.08;
        if (sImg) {
          const sw = m.type === "boss" ? 68 : 34;
          const sh = m.type === "boss" ? 68 : 30;
          ctx.save();
          ctx.translate(m.x, m.y + 6 - hop);
          ctx.scale(squash, 2 - squash);
          if (m.hitFlash > 0) ctx.filter = "brightness(2.4)";
          ctx.drawImage(sImg, -sw / 2, -sh, sw, sh);
          ctx.restore();
        } else {
          ctx.fillStyle = m.hitFlash > 0 ? "#ffffff" : m.type === "boss" ? "#e11d48" : "#22c55e";
          ctx.beginPath();
          ctx.ellipse(m.x, m.y - r * 0.45 - hop, r, r * 0.82, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#111827";
          const eyeOff = m.type === "boss" ? 8 : 4;
          ctx.beginPath();
          ctx.arc(m.x - eyeOff, m.y - r * 0.5 - hop, m.type === "boss" ? 3.5 : 2.2, 0, Math.PI * 2);
          ctx.arc(m.x + eyeOff, m.y - r * 0.5 - hop, m.type === "boss" ? 3.5 : 2.2, 0, Math.PI * 2);
          ctx.fill();

          if (m.type === "boss") {
            ctx.font = "20px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("👑", m.x, m.y - r * 1.35 - hop);
          }
        }
      }

      if (m.type !== "boss") {
        ctx.fillStyle = "#111827";
        ctx.fillRect(m.x - 14, m.y - 26 - hop, 28, 4);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(m.x - 14, m.y - 26 - hop, 28 * Math.max(0, m.hp / m.maxHp), 4);
      }
    }

    // 5. Kursor, Pemain, Tebasan Pedang & Pencahayaan Obor Gua
    drawTargetCursor();
    if (adv.invulnTimer > 0 && Math.floor(adv.invulnTimer * 16) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      drawPlayer();
      ctx.restore();
    } else {
      drawPlayer();
    }
    drawSlashArcs();

    // Gelap gua atmosferik + cahaya lentera pemain & tangga
    ctx.fillStyle = "rgba(8, 10, 20, 0.34)";
    ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    drawWarmLamp(player.x, player.y - 10, 115, 0.85);
    drawWarmLamp(ex + 24, ey + 24, 75, 0.65);
    if (mine.stairsOpen) drawWarmLamp(sx + 24, sy + 24, 70, 0.6);
    if (mp.connected) {
      for (const r of Object.values(mp.remotes)) {
        if (r.zone === "mine" && (r.mineFloor || 1) === mine.floor) {
          drawWarmLamp(r.x, r.y - 10, 95, 0.7);
        }
      }
    }
    ctx.restore();

    // Partikel & Teks Mengambang di Gua
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    for (const f of floatingTexts) {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = "#000";
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  };

  document.getElementById("btn-import-load").addEventListener("click", () => {
    updateOreHUD();
    updateRushUI();
  });
  document.getElementById("btn-reset-save").addEventListener("click", () => {
    if (currentZone === "mine") leaveMine();
    setBuildMode(null);
    adv.pests = [];
    adv.rushCombo = 0;
    updateOreHUD();
    generateRushOrder();
  });

  updateOreHUD();
  generateRushOrder();

  // =========================================================
  // PATCH V5: INVENTORY PIXEL ART, ITEM LANGKA PEDAGANG (5 HARI / 50%)
  // =========================================================
  const RARE_MERCHANT_ITEMS = {
    golden_elixir: {
      id: "golden_elixir",
      name: "Eliksir Emas",
      icon: "🧪",
      cost: 280,
      stored: true,
      shortDesc: "Pulih 100% Stamina + Air Penuh + Buff Lari & Tebas 2× (120 dtk)",
      desc: "Ramuan premium racikan kota: memulihkan 100% Stamina, mengisi penuh penyiram, serta mengaktifkan Lari Cepat & Kekuatan Tebas 2× selama 120 detik.",
    },
    miracle_fertilizer: {
      id: "miracle_fertilizer",
      name: "Pupuk Ajaib Instan",
      icon: "✨",
      cost: 350,
      stored: true,
      shortDesc: "SEMUA tanaman di kebun langsung matang siap panen seketika!",
      desc: "Pupuk super konsentrat: langsung mematangkan seluruh tanaman yang sedang tumbuh di kebun hingga siap panen saat ini juga.",
    },
    golden_charm: {
      id: "golden_charm",
      name: "Jimat Panen Emas",
      icon: "🧿",
      cost: 420,
      stored: true,
      shortDesc: "Harga jual +75% sepanjang hari ini + siram otomatis seluruh kebun!",
      desc: "Jimat keberuntungan pedagang: menaikkan harga jual semua hasil panen, telur, & ikan sebesar +75% sepanjang hari ini sekaligus menyiram seluruh lahan.",
    },
    star_pack: {
      id: "star_pack",
      name: "Paket Bibit Bintang",
      icon: "🌟",
      cost: 320,
      stored: false,
      shortDesc: "+3 Labu Emas, +3 Melon, & +3 Stroberi (langsung masuk stok bibit)",
      desc: "Paket bibit bernilai tinggi berisi 3 Bibit Labu Emas, 3 Bibit Melon, dan 3 Bibit Stroberi sekaligus.",
    },
    miner_crate: {
      id: "miner_crate",
      name: "Peti Tambang Elit",
      icon: "🧰",
      cost: 450,
      stored: false,
      shortDesc: "+4 Tembaga, +3 Bijih Emas, & +2 Kristal Bintang (masuk Inventory)",
      desc: "Peti logam langka berisi 4 Bijih Tembaga, 3 Bijih Emas, dan 2 Kristal Bintang untuk percepat tempa pedang & bangun desa.",
    },
  };

  function useRareItem(itemId) {
    if (!state.specialItems || (state.specialItems[itemId] || 0) <= 0) {
      AudioFX.error();
      showToast("Stok item langka habis!");
      return false;
    }

    if (itemId === "golden_elixir") {
      state.specialItems.golden_elixir -= 1;
      state.hp = getMaxHp();
      state.stamina = MAX_STAMINA;
      state.water = getWaterMax();
      adv.speedBuffTimer = Math.max(adv.speedBuffTimer || 0, 120);
      adv.powerBuffTimer = Math.max(adv.powerBuffTimer || 0, 120);
      AudioFX.upgrade();
      spawnParticles(player.x, player.y - 16, "#ffd166", 18);
      spawnText(player.x, player.y - 34, "✨ ELIKSIR EMAS!", "#fde047");
      showToast("Eliksir Emas aktif! Stamina & Air penuh + Buff Lari & Tebas 120 dtk!");
    } else if (itemId === "miracle_fertilizer") {
      let matured = 0;
      for (const plot of Object.values(state.farm)) {
        if (plot.crop && CROPS[plot.crop]) {
          const need = CROPS[plot.crop].days;
          if (plot.growth < need) {
            plot.growth = need;
            matured += 1;
          }
          plot.watered = true;
        }
      }
      if (matured === 0) {
        AudioFX.error();
        showToast("Belum ada tanaman yang sedang tumbuh untuk dimatangkan!");
        return false;
      }
      state.specialItems.miracle_fertilizer -= 1;
      AudioFX.upgrade();
      spawnParticles(player.x, player.y - 16, "#c084fc", 22);
      spawnText(player.x, player.y - 34, `✨ ${matured} TANAMAN MATANG!`, "#e879f9");
      showToast(`Pupuk Ajaib bekerja! ${matured} tanaman langsung siap panen!`);
    } else if (itemId === "golden_charm") {
      if (state.goldenCharmDay === state.day) {
        AudioFX.error();
        showToast("Jimat Panen Emas sudah aktif hari ini!");
        return false;
      }
      state.specialItems.golden_charm -= 1;
      state.goldenCharmDay = state.day;
      for (const plot of Object.values(state.farm)) {
        if (plot.tilled) plot.watered = true;
      }
      AudioFX.upgrade();
      spawnParticles(player.x, player.y - 16, "#38bdf8", 22);
      spawnText(player.x, player.y - 34, "🧿 HARGA JUAL +75%!", "#fde047");
      showToast("Jimat Panen Emas aktif! Harga jual +75% hari ini & seluruh kebun tersiram!");
    } else {
      return false;
    }

    saveState();
    updateHUD();
    renderHotbar();
    if (activeModal === "inventory") renderInventory();
    return true;
  }

  // Override menu dagang Pedagang Keliling (Raka) dengan item mahal tapi sangat efektif
  openRakaTrade = function () {
    const st = getRT();
    const disc = st.rakaDiscount ? 0.75 : 1;
    const deals = Object.values(RARE_MERCHANT_ITEMS).map((item) => ({
      ...item,
      finalCost: Math.round(item.cost * disc),
    }));

    const choices = deals.map((d) => ({
      label: merchant.bought[d.id]
        ? `✅ ${d.name} (Habis)`
        : `${d.icon} ${d.name} (${d.finalCost}G) — ${d.shortDesc}`,
      cls: "green",
      disabled: !!merchant.bought[d.id] || state.gold < d.finalCost,
      onClick: () => {
        state.gold -= d.finalCost;
        merchant.bought[d.id] = true;
        if (d.stored) {
          state.specialItems[d.id] = (state.specialItems[d.id] || 0) + 1;
          showToast(`${d.name} masuk ke Inventory (tekan I untuk pakai)!`);
        } else if (d.id === "star_pack") {
          state.seeds.pumpkin = (state.seeds.pumpkin || 0) + 3;
          state.seeds.melon = (state.seeds.melon || 0) + 3;
          state.seeds.strawberry = (state.seeds.strawberry || 0) + 3;
          renderHotbar();
          showToast("Dapat +3 Bibit Labu Emas, +3 Melon, & +3 Stroberi!");
        } else if (d.id === "miner_crate") {
          state.ores.copper = (state.ores.copper || 0) + 4;
          state.ores.gold_ore = (state.ores.gold_ore || 0) + 3;
          state.ores.crystal = (state.ores.crystal || 0) + 2;
          updateOreHUD();
          showToast("Dapat +4 Tembaga, +3 Bijih Emas, & +2 Kristal Bintang!");
        }
        AudioFX.coin();
        saveState();
        updateHUD();
        openRakaTrade();
      },
    }));
    choices.push({ label: "🎒 Buka Inventory", cls: "secondary", onClick: () => openInventoryModal("consumables") });
    choices.push({ label: "Tutup", onClick: closeModals });

    const intro = st.rakaDiscount
      ? "Barang premium rute timur datang tiap 5 hari sekali (peluang 50%). Khusus buatmu, potongan 25%! Harganya mahal, tapi efeknya luar biasa."
      : "Aku cuma singgah tiap 5 hari sekali (peluang 50%) sampai jam 19:00. Barangnya memang mahal, tapi sangat efektif buat mempercepat kebun & tambangmu!";
    openDialogue("🎒 Pedagang Langka — Raka", intro, choices);
  };

  // --- SISTEM MODAL INVENTORY ---
  const inventoryModal = document.getElementById("inventory-modal");
  const inventorySummaryEl = document.getElementById("inventory-summary");
  const inventoryBodyEl = document.getElementById("inventory-body");
  const inventoryDetailEl = document.getElementById("inventory-detail");
  let activeInvTab = "all";
  let selectedInvKey = null;

  function buildInventoryEntries() {
    const entries = [];

    // 1. Panen & Telur & Ikan (basket)
    for (const [id, item] of Object.entries(ITEMS)) {
      const qty = state.basket[id] || 0;
      const isFish = !!FISH_POOL[id];
      const sellVal = getItemSellPrice(id);
      entries.push({
        key: `basket:${id}`,
        spriteKey: id,
        name: item.name,
        qty,
        tab: "harvest",
        category: isFish ? "Ikan" : id === "egg" ? "Ternak" : "Hasil Panen",
        desc: `Nilai jual saat ini: ${sellVal}G/buah (jual di Shipping Bin atau pakai di Dapur).`,
        fallback: item.icon,
      });
    }

    // 2. Bibit & Pakan
    for (const [id, crop] of Object.entries(CROPS)) {
      const qty = state.seeds[id] || 0;
      const hotbarIdx = HOTBAR_ITEMS.findIndex((h) => h.seed === id);
      entries.push({
        key: `seed:${id}`,
        spriteKey: id,
        name: `Bibit ${crop.name}`,
        qty,
        tab: "seeds",
        category: "Bibit",
        desc: `Tumbuh ${crop.days} hari${crop.regrow ? " (bisa panen ulang)" : ""}. Harga jual panen dasar: ${crop.sell}G.`,
        fallback: crop.icon,
        actionLabel: hotbarIdx >= 0 ? "Pilih di Hotbar" : null,
        onAction: hotbarIdx >= 0
          ? () => {
              activeToolIndex = hotbarIdx;
              renderHotbar();
              closeModals();
              showToast(`Memilih Bibit ${crop.name} di Hotbar!`);
            }
          : null,
      });
    }
    entries.push({
      key: "coop:feed",
      spriteKey: "feed",
      name: "Pakan Ayam",
      qty: state.coop.feed || 0,
      tab: "seeds",
      category: "Pakan",
      desc: "Bawa ke Kandang Ayam untuk memberi makan ayam agar bertelur besok pagi.",
      fallback: "🌾",
    });

    // 3. Bijih & Alat
    for (const [id, ore] of Object.entries(ORE_INFO)) {
      entries.push({
        key: `ore:${id}`,
        spriteKey: id,
        name: ore.name,
        qty: state.ores[id] || 0,
        tab: "ores",
        category: "Bijih Tambang",
        desc: "Material tambang untuk menempa Pedang lebih kuat & membangun fasilitas desa (tekan B).",
        fallback: ore.icon,
      });
    }

    const toolEntries = [
      { id: "hoe", name: "Cangkul", lv: state.upgrades.hoe || 1, desc: `Level ${state.upgrades.hoe || 1} — Menggemburkan tanah kebun.` },
      { id: "water", name: "Penyiram", lv: state.upgrades.water || 1, desc: `Level ${state.upgrades.water || 1} — Kapasitas ${state.water}/${getWaterMax()} air.` },
      { id: "rod", name: "Pancing", lv: 1, desc: "Memancing ikan di Kolam (mini-game)." },
      { id: "sword", name: "Pedang", lv: state.upgrades.sword || 1, desc: `${(SWORD_TIERS[state.upgrades.sword || 1] || SWORD_TIERS[1]).name} — Tebas monster & batu tambang (F).` },
    ];
    for (const t of toolEntries) {
      const hIdx = HOTBAR_ITEMS.findIndex((h) => h.id === t.id);
      entries.push({
        key: `tool:${t.id}`,
        spriteKey: t.id,
        name: t.name,
        qty: 1,
        qtyBadge: `Lv.${t.lv}`,
        tab: "ores",
        category: "Peralatan",
        desc: t.desc,
        fallback: "⚒️",
        actionLabel: hIdx >= 0 ? "Pakai Alat" : null,
        onAction: hIdx >= 0
          ? () => {
              activeToolIndex = hIdx;
              renderHotbar();
              closeModals();
              showToast(`Memakai ${t.name}!`);
            }
          : null,
      });
    }

    // 4. Makanan & Item Langka Pedagang
    for (const [id, item] of Object.entries(RARE_MERCHANT_ITEMS)) {
      if (!item.stored) continue;
      const qty = (state.specialItems && state.specialItems[id]) || 0;
      entries.push({
        key: `rare:${id}`,
        spriteKey: id,
        name: item.name,
        qty,
        tab: "consumables",
        category: "Item Langka",
        rare: true,
        desc: item.desc,
        fallback: item.icon,
        actionLabel: qty > 0 ? "Gunakan Sekarang" : null,
        onAction: qty > 0 ? () => useRareItem(id) : null,
      });
    }

    for (const [id, food] of Object.entries(FOOD_DEFS)) {
      const qty = state.foods[id] || 0;
      entries.push({
        key: `food:${id}`,
        spriteKey: id,
        name: food.name,
        qty,
        tab: "consumables",
        category: "Makanan",
        desc: food.desc,
        fallback: food.icon,
        actionLabel: qty > 0 ? "Makan Sekarang" : null,
        onAction: qty > 0
          ? () => {
              eatFood(id);
              renderInventory();
            }
          : null,
      });
    }

    return entries;
  }

  function renderInventory() {
    if (!inventoryModal) return;
    document.querySelectorAll("#inventory-tabs .tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === activeInvTab);
    });

    const allEntries = buildInventoryEntries();
    const basketCount = getBasketTotal();
    const basketMax = getBasketMax();
    const nextMerchantDay = state.day % 5 === 0 ? state.day : state.day + (5 - (state.day % 5));
    const merchantHint =
      merchant.state === "parked" || merchant.state === "entering"
        ? "🎒 Pedagang ada di desa!"
        : state.day % 5 === 0
        ? "🎒 Hari Pedagang (50%)"
        : `🎒 Jadwal Pedagang: Hr ${nextMerchantDay} (50%)`;

    inventorySummaryEl.innerHTML = `
      <div class="inv-summary-pills">
        <span class="inv-pill">🧺 Keranjang: ${basketCount}/${basketMax}</span>
        <span class="inv-pill">💰 ${state.gold}G</span>
        <span class="inv-pill">${merchantHint}</span>
        ${state.goldenCharmDay === state.day ? '<span class="inv-pill charm-active">🧿 Jimat +75% Aktif</span>' : ""}
      </div>
    `;

    let filtered = activeInvTab === "all"
      ? allEntries.filter((e) => e.qty > 0)
      : allEntries.filter((e) => e.tab === activeInvTab);

    if (activeInvTab === "all" && filtered.length === 0) {
      filtered = allEntries.filter((e) => e.key.startsWith("tool:"));
    }

    if (!filtered.length) {
      inventoryBodyEl.innerHTML = '<div class="inv-empty-state">Belum ada item di kategori ini.</div>';
      inventoryDetailEl.innerHTML = "Pilih item untuk melihat detail &amp; aksi.";
      return;
    }

    if (!selectedInvKey || !filtered.some((e) => e.key === selectedInvKey)) {
      selectedInvKey = filtered[0].key;
    }

    const grid = document.createElement("div");
    grid.className = "inv-grid";
    filtered.forEach((entry) => {
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = `inv-slot ${entry.qty <= 0 ? "empty" : ""} ${entry.rare ? "rare" : ""} ${entry.key === selectedInvKey ? "selected" : ""}`;
      slot.innerHTML = `
        ${entry.rare ? '<span class="inv-slot-tag">LANGKA</span>' : ""}
        <span class="inv-slot-qty">${entry.qtyBadge || `×${entry.qty}`}</span>
        ${renderPixelIcon(entry.spriteKey, "px-icon-lg", entry.fallback, entry.name)}
        <span class="inv-slot-name" title="${entry.name}">${entry.name}</span>
      `;
      slot.addEventListener("click", () => {
        selectedInvKey = entry.key;
        renderInventory();
      });
      grid.appendChild(slot);
    });

    inventoryBodyEl.innerHTML = "";
    inventoryBodyEl.appendChild(grid);

    const sel = filtered.find((e) => e.key === selectedInvKey) || filtered[0];
    inventoryDetailEl.innerHTML = `
      <div class="inv-detail-left">
        ${renderPixelIcon(sel.spriteKey, "px-icon-md", sel.fallback, sel.name)}
        <div>
          <div class="inv-detail-title">${sel.name} <small style="opacity:0.75;font-weight:600;">(${sel.category} · ${sel.qtyBadge || `Milik: ${sel.qty}`})</small></div>
          <div class="inv-detail-desc">${sel.desc}</div>
        </div>
      </div>
      <div id="inv-detail-action"></div>
    `;
    if (sel.actionLabel && sel.onAction) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "action-btn";
      btn.textContent = sel.actionLabel;
      btn.addEventListener("click", sel.onAction);
      inventoryDetailEl.querySelector("#inv-detail-action").appendChild(btn);
    }
  }

  function openInventoryModal(tab = null) {
    closeModals();
    if (tab) activeInvTab = tab;
    activeModal = "inventory";
    if (inventoryModal) {
      inventoryModal.classList.remove("hidden");
      renderInventory();
    }
  }

  const _invOrigCloseModals = closeModals;
  closeModals = function () {
    if (inventoryModal) inventoryModal.classList.add("hidden");
    _invOrigCloseModals();
  };

  document.querySelectorAll("#inventory-tabs .tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeInvTab = btn.dataset.tab;
      renderInventory();
    });
  });

  const btnInventory = document.getElementById("btn-inventory");
  if (btnInventory) btnInventory.addEventListener("click", () => openInventoryModal());
  const btnCloseInventory = document.getElementById("btn-close-inventory");
  if (btnCloseInventory) btnCloseInventory.addEventListener("click", closeModals);
  if (inventoryModal) {
    inventoryModal.addEventListener("click", (e) => {
      if (e.target === inventoryModal) closeModals();
    });
  }
  const basketBadgeEl = document.querySelector(".badge.basket");
  if (basketBadgeEl) {
    basketBadgeEl.addEventListener("click", () => openInventoryModal("harvest"));
  }

  window.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA")) return;
    if (e.code === "KeyI") {
      if (activeModal === "inventory") closeModals();
      else if (!activeModal && !isSleeping) openInventoryModal();
    }
  });

  // =========================================================
  // PATCH V7: STEP DUST, FOOTSTEP SFX, MOBILE BUTTONS & PWA
  // =========================================================
  let stepSfxTimer = 0;
  let dustTimer = 0;
  const _v7OrigUpdate = update;
  update = function (dt) {
    _v7OrigUpdate(dt);
    if (isSleeping || activeModal) return;
    if (player.moving) {
      stepSfxTimer -= dt;
      dustTimer -= dt;
      if (stepSfxTimer <= 0) {
        stepSfxTimer = 0.28;
        AudioFX.footstep();
      }
      if (dustTimer <= 0) {
        dustTimer = 0.18;
        spawnParticles(
          player.x + (Math.random() - 0.5) * 10,
          player.y + 6,
          currentZone === "mine" ? "#9ca3af" : "#e6d5b8",
          1
        );
      }
    } else {
      stepSfxTimer = 0.08;
      dustTimer = 0.05;
    }
  };

  const btnTouchInv = document.getElementById("btn-touch-inv");
  if (btnTouchInv) btnTouchInv.addEventListener("click", () => openInventoryModal());
  const btnTouchEat = document.getElementById("btn-touch-eat");
  if (btnTouchEat) btnTouchEat.addEventListener("click", () => quickEatFirstFood());

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // =========================================================
  // PATCH V8: SKILLS, PADANG SAPI, MESIN OLAHAN (KEJU & SELAI),
  //           & TAB SKILL/GEAR INVENTORY
  // =========================================================
  function getMaxHp() {
    return MAX_HP + (state.gear && state.gear.crit_amulet ? 20 : 0) + (state.socialPerks && state.socialPerks.laniBlessing ? 10 : 0) + (state.bundles && state.bundles.grandClaimed ? 20 : 0);
  }

  function getSkillXpReq(lv) {
    return lv * 40;
  }

  function gainSkillXp(skillId, amount) {
    if (!state.skills || !state.skills[skillId] || amount <= 0) return;
    if ((skillId === "mining" || skillId === "combat") && state.socialPerks && state.socialPerks.bimaMastery) {
      amount = Math.round(amount * 1.15);
    }
    if (skillId === "fishing" && state.bundlePerks && state.bundlePerks.goldenRod) {
      amount = Math.round(amount * 1.25);
    }
    const sk = state.skills[skillId];
    if (sk.lv >= 10) return;
    sk.xp += amount;
    let leveled = false;
    while (sk.lv < 10 && sk.xp >= getSkillXpReq(sk.lv)) {
      sk.xp -= getSkillXpReq(sk.lv);
      sk.lv += 1;
      leveled = true;
    }
    if (leveled) {
      const names = { farming: "Farming", mining: "Mining", fishing: "Fishing", combat: "Combat" };
      AudioFX.upgrade();
      spawnParticles(player.x, player.y - 20, "#fde047", 18);
      spawnText(player.x, player.y - 38, `⭐ ${names[skillId].toUpperCase()} LV.${sk.lv}!`, "#fde047");
      showToast(`⭐ Skill ${names[skillId]} naik ke Level ${sk.lv}! Bonus pasif meningkat!`);
    }
    saveState();
  }

  // Sapi merumput di Padang Sapi (COW_PASTURE)
  const pastureCows = Array.from({ length: MAX_COWS }, (_, i) => ({
    x: (COW_PASTURE.x1 + 1.2 + i * 1.8) * TILE,
    y: (COW_PASTURE.y1 + 1.5 + (i % 2) * 1.1) * TILE,
    vx: i % 2 === 0 ? 14 : -14,
    vy: 0,
    timer: 1.5 + i * 0.7,
  }));

  // Mesin Olahan: Pembuat Keju & Mesin Selai (timer 6 detik)
  const artisanJobs = {
    cheese: { active: false, total: 6, remaining: 0, ready: false },
    jam: { active: false, total: 6, remaining: 0, ready: false },
  };

  function interactArtisan(kind) {
    const job = artisanJobs[kind];
    if (job.ready) {
      const itemId = kind === "cheese" ? "cheese" : "jam";
      if (getBasketTotal() >= getBasketMax()) {
        AudioFX.error();
        showToast("Keranjang penuh! Jual dulu di Shipping Bin.");
        return;
      }
      state.basket[itemId] = (state.basket[itemId] || 0) + 1;
      job.ready = false;
      AudioFX.harvest();
      gainSkillXp("farming", 14);
      saveState();
      updateHUD();
      showToast(kind === "cheese" ? "🧀 Mengambil Keju Artisan (+1)!" : "🫙 Mengambil Selai Buah Premium (+1)!");
      return;
    }
    if (job.active) {
      showToast(`⏱️ Masih memproses... (${job.remaining.toFixed(1)} detik lagi)`);
      return;
    }
    if (kind === "cheese") {
      if ((state.basket.milk || 0) < 1) {
        AudioFX.error();
        showToast("Butuh 1× 🥛 Susu Segar (dari Padang Sapi) untuk membuat Keju!");
        return;
      }
      state.basket.milk -= 1;
      job.active = true;
      job.remaining = job.total;
      AudioFX.cookStart();
      saveState();
      updateHUD();
      showToast("🧀 Memproses Susu menjadi Keju Artisan (6 detik)...");
    } else {
      const fruitKey = ["pumpkin", "melon", "strawberry"].find((k) => (state.basket[k] || 0) >= 1);
      if (!fruitKey) {
        AudioFX.error();
        showToast("Butuh 1× 🍓 Stroberi / 🍈 Melon / 🎃 Labu untuk membuat Selai!");
        return;
      }
      state.basket[fruitKey] -= 1;
      job.active = true;
      job.remaining = job.total;
      AudioFX.cookStart();
      saveState();
      updateHUD();
      showToast(`🫙 Mengolah ${CROPS[fruitKey].name} menjadi Selai Buah Premium (6 detik)...`);
    }
  }

  function interactCowPasture() {
    if ((state.barn.cows || 0) <= 0) {
      showToast("🐄 Padang Sapi masih kosong. Beli Sapi Perah di Kios Pak Darma → Ternak!");
      return;
    }
    if ((state.barn.milk || 0) > 0) {
      const space = getBasketMax() - getBasketTotal();
      if (space <= 0) {
        AudioFX.error();
        showToast("Keranjang penuh! Jual hasil panen dulu.");
        return;
      }
      const take = Math.min(space, state.barn.milk);
      state.barn.milk -= take;
      state.basket.milk = (state.basket.milk || 0) + take;
      AudioFX.harvest();
      gainSkillXp("farming", 10 * take);
      saveState();
      updateHUD();
      showToast(`🥛 Mengambil ${take} Susu Segar! Bisa dijual atau diolah di Mesin Keju.`);
      return;
    }
    if (state.barn.fedCount < state.barn.cows) {
      if (state.coop.feed <= 0) {
        AudioFX.error();
        showToast("Pakan habis! Beli Pakan di Kios Pak Darma.");
        return;
      }
      state.coop.feed -= 1;
      state.barn.fedCount += 1;
      AudioFX.plant();
      saveState();
      updateHUD();
      showToast(`🐄 Sapi diberi makan (${state.barn.fedCount}/${state.barn.cows}). Besok pagi ada Susu Segar!`);
      return;
    }
    showToast("🐄 Semua sapi sudah kenyang hari ini!");
  }

  // Update gerak sapi & timer mesin olahan
  const _v8OrigUpdate = update;
  update = function (dt) {
    _v8OrigUpdate(dt);
    // Gerak sapi di padang rumput
    for (let i = 0; i < (state.barn.cows || 0); i++) {
      const c = pastureCows[i];
      c.timer -= dt;
      if (c.timer <= 0) {
        c.timer = 1.8 + Math.random() * 2.5;
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() < 0.4 ? 0 : 15;
        c.vx = Math.cos(ang) * spd;
        c.vy = Math.sin(ang) * spd;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      const minX = (COW_PASTURE.x1 + 0.5) * TILE;
      const maxX = (COW_PASTURE.x2 + 0.5) * TILE;
      const minY = (COW_PASTURE.y1 + 0.7) * TILE;
      const maxY = (COW_PASTURE.y2 + 0.5) * TILE;
      if (c.x < minX || c.x > maxX) c.vx *= -1;
      if (c.y < minY || c.y > maxY) c.vy *= -1;
      c.x = Math.max(minX, Math.min(maxX, c.x));
      c.y = Math.max(minY, Math.min(maxY, c.y));
    }
    // Timer mesin olahan (Keju & Selai)
    for (const [k, job] of Object.entries(artisanJobs)) {
      if (!job.active) continue;
      job.remaining = Math.max(0, job.remaining - dt);
      if (job.remaining <= 0) {
        job.active = false;
        job.ready = true;
        AudioFX.cookDone();
        showToast(k === "cheese" ? "🧀 Keju Artisan selesai! Ambil di Pembuat Keju." : "🫙 Selai Buah selesai! Ambil di Mesin Selai.");
      }
    }
  };

  // Interaksi Padang Sapi & Mesin Olahan
  const _v8OrigInteract = interactTile;
  interactTile = function (tx, ty) {
    if (!isSleeping && !activeModal && currentZone === "farm") {
      if (inRect(tx, ty, COW_PASTURE)) {
        player.swingTimer = 0.18;
        interactCowPasture();
        return;
      }
      if (tx === CHEESE_STATION.x && ty === CHEESE_STATION.y) {
        player.swingTimer = 0.18;
        interactArtisan("cheese");
        return;
      }
      if (tx === JAM_STATION.x && ty === JAM_STATION.y) {
        player.swingTimer = 0.18;
        interactArtisan("jam");
        return;
      }
    }
    _v8OrigInteract(tx, ty);
  };

  // Gambar Padang Sapi + Sapi Pixel Art + Mesin Keju & Selai di Kebun
  const _v8OrigDrawBuildings = drawBuildings;
  drawBuildings = function (timeSec) {
    _v8OrigDrawBuildings(timeSec);

    // 1. Padang Rumput Sapi (Selatan)
    const px = COW_PASTURE.x1 * TILE;
    const py = COW_PASTURE.y1 * TILE;
    const pw = (COW_PASTURE.x2 - COW_PASTURE.x1 + 1) * TILE;
    const ph = (COW_PASTURE.y2 - COW_PASTURE.y1 + 1) * TILE;

    ctx.fillStyle = "rgba(116, 178, 72, 0.45)";
    ctx.fillRect(px + 4, py + 4, pw - 8, ph - 8);
    ctx.strokeStyle = "#7c4d2b";
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 4, py + 4, pw - 8, ph - 8);

    const cowImg = spriteReady("cow");
    for (let i = 0; i < (state.barn.cows || 0); i++) {
      const c = pastureCows[i];
      const bob = Math.abs(Math.sin(timeSec * 3.5 + i)) * 2;
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 8, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      if (cowImg) {
        const flipX = c.vx < 0 ? -1 : 1;
        const cH = 38;
        const cW = Math.round(cH * (cowImg.naturalWidth / cowImg.naturalHeight));
        ctx.save();
        ctx.translate(c.x, c.y + 6 - bob);
        ctx.scale(flipX, 1);
        ctx.drawImage(cowImg, -cW / 2, -cH + 4, cW, cH);
        ctx.restore();
      }
    }
    const pastureLabel = state.barn.milk > 0
      ? `🥛 PERAH SUSU (${state.barn.milk})`
      : state.barn.cows > 0 && state.barn.fedCount < state.barn.cows
      ? "🌾 BERI PAKAN SAPI"
      : `🐄 PADANG SAPI (${state.barn.cows || 0}/${MAX_COWS})`;
    drawWorldLabel(px + pw / 2, py - 4, pastureLabel, state.barn.milk > 0 ? "rgba(37, 99, 235, 0.92)" : "rgba(66, 44, 24, 0.9)");

    // 2. Stasiun Mesin Olahan (Pembuat Keju & Mesin Selai — Sprite Pixel Art)
    const stations = [
      { spot: CHEESE_STATION, kind: "cheese", sprite: "cheese_press", icon: "🧀", title: "MESIN KEJU", col: "#ca8a04" },
      { spot: JAM_STATION, kind: "jam", sprite: "jam_maker", icon: "🫙", title: "MESIN SELAI", col: "#be185d" },
    ];
    for (const st of stations) {
      const sx = st.spot.x * TILE;
      const sy = st.spot.y * TILE;
      const job = artisanJobs[st.kind];
      const wobble = job.active ? Math.sin(timeSec * 16) * 1.5 : 0;
      const scaleY = job.active ? 1 + Math.sin(timeSec * 16) * 0.04 : 1;
      ctx.fillStyle = "rgba(0,0,0,0.26)";
      ctx.beginPath();
      ctx.ellipse(sx + 24, sy + 42, 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      const stImg = spriteReady(st.sprite);
      if (stImg) {
        const sH = 50;
        const sW = Math.round(sH * (stImg.naturalWidth / stImg.naturalHeight));
        ctx.save();
        ctx.translate(sx + 24 + wobble, sy + 44);
        ctx.scale(1, scaleY);
        ctx.drawImage(stImg, -sW / 2, -sH, sW, sH);
        ctx.restore();
      } else {
        ctx.fillStyle = "#6b4226";
        ctx.fillRect(sx + 8, sy + 12, 32, 28);
        ctx.fillStyle = st.col;
        ctx.fillRect(sx + 11, sy + 15, 26, 12);
      }

      if (job.active) {
        const pct = (job.total - job.remaining) / job.total;
        ctx.fillStyle = "#111827";
        ctx.fillRect(sx + 4, sy - 6, 40, 6);
        ctx.fillStyle = "#fde047";
        ctx.fillRect(sx + 4, sy - 6, 40 * pct, 6);
        drawWorldLabel(sx + 24, sy - 14, `⏱️ ${job.remaining.toFixed(1)}d`, "rgba(120, 53, 15, 0.94)");
      } else if (job.ready) {
        drawWorldLabel(sx + 24, sy - 10, `${st.icon} AMBIL!`, "rgba(22, 163, 74, 0.95)");
      } else {
        drawWorldLabel(sx + 24, sy - 10, st.title, "rgba(56, 36, 22, 0.88)");
      }
    }

    // 3. Mesin Crop Otomatis (End-Game) di Kebun
    if (state.autoCropper && state.autoCropper.owned) {
      const ax = AUTO_CROP_STATION.x * TILE;
      const ay = AUTO_CROP_STATION.y * TILE;
      const active = !!state.autoCropper.enabled;
      const pulse = active ? Math.sin(timeSec * 8) * 1.4 : 0;
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(ax + 24, ay + 43, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      const acImg = spriteReady("auto_cropper");
      if (acImg) {
        const aH = 58;
        const aW = Math.round(aH * (acImg.naturalWidth / acImg.naturalHeight));
        ctx.drawImage(acImg, ax + 24 - aW / 2, ay + 46 - aH + pulse, aW, aH);
      }
      if (active) {
        const glowA = 0.25 + 0.25 * Math.sin(timeSec * 5);
        ctx.fillStyle = `rgba(52, 211, 153, ${glowA.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ax + 24, ay + 6 + pulse, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      drawWorldLabel(
        ax + 24,
        ay - 14,
        active ? "🤖 AUTO-CROP: ON" : "🤖 AUTO-CROP: OFF",
        active ? "rgba(6, 95, 70, 0.95)" : "rgba(71, 85, 105, 0.92)"
      );
    }
  };

  // Override renderInventory untuk mendukung tab ⭐ Skill & Gear
  const _v8OrigRenderInv = renderInventory;
  renderInventory = function () {
    if (activeInvTab !== "skills") {
      return _v8OrigRenderInv();
    }
    document.querySelectorAll("#inventory-tabs .tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === "skills");
    });

    const skillsMeta = [
      { id: "farming", icon: "🌾", name: "Farming", bonus: (lv) => `+${(lv - 1) * 5}% harga jual panen & ternak` },
      { id: "mining", icon: "⛏️", name: "Mining", bonus: (lv) => `+${(lv - 1) * 12}% damage menambang batu` },
      { id: "fishing", icon: "🎣", name: "Fishing", bonus: (lv) => `+${(lv - 1) * 6}% harga jual ikan` },
      { id: "combat", icon: "⚔️", name: "Combat", bonus: (lv) => `+${(lv - 1) * 15}% DMG pedang & +${(lv - 1) * 6}% Crit` },
    ];

    inventorySummaryEl.innerHTML = `
      <div class="inv-summary-pills">
        <span class="inv-pill">❤️ Max HP: ${getMaxHp()}</span>
        <span class="inv-pill">⚔️ Pedang Lv.${state.upgrades.sword || 1}</span>
        <span class="inv-pill">🗺️ Map Diperluas (${COLS}×${ROWS})</span>
      </div>
    `;

    let html = '<div class="skill-grid">';
    for (const sm of skillsMeta) {
      const sk = (state.skills && state.skills[sm.id]) || { lv: 1, xp: 0 };
      const req = getSkillXpReq(sk.lv);
      const pct = sk.lv >= 10 ? 100 : Math.min(100, Math.round((sk.xp / req) * 100));
      html += `
        <div class="skill-card">
          <div class="skill-head">
            <span>${sm.icon} ${sm.name}</span>
            <span class="skill-lv-badge">Lv.${sk.lv}${sk.lv >= 10 ? " MAX" : ""}</span>
          </div>
          <div class="skill-xp-track"><div class="skill-xp-fill" style="width:${pct}%"></div></div>
          <div class="skill-bonus">${sm.bonus(sk.lv)} (${sk.lv >= 10 ? "MAX" : `${sk.xp}/${req} XP`})</div>
        </div>
      `;
    }
    html += '</div><div class="gear-row">';

    const gearMeta = [
      { id: "stone_ring", name: "Cincin Batu", eff: "-30% DMG musuh" },
      { id: "wind_boots", name: "Sepatu Angin", eff: "+25% Lari" },
      { id: "crit_amulet", name: "Jimat Crit", eff: "+25% Crit & +20 HP" },
    ];
    for (const g of gearMeta) {
      const eq = !!(state.gear && state.gear[g.id]);
      html += `
        <div class="gear-chip ${eq ? "equipped" : "locked"}">
          ${renderPixelIcon(g.id, "px-icon-md", "💎", g.name)}
          <div>
            <strong>${g.name}</strong><br/>
            <small>${eq ? `✅ ${g.eff}` : "Tempa di 🏗️ Bangun (B)"}</small>
          </div>
        </div>
      `;
    }
    html += "</div>";
    if (typeof VILLAGE_SOCIAL_DEFS !== "undefined") {
      html += '<div style="margin-top:10px;font-weight:700;font-size:12px;color:#fde68a;">❤️ Hubungan Warga Desa Lembah (Event di 2❤️ &amp; 4❤️)</div><div class="gear-row" style="margin-top:6px;">';
      for (const vid of ["sari", "bima", "lani"]) {
        const vd = VILLAGE_SOCIAL_DEFS[vid];
        const vs = getVillageNpcSocial(vid);
        const vh = getVillageNpcHearts(vid);
        html += `
          <div class="gear-chip ${vh >= 4 ? "equipped" : ""}">
            <div>
              <strong>${vd.name}</strong><br/>
              <small>${formatHeartsBar(vh)} (${vs.points}/100)</small><br/>
              <small style="opacity:0.85;">⭐ ${vd.lovedHint}</small>
            </div>
          </div>
        `;
      }
      html += "</div>";
    }
    if (typeof BUNDLE_DEFS !== "undefined") {
      const bDone = countCompletedBundles();
      html += `<div style="margin-top:10px;font-weight:700;font-size:12px;color:#a7f3d0;">🏛️ Bundle Komunitas Desa (${bDone}/4 Selesai)</div><div class="gear-row" style="margin-top:6px;">`;
      for (const b of BUNDLE_DEFS) {
        const done = isBundleComplete(b);
        const prog = (state.bundles && state.bundles[b.id]) || {};
        const have = b.items.filter((it) => !!prog[it.id]).length;
        html += `
          <div class="gear-chip ${done ? "equipped" : "locked"}">
            <div>
              <strong>${b.title}</strong><br/>
              <small>${done ? `✅ ${b.perkLabel}` : `${have}/${b.items.length} item — setor di Patung Desa`}</small>
            </div>
          </div>
        `;
      }
      html += "</div>";
    }
    if (state.cropQuality) {
      let totalS = 0, totalG = 0;
      Object.values(state.cropQuality).forEach((q) => {
        totalS += (q && q.silver) || 0;
        totalG += (q && q.gold) || 0;
      });
      const forageTotal = (state.forage && state.forage.totalCollected) || 0;
      html += `<div style="margin-top:10px;font-weight:700;font-size:12px;color:#fef08a;">⭐ Kualitas Panen di Keranjang &amp; Foraging</div>`;
      html += `<div style="font-size:12px;opacity:0.92;margin-top:4px;">⭐ Perak (+25% jual): <strong>${totalS}</strong> &nbsp;|&nbsp; 🌟 Emas (+50% jual): <strong>${totalG}</strong> &nbsp;|&nbsp; 🌿 Total Forage: <strong>${forageTotal}</strong></div>`;
    }
    inventoryBodyEl.innerHTML = html;
    inventoryDetailEl.innerHTML = "<span>💡 Naikan level <strong>Farming</strong> untuk memperbesar peluang panen <strong>⭐ Perak</strong> &amp; <strong>🌟 Emas</strong>! Pungut <strong>🌿 Forage liar</strong> tiap pagi di kebun &amp; desa.</span>";
  };

  // =========================================================
  // PATCH V9: MAP DESA LEMBAH (TERHUBUNG DARI JALUR TIMUR)
  // Isi: Gerbang Barat, Air Mancur (Istirahat), Kedai Bu Sari,
  //      Bengkel Tempa Bima, Galeri Donasi Desa, Papan Berita,
  //      Rumah Warga, & 3 NPC Berjalan-jalan
  // =========================================================
  const VILLAGE_COLS = 26;
  const VILLAGE_ROWS = 18;
  const V_GATE_TO_FARM = { x1: 0, x2: 1, y1: 4, y2: 5 };
  const V_BAKERY = { x1: 5, x2: 7, y1: 2, y2: 4 };
  const V_SMITHY = { x1: 11, x2: 13, y1: 2, y2: 4 };
  const V_HOUSE1 = { x1: 18, x2: 20, y1: 2, y2: 4 };
  const V_HOUSE2 = { x1: 18, x2: 20, y1: 11, y2: 13 };
  const V_HOUSE3 = { x1: 5, x2: 7, y1: 11, y2: 13 };
  const V_FOUNTAIN = { x1: 11, x2: 13, y1: 7, y2: 9 };
  const V_NEWS_BOARD = { x: 4, y: 6 };
  const V_DONATION_STATUE = { x: 12, y: 12 };

  const VILLAGE_NPCS = [
    {
      id: "sari",
      name: "Bu Sari",
      role: "Koki Kedai",
      shirt: "#e76f51",
      hair: "#3b2314",
      x: 6.5 * TILE,
      y: 6.0 * TILE,
      minX: 4.5 * TILE,
      maxX: 9.5 * TILE,
      dir: 1,
      speed: 26,
      waitTimer: 0,
      walkTimer: 0,
    },
    {
      id: "bima",
      name: "Pandai Besi Bima",
      role: "Tukang Tempa",
      shirt: "#334155",
      hair: "#1e293b",
      x: 12.5 * TILE,
      y: 5.5 * TILE,
      minX: 10.5 * TILE,
      maxX: 15.5 * TILE,
      dir: -1,
      speed: 22,
      waitTimer: 0,
      walkTimer: 0,
    },
    {
      id: "lani",
      name: "Nenek Lani",
      role: "Tetua Desa",
      shirt: "#8b5cf6",
      hair: "#d1d5db",
      x: 15.5 * TILE,
      y: 9.5 * TILE,
      minX: 14.5 * TILE,
      maxX: 17.5 * TILE,
      dir: 1,
      speed: 18,
      waitTimer: 0,
      walkTimer: 0,
    },
  ];

  function enterVillage() {
    currentZone = "village";
    player.x = 2.1 * TILE;
    player.y = 4.9 * TILE;
    player.facing = "right";
    cam.x = 0;
    cam.y = 0;
    AudioFX.harvest();
    showToast("🏘️ Selamat datang di Desa Lembah! Jalan ke barat untuk kembali ke kebun.");
  }

  function leaveVillage() {
    currentZone = "farm";
    player.x = (COLS - 2.3) * TILE;
    player.y = 4.9 * TILE;
    player.facing = "left";
    AudioFX.harvest();
    showToast("🌾 Kembali ke kebun kamu!");
  }

  function openBakeryModal() {
    const menu = [
      { id: "herbal_tea", name: "Teh Herbal Madu", cost: 95, desc: "❤️ +45 HP & +20⚡ Stamina" },
      { id: "omelette", name: "Telur Dadar Hangat", cost: 75, desc: "⚡ +45 Stamina" },
      { id: "berry_pie", name: "Pai Spesial Lembah", cost: 195, desc: "+100⚡ Penuh + +20❤️ HP + Buff 60 dtk" },
      { id: "golden_stew", name: "Semur Labu Spesial", cost: 260, desc: "❤️ +100 HP Penuh + +40⚡ Stamina + Tebas Kuat" },
    ];
    const disc = state.socialPerks && state.socialPerks.bakeryDiscount ? 0.85 : 1;
    const choices = menu.map((m) => {
      const price = Math.round(m.cost * disc);
      return {
      label: `${m.name} (${price}G${disc < 1 ? " · Disc 15%" : ""}) — ${m.desc}`,
      cls: "green",
      disabled: state.gold < price,
      onClick: () => {
        state.gold -= price;
        state.foods[m.id] = (state.foods[m.id] || 0) + 1;
        AudioFX.coin();
        saveState();
        updateHUD();
        showToast(`🍞 Membeli ${m.name}! Tersimpan di Inventory.`);
        openBakeryModal();
      },
    }; });
    choices.push({ label: "Tutup", onClick: closeModals });
    openDialogue("🍞 Kedai & Toko Roti Bu Sari", "Selamat datang! Baru keluar dari oven nih, praktis buat bekal ke gua tambang.", choices);
  }

  const BUNDLE_DEFS = [
    {
      id: "crops",
      title: "🌾 Paket Panen Lembah",
      rewardGold: 63,
      perkKey: "greenhouse",
      perkLabel: "Rumah Kaca (+20% peluang panen ganda)",
      items: [
        { source: "basket", id: "turnip", qty: 1 },
        { source: "basket", id: "strawberry", qty: 1 },
        { source: "basket", id: "corn", qty: 1 },
        { source: "basket", id: "pumpkin", qty: 1 },
      ],
    },
    {
      id: "artisan",
      title: "🧀 Paket Olahan & Ternak",
      rewardGold: 75,
      perkKey: "artisanBonus",
      perkLabel: "+25% Harga Jual Telur, Susu, Keju & Selai",
      items: [
        { source: "basket", id: "egg", qty: 1 },
        { source: "basket", id: "milk", qty: 1 },
        { source: "basket", id: "cheese", qty: 1 },
        { source: "basket", id: "jam", qty: 1 },
      ],
    },
    {
      id: "fishing",
      title: "🎣 Paket Pemancing Ulung",
      rewardGold: 75,
      perkKey: "goldenRod",
      perkLabel: "Joran Emas (+25% XP & +15% Harga Ikan)",
      items: [
        { source: "basket", id: "carp", qty: 1 },
        { source: "basket", id: "catfish", qty: 1 },
        { source: "basket", id: "bass", qty: 1 },
        { source: "basket", id: "koi", qty: 1 },
      ],
    },
    {
      id: "mining",
      title: "⛏️ Paket Tambang Dalam",
      rewardGold: 100,
      perkKey: "fastTravel",
      perkLabel: "Batu Teleport (Fast Travel Kebun ↔ Desa ↔ Gua)",
      items: [
        { source: "ores", id: "copper", qty: 3 },
        { source: "ores", id: "gold_ore", qty: 2 },
        { source: "ores", id: "crystal", qty: 2 },
      ],
    },
  ];

  function isBundleComplete(bDef) {
    const prog = (state.bundles && state.bundles[bDef.id]) || {};
    return bDef.items.every((it) => !!prog[it.id]);
  }

  function countCompletedBundles() {
    return BUNDLE_DEFS.filter((b) => isBundleComplete(b)).length;
  }

  function getBundleItemLabel(id) {
    if (ITEMS[id]) return `${ITEMS[id].icon || ""} ${ITEMS[id].name}`;
    if (id === "copper") return "🪨 Tembaga";
    if (id === "gold_ore") return "✨ Bijih Emas";
    if (id === "crystal") return "💎 Kristal";
    return id;
  }

  function getOwnedQty(source, id) {
    if (source === "ores") return (state.ores && state.ores[id]) || 0;
    return (state.basket && state.basket[id]) || 0;
  }

  function syncFastTravelButton() {
    const btn = document.getElementById("btn-fast-travel");
    if (!btn) return;
    const unlocked = !!(state.bundlePerks && state.bundlePerks.fastTravel);
    btn.classList.toggle("hidden", !unlocked);
  }

  function openFastTravelModal() {
    if (!(state.bundlePerks && state.bundlePerks.fastTravel)) return;
    openDialogue("🧭 Batu Teleport Lembah", "Pilih tujuan perjalanan cepat:", [
      {
        label: "🌾 Kebun Utama",
        cls: currentZone === "farm" ? "" : "green",
        disabled: currentZone === "farm",
        onClick: () => {
          closeModals();
          if (currentZone === "mine") leaveMine("🧭 Teleport ke Kebun Utama!");
          else if (currentZone === "village") leaveVillage();
          player.x = 6.5 * TILE;
          player.y = 5.5 * TILE;
          AudioFX.upgrade();
        },
      },
      {
        label: "🏘️ Alun-Alun Desa Lembah",
        cls: currentZone === "village" ? "" : "green",
        disabled: currentZone === "village",
        onClick: () => {
          closeModals();
          if (currentZone === "mine") leaveMine();
          enterVillage();
          player.x = 12.5 * TILE;
          player.y = 10.6 * TILE;
          AudioFX.upgrade();
          showToast("🧭 Teleport ke Alun-Alun Desa Lembah!");
        },
      },
      {
        label: "⛏️ Gua Tambang (Lt. 1)",
        cls: currentZone === "mine" ? "" : "green",
        disabled: currentZone === "mine",
        onClick: () => {
          closeModals();
          enterMine(1);
          AudioFX.upgrade();
        },
      },
      { label: "Batal", onClick: closeModals },
    ]);
  }

  function openSingleBundleModal(bundleId) {
    const bDef = BUNDLE_DEFS.find((b) => b.id === bundleId);
    if (!bDef) return openBundlesModal();
    if (!state.bundles) state.bundles = {};
    if (!state.bundles[bDef.id]) state.bundles[bDef.id] = {};
    const prog = state.bundles[bDef.id];
    const done = isBundleComplete(bDef);

    const choices = bDef.items.map((it) => {
      const submitted = !!prog[it.id];
      const have = getOwnedQty(it.source, it.id);
      const canSubmit = !submitted && have >= it.qty;
      return {
        label: submitted
          ? `✅ ${getBundleItemLabel(it.id)} ×${it.qty} (Tersetor)`
          : `Setor ${getBundleItemLabel(it.id)} ×${it.qty} (Milik: ${have})`,
        cls: canSubmit ? "green" : "",
        disabled: !canSubmit,
        onClick: () => {
          if (it.source === "ores") state.ores[it.id] -= it.qty;
          else state.basket[it.id] -= it.qty;
          prog[it.id] = true;
          state.gold += 9;
          AudioFX.coin();

          if (isBundleComplete(bDef) && !state.bundlePerks[bDef.perkKey]) {
            state.bundlePerks[bDef.perkKey] = true;
            state.gold += bDef.rewardGold;
            AudioFX.upgrade();
            spawnParticles(player.x, player.y - 20, "#facc15", 22);
            showToast(`🎉 ${bDef.title} SELESAI! +${bDef.rewardGold}G & ${bDef.perkLabel}`);
            syncFastTravelButton();
          } else {
            showToast(`📦 Berhasil setor ${getBundleItemLabel(it.id)}! (+9G)`);
          }

          // Cek hadiah utama 4/4 bundle selesai
          if (countCompletedBundles() === BUNDLE_DEFS.length && !state.bundles.grandClaimed) {
            state.bundles.grandClaimed = true;
            state.gold += 250;
            state.hp = Math.min(getMaxHp(), state.hp + 20);
            AudioFX.upgrade();
            showToast("👑 SEMUA BUNDLE DESA SELESAI! Hadiah Utama: +250G & +20 Max HP Permanen!");
          }

          saveState();
          updateHUD();
          openSingleBundleModal(bDef.id);
        },
      };
    });
    choices.push({ label: "⬅ Kembali ke Daftar Bundle", onClick: () => openBundlesModal() });
    const msg = done
      ? `🎉 Paket ini sudah lengkap!
✨ Hadiah Aktif: ${bDef.perkLabel}`
      : `Setor item yang diminta untuk membuka hadiah:
✨ ${bDef.perkLabel} + ${bDef.rewardGold}G`;
    openDialogue(bDef.title, msg, choices);
  }

  function openBundlesModal() {
    const doneCnt = countCompletedBundles();
    const choices = BUNDLE_DEFS.map((b) => {
      const prog = (state.bundles && state.bundles[b.id]) || {};
      const have = b.items.filter((it) => !!prog[it.id]).length;
      const done = have === b.items.length;
      return {
        label: `${done ? "✅" : "📦"} ${b.title} (${have}/${b.items.length})`,
        cls: done ? "" : "green",
        onClick: () => openSingleBundleModal(b.id),
      };
    });
    choices.push({ label: "⬅ Kembali ke Patung Desa", onClick: () => openDonationModal() });
    const msg =
      `Koleksi Bundle Balai Desa (${doneCnt}/${BUNDLE_DEFS.length} selesai).
` +
      (doneCnt === BUNDLE_DEFS.length
        ? "👑 Trofi Kebanggaan Lembah aktif! (+1.000G & +20 Max HP permanen)"
        : "Lengkapi ke-4 paket untuk membuka Rumah Kaca, Bonus Artisan, Joran Emas, Batu Teleport, dan Trofi (+1.000G & +20 Max HP)!");
    openDialogue("🏛️ Bundle Komunitas Desa", msg, choices);
  }

  function openDonationModal() {
    const donated = state.villageDonation || 0;
    const goal = 2500;
    const unlocked = donated >= goal;
    const doneCnt = countCompletedBundles();
    const choices = [
      {
        label: `🏛️ Bundle Komunitas Desa (${doneCnt}/${BUNDLE_DEFS.length} Selesai)`,
        cls: "green",
        onClick: () => openBundlesModal(),
      },
    ];
    if (!unlocked) {
      [150, 500].forEach((amt) => {
        choices.push({
          label: `💰 Donasi ${amt}G untuk Alun-Alun Desa`,
          cls: "green",
          disabled: state.gold < amt,
          onClick: () => {
            state.gold -= amt;
            state.villageDonation = (state.villageDonation || 0) + amt;
            AudioFX.upgrade();
            saveState();
            updateHUD();
            if (state.villageDonation >= goal) {
              showToast("🎉 Target 2.500G tercapai! Alun-alun meriah & harga jual +12% permanen!");
            } else {
              showToast(`Terima kasih! Total donasi desa: ${state.villageDonation}/${goal}G.`);
            }
            openDonationModal();
          },
        });
      });
    }
    choices.push({ label: "Tutup", onClick: closeModals });
    const msg = unlocked
      ? `🎉 Target Desa Tercapai (${donated}/${goal}G)! Berkat dukunganmu, semua hasil kebun & ikan mendapat bonus harga jual +12% permanen!`
      : `Progress Renovasi Alun-Alun Desa: ${donated}/${goal}G. Saat tercapai, patung desa berkilau emas dan harga jual seluruh hasil panen naik +12% permanen!`;
    openDialogue("🏆 Patung & Donasi Desa", msg, choices);
  }

  function openNewsBoardDialogue() {
    const { season, dayInSeason, isFestival } = getSeasonInfo();
    const daysToFest = Math.max(0, DAYS_PER_SEASON - dayInSeason);
    const nextMerchDay = state.day % 5 === 0 ? state.day : state.day + (5 - (state.day % 5));
    const msg = `📅 Musim ${season.name} (Hari ${dayInSeason}/${DAYS_PER_SEASON}). ` +
      (isFestival ? `HARI INI ${season.festivalName}! Harga jual +50%! ` : `Festival ${season.festivalName} dalam ${daysToFest} hari. `) +
      `🎒 Jadwal Pedagang Keliling (Raka): Hari ke-${nextMerchDay} (peluang datang 50%).`;
    openDialogue("📋 Papan Berita Desa", msg, [{ label: "Tutup", onClick: closeModals }]);
  }

  const VILLAGE_SOCIAL_DEFS = {
    sari: {
      name: "Bu Sari",
      title: "🍞 Bu Sari — Koki Kedai",
      loved: ["strawberry", "jam", "pumpkin", "berry_pie"],
      liked: ["milk", "egg", "cheese", "corn", "melon"],
      lovedHint: "Stroberi, Selai, Labu Emas, Pai Spesial",
      perkLabel: "Diskon 15% di Kedai Bu Sari",
      events: {
        2: {
          title: "💗 Cutscene: Resep Rahasia Dapur (2❤️)",
          steps: [
            "Bu Sari melambai dari balik meja kayu kedainya sambil tersenyum lebar. Aroma pai hangat langsung memenuhi alun-alun desa.",
            "\"Aku lagi mencoba resep baru—Pai Spesial madu lembah! Karena kamu rajin mampir, tolong jadi pencicip pertamaku ya?\"",
            "Kamu mencicipi sepotong pai hangat. Manisnya pas dan langsung bikin tubuh terasa segar! Bu Sari memberimu 1 Pai Spesial untuk bekal.",
          ],
          rewardText: "🎁 Hadiah: +1 Pai Spesial Lembah & +25 Stamina!",
          grant: () => {
            state.foods.berry_pie = (state.foods.berry_pie || 0) + 1;
            state.stamina = Math.min(MAX_STAMINA, state.stamina + 25);
          },
        },
        4: {
          title: "💖 Cutscene: Sahabat Koki Lembah (4❤️)",
          steps: [
            "Menjelang senja, Bu Sari mengajakmu duduk di depan kedai dan membuka buku resep usang berhias pita merah.",
            "\"Dulu ibuku selalu bilang masakan paling enak dibuat untuk sahabat dekat. Mulai sekarang, semua menu di kedaiku kudiskon khusus buatmu!\"",
            "Ikatan persahabatanmu dengan Bu Sari makin erat. Diskon permanen 15% di Kedai Bu Sari kini aktif!",
          ],
          rewardText: "✨ Perk Permanen Aktif: Diskon 15% di Kedai Bu Sari!",
          grant: () => {
            state.socialPerks.bakeryDiscount = true;
          },
        },
      },
    },
    bima: {
      name: "Pandai Besi Bima",
      title: "⚒️ Pandai Besi Bima",
      loved: ["crystal", "gold_ore", "golden_stew"],
      liked: ["copper", "cheese", "koi", "omelette"],
      lovedHint: "Kristal, Bijih Emas, Semur Labu",
      perkLabel: "+15% XP Mining & Combat",
      events: {
        2: {
          title: "💗 Cutscene: Sisa Tempaan Gua (2❤️)",
          steps: [
            "Suara denting palu berhenti saat Bima melihatmu datang. Ia menyeka keringat sambil tertawa kecil.",
            "\"Aku jarang melihat petani yang berani masuk jauh ke Gua Tambang sepertimu! Nih, aku sisihkan beberapa bijih bagus buatmu.\"",
            "Bima menyerahkan kantong kulit berisi Tembaga dan Bijih Emas mengilap.",
          ],
          rewardText: "🎁 Hadiah: +2 Tembaga & +1 Bijih Emas!",
          grant: () => {
            state.ores.copper = (state.ores.copper || 0) + 2;
            state.ores.gold_ore = (state.ores.gold_ore || 0) + 1;
          },
        },
        4: {
          title: "💖 Cutscene: Rekan Tempa Terbaik (4❤️)",
          steps: [
            "Bima mengajakmu ke dekat tungku api dan menunjukkan cara memegang beliung serta pedang agar tidak cepat lelah.",
            "\"Tanganmu sekarang sudah sekuat penambang sejati! Pakai teknik napas ini tiap kali menambang atau bertarung di lantai dalam.\"",
            "Tips berharga dari Bima membuatmu belajar lebih cepat. Perk +15% XP Mining & Combat kini aktif permanen!",
          ],
          rewardText: "✨ Perk Permanen Aktif: +15% XP Mining & Combat!",
          grant: () => {
            state.socialPerks.bimaMastery = true;
          },
        },
      },
    },
    lani: {
      name: "Nenek Lani",
      title: "👵 Nenek Lani — Tetua Desa",
      loved: ["herbal_tea", "koi", "yam", "jam"],
      liked: ["turnip", "egg", "milk", "carp", "catfish"],
      lovedHint: "Teh Herbal, Koi Emas, Ubi Ungu, Selai",
      perkLabel: "+10 Max HP Permanen",
      events: {
        2: {
          title: "💗 Cutscene: Benih Warisan (2❤️)",
          steps: [
            "Nenek Lani duduk tenang di dekat air mancur alun-alun. Ia memandangimu dengan mata hangat penuh kenangan.",
            "\"Kamu mengingatkanku pada masa muda dulu... Ini, nenek simpan beberapa benih pilihan sesuai musim. Tanam dengan sepenuh hati ya.\"",
            "Ia menyerahkan 3 bungkus benih musiman yang masih segar.",
          ],
          rewardText: "🎁 Hadiah: +3 Benih Musiman!",
          grant: () => {
            const { season } = getSeasonInfo();
            const pick = season.id === "summer" ? "melon" : season.id === "autumn" ? "yam" : "strawberry";
            state.seeds[pick] = (state.seeds[pick] || 0) + 3;
          },
        },
        4: {
          title: "💖 Cutscene: Restu Tetua Lembah (4❤️)",
          steps: [
            "Angin sore berembus lembut di sekitar Patung Panen. Nenek Lani menggenggam tanganmu sambil tersenyum tenang.",
            "\"Terima kasih sudah membuat Desa Lembah kembali hidup dan hangat. Ini ramuan herbal terbaikku—jaga kesehatanmu selalu ya, Nak.\"",
            "Tubuhmu terasa lebih bugar dari sebelumnya. Maksimum HP bertambah +10 permanen dan kamu mendapat 2 Teh Herbal Madu!",
          ],
          rewardText: "✨ Perk Permanen Aktif: +10 Max HP & +2 Teh Herbal!",
          grant: () => {
            state.socialPerks.laniBlessing = true;
            state.foods.herbal_tea = (state.foods.herbal_tea || 0) + 2;
            state.hp = Math.min(getMaxHp(), state.hp + 10);
          },
        },
      },
    },
  };

  function getVillageNpcSocial(npcId) {
    if (!state.villageSocial) state.villageSocial = {};
    if (!state.villageSocial[npcId]) {
      state.villageSocial[npcId] = { points: 0, talkedToday: false, giftedToday: false, seenEvents: [] };
    }
    return state.villageSocial[npcId];
  }

  function getVillageNpcHearts(npcId) {
    const s = getVillageNpcSocial(npcId);
    return Math.min(5, Math.floor((s.points || 0) / 20));
  }

  function formatHeartsBar(hearts) {
    return "❤️".repeat(hearts) + "🤍".repeat(Math.max(0, 5 - hearts));
  }

  function getGiftItemName(id) {
    if (ITEMS[id]) return `${ITEMS[id].icon || ""} ${ITEMS[id].name}`;
    const extras = {
      copper: "🪨 Tembaga",
      gold_ore: "✨ Bijih Emas",
      crystal: "💎 Kristal",
      omelette: "🍳 Telur Dadar",
      berry_pie: "🥧 Pai Spesial",
      herbal_tea: "🍵 Teh Herbal",
      golden_stew: "🍲 Semur Labu",
    };
    return extras[id] || id;
  }

  function playVillageHeartEvent(npc, heartTier, stepIdx = 0) {
    const def = VILLAGE_SOCIAL_DEFS[npc.id];
    const ev = def && def.events && def.events[heartTier];
    if (!ev) return openVillagerDialogue(npc);
    const s = getVillageNpcSocial(npc.id);
    const isLast = stepIdx >= ev.steps.length - 1;

    if (!isLast) {
      openDialogue(ev.title, ev.steps[stepIdx], [
        { label: "Lanjut ▶", cls: "green", onClick: () => playVillageHeartEvent(npc, heartTier, stepIdx + 1) },
      ]);
      return;
    }

    openDialogue(ev.title, `${ev.steps[stepIdx]}

${ev.rewardText}`, [
      {
        label: "💖 Terima & Selesai",
        cls: "green",
        onClick: () => {
          if (!s.seenEvents.includes(heartTier)) {
            s.seenEvents.push(heartTier);
            ev.grant();
            AudioFX.upgrade();
            spawnParticles(npc.x, npc.y - 24, "#f43f5e", 18);
            spawnText(npc.x, npc.y - 44, `${heartTier}❤️ EVENT!`, "#fda4af");
            saveState();
            updateHUD();
            showToast(`${ev.rewardText}`);
          }
          closeModals();
        },
      },
    ]);
  }

  function checkAndTriggerVillageEvent(npc) {
    const def = VILLAGE_SOCIAL_DEFS[npc.id];
    const s = getVillageNpcSocial(npc.id);
    const hearts = getVillageNpcHearts(npc.id);
    for (const tier of [2, 4]) {
      if (hearts >= tier && def.events[tier] && !s.seenEvents.includes(tier)) {
        playVillageHeartEvent(npc, tier, 0);
        return true;
      }
    }
    return false;
  }

  function giveGiftToVillager(npc, sourceType, itemId) {
    const def = VILLAGE_SOCIAL_DEFS[npc.id];
    const s = getVillageNpcSocial(npc.id);
    if (s.giftedToday) {
      showToast(`Kamu sudah memberi hadiah ke ${def.name} hari ini!`);
      return openVillagerDialogue(npc);
    }

    if (sourceType === "basket") {
      if ((state.basket[itemId] || 0) <= 0) return;
      state.basket[itemId] -= 1;
    } else if (sourceType === "ores") {
      if ((state.ores[itemId] || 0) <= 0) return;
      state.ores[itemId] -= 1;
    } else if (sourceType === "foods") {
      if ((state.foods[itemId] || 0) <= 0) return;
      state.foods[itemId] -= 1;
    }

    let pts = 8;
    let react = `\"Wah, terima kasih hadiahnya! Aku menghargainya.\"`;
    if (def.loved.includes(itemId)) {
      pts = 25;
      react = `\"Astaga, ini favoritku! Kamu baik banget sih!\" (❤️ FAVORIT +25)`;
    } else if (def.liked.includes(itemId)) {
      pts = 14;
      react = `\"Oh! Aku suka sekali ini, makasih banyak ya!\" (💛 Suka +14)`;
    } else {
      react = `\"Terima kasih sudah repot-repot membawakan ini!\" (+8)`;
    }

    s.points = Math.min(100, (s.points || 0) + pts);
    s.giftedToday = true;
    AudioFX.harvest();
    spawnParticles(npc.x, npc.y - 24, "#fb7185", pts >= 25 ? 16 : 9);
    spawnText(npc.x, npc.y - 42, `+${pts}❤️`, "#fda4af");
    saveState();
    updateHUD();

    if (checkAndTriggerVillageEvent(npc)) return;

    const hearts = getVillageNpcHearts(npc.id);
    openDialogue(
      def.title,
      `${react}

Hubungan: ${formatHeartsBar(hearts)} (${s.points}/100 poin)`,
      [{ label: "OK", cls: "green", onClick: () => openVillagerDialogue(npc) }]
    );
  }

  function openVillageGiftModal(npc) {
    const def = VILLAGE_SOCIAL_DEFS[npc.id];
    const s = getVillageNpcSocial(npc.id);
    if (s.giftedToday) {
      return openDialogue(def.title, `Kamu sudah memberi hadiah kepada ${def.name} hari ini. Kembali besok ya!`, [
        { label: "Kembali", onClick: () => openVillagerDialogue(npc) },
      ]);
    }

    const candidates = [];
    Object.entries(state.basket || {}).forEach(([id, qty]) => {
      if (qty > 0) candidates.push({ source: "basket", id, qty });
    });
    Object.entries(state.ores || {}).forEach(([id, qty]) => {
      if (qty > 0) candidates.push({ source: "ores", id, qty });
    });
    Object.entries(state.foods || {}).forEach(([id, qty]) => {
      if (qty > 0) candidates.push({ source: "foods", id, qty });
    });

    // Urutkan agar item favorit NPC tampil paling atas
    candidates.sort((a, b) => {
      const score = (x) => (def.loved.includes(x.id) ? 2 : def.liked.includes(x.id) ? 1 : 0);
      return score(b) - score(a);
    });

    const choices = candidates.slice(0, 6).map((c) => {
      const tag = def.loved.includes(c.id) ? " ⭐Favorit" : def.liked.includes(c.id) ? " 👍Suka" : "";
      return {
        label: `Beri ${getGiftItemName(c.id)} (×${c.qty})${tag}`,
        cls: def.loved.includes(c.id) ? "green" : "",
        onClick: () => giveGiftToVillager(npc, c.source, c.id),
      };
    });
    choices.push({ label: "Batal", onClick: () => openVillagerDialogue(npc) });

    const msg = candidates.length === 0
      ? `Tasmu sedang kosong! Panen tanaman, tambang bijih, atau masak makanan dulu untuk diberikan kepada ${def.name}.

💡 Favorit ${def.name}: ${def.lovedHint}`
      : `Pilih hadiah untuk ${def.name}:
💡 Favorit: ${def.lovedHint}`;
    openDialogue(`🎁 Beri Hadiah ke ${def.name}`, msg, choices);
  }

  const villagerTalkIdx = { sari: 0, bima: 0, lani: 0 };

  function openVillagerDialogue(npc, chatStep = null) {
    // Pause NPC & hadapkan ke pemain saat diajak bicara
    npc.waitTimer = 4.5;
    npc.talkFacing = Math.abs(player.x - npc.x) > 22 ? (player.x < npc.x ? "left" : "right") : "down";
    const def = VILLAGE_SOCIAL_DEFS[npc.id];
    const s = getVillageNpcSocial(npc.id);

    // Tambah poin ngobrol harian otomatis (1x/hari)
    if (!s.talkedToday) {
      s.talkedToday = true;
      s.points = Math.min(100, (s.points || 0) + 6);
      spawnText(npc.x, npc.y - 40, "+6❤️", "#fda4af");
      saveState();
      if (checkAndTriggerVillageEvent(npc)) return;
    } else if (chatStep === null && checkAndTriggerVillageEvent(npc)) {
      return;
    }

    const hearts = getVillageNpcHearts(npc.id);
    const heartHeader = `${formatHeartsBar(hearts)} (${s.points}/100)
`;
    const { season, isFestival } = getSeasonInfo();
    const donatedGoal = (state.villageDonation || 0) >= 2500;
    const hasAutoCrop = !!(state.autoCropper && state.autoCropper.owned);

    if (npc.id === "sari") {
      const lines = [
        isFestival
          ? `Selamat ${season.festivalName}! Hari ini ovenku kerja lembur, aromanya sampai ke gerbang kebunmu ya?`
          : `Halo! Baru pulang dari kebun ya? Roti dan Teh Herbal di kedai baru saja matang, cocok banget buat bekal ke Gua Tambang!`,
        `Rahasia Semur Labu Spesialku? Labu Emas segar ditambah sedikit madu lembah—bisa langsung memulihkan seluruh HP kamu!`,
        donatedGoal
          ? `Sejak alun-alun desa direnovasi berkat donasimu, makin banyak pengunjung mampir ke kedai. Terima kasih banyak ya!`
          : `Kalau kamu lagi butuh stamina ekstra tapi malas memasak di rumah, mampir aja ke Kedaiku kapan saja.`,
        `Tips dari koki: susu dari sapi perah kalau diolah dulu di Mesin Keju harganya jauh lebih tinggi lho!`,
      ];
      const idx = chatStep !== null ? chatStep % lines.length : (villagerTalkIdx.sari++ % lines.length);
      return openDialogue(def.title, heartHeader + lines[idx], [
        { label: s.giftedToday ? "✅ Sudah Diberi Hadiah" : "🎁 Beri Hadiah", cls: s.giftedToday ? "" : "green", disabled: s.giftedToday, onClick: () => openVillageGiftModal(npc) },
        { label: "🍞 Belanja di Kedai", onClick: () => openBakeryModal() },
        { label: "💬 Ngobrol Lagi", onClick: () => openVillagerDialogue(npc, idx + 1) },
        { label: "Tutup", onClick: closeModals },
      ]);
    }

    if (npc.id === "bima") {
      const lines = [
        hasAutoCrop
          ? `Karya terbaikku—Mesin Crop Otomatis—sudah beroperasi di kebunmu! Rasanya bangga banget melihat teknologi lembah maju pesat.`
          : `Yo! Kalau kamu sudah mengumpulkan banyak emas dan kristal dari Gua Tambang, aku punya cetak biru Mesin Crop Otomatis untuk kebunmu!`,
        `Hati-hati di Lantai 6 Gua Tambang ya! Golem Obsidian itu kulitnya keras—pastikan bawa Cincin Batu atau Pedang Kristal Bintang.`,
        `Harga bijih dan bahan tempa memang makin mahal belakangan ini, tapi senjata yang kutempa dijamin awet seumur hidup!`,
        `Kalau mau aksesori penambah kecepatan lari, Sepatu Angin Lembah bakal bikin perjalanan kebun-desa terasa kilat.`,
      ];
      const idx = chatStep !== null ? chatStep % lines.length : (villagerTalkIdx.bima++ % lines.length);
      return openDialogue(def.title, heartHeader + lines[idx], [
        { label: s.giftedToday ? "✅ Sudah Diberi Hadiah" : "🎁 Beri Hadiah", cls: s.giftedToday ? "" : "green", disabled: s.giftedToday, onClick: () => openVillageGiftModal(npc) },
        { label: "⚒️ Buka Bengkel Tempa & Mesin", onClick: () => openBuildModal() },
        { label: "💬 Ngobrol Lagi", onClick: () => openVillagerDialogue(npc, idx + 1) },
        { label: "Tutup", onClick: closeModals },
      ]);
    }

    const lines = [
      `Dengarkan gemericik air mancur di tengah alun-alun itu... duduk sebentar di sana bikin tubuh segar (+15 HP & +20 Stamina, 1× sehari).`,
      donatedGoal
        ? `Patung Panen desa kita akhirnya berkilau emas lagi! Dulu kakekmu juga sering bercerita tentang masa kejayaan Lembah ini.`
        : `Kalau donasi Patung Desa mencapai 2.500G, seluruh pedagang lembah sepakat menaikkan harga beli hasil panenmu +12% selamanya!`,
      `Di musim ${season.name} seperti sekarang, cek Papan Berita secara rutin biar tidak ketinggalan Festival & jadwal Pedagang Keliling Raka.`,
      hasAutoCrop
        ? `Wah, kebunmu sekarang sudah canggih pakai mesin otomatis ya! Jangan lupa tetap menikmati udara pagi di desa, Nak.`
        : `Pelan-pelan saja membangun kebunnya, Nak. Tani, ternak, memancing, dan menambang—semua keahlianmu akan terbayar manis nanti.`,
    ];
    const idx = chatStep !== null ? chatStep % lines.length : (villagerTalkIdx.lani++ % lines.length);
    openDialogue(def.title, heartHeader + lines[idx], [
      { label: s.giftedToday ? "✅ Sudah Diberi Hadiah" : "🎁 Beri Hadiah", cls: s.giftedToday ? "" : "green", disabled: s.giftedToday, onClick: () => openVillageGiftModal(npc) },
      { label: "💬 Ngobrol Lagi", onClick: () => openVillagerDialogue(npc, idx + 1) },
      { label: "Tutup", onClick: closeModals },
    ]);
  }

  function isSolidVillage(tx, ty) {
    if (tx < 0 || tx >= VILLAGE_COLS || ty < 0 || ty >= VILLAGE_ROWS) return true;
    if (tx === 0 && (ty === 4 || ty === 5)) return false; // Gerbang barat ke kebun
    if (tx === 0 || tx === VILLAGE_COLS - 1 || ty === 0 || ty === VILLAGE_ROWS - 1) return true;
    if (inRect(tx, ty, V_BAKERY) || inRect(tx, ty, V_SMITHY) || inRect(tx, ty, V_HOUSE1) || inRect(tx, ty, V_HOUSE2) || inRect(tx, ty, V_HOUSE3)) return true;
    if (inRect(tx, ty, V_FOUNTAIN)) return true;
    if (tx === V_NEWS_BOARD.x && ty === V_NEWS_BOARD.y) return true;
    if (tx === V_DONATION_STATUE.x && ty === V_DONATION_STATUE.y) return true;
    return false;
  }

  // Override isSolidTile untuk mendukung zona village
  const _v9OrigIsSolid = isSolidTile;
  isSolidTile = function (tx, ty) {
    if (currentZone === "village") return isSolidVillage(tx, ty);
    return _v9OrigIsSolid(tx, ty);
  };

  // Override interactTile untuk jalur kebun <-> desa & objek di desa
  const _v9OrigInteract = interactTile;
  interactTile = function (tx, ty) {
    if (isSleeping || activeModal) return;
    if (currentZone === "farm" && tx >= COLS - 1 && (ty === 4 || ty === 5)) {
      enterVillage();
      return;
    }
    if (currentZone === "village") {
      const wx = (tx + 0.5) * TILE;
      const wy = (ty + 0.5) * TILE;
      if (tx <= 1 && (ty === 4 || ty === 5)) {
        leaveVillage();
        return;
      }
      // Klik NPC warga yang sedang berjalan-jalan
      for (const npc of VILLAGE_NPCS) {
        if (Math.hypot(wx - npc.x, wy - npc.y) < TILE * 1.15) {
          openVillagerDialogue(npc);
          return;
        }
      }
      if (inRect(tx, ty, V_BAKERY)) return openBakeryModal();
      if (inRect(tx, ty, V_SMITHY)) return openBuildModal();
      if (inRect(tx, ty, V_FOUNTAIN)) {
        if (state.fountainRestDay === state.day) {
          showToast("⛲ Kamu sudah bersantai di air mancur hari ini. Kembali besok!");
        } else {
          state.fountainRestDay = state.day;
          state.hp = Math.min(getMaxHp(), state.hp + 15);
          state.stamina = Math.min(MAX_STAMINA, state.stamina + 20);
          AudioFX.water();
          spawnParticles(player.x, player.y - 12, "#38bdf8", 14);
          spawnText(player.x, player.y - 26, "+15❤️ +20⚡", "#7dd3fc");
          saveState();
          updateHUD();
          showToast("⛲ Istirahat sejuk di air mancur! +15 HP & +20 Stamina.");
        }
        return;
      }
      if (tx === V_NEWS_BOARD.x && ty === V_NEWS_BOARD.y) return openNewsBoardDialogue();
      if (tx === V_DONATION_STATUE.x && ty === V_DONATION_STATUE.y) return openDonationModal();
      if (inRect(tx, ty, V_HOUSE1) || inRect(tx, ty, V_HOUSE2) || inRect(tx, ty, V_HOUSE3)) {
        showToast("🏡 Rumah warga Desa Lembah yang nyaman.");
        return;
      }
      return;
    }
    _v9OrigInteract(tx, ty);
  };

  // Auto-transition saat pemain berjalan melewati gerbang timur kebun / barat desa + gerak NPC desa
  const _v9OrigUpdate = update;
  update = function (dt) {
    _v9OrigUpdate(dt);
    if (isSleeping || activeModal) return;

    const ptx = Math.floor(player.x / TILE);
    const pty = Math.floor(player.y / TILE);
    if (currentZone === "farm" && ptx >= COLS - 1 && (pty === 4 || pty === 5)) {
      enterVillage();
      return;
    }
    if (currentZone === "village" && ptx <= 0 && (pty === 4 || pty === 5)) {
      leaveVillage();
      return;
    }

    if (currentZone === "village") {
      for (const npc of VILLAGE_NPCS) {
        if (npc.waitTimer > 0) {
          npc.waitTimer -= dt;
          npc.walkTimer = 0;
          continue;
        }
        npc.x += npc.dir * npc.speed * dt;
        npc.walkTimer += dt * 7;
        if (npc.x <= npc.minX) {
          npc.x = npc.minX;
          npc.dir = 1;
          npc.waitTimer = 1.2 + Math.random() * 1.6;
        } else if (npc.x >= npc.maxX) {
          npc.x = npc.maxX;
          npc.dir = -1;
          npc.waitTimer = 1.2 + Math.random() * 1.6;
        }
      }
    }
  };

  // Renderer penuh Desa Lembah
  zoneHooks.renderVillage = function (timeSec) {
    const { season } = getSeasonInfo();
    const donatedGoal = (state.villageDonation || 0) >= 2500;

    // 1. Rumput musiman
    for (let y = 0; y < VILLAGE_ROWS; y++) {
      for (let x = 0; x < VILLAGE_COLS; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? season.grassA : season.grassB;
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
    }

    // 2. Jalan batu penghubung alun-alun & semua bangunan
    drawCobblePathRect(0, 4 * TILE + 6, 12 * TILE, 2 * TILE - 12);
    drawCobblePathRect(9 * TILE + 8, 5 * TILE, 7 * TILE - 16, 6 * TILE);
    drawCobblePathRect(5 * TILE, 9.5 * TILE, 14 * TILE, 1.3 * TILE);
    drawCobblePathRect(11 * TILE + 8, 4 * TILE, 3 * TILE - 16, 9 * TILE);

    // 3. Pohon batas desa
    const treeKey = season.id === "spring" ? "tree_spring" : season.id === "autumn" ? "tree_autumn" : "tree";
    const tImg = spriteReady(treeKey) || spriteReady("tree");
    for (let y = 0; y < VILLAGE_ROWS; y++) {
      for (let x = 0; x < VILLAGE_COLS; x++) {
        if (!(x === 0 || x === VILLAGE_COLS - 1 || y === 0 || y === VILLAGE_ROWS - 1)) continue;
        if (x === 0 && (y === 4 || y === 5)) continue;
        if (tImg) {
          ctx.drawImage(tImg, x * TILE - 6, y * TILE - 18, 60, 68);
        } else {
          ctx.fillStyle = season.treeDark || "#2d6a4f";
          ctx.beginPath();
          ctx.arc(x * TILE + 24, y * TILE + 20, 22, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. Bangunan Toko & Rumah Warga
    const shopImg = spriteReady("shop");
    const houseImg = spriteReady("house");
    const drawVBuilding = (rect, img, label, bgCol) => {
      const bx = rect.x1 * TILE;
      const by = rect.y1 * TILE;
      const bw = (rect.x2 - rect.x1 + 1) * TILE;
      const bh = (rect.y2 - rect.y1 + 1) * TILE;
      if (img) {
        ctx.drawImage(img, bx - 6, by - 16, bw + 12, bh + 18);
      } else {
        ctx.fillStyle = "#8d5524";
        ctx.fillRect(bx + 4, by + 18, bw - 8, bh - 18);
        ctx.fillStyle = "#b5483a";
        ctx.fillRect(bx, by, bw, 36);
      }
      drawWorldLabel(bx + bw / 2, by - 6, label, bgCol);
    };
    drawVBuilding(V_BAKERY, spriteReady("bakery") || shopImg, "🍞 KEDAI BU SARI", "rgba(180, 83, 9, 0.94)");
    drawVBuilding(V_SMITHY, spriteReady("smithy") || shopImg, "⚒️ BENGKEL BIMA", "rgba(51, 65, 85, 0.94)");
    drawVBuilding(V_HOUSE1, houseImg, "🏡 RUMAH WARGA", "rgba(58, 42, 28, 0.88)");
    drawVBuilding(V_HOUSE2, houseImg, "🏡 RUMAH WARGA", "rgba(58, 42, 28, 0.88)");
    drawVBuilding(V_HOUSE3, houseImg, "🏡 RUMAH WARGA", "rgba(58, 42, 28, 0.88)");

    // 5. Air Mancur Alun-Alun Tengah (Sprite Pixel Art + Animasi Air Mengalir)
    const fx = V_FOUNTAIN.x1 * TILE;
    const fy = V_FOUNTAIN.y1 * TILE;
    const fw = 3 * TILE;
    const fh = 3 * TILE;
    const fcx = fx + fw / 2;
    const fcy = fy + fh / 2;
    const fImg = spriteReady("fountain");
    if (fImg) {
      const fSize = 136;
      const fW = Math.round(fSize * (fImg.naturalWidth / fImg.naturalHeight));
      ctx.drawImage(fImg, fcx - fW / 2, fcy - fSize / 2 - 4, fW, fSize);

      // Animasi air mancur mengalir dari puncak -> tingkat tengah -> kolam bawah
      for (let i = 0; i < 6; i++) {
        const t = (timeSec * 1.9 + i / 6) % 1;
        // Pancaran puncak kiri & kanan
        for (const side of [-1, 1]) {
          const px1 = fcx + side * (2 + t * 14);
          const py1 = fcy - 44 - Math.sin(t * Math.PI) * 9 + t * 16;
          ctx.fillStyle = i % 2 === 0 ? "rgba(224, 242, 254, 0.92)" : "rgba(125, 211, 252, 0.88)";
          ctx.fillRect(Math.round(px1), Math.round(py1), 3, 3);

          // Air terjun dari mangkuk tengah ke kolam bawah
          const px2 = fcx + side * (16 + t * 11);
          const py2 = fcy - 14 + t * t * 30;
          ctx.fillStyle = i % 2 === 0 ? "rgba(186, 230, 253, 0.9)" : "rgba(240, 249, 255, 0.92)";
          ctx.fillRect(Math.round(px2), Math.round(py2), 3, 4);
        }
        // Percikan jatuh di tengah depan
        const pyMid = fcy - 12 + t * t * 28;
        ctx.fillStyle = "rgba(224, 242, 254, 0.85)";
        ctx.fillRect(Math.round(fcx - 1 + Math.sin(timeSec * 8 + i) * 3), Math.round(pyMid), 3, 3);
      }

      // Riak air konsentris & buih di permukaan kolam
      for (let r = 0; r < 2; r++) {
        const rp = (timeSec * 0.9 + r * 0.5) % 1;
        const alpha = (1 - rp) * 0.65;
        ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(fcx, fcy + 16, 12 + rp * 32, 6 + rp * 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Buih percikan di titik jatuh air
      const splashR = 3 + Math.sin(timeSec * 12) * 1.2;
      ctx.fillStyle = "rgba(240, 249, 255, 0.78)";
      ctx.beginPath();
      ctx.arc(fcx - 27, fcy + 16, splashR, 0, Math.PI * 2);
      ctx.arc(fcx + 27, fcy + 16, splashR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.ellipse(fcx, fcy, 54, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(fcx, fcy, 44, 33, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (donatedGoal) {
      drawWorldLabel(fcx, fy - 10, "✨ ALUN-ALUN MERIAH (+12% JUAL)", "rgba(202, 138, 4, 0.94)");
    } else {
      drawWorldLabel(fcx, fy - 10, "⛲ AIR MANCUR (ISTIRAHAT)", "rgba(2, 132, 199, 0.92)");
    }

    // 6. Papan Berita & Patung Donasi Desa (Sprite Pixel Art)
    const nx = V_NEWS_BOARD.x * TILE;
    const ny = V_NEWS_BOARD.y * TILE;
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.beginPath();
    ctx.ellipse(nx + 24, ny + 43, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const nbImg = spriteReady("notice_board");
    if (nbImg) {
      const nbH = 54;
      const nbW = Math.round(nbH * (nbImg.naturalWidth / nbImg.naturalHeight));
      ctx.drawImage(nbImg, nx + 24 - nbW / 2, ny + 44 - nbH, nbW, nbH);
    } else {
      ctx.fillStyle = "#6b4226";
      ctx.fillRect(nx + 10, ny + 8, 28, 30);
    }
    drawWorldLabel(nx + 24, ny - 10, "📋 BERITA", "rgba(92, 58, 30, 0.92)");

    const dx = V_DONATION_STATUE.x * TILE;
    const dy = V_DONATION_STATUE.y * TILE;
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(dx + 24, dy + 44, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const stImg = spriteReady("statue");
    if (stImg) {
      const stH = 66;
      const stW = Math.round(stH * (stImg.naturalWidth / stImg.naturalHeight));
      ctx.drawImage(stImg, dx + 24 - stW / 2, dy + 46 - stH, stW, stH);
      if (donatedGoal) {
        const gl = 0.25 + 0.25 * Math.sin(timeSec * 4.5);
        ctx.fillStyle = `rgba(253, 224, 71, ${gl.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(dx + 24, dy + 12, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = donatedGoal ? "#eab308" : "#94a3b8";
      ctx.fillRect(dx + 12, dy + 6, 24, 34);
    }
    const bDone = typeof countCompletedBundles === "function" ? countCompletedBundles() : 0;
    drawWorldLabel(dx + 24, dy - 22, donatedGoal && bDone >= 4 ? "👑 DESA SEMPURNA!" : `🏛️ BUNDLE ${bDone}/4 · DONASI`, "rgba(113, 63, 18, 0.92)");

    // 7. Penanda Gerbang Kembali ke Kebun
    drawWorldLabel(1.4 * TILE, 3.7 * TILE, "⬅️ KE KEBUN", "rgba(52, 84, 48, 0.94)");

    // 8. NPC Warga yang berjalan-jalan (Hadap Kiri/Kanan/Depan Sesuai Arah!)
    for (const npc of VILLAGE_NPCS) {
      const isWalking = npc.waitTimer <= 0;
      const bob = isWalking ? Math.abs(Math.sin(npc.walkTimer)) * 3 : 0;
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(npc.x, npc.y + 8, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      let spriteKey = `npc_${npc.id}`;
      if (isWalking) {
        spriteKey = npc.dir >= 0 ? `npc_${npc.id}_right` : `npc_${npc.id}_left`;
      } else if (npc.talkFacing === "left") {
        spriteKey = `npc_${npc.id}_left`;
      } else if (npc.talkFacing === "right") {
        spriteKey = `npc_${npc.id}_right`;
      }
      const nImg = spriteReady(spriteKey) || spriteReady(`npc_${npc.id}`);
      if (nImg) {
        const nH = 52;
        const nW = Math.round(nH * (nImg.naturalWidth / nImg.naturalHeight));
        ctx.drawImage(nImg, Math.round(npc.x - nW / 2), Math.round(npc.y + 6 - bob - nH + 6), nW, nH);
      } else {
        ctx.fillStyle = npc.shirt;
        ctx.fillRect(npc.x - 9, npc.y - 14 - bob, 18, 17);
        ctx.fillStyle = "#1f2937";
        ctx.fillRect(npc.x - 8, npc.y + 2 - bob, 6, 7);
        ctx.fillRect(npc.x + 2, npc.y + 2 - bob, 6, 7);
        ctx.fillStyle = "#f2c6a0";
        ctx.beginPath();
        ctx.arc(npc.x, npc.y - 22 - bob, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = npc.hair;
        ctx.fillRect(npc.x - 9, npc.y - 31 - bob, 18, 8);
      }
      const nh = typeof getVillageNpcHearts === "function" ? getVillageNpcHearts(npc.id) : 0;
      const hTxt = nh > 0 ? ` ${"❤️".repeat(nh)}` : "";
      drawWorldLabel(npc.x, npc.y - 48 - bob, `${npc.name}${hTxt}`, "rgba(38, 28, 20, 0.9)");
    }

    drawTargetCursor();
    drawPlayer();
    drawFXAndLighting(timeSec);
  };


  // =========================================================
  // PATCH V11: WALK-IN TRANSITION (DESA & DUNGEON) + AUTO-CROPPER END-GAME
  // =========================================================
  let zoneTransitionCooldown = 0;
  let autoCropTimer = 0;

  // Bungkus fungsi transisi agar ada jeda aman (mencegah bolak-balik instan)
  const _v11OrigEnterVillage = enterVillage;
  enterVillage = function () {
    zoneTransitionCooldown = 0.7;
    _v11OrigEnterVillage();
  };
  const _v11OrigLeaveVillage = leaveVillage;
  leaveVillage = function () {
    zoneTransitionCooldown = 0.7;
    _v11OrigLeaveVillage();
  };
  const _v11OrigEnterMine = enterMine;
  enterMine = function (floor = 1) {
    zoneTransitionCooldown = 0.75;
    _v11OrigEnterMine(floor);
    // Geser sedikit lebih aman dari tangga keluar agar tidak langsung auto-keluar
    player.y = (mine.exitTile.y + 1.35) * TILE;
  };
  const _v11OrigLeaveMine = leaveMine;
  leaveMine = function (customMsg = null) {
    zoneTransitionCooldown = 0.75;
    _v11OrigLeaveMine(customMsg);
    player.y = 3.55 * TILE;
  };

  function runAutoCropCycle(manualTrigger = false) {
    if (!state.autoCropper || !state.autoCropper.owned) return { harvested: 0, watered: 0, planted: 0, soldGold: 0 };
    if (!manualTrigger && !state.autoCropper.enabled) return { harvested: 0, watered: 0, planted: 0, soldGold: 0 };

    const { season } = getSeasonInfo();
    let harvested = 0;
    let watered = 0;
    let planted = 0;
    let soldGold = 0;

    // Urutan prioritas benih: benih musim ini dulu, lalu benih lain yang tersedia di tas
    const pickSeed = () => {
      const allIds = Object.keys(CROPS);
      const seasonal = allIds.filter((id) => CROPS[id].season === season.id && (state.seeds[id] || 0) > 0);
      if (seasonal.length > 0) return seasonal[0];
      const any = allIds.filter((id) => (state.seeds[id] || 0) > 0);
      return any.length > 0 ? any[0] : null;
    };

    const basketCap = getBasketMax();
    let basketCount = Object.values(state.basket).reduce((a, b) => a + b, 0);

    for (let y = FARM_MAX.y1; y <= FARM_MAX.y2; y++) {
      for (let x = FARM_MAX.x1; x <= FARM_MAX.x2; x++) {
        if (!isPlotUnlocked(x, y)) continue;
        const key = `${x},${y}`;
        const plot = state.farm[key];
        if (!plot) continue;

        // 1. Panen otomatis jika sudah matang
        if (plot.crop && CROPS[plot.crop] && plot.growth >= CROPS[plot.crop].days) {
          const cid = plot.crop;
          const cropDef = CROPS[cid];
          const bonusQty = state.bundlePerks && state.bundlePerks.greenhouse && Math.random() < 0.20 ? 2 : 1;
          for (let hq = 0; hq < bonusQty; hq++) {
            const qTier = typeof rollCropQuality === "function" ? rollCropQuality() : "normal";
            if (basketCount < basketCap) {
              state.basket[cid] = (state.basket[cid] || 0) + 1;
              basketCount += 1;
              if (qTier !== "normal") {
                if (!state.cropQuality) state.cropQuality = {};
                if (!state.cropQuality[cid]) state.cropQuality[cid] = { silver: 0, gold: 0 };
                state.cropQuality[cid][qTier] = (state.cropQuality[cid][qTier] || 0) + 1;
              }
            } else {
              const qMult = qTier === "gold" ? 1.5 : qTier === "silver" ? 1.25 : 1;
              const val = Math.round(getItemSellPrice(cid) * qMult);
              state.gold += val;
              soldGold += val;
              updateQuests("sell_gold", val);
            }
          }
          harvested += 1;
          state.autoCropper.totalHarvested = (state.autoCropper.totalHarvested || 0) + 1;
          if (typeof gainSkillXp === "function") gainSkillXp("farming", 6);
          updateQuests("harvest_any", 1);
          updateQuests("harvest_crop", 1, cid);

          if (cropDef.regrow) {
            plot.growth = Math.max(0, cropDef.days - 2);
          } else {
            plot.crop = null;
            plot.growth = 0;
          }
        }

        // 2. Cangkul & Tanam ulang otomatis jika kosong & autoReplant aktif
        if (!plot.crop && state.autoCropper.autoReplant) {
          const seedId = pickSeed();
          if (seedId) {
            plot.tilled = true;
            plot.crop = seedId;
            plot.growth = 0;
            state.seeds[seedId] -= 1;
            planted += 1;
          }
        }

        // 3. Siram otomatis semua tanaman yang belum disiram
        if (plot.crop && !plot.watered) {
          plot.watered = true;
          watered += 1;
        }
      }
    }

    if (harvested > 0 || watered > 0 || planted > 0) {
      saveState();
      updateHUD();
      if (currentZone === "farm") {
        const ax = AUTO_CROP_STATION.x * TILE + 24;
        const ay = AUTO_CROP_STATION.y * TILE;
        spawnParticles(ax, ay + 12, "#34d399", 14);
        const msg = harvested > 0
          ? `🤖 +${harvested} Panen${soldGold > 0 ? ` (+${soldGold}G)` : ""}`
          : planted > 0
          ? `🤖 +${planted} Tanam`
          : `🤖 +${watered} Siram`;
        spawnText(ax, ay - 16, msg, "#6ee7b7");
      }
      if (manualTrigger) {
        AudioFX.harvest();
        showToast(`🤖 Mesin Crop bekerja! Panen: ${harvested}, Tanam: ${planted}, Siram: ${watered}${soldGold > 0 ? `, Auto-Jual: +${soldGold}G` : ""}.`);
      }
    } else if (manualTrigger) {
      showToast("🤖 Mesin Crop mengecek lahan: semua tanaman sudah terawat & belum ada yang matang.");
    }
    return { harvested, watered, planted, soldGold };
  }

  function openAutoCropperModal() {
    const ac = state.autoCropper || { owned: false, enabled: true, autoReplant: true, totalHarvested: 0 };
    const msg =
      `Status Mesin: ${ac.enabled ? "🟢 AKTIF (bekerja otomatis tiap 8 detik)" : "⚪ NONAKTIF"}
` +
      `Tanam Ulang Otomatis: ${ac.autoReplant ? "✅ ON (pakai benih di tas, prioritas sesuai musim)" : "❌ OFF"}
` +
      `Total Panen Otomatis: ${ac.totalHarvested || 0} tanaman.`;
    openDialogue("🤖 Mesin Crop Otomatis (End-Game)", msg, [
      {
        label: ac.enabled ? "⏸️ Matikan Mesin" : "▶️ Nyalakan Mesin",
        cls: ac.enabled ? "" : "green",
        onClick: () => {
          state.autoCropper.enabled = !state.autoCropper.enabled;
          saveState();
          openAutoCropperModal();
        },
      },
      {
        label: ac.autoReplant ? "🌱 Matikan Auto-Tanam Ulang" : "🌱 Aktifkan Auto-Tanam Ulang",
        onClick: () => {
          state.autoCropper.autoReplant = !state.autoCropper.autoReplant;
          saveState();
          openAutoCropperModal();
        },
      },
      {
        label: "⚡ Jalankan Siklus Sekarang",
        cls: "green",
        onClick: () => {
          closeModals();
          runAutoCropCycle(true);
        },
      },
      { label: "Tutup", onClick: closeModals },
    ]);
  }

  const _v11OrigSolidExtra = zoneHooks.isSolidFarmExtra;
  zoneHooks.isSolidFarmExtra = function (tx, ty) {
    if (state.autoCropper && state.autoCropper.owned && tx === AUTO_CROP_STATION.x && ty === AUTO_CROP_STATION.y) return true;
    return _v11OrigSolidExtra ? _v11OrigSolidExtra(tx, ty) : false;
  };

  // Interaksi Mesin Crop Otomatis di Kebun
  const _v11OrigInteract = interactTile;
  interactTile = function (tx, ty) {
    if (!isSleeping && !activeModal && currentZone === "farm" && state.autoCropper && state.autoCropper.owned) {
      if (tx === AUTO_CROP_STATION.x && ty === AUTO_CROP_STATION.y) {
        openAutoCropperModal();
        return;
      }
    }
    _v11OrigInteract(tx, ty);
  };

  // Update loop V11: Walk-in auto-transition (Desa & Dungeon) + Auto-Cropper Timer
  const _v11OrigUpdate = update;
  update = function (dt) {
    if (zoneTransitionCooldown > 0) zoneTransitionCooldown = Math.max(0, zoneTransitionCooldown - dt);
    _v11OrigUpdate(dt);

    // Reset talkFacing saat NPC mulai berjalan lagi
    if (currentZone === "village") {
      for (const npc of VILLAGE_NPCS) {
        if (npc.waitTimer <= 0) npc.talkFacing = null;
      }
    }

    if (isSleeping || activeModal) return;

    // 1. Auto-Cropper End-Game Timer (jalan tiap 8 detik)
    if (state.autoCropper && state.autoCropper.owned && state.autoCropper.enabled) {
      autoCropTimer += dt;
      if (autoCropTimer >= 8) {
        autoCropTimer = 0;
        runAutoCropCycle(false);
      }
    }

    // 2. Walk-in Auto-Transition (tanpa perlu pencet tombol!)
    if (zoneTransitionCooldown <= 0) {
      const ptx = Math.floor(player.x / TILE);
      const pty = Math.floor(player.y / TILE);

      // Kebun -> Desa Lembah
      if (currentZone === "farm" && player.x >= (COLS - 1.15) * TILE && (pty === 4 || pty === 5)) {
        enterVillage();
        return;
      }
      // Desa Lembah -> Kebun
      if (currentZone === "village" && player.x <= 1.05 * TILE && (pty === 4 || pty === 5)) {
        leaveVillage();
        return;
      }
      // Kebun -> Gua Tambang (Dungeon)
      if (currentZone === "farm" && (ptx === 8 || ptx === 9) && player.y <= 2.95 * TILE) {
        enterMine(1);
        return;
      }
      // Gua Tambang -> Keluar ke Kebun / Turun Tangga
      if (currentZone === "mine") {
        if (ptx === mine.exitTile.x && pty === mine.exitTile.y) {
          leaveMine();
          return;
        }
        if (mine.stairsOpen && ptx === mine.stairsTile.x && pty === mine.stairsTile.y) {
          enterMine(mine.floor + 1);
          return;
        }
      }
    }
  };


  // =========================================================
  // PATCH V13: TOMBOL FAST TRAVEL (BATU TELEPORT)
  // =========================================================
  (function initFastTravelUI() {
    const hudRight = document.querySelector(".hud-right") || document.getElementById("top-hud") || document.body;
    if (!document.getElementById("btn-fast-travel")) {
      const btn = document.createElement("button");
      btn.id = "btn-fast-travel";
      btn.className = "hud-btn hidden";
      btn.title = "Batu Teleport — Fast Travel (Kebun / Desa / Gua)";
      btn.textContent = "🧭 Warp";
      btn.style.cssText = "background:rgba(14,116,144,0.92);color:#e0f2fe;border:1px solid #67e8f9;border-radius:8px;padding:4px 9px;font-weight:700;cursor:pointer;";
      btn.addEventListener("click", () => {
        if (!isSleeping && !activeModal) openFastTravelModal();
      });
      hudRight.appendChild(btn);
    }
    syncFastTravelButton();
  })();


  // =========================================================
  // PATCH V14: KUALITAS PANEN (PERAK / EMAS) & FORAGING HARIAN
  // =========================================================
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

  function rollCropQuality() {
    const fmLv = (state.skills && state.skills.farming && state.skills.farming.lv) || 1;
    const ghBonus = state.bundlePerks && state.bundlePerks.greenhouse ? 0.05 : 0;
    const goldChance = Math.min(0.45, 0.05 + (fmLv - 1) * 0.015 + ghBonus);
    const silverChance = Math.min(0.45, 0.12 + (fmLv - 1) * 0.025 + ghBonus);
    const r = Math.random();
    if (r < goldChance) return "gold";
    if (r < goldChance + silverChance) return "silver";
    return "normal";
  }

  function spawnDailyForage(force = false) {
    if (!state.forage) state.forage = { day: 0, farm: [], village: [], totalCollected: 0 };
    if (!force && state.forage.day === state.day) return;

    const { season } = getSeasonInfo();
    const pool = FORAGE_POOL[season.id] || FORAGE_POOL.spring;

    // Spot rumput terbuka yang aman & mudah terlihat di Kebun (kiri/tengah/selatan/jalur timur)
    const farmCandidates = [
      [1, 10], [3, 11], [10, 12], [13, 11], [14, 4], [15, 5], [16, 10], [18, 11], [20, 4], [21, 5],
      [11, 4], [14, 13], [17, 13], [22, 9], [1, 12],
    ];
    // Spot rumput terbuka di Desa Lembah
    const villageCandidates = [
      [3, 7], [4, 10], [8, 12], [9, 6], [10, 13], [15, 6], [16, 12], [17, 6], [21, 8], [22, 10],
      [8, 5], [15, 13], [22, 5],
    ];

    const pickSpots = (arr, count) => {
      const shuffled = [...arr].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, count).map(([x, y]) => {
        const def = pool[Math.floor(Math.random() * pool.length)];
        return { x, y, ...def };
      });
    };

    state.forage.day = state.day;
    state.forage.farm = pickSpots(farmCandidates, 3);
    state.forage.village = pickSpots(villageCandidates, 3);
  }

  function collectForageAt(zoneName, idx) {
    if (!state.forage || !Array.isArray(state.forage[zoneName])) return false;
    const item = state.forage[zoneName][idx];
    if (!item) return false;
    state.forage[zoneName].splice(idx, 1);

    state.gold += item.gold;
    state.stamina = Math.min(MAX_STAMINA, state.stamina + item.stamina);
    state.forage.totalCollected = (state.forage.totalCollected || 0) + 1;
    if (typeof gainSkillXp === "function") gainSkillXp("farming", 8);

    const wx = (item.x + 0.5) * TILE;
    const wy = (item.y + 0.5) * TILE;
    AudioFX.harvest();
    spawnParticles(wx, wy, item.color || "#fde047", 12);
    spawnText(wx, wy - 10, `${item.icon} +${item.gold}G +${item.stamina}⚡`, "#fef08a");
    saveState();
    updateHUD();
    showToast(`🌿 Memungut ${item.name}! (+${item.gold}G & +${item.stamina} Stamina)`);
    return true;
  }

  function drawForageList(list, timeSec) {
    if (!Array.isArray(list) || list.length === 0) return;
    for (const f of list) {
      const wx = (f.x + 0.5) * TILE;
      const wy = (f.y + 0.5) * TILE;
      const bob = Math.sin(timeSec * 3.2 + f.x + f.y) * 2.5;
      const glowA = 0.22 + 0.2 * Math.sin(timeSec * 4 + f.x);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath();
      ctx.ellipse(wx, wy + 12, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(254, 240, 138, ${glowA.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(wx, wy + bob, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(f.icon, wx, wy + bob);
    }
    ctx.textBaseline = "alphabetic";
  }

  // Gambar item forage harian di Kebun
  const _v14OrigDrawBuildings = drawBuildings;
  drawBuildings = function (timeSec) {
    _v14OrigDrawBuildings(timeSec);
    if (currentZone === "farm" && state.forage) {
      drawForageList(state.forage.farm, timeSec);
    }
  };

  // Gambar item forage harian di Desa Lembah
  const _v14OrigRenderVillage = zoneHooks.renderVillage;
  zoneHooks.renderVillage = function (timeSec) {
    _v14OrigRenderVillage(timeSec);
    if (state.forage) {
      drawForageList(state.forage.village, timeSec);
    }
  };

  // Klik item forage langsung pungut
  const _v14OrigInteract = interactTile;
  interactTile = function (tx, ty) {
    if (!isSleeping && !activeModal && (currentZone === "farm" || currentZone === "village")) {
      const list = state.forage && state.forage[currentZone];
      if (Array.isArray(list)) {
        const idx = list.findIndex((f) => f.x === tx && f.y === ty);
        if (idx >= 0) {
          collectForageAt(currentZone, idx);
          return;
        }
      }
    }
    _v14OrigInteract(tx, ty);
  };

  // Jalan melewati item forage -> otomatis terpungut!
  const _v14OrigUpdate = update;
  update = function (dt) {
    _v14OrigUpdate(dt);
    if (isSleeping || activeModal) return;
    if (currentZone === "farm" || currentZone === "village") {
      const list = state.forage && state.forage[currentZone];
      if (Array.isArray(list) && list.length > 0) {
        for (let i = list.length - 1; i >= 0; i--) {
          const fx = (list[i].x + 0.5) * TILE;
          const fy = (list[i].y + 0.5) * TILE;
          if (Math.hypot(player.x - fx, player.y - fy) < 28) {
            collectForageAt(currentZone, i);
          }
        }
      }
    }
  };

  // Inisialisasi forage hari pertama bila belum ada
  spawnDailyForage(false);


  // =========================================================
  // PATCH V15: ATMOSFER, CUACA DINAMIS, KUNANG-KUNANG & AMBIENT AUDIO
  // =========================================================
  const WORLD_W_PX = 26 * TILE;
  const WORLD_H_PX = 18 * TILE;

  // 1. Partikel Atmosfer (Kunang-kunang malam, kelopak/daun musiman, kupu-kupu siang, cipratan hujan)
  const fireflies = Array.from({ length: 24 }, (_, i) => ({
    x: Math.random() * WORLD_W_PX,
    y: Math.random() * WORLD_H_PX,
    phase: Math.random() * Math.PI * 2,
    speedX: (Math.random() - 0.5) * 18,
    speedY: (Math.random() - 0.5) * 14,
    size: 2.2 + (i % 3) * 0.6,
  }));

  const seasonLeaves = Array.from({ length: 20 }, () => ({
    x: Math.random() * WORLD_W_PX,
    y: Math.random() * WORLD_H_PX,
    vx: 14 + Math.random() * 18,
    vy: 16 + Math.random() * 20,
    sway: Math.random() * Math.PI * 2,
    size: 3 + Math.random() * 2.5,
  }));

  const butterflies = Array.from({ length: 5 }, (_, i) => ({
    x: (4 + i * 4) * TILE,
    y: (5 + (i % 3) * 3) * TILE,
    phase: Math.random() * Math.PI * 2,
    dir: i % 2 === 0 ? 1 : -1,
    color: i % 2 === 0 ? "#fde047" : "#f9a8d4",
  }));

  const rainSplashes = Array.from({ length: 16 }, () => ({
    x: Math.random() * WORLD_W_PX,
    y: Math.random() * WORLD_H_PX,
    t: Math.random(),
  }));

  // 2. Web Audio Ambient Synthesizer (Hujan, Air Mancur, Jangkrik Malam)
  const AmbientAudio = (() => {
    let ac = null;
    let rainGain = null;
    let waterGain = null;
    let cricketTimer = 0;
    let unlocked = false;
    let muted = false;

    function ensureCtx() {
      if (ac) return ac;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ac = new AudioCtx();

      // Pink-ish noise buffer untuk suara hujan & air mancur
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.35;
      }

      // Layer Hujan (Low-pass lembut)
      const rainSrc = ac.createBufferSource();
      rainSrc.buffer = buf;
      rainSrc.loop = true;
      const rainFilter = ac.createBiquadFilter();
      rainFilter.type = "bandpass";
      rainFilter.frequency.value = 1150;
      rainFilter.Q.value = 0.7;
      rainGain = ac.createGain();
      rainGain.gain.value = 0;
      rainSrc.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(ac.destination);
      rainSrc.start();

      // Layer Air Mancur (High shimmer lembut)
      const waterSrc = ac.createBufferSource();
      waterSrc.buffer = buf;
      waterSrc.loop = true;
      const waterFilter = ac.createBiquadFilter();
      waterFilter.type = "bandpass";
      waterFilter.frequency.value = 1900;
      waterFilter.Q.value = 1.2;
      waterGain = ac.createGain();
      waterGain.gain.value = 0;
      waterSrc.connect(waterFilter);
      waterFilter.connect(waterGain);
      waterGain.connect(ac.destination);
      waterSrc.start();

      return ac;
    }

    function playCricketChirp() {
      if (!ac || muted || ac.state !== "running") return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(3850 + Math.random() * 250, now);
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.012, now + 0.02);
      g.gain.linearRampToValueAtTime(0, now + 0.08);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    function unlock() {
      if (unlocked) return;
      unlocked = true;
      const c = ensureCtx();
      if (c && c.state === "suspended") c.resume().catch(() => {});
    }

    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });

    const btnMuteEl = document.getElementById("btn-mute");
    if (btnMuteEl) {
      btnMuteEl.addEventListener("click", () => {
        muted = btnMuteEl.textContent === "🔇";
      });
    }

    function update(dt) {
      if (!unlocked || !ac || !rainGain || !waterGain) return;
      if (muted || currentZone === "mine" || currentZone === "home") {
        rainGain.gain.setTargetAtTime(0, ac.currentTime, 0.25);
        waterGain.gain.setTargetAtTime(0, ac.currentTime, 0.25);
        return;
      }

      // Hujan saat cuaca rain di luar ruangan
      const rainTarget = state.weather === "rain" ? 0.14 : 0;
      rainGain.gain.setTargetAtTime(rainTarget, ac.currentTime, 0.35);

      // Air mancur lembut saat dekat alun-alun Desa Lembah
      let waterTarget = 0;
      if (currentZone === "village" && state.weather !== "rain") {
        const dist = Math.hypot(player.x - 12.5 * TILE, player.y - 8.5 * TILE);
        if (dist < 6.5 * TILE) {
          waterTarget = Math.max(0, (1 - dist / (6.5 * TILE)) * 0.12);
        }
      }
      waterGain.gain.setTargetAtTime(waterTarget, ac.currentTime, 0.25);

      // Jangkrik halus di malam cerah
      if (state.weather !== "rain" && state.minutes >= 18.5 * 60) {
        cricketTimer -= dt;
        if (cricketTimer <= 0) {
          cricketTimer = 2.8 + Math.random() * 3.5;
          playCricketChirp();
        }
      }
    }

    return { update };
  })();

  // 3. Update & Render Efek Atmosfer
  const _v15OrigUpdate = update;
  update = function (dt) {
    _v15OrigUpdate(dt);
    AmbientAudio.update(dt);

    if (currentZone === "mine" || currentZone === "home") return;

    // Gerak kunang-kunang
    for (const f of fireflies) {
      f.phase += dt * 3.1;
      f.x += (f.speedX + Math.sin(f.phase * 0.7) * 8) * dt;
      f.y += (f.speedY + Math.cos(f.phase * 0.5) * 8) * dt;
      if (f.x < 0) f.x = WORLD_W_PX;
      if (f.x > WORLD_W_PX) f.x = 0;
      if (f.y < 0) f.y = WORLD_H_PX;
      if (f.y > WORLD_H_PX) f.y = 0;
    }

    // Gerak kelopak bunga / daun musiman
    for (const l of seasonLeaves) {
      l.sway += dt * 2.4;
      l.x += (l.vx + Math.sin(l.sway) * 14) * dt;
      l.y += l.vy * dt;
      if (l.y > WORLD_H_PX + 10) {
        l.y = -10;
        l.x = Math.random() * WORLD_W_PX;
      }
      if (l.x > WORLD_W_PX + 10) l.x = -10;
    }

    // Gerak kupu-kupu siang cerah
    for (const b of butterflies) {
      b.phase += dt * 9;
      b.x += Math.cos(b.phase * 0.12) * 24 * dt * b.dir;
      b.y += Math.sin(b.phase * 0.19) * 16 * dt;
      if (b.x < TILE * 2 || b.x > WORLD_W_PX - TILE * 2) b.dir *= -1;
      b.y = Math.max(TILE * 2, Math.min(WORLD_H_PX - TILE * 2, b.y));
    }

    // Cipratan hujan di tanah
    if (state.weather === "rain") {
      for (const s of rainSplashes) {
        s.t += dt * 2.4;
        if (s.t >= 1) {
          s.t = 0;
          s.x = Math.random() * WORLD_W_PX;
          s.y = Math.random() * WORLD_H_PX;
        }
      }
    }
  };

  const _v15OrigDrawFX = drawFXAndLighting;
  drawFXAndLighting = function (timeSec = 0) {
    _v15OrigDrawFX(timeSec);
    if (currentZone === "mine" || currentZone === "home") return;

    const { season } = getSeasonInfo();
    const isEvening = state.minutes >= 17.5 * 60;
    const isSunnyDay = state.weather !== "rain" && !isEvening;

    // A. Kelopak Bunga / Daun Musiman (Selalu lembut di Kebun & Desa saat cerah)
    if (state.weather !== "rain") {
      const leafColor = season.id === "spring" ? "rgba(249,168,212,0.72)"
        : season.id === "autumn" ? "rgba(249,115,22,0.72)"
        : "rgba(254,240,138,0.48)";
      ctx.fillStyle = leafColor;
      for (const l of seasonLeaves) {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(Math.sin(l.sway) * 0.7);
        ctx.fillRect(-l.size / 2, -l.size / 3, l.size, l.size * 0.65);
        ctx.restore();
      }
    }

    // B. Kupu-kupu Siang Cerah (Spring/Summer)
    if (isSunnyDay && (season.id === "spring" || season.id === "summer")) {
      for (const b of butterflies) {
        const wing = Math.abs(Math.sin(b.phase)) * 4 + 1;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x - wing, b.y - 2, wing, 4);
        ctx.fillRect(b.x + 1, b.y - 2, wing, 4);
      }
    }

    // C. Cipratan Riak Hujan & Lapisan Mendung Halus
    if (state.weather === "rain") {
      for (const s of rainSplashes) {
        const alpha = (1 - s.t) * 0.55;
        ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, 2 + s.t * 8, 1 + s.t * 3.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // D. Kunang-kunang Malam Cerah
    if (isEvening && state.weather !== "rain") {
      for (const f of fireflies) {
        const glow = 0.25 + 0.75 * Math.max(0, Math.sin(f.phase));
        ctx.fillStyle = `rgba(190, 242, 100, ${(glow * 0.28).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(254, 249, 195, ${(glow * 0.95).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // E. Kilau Air Kolam di Kebun
    if (currentZone === "farm" && state.weather !== "rain") {
      for (let i = 0; i < 4; i++) {
        const gl = Math.max(0, Math.sin(timeSec * 2.8 + i * 1.9));
        if (gl > 0.5) {
          const px = (POND.x1 + 0.4 + (i * 0.65) % 2.4) * TILE;
          const py = (POND.y1 + 0.5 + (i * 0.85) % 1.8) * TILE;
          ctx.fillStyle = `rgba(255,255,255,${((gl - 0.5) * 1.4).toFixed(2)})`;
          ctx.fillRect(px, py, 3, 2);
        }
      }
    }
  };


  // =========================================================
  // PATCH V16: INTERIOR RUMAH (MASUK RUMAH, DEKORASI & KASUR GANTI HARI)
  // =========================================================
  let lateNightWarnedDay = 0;

  const HOME_COLS = 12;
  const HOME_ROWS = 10;
  const HOME_DOOR = { x1: 5, x2: 6, y: 9 };
  const HOME_BED = { x1: 1, x2: 2, y1: 2, y2: 4 };
  const HOME_STOVE = { x: 8, y: 2 };
  const HOME_FRIDGE = { x: 10, y: 2 };
  const HOME_FIREPLACE = { x1: 5, x2: 6, y: 1 };
  const HOME_BOOKSHELF = { x: 3, y: 1 };
  const HOME_TABLE = { x1: 7, x2: 9, y1: 5, y2: 6 };
  const HOME_PLANTS = [{ x: 1, y: 7 }, { x: 10, y: 7 }];

  function enterHome() {
    closeModals();
    setBuildMode(null);
    currentZone = "home";
    zoneTransitionCooldown = 0.7;
    player.x = 6.0 * TILE;
    player.y = 8.1 * TILE;
    player.facing = "up";
    cam.x = 0;
    cam.y = 0;
    AudioFX.plant();
    showToast("🏠 Selamat datang di rumah! Klik 🛏️ Kasur untuk tidur & ganti hari.");
  }

  function leaveHome() {
    currentZone = "farm";
    zoneTransitionCooldown = 0.7;
    player.x = (HOUSE.doorX + 0.5) * TILE;
    player.y = (HOUSE.doorY + 1.35) * TILE;
    player.facing = "down";
    AudioFX.plant();
    showToast("🌾 Keluar ke kebun!");
  }

  function isSolidHome(tx, ty) {
    if (tx < 0 || tx >= HOME_COLS || ty < 0 || ty >= HOME_ROWS) return true;
    // Pintu keluar bawah
    if ((tx === HOME_DOOR.x1 || tx === HOME_DOOR.x2) && ty === HOME_DOOR.y) return false;
    // Dinding keliling
    if (tx === 0 || tx === HOME_COLS - 1 || ty <= 1 || ty === HOME_ROWS - 1) return true;
    // Furnitur padat
    if (inRect(tx, ty, HOME_BED)) return true;
    if (tx === HOME_STOVE.x && ty === HOME_STOVE.y) return true;
    if (tx === HOME_FRIDGE.x && ty === HOME_FRIDGE.y) return true;
    if (inRect(tx, ty, HOME_TABLE)) return true;
    if (HOME_PLANTS.some((p) => p.x === tx && p.y === ty)) return true;
    return false;
  }

  // Override isSolidTile untuk mendukung zona home & pintu masuk rumah di kebun
  const _v16OrigIsSolid = isSolidTile;
  isSolidTile = function (tx, ty) {
    if (currentZone === "home") return isSolidHome(tx, ty);
    if (currentZone === "farm" && tx === HOUSE.doorX && ty === HOUSE.doorY) return false;
    return _v16OrigIsSolid(tx, ty);
  };

  // Override interactTile untuk furnitur dalam rumah
  const _v16OrigInteract = interactTile;
  interactTile = function (tx, ty) {
    if (isSleeping || activeModal) return;
    if (currentZone === "home") {
      if ((tx === HOME_DOOR.x1 || tx === HOME_DOOR.x2) && ty >= HOME_DOOR.y - 1) {
        leaveHome();
        return;
      }
      if (inRect(tx, ty, HOME_BED) || (tx >= 1 && tx <= 3 && ty >= 2 && ty <= 4)) {
        openDialogue("🛏️ Kasur Nyaman", "Mau tidur sekarang untuk berganti ke hari berikutnya? HP & Stamina akan pulih penuh.", [
          {
            label: "🌙 Tidur & Ganti Hari",
            cls: "green",
            onClick: () => {
              closeModals();
              startSleep("Tidur nyenyak di kasur...");
            },
          },
          { label: "Belum, masih mau aktivitas", onClick: closeModals },
        ]);
        return;
      }
      if (tx === HOME_STOVE.x && ty === HOME_STOVE.y) {
        openCookModal();
        return;
      }
      if (tx === HOME_FRIDGE.x && ty === HOME_FRIDGE.y) {
        openCookModal();
        return;
      }
      if (tx >= HOME_FIREPLACE.x1 && tx <= HOME_FIREPLACE.x2 && ty <= 2) {
        AudioFX.cookStart();
        spawnParticles(6 * TILE, 2 * TILE, "#fb923c", 10);
        showToast("🔥 Perapian hangat sekali... cocok untuk melepas penat!");
        return;
      }
      if (tx === HOME_BOOKSHELF.x && ty <= 2) {
        const { season, isFestival } = getSeasonInfo();
        openDialogue("📚 Rak Buku Lembah",
          `Tips Hari Ini:
• Musim: ${season.name}${isFestival ? ` (${season.festivalName}!)` : ""}
• Cuaca sekarang: ${state.weather === "rain" ? "🌧️ Hujan (tanaman otomatis tersiram!)" : "☀️ Cerah"}
• Ganti hari hanya terjadi saat kamu tidur di 🛏️ Kasur.`,
          [{ label: "Tutup", onClick: closeModals }]
        );
        return;
      }
      if (inRect(tx, ty, HOME_TABLE)) {
        showToast("☕ Meja makan kayu yang hangat dengan secangkir teh.");
        return;
      }
      return;
    }
    _v16OrigInteract(tx, ty);
  };

  // Auto-masuk rumah dari kebun & auto-keluar dari pintu bawah dalam rumah
  const _v16OrigUpdate = update;
  update = function (dt) {
    _v16OrigUpdate(dt);
    if (isSleeping || activeModal || zoneTransitionCooldown > 0) return;

    const ptx = Math.floor(player.x / TILE);
    const pty = Math.floor(player.y / TILE);

    if (currentZone === "farm" && ptx === HOUSE.doorX && pty === HOUSE.doorY && player.facing === "up") {
      enterHome();
      return;
    }
    if (currentZone === "home" && (ptx === HOME_DOOR.x1 || ptx === HOME_DOOR.x2) && player.y >= (HOME_DOOR.y - 0.15) * TILE) {
      leaveHome();
      return;
    }
  };

  // Pastikan setelah bangun tidur di hari berikutnya, pemain bangun di samping kasur di dalam rumah!
  const _v16OrigStartSleep = startSleep;
  startSleep = function (reason) {
    const prevDay = state.day;
    _v16OrigStartSleep(reason);
    if (state.day > prevDay) {
      currentZone = "home";
      player.x = 3.5 * TILE;
      player.y = 3.5 * TILE;
      player.facing = "right";
      cam.x = 0;
      cam.y = 0;
    }
  };

  // Renderer Interior Rumah Hangat & Cozy
  zoneHooks.renderHome = function (timeSec) {
    const hw = HOME_COLS * TILE;
    const hh = HOME_ROWS * TILE;

    // 1. Latar luar gelap hangat agar interior terasa seperti ruangan kabin
    ctx.fillStyle = "#1c1410";
    ctx.fillRect(-600, -600, hw + 1200, hh + 1200);

    // 2. Lantai papan kayu hangat
    for (let y = 2; y < HOME_ROWS - 1; y++) {
      for (let x = 1; x < HOME_COLS - 1; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#b07d4b" : "#a37041";
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
        ctx.strokeStyle = "rgba(68, 40, 20, 0.22)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x * TILE, y * TILE, TILE, TILE);
      }
    }

    // 3. Dinding kayu & bingkai atas
    ctx.fillStyle = "#6e472b";
    ctx.fillRect(0, 0, hw, 2 * TILE);
    ctx.fillStyle = "#e8d5b7"; // wallpaper krem lembut
    ctx.fillRect(TILE, 14, hw - 2 * TILE, 2 * TILE - 22);
    // List bawah dinding (wainscoting)
    ctx.fillStyle = "#7c5233";
    ctx.fillRect(TILE, 2 * TILE - 24, hw - 2 * TILE, 24);
    // Bingkai samping & bawah
    ctx.fillStyle = "#4d301d";
    ctx.fillRect(0, 0, TILE, hh);
    ctx.fillRect(hw - TILE, 0, TILE, hh);
    ctx.fillRect(0, hh - TILE, hw, TILE);

    // 4. Keset pintu keluar bawah
    ctx.fillStyle = "#9a3412";
    ctx.fillRect(HOME_DOOR.x1 * TILE + 4, (HOME_DOOR.y - 0.15) * TILE, 2 * TILE - 8, TILE * 0.72);
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 2;
    ctx.strokeRect(HOME_DOOR.x1 * TILE + 8, (HOME_DOOR.y - 0.15) * TILE + 4, 2 * TILE - 16, TILE * 0.72 - 8);
    drawWorldLabel(6 * TILE, (HOME_DOOR.y - 0.45) * TILE, "🚪 KELUAR", "rgba(76, 48, 29, 0.92)");

    // 5. Karpet tenun di tengah ruangan
    ctx.fillStyle = "#881337";
    ctx.fillRect(3.2 * TILE, 4.4 * TILE, 3.3 * TILE, 3.0 * TILE);
    ctx.fillStyle = "#be123c";
    ctx.fillRect(3.45 * TILE, 4.65 * TILE, 2.8 * TILE, 2.5 * TILE);
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 2;
    ctx.strokeRect(3.55 * TILE, 4.75 * TILE, 2.6 * TILE, 2.3 * TILE);

    // 6. Jendela (bereaksi terhadap waktu & hujan!)
    const isNight = state.minutes >= 18 * 60;
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(1.5 * TILE, 22, 1.2 * TILE, 46);
    ctx.fillStyle = state.weather === "rain" ? "#475569" : isNight ? "#1e293b" : "#7dd3fc";
    ctx.fillRect(1.5 * TILE + 5, 27, 1.2 * TILE - 10, 36);
    ctx.strokeStyle = "#e8d5b7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2.1 * TILE, 27);
    ctx.lineTo(2.1 * TILE, 63);
    ctx.moveTo(1.5 * TILE + 5, 45);
    ctx.lineTo(2.7 * TILE - 5, 45);
    ctx.stroke();

    // 7. Rak Buku
    const bx = HOME_BOOKSHELF.x * TILE;
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(bx + 2, 16, TILE - 4, 2 * TILE - 20);
    const bookColors = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7"];
    for (let row = 0; row < 3; row++) {
      const ry = 24 + row * 22;
      ctx.fillStyle = "#3f2715";
      ctx.fillRect(bx + 6, ry, TILE - 12, 16);
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = bookColors[(row + b) % bookColors.length];
        ctx.fillRect(bx + 8 + b * 8, ry + 3, 6, 12);
      }
    }
    drawWorldLabel(bx + 24, 12, "📚 BUKU", "rgba(76,48,29,0.88)");

    // 8. Perapian Batu dengan Api Menyala
    const fpx = HOME_FIREPLACE.x1 * TILE;
    ctx.fillStyle = "#64748b";
    ctx.fillRect(fpx + 6, 14, 2 * TILE - 12, 2 * TILE - 14);
    ctx.fillStyle = "#334155";
    ctx.fillRect(fpx + 20, 42, 2 * TILE - 40, 44);
    // Api animasi
    const flicker = Math.sin(timeSec * 12) * 3;
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.arc(fpx + TILE, 72, 15 + flicker * 0.4, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(fpx + TILE, 74, 8 + flicker * 0.3, Math.PI, 0);
    ctx.fill();
    // Cahaya hangat perapian di lantai
    const glowA = 0.14 + 0.05 * Math.sin(timeSec * 9);
    ctx.fillStyle = `rgba(251, 146, 60, ${glowA.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(fpx + TILE, 2.4 * TILE, 58, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // 9. Kompor / Dapur & Kulkas
    const sx = HOME_STOVE.x * TILE;
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(sx + 2, 1.5 * TILE, TILE - 4, TILE * 1.15);
    ctx.fillStyle = "#334155";
    ctx.fillRect(sx + 8, 1.65 * TILE, 14, 14);
    ctx.fillRect(sx + 26, 1.65 * TILE, 14, 14);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(sx + 8, 2.05 * TILE, TILE - 16, 18);
    drawWorldLabel(sx + 24, 1.28 * TILE, "🍳 DAPUR", "rgba(51,65,85,0.92)");

    const fx = HOME_FRIDGE.x * TILE;
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(fx + 6, 1.15 * TILE, TILE - 12, TILE * 1.45);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(fx + 6, 1.15 * TILE, TILE - 12, TILE * 1.45);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(fx + 10, 1.8 * TILE, 4, 12);

    // 10. Kasur Nyaman (Ganti Hari!)
    const bedX = HOME_BED.x1 * TILE;
    const bedY = HOME_BED.y1 * TILE;
    const bedW = 2 * TILE;
    const bedH = 3 * TILE;
    ctx.fillStyle = "#5c3a21"; // Rangka kayu
    ctx.fillRect(bedX + 2, bedY + 4, bedW - 4, bedH - 8);
    ctx.fillStyle = "#fef9c3"; // Sprei & bantal
    ctx.fillRect(bedX + 8, bedY + 12, bedW - 16, 36);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(bedX + 14, bedY + 16, 28, 20);
    ctx.fillRect(bedX + 50, bedY + 16, 28, 20);
    ctx.fillStyle = "#dc2626"; // Selimut merah hangat
    ctx.fillRect(bedX + 8, bedY + 46, bedW - 16, bedH - 60);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(bedX + 12, bedY + 50, bedW - 24, 16);
    drawWorldLabel(bedX + bedW / 2, bedY - 6, "🛏️ KASUR (GANTI HARI)", "rgba(185,28,28,0.94)");

    // 11. Meja Makan & Teh Hangat
    const tx = HOME_TABLE.x1 * TILE;
    const ty = HOME_TABLE.y1 * TILE;
    const tw = 3 * TILE;
    const th = 2 * TILE;
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.fillRect(tx + 8, ty + 14, tw - 12, th - 14);
    ctx.fillStyle = "#7c4d2b";
    ctx.fillRect(tx + 6, ty + 6, tw - 12, th - 16);
    ctx.fillStyle = "#fef3c7"; // Taplak meja kecil
    ctx.fillRect(tx + 24, ty + 14, tw - 48, th - 32);
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🍵", tx + tw / 2 - 14, ty + th / 2 + 2);
    ctx.fillText("🥖", tx + tw / 2 + 16, ty + th / 2 + 2);

    // 12. Tanaman Pot Dekoratif
    for (const pl of HOME_PLANTS) {
      const px = pl.x * TILE + 24;
      const py = pl.y * TILE + 28;
      ctx.fillStyle = "#c2410c";
      ctx.fillRect(px - 11, py - 2, 22, 16);
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.arc(px, py - 10, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(px - 4, py - 14, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTargetCursor();
    drawPlayer();
    // Vignette hangat lembut saat malam di dalam rumah
    if (isNight) {
      ctx.fillStyle = "rgba(25, 18, 12, 0.16)";
      ctx.fillRect(0, 0, hw, hh);
    }
  };

  // Start Game Loop
  updateHUD();
  renderHotbar();
  showToast("Selamat datang di Harvest Valley v4! Cek ⚔️ Gua Tambang, 🏗️ Bangun Desa, 🍳 Dapur & 🏆 Lomba!");

  let lastTime = performance.now();
  // =========================================================
  // PATCH V6: BGM MANAGER (KEBUN vs DUNGEON — CC0 ROYALTY-FREE)
  // Farm: "Town Theme RPG" by cynicmusic (CC0, OpenGameArt)
  // Dungeon: "Crystal Cave (song18)" by cynicmusic (CC0, OpenGameArt)
  // =========================================================
  const BGMManager = (() => {
    const tracks = {
      farm: new Audio("assets/bgm_farm.mp3"),
      mine: new Audio("assets/bgm_dungeon.mp3"),
    };
    tracks.farm.loop = true;
    tracks.mine.loop = true;
    tracks.farm.volume = 0.28;
    tracks.mine.volume = 0.30;

    let enabled = true;
    let masterMuted = false;
    let unlocked = false;
    let activeKey = null;

    function sync(zone) {
      const target = zone === "mine" ? "mine" : "farm";
      if (!unlocked || !enabled || masterMuted) {
        tracks.farm.pause();
        tracks.mine.pause();
        activeKey = null;
        return;
      }
      if (activeKey === target && !tracks[target].paused) return;
      const other = target === "mine" ? "farm" : "mine";
      tracks[other].pause();
      tracks[other].currentTime = 0;
      activeKey = target;
      tracks[target].play().catch(() => {});
    }

    function unlock() {
      if (unlocked) return;
      unlocked = true;
      sync(currentZone);
    }

    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });

    const btnBgm = document.getElementById("btn-bgm");
    if (btnBgm) {
      btnBgm.addEventListener("click", () => {
        enabled = !enabled;
        btnBgm.textContent = enabled ? "🎵" : "🔇";
        btnBgm.style.opacity = enabled ? "1" : "0.55";
        sync(currentZone);
        showToast(enabled ? "🎵 Musik latar (BGM) aktif" : "🔇 Musik latar (BGM) dimatikan");
      });
    }

    const btnMuteEl = document.getElementById("btn-mute");
    if (btnMuteEl) {
      btnMuteEl.addEventListener("click", () => {
        masterMuted = btnMuteEl.textContent === "🔇";
        sync(currentZone);
      });
    }

    return { sync };
  })();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    tickCooking(dt);
    BGMManager.sync(currentZone);
    update(dt);
    render(now / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
