(() => {
  "use strict";

  // =========================
  // 1. KONFIGURASI & KONSTANTA
  // =========================
  const SAVE_KEY = "harvest_rpg1_dev_v2";
  const TILE = 48;
  const COLS = 16;
  const ROWS = 12;
  const MAX_WATER = 12;
  const MAX_STAMINA = 100;

  // Area Lahan Kebun (8x5 = 40 petak)
  const FARM = { x1: 3, x2: 10, y1: 5, y2: 9 };
  // Objek Dunia
  const HOUSE = { x1: 1, x2: 4, y1: 1, y2: 3, doorX: 2, doorY: 3 };
  const BIN = { x: 5, y: 3 };
  const SHOP = { x1: 11, x2: 13, y1: 1, y2: 3 };
  const POND = { x1: 12, x2: 14, y1: 8, y2: 10 };

  const CROPS = {
    turnip: {
      id: "turnip",
      name: "Lobak",
      icon: "🥕",
      cost: 15,
      sell: 38,
      days: 2,
      regrow: false,
      color: "#f97316",
    },
    corn: {
      id: "corn",
      name: "Jagung",
      icon: "🌽",
      cost: 35,
      sell: 95,
      days: 4,
      regrow: false,
      color: "#facc15",
    },
    strawberry: {
      id: "strawberry",
      name: "Stroberi",
      icon: "🍓",
      cost: 65,
      sell: 80,
      days: 5,
      regrow: true, // Panen lagi tiap 2 hari!
      color: "#ef4444",
    },
    pumpkin: {
      id: "pumpkin",
      name: "Labu Emas",
      icon: "🎃",
      cost: 100,
      sell: 280,
      days: 6,
      regrow: false,
      color: "#fb923c",
    },
  };

  const HOTBAR_ITEMS = [
    { id: "hoe", label: "Cangkul", icon: "⛏️" },
    { id: "water", label: "Siram", icon: "🚿" },
    { id: "seed-turnip", label: "Lobak", icon: "🥕", seed: "turnip" },
    { id: "seed-corn", label: "Jagung", icon: "🌽", seed: "corn" },
    { id: "seed-strawberry", label: "Stroberi", icon: "🍓", seed: "strawberry" },
    { id: "seed-pumpkin", label: "Labu", icon: "🎃", seed: "pumpkin" },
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

    function tone(freq, dur = 0.08, type = "triangle", vol = 0.08, slideTo = null) {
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
      isMuted: () => muted,
      toggleMute: () => { muted = !muted; return muted; },
      hoe: () => tone(190, 0.08, "square", 0.06, 95),
      water: () => {
        tone(520, 0.07, "sine", 0.06, 760);
        setTimeout(() => tone(640, 0.08, "sine", 0.05, 420), 40);
      },
      plant: () => tone(360, 0.07, "triangle", 0.07, 480),
      harvest: () => {
        tone(523, 0.07, "triangle", 0.08);
        setTimeout(() => tone(659, 0.08, "triangle", 0.08), 55);
        setTimeout(() => tone(784, 0.11, "triangle", 0.08), 110);
      },
      coin: () => {
        tone(987, 0.06, "square", 0.05);
        setTimeout(() => tone(1318, 0.14, "square", 0.05), 60);
      },
      error: () => tone(160, 0.12, "sawtooth", 0.05, 110),
      sleep: () => {
        [523, 440, 392, 330].forEach((n, i) => {
          setTimeout(() => tone(n, 0.18, "sine", 0.06), i * 110);
        });
      },
    };
  })();

  // =========================
  // 3. STATE & PERSISTENCE
  // =========================
  function createFarmData() {
    const farm = {};
    for (let y = FARM.y1; y <= FARM.y2; y++) {
      for (let x = FARM.x1; x <= FARM.x2; x++) {
        farm[`${x},${y}`] = { tilled: false, watered: false, crop: null, growth: 0 };
      }
    }
    return farm;
  }

  function defaultState() {
    return {
      day: 1,
      minutes: 360, // 06:00
      weather: "sunny", // "sunny" | "rain"
      gold: 150,
      stamina: MAX_STAMINA,
      water: MAX_WATER,
      seeds: { turnip: 4, corn: 1, strawberry: 0, pumpkin: 0 },
      basket: { turnip: 0, corn: 0, strawberry: 0, pumpkin: 0 },
      farm: createFarmData(),
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  function saveState() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  }

  // =========================
  // 4. PLAYER, PARTIKEL & INPUT
  // =========================
  const player = {
    x: 2.5 * TILE,
    y: 4.4 * TILE,
    speed: 175,
    facing: "down",
    walkTimer: 0,
    swingTimer: 0,
    moving: false,
  };

  let activeToolIndex = 0;
  let isSleeping = false;
  let shopOpen = false;
  let toastTimer = 0;

  const keys = {};
  const touchDir = { up: false, down: false, left: false, right: false };
  const particles = [];
  const floatingTexts = [];
  const raindrops = Array.from({ length: 70 }, () => ({
    x: Math.random() * COLS * TILE,
    y: Math.random() * ROWS * TILE,
    len: 10 + Math.random() * 8,
    speed: 380 + Math.random() * 140,
  }));

  // =========================
  // 5. DOM REFERENCES
  // =========================
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const uiDay = document.getElementById("ui-day");
  const uiTime = document.getElementById("ui-time");
  const uiWeather = document.getElementById("ui-weather");
  const uiGold = document.getElementById("ui-gold");
  const uiBasket = document.getElementById("ui-basket");
  const uiStaminaBar = document.getElementById("ui-stamina-bar");
  const uiStaminaText = document.getElementById("ui-stamina-text");
  const uiWaterBar = document.getElementById("ui-water-bar");
  const uiWaterText = document.getElementById("ui-water-text");
  const hotbarEl = document.getElementById("hotbar");
  const toastEl = document.getElementById("toast");
  const fadeOverlay = document.getElementById("fade-overlay");
  const fadeTitle = document.getElementById("fade-title");
  const fadeSub = document.getElementById("fade-sub");
  const shopModal = document.getElementById("shop-modal");
  const shopList = document.getElementById("shop-list");

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    toastTimer = 2.6;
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
    floatingTexts.push({ x: wx, y: wy, text, color, life: 1.0, maxLife: 1.0 });
  }

  // =========================
  // 6. COLLISION & WORLD HELPER
  // =========================
  function inRect(tx, ty, rect) {
    return tx >= rect.x1 && tx <= rect.x2 && ty >= rect.y1 && ty <= rect.y2;
  }

  function isSolidTile(tx, ty) {
    if (tx <= 0 || tx >= COLS - 1 || ty <= 0 || ty >= ROWS - 1) return true;
    if (inRect(tx, ty, HOUSE)) return true;
    if (tx === BIN.x && ty === BIN.y) return true;
    if (inRect(tx, ty, SHOP)) return true;
    if (inRect(tx, ty, POND)) return true;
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

  // =========================
  // 7. INTERAKSI GAMEPLAY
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

  function interactTile(tx, ty) {
    if (isSleeping || shopOpen) return;

    player.swingTimer = 0.18;
    const wx = (tx + 0.5) * TILE;
    const wy = (ty + 0.5) * TILE;

    // 1. Pintu Rumah -> Tidur
    if (tx === HOUSE.doorX && ty === HOUSE.doorY) {
      startSleep("Tidur nyenyak di rumah...");
      return;
    }

    // 2. Shipping Bin -> Jual hasil panen
    if (tx === BIN.x && ty === BIN.y) {
      let totalGold = 0;
      let totalQty = 0;
      for (const [id, qty] of Object.entries(state.basket)) {
        if (qty > 0) {
          totalGold += qty * CROPS[id].sell;
          totalQty += qty;
          state.basket[id] = 0;
        }
      }
      if (totalQty === 0) {
        AudioFX.error();
        showToast("Keranjang panen masih kosong!");
      } else {
        state.gold += totalGold;
        AudioFX.coin();
        spawnParticles(wx, wy, "#ffd866", 14);
        spawnText(wx, wy - 10, `+${totalGold}G`, "#ffd866");
        showToast(`Menjual ${totalQty} hasil panen seharga ${totalGold}G!`);
        saveState();
        updateHUD();
      }
      return;
    }

    // 3. Kios Pak Tani -> Buka Toko
    if (inRect(tx, ty, SHOP)) {
      openShop();
      return;
    }

    // 4. Kolam -> Isi Air
    if (inRect(tx, ty, POND)) {
      state.water = MAX_WATER;
      AudioFX.water();
      spawnParticles(wx, wy, "#60d5fa", 12);
      spawnText(wx, wy - 10, "Air Penuh!", "#60d5fa");
      saveState();
      updateHUD();
      return;
    }

    // 5. Lahan Kebun
    const key = `${tx},${ty}`;
    const plot = state.farm[key];
    if (!plot) return;

    // Quality of Life: Jika tanaman sudah siap panen, langsung panen dengan alat apapun
    if (plot.crop && plot.growth >= CROPS[plot.crop].days) {
      const crop = CROPS[plot.crop];
      state.basket[crop.id] = (state.basket[crop.id] || 0) + 1;
      AudioFX.harvest();
      spawnParticles(wx, wy, crop.color, 12);
      spawnText(wx, wy - 8, `+1 ${crop.name}`, "#a7f3d0");

      if (crop.regrow) {
        plot.growth = crop.days - 2; // Tumbuh ulang dalam 2 hari
        showToast(`Panen ${crop.name}! Akan berbuah lagi dalam 2 hari.`);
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
      if (plot.tilled) return;
      if (!useStamina(4)) return;
      plot.tilled = true;
      if (state.weather === "rain") plot.watered = true;
      AudioFX.hoe();
      spawnParticles(wx, wy, "#8b5a2b", 10);
      spawnText(wx, wy - 8, "-4⚡", "#fca5a5");
    } else if (tool.id === "water") {
      if (!plot.tilled) {
        showToast("Cangkul tanahnya dulu!");
        AudioFX.error();
        return;
      }
      if (plot.watered) return;
      if (state.water <= 0) {
        AudioFX.error();
        showToast("Air habis! Isi ulang di kolam kanan bawah.");
        return;
      }
      if (!useStamina(2)) return;
      state.water -= 1;
      plot.watered = true;
      AudioFX.water();
      spawnParticles(wx, wy, "#38bdf8", 10);
    } else if (tool.seed) {
      const crop = CROPS[tool.seed];
      if (!plot.tilled) {
        showToast("Cangkul tanahnya dulu sebelum menanam!");
        AudioFX.error();
        return;
      }
      if (plot.crop) {
        showToast("Petak ini sudah terisi tanaman.");
        return;
      }
      if ((state.seeds[crop.id] || 0) <= 0) {
        AudioFX.error();
        showToast(`Bibit ${crop.name} habis! Beli di Kios Pak Tani (kanan atas).`);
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
    state.stamina = MAX_STAMINA;
    state.weather = Math.random() < 0.28 ? "rain" : "sunny";

    // Pertumbuhan tanaman
    for (const plot of Object.values(state.farm)) {
      if (plot.crop && plot.watered) {
        plot.growth += 1;
      }
      plot.watered = state.weather === "rain" && plot.tilled;
    }

    // Reset posisi di depan rumah
    player.x = 2.5 * TILE;
    player.y = 4.4 * TILE;
    player.facing = "down";

    fadeTitle.textContent = `Hari ke-${state.day}`;
    fadeSub.textContent =
      state.weather === "rain"
        ? "🌧️ Hari ini hujan! Semua lahan otomatis tersiram."
        : `☀️ ${reason}`;
    fadeOverlay.classList.remove("hidden");

    saveState();
    updateHUD();

    setTimeout(() => {
      fadeOverlay.classList.add("hidden");
      isSleeping = false;
    }, 1500);
  }

  // =========================
  // 8. TOKO BIBIT UI
  // =========================
  function openShop() {
    shopOpen = true;
    renderShop();
    shopModal.classList.remove("hidden");
  }

  function closeShop() {
    shopOpen = false;
    shopModal.classList.add("hidden");
  }

  function renderShop() {
    shopList.innerHTML = "";
    Object.values(CROPS).forEach((crop) => {
      const row = document.createElement("div");
      row.className = "shop-item";
      const regrowTag = crop.regrow ? " • Panen Berulang!" : "";
      row.innerHTML = `
        <div class="shop-info">
          <strong>${crop.icon} Bibit ${crop.name} (Stok: ${state.seeds[crop.id] || 0})</strong>
          <small>Tumbuh ${crop.days} hari • Jual ${crop.sell}G${regrowTag}</small>
        </div>
        <button class="buy-btn" ${state.gold < crop.cost ? "disabled" : ""}>Beli ${crop.cost}G</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        if (state.gold < crop.cost) return;
        state.gold -= crop.cost;
        state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
        AudioFX.coin();
        saveState();
        updateHUD();
        renderHotbar();
        renderShop();
      });
      shopList.appendChild(row);
    });
  }

  // =========================
  // 9. HUD & HOTBAR RENDER
  // =========================
  function formatTime(mins) {
    const h = Math.floor(mins / 60);
    const m = Math.floor(mins % 60 / 10) * 10;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function updateHUD() {
    uiDay.textContent = state.day;
    uiTime.textContent = formatTime(state.minutes);
    uiWeather.textContent = state.weather === "rain" ? "🌧️ Hujan" : "☀️ Cerah";
    uiGold.textContent = state.gold;

    const totalBasket = Object.values(state.basket).reduce((a, b) => a + b, 0);
    uiBasket.textContent = totalBasket;

    uiStaminaBar.style.width = `${(state.stamina / MAX_STAMINA) * 100}%`;
    uiStaminaText.textContent = state.stamina;

    uiWaterBar.style.width = `${(state.water / MAX_WATER) * 100}%`;
    uiWaterText.textContent = `${state.water}/${MAX_WATER}`;
  }

  function renderHotbar() {
    hotbarEl.innerHTML = "";
    HOTBAR_ITEMS.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.className = `slot ${idx === activeToolIndex ? "active" : ""}`;
      const qtyHtml = item.seed ? `<span class="slot-qty">${state.seeds[item.seed] || 0}</span>` : "";
      btn.innerHTML = `
        <span class="slot-key">${idx + 1}</span>
        <span class="slot-icon">${item.icon}</span>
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
  // 10. SIMULATION LOOP (UPDATE)
  // =========================
  function update(dt) {
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toastEl.classList.add("hidden");
    }

    if (isSleeping || shopOpen) return;

    // Jam berjalan (5 menit in-game per 1 detik nyata)
    state.minutes += dt * 5;
    uiTime.textContent = formatTime(state.minutes);
    if (state.minutes >= 22 * 60) {
      startSleep("Sudah larut malam (22:00), kamu tertidur otomatis.");
      return;
    }

    // Gerakan Pemain
    let dx = 0;
    let dy = 0;
    if (keys["KeyW"] || keys["ArrowUp"] || touchDir.up) dy -= 1;
    if (keys["KeyS"] || keys["ArrowDown"] || touchDir.down) dy += 1;
    if (keys["KeyA"] || keys["ArrowLeft"] || touchDir.left) dx -= 1;
    if (keys["KeyD"] || keys["ArrowRight"] || touchDir.right) dx += 1;

    player.moving = dx !== 0 || dy !== 0;
    if (player.moving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      if (Math.abs(dx) > Math.abs(dy)) {
        player.facing = dx > 0 ? "right" : "left";
      } else {
        player.facing = dy > 0 ? "down" : "up";
      }

      const nx = player.x + dx * player.speed * dt;
      const ny = player.y + dy * player.speed * dt;
      if (canMoveTo(nx, player.y)) player.x = nx;
      if (canMoveTo(player.x, ny)) player.y = ny;

      player.walkTimer += dt * 10;
    } else {
      player.walkTimer = 0;
    }

    if (player.swingTimer > 0) player.swingTimer -= dt;

    // Update Partikel
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update Floating Text
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i];
      t.y -= 28 * dt;
      t.life -= dt;
      if (t.life <= 0) floatingTexts.splice(i, 1);
    }

    // Update Hujan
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
    }
  }

  // =========================
  // 11. CANVAS RENDERER
  // =========================
  function drawGrassAndBorder(timeSec) {
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const px = x * TILE;
        const py = y * TILE;
        ctx.fillStyle = (x + y) % 2 === 0 ? "#5c9449" : "#558a43";
        ctx.fillRect(px, py, TILE, TILE);

        // Tekstur rumput halus
        if ((x * 7 + y * 13) % 5 === 0) {
          ctx.fillStyle = "#6aa854";
          ctx.fillRect(px + 10, py + 14, 3, 6);
          ctx.fillRect(px + 15, py + 17, 3, 4);
        }

        // Pohon pembatas pinggir peta
        if (x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1) {
          ctx.fillStyle = "#3c2a1e";
          ctx.fillRect(px + 18, py + 26, 12, 16);
          ctx.fillStyle = "#2d5a27";
          ctx.beginPath();
          ctx.arc(px + 24, py + 20, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#3c7534";
          ctx.beginPath();
          ctx.arc(px + 20, py + 16, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Jalan setapak dari rumah ke kebun & kios
    ctx.fillStyle = "#c8a97e";
    ctx.fillRect(2 * TILE, 4 * TILE + 8, 11 * TILE, 32);
    ctx.fillRect(6 * TILE + 8, 4 * TILE + 8, 32, 1 * TILE);

    // Pagar dekoratif di sekitar lahan kebun
    ctx.fillStyle = "#8a5a32";
    const fx1 = FARM.x1 * TILE - 4;
    const fx2 = (FARM.x2 + 1) * TILE;
    const fy1 = FARM.y1 * TILE - 6;
    const fy2 = (FARM.y2 + 1) * TILE + 2;
    ctx.fillRect(fx1, fy1, 3 * TILE, 5);
    ctx.fillRect(fx1 + 4 * TILE + 8, fy1, 4 * TILE - 4, 5);
    ctx.fillRect(fx1, fy2, fx2 - fx1 + 4, 5);
    ctx.fillRect(fx1, fy1, 5, fy2 - fy1 + 5);
    ctx.fillRect(fx2, fy1, 5, fy2 - fy1 + 5);

    // Kolam air (dengan riak animasi)
    const px = POND.x1 * TILE;
    const py = POND.y1 * TILE;
    const pw = (POND.x2 - POND.x1 + 1) * TILE;
    const ph = (POND.y2 - POND.y1 + 1) * TILE;
    ctx.fillStyle = "#b8a078";
    ctx.beginPath();
    ctx.roundRect(px - 4, py - 4, pw + 8, ph + 8, 18);
    ctx.fill();
    ctx.fillStyle = "#2b82c9";
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    const ripple = Math.sin(timeSec * 3) * 4;
    ctx.beginPath();
    ctx.moveTo(px + 24 + ripple, py + 40);
    ctx.lineTo(px + 54 + ripple, py + 40);
    ctx.moveTo(px + 75 - ripple, py + 90);
    ctx.lineTo(px + 115 - ripple, py + 90);
    ctx.stroke();

    drawWorldLabel(px + pw / 2, py + ph - 10, "💧 ISI AIR");
  }

  function drawBuildings(timeSec) {
    // 1. Rumah
    const hx = HOUSE.x1 * TILE;
    const hy = HOUSE.y1 * TILE;
    const hw = 4 * TILE;
    const hh = 3 * TILE;

    // Dinding
    ctx.fillStyle = "#e8dcc4";
    ctx.fillRect(hx + 6, hy + 42, hw - 12, hh - 42);
    // Atap
    ctx.fillStyle = "#a63d33";
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy + 52);
    ctx.lineTo(hx + hw / 2, hy - 4);
    ctx.lineTo(hx + hw + 4, hy + 52);
    ctx.closePath();
    ctx.fill();
    // Pintu
    ctx.fillStyle = "#6b4226";
    ctx.fillRect(HOUSE.doorX * TILE + 8, HOUSE.doorY * TILE + 6, 32, 42);
    ctx.fillStyle = "#ffd866";
    ctx.fillRect(HOUSE.doorX * TILE + 32, HOUSE.doorY * TILE + 26, 4, 4);
    // Jendela (menyala kuning saat sore/malam)
    ctx.fillStyle = state.minutes >= 18 * 60 ? "#ffe066" : "#87ceeb";
    ctx.fillRect(hx + 114, hy + 72, 34, 28);
    ctx.strokeStyle = "#5c3a21";
    ctx.lineWidth = 3;
    ctx.strokeRect(hx + 114, hy + 72, 34, 28);

    drawWorldLabel(HOUSE.doorX * TILE + 24, HOUSE.doorY * TILE - 4, "🛏️ TIDUR");

    // 2. Shipping Bin
    const bx = BIN.x * TILE + 4;
    const by = BIN.y * TILE + 8;
    ctx.fillStyle = "#7a4a24";
    ctx.fillRect(bx, by, 40, 36);
    ctx.fillStyle = "#9c6234";
    ctx.fillRect(bx - 2, by - 4, 44, 12);
    ctx.fillStyle = "#ffd866";
    ctx.fillRect(bx + 16, by + 12, 8, 6);
    drawWorldLabel(BIN.x * TILE + 24, BIN.y * TILE - 2, "💰 JUAL");

    // 3. Kios Pak Tani
    const sx = SHOP.x1 * TILE;
    const sy = SHOP.y1 * TILE;
    const sw = 3 * TILE;
    ctx.fillStyle = "#7c502b";
    ctx.fillRect(sx + 8, sy + 48, sw - 16, 46);
    // Kanopi bergaris
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#d94f3d" : "#f7f3e8";
      ctx.fillRect(sx + i * 24, sy + 18, 24, 32);
    }
    // NPC Pak Tani (bernafas/bobbing)
    const npcBob = Math.sin(timeSec * 3) * 1.5;
    const nx = (SHOP.x1 + 1.5) * TILE;
    const ny = (SHOP.y2 + 0.35) * TILE + npcBob;
    ctx.fillStyle = "#3b6e8c";
    ctx.fillRect(nx - 10, ny - 6, 20, 18);
    ctx.fillStyle = "#f2c6a0";
    ctx.beginPath();
    ctx.arc(nx, ny - 12, 9, 0, Math.PI * 2);
    ctx.fill();
    // Topi jerami NPC
    ctx.fillStyle = "#e8c468";
    ctx.fillRect(nx - 14, ny - 20, 28, 5);
    ctx.fillRect(nx - 9, ny - 26, 18, 7);

    drawWorldLabel(nx, sy + 14, "🏪 TOKO BIBIT");
  }

  function drawWorldLabel(cx, cy, text) {
    ctx.font = "bold 11px sans-serif";
    const w = ctx.measureText(text).width + 10;
    ctx.fillStyle = "rgba(18, 24, 19, 0.78)";
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 11, w, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#fff8dc";
    ctx.textAlign = "center";
    ctx.fillText(text, cx, cy + 1);
  }

  function drawFarmPlots(timeSec) {
    for (let y = FARM.y1; y <= FARM.y2; y++) {
      for (let x = FARM.x1; x <= FARM.x2; x++) {
        const plot = state.farm[`${x},${y}`];
        const px = x * TILE;
        const py = y * TILE;

        // Lahan dasar
        ctx.fillStyle = "#6e9e54";
        ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);

        if (plot.tilled) {
          ctx.fillStyle = plot.watered ? "#54371d" : "#8f6138";
          ctx.beginPath();
          ctx.roundRect(px + 3, py + 3, TILE - 6, TILE - 6, 5);
          ctx.fill();

          // Garis alur tanah cangkul
          ctx.fillStyle = plot.watered ? "#3f2814" : "#784f2c";
          ctx.fillRect(px + 8, py + 12, TILE - 16, 3);
          ctx.fillRect(px + 8, py + 23, TILE - 16, 3);
          ctx.fillRect(px + 8, py + 34, TILE - 16, 3);
        }

        if (plot.crop) {
          const crop = CROPS[plot.crop];
          const progress = plot.growth / crop.days;
          const sway = Math.sin(timeSec * 3.5 + x + y) * 2;

          if (progress >= 1) {
            // Siap Panen + kilau halus
            ctx.font = "26px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(crop.icon, px + TILE / 2 + sway, py + TILE / 2 + 10);
            if (Math.sin(timeSec * 6 + x) > 0.3) {
              ctx.fillStyle = "#fff799";
              ctx.fillRect(px + TILE - 12, py + 8, 4, 4);
            }
          } else if (progress >= 0.5) {
            // Tunas besar
            ctx.fillStyle = "#34a853";
            ctx.beginPath();
            ctx.ellipse(px + 24 + sway, py + 26, 11, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#5ad479";
            ctx.beginPath();
            ctx.ellipse(px + 24 + sway, py + 20, 7, 6, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Bibit baru
            ctx.fillStyle = "#7ce087";
            ctx.fillRect(px + 22, py + 24, 4, 8);
            ctx.fillRect(px + 18, py + 21, 5, 4);
            ctx.fillRect(px + 25, py + 21, 5, 4);
          }
        }
      }
    }
  }

  function drawTargetCursor() {
    const t = getFacingTile();
    ctx.strokeStyle = "rgba(255, 240, 140, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(t.x * TILE + 2, t.y * TILE + 2, TILE - 4, TILE - 4);
  }

  function drawPlayer() {
    const bob = player.moving ? Math.abs(Math.sin(player.walkTimer)) * 4 : 0;
    const px = player.x;
    const py = player.y;

    // Bayangan
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(px, py + 8, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kaki animasi
    const legOff = player.moving ? Math.sin(player.walkTimer) * 3 : 0;
    ctx.fillStyle = "#3d2b1f";
    ctx.fillRect(px - 7, py + 1 + legOff, 5, 7);
    ctx.fillRect(px + 2, py + 1 - legOff, 5, 7);

    // Badan (overall denim biru + baju merah)
    ctx.fillStyle = "#d14949";
    ctx.fillRect(px - 10, py - 15 - bob, 20, 17);
    ctx.fillStyle = "#3565a8";
    ctx.fillRect(px - 9, py - 8 - bob, 18, 10);

    // Kepala
    ctx.fillStyle = "#f5cca6";
    ctx.beginPath();
    ctx.arc(px, py - 21 - bob, 10, 0, Math.PI * 2);
    ctx.fill();

    // Mata sesuai arah hadap
    ctx.fillStyle = "#1f1a17";
    if (player.facing === "down") {
      ctx.fillRect(px - 4, py - 22 - bob, 2.5, 3);
      ctx.fillRect(px + 2, py - 22 - bob, 2.5, 3);
    } else if (player.facing === "left") {
      ctx.fillRect(px - 6, py - 22 - bob, 2.5, 3);
    } else if (player.facing === "right") {
      ctx.fillRect(px + 4, py - 22 - bob, 2.5, 3);
    }

    // Topi petani
    ctx.fillStyle = "#e6b84c";
    ctx.fillRect(px - 13, py - 29 - bob, 26, 4);
    ctx.fillRect(px - 8, py - 35 - bob, 16, 7);

    // Efek ayunan alat saat aksi
    if (player.swingTimer > 0) {
      const tool = HOTBAR_ITEMS[activeToolIndex];
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      let ox = 0, oy = 0;
      if (player.facing === "up") oy = -26;
      if (player.facing === "down") oy = 16;
      if (player.facing === "left") ox = -22;
      if (player.facing === "right") ox = 22;
      ctx.fillText(tool.icon, px + ox, py - 8 + oy);
    }
  }

  function drawFXAndLighting() {
    // Partikel
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Hujan
    if (state.weather === "rain") {
      ctx.strokeStyle = "rgba(180, 220, 255, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const r of raindrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - 3, r.y + r.len);
      }
      ctx.stroke();
    }

    // Pencahayaan Siang -> Sore -> Malam
    if (state.minutes >= 17 * 60) {
      const t = Math.min(1, (state.minutes - 17 * 60) / (5 * 60));
      if (state.minutes < 19.5 * 60) {
        ctx.fillStyle = `rgba(255, 130, 50, ${t * 0.25})`;
      } else {
        ctx.fillStyle = `rgba(18, 28, 65, ${0.15 + t * 0.38})`;
      }
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Floating Text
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

  function render(timeSec) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrassAndBorder(timeSec);
    drawFarmPlots(timeSec);
    drawBuildings(timeSec);
    drawTargetCursor();
    drawPlayer();
    drawFXAndLighting();
  }

  // =========================
  // 12. EVENT LISTENERS & LOOP
  // =========================
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;

    if (e.code === "Escape" && shopOpen) {
      closeShop();
      return;
    }

    if (["Space", "KeyE", "Enter"].includes(e.code)) {
      e.preventDefault();
      const target = getFacingTile();
      interactTile(target.x, target.y);
    }

    if (e.key >= "1" && e.key <= String(HOTBAR_ITEMS.length)) {
      activeToolIndex = Number(e.key) - 1;
      renderHotbar();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Klik langsung pada canvas (jika dekat pemain)
  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const tx = Math.floor(mx / TILE);
    const ty = Math.floor(my / TILE);

    const dist = Math.hypot(tx + 0.5 - player.x / TILE, ty + 0.5 - player.y / TILE);
    if (dist <= 2.3) {
      const dx = tx + 0.5 - player.x / TILE;
      const dy = ty + 0.5 - player.y / TILE;
      player.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
      interactTile(tx, ty);
    } else {
      showToast("Terlalu jauh! Jalan mendekat dulu.");
    }
  });

  // Kontrol Sentuh
  document.querySelectorAll(".dpad button").forEach((btn) => {
    const dir = btn.dataset.dir;
    const set = (v) => (e) => { e.preventDefault(); touchDir[dir] = v; };
    btn.addEventListener("pointerdown", set(true));
    btn.addEventListener("pointerup", set(false));
    btn.addEventListener("pointerleave", set(false));
  });

  document.getElementById("btn-touch-action").addEventListener("click", () => {
    const target = getFacingTile();
    interactTile(target.x, target.y);
  });

  document.getElementById("btn-close-shop").addEventListener("click", closeShop);
  shopModal.addEventListener("click", (e) => {
    if (e.target === shopModal) closeShop();
  });

  document.getElementById("btn-mute").addEventListener("click", (e) => {
    const muted = AudioFX.toggleMute();
    e.currentTarget.textContent = muted ? "🔇" : "🔊";
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (confirm("Reset semua progres Harvest Valley?")) {
      state = defaultState();
      player.x = 2.5 * TILE;
      player.y = 4.4 * TILE;
      saveState();
      updateHUD();
      renderHotbar();
      showToast("Save direset. Selamat bertani dari awal!");
    }
  });

  // Start Game Loop
  updateHUD();
  renderHotbar();
  showToast("Jalan ke lahan untuk bercocok tanam, atau ke Kios Pak Tani!");

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render(now / 1000);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
