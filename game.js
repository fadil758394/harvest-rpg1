const TILE = 48;
const COLS = 12;
const ROWS = 8;

const state = {
  day: 1,
  gold: 50,
  tool: 'hoe', // 'hoe' | 'seed' | 'water'
  plots: Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ state: 'grass', days: 0 }))
  )
};

const player = { x: 2, y: 2 };

function updateHud() {
  const names = { hoe: 'Cangkul (1)', seed: 'Bibit (2)', water: 'Siram (3)' };
  document.getElementById('day').textContent = `Hari ${state.day}`;
  document.getElementById('gold').textContent = `Gold: ${state.gold}`;
  document.getElementById('tool').textContent = `Alat: ${names[state.tool]}`;
}

function draw(scene) {
  scene.graphics.clear();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = state.plots[r][c];
      const x = c * TILE;
      const y = r * TILE;

      let color = 0x5c9f4b; // rumput
      if (p.state === 'tilled') color = 0x8b5a2b;
      if (p.state === 'planted') color = 0x6f4518;
      if (p.state === 'watered') color = 0x4a2e12;
      if (p.state === 'ready') color = 0xeab308;

      scene.graphics.fillStyle(color, 1);
      scene.graphics.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    }
  }
  scene.graphics.fillStyle(0x38bdf8, 1);
  scene.graphics.fillCircle(player.x * TILE + TILE / 2, player.y * TILE + TILE / 2, 16);
}

function interact() {
  const p = state.plots[player.y][player.x];
  if (p.state === 'ready') {
    p.state = 'grass';
    p.days = 0;
    state.gold += 25;
  } else if (state.tool === 'hoe' && p.state === 'grass') {
    p.state = 'tilled';
  } else if (state.tool === 'seed' && p.state === 'tilled') {
    p.state = 'planted';
    p.days = 0;
  } else if (state.tool === 'water' && p.state === 'planted') {
    p.state = 'watered';
  }
  updateHud();
}

function nextDay() {
  state.day += 1;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = state.plots[r][c];
      if (p.state === 'watered') {
        p.days += 1;
        p.state = p.days >= 2 ? 'ready' : 'planted';
      }
    }
  }
  updateHud();
}

new Phaser.Game({
  type: Phaser.AUTO,
  width: COLS * TILE,
  height: ROWS * TILE,
  parent: 'game',
  scene: {
    create() {
      this.graphics = this.add.graphics();
      draw(this);
      updateHud();

      this.input.keyboard.on('keydown', (e) => {
        if (e.key === 'ArrowUp' || e.key === 'w') player.y = Math.max(0, player.y - 1);
        if (e.key === 'ArrowDown' || e.key === 's') player.y = Math.min(ROWS - 1, player.y + 1);
        if (e.key === 'ArrowLeft' || e.key === 'a') player.x = Math.max(0, player.x - 1);
        if (e.key === 'ArrowRight' || e.key === 'd') player.x = Math.min(COLS - 1, player.x + 1);
        if (e.key === ' ') interact();
        if (e.key === '1') state.tool = 'hoe';
        if (e.key === '2') state.tool = 'seed';
        if (e.key === '3') state.tool = 'water';
        updateHud();
        draw(this);
      });

      document.getElementById('sleepBtn').onclick = () => {
        nextDay();
        draw(this);
      };
    }
  }
});
