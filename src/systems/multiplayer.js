import { Renderable, loader } from "melonjs";
import { WORLD_HEIGHT, WORLD_WIDTH } from "../config/world.js";
import { sceneContext } from "../config/scenes.js";
import { showToast } from "../ui/hud.js";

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

export const mp = {
  connected: false,
  roomCode: "",
  myId: "p_" + Math.random().toString(36).slice(2, 9),
  myName: localStorage.getItem("hv_mp_name") || "Petani",
  myColor: ["#2a9d8f", "#e76f51", "#457b9d", "#9b5de5", "#e9c46a"][Math.floor(Math.random() * 5)],
  roomRef: null,
  myRef: null,
  remotes: {},
  syncTimer: 0,
};

function ensureFirebase() {
  if (fbDb) return fbDb;
  const fb = window.firebase;
  if (!fb) return null;
  try {
    if (!fb.apps || fb.apps.length === 0) {
      fb.initializeApp(FIREBASE_CONFIG);
    }
    fbDb = fb.database();
    return fbDb;
  } catch {
    return null;
  }
}

export function disconnectCoop() {
  try {
    if (mp.myRef) mp.myRef.remove();
    if (mp.roomRef) mp.roomRef.off();
  } catch {
    // abaikan
  }
  mp.connected = false;
  mp.roomCode = "";
  mp.roomRef = null;
  mp.myRef = null;
  mp.remotes = {};
  updateCoopStatusUI();
}

export function joinCoopRoom(roomCode, playerName) {
  const db = ensureFirebase();
  if (!db) {
    showToast("Firebase SDK belum termuat (mode offline aktif).");
    return false;
  }
  const cleanRoom = String(roomCode || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 12);
  if (!cleanRoom) {
    showToast("Masukkan kode room dulu (misal: LEMBAH1).");
    return false;
  }
  if (playerName && playerName.trim()) {
    mp.myName = playerName.trim().slice(0, 16);
    localStorage.setItem("hv_mp_name", mp.myName);
  }

  disconnectCoop();

  try {
    mp.roomCode = cleanRoom;
    mp.roomRef = db.ref(`rooms/${cleanRoom}/players`);
    mp.myRef = mp.roomRef.child(mp.myId);
    mp.myRef.onDisconnect().remove();
    mp.connected = true;

    mp.roomRef.on("value", (snap) => {
      const val = snap.val() || {};
      const next = {};
      for (const [id, data] of Object.entries(val)) {
        if (id !== mp.myId && data && typeof data.x === "number") {
          next[id] = data;
        }
      }
      mp.remotes = next;
      updateCoopStatusUI();
    });

    showToast(`🌐 Terhubung ke Room Co-op "${cleanRoom}" sebagai ${mp.myName}!`);
    updateCoopStatusUI();
    return true;
  } catch {
    disconnectCoop();
    showToast("Gagal terhubung ke Firebase Co-op.");
    return false;
  }
}

export function syncMyPosition(player, dtSec) {
  if (!mp.connected || !mp.myRef || !player) return;
  mp.syncTimer += dtSec;
  if (mp.syncTimer < 0.12) return;
  mp.syncTimer = 0;

  mp.myRef
    .set({
      name: mp.myName,
      color: mp.myColor,
      zone: sceneContext.current,
      x: Math.round(player.pos.x),
      y: Math.round(player.pos.y),
      facing: player.facing || "down",
      ts: Date.now(),
    })
    .catch(() => {});
}

export function updateCoopStatusUI() {
  const statusEl = document.getElementById("coop-status");
  if (!statusEl) return;
  if (!mp.connected) {
    statusEl.textContent = "Status: Offline (Solo)";
  } else {
    const peers = Object.keys(mp.remotes).length;
    statusEl.textContent = `Status: Online · Room ${mp.roomCode} (${peers + 1} pemain)`;
  }
}

/**
 * Renderable untuk menggambar pemain Co-op lain di scene yang sama.
 */
export class RemotePlayers extends Renderable {
  constructor() {
    super(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.anchorPoint.set(0, 0);
    this.alwaysUpdate = true;
  }

  draw(renderer) {
    if (!mp.connected) return;
    const zone = sceneContext.current;
    for (const r of Object.values(mp.remotes)) {
      if (r.zone !== zone) continue;
      const spriteKey =
        r.facing === "up"
          ? "player_up"
          : r.facing === "left"
            ? "player_left"
            : r.facing === "right"
              ? "player_right"
              : "player";
      const img = loader.getImage(spriteKey) || loader.getImage("player");
      if (img) {
        renderer.drawImage(img, 0, 0, img.width, img.height, r.x + 2, r.y - 4, 44, 52);
      }
      // Tag warna teman di atas kepala
      renderer.setColor(r.color || "#38bdf8");
      renderer.fillRect(r.x + 12, r.y - 12, 24, 5);
    }
  }
}
