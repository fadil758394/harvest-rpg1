import {
  CHICKEN_PRICE,
  COW_PRICE,
  CROPS,
  FEED_PRICE,
  FOOD_DEFS,
  ITEMS,
  MAX_CHICKENS,
  MAX_COWS,
  ORE_INFO,
} from "../config/world.js";
import {
  store,
  discountedPrice,
  getBasketMax,
  getBasketTotal,
  getItemSellPrice,
  getNpcHearts,
  getSeasonInfo,
  getShopDiscount,
  getSkillXpReq,
  getWaterMax,
  importLegacySave,
  makeQuestFromIndex,
  updateQuests,
} from "../state/gameState.js";
import { AudioFX } from "../systems/audio.js";
import { cookingJob, eatFood, startCookingFood } from "../systems/cooking.js";
import { openRuteTimurJournal } from "../systems/story.js";
import { disconnectCoop, joinCoopRoom, mp, updateCoopStatusUI } from "../systems/multiplayer.js";
import { closeDialogue } from "./dialogue.js";
import { showToast } from "./hud.js";

let activeShopTab = "seeds";
let activeInvTab = "all";

export function closeModals() {
  if (store.activeModal === "fishing") return;
  closeDialogue();
  store.activeModal = null;
  for (const id of ["shop-modal", "quest-modal", "save-modal", "inventory-modal", "cook-modal", "coop-modal"]) {
    document.getElementById(id)?.classList.add("hidden");
  }
}

export function openModal(type, subTab = null) {
  if (store.activeModal === "fishing") return;
  if (type === "journal") {
    closeModals();
    openRuteTimurJournal();
    return;
  }
  closeModals();
  store.activeModal = type;

  if (type === "shop") {
    if (subTab) activeShopTab = subTab;
    renderShop();
    document.getElementById("shop-modal")?.classList.remove("hidden");
  } else if (type === "quest") {
    renderQuests();
    document.getElementById("quest-modal")?.classList.remove("hidden");
  } else if (type === "save") {
    const ta = document.getElementById("save-textarea");
    if (ta) ta.value = JSON.stringify(store.state);
    document.getElementById("save-modal")?.classList.remove("hidden");
  } else if (type === "inventory") {
    if (subTab) activeInvTab = subTab;
    renderInventory();
    document.getElementById("inventory-modal")?.classList.remove("hidden");
  } else if (type === "cook") {
    renderCookModal();
    document.getElementById("cook-modal")?.classList.remove("hidden");
  } else if (type === "coop") {
    const nameIn = document.getElementById("coop-name-input");
    if (nameIn && !nameIn.value) nameIn.value = mp.myName;
    updateCoopStatusUI();
    document.getElementById("coop-modal")?.classList.remove("hidden");
  }
}

export function refreshOpenModal() {
  if (store.activeModal === "cook") renderCookModal();
  else if (store.activeModal === "inventory") renderInventory();
  else if (store.activeModal === "shop") renderShop();
  else if (store.activeModal === "quest") renderQuests();
}

export function renderShop() {
  const shopBody = document.getElementById("shop-body");
  if (!shopBody) return;

  document.querySelectorAll("#shop-tabs .tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === activeShopTab);
  });

  const st = store.state;
  const { season, isFestival } = getSeasonInfo(st);
  const discPct = Math.round(getShopDiscount(st) * 100);
  shopBody.innerHTML = "";

  if (activeShopTab === "seeds") {
    const note = document.createElement("p");
    note.className = "modal-sub";
    note.textContent = `Musim ${season.name}: tanaman ⭐ mendapat bonus harga jual +30%!${discPct ? ` (Diskon Hati -${discPct}%)` : ""}`;
    shopBody.appendChild(note);

    const list = document.createElement("div");
    list.className = "item-list";
    Object.values(CROPS).forEach((crop) => {
      const price = discountedPrice(crop.cost, st);
      const inSeason = crop.season === season.id;
      const sellNow = getItemSellPrice(crop.id, st);
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>${crop.icon} ${crop.name} (Stok: ${st.seeds[crop.id] || 0})
            ${inSeason ? '<span class="tag bonus">⭐ Musim Ini</span>' : ""}
            ${crop.regrow ? '<span class="tag">Regrow</span>' : ""}
          </strong>
          <small>Tumbuh ${crop.days} hr • Jual skrg ${sellNow}G</small>
        </div>
        <button class="action-btn" ${st.gold < price ? "disabled" : ""}>Beli ${price}G</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        if (st.gold < price) return;
        st.gold -= price;
        st.seeds[crop.id] = (st.seeds[crop.id] || 0) + 1;
        AudioFX.coin();
        store.save();
        store.notify();
        renderShop();
      });
      list.appendChild(row);
    });
    shopBody.appendChild(list);
  } else if (activeShopTab === "coop") {
    const chickPrice = discountedPrice(CHICKEN_PRICE, st);
    const cowPrice = discountedPrice(COW_PRICE, st);
    const feed1 = discountedPrice(FEED_PRICE, st);
    const feed5 = discountedPrice(FEED_PRICE * 5, st);
    const list = document.createElement("div");
    list.className = "item-list";

    const info = document.createElement("p");
    info.className = "modal-sub";
    info.textContent = `Ayam: ${st.coop.chickens}/${MAX_CHICKENS} (Telur: ${st.coop.eggs}) • Sapi: ${st.barn.cows}/${MAX_COWS} (Susu: ${st.barn.milk}) • Pakan: ${st.coop.feed}`;
    shopBody.appendChild(info);

    const fullChick = st.coop.chickens >= MAX_CHICKENS;
    const r1 = document.createElement("div");
    r1.className = "list-row";
    r1.innerHTML = `
      <div class="list-info">
        <strong>🐔 Ayam Petelur (${st.coop.chickens}/${MAX_CHICKENS})</strong>
        <small>Beri makan tiap hari di kandang untuk 1 Telur (${getItemSellPrice("egg", st)}G)</small>
      </div>
      <button class="action-btn" ${fullChick || st.gold < chickPrice ? "disabled" : ""}>${fullChick ? "Penuh" : `Beli ${chickPrice}G`}</button>
    `;
    r1.querySelector("button").addEventListener("click", () => {
      if (fullChick || st.gold < chickPrice) return;
      st.gold -= chickPrice;
      st.coop.chickens += 1;
      AudioFX.upgrade();
      store.save();
      store.notify();
      renderShop();
      showToast("🐔 Ayam Petelur baru sudah masuk kandang!");
    });
    list.appendChild(r1);

    const fullCow = (st.barn.cows || 0) >= MAX_COWS;
    const rCow = document.createElement("div");
    rCow.className = "list-row";
    rCow.innerHTML = `
      <div class="list-info">
        <strong>🐄 Sapi Perah (${st.barn.cows || 0}/${MAX_COWS})</strong>
        <small>Merumput di Padang Sapi selatan. Hasilkan 🥛 Susu (${getItemSellPrice("milk", st)}G) atau olah jadi 🧀 Keju (${getItemSellPrice("cheese", st)}G)</small>
      </div>
      <button class="action-btn" ${fullCow || st.gold < cowPrice ? "disabled" : ""}>${fullCow ? "Penuh" : `Beli ${cowPrice}G`}</button>
    `;
    rCow.querySelector("button").addEventListener("click", () => {
      if (fullCow || st.gold < cowPrice) return;
      st.gold -= cowPrice;
      st.barn.cows = (st.barn.cows || 0) + 1;
      AudioFX.upgrade();
      store.save();
      store.notify();
      renderShop();
      showToast("🐄 Sapi Perah baru hadir di Padang Sapi bagian selatan!");
    });
    list.appendChild(rCow);

    const r2 = document.createElement("div");
    r2.className = "list-row";
    r2.innerHTML = `
      <div class="list-info">
        <strong>🌾 Pakan Ternak x1 (Stok: ${st.coop.feed})</strong>
        <small>1 pakan cukup untuk 1 ayam atau 1 sapi per hari</small>
      </div>
      <button class="action-btn" ${st.gold < feed1 ? "disabled" : ""}>Beli ${feed1}G</button>
    `;
    r2.querySelector("button").addEventListener("click", () => {
      if (st.gold < feed1) return;
      st.gold -= feed1;
      st.coop.feed += 1;
      AudioFX.coin();
      store.save();
      store.notify();
      renderShop();
    });
    list.appendChild(r2);

    const r3 = document.createElement("div");
    r3.className = "list-row";
    r3.innerHTML = `
      <div class="list-info">
        <strong>🌾 Paket Pakan x5</strong>
        <small>Praktis untuk stok kandang beberapa hari</small>
      </div>
      <button class="action-btn" ${st.gold < feed5 ? "disabled" : ""}>Beli ${feed5}G</button>
    `;
    r3.querySelector("button").addEventListener("click", () => {
      if (st.gold < feed5) return;
      st.gold -= feed5;
      st.coop.feed += 5;
      AudioFX.coin();
      store.save();
      store.notify();
      renderShop();
    });
    list.appendChild(r3);

    shopBody.appendChild(list);
  } else if (activeShopTab === "upgrades") {
    const list = document.createElement("div");
    list.className = "item-list";

    const upgradeDefs = [
      { key: "hoe", icon: "⛏️", name: "Upgrade Cangkul", lv: st.upgrades.hoe, max: 3, costs: [0, 480, 1250], descs: ["1 petak", "Area 1×3 ke depan", "Area 3×3 sekaligus!"] },
      { key: "water", icon: "🚿", name: "Upgrade Penyiram", lv: st.upgrades.water, max: 3, costs: [0, 480, 1250], descs: ["1 petak, 12 air", "Area 1×3, kapasitas 24 air", "Area 3×3, kapasitas 40 air!"] },
      { key: "basket", icon: "🧺", name: "Upgrade Keranjang", lv: st.upgrades.basket, max: 3, costs: [0, 400, 1050], descs: ["12 item", "Kapasitas 25 item panen", "Kapasitas 50 item panen!"] },
      { key: "farm", icon: "🌾", name: "Perluas Lahan Kebun", lv: st.upgrades.farm, max: 1, costs: [850], descs: ["Buka 18 petak baru (total 50 petak kebun!)"] },
    ];

    upgradeDefs.forEach((u) => {
      const isMax = u.lv >= u.max;
      const rawCost = u.key === "farm" ? u.costs[0] : u.costs[u.lv];
      const nextCost = isMax ? 0 : discountedPrice(rawCost, st);
      const nextDesc = u.key === "farm" ? u.descs[0] : u.descs[Math.min(u.max - 1, u.lv)];

      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>${u.icon} ${u.name} ${u.key === "farm" ? (isMax ? "(Terbuka)" : "") : `(Lv.${u.lv}/${u.max})`}</strong>
          <small>${isMax ? "Sudah level maksimal!" : `Berikutnya: ${nextDesc}`}</small>
        </div>
        <button class="action-btn green" ${isMax || st.gold < nextCost ? "disabled" : ""}>${isMax ? "MAX" : `${nextCost}G`}</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        if (isMax || st.gold < nextCost) return;
        st.gold -= nextCost;
        st.upgrades[u.key] += 1;
        if (u.key === "water") st.water = getWaterMax(st);
        AudioFX.upgrade();
        store.save();
        store.notify();
        renderShop();
        showToast(`${u.name} berhasil ditingkatkan!`);
      });
      list.appendChild(row);
    });

    const acOwned = !!st.autoCropper?.owned;
    const acCost = discountedPrice(1500, st);
    const acRow = document.createElement("div");
    acRow.className = "list-row";
    acRow.innerHTML = `
      <div class="list-info">
        <strong>🤖 Auto-Cropper End-Game ${acOwned ? "(Dimiliki)" : ""}</strong>
        <small>Otomatis menyiram, memanen &amp; menanam ulang kebun tiap 8 detik!</small>
      </div>
      <button class="action-btn green" ${acOwned || st.gold < acCost ? "disabled" : ""}>${acOwned ? "AKTIF" : `${acCost}G`}</button>
    `;
    acRow.querySelector("button").addEventListener("click", () => {
      if (acOwned || st.gold < acCost) return;
      st.gold -= acCost;
      st.autoCropper = { owned: true, enabled: true, autoReplant: true, totalHarvested: 0 };
      AudioFX.upgrade();
      store.save();
      store.notify();
      renderShop();
      showToast("🤖 Auto-Cropper terpasang di samping kolam! Kebun kini otomatis!");
    });
    list.appendChild(acRow);

    shopBody.appendChild(list);
  } else if (activeShopTab === "npc") {
    const hearts = getNpcHearts(st);
    const heartIcons = "❤️".repeat(hearts) + "🤍".repeat(5 - hearts);

    let line = `"Halo nak! Musim ${season.name} ini cuaca bagus untuk berkebun."`;
    if (isFestival) line = `"Selamat ${season.festivalName}! Hari ini harga jual di Shipping Bin naik +50%!"`;
    else if (st.weather === "rain") line = `"Hujan deras ya hari ini. Baguslah, kamu tidak perlu capek menyiram kebun!"`;
    else if (hearts >= 5) line = `"Kamu sudah seperti keluarga sendiri! Nikmati diskon 20% dan hadiah bibit tiap Festival."`;
    else if (hearts >= 3) line = `"Kebunmu makin maju! Aku kasih diskon 12% khusus untuk pelanggan setia."`;

    const card = document.createElement("div");
    card.className = "npc-card";
    card.innerHTML = `
      <div class="npc-header">
        <strong>👨‍🌾 Pak Tani (${st.npc.points}/100 Poin)</strong>
        <span class="npc-hearts">${heartIcons}</span>
      </div>
      <p class="npc-dialogue">${line}</p>
      <small style="color:var(--muted);display:block;margin-bottom:8px;">
        Bonus Relasi: 1❤️ Diskon 5% • 3❤️ Diskon 12% • 5❤️ Diskon 20% + Hadiah Festival
      </small>
      <button id="btn-npc-talk" class="action-btn secondary" ${st.npc.talkedToday ? "disabled" : ""}>
        ${st.npc.talkedToday ? "Sudah Ngobrol Hari Ini" : "💬 Sapa Pak Tani (+5 Poin)"}
      </button>
    `;
    card.querySelector("#btn-npc-talk").addEventListener("click", () => {
      if (st.npc.talkedToday) return;
      st.npc.talkedToday = true;
      st.npc.points = Math.min(100, st.npc.points + 5);
      AudioFX.harvest();
      store.save();
      store.notify();
      renderShop();
      showToast("Pak Tani senang kamu menyapanya! (+5 Poin)");
    });
    shopBody.appendChild(card);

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
    const owned = Object.entries(st.basket).filter(([, qty]) => qty > 0);

    if (st.npc.giftedToday) {
      giftGrid.innerHTML = `<small style="color:var(--muted)">Kamu sudah memberi hadiah hari ini. Kembali lagi besok!</small>`;
    } else if (owned.length === 0) {
      giftGrid.innerHTML = `<small style="color:var(--muted)">Keranjangmu kosong. Panen tanaman atau ambil telur dulu!</small>`;
    } else {
      owned.forEach(([id, qty]) => {
        const item = ITEMS[id];
        if (!item) return;
        const isFav = ["egg", "strawberry", "pumpkin"].includes(id);
        const btn = document.createElement("button");
        btn.className = `action-btn ${isFav ? "green" : ""}`;
        btn.textContent = `${item.icon} ${item.name} (${qty})`;
        btn.addEventListener("click", () => {
          st.basket[id] -= 1;
          st.npc.giftedToday = true;
          const gain = (isFav ? 22 : 12) * (isFestival ? 2 : 1);
          st.npc.points = Math.min(100, st.npc.points + gain);
          updateQuests("gift_npc", 1);
          AudioFX.upgrade();
          store.save();
          store.notify();
          renderShop();
          showToast(`Pak Tani ${isFav ? "sangat menyukai" : "menyukai"} ${item.name}! (+${gain} Poin)`);
        });
        giftGrid.appendChild(btn);
      });
    }
    shopBody.appendChild(giftBox);
  }
}

export function renderQuests() {
  const questList = document.getElementById("quest-list");
  if (!questList) return;

  const st = store.state;
  questList.innerHTML = "";
  st.quests.forEach((q, idx) => {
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
        st.gold += q.rewardGold;
        st.npc.points = Math.min(100, st.npc.points + q.rewardPts);
        st.quests[idx] = makeQuestFromIndex(st.nextQuestIdx, Date.now() + idx);
        st.nextQuestIdx += 1;
        AudioFX.upgrade();
        store.save();
        store.notify();
        renderQuests();
        showToast(`🎉 Misi selesai! +${q.rewardGold}G & +${q.rewardPts} Poin Pak Tani!`);
      });
    }
    questList.appendChild(row);
  });
}

export function renderCookModal() {
  const body = document.getElementById("cook-body");
  if (!body) return;
  const st = store.state;
  body.innerHTML = "";

  if (cookingJob.active) {
    const f = FOOD_DEFS[cookingJob.foodId];
    const pct = Math.min(100, Math.max(0, ((cookingJob.total - cookingJob.remaining) / cookingJob.total) * 100));
    const status = document.createElement("div");
    status.className = "npc-card";
    status.innerHTML = `
      <strong>🔥 Sedang memasak ${f?.icon || "🍳"} ${f?.name || "Makanan"}...</strong>
      <small id="cook-modal-time" style="display:block;color:var(--muted);margin:4px 0;">${cookingJob.remaining.toFixed(1)} detik tersisa</small>
      <div class="bar" style="width:100%;height:10px;"><div id="cook-modal-fill" class="bar-fill stamina" style="width:${pct.toFixed(1)}%"></div></div>
    `;
    body.appendChild(status);
  }

  const list = document.createElement("div");
  list.className = "item-list";
  Object.values(FOOD_DEFS).forEach((f) => {
    const owned = st.foods[f.id] || 0;
    const canCook = !cookingJob.active && f.canCook(st);
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `
      <div class="list-info">
        <strong>${f.icon} ${f.name} (Stok: ${owned})</strong>
        <small>${f.desc}</small>
        <small style="display:block;color:#fcd34d;">Bahan: ${f.reqText}</small>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
        <button class="action-btn btn-cook" ${canCook ? "" : "disabled"}>🔥 Masak</button>
        ${owned > 0 ? `<button class="action-btn green btn-eat">🍽️ Makan</button>` : ""}
      </div>
    `;
    row.querySelector(".btn-cook").addEventListener("click", () => {
      startCookingFood(f.id, renderCookModal);
    });
    row.querySelector(".btn-eat")?.addEventListener("click", () => {
      if (eatFood(f.id)) renderCookModal();
    });
    list.appendChild(row);
  });
  body.appendChild(list);
}

export function renderInventory() {
  const summary = document.getElementById("inventory-summary");
  const body = document.getElementById("inventory-body");
  if (!body) return;

  document.querySelectorAll("#inventory-tabs .tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === activeInvTab);
  });

  const st = store.state;
  const totalFoods = Object.values(st.foods || {}).reduce((a, b) => a + (b || 0), 0);
  if (summary) {
    summary.textContent = `💰 ${st.gold}G • 🧺 Keranjang ${getBasketTotal(st)}/${getBasketMax(st)} • 🍽️ Makanan ${totalFoods} • 🌾 Pakan ${st.coop.feed}`;
  }

  body.innerHTML = "";
  const list = document.createElement("div");
  list.className = "item-list";

  if (activeInvTab === "skills") {
    const skillMeta = [
      { id: "farming", icon: "🌾", name: "Farming", desc: "XP dari panen, telur, susu & olahan artisan" },
      { id: "fishing", icon: "🎣", name: "Fishing", desc: "XP dari memancing (perlebar zona tangkap!)" },
      { id: "mining", icon: "⛏️", name: "Mining", desc: "Aktif penuh di Tahap 6 (Gua Tambang)" },
      { id: "combat", icon: "⚔️", name: "Combat", desc: "Aktif penuh di Tahap 6 (Pertarungan Dungeon)" },
    ];
    skillMeta.forEach((m) => {
      const sk = st.skills?.[m.id] || { lv: 1, xp: 0 };
      const req = getSkillXpReq(sk.lv);
      const pct = sk.lv >= 10 ? 100 : Math.min(100, Math.round((sk.xp / req) * 100));
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info" style="width:100%;">
          <strong>${m.icon} ${m.name} — Lv.${sk.lv}${sk.lv >= 10 ? " (MAX)" : ""}</strong>
          <small>${m.desc} (${sk.lv >= 10 ? "MAX" : `${sk.xp}/${req} XP`})</small>
          <div class="bar" style="width:100%;height:8px;margin-top:4px;"><div class="bar-fill water" style="width:${pct}%"></div></div>
        </div>
      `;
      list.appendChild(row);
    });
    body.appendChild(list);
    return;
  }

  let count = 0;

  // Hasil Panen, Ikan, Telur, Susu, Artisan
  if (activeInvTab === "all" || activeInvTab === "harvest") {
    Object.entries(st.basket).forEach(([id, qty]) => {
      if (!qty || !ITEMS[id]) return;
      count++;
      const item = ITEMS[id];
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>${item.icon} ${item.name} ×${qty}</strong>
          <small>Hasil Panen / Ternak • Nilai jual: ${getItemSellPrice(id, st)}G/pcs</small>
        </div>
        <span class="tag">🧺 Keranjang</span>
      `;
      list.appendChild(row);
    });
  }

  // Bibit & Pakan
  if (activeInvTab === "all" || activeInvTab === "seeds") {
    Object.entries(st.seeds).forEach(([id, qty]) => {
      if (!qty || !CROPS[id]) return;
      count++;
      const crop = CROPS[id];
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>🌱 Bibit ${crop.name} ×${qty}</strong>
          <small>Tumbuh ${crop.days} hari • Musim ${crop.season}</small>
        </div>
        <span class="tag">Bibit</span>
      `;
      list.appendChild(row);
    });
    if (st.coop.feed > 0) {
      count++;
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>🌾 Pakan Ternak ×${st.coop.feed}</strong>
          <small>Untuk memberi makan Ayam &amp; Sapi Perah</small>
        </div>
        <span class="tag">Ternak</span>
      `;
      list.appendChild(row);
    }
  }

  // Makanan Masakan
  if (activeInvTab === "all" || activeInvTab === "food") {
    Object.values(FOOD_DEFS).forEach((f) => {
      const qty = st.foods?.[f.id] || 0;
      if (!qty) return;
      count++;
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>${f.icon} ${f.name} ×${qty}</strong>
          <small>${f.desc}</small>
        </div>
        <button class="action-btn green">🍽️ Makan</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        if (eatFood(f.id)) renderInventory();
      });
      list.appendChild(row);
    });
  }

  // Bijih Tambang (di tab Semua)
  if (activeInvTab === "all") {
    Object.entries(st.ores || {}).forEach(([id, qty]) => {
      if (!qty || !ORE_INFO[id]) return;
      count++;
      const o = ORE_INFO[id];
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="list-info">
          <strong>${o.icon} ${o.name} ×${qty}</strong>
          <small>Bahan tempa Pedang &amp; Gear di Bengkel Bima (Desa Lembah)</small>
        </div>
        <span class="tag">⛏️ Bijih</span>
      `;
      list.appendChild(row);
    });
  }

  if (count === 0) {
    const empty = document.createElement("p");
    empty.className = "modal-sub";
    empty.textContent = "Belum ada item di kategori ini.";
    body.appendChild(empty);
  } else {
    body.appendChild(list);
  }
}

export function initModals() {
  for (const id of ["btn-close-shop", "btn-close-quest", "btn-close-save", "btn-close-inventory", "btn-close-cook", "btn-close-coop"]) {
    document.getElementById(id)?.addEventListener("click", closeModals);
  }

  for (const id of ["shop-modal", "quest-modal", "save-modal", "inventory-modal", "cook-modal", "coop-modal"]) {
    const modal = document.getElementById(id);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModals();
    });
  }

  document.querySelectorAll("#shop-tabs .tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShopTab = btn.dataset.tab || "seeds";
      renderShop();
    });
  });

  document.querySelectorAll("#inventory-tabs .tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeInvTab = btn.dataset.tab || "all";
      renderInventory();
    });
  });

  document.getElementById("btn-export-copy")?.addEventListener("click", () => {
    const ta = document.getElementById("save-textarea");
    if (!ta) return;
    ta.select();
    navigator.clipboard?.writeText(ta.value).catch(() => {});
    showToast("📋 Data save berhasil disalin!");
  });

  document.getElementById("btn-import-load")?.addEventListener("click", () => {
    const ta = document.getElementById("save-textarea");
    if (!ta || !ta.value.trim()) return;
    try {
      store.importRawJson(ta.value.trim());
      AudioFX.upgrade();
      closeModals();
      showToast("📥 Save data berhasil dimuat!");
    } catch {
      AudioFX.error();
      showToast("Format JSON save tidak valid!");
    }
  });

  document.getElementById("btn-import-legacy")?.addEventListener("click", () => {
    if (importLegacySave()) {
      AudioFX.upgrade();
      closeModals();
      showToast("✨ Save versi lama (harvest_rpg1_dev_v3) berhasil dimigrasi ke melonJS!");
    } else {
      AudioFX.error();
      showToast("Tidak ditemukan save versi lama di browser ini.");
    }
  });

  document.getElementById("btn-reset-save-modal")?.addEventListener("click", () => {
    store.reset();
    closeModals();
    showToast("🔄 Save melonJS direset ke Hari 1!");
  });

  document.getElementById("btn-coop-join")?.addEventListener("click", () => {
    const name = document.getElementById("coop-name-input")?.value || "";
    const room = document.getElementById("coop-room-input")?.value || "";
    joinCoopRoom(room, name);
  });

  document.getElementById("btn-coop-leave")?.addEventListener("click", () => {
    disconnectCoop();
    showToast("Keluar dari Room Co-op (kembali ke mode Solo).");
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && store.activeModal && store.activeModal !== "fishing") {
      closeModals();
    }
  });
}
