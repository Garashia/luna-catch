import { makeDoll, disposeDoll } from './dolls.js';
import { renderPortrait } from './portrait.js';

async function modelBytes(config, GLTFExporter) {
  // Export a dedicated instance so rotating or changing the preview cannot affect the file.
  const model = makeDoll(config);
  try {
    for (const mesh of model.children) {
      mesh.name = mesh.material.map ? 'Face' : 'Body';
      mesh.material.name = mesh.name;
      // glTF COLOR_0 carries linear RGB and requires components in [0, 1].
      const colors = mesh.geometry.attributes.color.array;
      for (let i = 0; i < colors.length; i++) colors[i] = Math.max(0, Math.min(1, colors[i]));
    }
    const binary = await new GLTFExporter().parseAsync(model, { binary: true });
    return new Uint8Array(binary);
  } finally {
    disposeDoll(model);
  }
}

async function portraitBytes(config) {
  const canvas = renderPortrait(config, 0, 0.06, 1024);
  const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!png) throw new Error('ドールの画像を作成できませんでした。');
  return new Uint8Array(await png.arrayBuffer());
}

/** Return a self-contained ZIP using the editor settings at the instant of the request. */
export async function exportDoll(config) {
  const snapshot = { ...config };
  const [{ GLTFExporter }, { zipSync, strToU8 }] = await Promise.all([
    import('three/addons/exporters/GLTFExporter.js'),
    import('../vendor/fflate.js'),
  ]);
  const design = JSON.stringify({ format: 'luna-catch/1', config: snapshot }, null, 2);
  const archive = zipSync({
    'doll.glb': await modelBytes(snapshot, GLTFExporter),
    'portrait.png': [await portraitBytes(snapshot), { level: 0 }],
    'design.json': strToU8(design),
  });
  return new Blob([archive], { type: 'application/zip' });
}
