// Orthographic CPU preview of a fitted, static prize. The import step has
// already baked the pose and world transforms into the mesh attributes.
import {
  Color,
  Vector2,
  BackSide,
  DoubleSide,
  RepeatWrapping,
  MirroredRepeatWrapping,
} from 'three';

const models = new WeakMap();

function readMap(image, limit) {
  const ratio = Math.min(1, limit / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  const w = (canvas.width = Math.max(1, Math.round(image.width * ratio)));
  const h = (canvas.height = Math.max(1, Math.round(image.height * ratio)));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

function prepare(model) {
  const parts = [],
    maps = new Map();
  model.traverseVisible((mesh) => {
    if (!mesh.isMesh) return;
    const { attributes, index, groups, drawRange } = mesh.geometry;
    const count = index?.count ?? attributes.position.count;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const ranges = Array.isArray(mesh.material) && groups.length ? groups : [{ start: 0, count }];
    for (const range of ranges) {
      const mat = materials[range.materialIndex ?? 0];
      if (!mat?.visible || mat.isOutline) continue;
      const start = Math.max(range.start, drawRange.start);
      const end = Math.min(count, range.start + range.count, drawRange.start + drawRange.count);
      if (end <= start) continue;
      const uv = attributes[mat.map?.channel ? 'uv' + mat.map.channel : 'uv'];
      const image = uv && mat.map?.image;
      if (image) maps.set(image, null);
      parts.push({
        attributes,
        index: index?.array,
        mat,
        start,
        end,
        uv,
        image,
        order: mesh.renderOrder,
      });
    }
  });
  // Shared face/hair atlases are sampled once. Bound decoded copies to about
  // 8 MiB per prize, even when an editor exports a set of large textures.
  const limit = Math.min(1024, Math.floor(Math.sqrt(2097152 / maps.size)));
  for (const image of maps.keys()) maps.set(image, readMap(image, limit));
  const color = new Color(),
    coord = new Vector2();
  for (const part of parts) {
    const { attributes: a, mat, uv, image } = part;
    const vertex = mat.vertexColors && !mat.ignoreVertexColor && a.color;
    // Per vertex: camera XYZ, base RGB, alpha and UV. Only XYZ and lighting
    // need recalculation during a drag.
    const p = (part.screen = new Float32Array(a.position.count * 9));
    part.texture = maps.get(image);
    if (!mat.isMeshBasicMaterial && a.normal) part.light = new Float32Array(a.position.count);
    if (image && mat.map.matrixAutoUpdate) mat.map.updateMatrix();
    for (let i = 0, j = 0; i < a.position.count; i++, j += 9) {
      color.setRGB(1, 1, 1);
      if (mat.color)
        color.copy(
          [0.12, 0.66].includes(mat.emissiveIntensity) && mat.emissiveMap === mat.map
            ? mat.emissive
            : mat.color,
        );
      if (vertex) {
        color.r *= vertex.getX(i);
        color.g *= vertex.getY(i);
        color.b *= vertex.getZ(i);
      }
      color.convertLinearToSRGB();
      p[j + 3] = color.r;
      p[j + 4] = color.g;
      p[j + 5] = color.b;
      p[j + 6] = mat.opacity * (vertex?.itemSize === 4 ? vertex.getW(i) : 1);
      if (image) {
        coord.fromBufferAttribute(uv, i).applyMatrix3(mat.map.matrix);
        p[j + 7] = coord.x;
        p[j + 8] = mat.map.flipY ? 1 - coord.y : coord.y;
      }
    }
  }
  parts.sort((a, b) => a.mat.transparent - b.mat.transparent || a.order - b.order);
  models.set(model, parts);
  return parts;
}

function project(part, yaw, pitch, size) {
  const { screen: p, attributes: a, mat } = part;
  const sy = Math.sin(yaw),
    cy = Math.cos(yaw),
    sp = Math.sin(pitch),
    cp = Math.cos(pitch);
  const center = (size - 1) / 2,
    scale = size / 2.56;
  const pos = a.position,
    norm = !mat.isMeshBasicMaterial && a.normal;
  for (let i = 0, j = 0; i < pos.count; i++, j += 9) {
    const x = pos.getX(i),
      y = pos.getY(i) - 0.14,
      z = pos.getZ(i);
    const back = cy * z - sy * x;
    p[j] = center + scale * (cy * x + sy * z);
    p[j + 1] = center - scale * (cp * y - sp * back);
    p[j + 2] = sp * y + cp * back;
    if (norm) {
      const nx = norm.getX(i),
        ny = norm.getY(i),
        nz = norm.getZ(i);
      const key = (-0.422 * cy - 0.527 * sy) * nx + 0.738 * ny + (0.527 * cy - 0.422 * sy) * nz;
      part.light[i] = 0.89 + 0.21 * Math.max(0, key);
    }
  }
}

function wrap(x, mode) {
  if (x >= 0 && x <= 1) return x;
  if (mode === RepeatWrapping) return x - Math.floor(x);
  if (mode === MirroredRepeatWrapping) return Math.abs(x - 2 * Math.floor((x + 1) / 2));
  return x < 0 ? 0 : 1;
}

function raster(part, size, depth, rgba) {
  const { screen: p, mat, index, texture, light } = part;
  const tex = texture?.data;
  for (let i = part.start; i + 2 < part.end; i += 3) {
    const a = 9 * (index ? index[i] : i);
    const b = 9 * (index ? index[i + 1] : i + 1);
    const c = 9 * (index ? index[i + 2] : i + 2);
    const ax = p[a],
      ay = p[a + 1];
    const bx = p[b] - ax,
      by = p[b + 1] - ay;
    const cx = p[c] - ax,
      cy = p[c + 1] - ay;
    const area = bx * cy - by * cx;
    if (Math.abs(area) < 1e-8 || (mat.side !== DoubleSide && area > 0 !== (mat.side === BackSide)))
      continue;
    const left = Math.max(0, Math.ceil(Math.min(ax, p[b], p[c])));
    const right = Math.min(size - 1, Math.floor(Math.max(ax, p[b], p[c])));
    const top = Math.max(0, Math.ceil(Math.min(ay, p[b + 1], p[c + 1])));
    const bottom = Math.min(size - 1, Math.floor(Math.max(ay, p[b + 1], p[c + 1])));
    const du = cy / area,
      dv = -by / area;
    for (let y = top; y <= bottom; y++) {
      let u = ((left - ax) * cy - (y - ay) * cx) / area;
      let v = (bx * (y - ay) - by * (left - ax)) / area;
      for (let j = y * size + left, end = y * size + right; j <= end; j++, u += du, v += dv) {
        const w = 1 - u - v;
        if (Math.min(u, v, w) < -1e-6) continue;
        const z = w * p[a + 2] + u * p[b + 2] + v * p[c + 2];
        if (z < depth[j]) continue;
        let r = 255,
          g = 255,
          blue = 255,
          alpha = 1;
        if (tex) {
          const tx = wrap(w * p[a + 7] + u * p[b + 7] + v * p[c + 7], mat.map.wrapS);
          const ty = wrap(w * p[a + 8] + u * p[b + 8] + v * p[c + 8], mat.map.wrapT);
          const ix = Math.min(texture.width - 1, Math.floor(tx * texture.width));
          const iy = Math.min(texture.height - 1, Math.floor(ty * texture.height));
          const k = 4 * (iy * texture.width + ix);
          r = tex[k];
          g = tex[k + 1];
          blue = tex[k + 2];
          alpha = tex[k + 3] / 255;
        }
        alpha *= w * p[a + 6] + u * p[b + 6] + v * p[c + 6];
        if (alpha < mat.alphaTest || (mat.transparent && alpha <= 0)) continue;
        if (!mat.transparent) alpha = 1;
        if (mat.depthWrite) depth[j] = z;
        const q = j * 4;
        const bg = ((1 - alpha) * rgba[q + 3]) / 255;
        const out = bg + alpha;
        const shade = light ? w * light[a / 9] + u * light[b / 9] + v * light[c / 9] : 1;
        const factor = alpha * shade;
        rgba[q] = (factor * r * (w * p[a + 3] + u * p[b + 3] + v * p[c + 3]) + bg * rgba[q]) / out;
        rgba[q + 1] =
          (factor * g * (w * p[a + 4] + u * p[b + 4] + v * p[c + 4]) + bg * rgba[q + 1]) / out;
        rgba[q + 2] =
          (factor * blue * (w * p[a + 5] + u * p[b + 5] + v * p[c + 5]) + bg * rgba[q + 2]) / out;
        rgba[q + 3] = 255 * out;
      }
    }
  }
}

let scratch, pixels, depth;

export function prizePortrait(model, yaw = 0, pitch = 0.1, size = 288) {
  size = Math.max(1, Math.round(size));
  const resolution = size <= 512 ? size * 2 : size;
  if (!pixels || pixels.width !== resolution) {
    scratch ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    scratch.canvas.width = scratch.canvas.height = resolution;
    pixels = scratch.createImageData(resolution, resolution);
    depth = new Float32Array(resolution * resolution);
  }
  pixels.data.fill(0);
  depth.fill(-Infinity);
  for (const part of models.get(model) ?? prepare(model)) {
    project(part, yaw, pitch, resolution);
    raster(part, resolution, depth, pixels.data);
  }
  scratch.putImageData(pixels, 0, 0);
  const output = document.createElement('canvas');
  output.width = output.height = size;
  output.getContext('2d').drawImage(scratch.canvas, 0, 0, size, size);
  return output;
}
