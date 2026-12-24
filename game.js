<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Harvest Valley v3 — Indie Farming RPG</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="app">
    <header class="hud">
      <div class="hud-left">
        <span class="badge season" id="ui-season">🌸 Semi</span>
        <span class="badge day">Hr <strong id="ui-day">1</strong>/7</span>
        <span class="badge time" id="ui-time">06:00</span>
        <span class="badge weather" id="ui-weather">☀️ Cerah</span>
      </div>

      <div class="hud-center">
        <div class="bar-wrap" title="Stamina">
          <span>⚡</span>
          <div class="bar"><div id="ui-stamina-bar" class="bar-fill stamina"></div></div>
          <small id="ui-stamina-text">100</small>
        </div>
        <div class="bar-wrap" title="Air Penyiram">
          <span>💧</span>
          <div class="bar"><div id="ui-water-bar" class="bar-fill water"></div></div>
          <small id="ui-water-text">12/12</small>
        </div>
      </div>

      <div class="hud-right">
        <span class="badge gold">💰 <strong id="ui-gold">150</strong>G</span>
        <span class="badge basket" title="Kapasitas Keranjang (Jual di Shipping Bin)">🧺 <strong id="ui-basket">0/12</strong></span>
        <button id="btn-quest" class="icon-btn rel-btn" title="Papan Misi">
          📋<span id="quest-dot" class="dot hidden"></span>
        </button>
        <button id="btn-save" class="icon-btn" title="Ekspor / Impor Save">💾</button>
        <button id="btn-mute" class="icon-btn" title="Suara">🔊</button>
      </div>
    </header>

    <main class="stage-wrap">
      <canvas id="game-canvas" width="864" height="624"></canvas>

      <div id="fade-overlay" class="fade-overlay hidden">
        <div id="fade-title">Hari ke-2</div>
        <div id="fade-sub">☀️ Pagi yang cerah!</div>
      </div>

      <div id="toast" class="toast hidden"></div>

      <!-- Modal Kios Pak Tani (Bibit, Ternak, Upgrade, NPC) -->
      <div id="shop-modal" class="modal hidden">
        <div class="modal-card modal-wide">
          <div class="modal-head">
            <h3>🏪 Kios Pak Tani</h3>
            <button id="btn-close-shop" class="icon-btn">✕</button>
          </div>
          <div id="shop-tabs" class="tabs">
            <button class="tab active" data-tab="seeds">🌱 Bibit</button>
            <button class="tab" data-tab="coop">🐔 Ternak</button>
            <button class="tab" data-tab="upgrades">⚒️ Upgrade</button>
            <button class="tab" data-tab="npc">❤️ Pak Tani</button>
          </div>
          <div id="shop-body" class="modal-body"></div>
        </div>
      </div>

      <!-- Modal Papan Misi -->
      <div id="quest-modal" class="modal hidden">
        <div class="modal-card">
          <div class="modal-head">
            <h3>📋 Papan Misi Desa</h3>
            <button id="btn-close-quest" class="icon-btn">✕</button>
          </div>
          <p class="modal-sub">Selesaikan target untuk bonus Gold &amp; kedekatan dengan Pak Tani.</p>
          <div id="quest-list" class="item-list"></div>
        </div>
      </div>

      <!-- Modal Ekspor / Impor Save -->
      <div id="save-modal" class="modal hidden">
        <div class="modal-card">
          <div class="modal-head">
            <h3>💾 Kelola Save Data</h3>
            <button id="btn-close-save" class="icon-btn">✕</button>
          </div>
          <p class="modal-sub">Salin teks JSON di bawah untuk backup, atau tempel JSON save lama lalu klik Muat.</p>
          <textarea id="save-textarea" rows="6" spellcheck="false"></textarea>
          <div class="save-actions">
            <button id="btn-export-copy" class="action-btn">📋 Salin Save</button>
            <button id="btn-import-load" class="action-btn secondary">📥 Muat Save</button>
            <button id="btn-reset-save" class="action-btn danger">↺ Reset Baru</button>
          </div>
        </div>
      </div>
    </main>

    <footer class="bottom-bar">
      <div id="hotbar" class="hotbar"></div>
      <div class="controls-hint">
        <span><kbd>WASD</kbd>/<kbd>Panah</kbd> Jalan</span>
        <span><kbd>Spasi</kbd>/<kbd>Klik</kbd> Aksi</span>
        <span><kbd>1-8</kbd> Alat</span>
      </div>
    </footer>

    <!-- Kontrol Sentuh (Mobile) -->
    <div class="touch-controls">
      <div class="dpad">
        <button data-dir="up">▲</button>
        <div class="dpad-mid">
          <button data-dir="left">◀</button>
          <button data-dir="down">▼</button>
          <button data-dir="right">▶</button>
        </div>
      </div>
      <button id="btn-touch-action" class="touch-action">AKSI</button>
    </div>
  </div>

  <script src="game.js"></script>
</body>
</html>
