// Only import the expected design fields. Nothing is uploaded or executed.
import { choices } from './dolls.js';
import { features, sliders, normalize } from './face.js';

export function readDesign(text) {
  if (text.length > 8192) throw Error('size');
  const doc = JSON.parse(text);
  const raw = doc?.config;
  if (
    doc?.format !== 'luna-catch/1' ||
    !raw ||
    typeof raw.name !== 'string' ||
    !raw.name.trim() ||
    raw.name.length > 12
  )
    throw Error('format');
  const config = { name: raw.name.trim() };
  for (const color of ['hair', 'iris', 'skin', 'accent', 'dress']) {
    if (typeof raw[color] !== 'string' || !/^#[a-f0-9]{6}$/i.test(raw[color])) throw Error('color');
    config[color] = raw[color];
  }
  for (const [key, options] of Object.entries({ ...choices, ...features })) {
    if (raw[key] === undefined && (features[key] || key === 'fringe')) continue;
    if (!Number.isInteger(raw[key]) || !options[raw[key]]) throw Error('selection');
    config[key] = raw[key];
  }
  for (const key in sliders) {
    if (raw[key] === undefined) continue;
    if (!Number.isInteger(raw[key]) || Math.abs(raw[key]) > 10) throw Error('offset');
    config[key] = raw[key];
  }
  return normalize(config);
}
export async function loadDesign(file) {
  if (file.size > 12 * 1024 * 1024) throw Error('size');
  if (/\.zip$/i.test(file.name)) {
    const { unzipSync, strFromU8 } = await import('../vendor/fflate.js');
    const archive = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (f) => f.name === 'design.json' && f.size <= 8192 && f.originalSize <= 8192,
    });
    return readDesign(strFromU8(archive['design.json']));
  }
  if (file.size > 8192) throw Error('size');
  return readDesign(await file.text());
}
export async function downloadDesign(config) {
  const snapshot = { ...config };
  const { exportDoll } = await import('./export.js');
  const zip = await exportDoll(snapshot);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(zip);
  link.download = 'luna-' + snapshot.name.replace(/[^0-9a-zA-Zぁ-んァ-ヶー一-龠_-]/gu, '_') + '.zip';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
