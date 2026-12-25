import { ITEMS, ORE_INFO, TILE } from "../config/world.js";
import { sceneContext, switchScene } from "../config/scenes.js";
import { getMaxHp, store } from "../state/gameState.js";
import { AudioFX } from "./audio.js";
import { closeDialogue, openDialogue } from "../ui/dialogue.js";
import { showToast } from "../ui/hud.js";

export const BUNDLE_DEFS = [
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

export function isBundleComplete(bDef, st = store.state) {
  const prog = st.bundles?.[bDef.id] || {};
  return bDef.items.every((it) => !!prog[it.id]);
}

export function countCompletedBundles(st = store.state) {
  return BUNDLE_DEFS.filter((b) => isBundleComplete(b, st)).length;
}

function getItemLabel(source, id) {
  if (source === "ores" && ORE_INFO[id]) return `${ORE_INFO[id].icon} ${ORE_INFO[id].name}`;
  if (ITEMS[id]) return `${ITEMS[id].icon} ${ITEMS[id].name}`;
  return id;
}

function getOwned(source, id, st = store.state) {
  return source === "ores" ? st.ores?.[id] || 0 : st.basket?.[id] || 0;
}

export function openSingleBundleModal(bundleId) {
  const bDef = BUNDLE_DEFS.find((b) => b.id === bundleId);
  if (!bDef) return openBundlesModal();
  const st = store.state;
  if (!st.bundles) st.bundles = {};
  if (!st.bundles[bDef.id]) st.bundles[bDef.id] = {};
  const prog = st.bundles[bDef.id];
  const done = isBundleComplete(bDef, st);

  const choices = bDef.items.map((it) => {
    const submitted = !!prog[it.id];
    const have = getOwned(it.source, it.id, st);
    const canSubmit = !submitted && have >= it.qty;
    return {
      label: submitted
        ? `✅ ${getItemLabel(it.source, it.id)} ×${it.qty}`
        : `Setor ${getItemLabel(it.source, it.id)} ×${it.qty} (Milik: ${have})`,
      cls: canSubmit ? "green" : "",
      disabled: !canSubmit,
      onClick: () => {
        if (it.source === "ores") st.ores[it.id] -= it.qty;
        else st.basket[it.id] -= it.qty;
        prog[it.id] = true;
        st.gold += 9;
        AudioFX.coin();

        if (isBundleComplete(bDef, st) && !st.bundlePerks[bDef.perkKey]) {
          st.bundlePerks[bDef.perkKey] = true;
          st.gold += bDef.rewardGold;
          AudioFX.upgrade();
          showToast(`🎉 ${bDef.title} SELESAI! +${bDef.rewardGold}G & ${bDef.perkLabel}`);
        } else {
          showToast(`📦 Berhasil setor ${getItemLabel(it.source, it.id)}! (+9G)`);
        }

        if (countCompletedBundles(st) === BUNDLE_DEFS.length && !st.bundles.grandClaimed) {
          st.bundles.grandClaimed = true;
          st.gold += 250;
          st.hp = Math.min(getMaxHp(st), st.hp + 20);
          AudioFX.upgrade();
          showToast("👑 SEMUA BUNDLE DESA SELESAI! Hadiah Utama: +250G & +20 Max HP!");
        }

        store.save();
        store.notify();
        openSingleBundleModal(bDef.id);
      },
    };
  });
  choices.push({ label: "⬅ Kembali", onClick: openBundlesModal });

  const msg = done
    ? `🎉 Paket ini sudah lengkap! Hadiah Aktif: ${bDef.perkLabel}`
    : `Setor item yang diminta untuk membuka: ${bDef.perkLabel} + ${bDef.rewardGold}G`;
  openDialogue(bDef.title, msg, choices);
}

export function openBundlesModal() {
  const st = store.state;
  const doneCnt = countCompletedBundles(st);
  const choices = BUNDLE_DEFS.map((b) => {
    const done = isBundleComplete(b, st);
    return {
      label: `${done ? "✅" : "📦"} ${b.title}`,
      cls: done ? "secondary" : "green",
      onClick: () => openSingleBundleModal(b.id),
    };
  });
  choices.push({ label: "Tutup", onClick: closeDialogue });
  openDialogue(
    `🏛️ Bundle Komunitas Desa (${doneCnt}/${BUNDLE_DEFS.length})`,
    doneCnt === BUNDLE_DEFS.length
      ? "Semua Bundle Desa selesai! Seluruh bonus permanen & Batu Teleport telah aktif!"
      : "Selesaikan paket hasil kebun, ternak, ikan & tambang untuk membuka bonus permanen desa!",
    choices
  );
}

export function openFastTravelModal() {
  if (!store.state.bundlePerks?.fastTravel) {
    showToast("🧭 Selesaikan Bundle Tambang Dalam di Desa Lembah untuk membuka Batu Teleport!");
    return;
  }
  const cur = sceneContext.current;
  openDialogue("🧭 Batu Teleport Lembah", "Pilih tujuan perjalanan cepat:", [
    {
      label: "🌾 Kebun Utama",
      cls: cur === "farm" ? "secondary" : "green",
      disabled: cur === "farm",
      onClick: () => {
        closeDialogue();
        AudioFX.upgrade();
        switchScene("farm", { x: 6 * TILE, y: 5 * TILE, facing: "down" });
        showToast("🧭 Teleport ke Kebun Utama!");
      },
    },
    {
      label: "🏠 Dalam Rumah",
      cls: cur === "home" ? "secondary" : "green",
      disabled: cur === "home",
      onClick: () => {
        closeDialogue();
        AudioFX.upgrade();
        switchScene("home");
      },
    },
    {
      label: "🏘️ Desa Lembah",
      cls: cur === "village" ? "secondary" : "green",
      disabled: cur === "village",
      onClick: () => {
        closeDialogue();
        AudioFX.upgrade();
        switchScene("village", { x: 12 * TILE, y: 10 * TILE, facing: "up" });
        showToast("🧭 Teleport ke Desa Lembah!");
      },
    },
    {
      label: "⛏️ Gua Tambang (Lt. 1)",
      cls: cur === "mine" ? "secondary" : "green",
      disabled: cur === "mine",
      onClick: () => {
        closeDialogue();
        AudioFX.upgrade();
        switchScene("mine", { mineFloor: 1 });
      },
    },
    { label: "Batal", onClick: closeDialogue },
  ]);
}
