// node tests/bake-prizes.cjs [stem ...]
// Put Mazat exports <stem>.vrm and <stem>.avatar.json in tests/editor/figures/
// (or pass a different folder via FIGURE_SOURCE). No running web server needed.
// Set CHECK_FIGURES=1 to render originals and decoded figures side by side.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const assets = path.join(root, 'assets/figures');
const source = path.resolve(process.env.FIGURE_SOURCE || path.join(root, 'tests/editor/figures'));
const names = ['momone', 'sorami', 'mitsu', 'sumire', 'shizuku', 'kobeni', 'kohaku', 'ruri'];
const ids = process.argv.length > 2 ? process.argv.slice(2) : names;
const verify = process.env.CHECK_FIGURES === '1';
const scratch = path.join(root, 'tests/importWork');
const binary = path.join(root, 'tests/clawtmp/chromium');
const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync(binary) ? binary : undefined);

(async () => {
  if (ids.some((id) => !names.includes(id))) throw Error('Unknown figure');
  fs.mkdirSync(assets, { recursive: true });
  if (verify) fs.mkdirSync(scratch, { recursive: true });
  const browser = await chromium.launch({
    executablePath,
    args: ['--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage();
    page.on('pageerror', console.error);
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text());
    });
    // Run the actual browser modules against an offline, local-only import map.
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.protocol === 'blob:') return route.continue();
      if (url.origin !== 'http://bake.local') return route.abort();
      const file = url.pathname.slice(1);
      if (!file)
        return route.fulfill({
          contentType: 'text/html',
          body: '<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js","three/addons/":"./vendor/addons/"}}</script>',
        });
      if (/^(src|vendor)\/[\w./-]+\.js$/.test(file))
        return route.fulfill({ path: path.join(root, file), contentType: 'text/javascript' });
      if (ids.some((id) => file === id + '.vrm' || file === id + '.avatar.json'))
        return route.fulfill({
          path: path.join(source, file),
          contentType: 'application/octet-stream',
        });
      return route.abort();
    });
    await page.goto('http://bake.local/');
    await page.exposeFunction('writeBake', (id, data, qa) => {
      if (!ids.includes(id)) throw Error('Invalid figure name');
      const bytes = Buffer.from(data.split(',')[1], 'base64');
      if (qa) return fs.writeFileSync(path.join(scratch, id + '-bake.png'), bytes);
      fs.writeFileSync(path.join(assets, id + '.zip'), bytes);
      console.log(id, bytes.length);
    });
    await page.evaluate(
      async ({ ids, verify }) => {
        const T = await import('three');
        const { loadPrize, disposePrize } = await import('./src/prize-load.js');
        const { unpackStock } = await import('./src/prize-stock.js');
        const { strToU8, zipSync } = await import('./vendor/fflate.js');
        const toURL = (blob) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(reader.error);
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(blob);
          });

        function encode(count, sample) {
          const out = new Uint8Array(count * 2);
          let prev = 0;
          for (let i = 0; i < count; i++) {
            const next = sample(i),
              delta = next - prev;
            out[i] = delta;
            out[i + count] = delta >> 8;
            prev = next;
          }
          return out;
        }
        function channel(attr, j, stream) {
          let lo = Infinity,
            hi = -Infinity;
          const read = (i) => attr.getComponent(i, j);
          for (let i = 0; i < attr.count; i++) {
            lo = Math.min(lo, read(i));
            hi = Math.max(hi, read(i));
          }
          if (!Number.isFinite(lo + hi)) throw Error('Non-finite geometry');
          const step = (hi - lo) / 65535;
          stream.push(encode(attr.count, (i) => (step ? Math.round((read(i) - lo) / step) : 0)));
          return [lo, step];
        }
        async function textureFile(image, face) {
          const canvas = document.createElement('canvas');
          const ratio = Math.min(1, (face ? 512 : 256) / Math.max(image.width, image.height));
          canvas.width = Math.max(1, Math.round(image.width * ratio));
          canvas.height = Math.max(1, Math.round(image.height * ratio));
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          const blob = await new Promise((done) =>
            canvas.toBlob(done, 'image/webp', face ? 0.96 : 0.9),
          );
          if (blob?.type !== 'image/webp') throw Error('WebP encoder required');
          return [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
        }
        async function pack(model, project) {
          const stream = [],
            parts = [],
            textures = [],
            images = new Map();
          const files = { 'project.avatar.json': strToU8(JSON.stringify(project, null, 2) + '\n') };
          for (const mesh of model.children) {
            const { geometry: geo, material: mat } = mesh;
            const count = geo.attributes.position.count;
            if (count > 65535 || !mat.isMeshStandardMaterial)
              throw Error('Unexpected geometry or material');
            const attributes = {};
            for (const [key, attr] of Object.entries(geo.attributes)) {
              if (attr.count !== count) throw Error('Mismatched vertex streams');
              attributes[key] = Array.from({ length: attr.itemSize }, (_, j) =>
                channel(attr, j, stream),
              );
            }
            stream.push(encode(geo.index.count, (i) => geo.index.getX(i)));
            const paint = { color: mat.color.toArray(), emissive: mat.emissive.toArray() };
            for (const key of [
              'name',
              'roughness',
              'metalness',
              'envMapIntensity',
              'emissiveIntensity',
              'side',
              'transparent',
              'depthWrite',
              'depthTest',
              'opacity',
              'alphaTest',
              'vertexColors',
              'polygonOffset',
              'polygonOffsetFactor',
              'polygonOffsetUnits',
              'toneMapped',
            ])
              paint[key] = mat[key];
            let texture = -1;
            const t = mat.map;
            if (t) {
              if (!images.has(t.image)) {
                const info = {
                  offset: t.offset.toArray(),
                  repeat: t.repeat.toArray(),
                  center: t.center.toArray(),
                };
                for (const key of [
                  'colorSpace',
                  'flipY',
                  'channel',
                  'minFilter',
                  'magFilter',
                  'wrapS',
                  'wrapT',
                  'rotation',
                  'generateMipmaps',
                  'anisotropy',
                ])
                  info[key] = t[key];
                textures.push(info);
                images.set(t.image, { index: images.size, face: false });
              }
              const entry = images.get(t.image);
              entry.face ||= /_Face|_Eye/i.test(mat.name);
              texture = entry.index;
            }
            parts.push({
              name: mesh.name,
              order: mesh.renderOrder,
              count,
              indices: geo.index.count,
              attributes,
              paint,
              texture,
            });
          }
          files['figure.json'] = strToU8(JSON.stringify({ version: 1, textures, parts }));
          files['geometry.bin'] = new Uint8Array(await new Blob(stream).arrayBuffer());
          const encoded = await Promise.all(
            [...images].map(([image, entry]) => textureFile(image, entry.face)),
          );
          encoded.forEach((file, i) => {
            files[i + '.webp'] = file;
          });
          const data = zipSync(files, { level: 9, mtime: new Date(2020, 0, 1) });
          return new Blob([data], { type: 'application/zip' });
        }
        let renderPair;
        if (verify) {
          const { lightScene } = await import('./src/scene.js');
          const r = new T.WebGLRenderer({
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: true,
          });
          const scene = new T.Scene();
          lightScene(scene, r);
          scene.background = new T.Color('#f6edf5');
          const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
          r.setSize(400, 400);
          renderPair = (a, b) => {
            const sheet = document.createElement('canvas');
            sheet.width = sheet.height = 800;
            const ctx = sheet.getContext('2d');
            for (const [row, [y, zoom]] of [
              [0.13, 0.87],
              [0.42, 1.7],
            ].entries()) {
              camera.zoom = zoom;
              camera.position.set(0, y, 5);
              camera.updateProjectionMatrix();
              for (const [col, model] of [a, b].entries()) {
                scene.add(model);
                r.render(scene, camera);
                ctx.drawImage(r.domElement, col * 400, row * 400);
                scene.remove(model);
              }
            }
            return sheet.toDataURL();
          };
        }
        for (const id of ids) {
          const [data, project] = await Promise.all([
            fetch(id + '.vrm').then((r) => r.blob()),
            fetch(id + '.avatar.json').then((r) => r.json()),
          ]);
          const { model } = await loadPrize(data);
          const archive = await pack(model, project);
          const copy = await unpackStock(archive);
          if (JSON.stringify(project) !== JSON.stringify(copy.project))
            throw Error('Project mismatch');
          for (const [i, src] of model.children.entries()) {
            const dst = copy.model.children[i];
            if (
              src.material.name !== dst.material.name ||
              src.renderOrder !== dst.renderOrder ||
              !src.geometry.index.array.every((x, k) => x === dst.geometry.index.array[k]) ||
              !src.geometry.attributes.position.array.every(
                (x, k) => Math.abs(x - dst.geometry.attributes.position.array[k]) < 0.00002,
              )
            )
              throw Error('Round-trip mismatch in ' + id);
          }
          if (verify) await window.writeBake(id, renderPair(model, copy.model), true);
          await window.writeBake(id, await toURL(archive), false);
          disposePrize(model);
          disposePrize(copy.model);
        }
      },
      { ids, verify },
    );
  } finally {
    await browser.close();
  }
})();
