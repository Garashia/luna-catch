import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const RAIL_Y = 6.95;
const CREAM = 0xfff9ef,
  WHITE = 0xfffbff,
  BLUSH = 0xffb8cf,
  ROSE = 0xff6599;
const BERRY = 0xc14374,
  INK = 0x77658e,
  LILAC = 0xc4b6d9;

// Bake each rigid assembly into a few draw calls. Coat colours live on vertices.
function assembly(materials) {
  const batches = new Map();
  function add(geometry, colour, x = 0, y = 0, z = 0, finish = 'enamel') {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.translate(x, y, z);
    const colors = new Float32Array(g.getAttribute('position').count * 3);
    const c = new THREE.Color(colour);
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    if (!batches.has(finish)) batches.set(finish, []);
    batches.get(finish).push(g);
  }
  function box(colour, w, h, d, radius, x, y, z, angle = 0, finish) {
    add(
      new RoundedBoxGeometry(w, h, d, radius < 0.027 ? 1 : 2, radius).rotateZ(angle),
      colour,
      x,
      y,
      z,
      finish,
    );
  }
  function disc(colour, radius, depth, x, y, z, finish) {
    add(
      new THREE.CylinderGeometry(radius, radius, depth, 28).rotateX(Math.PI / 2),
      colour,
      x,
      y,
      z,
      finish,
    );
  }
  function gleam(x, y, z, w, h, angle = 0) {
    add(
      new THREE.SphereGeometry(1, 12, 8).scale(w, h, 0.012).rotateZ(angle),
      0xfffdf6,
      x,
      y,
      z,
      'shine',
    );
  }
  function build(name) {
    const obj = new THREE.Group();
    obj.name = name;
    for (const [finish, geometries] of batches) {
      const combined = mergeGeometries(geometries);
      const mesh = new THREE.Mesh(combined, materials[finish]);
      mesh.castShadow = mesh.receiveShadow = finish !== 'shine';
      obj.add(mesh);
    }
    return obj;
  }
  return { add, box, disc, gleam, build };
}

// A turned shell, described from its base up to its crown.
function turned(points, segments = 48) {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}
function plate(shape, depth, bevel, curves = 5) {
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: curves,
  }).translate(0, 0, -depth * 0.5);
}

function roundedStar(radius) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      r = radius * (i % 2 ? 0.575 : 1);
    return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r);
  });
  const path = new THREE.Shape();
  pts.forEach((p, i) => {
    const t = i % 2 ? 0.15 : 0.245;
    const a = p.clone().lerp(pts[(i + 9) % 10], t);
    const b = p.clone().lerp(pts[(i + 1) % 10], t);
    if (!i) path.moveTo(a.x, a.y);
    else path.lineTo(a.x, a.y);
    path.quadraticCurveTo(p.x, p.y, b.x, b.y);
  });
  path.closePath();
  return path;
}

function makeShell(materials) {
  const { add, box, disc, gleam, build } = assembly(materials);
  add(
    turned([
      [0, -0.085],
      [0.31, -0.085],
      [0.42, -0.067],
      [0.49, -0.015],
      [0.5, 0.085],
      [0, 0.085],
    ]),
    INK,
  );
  add(
    turned([
      [0.26, -0.054],
      [0.48, -0.046],
      [0.57, -0.013],
      [0.6, 0.035],
      [0.61, 0.08],
      [0.6, 0.1],
    ]),
    0xe8dbff,
    0,
    0,
    0,
    'metal',
  );
  add(
    turned([
      [0.49, 0.016],
      [0.58, 0.018],
      [0.63, 0.033],
      [0.674, 0.065],
      [0.72, 0.12],
      [0.744, 0.18],
      [0.754, 0.24],
      [0.754, 0.293],
      [0.746, 0.31],
      [0.71, 0.32],
    ]),
    CREAM,
  );
  add(
    turned([
      [0.71, 0.295],
      [0.752, 0.305],
      [0.754, 0.33],
      [0.712, 0.348],
    ]),
    BERRY,
  );
  add(
    turned([
      [0.69, 0.325],
      [0.747, 0.325],
      [0.76, 0.34],
      [0.762, 0.384],
      [0.754, 0.45],
      [0.718, 0.541],
      [0.669, 0.61],
      [0.578, 0.69],
      [0.461, 0.756],
      [0.34, 0.799],
      [0.223, 0.817],
      [0, 0.823],
    ]),
    ROSE,
  );
  add(
    turned([
      [0.737, 0.383],
      [0.764, 0.39],
      [0.763, 0.406],
      [0.741, 0.415],
    ]),
    BLUSH,
  );
  // Glints follow the curve of the pink dome.
  add(
    new THREE.SphereGeometry(1, 18, 8)
      .scale(0.125, 0.035, 0.015)
      .rotateZ(0.48)
      .rotateX(-0.58)
      .rotateY(-0.55),
    0xffe5ec,
    -0.352,
    0.648,
    0.523,
    'shine',
  );
  add(
    new THREE.SphereGeometry(1, 10, 6).scale(0.033, 0.026, 0.018).rotateX(-0.62).rotateY(-0.85),
    0xffedf6,
    -0.497,
    0.576,
    0.465,
    'shine',
  );

  // Neck, strain relief and rubber gasket.
  add(
    turned([
      [0.14, 0.79],
      [0.24, 0.8],
      [0.26, 0.83],
      [0.26, 0.877],
      [0.245, 0.9],
      [0.2, 0.91],
    ]),
    CREAM,
  );
  add(
    turned([
      [0.24, 0.889],
      [0.244, 0.913],
      [0.226, 0.93],
      [0.212, 0.935],
      [0, 0.935],
    ]),
    INK,
  );
  add(
    turned([
      [0.14, 0.917],
      [0.202, 0.924],
      [0.204, 0.97],
      [0, 0.97],
    ]),
    0xe6e0ff,
    0,
    0,
    0,
    'metal',
  );

  // Enamel badge, amber bevel, pale yellow raised star.
  disc(BERRY, 0.34, 0.113, 0, 0.355, 0.716);
  disc(0xffc5d4, 0.324, 0.095, 0, 0.37, 0.754);
  disc(CREAM, 0.305, 0.072, 0, 0.37, 0.789);
  disc(0xff83a3, 0.266, 0.024, 0, 0.37, 0.824);
  add(plate(roundedStar(0.26), 0.034, 0.024, 4), 0xe78b24, 0, 0.363, 0.843);
  add(plate(roundedStar(0.243), 0.035, 0.027, 4), 0xffda48, 0, 0.381, 0.868);
  gleam(-0.036, 0.502, 0.917, 0.019, 0.039, -0.36);
  gleam(-0.119, 0.428, 0.917, 0.03, 0.015, 0.15);

  for (const s of [-1, 1]) {
    // Small status LEDs on the lower skirt and a pair of pivot brackets.
    const a = 0.614 * s;
    for (let i = 0; i < 3; ++i) {
      const theta = a + s * i * 0.17;
      const led = new THREE.SphereGeometry(1, 12, 8);
      const x = Math.sin(theta),
        z = Math.cos(theta);
      add(led.clone().scale(0.051, 0.05, 0.039).rotateY(theta), 0xe2a2b4, 0.746 * x, 0.209, 0.746 * z);
      add(
        led.scale(0.036, 0.037, 0.03).rotateY(theta),
        i === 0 ? 0xff5f95 : 0xffd052,
        0.766 * x,
        0.209,
        0.766 * z,
        'shine',
      );
    }
    box(LILAC, 0.243, 0.25, 0.31, 0.046, 0.31 * s, -0.005, 0);
    disc(INK, 0.135, 0.065, 0.31 * s, -0.033, 0.163);
    disc(0xffe9fa, 0.111, 0.04, 0.31 * s, -0.033, 0.199, 'metal');
    disc(BLUSH, 0.081, 0.033, 0.31 * s, -0.033, 0.229);
    disc(BERRY, 0.033, 0.03, 0.31 * s, -0.033, 0.235);
  }
  return build('Star pod');
}

function makeWing(materials) {
  const { add, build } = assembly(materials);
  const outline = new THREE.Shape();
  outline.moveTo(0.56, 0.49);
  outline.bezierCurveTo(0.68, 0.644, 0.852, 0.655, 1.081, 0.799);
  outline.bezierCurveTo(1.2, 0.884, 1.252, 0.705, 1.099, 0.557);
  outline.bezierCurveTo(1.183, 0.526, 1.125, 0.394, 0.994, 0.365);
  outline.bezierCurveTo(1.019, 0.279, 0.831, 0.205, 0.675, 0.283);
  outline.lineTo(0.56, 0.49);
  add(plate(outline, 0.118, 0.042, 9), 0xd89bb7, 0, -0.022, -0.042);
  add(plate(outline, 0.1, 0.029, 9), CREAM, 0, 0.007, 0.043);
  // Relief on the feather edges, tapering toward the centre.
  for (let i = 0; i < 2; ++i) {
    const seam = new THREE.Shape();
    const x = i ? 0.995 : 1.1,
      y = i ? 0.368 : 0.558;
    seam.moveTo(x, y);
    seam.quadraticCurveTo(x - 0.05, y - 0.052, x - 0.175, y - 0.057);
    seam.quadraticCurveTo(x - 0.06, y - 0.031, x + 0.021, y + 0.012);
    seam.closePath();
    add(plate(seam, 0.006, 0.002), 0xedd3df, 0, 0, 0.121);
  }
  return build('Porcelain wing');
}

function makeFinger(materials) {
  const { add, box, disc, gleam, build } = assembly(materials);
  // Right side, in pivot space. The two contact patches are rubber.
  const rail = new THREE.Shape();
  rail.moveTo(-0.028, -0.044);
  rail.lineTo(0.537, -0.377);
  rail.bezierCurveTo(0.709, -0.49, 0.76, -0.559, 0.801, -0.7);
  rail.bezierCurveTo(0.875, -0.956, 0.775, -1.17, 0.54, -1.373);
  rail.lineTo(0.461, -1.301);
  rail.bezierCurveTo(0.673, -1.076, 0.744, -0.931, 0.68, -0.739);
  rail.bezierCurveTo(0.652, -0.661, 0.598, -0.596, 0.47, -0.511);
  rail.lineTo(-0.085, -0.131);
  rail.closePath();
  add(plate(rail, 0.158, 0.021, 10), 0x9a88af, 0, 0, 0, 'metal');
  // Candy-coloured motor housing over the upper arm.
  const cover = new THREE.Shape();
  cover.moveTo(-0.018, 0.031);
  cover.bezierCurveTo(0.043, 0.046, 0.164, 0.032, 0.241, -0.016);
  cover.lineTo(0.626, -0.29);
  cover.bezierCurveTo(0.706, -0.353, 0.767, -0.47, 0.751, -0.552);
  cover.lineTo(0.616, -0.599);
  cover.lineTo(0.009, -0.184);
  cover.bezierCurveTo(-0.079, -0.123, -0.114, -0.029, -0.018, 0.031);
  add(plate(cover, 0.239, 0.035), WHITE);
  box(0xff84a8, 0.387, 0.06, 0.034, 0.017, 0.337, -0.18, 0.151, -0.612);
  box(0xffc5cf, 0.369, 0.018, 0.029, 0.009, 0.351, -0.162, 0.156, -0.612);
  disc(INK, 0.126, 0.277, 0.671, -0.522, 0);
  disc(0xd8badd, 0.1, 0.05, 0.671, -0.522, 0.139, 'metal');
  disc(0xff81ad, 0.08, 0.028, 0.671, -0.522, 0.167);
  disc(CREAM, 0.046, 0.02, 0.671, -0.522, 0.185);
  box(0xb576a5, 0.056, 0.015, 0.009, 0.004, 0.671, -0.522, 0.197, -0.5);
  // Narrow white edge highlight on the polished jaw.
  const edge = new THREE.Shape();
  edge.moveTo(0.783, -0.711);
  edge.bezierCurveTo(0.84, -0.911, 0.765, -1.114, 0.626, -1.227);
  edge.bezierCurveTo(0.755, -1.069, 0.81, -0.907, 0.783, -0.711);
  add(plate(edge, 0.005, 0.002, 9), WHITE, 0, 0, 0.102, 'shine');
  const reflection = new THREE.Shape();
  reflection.moveTo(0.68, -0.642);
  reflection.bezierCurveTo(0.811, -0.904, 0.716, -1.117, 0.518, -1.278);
  reflection.bezierCurveTo(0.702, -1.087, 0.762, -0.904, 0.68, -0.642);
  add(plate(reflection, 0.005, 0.002, 9), 0xece9ff, 0, 0, 0.102, 'shine');
  box(BERRY, 0.185, 0.305, 0.232, 0.05, 0.564, -1.29, 0, -0.777);
  box(ROSE, 0.171, 0.27, 0.251, 0.055, 0.559, -1.281, 0.006, -0.777);
  box(BLUSH, 0.05, 0.197, 0.235, 0.025, 0.493, -1.24, 0.001, -0.777);
  gleam(0.593, -1.258, 0.136, 0.017, 0.055, -0.77);
  return build('Gripper');
}

function makeTrolley(materials) {
  const { add, box, disc, build } = assembly(materials);
  box(INK, 1.28, 0.27, 0.7, 0.07, 0, 0.025, 0);
  box(CREAM, 1.19, 0.25, 0.745, 0.062, 0, -0.026, 0);
  box(ROSE, 0.655, 0.128, 0.754, 0.032, 0, -0.047, 0);
  for (const s of [-1, 1]) {
    disc(LILAC, 0.069, 0.045, 0.458 * s, -0.011, 0.372);
    disc(INK, 0.025, 0.054, 0.458 * s, -0.011, 0.385);
  }
  box(0xffefa1, 0.352, 0.038, 0.032, 0.016, 0, -0.042, 0.381, 0, 'shine');
  add(
    turned(
      [
        [0, -0.285],
        [0.19, -0.285],
        [0.221, -0.261],
        [0.236, -0.146],
        [0, -0.146],
      ],
      28,
    ),
    0xe2ddff,
    0,
    0,
    0,
    'metal',
  );
  add(
    turned(
      [
        [0.23, -0.226],
        [0.238, -0.226],
        [0.238, -0.161],
        [0.23, -0.161],
      ],
      28,
    ),
    INK,
  );
  return build('Carriage');
}

// A true helix. Only pitch varies: the spring wire retains a round section at full extension.
function makeCord(envMap) {
  const cord = new THREE.Group();
  cord.name = 'Hoist';
  const steel = new THREE.MeshStandardMaterial({
    color: 0xd6c9f6,
    metalness: 0.65,
    roughness: 0.23,
    envMap,
    envMapIntensity: 0.94,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 1, 20), steel);
  const coils = 8,
    segments = coils * 22,
    sides = 8,
    radius = 0.141,
    wire = 0.029;
  const count = (segments + 1) * sides;
  const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(
    THREE.DynamicDrawUsage,
  );
  const normals = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(
    THREE.DynamicDrawUsage,
  );
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', positions);
  geom.setAttribute('normal', normals);
  const index = [];
  for (let i = 0; i < segments; ++i) {
    for (let j = 0; j < sides; ++j) {
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides);
      index.push(a, b, b + sides, a, b + sides, a + sides);
    }
  }
  geom.setIndex(index);
  const spring = new THREE.Mesh(
    geom,
    new THREE.MeshStandardMaterial({
      color: 0x9d76b3,
      metalness: 0.52,
      roughness: 0.3,
      envMap,
      envMapIntensity: 1.1,
    }),
  );
  spring.frustumCulled = false;
  cord.add(shaft, spring);
  const cs = Array.from({ length: sides }, (_, j) => [
    Math.cos((TAU * j) / sides),
    Math.sin((TAU * j) / sides),
  ]);
  const arc = Array.from({ length: segments + 1 }, (_, i) => [
    Math.cos((TAU * i * coils) / segments),
    Math.sin((TAU * i * coils) / segments),
  ]);
  const dir = new THREE.Vector3();
  let previousLength = 0;
  function update(a, b) {
    cord.position.copy(a);
    dir.subVectors(b, a);
    const len = dir.length();
    cord.quaternion.setFromUnitVectors(UP, dir.normalize());
    if (Math.abs(previousLength - len) < 0.0001) return;
    previousLength = len;
    shaft.scale.y = len;
    shaft.position.y = len / 2;
    const pitch = len / (coils * TAU),
      length = Math.hypot(pitch, radius);
    for (let i = 0; i <= segments; ++i) {
      const [c, s] = arc[i];
      for (let j = 0; j < sides; ++j) {
        const [u, v] = cs[j];
        const x = u * c + (v * pitch * s) / length,
          y = (v * radius) / length,
          z = u * s - (v * pitch * c) / length;
        const k = i * sides + j;
        normals.setXYZ(k, x, y, z);
        positions.setXYZ(
          k,
          radius * c + wire * x,
          (len * i) / segments + wire * y,
          radius * s + wire * z,
        );
      }
    }
    normals.needsUpdate = positions.needsUpdate = true;
  }
  return { cord, update };
}

function makeTarget() {
  const material = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0.86,
    vertexColors: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const { add, build } = assembly({ enamel: material });
  for (let i = 0; i < 4; ++i) {
    const a = (i * Math.PI) / 2;
    add(new THREE.RingGeometry(0.583, 0.659, 28, 1, a + 0.135, 1.3), 0xff5d99);
    add(new THREE.RingGeometry(0.661, 0.679, 28, 1, a + 0.135, 1.3), 0xffffff);
    const pointer = new THREE.Shape();
    pointer.moveTo(0.52, 0);
    pointer.lineTo(0.679, 0.082);
    pointer.lineTo(0.679, -0.082);
    pointer.closePath();
    add(new THREE.ShapeGeometry(pointer).rotateZ(a), 0xff4f81);
  }
  add(new THREE.CircleGeometry(0.065, 16), 0xff508c);
  add(new THREE.RingGeometry(0.065, 0.1, 16), WHITE);
  const target = build('Landing mark');
  target.rotation.x = -Math.PI / 2;
  target.children[0].castShadow = target.children[0].receiveShadow = false;
  target.children[0].renderOrder = 2;

  // A soft contact patch that darkens as the pod comes down.
  const data = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < 1024; ++i) {
    const d = Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 15;
    data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - d * d) ** 3)], i * 4);
  }
  const texture = new THREE.DataTexture(data, 32, 32, THREE.RGBAFormat);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 2.7),
    new THREE.MeshBasicMaterial({ color: 0x6f3d80, map: texture, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  return { shadow, target, material };
}

/**
 * @param {THREE.Texture} envMap Room/PMREM texture used for metal parts.
 * @returns {{group:THREE.Group,update:Function,target:THREE.Group}} All positions in game space.
 */
export function makeClaw(envMap = null) {
  const group = new THREE.Group();
  group.name = 'Luna claw';
  const ramp = new THREE.DataTexture(
    new Uint8Array([12, 12, 12, 16, 27, 50, 79, 108, 141, 184, 223, 255]),
    12,
    1,
    THREE.RedFormat,
  );
  ramp.needsUpdate = true;
  const materials = {
    enamel: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }),
    metal: new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.73,
      roughness: 0.21,
      envMap,
      envMapIntensity: 1,
    }),
    shine: new THREE.MeshBasicMaterial({ vertexColors: true }),
  };
  const pod = makeShell(materials);
  const carriage = makeTrolley(materials);
  const hoist = makeCord(envMap);
  const { shadow, target, material } = makeTarget();
  const wing = makeWing(materials);
  const finger = makeFinger(materials);
  const arms = [finger, finger.clone()];
  const otherWing = wing.clone();
  arms[1].scale.x = otherWing.scale.x = -1;
  pod.add(wing, otherWing, ...arms);
  group.add(pod, carriage, hoist.cord, shadow, target);
  const top = new THREE.Vector3(),
    base = new THREE.Vector3();

  function update(claw, timeSeconds = 0, groundY = 0) {
    const { x, y, z, railX = x, railZ = z, closed = 0 } = claw;
    pod.position.set(x, y, z);
    carriage.position.set(railX, RAIL_Y, railZ);
    top.set(railX, RAIL_Y - 0.249, railZ);
    base.set(x, y + 0.917, z);
    hoist.update(base, top);
    for (let i = 0; i < 2; ++i) {
      const s = i ? -1 : 1;
      arms[i].position.set(0.31 * s, -0.12 * closed, 0);
      arms[i].rotation.z = -0.371 * s * closed;
    }
    shadow.position.set(x, groundY + 0.009, z);
    shadow.material.opacity = 0.12 + 0.14 * THREE.MathUtils.clamp(1 - (y - groundY) / 4.8, 0, 1);
    target.position.set(x, groundY + 0.015, z);
    target.scale.setScalar(0.99 + 0.026 * Math.sin(timeSeconds * 3.5));
    material.opacity = (0.86 + 0.1 * Math.sin(timeSeconds * 3.5)) * (1 - 0.74 * closed);
  }
  update({ x: 0, y: 4.85, z: 0 });
  return { group, update, target };
}
