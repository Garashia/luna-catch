import { figureFor } from './figures.js';
import { prizePortrait } from './prize-portrait.js';
// CPU renderer used when the browser cannot create a WebGL context. The same
// doll sculpt, face paint and baked contact shading are used in both paths.
import { makeDoll, disposeDoll, sculptKey, makeFaceTexture } from './dolls.js';

const models = new Map();

// Half and quarter size face maps keep the eyelash and highlight strokes
// continuous on small portraits, even in browsers with no GPU acceleration.
function faceMaps(canvas) {
  const copies = [canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)];
  for (const divisor of [2, 4]) {
    const small = document.createElement('canvas');
    small.width = small.height = canvas.width / divisor;
    const ctx = small.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, small.width, small.height);
    copies.push(ctx.getImageData(0, 0, small.width, small.height));
  }
  return copies;
}

function source(config) {
  const id = sculptKey(config),
    paintId = JSON.stringify(config);
  if (models.has(id)) {
    const item = models.get(id);
    if (paintId !== item.paintId) {
      const texture = makeFaceTexture(config);
      item.find((p) => p.maps).maps = faceMaps(texture.image);
      texture.dispose();
      item.paintId = paintId;
    }
    models.delete(id);
    models.set(id, item);
    return item;
  }
  const doll = makeDoll(config);
  const item = doll.children.map((mesh) => {
    const a = mesh.geometry.attributes;
    const map = mesh.material.map?.image;
    return {
      index: mesh.geometry.index.array,
      pos: a.position.array,
      norm: a.normal.array,
      color: a.color.array,
      uv: a.uv?.array,
      maps: map ? faceMaps(map) : null,
      screen: new Float32Array(a.position.count * 8),
    };
  });
  item.paintId = paintId;
  disposeDoll(doll);
  if (models.size >= 12) models.delete(models.keys().next().value);
  models.set(id, item);
  return item;
}

// Linear light to display color, with a little headroom for white face paint.
const transfer = new Float32Array(4096);
for (let i = 0; i < transfer.length; i++) {
  const x = i / 2048;
  transfer[i] = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
}
function display(x) {
  return transfer[Math.min(4095, (x * 2048) | 0)];
}

function project(part, yaw, pitch, size) {
  const { pos, norm, color, uv, texture, screen } = part;
  const sy = Math.sin(yaw),
    cy = Math.cos(yaw),
    sp = Math.sin(pitch),
    cp = Math.cos(pitch);
  const scale = size / 2.56,
    center = (size - 1) / 2;
  // Soft key from upper left, pink hemisphere fill and a cool edge light.
  const hx = -0.422,
    hy = 0.738 + sp,
    hz = 0.527 + cp;
  const invH = 1 / Math.hypot(hx, hy, hz);
  for (let i = 0, j = 0, v = 0; i < pos.length; i += 3, j += 8, v += 2) {
    const x = cy * pos[i] + sy * pos[i + 2],
      y = pos[i + 1] - 0.14,
      z = cy * pos[i + 2] - sy * pos[i];
    screen[j] = center + scale * x;
    screen[j + 1] = center - scale * (cp * y - sp * z);
    screen[j + 2] = sp * y + cp * z;
    const nx = cy * norm[i] + sy * norm[i + 2],
      ny = norm[i + 1],
      nz = cy * norm[i + 2] - sy * norm[i];
    const key = Math.max(0, -0.422 * nx + 0.738 * ny + 0.527 * nz);
    const rim = Math.max(0, 0.57 * nx + 0.456 * ny - 0.684 * nz);
    const diffuse = 0.741 + 0.057 * ny + 0.71 * key + 0.387 * rim;
    let gloss = Math.max(0, (nx * hx + ny * hy + nz * hz) * invH);
    gloss *= gloss;
    gloss *= gloss;
    gloss *= gloss;
    gloss *= gloss;
    gloss *= gloss;
    const spec = texture ? 0.085 : 0.017 + 0.135 * gloss + 0.022 * rim;
    const factor = texture ? 1 : 255;
    screen[j + 3] = factor * display(color[i] * diffuse + spec);
    screen[j + 4] = factor * display(color[i + 1] * (diffuse - 0.047 * (1 - ny)) + spec);
    screen[j + 5] =
      factor * display(color[i + 2] * (diffuse - 0.034 * (1 - ny) + 0.035 * rim) + spec);
    if (texture) {
      screen[j + 6] = uv[v] * (texture.width - 1);
      screen[j + 7] = (1 - uv[v + 1]) * (texture.height - 1);
    }
  }
}

// The camera is orthographic. Screen-space barycentric coordinates interpolate
// depth, shaded vertex colors and UVs without perspective correction.
function raster(part, size, depth, rgba) {
  const { index, screen: p, texture } = part;
  const tex = texture?.data;
  for (let i = 0; i < index.length; i += 3) {
    const a = 8 * index[i],
      b = 8 * index[i + 1],
      c = 8 * index[i + 2];
    const ax = p[a],
      ay = p[a + 1],
      bx = p[b] - ax,
      by = p[b + 1] - ay,
      cx = p[c] - ax,
      cy = p[c + 1] - ay;
    const area = bx * cy - by * cx;
    if (area >= -1e-8) continue;
    const left = Math.max(0, Math.ceil(Math.min(ax, p[b], p[c])));
    const right = Math.min(size - 1, Math.floor(Math.max(ax, p[b], p[c])));
    const top = Math.max(0, Math.ceil(Math.min(ay, p[b + 1], p[c + 1])));
    const bottom = Math.min(size - 1, Math.floor(Math.max(ay, p[b + 1], p[c + 1])));
    const du = cy / area,
      dv = -by / area;
    for (let y = top; y <= bottom; y++) {
      let u = ((left - ax) * cy - (y - ay) * cx) / area,
        v = (bx * (y - ay) - by * (left - ax)) / area;
      for (let j = y * size + left, end = y * size + right; j <= end; j++, u += du, v += dv) {
        const w = 1 - u - v;
        if (u < -0.000001 || v < -0.000001 || w < -0.000001) continue;
        const z = w * p[a + 2] + u * p[b + 2] + v * p[c + 2];
        if (z <= depth[j]) continue;
        depth[j] = z;
        let r = w * p[a + 3] + u * p[b + 3] + v * p[c + 3];
        let g = w * p[a + 4] + u * p[b + 4] + v * p[c + 4];
        let blue = w * p[a + 5] + u * p[b + 5] + v * p[c + 5];
        if (tex) {
          const tx = w * p[a + 6] + u * p[b + 6] + v * p[c + 6],
            ty = w * p[a + 7] + u * p[b + 7] + v * p[c + 7];
          const ix = tx | 0,
            iy = ty | 0,
            fx = tx - ix,
            fy = ty - iy;
          const k = 4 * (iy * texture.width + ix),
            k2 = k + 4 * texture.width;
          const tl = (1 - fx) * (1 - fy),
            tr = fx * (1 - fy),
            bl = (1 - fx) * fy,
            br = fx * fy;
          r *= tl * tex[k] + tr * tex[k + 4] + bl * tex[k2] + br * tex[k2 + 4];
          g *= tl * tex[k + 1] + tr * tex[k + 5] + bl * tex[k2 + 1] + br * tex[k2 + 5];
          blue *= tl * tex[k + 2] + tr * tex[k + 6] + bl * tex[k2 + 2] + br * tex[k2 + 6];
        }
        const q = 4 * j;
        rgba[q] = r;
        rgba[q + 1] = g;
        rgba[q + 2] = blue;
        rgba[q + 3] = 255;
      }
    }
  }
}

let buffer, depth, scratch, paint;

/** Positive yaw turns the doll toward screen right. Pitch is the camera elevation. */
export function renderPortrait(config, yaw = 0, pitch = 0.1, size = 288) {
  const asset = figureFor(config);
  if (asset) return prizePortrait(asset.model, yaw, pitch, size);
  size = Math.max(1, Math.round(size));
  const resolution = size <= 512 ? size * 2 : size;
  if (!scratch) {
    scratch = document.createElement('canvas');
    paint = scratch.getContext('2d', { willReadFrequently: true });
  }
  if (!buffer || buffer.width !== resolution) {
    scratch.width = scratch.height = resolution;
    buffer = paint.createImageData(resolution, resolution);
    depth = new Float32Array(resolution * resolution);
  }
  depth.fill(-Infinity);
  buffer.data.fill(0);
  for (const part of source(config)) {
    if (part.maps) part.texture = part.maps[resolution <= 380 ? 2 : resolution <= 810 ? 1 : 0];
    project(part, yaw, pitch, resolution);
    raster(part, resolution, depth, buffer.data);
  }
  paint.putImageData(buffer, 0, 0);
  const result = document.createElement('canvas');
  result.width = result.height = size;
  result.getContext('2d').drawImage(scratch, 0, 0, size, size);
  return result;
}
