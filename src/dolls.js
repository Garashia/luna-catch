// All coordinates are in cabinet units. Front = +Z, with the grab pivot near the chin.
import * as THREE from 'three';

export const choices = {
  expression: ['にっこり', 'きらきら', 'ウインク', 'おっとり', 'ねこぐち', 'にぱっ'],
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
export const skins = ['#ffe1ce', '#ffe8d9', '#ffd4b7', '#d89370', '#b57259'];
// Each theme pairs a wig base with a complementary iris ink.
const hairSets = [
  ['#ff94b5', '#b83f84'],
  ['#87d5ff', '#277ccf'],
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
  compose('しずく', 4, 4, 0, 4, 4, 4, 1),
  compose('こべに', 5, 5, 1, 1, 3, 0, 2),
  compose('こはく', 6, 6, 5, 2, 4, 2, 0, 3),
  compose('るり', 7, 7, 1, 0, 1, 3, 1, 1),
];
export function randomize(config = presets[0], part = 'all', rng = Math.random) {
  const next = { ...config };
  const index = (arr) => Math.floor(rng() * arr.length);
  if (part === 'face' || part === 'all') {
    [next.hair, next.iris] = hairSets[index(hairSets)];
    next.skin = skins[index(skins)];
    for (const k of ['expression', 'style', 'accessory']) next[k] = index(choices[k]);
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

// Paint the face in frontal model coordinates, then project it onto the sculpted cheeks.
// The same continuous texture handles blush, eyes, lashes, eyebrows and mouth.
export function makeFaceTexture(cfg, size = 768) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  g.scale(size / 1200, size / 1200);
  g.lineCap = g.lineJoin = 'round';
  const oval = (x, y, w, h, fill, a = 0) => {
    g.beginPath();
    g.ellipse(x, y, w, h, a, 0, TAU);
    g.fillStyle = fill;
    g.fill();
  };
  const path = (d, fill, stroke, width = 6) => {
    const p = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke(p);
    }
    return p;
  };
  const fade = (x, y, w, h, color) => {
    g.save();
    g.translate(x, y);
    g.scale(w, h);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    r.addColorStop(0, color + 'da');
    r.addColorStop(1, color + '00');
    oval(0, 0, 1, 1, r);
    g.restore();
  };
  const sparkle = (x, y, r, c) => {
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    path('M0 -1.4 Q.15 -.16 1 0 Q.15 .16 0 1.4 Q-.15 .16 -1 0 Q-.15 -.16 0 -1.4', c);
    g.restore();
  };
  function gradient(y1, y2, stops) {
    const r = g.createLinearGradient(0, y1, 0, y2);
    for (const [t, c] of stops) r.addColorStop(t, c);
    return r;
  }
  const { skin, iris, expression: e } = cfg;
  const lash = '#402437',
    brow = mix(cfg.hair, '#7e3749', 0.72);
  const dark = mix('#180e30', iris, 0.105);
  g.fillStyle = skin;
  g.fillRect(0, 0, 1200, 1200);
  g.fillStyle = gradient(350, 1050, [
    [0, mix(skin, '#b66057', 0.32)],
    [0.44, skin],
    [0.78, skin],
    [1, mix(skin, '#ffab84', 0.17)],
  ]);
  g.fillRect(0, 0, 1200, 1200);
  fade(600, 805, 56, 32, mix(skin, '#ed6d78', 0.35));
  oval(596, 794, 9, 4, '#fff8e5b2');
  for (const side of SIDES) {
    g.save();
    g.translate(600 + side * 221, 704);
    g.scale(side, 1);
    fade(77, 131, 170, 86, '#ff7385');
    fade(74, 120, 130, 60, '#fa91a0');
    for (let i = 0; i < 3; i++) {
      let x = 42 + 28 * i;
      path('M' + x + ' 115 l-12 26', null, '#da526d94', 7);
    }
    oval(131, 113, 10, 6, '#fff6e8ca');
    // A thin, tapered brow and a warm eyelid line.
    g.save();
    g.translate(0, e === 3 ? 10 : 0);
    if (e === 3) g.rotate(0.16);
    path('M-93 -172 Q-12 -224 82 -176 Q27 -219 -37 -201 Q-77 -191 -93 -172', brow);
    g.restore();
    if (e === 5 || (e === 2 && side === 1)) {
      path(
        'M-118 29 Q-36 -45 86 -81 L38 -46 Q93 -41 126 -16 Q76 -24 32 -16 Q-72 1 -118 29',
        lash,
        lash,
        5,
      );
      g.restore();
      continue;
    }
    if (e === 3) g.scale(1, 0.84);
    if (e === 4) g.rotate(-0.085);
    if (e === 1) g.scale(1.035, 1.07);
    path('M-96 -102 Q53 -192 125 -58', null, '#d58b81', 6);
    const sclera = path(
      e === 3
        ? 'M-128 -34 Q-14 -114 130 -68 Q148 74 40 103 Q-89 121 -128 -34'
        : 'M-129 -20 C-124 -118 55 -165 123 -64 C168 47 69 108 -3 106 Q-103 116 -129 -20',
      gradient(-125, 90, [
        [0, '#d4bdda'],
        [0.5, '#fffdfb'],
        [1, '#fffdf9'],
      ]),
    );
    g.save();
    g.clip(sclera);
    g.translate(-12, -8);
    oval(0, 0, 100, 123, dark);
    oval(
      0,
      0,
      91,
      115,
      gradient(-118, 115, [
        [0, '#28182d'],
        [0.33, dark],
        [0.7, iris],
        [1, mix(iris, '#fff6a2', 0.65)],
      ]),
    );
    const rim = mix(iris, '#fffbb2', 0.56);
    path('M-76 41 Q-4 76 76 29 Q7 170 -76 41', rim);
    oval(0, -24, 46, 91, dark);
    oval(0, 0, 35, 54, mix('#140c24', iris, 0.06));
    oval(0, 81, 40, 15, mix(iris, '#fffad3', 0.69));
    oval(0, 90, 26, 7, '#fffada');
    // Keep catchlights on the same side of both irises.
    g.scale(side, 1);
    oval(-46, -52, 28, 32, '#ffffff', 0.45);
    oval(-68, -7, 9, 9, '#ffffff');
    oval(53, -4, 11, 13, '#fff6ff');
    sparkle(53, 43, e === 1 ? 27 : 18, '#ffffff');
    if (e === 1) sparkle(-6, -5, 33, '#fff8bd');
    if (e === 4) path('M-1 -43 Q19 0 0 33 Q-19 0 -1 -43', mix('#140c24', '#ffffff', 0.045));
    g.restore();
    path('M7 106 Q49 117 92 78 Q69 108 7 106', lash, null);
    path(
      e === 3
        ? 'M-136 -29 Q-97 -111 117 -95 L156 -121 Q160 -99 132 -75 Q151 -78 162 -82 Q145 -56 119 -54 Q-21 -95 -136 -29'
        : 'M-132 -10 C-115 -125 14 -166 102 -98 Q127 -94 143 -126 Q148 -94 122 -80 Q148 -83 165 -96 Q160 -69 130 -60 Q148 -59 159 -63 Q157 -47 135 -42 L132 2 C116 -133 -84 -136 -132 -10',
      lash,
      lash,
      4,
    );
    path('M93 77 L115 68 M101 65 L126 51', null, '#7c4854', 4);
    g.restore();
  }
  g.save();
  g.translate(600, 882);
  const ink = '#773743';
  if (e === 0) path('M-49 -6 C-34 22 22 29 49 -6', null, ink, 10);
  if (e === 4) path('M-60 -7 Q-32 29 0 -5 Q32 29 60 -7', null, ink, 10);
  if (e === 1) {
    oval(0, 6, 22, 26, ink);
    oval(-2, 15, 13, 11, '#ff9497');
  }
  if (e === 3) path('M-34 4 Q-5 16 34 0', null, ink, 9);
  if (e === 2 || e === 5) {
    if (e === 5) g.scale(1.17, 1.16);
    const p = path('M-65 -26 Q0 -8 65 -26 C63 74 -53 92 -65 -26', '#ab4658', ink, 7);
    g.clip(p);
    oval(5, 51, 62, 47, '#ff9498');
    oval(-14, 17, 16, 5, '#ffc4b8');
  }
  g.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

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
      const lum = hair ? (0.57 + 0.32 * max(Z, 0) + 0.111 * sin(PI * t)) * (1 - 0.28 * pow(t, 4)) : 0.94;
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
      return [x + X * cos(a) - Y * sin(a), y + X * sin(a) + Y * cos(a), z + r * (t - 0.5) * 0.62, c];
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
  skin.ring(48, 30, (u, t) => {
    const v = (t - 0.5) * PI,
      h = sin(v);
    const r = max(0.001, cos(v)) ** 0.86 * (1 + 0.088 * h);
    const sn = sin(u),
      cs = cos(u);
    // The front is flatter than a sphere, leaving a wide printable area.
    const z = 0.535 * r * (cs + 0.16 * cs * sn * sn);
    return [0.577 * r * sn, 0.375 + 0.52 * h, z + 0.035];
  });
  const map = makeFaceTexture(config);
  const mesh = skin.mesh(
    new THREE.MeshStandardMaterial({
      map,
      vertexColors: true,
      roughness: 0.82,
      emissive: 0x383838,
      emissiveMap: map,
    }),
  );
  const tint = new Float32Array(mesh.geometry.attributes.position.array.length).fill(1);
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  return mesh;
}

const radial = (p) => vec(p.x, p.y - 0.38, p.z).normalize();
const point = (t) => max(0.003, pow(sin(PI * t), 0.54) * (1.3 - 0.5 * t));
function makeHair(m, cfg) {
  const { hair: c, style: k, accent, dress } = cfg;
  const shade = mix(c, '#572046', 0.36),
    light = mix(c, '#fff5e7', 0.34);
  const bob = k === 1,
    long = k === 3;
  // Crown. The lower edge descends behind the ears, under the front locks.
  m.ring(48, 18, (u, t) => {
    const cut = max(0, min(1, (cos(u) - 0.5) * 4)),
      f = cut * cut * (3 - 2 * cut);
    const edge = -1.48 + 1.64 * f;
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
  for (let i = -4; i <= 4; i++) {
    const u = i * 0.32,
      W = sin(u),
      D = -cos(u);
    const end = long ? -0.64 : bob ? -0.168 : -0.075;
    m.lock(
      c,
      [
        [W * 0.26, 0.92, D * 0.29],
        [W * 0.558, 0.631, D * 0.539],
        [W * 0.615, 0.439, D * 0.602],
        [W * 0.594, 0.126, D * 0.55],
        [W * (long ? 0.71 : 0.548), end + 0.135, D * 0.49],
        [W * (long ? 0.665 : 0.449), end + 0.062 * cos(u * 7), D * 0.48],
      ],
      0.184,
      long ? 0.171 : 0.117,
      [W, 0, D],
      (t) => max(0.003, (1 - t ** 5) ** 0.61) * min(1, 0.12 + t * 5),
      11,
      10,
      true,
    );
  }
  for (const s of SIDES) {
    if (k === 0) {
      // Split ringlets and a small bow at each tie.
      m.lock(
        c,
        [
          [s * 0.48, 0.618, -0.13],
          [s * 0.677, 0.544, -0.17],
          [s * 0.689, 0.22, -0.064],
          [s * 0.71, -0.03, 0.02],
          [s * 0.735, -0.225, 0.156],
          [s * 0.593, -0.294, 0.226],
          [s * 0.51, -0.236, 0.242],
        ],
        0.182,
        0.197,
        [s * 0.23, 0, 1],
        (t) => 0.002 + pow(sin(PI * t), 0.5) * (1.25 - 0.43 * t),
        22,
        16,
        true,
      );
      m.lock(
        c,
        [
          [s * 0.573, 0.53, -0.11],
          [s * 0.633, 0.39, 0.081],
          [s * 0.65, 0.084, 0.129],
          [s * 0.737, -0.202, 0.223],
          [s * 0.642, -0.366, 0.298],
          [s * 0.536, -0.289, 0.288],
        ],
        0.098,
        0.108,
        [s * 0.2, 0, 1],
        point,
        17,
        10,
        true,
      );
      m.bow(dress, s * 0.661, 0.526, 0.34, 0.743, -s * 0.64);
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
      m.bow(accent, s * 0.62, 0.542, 0.329, 0.603, -s * 0.54);
    }
    if (long) {
      m.lock(
        c,
        [
          [s * 0.465, 0.71, -0.063],
          [s * 0.615, 0.433, 0.069],
          [s * 0.565, 0.067, 0.157],
          [s * 0.595, -0.221, 0.283],
          [s * 0.549, -0.429, 0.343],
          [s * 0.413, -0.32, 0.367],
        ],
        0.166,
        0.168,
        [s * 0.32, 0, 1],
        point,
        16,
        12,
        true,
      );
      m.lock(
        c,
        [
          [s * 0.59, 0.576, 0.171],
          [s * 0.652, 0.194, 0.11],
          [s * 0.649, -0.153, 0.168],
          [s * 0.727, -0.347, 0.22],
          [s * 0.658, -0.508, 0.271],
          [s * 0.581, -0.498, 0.266],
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
    // Locks framing the cheeks.
    m.lock(
      c,
      [
        [s * 0.269, 0.91, 0.158],
        [s * 0.495, 0.702, 0.259],
        [s * 0.584, 0.365, 0.23],
        [s * (bob ? 0.609 : 0.554), 0.118, 0.224],
        [s * (bob ? 0.484 : 0.465), bob ? -0.135 : 0.012, 0.284],
      ],
      bob ? 0.19 : 0.128,
      long ? 0.102 : 0.124,
      radial,
      (t) => max(0.001, sin(PI * t) ** 0.38) * (bob ? 1 : 0.94),
      15,
      12,
      true,
    );
    m.lock(
      c,
      [
        [s * 0.327, 0.856, 0.314],
        [s * 0.469, 0.63, 0.399],
        [s * 0.518, 0.389, 0.348],
        [s * 0.483, 0.178, 0.391],
        [s * (long ? 0.542 : 0.425), long ? -0.072 : 0.036, 0.412],
      ],
      0.082,
      0.063,
      radial,
      point,
      12,
      10,
      true,
    );
  }
  // Overlapping, individually curved bangs. Coordinates wrap around the head
  // along its surface, keeping pointed tips clear of the painted pupils.
  function bang(x0, xm, xe, ye, w, offset = 0) {
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * xm + t * t * xe;
      const v = (1 - t) * 1.31 + t * Math.asin((ye - 0.382) / 0.635);
      const y = 0.382 + 0.636 * sin(v);
      const z = 0.641 * Math.sqrt(max(0.014, cos(v) ** 2 - (x / 0.659) ** 2)) - 0.031 + offset;
      pts.push([x, y, z]);
    }
    m.lock(
      c,
      pts,
      w,
      0.069,
      radial,
      (t) => 0.001 + pow(sin(PI * t), 0.52) * (0.821 + 0.33 * t),
      12,
      12,
      true,
    );
  }
  for (const s of SIDES) bang(0.069 * s, 0.47 * s, 0.485 * s, 0.324, 0.124, 0.004);
  if (bob || k === 4) {
    for (let i = -2; i <= 2; i++)
      bang(0.015 * i, 0.139 * i - 0.078, 0.18 * i + 0.027, 0.421 + 0.017 * cos(i * 4), 0.15, 0.011);
    bang(-0.047, -0.174, -0.157, 0.386, 0.072, 0.028);
  } else if (k === 2 || long) {
    bang(-0.104, -0.394, -0.378, 0.399, 0.155);
    bang(-0.076, -0.245, -0.353, 0.412, 0.094, 0.012);
    bang(0.032, 0.181, 0.426, 0.396, 0.186, 0.01);
    bang(-0.048, 0.057, 0.234, 0.452, 0.174, 0.021);
    bang(-0.044, -0.023, -0.242, 0.454, 0.151, 0.021);
    bang(0.01, -0.132, 0.017, 0.378, 0.099, 0.025);
  } else {
    bang(0.031, 0.211, 0.397, 0.374, 0.151);
    bang(0.048, 0.074, 0.198, 0.461, 0.17, 0.014);
    bang(0.061, -0.221, -0.414, 0.357, 0.168, 0.01);
    bang(0.072, -0.024, -0.272, 0.438, 0.184, 0.02);
    bang(0.056, 0.164, -0.007, 0.375, 0.121, 0.026);
    bang(-0.041, -0.147, -0.128, 0.466, 0.065, 0.043);
  }
  // Painted shine streaks embedded in the hair, following the forehead arc.
  for (const s of SIDES) {
    for (let i = 0; i < 3; i++) {
      const x = s * (0.281 + 0.059 * i),
        y = 0.734 - 0.034 * i;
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
          z + 0.001,
          i === 1 ? 0.036 : 0.014,
          i === 1 ? 0.012 : 0.009,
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
      m.ell(ivory, s * 0.267, 0.988, 0.022, 0.131, 0.325, 0.114, a, 20);
      m.ell(lining, s * 0.267, 1.008, 0.074, 0.09, 0.249, 0.082, a, 18);
      m.bow(dress, s * 0.254, 0.904, 0.411, 0.735, -s * 0.227);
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
      m.ell(ivory, 0.475 * s, 0.813, 0.19, 0.085, 0.059, 0.043, -s * 0.66);
      m.jewel(gold, s * 0.441, 0.621, 0.528, 0.089, false, s * 0.2);
      m.jewel(pearl, s * 0.526, 0.543, 0.454, 0.05, false, -s * 0.2);
    }
    if (k === 2) {
      m.ell(accent, s * 0.402, 0.935, 0.009, 0.185, 0.181, 0.119, s * 0.48, 20);
      m.ell(lining, s * 0.402, 0.951, 0.065, 0.13, 0.122, 0.088, s * 0.46, 18);
      if (s === -1) m.bow(dress, s * 0.444, 0.714, 0.501, 0.77, 0.548);
      else m.jewel(ivory, s * 0.424, 0.631, 0.535, 0.086, true, -0.3);
    }
    if (k === 3 && s === 1) {
      m.bow(dress, 0.093, 1.027, 0.328, 1.73, -0.12, accent);
      m.jewel(gold, 0.093, 1.03, 0.459, 0.086, true, -0.12);
      m.ell(ivory, -0.465, 0.573, 0.51, 0.019, 0.105, 0.02, 0.65);
      m.ell(gold, -0.422, 0.622, 0.521, 0.019, 0.102, 0.023, 0.65);
    }
    if (k === 4) {
      for (let j = 0; j < 2; j++) {
        const r = j ? 0.058 : 0.106,
          x = s * (0.451 + 0.078 * j),
          y = 0.692 - 0.153 * j,
          z = 0.479 - 0.04 * j;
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
          [0, 0.83, 0.55],
          [s * 0.206, 0.813, 0.519],
          [s * 0.404, 0.783, 0.378],
          [s * 0.553, 0.671, 0.173],
        ],
        0.026,
        0.029,
        radial,
        () => 1,
        9,
        8,
      );
      m.jewel(gold, s * 0.201, 0.859, 0.512, 0.089, false, s * 0.021);
      m.ell(ivory, s * 0.327, 0.812, 0.441, 0.043, 0.043, 0.044);
      m.ell(ivory, s * 0.49, 0.064, 0.373, 0.04, 0.056, 0.042);
    }
  }
  if (k === 5) {
    m.jewel(gold, 0, 0.956, 0.467, 0.186);
    m.jewel(accent, 0, 0.956, 0.521, 0.119);
    m.ell(ivory, 0, 0.797, 0.578, 0.048, 0.057, 0.044);
  }
}

// Build the clothing as a continuous rippled shell. The interior curls inward at
// both ends and a second tier of scallops sits immediately below the hem.
function frill(m, c, top, bottom, start, end, ripple = 12, amp = 0.021, oval = 0.83) {
  const layers = [
    [1, 0.01],
    [1, 0.91],
    [0.98, 1],
    [0.86, 0.994],
    [0.69, 0.934],
    [0.49, 0.81],
    [0.27, 0.58],
    [0.08, 0.25],
    [0, 0],
    [0, -0.03],
  ];
  m.ring(ripple * 4, layers.length - 1, (u, t) => {
    const [v, p] = layers[Math.round(t * (layers.length - 1))];
    const wave = cos(u * ripple);
    const r = t === 0 ? 0.001 : start + (end - start) * p + v * v * wave * amp;
    const y = top + (bottom - top) * v - v * v * (0.5 + 0.5 * wave) * amp * 0.725;
    return [r * sin(u), y, r * oval * cos(u), c, 0.77 + 0.16 * (1 - v) + 0.084 * wave * v];
  });
}
function makeOutfit(m, cfg) {
  const { skin, dress: d, accent: a, outfit: k, pose } = cfg;
  const dark = mix(d, '#3b2035', 0.61),
    pastel = mix(d, ivory, 0.56);
  const overalls = k === 2,
    sailor = k === 1,
    coat = k === 4;
  m.ell(skin, 0, -0.137, 0.051, 0.129, 0.145, 0.108);
  m.ell(coat ? a : overalls ? ivory : d, 0, -0.353, 0.024, 0.231, 0.252, 0.199, 0, 18);
  for (const s of SIDES) {
    const x = 0.143 * s,
      y = pose === 1 && s < 0 ? 0.05 : 0,
      z = y * 0.8;
    m.ell(ivory, x, -0.679 + y, z, 0.089, 0.184, 0.091, 0, 12);
    m.ell(a, x, -0.714 + y, z, 0.097, 0.032, 0.097);
    m.ell(ivory, x, -0.736 + y, z, 0.097, 0.015, 0.1);
    m.ell(dark, x, -0.861 + y, 0.052 + z, 0.125, 0.041, 0.157, 0, 14);
    m.ell(d, x, -0.813 + y, 0.056 + z, 0.126, 0.075, 0.155, 0, 16);
    m.ell(d, x, -0.796 + y, z, 0.112, 0.086, 0.121);
    m.jewel(k === 3 ? gold : a, x, -0.792, 0.204 + z, 0.037, k === 0);
    if (overalls) {
      m.ell(d, 0.131 * s, -0.543, 0, 0.154, 0.141, 0.173, s * 0.188, 14);
      m.ell(a, 0.139 * s, -0.622, 0.024, 0.135, 0.052, 0.128, s * 0.105);
    }
    // Soft mitten hands with a thumb, puff sleeve and lace cuff.
    const high = pose === 3 || (pose === 1 && s === 1);
    const raised = pose === 2;
    const X = s * (high ? 0.452 : raised ? 0.292 : 0.434),
      Y = high ? -0.139 : raised ? -0.382 : -0.436,
      Z = high ? 0.242 : raised ? 0.356 : 0.198;
    const elbow = [
      s * (high ? 0.355 : raised ? 0.317 : 0.33),
      high ? -0.269 : -0.349,
      raised ? 0.174 : 0.072,
    ];
    const from = [s * 0.173, -0.235, 0.019];
    m.lock(sailor ? ivory : d, [from, elbow, [X, Y, Z]], 0.079, 0.078, [0, 0, 1], () => 1, 8);
    m.ell(k === 0 || sailor || overalls ? ivory : d, s * 0.236, -0.257, 0.048, 0.134, 0.129, 0.128);
    m.ell(skin, X, Y, Z, 0.083, 0.097, 0.08, high ? -0.36 * s : 0.41 * s);
    m.ell(skin, X - s * 0.066, Y + 0.027, Z + 0.022, 0.041, 0.044, 0.04);
    const interp = (i) => 0.714 * [X, Y, Z][i] + 0.286 * elbow[i];
    m.ell(
      coat ? ivory : a,
      interp(0),
      interp(1),
      interp(2),
      0.094,
      0.073,
      0.09,
      high ? 0.7 * s : -s * 0.787,
    );
  }
  if (overalls) {
    m.ell(d, 0, -0.437, 0.099, 0.217, 0.162, 0.121, 0, 14);
    for (const s of SIDES) {
      m.ell(d, s * 0.138, -0.307, 0.154, 0.046, 0.136, 0.037, s * -0.291);
      m.ell(gold, s * 0.113, -0.375, 0.205, 0.027, 0.027, 0.021);
    }
    m.ell(a, 0, -0.481, 0.197, 0.104, 0.074, 0.034);
    m.jewel(ivory, 0, -0.479, 0.23, 0.051, true);
  } else {
    const r = [0.35, 0.32, 0, 0.392, 0.315][k],
      pleats = sailor ? 16 : 12;
    frill(m, ivory, -0.451, -0.597, 0.19, r + 0.007, pleats, 0.021);
    frill(m, a, -0.415, -0.567, 0.202, r + 0.003, pleats, 0.017);
    frill(m, d, -0.379, -0.539, 0.2, r, pleats, 0.017);
    m.ell(a, 0, -0.381, 0.003, 0.247, 0.061, 0.208);
    if (k === 3 || k === 0) {
      frill(m, k === 3 ? a : pastel, -0.37, -0.466, 0.208, r - 0.048, 9, 0.025);
      for (let j = -2; j <= 2; j++) {
        const u = j * 0.546;
        m.ell(
          k === 0 ? ivory : gold,
          (r - 0.033) * sin(u),
          -0.475,
          0.843 * (r - 0.033) * cos(u),
          0.026,
          0.026,
          0.026,
          0,
          8,
        );
      }
    }
  }
  if (coat) {
    frill(m, ivory, -0.199, -0.408, 0.119, 0.354, 12, 0.013, 0.69);
    frill(m, d, -0.172, -0.376, 0.119, 0.355, 12, 0.009, 0.69);
    for (const s of SIDES) m.ell(ivory, 0.081 * s, -0.354, 0.257, 0.048, 0.051, 0.042);
  }
  if (sailor) {
    for (const s of SIDES) {
      m.ell(ivory, 0.11 * s, -0.239, 0.177, 0.076, 0.169, 0.037, -s * 0.937);
      m.ell(d, 0.131 * s, -0.23, 0.192, 0.018, 0.139, 0.031, -s * 0.937);
    }
    m.ell(a, 0, -0.38, 0.237, 0.049, 0.103, 0.032);
    m.bow(a, 0, -0.286, 0.226, 0.649, 0, d);
  } else {
    for (const s of SIDES) m.ell(ivory, 0.077 * s, -0.208, 0.161, 0.115, 0.074, 0.051, s * 0.459);
    m.bow(overalls ? a : k === 3 ? d : a, 0, -0.253, 0.224, overalls ? 0.454 : 0.748, 0, gold);
    if (!overalls) m.jewel(k === 3 ? pearl : ivory, 0, -0.259, 0.295, 0.053, k !== 3);
  }
}

export function makeDoll(config = presets[0]) {
  const cfg = { ...presets[0], ...config };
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
      const shade = min(1, visibility[cursor] * (a.uv ? 1.02 : 1.49));
      color[i] *= 1 - 0.69 * shade;
      color[i + 1] *= 1 - 0.82 * shade;
      color[i + 2] *= 1 - 0.75 * shade;
    }
  }
}
