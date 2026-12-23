import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { texture } from './scene.js';

// An independently lit orthographic close-up of the real-size control deck.
// All control hit areas are positioned over their projected 3D counterparts.
export function createPanel(canvas, baking = false) {
  const r = new T.WebGLRenderer({
    canvas,
    alpha: baking,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 1.1, -1.1, 0.1, 30);
  camera.position.set(0, 8, 5.8);
  camera.lookAt(0, 0, 0);
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(r);
  const sky = pmrem.fromScene(room, 0.012);
  room.dispose();
  pmrem.dispose();
  scene.environment = sky.texture;
  scene.environmentIntensity = 0.52;
  const sun = new T.DirectionalLight('#fff5e6', 1.25);
  sun.position.set(-3, 7, -1);
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffc8db, 0.36));
  const shell = (color, roughness = 0.26, metalness = 0.05, clearcoat = 0.52, extra = {}) =>
    new T.MeshPhysicalMaterial({
      color,
      roughness,
      metalness,
      clearcoat,
      clearcoatRoughness: 0.18,
      ...extra,
    });
  const steel = shell('#e6e5ec', 0.2, 0.96, 0.12),
    pink = shell('#fb92c3', 0.32, 0.15),
    rubber = shell('#47314f', 0.68, 0.24, 0);
  const shade = shell('#9c557d', 0.42, 0.55, 0.15),
    white = shell('#fff9f3', 0.29, 0.1);
  const neon = new T.MeshBasicMaterial({ color: '#fff8dc' });
  function add(parent, geo, mat, x, y, z) {
    const item = new T.Mesh(geo, mat);
    parent.add(item);
    item.position.set(x, y, z);
    return item;
  }
  function cuboid(g, x, y, z, w, h, d, m, bevel = 0.02) {
    return add(g, new RoundedBoxGeometry(w, h, d, 3, bevel), m, x, y, z);
  }
  function ring(g, rad, t, y, m, z = 0) {
    const obj = add(g, new T.TorusGeometry(rad, t, 14, 80), m, 0, y, z);
    obj.rotation.x = -Math.PI / 2;
    return obj;
  }
  function disk(g, rad, y, h, m, z = 0, x = 0, b = rad) {
    return add(g, new T.CylinderGeometry(rad, b, h, 80), m, x, y, z);
  }
  function group(parent = scene) {
    const obj = new T.Group();
    parent.add(obj);
    return obj;
  }
  // Projected contact shadows remain in place as the lever pivots above the socket.
  const soft = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
    g.addColorStop(0, '#491631a8');
    g.addColorStop(0.59, '#54204755');
    g.addColorStop(1, '#73215600');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const shadow = (g, w, d, x, z) => {
    const sh = add(
      g,
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false }),
      x,
      0.009,
      z,
    );
    sh.rotation.x = -Math.PI / 2;
    return sh;
  };
  const left = group(),
    right = group(),
    dial = group(),
    surface = group();
  const stick = group(left),
    key = group(right);
  shadow(left, 1.6, 1.58, 0.034, 0.076);
  const ballShadow = shadow(left, 1.07, 1.02, 0.42, 0.13);
  disk(left, 0.586, 0.044, 0.069, shade);
  ring(left, 0.55, 0.039, 0.074, steel);
  disk(left, 0.492, 0.091, 0.07, white);
  ring(left, 0.454, 0.025, 0.115, pink);
  disk(left, 0.409, 0.133, 0.058, rubber);
  ring(left, 0.372, 0.027, 0.156, steel);
  // Accordion boot, shaft and a lacquered ball.
  for (let i = 0; i < 3; i++) ring(left, 0.293 - i * 0.047, 0.041, 0.174 + i * 0.032, rubber);
  disk(stick, 0.123, 0.477, 0.61, steel);
  ring(stick, 0.133, 0.275 * 0.11, 0.612, steel);
  const jewel = shell('#f32771', 0.22, 0.1, 0.92, { clearcoatRoughness: 0.073 });
  add(stick, new T.SphereGeometry(0.432, 64, 40), jewel, 0, 0.902, 0);
  const dot = add(
    stick,
    new T.SphereGeometry(1, 24, 18),
    new T.MeshBasicMaterial({ color: '#fffafc', transparent: true, opacity: 0.74 }),
    -0.178,
    1.292,
    0.085,
  );
  dot.scale.set(0.105, 0.016, 0.057);
  dot.rotation.z = 0.42;
  const dot2 = add(stick, new T.SphereGeometry(0.033, 16, 12), neon, -0.284, 1.217, 0.091);
  const arrowShape = new T.Shape();
  arrowShape.moveTo(-0.092, -0.055);
  arrowShape.lineTo(0.092, -0.055);
  arrowShape.lineTo(0, 0.055);
  arrowShape.closePath();
  const triangle = new T.ShapeGeometry(arrowShape),
    ink = new T.MeshBasicMaterial({ color: '#ba5981', side: T.DoubleSide });
  for (let k = 0; k < 4; k++) {
    const holder = group(left);
    holder.rotation.y = (k * Math.PI) / 2;
    const marker = add(holder, triangle, ink, 0, 0.016, -0.695);
    marker.rotation.x = -Math.PI / 2;
  }
  shadow(right, 1.93, 1.96, 0.065, 0.06);
  disk(right, 0.733, 0.062, 0.108, shade, 0, 0, 0.759);
  ring(right, 0.704, 0.046, 0.11, steel);
  disk(right, 0.666, 0.147, 0.082, white);
  ring(right, 0.632, 0.028, 0.169, white);
  disk(right, 0.585, 0.178, 0.06, rubber);
  ring(right, 0.552, 0.024, 0.216, steel);
  disk(key, 0.505, 0.251, 0.19, shell('#eb7724', 0.21, 0.18), 0, 0, 0.513);
  const cap = shell('#ffb72d', 0.246, 0.04, 0.86);
  ring(key, 0.449, 0.065, 0.335, cap);
  const legend = texture(512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(198, 120, 22, 256, 256, 300);
    g.addColorStop(0, '#fff48f');
    g.addColorStop(0.5, '#ffda50');
    g.addColorStop(1, '#ffab24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 121px Fred, sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 21;
    ctx.strokeStyle = '#fffcdf';
    ctx.strokeText('CATCH', 256, 265);
    ctx.fillStyle = '#ad441c';
    ctx.fillText('CATCH', 256, 265);
    for (const y of [120, 399]) {
      for (const x of [204, 256, 308]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = '#fffce2';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const d = (i % 2 ? 0.48 : 1) * (x === 256 ? 26 : 17),
            a = (i * Math.PI) / 5;
          ctx.lineTo(Math.sin(a) * d, -Math.cos(a) * d);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  });
  const top = add(
    key,
    new T.CircleGeometry(0.453, 96),
    shell('#ffffff', 0.3, 0.04, 0.45, { map: legend }),
    0,
    0.399,
    0,
  );
  top.rotation.x = -Math.PI / 2;
  const display = texture(512, 256, () => {}),
    ctx = display.image.getContext('2d');
  shadow(dial, 3.28, 1.95, 0.027, 0.025);
  cuboid(dial, 0, 0.025, 0, 2.66, 0.105, 1.48, shade, 0.052);
  cuboid(dial, 0, 0.078, 0, 2.61, 0.104, 1.43, steel, 0.051);
  cuboid(dial, 0, 0.126, 0, 2.525, 0.064, 1.347, rubber, 0.032);
  const screen = add(
    dial,
    new T.PlaneGeometry(2.394, 1.207),
    new T.MeshBasicMaterial({ map: display }),
    0,
    0.16,
    0,
  );
  screen.rotation.x = -Math.PI / 2;
  // Satin acrylic, printed curves under the clearcoat, steel screws and two speakers.
  const deckMap = texture(2048, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    ['#c86795', '#ffb8d0', '#ffdeea', '#ffdeec', '#ffc6db', '#fb86b3'].forEach((col, i) =>
      g.addColorStop(i / 5, col),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff60';
    for (let i = 0; i < 56; i++)
      for (let j = 0; j < 15; j++) {
        c.beginPath();
        c.arc(i * 39 + (j % 2) * 20, j * 36, 3, 0, Math.PI * 2);
        c.fill();
      }
    for (const side of [-1, 1]) {
      c.save();
      c.translate(w / 2, 0);
      c.scale(side, 1);
      for (const [y, color, thick] of [
        [36, '#f582ab', 120],
        [10, '#ffc8d8', 20],
        [-11, '#fff', 7],
      ]) {
        c.strokeStyle = color;
        c.lineWidth = thick;
        c.beginPath();
        c.moveTo(280, 570 + y);
        c.bezierCurveTo(712, 564 + y, 960, 466 + y, 994, -20 + y);
        c.stroke();
      }
      for (const [x, y, r] of [
        [307, 185, 28],
        [354, 145, 13],
        [833, 309, 29],
        [875, 345, 14],
        [812, 126, 19],
        [318, 340, 16],
      ]) {
        c.fillStyle = '#fff6';
        c.beginPath();
        for (let n = 0; n < 8; n++) {
          const a = (n * Math.PI) / 4,
            d = n % 2 ? r * 0.34 : r;
          c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 1.55);
        }
        c.closePath();
        c.fill();
      }
      c.restore();
    }
    c.save();
    c.transform(1, 0, -0.39, 1, 0, 0);
    c.fillStyle = '#fff3';
    for (const x of [150, 208, 1100, 1792]) c.fillRect(x, 0, x === 208 ? 304 : 41, 512);
    c.restore();
  });
  const plane = add(
    surface,
    new T.PlaneGeometry(1, 3.04),
    shell('#fff6fc', 0.33, 0.085, 0.36, {
      map: deckMap,
      clearcoatRoughness: 0.29,
      envMapIntensity: 0.34,
    }),
    0,
    0,
    0,
  );
  plane.rotation.x = -Math.PI / 2;
  const rails = [
    [-1.296, 0.082, pink],
    [-1.214, 0.04, steel],
    [-1.171, 0.025, white],
    [1.273, 0.078, pink],
    [1.319, 0.035, white],
  ].map(([z, h, m]) => cuboid(surface, 0, 0.034, z, 1, h, h * 1.75, m, 0.024));
  const screws = [],
    speakers = [];
  for (const side of [-1, 1]) {
    const sp = group();
    speakers.push(sp);
    for (let i = 0; i < 5; i++) {
      const z = i * 0.124 - 0.248,
        w = 0.68 - Math.abs(i - 2) * 0.095;
      cuboid(sp, 0, 0.0, z, w, 0.048, 0.084, white);
      cuboid(sp, 0, 0.012, z - 0.014, w, 0.043, 0.068, shade);
      cuboid(sp, 0, 0.017, z - 0.018, w - 0.042, 0.044, 0.043, rubber);
    }
    for (const end of [-1, 1]) {
      const fix = group();
      screws.push(fix);
      fix.position.z = end * 0.95;
      fix.rotation.y = side * end * 0.6;
      shadow(fix, 0.235, 0.235, 0.018, 0.022);
      disk(fix, 0.079, 0.019, 0.03, steel, 0, 0, 0.096);
      ring(fix, 0.069, 0.011, 0.032, steel);
      for (let k = 0; k < 2; k++)
        cuboid(fix, 0, 0.035, 0, 0.099, 0.008, 0.017, rubber, 0.003).rotation.y = (k * Math.PI) / 2;
    }
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      W = (2.2 * w) / h;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 2112 / w));
    r.setSize(w, h, false);
    camera.left = -W / 2;
    camera.right = W / 2;
    camera.updateProjectionMatrix();
    plane.scale.x = W;
    rails.forEach((bar) => (bar.scale.x = W));
    const stickArea = document.getElementById('stick').getBoundingClientRect();
    const spacing =
      (2.2 * (canvas.getBoundingClientRect().left + w / 2 - stickArea.x - stickArea.width * 0.5)) / h;
    const factor = Math.min(1, W * 0.168);
    left.position.set(-spacing, 0, 0.074);
    right.position.set(spacing, 0, -0.042);
    dial.position.z = -0.118;
    left.scale.setScalar(factor);
    right.scale.setScalar(factor * 1.08);
    dial.scale.set(Math.min(1, W * 0.121), 1, Math.min(1, W * 0.154));
    screws.forEach((fix, i) => {
      fix.position.x = (i < 2 ? -1 : 1) * (W / 2 - 0.201);
      fix.scale.setScalar(Math.min(1, W * 0.1));
    });
    speakers.forEach((sp, i) => {
      sp.position.x = (i === 0 ? -1 : 1) * W * 0.426;
      sp.visible = W > 9.6;
    });
  }
  function draw(game, t, x, z, dt) {
    stick.rotation.z = T.MathUtils.damp(stick.rotation.z, -x * 0.47, 21, dt);
    stick.rotation.x = T.MathUtils.damp(stick.rotation.x, z * 0.45, 21, dt);
    ballShadow.position.x = 0.37 - stick.rotation.z * 0.87;
    ballShadow.position.z = 0.08 + stick.rotation.x * 0.82;
    key.position.y = T.MathUtils.damp(key.position.y, game.phase === 'lower' ? -0.131 : 0, 30, dt);
    drawRadar(ctx, game, t);
    display.needsUpdate = true;
    r.render(scene, camera);
  }
  resize();
  if (baking) return { r, scene, camera, stick, key, resize, screen };
  return { draw, resize };
}

export function drawRadar(ctx, game, t) {
  const c = ctx,
    held = game.phase !== 'aim',
    grad = c.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#271c40');
  grad.addColorStop(1, '#483363');
  c.fillStyle = grad;
  c.fillRect(0, 0, 512, 256);
  for (let y = 16; y < 256; y += 16) {
    for (let x = 16; x < 512; x += 16) {
      c.fillStyle = '#bdb3e53a';
      c.fillRect(x, y, 2.4, 2.4);
    }
  }
  const toX = (x) => 256 + x * 48,
    toY = (z) => 128 + z * 65;
  for (const d of game.dolls) {
    const x = toX(d.x),
      y = toY(d.z),
      r = game.phase === 'carry' && d.y > 2.45 ? 25 : 20;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = d.z > 0 ? '#ff9ecf' : '#acbcff';
    c.shadowBlur = 14;
    c.shadowColor = c.fillStyle;
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = '#fff9';
    c.beginPath();
    c.arc(x - 6, y - 7, 5, 0, Math.PI * 2);
    c.fill();
  }
  const x = toX(game.claw.x),
    y = toY(game.claw.z);
  c.strokeStyle = held ? '#fff795' : '#7effec';
  c.shadowColor = c.strokeStyle;
  c.shadowBlur = 8;
  c.lineWidth = 6;
  c.beginPath();
  c.arc(x, y, 29 + Math.sin(t * 5) * 1.6, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(x, y);
    c.rotate((i * Math.PI) / 2);
    c.beginPath();
    c.moveTo(17, 0);
    c.lineTo(41, 0);
    c.stroke();
    c.restore();
  }
  c.shadowBlur = 0;
  c.fillStyle = '#ffffff14';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(230, 0);
  c.lineTo(70, 256);
  c.lineTo(0, 256);
  c.fill();
  c.fillStyle = '#11092d18';
  for (let y = 0; y < 256; y += 5) c.fillRect(0, y, 512, 1);
}
