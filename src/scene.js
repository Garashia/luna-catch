import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeClaw } from './claw.js';
import { makeDoll, disposeDoll } from './dolls.js';
import { BACK_HEIGHT, CHUTE, SLOTS } from './physics.js';

export function lightScene(scene, renderer) {
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  const reflection = pm.fromScene(room, 0.035);
  room.dispose();
  pm.dispose();
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.3;
  const key = new T.DirectionalLight(0xfffcfa, 2.06),
    rim = new T.DirectionalLight(0xfffaff, 1.1);
  key.position.set(-4, 7, 5);
  rim.position.set(5, 4, -6);
  scene.add(new T.HemisphereLight(0xfffaff, 0xffdcec, 1.78), key, rim);
  return reflection;
}
export function texture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function randomSequence(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function nightSky() {
  // The cabinet back print. All art is drawn locally, including the crescent and comet tails.
  const rand = randomSequence(405);
  return texture(2560, 1440, (c, w, h) => {
    const band = c.createLinearGradient(0, 0, 0, h);
    ['#56419f', '#7463cb', '#9684e6', '#bfa2f5', '#ffaeda', '#ffd8ee'].forEach((v, i) =>
      band.addColorStop(i / 5, v),
    );
    c.fillStyle = band;
    c.fillRect(0, 0, w, h);
    function ball(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    function glow(x, y, r, clr) {
      const grad = c.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, clr);
      grad.addColorStop(1, 'transparent');
      ball(x, y, r, grad);
    }
    glow(1330, 820, 900, '#ffc5f386');
    glow(2000, 720, 520, '#b2edff70');
    for (let i = 0; i < 600; i++) {
      let x = rand() * w,
        y = rand() * h,
        r = rand();
      if (i % 8 === 0) {
        c.save();
        c.translate(x, y);
        c.scale(1, 1.38);
        c.fillStyle = i % 24 ? '#fffef6da' : '#ffeb8f';
        r = 6 + r * 13;
        c.beginPath();
        c.moveTo(0, -r);
        for (let n = 0; n < 4; n++) {
          c.quadraticCurveTo(0, 0, r, 0);
          c.rotate(Math.PI * 0.5);
        }
        c.fill();
        c.restore();
      } else ball(x, y, 1 + r * 3.7, i % 3 ? '#ffffffaa' : '#fff4c6a6');
    }
    // Far banks of clouds and fine gold thread orbits.
    for (let i = 0; i < 19; i++) {
      let x = rand() * w,
        y = rand() * 510 + 680;
      const shade = i % 2 ? '#ffdef531' : '#dcf4ff2c';
      c.save();
      c.translate(x, y);
      c.scale(0.45 + rand() * 0.75, 0.42 + rand() * 0.42);
      c.fillStyle = shade;
      c.beginPath();
      c.arc(-87, 0, 50, Math.PI, 2 * Math.PI);
      c.arc(32, 0, 78, Math.PI, 2 * Math.PI);
      c.arc(150, 0, 43, Math.PI, 2 * Math.PI);
      c.fill();
      c.restore();
    }
    c.save();
    c.translate(1300, 810);
    c.rotate(-0.18);
    c.strokeStyle = '#ffecbf68';
    c.lineWidth = 2;
    for (let n = 0; n < 2; n++) {
      c.beginPath();
      c.ellipse(0, 0, 1020 + n * 16, 225 + n * 10, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
    // Crescent
    c.save();
    c.translate(786, 730);
    c.scale(0.81, 0.81);
    c.rotate(-0.25);
    glow(0, 0, 290, '#ffeec69c');
    c.lineJoin = 'round';
    c.lineWidth = 13;
    c.strokeStyle = '#fff7c7';
    c.beginPath();
    c.moveTo(18, -132);
    c.bezierCurveTo(-187, -152, -191, 126, -9, 132);
    c.quadraticCurveTo(87, 138, 124, 47);
    c.bezierCurveTo(-20, 114, -83, -72, 18, -132);
    const gold = c.createLinearGradient(0, -120, 0, 130);
    gold.addColorStop(0, '#fffdc4');
    gold.addColorStop(1, '#ffd262');
    c.fillStyle = gold;
    c.stroke();
    c.fill();
    c.restore();
    // trailing rainbow
    c.save();
    c.translate(1710, 710);
    c.rotate(-0.38);
    c.lineCap = 'round';
    ['#ff92c9', '#ffdc8a', '#fffed5', '#84eadb', '#9ec6ff'].forEach((color, n) => {
      c.strokeStyle = color;
      c.lineWidth = 25;
      c.beginPath();
      c.moveTo(0, n * 24);
      c.bezierCurveTo(225, -160 + n * 24, 460, -50 + n * 24, 690, -335 + n * 24);
      c.stroke();
    });
    c.restore();
    for (let row = 0; row < 3; row++) {
      let color = ['#ffe4fb', '#ffeff8', '#fff8fd'][row];
      c.beginPath();
      c.moveTo(-250, h);
      for (let i = -1; i < 17; i++) {
        const x = i * 180 + row * 63,
          y = 1100 + row * 116 + Math.cos((x - 1280) * 0.006) * 75;
        if (i === -1) c.lineTo(x - 90, y);
        c.bezierCurveTo(x - 90, y - 120 - rand() * 75, x + 90, y - 120 - rand() * 75, x + 90, y);
      }
      c.lineTo(2700, h);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.strokeStyle = '#fffbff';
      c.lineWidth = 6;
      c.stroke();
    }
  });
}
function starGeo(r) {
  const pts = [],
    s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    pts.push(new T.Vector2(Math.sin(a), Math.cos(a)).multiplyScalar(r * (i % 2 ? 0.58 : 1)));
  }
  for (let i = 0; i < 10; i++) {
    const p = pts[i],
      p1 = p.clone().lerp(pts[(i + 9) % 10], 0.19),
      p2 = p.clone().lerp(pts[(i + 1) % 10], 0.19);
    if (i === 0) s.moveTo(p1.x, p1.y);
    else s.lineTo(p1.x, p1.y);
    s.quadraticCurveTo(p.x, p.y, p2.x, p2.y);
  }
  s.closePath();
  return new T.ExtrudeGeometry(s, {
    depth: r * 0.16,
    bevelThickness: r * 0.11,
    bevelSize: r * 0.11,
    bevelSegments: 3,
    curveSegments: 5,
  });
}
export function createStage(canvas, configs, baking = false) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: baking,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(25, 1, 0.1, 55);
  const env = lightScene(scene, renderer);
  scene.background = new T.Color('#9685eb');
  const claw = makeClaw(env.texture);
  scene.add(claw.group);
  const ramp = new T.DataTexture(new Uint8Array([12, 12, 22, 35, 66, 97, 168, 230]), 8, 1, T.RedFormat);
  ramp.needsUpdate = true;
  const cache = new Map();
  function toon(color) {
    if (!cache.has(color)) cache.set(color, new T.MeshToonMaterial({ color, gradientMap: ramp }));
    return cache.get(color);
  }
  function mesh(geo, mat, x, y, z) {
    const obj = new T.Mesh(geo, typeof mat === 'string' ? toon(mat) : mat);
    obj.position.set(x, y, z);
    scene.add(obj);
    return obj;
  }
  const box = (w, h, d, x, y, z, material, r = 0.07) =>
    mesh(new RoundedBoxGeometry(w, h, d, 2, r), material, x, y, z);
  const flat = (color) => new T.MeshBasicMaterial({ color });
  mesh(new T.PlaneGeometry(18, 10.125), new T.MeshBasicMaterial({ map: nightSky() }), 0, 4.72, -3.55);
  // Rear wall lighting, stepped bed and side rails
  const edge = 5.28;
  const sidePrint = texture(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    ['#6952ae', '#8166cd', '#ae8fe9', '#e7b1de'].forEach((v, i) => g.addColorStop(i / 3, v));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe4ff2a';
    c.save();
    c.transform(1, 0, -0.42, 1, 0, 0);
    for (const x of [50, 265, 410, 835, 947, 1210]) c.fillRect(x, 0, x === 410 ? 240 : 36, h);
    c.restore();
    const rand = randomSequence(333);
    for (let i = 0; i < 95; i++) {
      const x = rand() * w,
        y = rand() * h,
        r = rand() * 16 + 6;
      c.fillStyle = i % 5 ? '#fff6ee67' : '#ffe194d4';
      c.beginPath();
      if (i % 3 === 0) {
        for (let n = 0; n < 8; n++) {
          let a = (n * Math.PI) / 4,
            d = r * (n % 2 ? 0.3 : 1);
          c.lineTo(x + Math.cos(a) * d * 1.5, y + Math.sin(a) * d);
        }
      } else c.arc(x, y, rand() * 5 + 0.5, 0, Math.PI * 2);
      c.fill();
    }
  });
  const liner = new T.MeshBasicMaterial({ map: sidePrint, side: T.DoubleSide });
  for (const side of [-1, 1]) {
    box(0.36, 8, 0.4, side * edge, 3.4, -3.22, '#c59af4');
    box(0.13, 8, 0.16, side * (edge - 0.045), 3.4, -2.99, flat('#fffbe4'));
    mesh(new T.PlaneGeometry(7.9, 9.4), liner, side * (edge + 0.28), 3.4, -0.44).rotation.y =
      (-side * Math.PI) / 2;
    box(0.14, 0.42, 5.6, side * edge, 0.1, -0.35, '#fe82b8');
    box(0.13, 0.13, 5.6, side * edge, 0.4, -0.35, flat('#fff1f7'));
    box(0.35, 7.8, 0.35, side * (edge + 0.34), 3.42, 2.43, '#fba1ce');
    box(0.115, 7.8, 0.095, side * (edge + 0.28), 3.42, 2.6, flat('#fff9d6'));
    for (const y of [1, 4.85, 6.2]) box(0.2, 0.12, 6, side * (edge + 0.36), y, -0.32, '#db9fea');
  }
  box(11.35, 0.19, 0.22, 0, 6.95, -2.6, '#fdeaff');
  box(11.35, 0.91, 5.86, 0, -0.46, -0.42, '#e697c7');
  box(11.25, BACK_HEIGHT + 0.04, 3.5, 0, BACK_HEIGHT / 2 - 0.02, -1.75, '#cb9dec');
  box(11.25, 0.065, 0.07, 0, BACK_HEIGHT - 0.05, 0.005, flat('#fff9ee'));
  // Hanging candy ornaments
  const twinkles = [],
    bead = new T.SphereGeometry(1, 16, 10);
  for (const [x, y, r, color, cord] of [
    [-4.61, 4.95, 0.32, '#ffabc8', 1],
    [-2.17, 5.16, 0.25, '#ffe282', 1],
    [-2.46, 3.85, 0.15, '#fcf4a5', 0],
    [-2.63, 4.87, 0.1, '#fff5bb', 0],
    [2.97, 4.56, 0.61, '#ffd253', 0],
    [2.02, 5.63, 0.19, '#b5f7ff', 1],
    [4.38, 5.17, 0.3, '#ffadb7', 1],
    [4.81, 3.97, 0.17, '#fff5d8', 0],
    [-0.96, 3.6, 0.095, '#fffbd0', 0],
    [1.54, 4.04, 0.105, '#ffe3a6', 0],
  ]) {
    const st = mesh(starGeo(r), color, x, y, -3.1);
    st.rotation.z = x > 2 ? -0.22 : 0.27;
    twinkles.push(st);
    if (cord) {
      mesh(new T.CylinderGeometry(0.012, 0.012, 8 - y, 8), flat('#ffe3c8'), x, (y + 8) / 2, -3.08);
      for (let i = 0; i < 5; i++)
        mesh(bead, i % 2 ? '#fffaca' : '#ffafdd', x, y + r + 0.16 + i * 0.27, -3.08).scale.setScalar(
          i % 2 ? 0.037 : 0.06,
        );
    }
  }
  // Two layers of pastel beads. Instancing keeps the whole pit to a few draw calls.
  const rng = randomSequence(41),
    mats = ['#ff96bf', '#fff3ec', '#8dd9fa', '#dfadff', '#ffe49c', '#6de6cf', '#ffa6db', '#fffdf5'];
  const beads = [],
    specs = [],
    m = new T.Matrix4(),
    size = new T.Vector3(),
    rot = new T.Quaternion();
  for (let iz = 0; iz < 15; iz++) {
    const z = 2.37 - iz * 0.39;
    for (let ix = -13; ix <= 13; ix++) {
      const x = ix * 0.412 + (iz % 2 ? 0.2 : 0) + rng() * 0.075;
      const dist = Math.min(...SLOTS.map(([dx, dz]) => Math.hypot(x - dx, z - dz)));
      const nearChute = Math.hypot(x - CHUTE.x, z - CHUTE.z);
      if (nearChute < 0.82 || dist < 0.45) continue;
      const large = Math.abs(x) > 4.55 || z < -1.92,
        r = 0.17 + rng() * 0.095 + (large ? 0.05 : 0);
      const y =
        (z < 0 ? BACK_HEIGHT : 0) +
        rng() * 0.135 +
        (dist < 0.7 ? -0.13 : 0) +
        (large ? rng() * 0.39 : 0);
      beads.push([x, y, z, r, mats[Math.floor(rng() * mats.length)]]);
      specs.push([x - 0.083, y + 0.16, z + 0.113, 0.033]);
    }
  }
  function batch(data, material, geo, shine) {
    const objects = new T.InstancedMesh(geo, material, data.length);
    data.forEach(([x, y, z, r, color], i) => {
      m.compose(new T.Vector3(x, y, z), rot, size.set(r, r, r));
      objects.setMatrixAt(i, m);
      if (!shine) objects.setColorAt(i, new T.Color(color));
    });
    scene.add(objects);
  }
  batch(beads, toon('#ffffff'), bead, false);
  batch(specs, flat('#fffdfa'), new T.SphereGeometry(1, 6, 4), true);
  const ring = (outer, inner, h, y, mat) => {
    const shape = new T.Shape();
    shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
    const hole = new T.Path();
    hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const obj = mesh(
      new T.ExtrudeGeometry(shape, {
        depth: h,
        curveSegments: 44,
        bevelThickness: 0.018,
        bevelSize: 0.016,
        bevelSegments: 3,
      }),
      mat,
      CHUTE.x,
      y,
      CHUTE.z,
    );
    obj.rotation.x = -Math.PI * 0.5;
  };
  ring(0.806, 0.646, 0.28, 0.0, '#ef6ba7');
  ring(0.821, 0.62, 0.055, 0.28, '#fff5ed');
  ring(0.76, 0.675, 0.025, 0.34, '#ff98c3');
  mesh(new T.CylinderGeometry(0.651, 0.651, 0.08, 64), flat('#583969'), CHUTE.x, 0.068, CHUTE.z);
  box(11.6, 0.4, 0.26, 0, -0.19, 2.59, '#ee80ac');
  box(11.6, 0.075, 0.17, 0, 0.03, 2.59, '#fffcec');
  const shadowMap = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 63);
    g.addColorStop(0, '#38104bca');
    g.addColorStop(1, '#50116300');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const models = configs.map((config) => {
    const model = makeDoll(config);
    scene.add(model);
    return model;
  });
  const shadows = configs.map(() => {
    const obj = mesh(
      new T.PlaneGeometry(1.64, 1.3),
      new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }),
      0,
      0,
      0,
    );
    obj.rotation.x = -Math.PI / 2;
    return obj;
  });
  function replace(i, config) {
    scene.remove(models[i]);
    disposeDoll(models[i]);
    models[i] = makeDoll(config);
    scene.add(models[i]);
  }
  const view = new T.Vector3(),
    target = new T.Vector3(),
    ndc = new T.Vector3();
  let angle = 0,
    pan = 0,
    unit = 1,
    aspect = 1;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8, 1950 / w));
    renderer.setSize(w, h, false);
    aspect = w / h;
    cam.aspect = aspect;
  }
  function draw(game, t, dt, overhead) {
    const c = game.claw;
    angle = T.MathUtils.damp(angle, +overhead, 8, dt);
    const tight = aspect < 1.35;
    const height = Math.max(6.95, Math.min(10.5, 10.48 / aspect));
    const maxPan = Math.max(0, 5.12 - height * aspect * 0.47);
    pan = T.MathUtils.damp(pan, tight ? T.MathUtils.clamp(c.x, -maxPan, maxPan) : 0, 8, dt);
    const angleRad = 0.263 + angle * 0.71,
      dist = 15.95;
    view.set(pan, Math.sin(angleRad) * dist, Math.cos(angleRad) * dist);
    target.set(pan, 2.88 - angle * 0.54, 0);
    view.y += target.y;
    cam.position.copy(view);
    cam.lookAt(target);
    const extent = height + angle * (Math.max(7.36, Math.min(11.2, 11.25 / aspect)) - height);
    cam.fov = (2 * Math.atan((extent * 0.5) / dist) * 180) / Math.PI;
    cam.updateProjectionMatrix();
    unit = canvas.clientHeight / extent;
    claw.update(c, t, (c.z < 0 ? BACK_HEIGHT : 0) + 0.26);
    for (const d of game.dolls) {
      const obj = models[d.id],
        sh = shadows[d.id];
      obj.visible = d.visible;
      obj.position.set(d.x, d.y, d.z);
      obj.quaternion.set(d.qx, d.qy, d.qz, d.qw);
      const base = d.z < 0 ? BACK_HEIGHT : 0;
      sh.position.set(d.x, base + 0.022, d.z);
      sh.material.opacity = Math.max(0.07, 0.87 / (1 + Math.abs(d.y - 0.9 - base) * 2));
      sh.visible = d.visible;
    }
    twinkles.forEach((star, i) => (star.rotation.y = 0.27 * Math.sin(t * 1.2 + i)));
    renderer.render(scene, cam);
  }
  function pick(x, y) {
    let best = 1.0 * unit,
      id = -1;
    for (const model of models) {
      ndc.copy(model.position);
      ndc.y += 0.25;
      ndc.project(cam);
      const distance = Math.hypot(
        x - (1 + ndc.x) * canvas.clientWidth * 0.5,
        y - (1 - ndc.y) * canvas.clientHeight * 0.5,
      );
      if (distance < best) {
        best = distance;
        id = models.indexOf(model);
      }
    }
    return id;
  }
  if (baking) return { renderer, scene, cam, claw };
  resize();
  return {
    resize,
    draw,
    replace,
    pick,
    get unit() {
      return unit;
    },
  };
}
