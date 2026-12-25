import {
  CHICKEN_PRICE,
  CROPS,
  FEED_PRICE,
  ITEMS,
  MAX_CHICKENS,
} from "../config/world.js";
import {
  store,
  discountedPrice,
  getItemSellPrice,
  getNpcHearts,
  getSeasonInfo,
  getShopDiscount,
  getWaterMax,
  makeQuestFromIndex,
  updateQuests,
} from "../state/gameState.js";
import { AudioFX } from "../systems/audio.js";
import { showToast } from "./hud.js";

let activeShopTab = "seeds";

export function closeModals() {
  store.activeModal = null;
  document.getElementById("shop-modal")?.classList.add("hidden");
  document.getElementById("quest-modal")?.classList.add("hidden");
  document.getElementById("save-modal")?.classList.add("hidden");
}

export function openModal(type, subTab = null) {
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
  }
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
    const feed1 = discountedPrice(FEED_PRICE, st);
    const feed5 = discountedPrice(FEED_PRICE * 5, st);
    const list = document.createElement("div");
    list.className = "item-list";

    const info = document.createElement("p");
    info.className = "modal-sub";
    info.textContent = `Ayam: ${st.coop.chickens}/${MAX_CHICKENS} (Telur: ${st.coop.eggs}) • Pakan: ${st.coop.feed}`;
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

    const r2 = document.createElement("div");
    r2.className = "list-row";
    r2.innerHTML = `
      <div class="list-info">
        <strong>🌾 Pakan Ayam x1 (Stok: ${st.coop.feed})</strong>
        <small>1 pakan cukup untuk 1 ayam per hari</small>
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
      {
        key: "hoe",
        icon: "⛏️",
        name: "Upgrade Cangkul",
        lv: st.upgrades.hoe,
        max: 3,
        costs: [0, 480, 1250],
        descs: ["1 petak", "Area 1×3 ke depan", "Area 3×3 sekaligus!"],
      },
      {
        key: "water",
        icon: "🚿",
        name: "Upgrade Penyiram",
        lv: st.upgrades.water,
        max: 3,
        costs: [0, 480, 1250],
        descs: ["1 petak, 12 air", "Area 1×3, kapasitas 24 air", "Area 3×3, kapasitas 40 air!"],
      },
      {
        key: "basket",
        icon: "🧺",
        name: "Upgrade Keranjang",
        lv: st.upgrades.basket,
        max: 3,
        costs: [0, 400, 1050],
        descs: ["12 item", "Kapasitas 25 item panen", "Kapasitas 50 item panen!"],
      },
      {
        key: "farm",
        icon: "🌾",
        name: "Perluas Lahan Kebun",
        lv: st.upgrades.farm,
        max: 1,
        costs: [850],
        descs: ["Buka 18 petak baru (total 50 petak kebun!)"],
      },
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
    shopBody.appendChild(list);
  } else if (activeShopTab === "npc") {
    const hearts = getNpcHearts(st);
    const heartIcons = "❤️".repeat(hearts) + "🤍".repeat(5 - hearts);

    let line = `"Halo nak! Musim ${season.name} ini cuaca bagus untuk berkebun."`;
    if (isFestival) {
      line = `"Selamat ${season.festivalName}! Hari ini harga jual di Shipping Bin naik +50%!"`;
    } else if (st.weather === "rain") {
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

export function initModals() {
  document.getElementById("btn-close-shop")?.addEventListener("click", closeModals);
  document.getElementById("btn-close-quest")?.addEventListener("click", closeModals);
  document.getElementById("btn-close-save")?.addEventListener("click", closeModals);

  // Klik area luar modal-card untuk menutup
  for (const id of ["shop-modal", "quest-modal", "save-modal"]) {
    const modal = document.getElementById(id);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModals();
    });
  }

  // Tab Kios Pak Tani
  document.querySelectorAll("#shop-tabs .tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShopTab = btn.dataset.tab || "seeds";
      renderShop();
    });
  });

  // Aksi modal Save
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

  document.getElementById("btn-reset-save-modal")?.addEventListener("click", () => {
    store.reset();
    closeModals();
    showToast("🔄 Save melonJS direset ke Hari 1!");
  });

  // Escape untuk menutup modal
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && store.activeModal) {
      closeModals();
    }
  });
}
