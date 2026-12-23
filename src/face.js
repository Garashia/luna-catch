// Artwork is expressed in thousandths of one model unit in the head's front elevation.
// Paint is kept independent of the head mesh so the workshop can draw exact thumbnails.
import * as T from 'three';

export const features = {
  eyes: ['まる目', 'たれ目', 'ねこ目', 'にこ目', 'ウインク', 'おすまし', '豆つぶ'],
  mouth: ['ほほえみ', 'にっこり', 'ねこぐち', '小さなまる', 'はにかみ', 'むすっ'],
  brows: ['ゆるい弧', '下がり眉', 'きりっと', '短め'],
  shine: ['まる', '星', 'ハート', 'ひと粒'],
  cheeks: ['さくら', '斜線', 'ほんのり', 'なし'],
};
export const sliders = {
  eyeSize: '目の大きさ',
  eyeSpace: '目の間隔',
  eyeLevel: '目の高さ',
  lipLevel: '口の高さ',
};
export const expressionNames = [
  'にっこり',
  'きらきら',
  'ウインク',
  'おっとり',
  'ねこぐち',
  'にぱっ',
  'ぽやん',
  'きりっ',
];
// Each expression is only a starting combination. Any feature can be overridden.
const expressions = [
  [0, 1, 0, 0, 0],
  [0, 0, 3, 1, 2],
  [4, 1, 0, 0, 1],
  [1, 4, 1, 3, 0],
  [2, 2, 0, 0, 1],
  [3, 1, 0, 0, 0],
  [6, 3, 3, 3, 1],
  [5, 0, 2, 0, 2],
];
export function faceDefaults(expression) {
  const values = expressions[expression] || expressions[0];
  return Object.fromEntries(Object.keys(features).map((key, i) => [key, values[i]]));
}
export function normalize(config) {
  const result = { ...config };
  for (const [key, v] of Object.entries(faceDefaults(config.expression))) {
    if (!Number.isInteger(result[key]) || !features[key][result[key]]) result[key] = v;
  }
  for (const key in sliders)
    result[key] = Math.min(10, Math.max(-10, Math.round(Number(result[key]) || 0)));
  if (!Number.isInteger(result.fringe) || result.fringe < 0 || result.fringe > 4) result.fringe = 0;
  return result;
}
// Blend in the displayed colour space to keep the printed outline distinct, even for light iris colours.
function ink(a, b, f) {
  return (
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

export function paintFace(g, config) {
  const { skin, iris, hair, eyes, mouth, brows, shine, cheeks, eyeSize, eyeSpace, eyeLevel, lipLevel } =
    normalize(config);
  const cocoa = '#533039',
    line = ink('#392333', iris, 0.15),
    edge = ink('#422440', iris, 0.32);
  const sepia = ink(hair, '#713642', 0.66),
    blush = ink(skin, '#ff555e', 0.57);
  const oval = (x, y, rx, ry, color, angle = 0) => {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    g.fill();
  };
  const fill = (d, color) => {
    const p = new Path2D(d);
    g.fillStyle = color;
    g.fill(p);
    return p;
  };
  const pen = (d, color, size) => {
    g.strokeStyle = color;
    g.lineWidth = size;
    g.stroke(new Path2D(d));
  };
  const grad = (from, to, stops) => {
    const ramp = g.createLinearGradient(0, from, 0, to);
    for (const [t, c] of stops) ramp.addColorStop(t, c);
    return ramp;
  };
  function star(x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    fill('M0 -1.12 Q.22 -.21 .95 0 Q.22 .19 0 1.12 Q-.2 .19 -.95 0 Q-.2 -.21 0 -1.12', color);
    g.restore();
  }
  function heart(x, y, r, color) {
    g.save();
    g.translate(x, y);
    g.scale(r, r);
    fill(
      'M0 .96 C-.3 .68 -1 -.03 -.98 -.44 Q-.94 -.98 -.48 -.96 Q-.17 -.96 0 -.57 Q.32 -1.19 .82 -.86 C1.36 -.3 .68 .34 0 .96Z',
      color,
    );
    g.restore();
  }
  g.save();
  g.lineCap = g.lineJoin = 'round';
  g.fillStyle = grad(370, 1060, [
    [0, ink(skin, '#c87870', 0.13)],
    [0.44, skin],
    [0.85, ink(skin, '#ffe3dd', 0.055)],
    [1, ink(skin, '#fb927c', 0.1)],
  ]);
  g.fillRect(0, 0, 1200, 1200);
  for (const sign of [-1, 1]) {
    g.save();
    g.translate(600, 0);
    g.scale(sign, 1);
    // Soft pad-printed cheek tint, no sculpted nose or glossy lip.
    if (cheeks !== 3) {
      g.save();
      g.translate(307, 850);
      g.scale(120, 54);
      const c = g.createRadialGradient(0, 0, 0.08, 0, 0, 1);
      c.addColorStop(0, blush + (cheeks === 0 ? 'ae' : '72'));
      c.addColorStop(1, blush + '00');
      oval(0, 0, 1, 1, c);
      g.restore();
      if (cheeks < 2) {
        for (let i = -1; i <= 1; i++)
          pen(
            'M' + (315 + i * 27) + ' 839 l-11 21',
            ink(blush, '#db5367', 0.45) + (cheeks ? 'e5' : '88'),
            cheeks ? 8 : 6,
          );
      }
    }
    const cx = 225 + eyeSpace * 2.1,
      cy = 730 - eyeLevel * 2.45;
    const squint = eyes === 3 || (eyes === 4 && sign === 1);
    g.translate(cx, cy);
    g.save();
    g.translate(-5, -150 - eyeSize * 0.82 + (squint ? 22 : 0));
    fill(
      [
        'M-68 12 Q-8 -36 71 7 Q-14 -16 -68 12',
        'M-62 -9 Q-26 22 65 9 Q-17 41 -62 -9',
        'M-66 15 Q-30 8 21 -15 Q45 -26 74 -13 Q52 -12 12 4 Q-29 23 -66 15',
        'M-43 3 Q-8 -25 43 0 Q0 -6 -43 3',
      ][brows],
      sepia,
    );
    g.restore();
    const scale = 1 + eyeSize * 0.011;
    g.scale(scale, scale);
    if (squint) {
      g.translate(0, 9);
      g.rotate(eyes === 4 ? -0.045 : 0.035);
      fill(
        'M-112 26 Q-29 -92 82 -29 Q98 -21 121 -39 Q117 -15 106 -8 L134 -10 Q123 5 110 6 L116 22 C47 -14 -39 -20 -112 26Z',
        line,
      );
    } else if (eyes === 6) {
      oval(0, 6, 27, 48, edge);
      oval(-6, -9, 7, 9, '#fff');
    } else {
      const down = eyes === 1,
        cat = eyes === 2,
        calm = eyes === 5;
      g.rotate(down ? 0.155 : cat ? -0.133 : 0);
      if (down) g.scale(1.02, 0.9);
      if (cat) g.scale(1.03, 0.94);
      if (calm) g.scale(1.02, 0.81);
      // The colour field touches the upper lid and ends in a light crescent.
      g.save();
      const arc = calm
        ? 'M-126 -45 Q-69 -92 118 -83 Q146 97 1 99 Q-115 101 -126 -45Z'
        : 'M-126 -4 C-112 -137 109 -162 126 -37 Q144 86 8 101 Q-114 109 -126 -4Z';
      const white = fill(
        arc,
        grad(-90, 65, [
          [0, '#dccedb'],
          [0.46, '#fffaf7'],
          [1, '#fffdfa'],
        ]),
      );
      g.clip(white);
      g.translate(-6, -7);
      const base = ink(iris, '#4b2d4b', 0.1),
        bottom = ink(iris, '#fffcc5', 0.55);
      oval(0, -4, 99, 114, edge);
      oval(
        0,
        -4,
        89,
        106,
        grad(-89, 102, [
          [0, edge],
          [0.32, ink(edge, base, 0.58)],
          [0.68, base],
          [1, bottom],
        ]),
      );
      fill(
        'M-79 25 Q-54 51 -10 46 Q49 42 79 16 Q66 89 1 98 Q-59 91 -79 25Z',
        grad(18, 98, [
          [0, ink(iris, '#fff1ca', 0.12)],
          [0.88, bottom],
        ]),
      );
      oval(0, -20, 45, 71, ink(edge, '#392137', 0.36));
      oval(-2, 77, 35, 9, ink(bottom, '#fffbe1', 0.36));
      // Catchlights are painted with a single light direction shared by both eyes.
      g.scale(sign, 1);
      if (shine === 2) heart(-43, -41, 33, '#fffdfc');
      else if (shine === 1) star(-40, -44, 37, '#ffffeb');
      else oval(-45, -44, shine === 3 ? 22 : 26, shine === 3 ? 19 : 24, '#fff', -0.48);
      if (shine !== 3) {
        oval(58, 20, 13, 13, '#fffdfd');
        if (shine === 1) star(32, 60, 19, '#ffffe3');
        else oval(-63, 7, 7, 7, '#fffdfa');
      }
      g.restore();
      // A single sweeping upper lash, fine or absent lower line.
      const shape = calm
        ? 'M-131 -33 C-117 -87 -10 -103 99 -100 Q127 -99 152 -125 Q148 -96 129 -78 L150 -80 Q141 -65 120 -57 L118 -14 L104 -56 Q-84 -84 -131 -33Z'
        : 'M-130 6 C-129 -82 -33 -140 70 -104 Q112 -86 139 -114 Q139 -90 120 -75 L151 -87 Q146 -63 124 -54 Q134 -30 125 -4 C94 -145 -97 -104 -130 6Z';
      fill(shape, line);
      if (!calm) fill('M-109 -83 Q-50 -153 37 -128 Q-26 -136 -109 -83', ink(skin, sepia, 0.45));
      fill('M36 97 Q66 91 92 72 Q71 98 36 97', sepia);
    }
    g.restore();
  }
  g.save();
  g.translate(600, 877 - lipLevel * 2.25);
  if (mouth === 0) pen('M-42 -4 Q-5 32 42 -4', cocoa, 10);
  if (mouth === 1) {
    g.save();
    const p = fill('M-62 -25 Q0 -11 62 -25 Q47 52 -1 50 Q-48 50 -62 -25Z', '#a44952');
    g.clip(p);
    oval(0, 48, 58, 41, '#ff9692');
    g.restore();
    pen('M-61 -25 Q-1 -12 61 -25 Q46 51 -1 50 Q-47 49 -61 -25Z', '#853a47', 7);
  }
  if (mouth === 2) pen('M-55 -1 Q-29 24 0 -3 Q29 24 55 -1', cocoa, 10);
  if (mouth === 3) {
    oval(0, 2, 20, 22, '#8e484b');
    oval(0, 6, 12, 11, '#ff9e9b');
  }
  if (mouth === 4) pen('M-27 1 Q-6 11 27 -2', cocoa, 9);
  if (mouth === 5) pen('M-27 11 Q0 -10 29 11', cocoa, 10);
  g.restore();
  g.restore();
}
export function makeFaceTexture(config, size = 768) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  g.scale(size / 1200, size / 1200);
  paintFace(g, config);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
