import { figureFor } from './figures.js';
// All coordinates are in cabinet units. Front = +Z, with the grab pivot near the chin.
import * as THREE from 'three';

import { makeFaceTexture, expressionNames, faceDefaults, normalize } from './face.js';
export { makeFaceTexture } from './face.js';
export const choices = {
  expression: expressionNames,
  fringe: ['おまかせ', '斜め流し', 'ぱっつん', 'センター分け', 'ふんわりカール'],
  style: ['ツインテール', 'ボブ', 'おだんご', 'ロングカール', 'みつあみ'],
  accessory: ['うさみみ', 'ねこみみ', 'くまみみ', 'リボン', 'お花', 'ティアラ'],
  outfit: ['フリルドレス', 'セーラー', 'サロペット', 'プリンセス', 'ポンチョ'],
  pose: ['両手をひろげる', '手をふる', 'おすまし', 'ばんざい'],
};
export const palette = [
  '#fa91b6',
  '#ef4a6a',
  '#f79260',
  '#ffc454',
  '#ffe5a5',
  '#a7dc77',
  '#6edec4',
  '#76cdff',
  '#6381e6',
  '#b095ef',
  '#efb1f2',
  '#fff8ec',
  '#cd875c',
  '#824d55',
  '#514169',
  '#383960',
];
export const skins = ['#ffe9dc', '#fff1e1', '#ffddbf', '#e5a483', '#b97d64'];
// Each theme pairs a wig base with a complementary iris ink.
const hairSets = [
  ['#fc97b6', '#cc467c'],
  ['#87d5ff', '#238ec7'],
  ['#ffc455', '#c87122'],
  ['#b49aff', '#803dc3'],
  ['#76dec7', '#168788'],
  ['#983f4e', '#c32b5b'],
  ['#ff9b69', '#138679'],
  ['#485693', '#4577cc'],
  ['#f6db97', '#7772b5'],
  ['#b47860', '#69384c'],
  ['#554460', '#c1588a'],
  ['#e6edff', '#6988c4'],
];
const fabrics = [
  ['#ee4b88', '#ffacc8'],
  ['#4c89dc', '#ffdf72'],
  ['#ffa926', '#8a494a'],
  ['#8955ce', '#f3a0d5'],
  ['#29b799', '#ffb864'],
  ['#d72c4e', '#6d3448'],
  ['#ff835c', '#66c6b2'],
  ['#3e428a', '#87cbff'],
  ['#ffd9eb', '#a359e8'],
  ['#d3ed8d', '#f78877'],
  ['#875964', '#f9bb94'],
  ['#60c7e7', '#f887b7'],
];
function compose(
  name,
  hairIndex,
  fabricIndex,
  expression,
  style,
  accessory,
  outfit,
  pose,
  complexion = 0,
) {
  const [hair, iris] = hairSets[hairIndex],
    [dress, accent] = fabrics[fabricIndex];
  return {
    name,
    hair,
    iris,
    dress,
    accent,
    skin: skins[complexion],
    expression,
    style,
    accessory,
    outfit,
    pose,
  };
}
export const presets = [
  compose('ももね', 0, 0, 0, 0, 0, 0, 0),
  compose('そらみ', 1, 1, 4, 1, 1, 1, 1, 1),
  compose('みつ', 2, 2, 2, 2, 2, 2, 3, 2),
  compose('すみれ', 3, 3, 3, 3, 5, 3, 2, 1),
  { ...compose('しずく', 4, 4, 0, 4, 4, 4, 1), shine: 2, mouth: 4, eyes: 1 },
  compose('こべに', 5, 5, 1, 1, 3, 0, 2),
  compose('こはく', 6, 6, 5, 2, 4, 2, 0, 3),
  compose('るり', 7, 7, 7, 0, 1, 3, 1, 1),
];
export function randomize(config = presets[0], part = 'all', rng = Math.random) {
  const next = { ...config };
  const index = (arr) => Math.floor(rng() * arr.length);
  if (part === 'face' || part === 'all') {
    next.iris = hairSets[index(hairSets)][1];
    next.skin = skins[index(skins)];
    next.expression = index(choices.expression);
    Object.assign(next, faceDefaults(next.expression), {
      eyeSize: 0,
      eyeLevel: 0,
      eyeSpace: 0,
      lipLevel: 0,
    });
  }
  if (part === 'hair' || part === 'all') {
    next.hair = hairSets[index(hairSets)][0];
    for (const k of ['style', 'accessory', 'fringe']) next[k] = index(choices[k]);
  }
  if (part === 'clothes' || part === 'all') {
    [next.dress, next.accent] = fabrics[index(fabrics)];
    for (const k of ['outfit', 'pose']) next[k] = index(choices[k]);
  }
  return next;
}

const { sin, cos, PI, pow, abs, max, min } = Math;
const TAU = 2 * PI,
  SIDES = [-1, 1];
const ivory = '#fff9ef',
  gold = '#ffca50',
  pearl = '#ffedb4',
  blush = '#fd8993';
const vec = (x, y, z) => new THREE.Vector3(x, y, z);
const RGB = (c) => new THREE.Color(c);
const mix = (a, b, t) => '#' + RGB(a).lerp(RGB(b), t).getHexString();

// A model is baked into two indexed surfaces (painted face and tinted molded parts).
// Each grid is a stack of closed rings, so normals are continuous at its side seam.
class Surface {
  xyz = [];
  rgb = [];
  triangles = [];
  uv = [];
  colors = new Map();
  ring(count, rows, fn) {
    const start = this.xyz.length / 3;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i < count; i++) {
        const [x, y, z, c, shade = 1] = fn((TAU * i) / count, j / rows);
        this.xyz.push(x, y, z);
        if (c) {
          if (!this.colors.has(c)) this.colors.set(c, RGB(c));
          const col = this.colors.get(c);
          this.rgb.push(col.r * shade, col.g * shade, col.b * shade);
        } else {
          this.uv.push(0.5 + x / 1.2, (0.25 + y) / 1.2);
        }
        if (j === rows) continue;
        const a = start + j * count + i,
          b = start + j * count + ((i + 1) % count);
        this.triangles.push(a, b, a + count, b, b + count, a + count);
      }
    }
  }
  mesh(material) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3));
    if (this.rgb.length) geo.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3));
    if (this.uv.length) geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.triangles);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  // Rotated oval parts. Radii are local to the part, in XYZ order.
  ell(c, x, y, z, rx, ry, rz, a = 0, n = 12, pitch = 0) {
    const ca = cos(a),
      sa = sin(a),
      cp = cos(pitch),
      sp = sin(pitch);
    this.ring(n, Math.ceil(n * 0.625), (u, t) => {
      const v = PI * (t - 0.5),
        r = max(0.0001, cos(v));
      const X = rx * r * sin(u),
        Y = ry * sin(v),
        Z = rz * r * cos(u);
      const yy = cp * Y - sp * Z;
      return [x + ca * X - sa * yy, y + ca * yy + sa * X, z + cp * Z + sp * Y, c, 0.76 + 0.24 * t];
    });
  }
  // A sweep with independently varying width and depth. The frame is guided by
  // the outward normal, so a curved lock stays flat against the skull.
  lock(
    c,
    points,
    w,
    d,
    normal = [0, 0, 1],
    profile = (t) => pow(max(0.0005, sin(PI * t)), 0.43),
    steps = 12,
    n = 10,
    hair = false,
  ) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => vec(...p)));
    const frames = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        p = curve.getPoint(t),
        tangent = curve.getTangent(t);
      const ref = typeof normal === 'function' ? normal(p, t) : vec(...normal);
      const side = tangent.clone().cross(ref).normalize();
      const depth = side.clone().cross(tangent).normalize();
      const r = profile(t);
      frames.push([p, side.multiplyScalar(w * r), depth.multiplyScalar(d * r)]);
    }
    this.ring(n, steps, (u, t) => {
      const [p, a, b] = frames[Math.round(t * steps)],
        X = sin(u),
        Z = cos(u);
      const lum = hair
        ? (0.57 + 0.32 * max(Z, 0) + 0.111 * sin(PI * t)) * (1 - 0.28 * pow(t, 4))
        : 0.94;
      return [p.x + a.x * X + b.x * Z, p.y + a.y * X + b.y * Z, p.z + a.z * X + b.z * Z, c, lum];
    });
  }
  jewel(c, x, y, z, r, heart = false, a = 0) {
    this.ring(heart ? 22 : 20, 6, (u, t) => {
      const s = max(0.001, sin(t * PI)) ** 0.46 * r;
      let X, Y;
      if (heart) {
        X = -pow(sin(u), 3) * s;
        Y = ((13 * cos(u) - 5 * cos(2 * u) - 2 * cos(3 * u) - cos(4 * u) + 2) / 16) * s;
      } else {
        const size = s * (0.72 + 0.25 * sin(u * 5) + 0.08 * abs(sin(u * 5)));
        X = cos(u) * size;
        Y = sin(u) * size;
      }
      return [
        x + X * cos(a) - Y * sin(a),
        y + X * sin(a) + Y * cos(a),
        z + r * (t - 0.5) * 0.62,
        c,
      ];
    });
  }
  bow(c, x, y, z, s = 1, a = 0, button = gold) {
    for (const side of SIDES) {
      this.ell(
        c,
        x + side * 0.098 * s * cos(a),
        y + side * 0.098 * s * sin(a),
        z,
        0.105 * s,
        0.088 * s,
        0.052 * s,
        a + side * 0.2,
      );
      this.ell(
        c,
        x + s * (side * 0.075 * cos(a) + 0.081 * sin(a)),
        y + s * (side * 0.075 * sin(a) - 0.081 * cos(a)),
        z - 0.023 * s,
        0.041 * s,
        0.102 * s,
        0.026 * s,
        a + side * 0.53,
      );
    }
    this.ell(button, x, y, z + 0.042 * s, 0.056 * s, 0.053 * s, 0.038 * s);
  }
}

function sculptFace(config) {
  const skin = new Surface();
  skin.ring(64, 42, (u, t) => {
    const v = (t - 0.5) * PI,
      h = sin(v);
    const r = max(0.001, cos(v)) ** (h < 0 ? 0.82 : 0.86) * (1 + 0.077 * h);
    const sn = sin(u),
      cs = cos(u);
    // The front is flatter than a sphere, leaving a wide printable area.
    const z = 0.535 * r * (cs + 0.235 * cs * sn * sn);
    return [0.577 * r * sn, 0.375 + (h < 0 ? 0.482 : 0.52) * h, z + 0.035];
  });
  const map = makeFaceTexture(config);
  const mesh = skin.mesh(
    new THREE.MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.98,
      emissive: 0x707070,
      emissiveMap: map,
    }),
  );
  const { position, normal } = mesh.geometry.attributes;
  // Broad indirect fill on the printed area keeps both eyes readable when the toy is tilted.
  for (let i = 0; i < normal.count; i++) {
    const t = Math.max(0, normal.getZ(i));
    const n = vec(
      normal.getX(i) * (1 - 0.68 * t),
      normal.getY(i) * (1 - 0.75 * t),
      normal.getZ(i),
    ).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  const tint = new Float32Array(position.array.length).fill(0.919);
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  return mesh;
}

const radial = (p) => vec(p.x, p.y - 0.38, p.z).normalize();
const point = (t) => max(0.003, pow(sin(PI * t), 0.54) * (1.3 - 0.5 * t));
function makeHair(m, cfg) {
  const { hair: c, style: k, accent, dress } = cfg;
  const shade = mix(c, '#572046', 0.36),
    light = mix(c, '#fff4e5', 0.47);
  const bob = k === 1,
    long = k === 3;
  // Crown. The lower edge descends behind the ears, under the front locks.
  m.ring(48, 18, (u, t) => {
    const cut = max(0, min(1, (cos(u) - 0.5) * 4)),
      f = cut * cut * (3 - 2 * cut);
    const edge = -1.48 + (2.23 + 0.143 * cos(5 * u)) * f;
    const v = edge + t * (PI / 2 - edge),
      r = max(0.0001, cos(v));
    return [
      0.653 * sin(u) * r,
      0.382 + (0.635 - 0.093 * max(0, -sin(v))) * sin(v),
      0.633 * cos(u) * r - 0.046,
      c,
      0.76 + 0.198 * t + 0.06 * cos(u * 12) * r,
    ];
  });
  m.ell(shade, 0, 0.341, -0.222, 0.614, 0.494, 0.439, 0, 28);
  // Vary the height, curl and parting of the outer layer at the nape.
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.278,
      tilt = 0.088 * sin(4.3 * i + 0.25);
    const end = (long ? -0.614 : bob ? -0.177 : -0.065) + 0.045 * cos(i * 2.24 + 0.43);
    function back(y, radius, turn = 0) {
      return [radius * sin(a + turn), y, -0.049 - radius * cos(a + turn)];
    }
    m.lock(
      c,
      [
        back(0.993, 0.082, 0.08),
        back(0.877, 0.374, 0.033),
        back(0.68, 0.55, -tilt * 0.39),
        back(0.439, 0.613, -tilt * 0.47),
        back(0.126, 0.549, tilt * 0.23),
        ...(long ? [back(-0.164, 0.537, tilt * 0.87), back(-0.423, 0.617, tilt * 1.23)] : []),
        back(end + 0.087, long ? 0.658 : 0.493, tilt),
        back(end, long ? 0.614 : 0.384, tilt * 1.53),
      ],
      0.167,
      long ? 0.152 : 0.13,
      [sin(a), 0, -cos(a)],
      (t) => max(0.001, (1 - t ** 5) ** 0.67) * min(1.1, t * 3.7),
      long ? 21 : 17,
      12,
      true,
    );
  }
  for (const s of SIDES) {
    if (k === 0) {
      // Twin tails curl forward and split into two tapered spirals.
      m.lock(
        c,
        [
          [s * 0.49, 0.596, -0.12],
          [s * 0.737, 0.529, -0.109],
          [s * 0.773, 0.216, -0.032],
          [s * 0.744, 0.009, 0.061],
          [s * 0.758, -0.208, 0.136],
          [s * 0.677, -0.343, 0.211],
          [s * 0.533, -0.298, 0.249],
          [s * 0.563, -0.211, 0.255],
        ],
        0.179,
        0.193,
        [s * 0.15, 0, 1],
        (t) => 0.002 + pow(sin(PI * t), 0.59) * (1.41 - 0.84 * t),
        26,
        14,
        true,
      );
      m.lock(
        c,
        [
          [s * 0.571, 0.517, 0.07],
          [s * 0.733, 0.389, 0.143],
          [s * 0.724, 0.113, 0.174],
          [s * 0.686, -0.096, 0.214],
          [s * 0.706, -0.24, 0.282],
          [s * 0.629, -0.312, 0.325],
          [s * 0.543, -0.25, 0.305],
        ],
        0.096,
        0.088,
        [s * 0.15, 0, 1],
        point,
        22,
        12,
        true,
      );
      m.lock(
        c,
        [
          [s * 0.699, 0.461, -0.087],
          [s * 0.845, 0.388, -0.052],
          [s * 0.885, 0.126, -0.041],
          [s * 0.876, -0.031, -0.083],
          [s * 0.941, -0.125, -0.107],
        ],
        0.073,
        0.089,
        [s * 0.24, 0, 1],
        point,
        14,
        10,
        true,
      );
      m.bow(dress, s * 0.706, 0.498, 0.313, 0.998, -s * 0.57);
      m.jewel(ivory, s * 0.706, 0.498, 0.403, 0.046, true, -s * 0.57);
    }
    if (k === 2) {
      m.ell(c, s * 0.536, 0.737, -0.103, 0.266, 0.265, 0.258, 0, 20);
      m.lock(
        c,
        [
          [s * 0.326, 0.778, 0.028],
          [s * 0.617, 0.917, -0.01],
          [s * 0.749, 0.774, -0.064],
          [s * 0.675, 0.579, 0.018],
          [s * 0.53, 0.622, 0.02],
        ],
        0.079,
        0.076,
        [0, 0, 1],
        point,
        12,
        10,
        true,
      );
      m.bow(accent, s * 0.635, 0.508, 0.374, 0.634, -s * 0.54);
    }
    if (long) {
      m.lock(
        c,
        [
          [s * 0.465, 0.71, -0.063],
          [s * 0.642, 0.433, 0.135],
          [s * 0.649, 0.067, 0.188],
          [s * 0.595, -0.221, 0.283],
          [s * 0.537, -0.392, 0.343],
          [s * 0.389, -0.288, 0.367],
        ],
        0.166,
        0.168,
        [s * 0.32, 0, 1],
        point,
        19,
        12,
        true,
      );
      m.lock(
        c,
        [
          [s * 0.59, 0.576, 0.171],
          [s * 0.692, 0.194, 0.112],
          [s * 0.704, -0.153, 0.122],
          [s * 0.725, -0.347, 0.215],
          [s * 0.658, -0.508, 0.271],
          [s * 0.544, -0.476, 0.266],
        ],
        0.112,
        0.109,
        [s * 0.41, 0, 1],
        point,
        15,
        10,
        true,
      );
    }
    if (k === 4) {
      for (let i = 0; i < 5; i++) {
        const y = 0.11 - 0.106 * i;
        m.ell(
          c,
          s * (0.555 + 0.05 * sin(i * 0.8)),
          y,
          0.139 + 0.037 * i,
          0.135 - 0.009 * i,
          0.16 - 0.01 * i,
          0.112 - 0.005 * i,
          s * (i % 2 ? -0.672 : 0.67),
          14,
        );
      }
      m.lock(
        c,
        [
          [s * 0.581, -0.318, 0.143],
          [s * 0.544, -0.455, 0.177],
          [s * 0.655, -0.596, 0.262],
        ],
        0.095,
        0.087,
        [0, 0, 1],
        point,
        8,
      );
      m.bow(dress, s * 0.559, -0.323, 0.384, 0.671, s * 0.1);
    }
    // A second, slender curl grows out of the lower layers.
    if (long || bob) {
      m.lock(
        c,
        [
          [s * 0.596, 0.602, 0.167],
          [s * 0.691, 0.42, 0.228],
          [s * 0.704, 0.124, 0.249],
          [s * 0.657, long ? -0.147 : -0.062, 0.304],
          [s * (long ? 0.6 : 0.508), long ? -0.31 : -0.161, 0.349],
          [s * (long ? 0.465 : 0.436), long ? -0.357 : -0.09, 0.385],
        ],
        0.081,
        0.092,
        [s * 0.35, 0, 1],
        point,
        16,
        10,
        true,
      );
    }
    // A raised outer sweep carries a second curved lock over the ear.
    const length = bob ? 0.21 : long ? 0.3 : k === 0 ? 0.12 : 0.045;
    m.lock(
      c,
      [
        [s * 0.23, 0.922, 0.0],
        [s * 0.542, 0.701, 0.159],
        [s * 0.635, 0.389, 0.157],
        [s * (bob ? 0.635 : 0.611), 0.078, 0.175],
        [s * (bob ? 0.557 : 0.546), 0.073 - length, 0.258],
        [s * (bob ? 0.391 : 0.443), 0.112 - length, 0.296],
      ],
      bob ? 0.211 : 0.138,
      0.125,
      radial,
      (t) => max(0.001, sin(PI * t) ** 0.61) * (1.18 - 0.25 * t),
      18,
      14,
      true,
    );
    m.lock(
      c,
      [
        [s * 0.262, 0.884, 0.295],
        [s * 0.467, 0.655, 0.368],
        [s * 0.525, 0.427, 0.394],
        [s * 0.528, 0.233, 0.393],
        [s * 0.475, 0.111, 0.408],
        [s * (bob ? 0.421 : 0.409), 0.095 - length * 0.49, 0.403],
      ],
      0.084,
      0.073,
      [s * 0.35, 0, 1],
      point,
      17,
      14,
      true,
    );
    m.lock(
      c,
      [
        [s * 0.427, 0.704, 0.246],
        [s * 0.534, 0.566, 0.294],
        [s * 0.569, 0.338, 0.305],
        [s * 0.591, 0.09, 0.348],
        [s * 0.506, -0.012 - length * 0.7, 0.337],
        [s * 0.435, -0.032 - length * 0.58, 0.323],
      ],
      0.106,
      0.087,
      [s * 0.24, 0, 1],
      point,
      18,
      14,
      true,
    );
  }
  // A lock starts near the part and wraps over an ellipsoid. Give it a
  // separate width, bend and curved hem, so wavy parts and blunt bangs
  // can share the sculpt. The cross section is softly rounded over a fine
  // groove. Angular widths contract at the crown, avoiding overlapping tips.
  const presetFringes = [
    cfg.accessory === 1 ? 4 : 1,
    cfg.accessory === 3 ? 1 : 2,
    cfg.accessory === 4 ? 4 : 3,
    3,
    1,
  ];
  const fringe = cfg.fringe || presetFringes[k];
  const start = 1.497;
  function bang(root, bend, end, y, width, raised = 0, blunt = false, hem = 0) {
    // Let the bangs overlap the very top of the forehead. Keep the eye line clear.
    const dip = fringe === 2 ? 0.046 : fringe === 3 ? 0.073 : 0.051;
    const stop = Math.asin((y - (y > 0.318 ? dip : 0) - 0.382) / 0.658);
    m.ring(18, 19, (u, t) => {
      const x = -sin(u),
        d = cos(u),
        v = 1 - t;
      const profile = max(0.002, (1 - t ** (blunt ? 10 : 5)) ** (blunt ? 0.19 : 0.63));
      const theta =
        v * v * root + 2 * t * v * bend + t * t * end + x * width * profile * (0.72 + 0.28 * t);
      const rise = blunt ? v ** 1.48 : v;
      const phi =
        start * rise +
        stop * (1 - rise) +
        (hem * x + (blunt ? -0.009 : 0.095) * x * x) * t * t * profile;
      const groove = 1 - 0.13 * Math.exp(-((x - 0.5) ** 2) * 110) * min(t * 6, 1);
      const depth =
        min(1, t * 6) *
          (0.075 + raised) *
          profile *
          (0.8 + 0.2 * sin(t * PI)) *
          (d > 0 ? groove * d : d) -
        0.032 * max(0, 1 - t * 7);
      const z = -0.027 + (0.658 + depth) * cos(phi) * cos(theta);
      const X = (0.676 + depth) * cos(phi) * sin(theta);
      const Y = 0.382 + (0.637 + depth * 0.7) * sin(phi);
      const lum = (0.815 + 0.177 * max(d, 0) + 0.036 * sin(PI * t)) * (1 - 0.16 * t ** 4);
      return [X, Y, z, c, lum * (0.7 + 0.3 * groove)];
    });
  }
  // Outer locks always frame the cheeks, independently of the chosen fringe.
  for (const s of SIDES) {
    bang(1.07 * s, 1.45 * s, 0.973 * s, 0.177, 0.313, 0.005, false, s * 0.28);
    bang(0.6 * s, 0.86 * s, 0.823 * s, 0.327, 0.249, 0.022, false, -s * 0.12);
  }
  if (fringe === 1) {
    // Left part, a broad swept wave crossing the brow line.
    bang(-0.58, -0.68, -0.714, 0.383, 0.297, 0.009, false, -0.035);
    bang(-0.39, -0.416, -0.468, 0.471, 0.301, 0.027, false, -0.07);
    bang(-0.18, 0.699, 0.753, 0.407, 0.257, 0.022, false, -0.16);
    bang(-0.226, 0.126, 0.608, 0.515, 0.366, 0.035, false, -0.12);
    bang(-0.36, -0.135, 0.37, 0.458, 0.368, 0.046, false, -0.146);
    bang(-0.46, -0.243, -0.046, 0.363, 0.152, 0.048, false, -0.123);
  } else if (fringe === 2) {
    // Rounded ends alternate with a few tapered, fine wisps.
    for (const s of SIDES) {
      bang(0.39 * s, 0.487 * s, 0.596 * s, 0.486, 0.203, 0.014, true, -s * 0.066);
      bang(0.174 * s, 0.32 * s, 0.381 * s, 0.469, 0.201, 0.014, true, s * 0.014);
      bang(0.082 * s, 0.124 * s, 0.131 * s, 0.472, 0.166, 0.022, true, -s * 0.031);
    }
    bang(0.032, -0.124, 0.038, 0.405, 0.128, 0.03, false, -0.034);
  } else if (fringe === 3) {
    // Open centre part and long curtain strands.
    for (const s of SIDES) {
      bang(0.43 * s, 0.36 * s, 0.744 * s, 0.331, 0.234, 0.003, false, -s * 0.08);
      bang(0.26 * s, 0.2 * s, 0.567 * s, 0.438, 0.309, 0.014, false, -s * 0.11);
      bang(0.035 * s, -0.115 * s, 0.575 * s, 0.492, 0.274, 0.031, false, -s * 0.165);
      bang(0.045 * s, -0.022 * s, 0.139 * s, 0.487, 0.138, 0.031, false, -s * 0.065);
    }
  } else {
    // A rounded curl over the bridge of the nose.
    bang(0.51, 0.85, 0.655, 0.391, 0.288, 0.013, false, 0.027);
    bang(0.286, 0.539, 0.403, 0.511, 0.309, 0.021, false, -0.095);
    bang(0.029, -0.611, -0.676, 0.397, 0.318, 0.018, false, 0.08);
    bang(0.132, -0.149, -0.437, 0.454, 0.258, 0.03, false, 0.094);
    bang(0.194, 0.345, -0.19, 0.473, 0.34, 0.035, false, 0.23);
    bang(0.135, 0.342, 0.025, 0.385, 0.181, 0.047, false, 0.097);
  }
  // Painted shine streaks embedded in the hair, following the forehead arc.
  for (const s of SIDES) {
    for (let i = 0; i < 3; i++) {
      const x = s * (0.234 + 0.079 * i),
        y = 0.753 - 0.037 * i;
      // Seat each highlight on the frontmost triangle. This avoids burying a
      // painted spot when a different fringe overlaps the same location.
      let z = -1;
      for (let t = 0; t < m.triangles.length; t += 3) {
        const a = 3 * m.triangles[t],
          b = 3 * m.triangles[t + 1],
          h = 3 * m.triangles[t + 2],
          p = m.xyz;
        const bx = p[b] - p[a],
          by = p[b + 1] - p[a + 1],
          hx = p[h] - p[a],
          hy = p[h + 1] - p[a + 1];
        const det = bx * hy - by * hx;
        if (det < 1e-9) continue;
        const u = ((x - p[a]) * hy - (y - p[a + 1]) * hx) / det;
        const v = (bx * (y - p[a + 1]) - by * (x - p[a])) / det;
        if (u >= 0 && v >= 0 && u + v <= 1)
          z = max(z, p[a + 2] * (1 - u - v) + p[b + 2] * u + p[h + 2] * v);
      }
      if (z > 0)
        m.ell(
          light,
          x,
          y,
          z + 0.009,
          i === 1 ? 0.054 : 0.019,
          i === 1 ? 0.018 : 0.011,
          0.013,
          -s * 0.53,
          10,
        );
    }
  }
}

function decorateHair(m, cfg) {
  const { accessory: k, accent, dress, hair } = cfg;
  const lining = mix(accent, '#fc7f96', 0.48);
  for (const s of SIDES) {
    if (k === 0) {
      const a = s === 1 ? -0.33 : 0.105;
      m.ell(ivory, s * 0.274, 1.021, 0.043, 0.142, 0.35, 0.114, a, 20);
      m.ell(lining, s * 0.274, 1.045, 0.094, 0.091, 0.264, 0.082, a, 18);
      m.bow(dress, s * 0.269, 0.921, 0.459, 0.814, -s * 0.227);
    }
    if (k === 1) {
      const curve = [
        [0.371 * s, 0.743, 0.003],
        [0.473 * s, 0.916, 0.043],
        [0.552 * s, 1.13, 0.019],
      ];
      const r = (t) => max(0.001, 1 - t ** 1.4) ** 0.72;
      m.lock(hair, curve, 0.224, 0.18, [0, 0, 1], r, 10, 14, true);
      m.lock(
        blush,
        [
          [0.409 * s, 0.797, 0.122],
          [0.476 * s, 0.913, 0.164],
          [0.531 * s, 1.063, 0.086],
        ],
        0.125,
        0.063,
        [0, 0, 1],
        r,
        8,
        12,
      );
      m.ell(ivory, 0.475 * s, 0.837, 0.207, 0.076, 0.044, 0.046, -s * 0.66);
      m.jewel(gold, s * 0.441, 0.621, 0.569, 0.102, false, s * 0.2);
      m.jewel(pearl, s * 0.539, 0.543, 0.482, 0.052, false, -s * 0.2);
    }
    if (k === 2) {
      m.ell(accent, s * 0.402, 0.935, 0.009, 0.185, 0.181, 0.119, s * 0.48, 20);
      m.ell(lining, s * 0.402, 0.951, 0.065, 0.13, 0.122, 0.088, s * 0.46, 18);
      if (s === -1) m.bow(dress, s * 0.444, 0.714, 0.532, 0.77, 0.548);
      else m.jewel(ivory, s * 0.424, 0.631, 0.557, 0.097, true, -0.3);
    }
    if (k === 3 && s === 1) {
      m.bow(dress, 0.093, 1.027, 0.328, 1.73, -0.12, accent);
      m.jewel(gold, 0.093, 1.03, 0.459, 0.086, true, -0.12);
      m.ell(ivory, -0.465, 0.573, 0.549, 0.019, 0.105, 0.02, 0.65);
      m.ell(gold, -0.422, 0.622, 0.562, 0.019, 0.102, 0.023, 0.65);
    }
    if (k === 4) {
      for (let j = 0; j < 2; j++) {
        const r = j ? 0.058 : 0.106,
          x = s * (0.451 + 0.078 * j),
          y = 0.692 - 0.153 * j,
          z = 0.514 - 0.052 * j;
        for (let i = 0; i < 5; i++) {
          const a = (TAU * i) / 5;
          m.ell(
            j ? accent : ivory,
            x + sin(a) * r * 0.67,
            y + cos(a) * r * 0.67,
            z,
            r * 0.47,
            r * 0.57,
            r * 0.395,
            -a,
          );
        }
        m.ell(j ? ivory : gold, x, y, z + 0.03, r * 0.47, r * 0.47, r * 0.35);
      }
      m.ell('#85c457', s * 0.08, 1.049, -0.03, 0.059, 0.143, 0.043, -s * 0.96);
    }
    if (k === 5) {
      m.lock(
        gold,
        [
          [0, 0.83, 0.562],
          [s * 0.206, 0.813, 0.562],
          [s * 0.404, 0.783, 0.442],
          [s * 0.484, 0.664, 0.141],
        ],
        0.028,
        0.031,
        radial,
        () => 1,
        9,
        8,
      );
      m.jewel(gold, s * 0.201, 0.859, 0.552, 0.089, false, s * 0.021);
      m.ell(ivory, s * 0.327, 0.812, 0.491, 0.043, 0.043, 0.044);
      m.ell(ivory, s * 0.484, 0.044, 0.431, 0.045, 0.058, 0.044);
    }
  }
  if (k === 5) {
    m.jewel(gold, 0, 0.956, 0.495, 0.186);
    m.jewel(accent, 0, 0.956, 0.549, 0.119);
    m.ell(ivory, 0, 0.797, 0.578, 0.048, 0.057, 0.044);
  }
}

// Build the clothing as a continuous rippled shell. The interior curls inward at
// both ends and a second tier of scallops sits immediately below the hem.
function frill(
  m,
  c,
  top,
  bottom,
  start,
  end,
  folds,
  amp,
  oval = 0.86,
  border = ivory,
  scallop = 0.017,
) {
  // The border follows the same fold as the main fabric, with a bevel at the hem.
  const rows = [
    [1, 0, c],
    [1, -0.07, c],
    [1, -0.017, border],
    [0.97, 0, border],
    [0.9, 0.004, border],
    [0.88, 0.003, c],
    [0.8, 0.001, c],
    [0.69, 0, c],
    [0.52, 0, c],
    [0.33, 0, c],
    [0.13, 0, c],
    [0, 0, c],
    [0, -0.045, c],
  ];
  m.ring(folds * 5, rows.length - 1, (u, t) => {
    const [v, trim, paint] = rows[Math.round(t * (rows.length - 1))];
    const wave = cos(folds * (u + 0.052 * (1 - v)));
    const r = t === 0 ? 0.001 : start + (end - start) * sin(v * 1.36) + trim + amp * wave * v;
    const y = top + (bottom - top) * v - scallop * pow(v, 3) * (0.5 + 0.5 * wave);
    return [
      r * sin(u),
      y,
      0.016 + r * oval * cos(u),
      paint,
      0.85 + 0.11 * wave * v + 0.07 * (1 - v),
    ];
  });
}
function shoes(m, cfg, s, d, a) {
  const { pose, outfit: k } = cfg;
  const lifted = pose === 1 && s < 0,
    skip = pose === 3 && s > 0;
  const rise = lifted ? 0.047 : skip ? 0.034 : 0,
    step = lifted ? 0.078 : skip ? -0.038 : 0;
  const x = s * (pose === 2 ? 0.133 : 0.134);
  const dark = mix(d, '#43263b', 0.61);
  function lathe(rows) {
    m.ring(18, rows.length - 1, (u, t) => {
      const [y, w, r, z, c, shade = 1] = rows[Math.round(t * (rows.length - 1))];
      const X = w * sin(u),
        Z = z + r * cos(u);
      const yaw = (pose === 2 ? -0.08 : 0.109) * s,
        turn = sin(yaw),
        right = cos(yaw);
      const bend = clampLeg((-0.5 - y) / 0.29);
      return [
        x + X * right + Z * turn + s * bend * (skip ? 0.078 : lifted ? 0.036 : 0),
        y + rise * bend,
        step * bend + Z * right - X * turn,
        c,
        shade,
      ];
    });
  }
  function clampLeg(y) {
    return min(1, max(0, y));
  }
  lathe([
    [-0.87, 0.058, 0.057, 0.014, ivory],
    [-0.78, 0.073, 0.074, 0.01, ivory],
    [-0.716, 0.077, 0.079, 0, ivory],
    [-0.68, 0.086, 0.086, 0, ivory],
    [-0.613, 0.087, 0.09, 0, ivory],
    [-0.52, 0.096, 0.097, 0, ivory],
    [-0.445, 0.074, 0.076, 0, ivory],
  ]);
  if (k === 2) {
    // Gather the overalls at the knee and carry the cuff along with the lifted leg.
    lathe([
      [-0.668, 0.075, 0.078, 0, a],
      [-0.661, 0.108, 0.109, 0, a],
      [-0.64, 0.112, 0.113, 0, a],
      [-0.635, 0.123, 0.121, 0.004, d],
      [-0.616, 0.144, 0.142, 0.008, d],
      [-0.568, 0.159, 0.165, 0.008, d],
      [-0.523, 0.151, 0.17, 0.008, d],
      [-0.463, 0.124, 0.148, 0.008, d],
      [-0.406, 0.066, 0.089, 0.008, d],
    ]);
  }
  const boot = k === 1 || k === 2 || k === 4;
  const high = boot ? -0.681 : -0.748;
  lathe([
    [-0.898, 0.01, 0.01, 0.053, dark],
    [-0.898, 0.108, 0.137, 0.058, dark, 0.78],
    [-0.887, 0.12, 0.149, 0.058, dark],
    [-0.863, 0.123, 0.153, 0.059, dark],
    [-0.857, 0.122, 0.152, 0.059, ivory],
    [-0.851, 0.12, 0.15, 0.06, ivory],
    [-0.845, 0.12, 0.15, 0.06, d],
    [-0.82, 0.12, 0.149, 0.06, d],
    [-0.796, 0.114, 0.136, 0.05, d],
    [-0.777, 0.1, 0.105, 0.029, d],
    [-0.767, 0.094, 0.094, 0.014, d],
    [high - 0.015, 0.095, 0.096, 0.006, d],
    [high, 0.101, 0.102, 0.005, a],
    [high + 0.014, 0.099, 0.099, 0.004, a],
    [high + 0.018, 0.079, 0.078, 0.002, ivory],
  ]);
  const dx = x + s * (skip ? 0.078 : lifted ? 0.036 : 0);
  m.jewel(
    k === 3 ? gold : k === 2 ? ivory : a,
    dx + s * 0.022,
    -0.797 + rise,
    0.189 + step,
    0.034,
    k === 0 || k === 2,
  );
}
function sleeve(m, cfg, s, d, a) {
  const { skin, pose, outfit: k } = cfg;
  const cheer = pose === 3,
    wave = pose === 1 && s > 0,
    up = cheer || wave,
    shy = pose === 2;
  const shoulder = vec(0.145 * s, -0.237, 0.023);
  const elbow = vec(
    s * (up ? 0.373 : shy ? 0.297 : 0.31),
    up ? -0.287 : shy ? -0.358 : -0.355,
    shy ? 0.148 : up ? 0.22 : 0.086,
  );
  const wrist = vec(
    s * (cheer ? 0.435 : wave ? 0.406 : shy ? 0.127 : 0.396),
    cheer ? -0.159 : wave ? -0.168 : shy ? -0.405 : -0.43,
    up ? 0.467 : shy ? 0.327 : 0.156,
  );
  const curve = new THREE.CatmullRomCurve3([shoulder, elbow, wrist]);
  const sleeveColor = k === 1 || k === 2 || k === 0 ? ivory : d;
  const edging = k === 1 ? d : k === 4 ? ivory : a;
  const sections = [
    [0, 0.031, sleeveColor],
    [0.1, 0.092, sleeveColor],
    [0.24, 0.119, sleeveColor],
    [0.36, 0.115, sleeveColor],
    [0.48, 0.093, sleeveColor],
    [0.56, 0.084, sleeveColor],
    [0.68, 0.078, sleeveColor],
    [0.735, 0.078, edging],
    [0.79, 0.084, edging],
    [0.85, 0.094, edging],
    [0.9, 0.091, ivory],
    [0.967, 0.092, ivory],
    [1, 0.05, skin],
  ];
  const frames = sections.map(([t, r, paint]) => {
    const p = curve.getPoint(t),
      axis = curve.getTangent(t);
    const u = axis
        .clone()
        .cross(vec(0, 0, 1))
        .normalize(),
      v = u.clone().cross(axis).normalize();
    return [p, u, v, r, paint];
  });
  m.ring(15, frames.length - 1, (u, t) => {
    const [p, l, f, r, c] = frames[Math.round(t * (frames.length - 1))];
    const pleat = 1 + (t > 0.78 ? 0.055 : 0.019) * cos(5 * u),
      X = r * pleat * sin(u),
      Z = r * pleat * cos(u);
    return [
      p.x + X * l.x + Z * f.x,
      p.y + X * l.y + Z * f.y,
      p.z + X * l.z + Z * f.z,
      c,
      0.9 + 0.06 * cos(u),
    ];
  });
  // Curl all four fingers together around the palm for a closed gesture.
  // Spreading the fingertips makes the waving pose legible in the cabinet.
  const tilt = s * (cheer ? -0.52 : wave ? -0.32 : shy ? 1.61 : 3.62);
  const cx = wrist.x - 0.056 * sin(tilt),
    cy = wrist.y + 0.056 * cos(tilt),
    cz = wrist.z + 0.021;
  function palm(x, y, z, w, h, depth, angle = 0) {
    m.ell(
      skin,
      cx + s * x * cos(tilt) - y * sin(tilt),
      cy + s * x * sin(tilt) + y * cos(tilt),
      cz + z,
      w,
      h,
      depth,
      tilt + s * angle,
      10,
    );
  }
  palm(0, 0, 0, 0.066, 0.073, 0.053);
  const lengths = [0.037, 0.042, 0.037, 0.028];
  for (let j = 0; j < 4; j++) {
    const i = j - 1.5;
    palm(
      i * (up ? 0.031 : 0.028),
      up ? 0.064 - abs(i) * 0.005 : 0.041 - abs(i) * 0.004,
      up ? 0.003 : 0.017,
      0.019,
      up ? lengths[j] : 0.026,
      0.028,
      -i * (up ? 0.115 : 0.05),
    );
  }
  palm(shy ? 0.051 : up ? -0.063 : -0.051, -0.006, 0.021, 0.026, 0.044, 0.03, shy ? -0.6 : 0.6);
}
function ribbon(m, c, trim, x, y, z, scale) {
  for (const s of SIDES) {
    m.ring(12, 8, (u, t) => {
      const width = pow(max(0.0001, sin(PI * t)), 0.34) * (0.047 + 0.049 * t);
      const h = 0.017 * t + width * sin(u);
      return [
        x + s * (0.004 + t * 0.156) * scale,
        y + h * scale,
        z + (0.024 * t - 0.47 * s * width * cos(u)) * scale,
        c,
        0.74 + 0.24 * t,
      ];
    });
    m.ell(
      c,
      x + s * 0.063 * scale,
      y - 0.078 * scale,
      z - 0.006 * scale,
      0.033 * scale,
      0.077 * scale,
      0.02 * scale,
      s * 0.52,
      10,
    );
  }
  m.ell(trim, x, y, z + 0.025 * scale, 0.048 * scale, 0.051 * scale, 0.031 * scale);
  m.jewel(ivory, x, y, z + 0.054 * scale, 0.03 * scale, true);
}
function makeOutfit(m, cfg) {
  const { skin, outfit: k } = cfg;
  const d = mix(cfg.dress, ivory, 0.062),
    a = mix(cfg.accent, ivory, 0.036);
  const pastel = mix(d, ivory, 0.56),
    overalls = k === 2,
    sailor = k === 1,
    coat = k === 4,
    princess = k === 3;
  const shirt = coat ? d : overalls || sailor ? ivory : d;
  m.ell(skin, 0, -0.128, 0.018, 0.103, 0.122, 0.096);
  // Taper the jacket from a high collar to the waist.
  const bodice = [
    [-0.552, 0.077],
    [-0.484, 0.19],
    [-0.417, 0.208],
    [-0.369, 0.19],
    [-0.31, 0.211],
    [-0.242, 0.229],
    [-0.203, 0.2],
    [-0.169, 0.134],
    [-0.131, 0.081],
  ];
  m.ring(24, bodice.length - 1, (u, t) => {
    const [y, r] = bodice[Math.round(t * (bodice.length - 1))];
    return [r * sin(u), y, 0.017 + r * (coat ? 0.73 : 0.865) * cos(u), shirt, 0.85 + 0.13 * t];
  });
  for (const s of SIDES) {
    shoes(m, cfg, s, d, a);
    sleeve(m, cfg, s, d, a);
  }
  if (overalls) {
    for (const s of SIDES) {
      m.lock(
        d,
        [
          [s * 0.11, -0.4, -0.149],
          [s * 0.132, -0.259, -0.15],
          [s * 0.145, -0.201, -0.087],
          [s * 0.147, -0.15, 0.015],
          [s * 0.148, -0.2, 0.114],
          [s * 0.132, -0.259, 0.186],
          [s * 0.115, -0.4, 0.2],
        ],
        0.039,
        0.017,
        (_, t) => vec(0, sin(PI * t), -cos(PI * t)),
        () => 1,
        18,
      );
    }
    m.ell(d, 0, -0.455, 0.022, 0.229, 0.155, 0.207, 0, 20);
    for (const s of SIDES) m.ell(gold, s * 0.113, -0.38, 0.217, 0.022, 0.022, 0.013);
    m.ell(a, 0, -0.484, 0.216, 0.102, 0.077, 0.025);
    m.jewel(ivory, 0, -0.484, 0.248, 0.045, true);
  } else {
    const r = [0.354, 0.344, 0, 0.394, 0.329][k];
    const folds = sailor ? 16 : 12;
    frill(m, ivory, -0.422, -0.588, 0.187, r + 0.009, folds, 0.02, 0.85, ivory, 0.021);
    frill(m, a, -0.406, -0.56, 0.188, r + 0.004, folds, 0.018, 0.85, a, 0.012);
    frill(m, d, -0.367, -0.532, 0.188, r, folds, 0.018, 0.85, sailor ? ivory : a, 0.012);
    if (princess || k === 0) {
      frill(
        m,
        princess ? a : pastel,
        -0.374,
        -0.455,
        0.204,
        r - 0.043,
        8,
        0.018,
        0.85,
        ivory,
        0.034,
      );
      for (let j = -2; j <= 2; j++) {
        const u = (j * PI) / 4;
        m.ell(
          princess ? gold : ivory,
          (r - 0.015) * sin(u),
          -0.486,
          0.02 + 0.85 * (r - 0.015) * cos(u),
          0.018,
          0.018,
          0.018,
          0,
          8,
        );
      }
    }
    m.ell(a, 0, -0.378, 0.023, 0.227, 0.045, 0.19);
  }
  if (coat) {
    frill(m, ivory, -0.144, -0.405, 0.122, 0.336, 12, 0.011, 0.74, ivory, 0.014);
    frill(m, d, -0.139, -0.364, 0.129, 0.338, 12, 0.013, 0.76, ivory, 0.014);
    for (const s of SIDES) m.ell(ivory, 0.081 * s, -0.35, 0.268, 0.038, 0.041, 0.032);
  }
  if (sailor) {
    for (const s of SIDES) {
      m.lock(
        d,
        [
          [s * 0.197, -0.218, 0.095],
          [s * 0.142, -0.243, 0.184],
          [s * 0.057, -0.317, 0.212],
          [0, -0.34, 0.208],
        ],
        0.055,
        0.02,
        [0, 0, 1],
        (t) => 1 - 0.56 * t,
      );
      m.lock(
        ivory,
        [
          [s * 0.198, -0.224, 0.121],
          [s * 0.142, -0.258, 0.209],
          [s * 0.061, -0.319, 0.235],
        ],
        0.008,
        0.007,
        [0, 0, 1],
        () => 1,
      );
    }
    ribbon(m, a, gold, 0, -0.286, 0.238, 0.742);
  } else {
    for (const s of SIDES) m.ell(ivory, 0.084 * s, -0.201, 0.164, 0.121, 0.073, 0.052, s * 0.422);
    ribbon(m, overalls ? a : princess ? d : a, gold, 0, -0.249, 0.225, overalls ? 0.524 : 0.831);
  }
}

// Face paint can be edited without rebuilding the sculpt and its baked lighting.
export function sculptKey(config) {
  if (figureFor(config)) return config.figure;
  return JSON.stringify(
    ['hair', 'skin', 'style', 'fringe', 'accessory', 'outfit', 'pose', 'dress', 'accent'].map(
      (k) => config[k],
    ),
  );
}
export function makeDoll(config = presets[0]) {
  const external = figureFor(config);
  if (external) {
    const doll = external.model.clone(true);
    doll.userData.sharedPrize = true;
    doll.name = config.name;
    return doll;
  }
  const cfg = normalize({ ...presets[0], ...config });
  const root = new THREE.Group();
  root.name = cfg.name;
  const body = new Surface();
  makeOutfit(body, cfg);
  makeHair(body, cfg);
  decorateHair(body, cfg);
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.51,
    metalness: 0.018,
  });
  root.add(body.mesh(material), sculptFace(cfg));
  bake(root);
  return root;
}

export function disposeDoll(object) {
  if (object.userData.sharedPrize) return;
  object.traverse((node) => {
    if (!node.isMesh) return;
    node.geometry.dispose();
    node.material.map?.dispose();
    node.material.dispose();
  });
}

// Bake a soft contact tint on the figure without requiring a post-processing pass.
// Orthographic depth samples from a Fibonacci sphere are shared by the two meshes.
// A short falloff confines the effect to seams, bangs, cuffs and the molded trim.
function bake(figure) {
  const res = 96;
  const attrs = figure.children.map((m) => m.geometry.attributes);
  let total = 0;
  for (const a of attrs) total += a.position.count;
  const p = new Float32Array(total * 3),
    n = new Float32Array(total * 3);
  let cursor = 0;
  for (const a of attrs) {
    p.set(a.position.array, cursor);
    n.set(a.normal.array, cursor);
    cursor += a.position.array.length;
  }
  const visibility = new Float32Array(total),
    weight = new Float32Array(total),
    zbuf = new Float32Array(res * res);
  const screen = new Float32Array(p.length);
  const num = 18,
    scale = res / 2.8;
  for (let dir = 0; dir < num; dir++) {
    const t = PI * (3 - Math.sqrt(5)) * dir,
      y = 1 - (2 * (dir + 0.5)) / num,
      r = Math.sqrt(1 - y * y);
    const x = r * cos(t),
      z = r * sin(t);
    const ex = sin(t),
      ez = -cos(t);
    const fx = -cos(t) * y,
      fy = r,
      fz = -sin(t) * y;
    zbuf.fill(-10);
    for (let i = 0; i < p.length; i += 3) {
      const X = p[i],
        Y = p[i + 1],
        Z = p[i + 2];
      const u = (screen[i] = (ex * X + ez * Z) * scale + res * 0.5);
      const v = (screen[i + 1] = (fx * X + fy * Y + fz * Z) * scale + res * 0.5);
      const d = (screen[i + 2] = x * X + y * Y + z * Z);
      const k = (v | 0) * res + (u | 0);
      if (zbuf[k] < d) zbuf[k] = d;
    }
    for (let j = 0, i = 0; j < total; j++, i += 3) {
      const dot = n[i] * x + n[i + 1] * y + n[i + 2] * z;
      if (dot <= 0.05) continue;
      const k = (screen[i + 1] | 0) * res + (screen[i] | 0);
      const diff = zbuf[k] - screen[i + 2];
      const near = Math.min(1, Math.max(0, (diff - 0.016) * 26));
      visibility[j] += dot * near * Math.min(1, 0.38 / diff);
      weight[j] += dot;
    }
  }
  for (let i = 0; i < total; i++) visibility[i] /= max(0.01, weight[i]);
  // Diffuse only along existing triangles. Separate pieces retain their own seams.
  let offset = 0;
  for (const mesh of figure.children) {
    const idx = mesh.geometry.index.array,
      count = mesh.geometry.attributes.position.count;
    const next = new Float32Array(count),
      degree = new Float32Array(count);
    for (let pass = 0; pass < 2; pass++) {
      next.fill(0);
      degree.fill(0);
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i],
          b = idx[i + 1],
          c = idx[i + 2];
        next[a] += visibility[b + offset] + visibility[c + offset];
        degree[a] += 2;
        next[b] += visibility[c + offset] + visibility[a + offset];
        degree[b] += 2;
        next[c] += visibility[a + offset] + visibility[b + offset];
        degree[c] += 2;
      }
      for (let j = 0; j < count; j++)
        visibility[j + offset] = 0.29 * visibility[j + offset] + (0.71 * next[j]) / degree[j];
    }
    offset += count;
  }
  cursor = 0;
  for (const a of attrs) {
    const color = a.color.array;
    for (let i = 0; i < color.length; i += 3, cursor++) {
      const shade = min(1, visibility[cursor] * (a.uv ? 0.52 : 1.32));
      color[i] *= 1 - 0.69 * shade;
      color[i + 1] *= 1 - 0.82 * shade;
      color[i + 2] *= 1 - 0.75 * shade;
    }
  }
}
