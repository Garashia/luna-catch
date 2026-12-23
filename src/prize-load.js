import { figurePaint } from './figure-paint.js';
// Import local VRM / binary glTF figures. Only the posed, static meshes live in
// the crane. The source file stays intact, including its rig, credits and terms.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '../vendor/three-vrm.js';

export const MAX_PRIZE_BYTES = 32 * 1024 * 1024;
const invalid = '画像を含む VRM または GLB を選んでください。';
const large = 'モデルが複雑すぎます。ポリゴン数や画像の解像度を下げてください。';
function check(value, message = invalid) {
  if (!value) throw new Error(message);
}

// Check texture dimensions before the glTF loader starts decoding all images.
function imageSize(bytes, type) {
  if (type === 'image/png' && bytes.getUint32(0) === 0x89504e47)
    return [bytes.getUint32(16), bytes.getUint32(20)];
  if (type === 'image/jpeg' && bytes.getUint16(0) === 0xffd8) {
    let i = 2;
    while (i + 9 < bytes.byteLength && bytes.getUint8(i++) === 255) {
      while (i < bytes.byteLength && bytes.getUint8(i) === 255) i++;
      const marker = bytes.getUint8(i++);
      if (marker >= 0xc0 && marker <= 0xc3) return [bytes.getUint16(i + 5), bytes.getUint16(i + 3)];
      const length = bytes.getUint16(i);
      check(length >= 2);
      i += length;
    }
  }
  throw new Error('テクスチャは PNG または JPEG で埋め込んでください。');
}

function inspect(data) {
  const view = new DataView(data);
  const u32 = (i) => view.getUint32(i, true);
  check(data.byteLength >= 28 && u32(0) === 0x46546c67 && u32(4) === 2);
  check(u32(8) === data.byteLength && u32(16) === 0x4e4f534a);
  const length = u32(12),
    start = 28 + length;
  check(start <= data.byteLength && u32(start - 4) === 0x004e4942);
  const size = u32(start - 8);
  check(size <= data.byteLength - start);
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, length)));
  check(doc.asset?.version === '2.0' && doc.buffers?.length === 1 && !('uri' in doc.buffers[0]));
  check(
    doc.nodes?.length <= 4096 && doc.meshes?.length <= 512 && (doc.images?.length || 0) <= 128,
    large,
  );
  for (const ext of doc.extensionsUsed || []) {
    check(
      ![
        'KHR_draco_mesh_compression',
        'KHR_texture_basisu',
        'EXT_meshopt_compression',
        'EXT_mesh_gpu_instancing',
        'EXT_texture_webp',
      ].includes(ext),
      '圧縮やインスタンスを使わずに書き出してください。',
    );
  }
  // Sparse morph targets can occupy much more memory than the GLB on disk.
  let components = 0,
    pixels = 0;
  for (const a of doc.accessors) {
    const width = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 }[a.type];
    check(Number.isSafeInteger(a.count) && a.count > 0 && a.count <= 1500000, large);
    components += a.count * width;
    check(components <= 48000000, large);
  }
  for (const image of doc.images || []) {
    const block = doc.bufferViews[image.bufferView];
    check(!('uri' in image) && block?.buffer === 0);
    const offset = block.byteOffset ?? 0;
    check(offset >= 0 && offset + block.byteLength <= size);
    const [w, h] = imageSize(new DataView(data, start + offset, block.byteLength), image.mimeType);
    pixels += w * h;
    check(w && h && w <= 4096 && h <= 4096 && pixels <= 48 * 1024 * 1024, large);
  }
  return doc.extensions?.VRM || doc.extensions?.VRMC_vrm ? 'VRM' : 'GLB';
}

// Use the normalized skeleton for both VRM versions. Determine which direction
// to lower each arm from the rest pose, before applying the VRM 0.x half turn.
function pose(vrm) {
  const rig = vrm.humanoid;
  for (const side of ['left', 'right']) {
    const upper = side + 'UpperArm',
      lower = side + 'LowerArm';
    const delta = rig
      .getRawBoneNode(lower)
      .getWorldPosition(new T.Vector3())
      .sub(rig.getRawBoneNode(upper).getWorldPosition(new T.Vector3()));
    const angle = Math.atan2(delta.y, Math.abs(delta.x));
    rig.getNormalizedBoneNode(upper).rotation.z = -Math.sign(delta.x) * Math.max(0, 1.15 + angle);
    rig.getNormalizedBoneNode(lower).rotation.y = side === 'left' ? -0.23 : 0.23;
  }
  rig.update();
  vrm.scene.updateMatrixWorld(true);
  vrm.nodeConstraintManager?.update();
  VRMUtils.rotateVRM0(vrm);
}

// Material splits often reference a small subset of the same large accessor.
// Copy only vertices used by each primitive, applying bones and blends once.
function bakeMesh(mesh, box) {
  const { attributes, index } = mesh.geometry;
  const count = index?.count ?? attributes.position.count;
  const lookup = new Map(),
    indices = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const v = index ? index.getX(i) : i;
    check(v >= 0 && v < attributes.position.count);
    if (!lookup.has(v)) lookup.set(v, lookup.size);
    indices[i] = lookup.get(v);
  }
  if (mesh.matrixWorld.determinant() < 0) {
    for (let i = 0; i < count; i += 3) [indices[i], indices[i + 1]] = [indices[i + 1], indices[i]];
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(new T.BufferAttribute(lookup.size <= 65535 ? new Uint16Array(indices) : indices, 1));
  const make = (key, width) => {
    const attr = new T.BufferAttribute(new Float32Array(lookup.size * width), width);
    geo.setAttribute(key, attr);
    return attr;
  };
  const pos = make('position', 3),
    normals = attributes.normal && make('normal', 3);
  const normalMatrix = new T.Matrix3().getNormalMatrix(mesh.matrixWorld);
  const point = new T.Vector3(),
    n = new T.Vector3(),
    zero = new T.Vector3();
  for (const [i, j] of lookup) {
    mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
    check(Number.isFinite(point.x + point.y + point.z));
    pos.setXYZ(j, point.x, point.y, point.z);
    box.expandByPoint(point);
    if (normals) {
      n.fromBufferAttribute(attributes.normal, i);
      if (mesh.isSkinnedMesh) {
        // Subtraction cancels the translation part of the blended skin matrix.
        mesh.applyBoneTransform(i, n).sub(mesh.applyBoneTransform(i, zero.set(0, 0, 0)));
      }
      n.applyNormalMatrix(normalMatrix);
      normals.setXYZ(j, n.x, n.y, n.z);
    }
  }
  if (!normals) geo.computeVertexNormals();
  for (const name of ['uv', 'uv1', 'uv2', 'uv3', 'color']) {
    const src = attributes[name];
    if (!src) continue;
    const dst = make(name, src.itemSize);
    for (const [i, j] of lookup)
      for (let k = 0; k < src.itemSize; k++) dst.setComponent(j, k, src.getComponent(i, k));
  }
  const result = new T.Mesh(geo, figurePaint(mesh.material));
  result.name = mesh.name;
  result.renderOrder = mesh.renderOrder;
  return result;
}

function figure(scene, changeChibi) {
  const model = new T.Group(),
    bounds = new T.Box3();
  scene.updateMatrixWorld(true);
  let corners = 0;
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh) return;
    const { index, attributes } = mesh.geometry;
    const count = index?.count ?? attributes.position.count;
    corners += count;
    check(
      !mesh.isInstancedMesh && count % 3 === 0 && corners <= 1200000 && model.children.length < 512,
      large,
    );
    model.add(bakeMesh(mesh, bounds));
  });
  if (changeChibi) {
    changeChibi(model);
    bounds.setFromObject(model, true);
  }
  const center = bounds.getCenter(new T.Vector3()),
    span = bounds.getSize(new T.Vector3());
  const scale = Math.min(1.92 / span.x, 2.1 / span.y, 1.88 / span.z);
  check(Number.isFinite(scale) && scale > 0 && !bounds.isEmpty());
  // Preserve the artist's proportions, including oversized ears and hats.
  for (const part of model.children) {
    part.geometry.translate(-center.x, -center.y, -center.z);
    part.geometry.scale(scale, scale, scale);
    part.geometry.translate(0, 0.13, 0);
    part.geometry.computeBoundingSphere();
  }
  return model;
}

export async function loadPrize(blob) {
  check(
    blob instanceof Blob && blob.size <= MAX_PRIZE_BYTES,
    '32 MB 以下のファイルを選んでください。',
  );
  const bytes = await blob.arrayBuffer();
  const format = inspect(bytes);
  const manager = new T.LoadingManager();
  // The loader creates a temporary blob URL per embedded image. Never fetch
  // resources referenced by the author of the imported model.
  const urls = new Set();
  manager.setURLModifier((url) => {
    check(url.startsWith('blob:'));
    urls.add(url);
    return url;
  });
  const loader = new GLTFLoader(manager);
  if (format === 'VRM') loader.register((parser) => new VRMLoaderPlugin(parser));
  let gltf;
  try {
    gltf = await loader.parseAsync(bytes, '');
    if (format === 'VRM') {
      check(gltf.userData.vrm, 'VRM の人型ボーンとメタ情報が必要です。');
      pose(gltf.userData.vrm);
    }
    const isChibi = gltf.parser.json.asset.extras?.mazatBuild === 'Chibi';
    const changeChibi = isChibi ? (await import('./chibi.js')).changeChibi : null;
    return { model: figure(gltf.scene, changeChibi), format };
  } catch (error) {
    if (gltf) disposePrize(gltf.scene);
    throw error;
  } finally {
    for (const url of urls) URL.revokeObjectURL(url);
  }
}

// model.clone() shares geometry and material references. Call only when its
// final instance leaves the game, not when closing one preview.
export function disposePrize(model) {
  const textures = new Set(),
    images = new Set(),
    materials = new Set();
  model.traverse((node) => {
    node.geometry?.dispose();
    node.skeleton?.dispose();
    if (node.material) for (const mat of [node.material].flat()) materials.add(mat);
  });
  for (const mat of materials) {
    for (const value of Object.values(mat)) if (value?.isTexture) textures.add(value);
    for (const { value } of Object.values(mat.uniforms || {}))
      if (value?.isTexture) textures.add(value);
    mat.dispose();
  }
  for (const texture of textures) {
    if (texture.image) images.add(texture.image);
    texture.dispose();
  }
  for (const image of images) image.close?.();
}
