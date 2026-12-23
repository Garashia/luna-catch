// CPU path for browsers with graphics acceleration disabled. Both modes run
// the same Bullet world. Only the static cabinet and mechanical parts are baked.
import { renderPortrait } from './portrait.js';
import { drawRadar } from './panel.js';
import { BACK_HEIGHT } from './physics.js';

const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
function fit(canvas) {
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  const scale = Math.min(2, devicePixelRatio || 1, 1920 / width);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  return { width, height, ctx };
}
export async function compactRenderer() {
  const images = {};
  await Promise.all(
    ['front', 'above', 'deck', 'small', 'controls', 'claw'].map(async (name) => {
      const img = new Image();
      img.src = new URL('../assets/compact/' + name + '.webp', import.meta.url);
      await img.decode();
      images[name] = img;
    }),
  );
  return {
    createStage: (canvas, configs) => compactStage(canvas, configs, images),
    createPanel: (canvas) => compactPanel(canvas, images),
    renderPortrait,
  };
}
function compactStage(canvas, configs, images) {
  let { width, height, ctx } = fit(canvas);
  let unit = 1,
    pan = 0;
  const sprites = [],
    positions = [];
  function resize() {
    ({ width, height, ctx } = fit(canvas));
  }
  function replace(index) {
    sprites[index] = null;
  }
  function pick(x, y) {
    let id = -1,
      dist = unit;
    positions.forEach((p, i) => {
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < dist) {
        id = i;
        dist = d;
      }
    });
    return id;
  }
  function draw(game, t, dt, above) {
    const claw = game.claw,
      A = width / height;
    const extent = above ? clamp(11.25 / A, 7.36, 11.2) : clamp(10.48 / A, 6.95, 10.5);
    unit = height / extent;
    const limit = Math.max(0, 5.12 - extent * A * 0.47);
    pan += (clamp(claw.x, -limit, limit) - pan) * (1 - Math.exp(-dt * 8));
    const mid = width * 0.5 - unit * pan;
    ctx.fillStyle = '#a481cf';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(
      above ? images.above : images.front,
      mid - unit * 8,
      height * 0.5 - unit * 5.6,
      16 * unit,
      11.2 * unit,
    );
    const rad = above ? 0.973 : 0.263,
      cy = above ? 2.34 : 2.88,
      cos = Math.cos(rad),
      sin = Math.sin(rad);
    function screen(x, y, z) {
      const size = (unit * 15.95) / (15.95 - (y - cy) * sin - z * cos);
      return { x: mid + size * x, y: height * 0.5 - size * ((y - cy) * cos - z * sin), size };
    }
    // Paint in depth order and retain the impact tilt reported by Bullet.
    const rack = [...game.dolls].sort((a, b) => (a.z - b.z) * cos + (a.y - b.y) * sin);
    const target = screen(claw.x, (claw.z < 0 ? BACK_HEIGHT : 0) + 0.37, claw.z);
    ctx.lineWidth = 2.7;
    ctx.strokeStyle = '#f74481c9';
    ctx.beginPath();
    ctx.ellipse(target.x, target.y, target.size * 0.68, target.size * 0.68 * sin, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (const d of rack) {
      if (!d.visible) continue;
      const pos = screen(d.x, d.y + 0.14, d.z),
        size = pos.size * 2.56;
      positions[d.id] = pos;
      const ground = d.z < 0 ? BACK_HEIGHT : 0;
      if (d.y < ground + 1.68) {
        const p = screen(d.x, ground + 0.018, d.z);
        ctx.fillStyle = '#6c315844';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 0.5, p.size * 0.35 * sin, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      const slot = (sprites[d.id] ??= {});
      const key = above ? 'above' : 'front';
      if (!slot[key])
        slot[key] = renderPortrait(configs[d.id], 2 * d.qy + d.x * 0.037, above ? 0.75 : 0.174, 288);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(-2 * Math.atan2(d.qz, d.qw));
      ctx.drawImage(slot[key], -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    const head = screen(claw.x, claw.y - 0.34, claw.z),
      side = 3.1 * head.size;
    const root = screen(claw.railX, 6.95, claw.railZ);
    const base = screen(claw.x, claw.y + 0.84, claw.z);
    ctx.save();
    ctx.translate(root.x, root.y);
    ctx.fillStyle = '#fff7fc';
    ctx.strokeStyle = '#bb8bcc';
    ctx.lineWidth = unit * 0.045;
    ctx.beginPath();
    ctx.roundRect(-unit * 0.7, -unit * 0.14, unit * 1.4, unit * 0.28, unit * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fa7eac';
    ctx.fillRect(-unit * 0.23, -unit * 0.03, unit * 0.46, unit * 0.06);
    ctx.translate(0, unit * 0.14);
    ctx.rotate(-Math.atan2(base.x - root.x, base.y - root.y - unit * 0.14));
    const length = Math.hypot(base.x - root.x, base.y - root.y - unit * 0.14);
    ctx.fillStyle = '#936ab6';
    ctx.fillRect(-unit * 0.1, 0, unit * 0.2, length);
    ctx.strokeStyle = '#e5b2fc';
    ctx.lineWidth = unit * 0.046;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let n = 1; n <= 140; n++)
      ctx.lineTo(unit * 0.14 * Math.sin((n / 140) * 23 * Math.PI), (n / 140) * length);
    ctx.stroke();
    ctx.restore();
    ctx.drawImage(
      images.claw,
      Math.round(claw.closed * 5) * 320,
      above ? 320 : 0,
      320,
      320,
      head.x - side / 2,
      head.y - side / 2,
      side,
      side,
    );
  }
  return {
    draw,
    resize,
    pick,
    replace,
    get unit() {
      return unit;
    },
  };
}
function compactPanel(canvas, images) {
  const screen = document.createElement('canvas');
  screen.width = 512;
  screen.height = 256;
  const display = screen.getContext('2d');
  let layout,
    lever = 0,
    depth = 0,
    pressed = 0;
  function resize() {
    const { width: w, height: h, ctx: c } = fit(canvas);
    const margin = canvas.getBoundingClientRect().left;
    const center = (id) => {
      const b = document.getElementById(id).getBoundingClientRect();
      return b.left + b.width / 2 - margin;
    };
    const l = center('stick'),
      r = center('catch'),
      compact = w / h < 4.12;
    const deck = compact ? images.small : images.deck;
    const u = compact ? 161 : 436,
      unit = Math.min(h / 300, w / deck.width);
    const hudWidth = compact ? 254 : 326;
    const width = Math.min((hudWidth * h) / 300, w * 0.29);
    const radius = Math.min(124 * unit, (r - l - width) * 0.45);
    // Stretch the empty spaces between hardware so touch targets stay aligned.
    const sx = [0, u - 124, u + 124, deck.width / 2 - hudWidth / 2 - 12];
    const tx = [0, l - radius, l + radius, w / 2 - width / 2 - 12 * unit];
    sx.push(
      ...sx
        .slice()
        .reverse()
        .map((x) => deck.width - x),
    );
    tx.push(
      ...tx
        .slice()
        .reverse()
        .map((x) => w - x),
    );
    layout = { w, h, c, l, r, deck, sx, tx, unit, width, compact };
  }
  function draw(game, t, x, z, dt) {
    const { w, h, c, l, r, deck, sx, tx, unit, width, compact } = layout;
    for (let i = 0; i < tx.length - 1; i++) {
      c.drawImage(
        deck,
        sx[i],
        0,
        sx[i + 1] - sx[i],
        300,
        Math.floor(tx[i]),
        0,
        Math.ceil(tx[i + 1]) - Math.floor(tx[i]),
        h,
      );
    }
    drawRadar(display, game, t);
    c.drawImage(screen, (w - width) / 2, h * 0.192, width, h * 0.445);
    const k = 1 - Math.exp(-21 * dt);
    lever += (x - lever) * k;
    depth += (z - depth) * k;
    pressed += ((game.phase === 'lower' ? 1 : 0) - pressed) * k;
    const dx = lever * 52 * unit,
      dy = depth * 0.12 * h;
    const size = 300 * unit;
    c.lineCap = 'round';
    for (const [thick, color] of [
      [31, '#69405a'],
      [23, '#b7a8b5'],
      [9, '#fff'],
    ]) {
      c.strokeStyle = color;
      c.lineWidth = thick * unit;
      c.beginPath();
      c.moveTo(l, h * 0.487);
      c.lineTo(l + dx, h * 0.29 + dy);
      c.stroke();
    }
    c.drawImage(
      images.controls,
      0,
      0,
      300,
      300,
      l - size * 0.5 + dx,
      h * 0.28 - size * 0.28 + dy,
      size,
      size,
    );
    c.drawImage(
      images.controls,
      300,
      0,
      300,
      300,
      r - size * 0.5,
      h * (0.416 + pressed * 0.042) - size * 0.41,
      size,
      size,
    );
  }
  resize();
  return { resize, draw };
}
