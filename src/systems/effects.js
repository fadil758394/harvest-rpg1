import { event, game } from "melonjs";

/**
 * Sistem Efek Visual & Label Dunia pada overlay 2D canvas yang tersinkron
 * 1:1 dengan kamera melonJS (bekerja identik di WebGPU, WebGL2 & Canvas).
 */
const particles = [];
const floatingTexts = [];
const frameLabels = [];
const frameIcons = [];
let overlayLoopBound = false;
let lastOverlayTime = 0;

export function initOverlayLoop() {
  if (overlayLoopBound) return;
  overlayLoopBound = true;
  lastOverlayTime = performance.now();
  event.on(event.GAME_AFTER_DRAW, () => {
    const now = performance.now();
    const dtSec = Math.min(Math.max((now - lastOverlayTime) / 1000, 0), 0.05);
    lastOverlayTime = now;
    tickAndDrawOverlay(dtSec);
  });
}

function drawRoundedPill(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

export function spawnParticles(wx, wy, color = "#fde047", count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 28 + Math.random() * 82;
    particles.push({
      x: wx,
      y: wy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 22,
      life: 0.35 + Math.random() * 0.3,
      maxLife: 0.65,
      size: 3 + Math.random() * 3,
      color,
    });
  }
}

export function spawnText(wx, wy, text, color = "#fef08a") {
  floatingTexts.push({
    x: wx,
    y: wy,
    text,
    color,
    life: 1.05,
    maxLife: 1.05,
  });
}

export function queueWorldLabel(wx, wy, text, bg = "rgba(34, 21, 13, 0.88)") {
  frameLabels.push({ x: wx, y: wy, text, bg });
}

export function queueWorldIcon(wx, wy, emoji, glowColor = "rgba(254, 240, 138, 0.35)") {
  frameIcons.push({ x: wx, y: wy, emoji, glowColor });
}

export function clearWorldEffects() {
  particles.length = 0;
  floatingTexts.length = 0;
  frameLabels.length = 0;
  frameIcons.length = 0;
}

export function tickAndDrawOverlay(dtSec) {
  const overlay = document.getElementById("fx-overlay");
  const mainCanvas = game.renderer?.getCanvas?.() || document.querySelector("#melon-screen canvas");
  const vp = game.viewport;
  if (!overlay || !mainCanvas || !vp) {
    frameLabels.length = 0;
    frameIcons.length = 0;
    return;
  }

  // Samakan ukuran & posisi overlay persis dengan canvas melonJS di layar
  const rect = mainCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    frameLabels.length = 0;
    frameIcons.length = 0;
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);
  if (overlay.width !== targetW || overlay.height !== targetH) {
    overlay.width = targetW;
    overlay.height = targetH;
  }
  overlay.style.left = `${rect.left}px`;
  overlay.style.top = `${rect.top}px`;
  overlay.style.width = `${rect.width}px`;
  overlay.style.height = `${rect.height}px`;

  const ctx = overlay.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, overlay.width, overlay.height);

  // Proyeksi koordinat dunia -> layar overlay
  const scaleX = (rect.width / vp.width) * dpr;
  const scaleY = (rect.height / vp.height) * dpr;
  const camX = vp.pos.x;
  const camY = vp.pos.y;

  const toScreenX = (wx) => (wx - camX) * scaleX;
  const toScreenY = (wy) => (wy - camY) * scaleY;

  // 1. Ikon emoji dunia (Forage, dll.)
  for (const ic of frameIcons) {
    const sx = toScreenX(ic.x);
    const sy = toScreenY(ic.y);
    if (sx < -40 || sy < -40 || sx > overlay.width + 40 || sy > overlay.height + 40) continue;

    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 11 * scaleY, 11 * scaleX, 4.5 * scaleY, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ic.glowColor;
    ctx.beginPath();
    ctx.arc(sx, sy, 13 * scaleX, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `${Math.round(20 * scaleY)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ic.emoji, sx, sy);
  }

  // 2. Pill Label Dunia
  const fontPx = Math.max(10, Math.round(11 * scaleY));
  ctx.font = `700 ${fontPx}px 'Fredoka', 'Nunito', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const lb of frameLabels) {
    const sx = toScreenX(lb.x);
    const sy = toScreenY(lb.y);
    if (sx < -120 || sy < -40 || sx > overlay.width + 120 || sy > overlay.height + 40) continue;

    const padX = 7 * scaleX;
    const h = Math.max(16, 16.5 * scaleY);
    const w = ctx.measureText(lb.text).width + padX * 2;
    const r = Math.min(6 * scaleY, h / 2);

    ctx.fillStyle = lb.bg;
    ctx.strokeStyle = "rgba(240, 192, 90, 0.62)";
    ctx.lineWidth = Math.max(1, 1.1 * dpr);
    drawRoundedPill(ctx, sx - w / 2, sy - h / 2, w, h, r);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff8e1";
    ctx.fillText(lb.text, sx, sy + 0.5 * dpr);
  }

  // 3. Partikel
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dtSec;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dtSec;
    p.y += p.vy * dtSec;
    p.vy += 120 * dtSec;

    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    const sx = toScreenX(p.x);
    const sy = toScreenY(p.y);
    const sz = p.size * scaleX;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
  }

  // 4. Teks Melayang (Floating Text)
  const floatFont = Math.max(12, Math.round(13 * scaleY));
  ctx.font = `800 ${floatFont}px 'Fredoka', 'Nunito', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.life -= dtSec;
    if (ft.life <= 0) {
      floatingTexts.splice(i, 1);
      continue;
    }
    ft.y -= 28 * dtSec;
    const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
    const sx = toScreenX(ft.x);
    const sy = toScreenY(ft.y);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = Math.max(2, 2.5 * dpr);
    ctx.strokeStyle = "rgba(18, 12, 8, 0.85)";
    ctx.strokeText(ft.text, sx, sy);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, sx, sy);
  }

  ctx.restore();
  frameLabels.length = 0;
  frameIcons.length = 0;
}
