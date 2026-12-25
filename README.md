# 🌾 Harvest Valley — Action Farming Co-op RPG

Game RPG pertanian 16-bit berbasis web dengan nuansa *cozy farming* dan aksi *dungeon*. Dibangun dengan **melonJS** dan **Vite**, mendukung mode layar penuh proporsional (*edge-to-edge* 3:2), kontrol keyboard & sentuh (HP), PWA, serta co-op multiplayer menggunakan Firebase Realtime Database.

## ✨ Fitur Utama

- **4 Area / Scene Terintegrasi**:
  - **Kebun (`FarmStage`)**: Lahan tanam yang dapat diperluas (32 → 50 petak), kolam pancing, kandang ayam, padang sapi, mesin olahan (*artisan*), papan misi, dan kios Pak Tani.
  - **Rumah (`HomeStage`)**: Interior rumah untuk beristirahat/tidur di kasur dan melanjutkan siklus hari.
  - **Gua / Dungeon (`MineStage`)**: Eksplorasi lantai tambang, menambang bijih/kristal, serta bertarung melawan monster & boss.
  - **Desa (`VillageStage`)**: Jelajahi desa, berinteraksi dengan NPC, dan ikut serta dalam aktivitas komunitas.
- **Pertanian & Musim**:
  - 3 musim: **Semi** (Festival Bunga), **Panas** (Festival Matahari), dan **Gugur** (Festival Panen), masing-masing 7 hari.
  - 6 jenis tanaman musiman: Wortel, Stroberi, Jagung, Melon, Ubi Ungu, dan Labu Emas (beberapa bisa panen berulang).
  - *Foraging*, bundel (*bundles*), *fast travel*, serta kontes/festival.
- **Peternakan, Bangunan & Mesin Olahan**:
  - Pelihara ayam (telur) dan sapi (susu) dengan sistem pakan.
  - Mode bangun struktur di kebun termasuk **Auto-Cropper**, **Cheese Press**, dan **Jam Maker**.
- **Memancing & Memasak**:
  - Mini-game memancing di kolam dengan berbagai kelangkaan ikan (Ikan Mas, Ikan Lele, Ikan Nila, Koi Emas).
  - Dapur memasak untuk mengolah bahan menjadi makanan pemulih stamina/HP.
- **NPC, Cerita & Pedagang**:
  - Sistem dialog dan cerita (*Rute Timur*), NPC seperti **Pak Darma**, **Raka** (pedagang keliling), serta warga desa lainnya.
- **Co-op Multiplayer**:
  - Bermain bersama teman melalui kode room (*Firebase Realtime Database*) dengan sinkronisasi posisi & status pemain secara *real-time* (otomatis fallback ke mode offline jika SDK tidak tersedia).
- **Audio, Save Otomatis & PWA**:
  - Efek suara dan BGM terpisah untuk kebun dan dungeon.
  - Penyimpanan progres otomatis di `localStorage`.
  - Mendukung instalasi sebagai PWA (`manifest.json` & `sw.js`).
- **Versi Legacy Tersedia**:
  - File versi sebelum migrasi melonJS tetap disertakan melalui `legacy.html` dan `game.js`.

## 🎮 Kontrol

### Keyboard (Desktop)
| Tombol | Aksi |
| --- | --- |
| `W` `A` `S` `D` / Panah | Bergerak |
| `Space` / `E` | Aksi utama / Interaksi |
| `F` | Serang / Tebas pedang |

### Layar Sentuh (Mobile)
Tersedia kontrol sentuh di layar untuk bergerak, aksi, serangan, membuka inventaris, dan makan cepat (*quick eat*).

## 🛠️ Teknologi

- [melonJS](https://melonjs.org/) (`^20.24.1`) — Engine game 2D HTML5
- [Vite](https://vite.dev/) (`^8.0.0`) — Build tool & dev server
- JavaScript (ES Modules), HTML5, CSS3
- Firebase Realtime Database — Sinkronisasi room co-op
- PWA (`manifest.json` & Service Worker `sw.js`)

## 🚀 Menjalankan Secara Lokal

Pastikan **Node.js** sudah terpasang, lalu jalankan:

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan development server
npm run dev

# 3. Build untuk produksi (output ke folder dist/)
npm run build

# 4. Preview hasil build produksi
npm run preview
```

Secara default, Vite berjalan di port `5173` dengan `host: true` sehingga bisa diakses juga dari perangkat lain di jaringan lokal.

## 📁 Struktur Proyek

```text
harvest-rpg1/
├── assets/               # Sprite karakter, NPC, item, bangunan, ikon PWA, & BGM
├── src/
│   ├── config/           # Konfigurasi aset, dunia/item, dan manajemen scene
│   ├── entities/         # Entitas pemain (Player)
│   ├── renderables/      # Komponen visual dunia (terrain, plot, hewan, NPC, atmosfer)
│   ├── scenes/           # FarmStage, HomeStage, MineStage, VillageStage
│   ├── state/            # State permainan & penyimpanan lokal
│   ├── systems/          # Sistem farming, fishing, cooking, artisan, bundles,
│   │                     # contest, forage, structures, story, audio, effects, multiplayer
│   ├── ui/               # HUD, dialog, modal, & kontrol sentuh
│   └── main.js           # Entry point aplikasi melonJS
├── index.html            # Halaman utama aplikasi
├── melon.html            # Salinan halaman utama (kompatibilitas bookmark lama)
├── legacy.html           # Halaman versi lama sebelum migrasi
├── game.js               # Script versi legacy
├── style.css             # Styling antarmuka
├── manifest.json         # Konfigurasi PWA
├── sw.js                 # Service Worker untuk caching offline
├── vite.config.js        # Konfigurasi Vite + penyalinan aset statis
├── vercel.json           # Konfigurasi deployment Vercel
└── package.json
```

## ☁️ Deployment

Proyek ini sudah dilengkapi dengan [`vercel.json`](vercel.json):
- **Framework**: `vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

Saat build dijalankan, plugin kustom di `vite.config.js` otomatis menyalin folder `assets/`, file PWA (`manifest.json`, `sw.js`), file legacy (`legacy.html`, `game.js`, `style.css`), serta membuat salinan `dist/melon.html` dari `dist/index.html`.
