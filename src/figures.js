// The cabinet owns transforms. All clones borrow geometry & material from this cache.
import { getPrize, putPrize, deletePrize } from './prize-store.js';

export const stock = ['momone', 'sorami', 'mitsu', 'sumire', 'shizuku', 'kobeni', 'kohaku', 'ruri'];
const assets = new Map();
const running = new Map();

export function figureFor(config) {
  return assets.get(config.figure);
}
export function prizeIds(state) {
  return new Set(
    [...state.configs, ...state.collection.map((x) => x.config)]
      .map((c) => c.figure)
      .filter(Boolean),
  );
}
export function preload(id) {
  if (!id || assets.has(id)) return Promise.resolve(assets.get(id));
  if (running.has(id)) return running.get(id);
  const job = (async () => {
    let data;
    if (stock.includes(id)) {
      const [res, { unpackStock }] = await Promise.all([
        fetch(new URL('../assets/figures/' + id + '.zip', import.meta.url)),
        import('./prize-stock.js'),
      ]);
      if (!res.ok) throw Error('景品データの読み込みに失敗しました');
      data = await unpackStock(await res.blob());
      data.format = 'Mazat';
    } else {
      const [source, recipe, { loadPrize }] = await Promise.all([
        getPrize(id),
        getPrize(id + '.project'),
        import('./prize-load.js'),
      ]);
      if (!source) throw Error('このブラウザにモデルがありません');
      data = await loadPrize(source);
      if (recipe) data.project = JSON.parse(await recipe.text());
    }
    assets.set(id, data);
    return data;
  })().finally(() => running.delete(id));
  running.set(id, job);
  return job;
}
// Load at most two models at once on memory-limited phones.
export async function prepareRack(configs) {
  let i = 0,
    missing = 0;
  async function queue() {
    while (i < configs.length) {
      const config = configs[i++];
      try {
        await preload(config.figure);
      } catch {
        missing++;
      }
    }
  }
  await Promise.all([queue(), queue()]);
  return missing;
}

export async function stageFile(source, project) {
  const { loadPrize } = await import('./prize-load.js');
  const result = await loadPrize(source);
  const id =
    'local-' +
    Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) =>
      x.toString(16).padStart(2, '0'),
    ).join('');
  assets.set(id, { ...result, source, project });
  return id;
}
export async function persist(id) {
  const data = assets.get(id);
  if (!data?.source) return;
  const { project, source } = data;
  await putPrize(id, source);
  try {
    if (project)
      await putPrize(
        id + '.project',
        new Blob([JSON.stringify(project)], { type: 'application/json' }),
      );
    delete data.source;
  } catch (e) {
    await deletePrize(id);
    throw e;
  }
}
export async function forget(id, state) {
  if (!id || stock.includes(id) || prizeIds(state).has(id)) return;
  await Promise.all([deletePrize(id), deletePrize(id + '.project')]);
}
// Remove transient previews after closing. Past wins are loaded from disk on demand.
export function releaseUnused(state, selected) {
  const keep = new Set([...state.configs.map((c) => c.figure), selected]);
  for (const [id, d] of assets) {
    if (keep.has(id) || stock.includes(id)) continue;
    assets.delete(id);
    import('./prize-load.js').then(({ disposePrize }) => disposePrize(d.model));
  }
}
