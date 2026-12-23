// Only the game's bundled figures use this cache. User-supplied VRMs and GLBs
// go through prize-load.js, never this trusted-asset decoder.
import * as T from 'three';
import { unzipSync, strFromU8 } from '../vendor/fflate.js';

async function decodeTexture(bytes, info) {
  const blob = new Blob([bytes], { type: 'image/webp' });
  let image;
  if (typeof createImageBitmap === 'function') {
    image = await createImageBitmap(blob, {
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    });
  } else {
    const url = URL.createObjectURL(blob);
    try {
      image = new Image();
      image.src = url;
      await image.decode();
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const texture = new T.Texture(image);
  const { offset, repeat, center, ...options } = info;
  Object.assign(texture, options);
  texture.offset.fromArray(offset);
  texture.repeat.fromArray(repeat);
  texture.center.fromArray(center);
  texture.needsUpdate = true;
  return texture;
}

// The baker stores low/high bytes of each delta stream separately for DEFLATE.
// Arithmetic wraps modulo 65536, so even large jumps between faces are lossless.
function readChannel(bytes, offset, count, out, stride, channel, lo = 0, step = 1) {
  let q = 0;
  for (let i = 0; i < count; ++i) {
    q = (q + bytes[offset + i] + (bytes[offset + count + i] << 8)) & 65535;
    out[i * stride + channel] = lo + q * step;
  }
  return offset + 2 * count;
}

export async function unpackStock(blob) {
  const files = unzipSync(new Uint8Array(await blob.arrayBuffer()));
  const manifest = JSON.parse(strFromU8(files['figure.json']));
  if (manifest.version !== 1) throw Error('Unknown prize format');
  const project = JSON.parse(strFromU8(files['project.avatar.json']));
  const textures = await Promise.all(
    manifest.textures.map((info, i) => decodeTexture(files[i + '.webp'], info)),
  );
  const model = new T.Group(),
    bytes = files['geometry.bin'];
  let offset = 0;
  for (const part of manifest.parts) {
    const geo = new T.BufferGeometry();
    for (const [key, ranges] of Object.entries(part.attributes)) {
      const stride = ranges.length,
        values = new Float32Array(part.count * stride);
      ranges.forEach(([min, step], j) => {
        offset = readChannel(bytes, offset, part.count, values, stride, j, min, step);
      });
      geo.setAttribute(key, new T.BufferAttribute(values, stride));
    }
    const index = new Uint16Array(part.indices);
    offset = readChannel(bytes, offset, part.indices, index, 1, 0);
    geo.setIndex(new T.BufferAttribute(index, 1));
    geo.normalizeNormals();
    const { color, emissive, ...params } = part.paint;
    const map = textures[part.texture] || null;
    const material = new T.MeshStandardMaterial({ ...params, map, emissiveMap: map });
    material.color.fromArray(color);
    material.emissive.fromArray(emissive);
    const mesh = new T.Mesh(geo, material);
    mesh.name = part.name;
    mesh.renderOrder = part.order;
    model.add(mesh);
  }
  if (offset !== bytes.length) throw Error('Incomplete prize geometry');
  return { model, project };
}
