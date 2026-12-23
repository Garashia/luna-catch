// Serve the project root (including node_modules) before running node tests/export.cjs.
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--disable-webgl'],
  });
  try {
    const page = await browser.newPage();
    // Retain the site's import map without starting the game or loading its physics engine.
    await page.route(/\/(src\/main|vendor\/ammo\.wasm)\.js(\?|$)/, (r) =>
      r.fulfill({ contentType: 'text/javascript', body: '' }),
    );
    await page.goto(process.env.TARGET || 'http://127.0.0.1:8060/');
    const result = await page.evaluate(async () => {
      const { GLTFLoader } = await import('./node_modules/three/examples/jsm/loaders/GLTFLoader.js');
      const { exportDoll } = await import('./src/export.js');
      const { makeDoll, disposeDoll, presets } = await import('./src/dolls.js');
      const { unzipSync, strFromU8 } = await import('./vendor/fflate.js');
      const check = (ok, label) => {
        if (!ok) throw new Error(label);
      };
      const config = {
        ...presets[0],
        name: '月の子',
        eyes: 4,
        iris: '#42afd2',
        eyeSpace: -3,
        fringe: 2,
      };
      const edited = { ...config };
      const pending = exportDoll(edited);
      edited.eyes = 0;
      const zip = await pending;
      check(zip.type === 'application/zip', 'ZIP MIME');
      const files = unzipSync(new Uint8Array(await zip.arrayBuffer()));
      const recipe = JSON.parse(strFromU8(files['design.json']));
      check(recipe.format === 'luna-catch/1', 'settings version');
      check(JSON.stringify(recipe.config) === JSON.stringify(config), 'settings snapshot');

      function pixels(image, flip = false) {
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');
        if (flip) ctx.setTransform(1, 0, 0, -1, 0, image.height);
        ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      }
      const png = files['portrait.png'];
      check(strFromU8(png.subarray(1, 4)) === 'PNG', 'PNG signature');
      const portrait = await createImageBitmap(new Blob([png]));
      check(portrait.width === 1024 && portrait.height === 1024, 'portrait resolution');
      const rgba = pixels(portrait);
      check(rgba[3] === 0 && rgba[(512 * 1024 + 512) * 4 + 3] === 255, 'portrait alpha');

      const glb = files['doll.glb'];
      check(strFromU8(glb.subarray(0, 4)) === 'glTF', 'GLB signature');
      const { scene, parser } = await new GLTFLoader().parseAsync(glb.slice().buffer, '');
      check(
        parser.json.images.every((i) => i.bufferView != null && !i.uri),
        'embedded image',
      );
      const model = makeDoll(config);
      for (const mesh of model.children) {
        const copy = scene.getObjectByName(mesh.material.map ? 'Face' : 'Body');
        const { geometry, material } = copy;
        check(material.isMeshStandardMaterial && material.vertexColors, 'PBR vertex colors');
        check(material.roughness === mesh.material.roughness, 'roughness');
        check(geometry.index.count === mesh.geometry.index.count, 'triangle count');
        const colors = mesh.geometry.attributes.color.array;
        check(
          geometry.attributes.color.array.every(
            (c, i) => c >= 0 && c <= 1 && c === Math.min(1, Math.max(0, colors[i])),
          ),
          'linear color values',
        );
        if (!mesh.material.map) continue;
        check(material.map.colorSpace === 'srgb' && !material.map.flipY, 'face color space');
        const reference = pixels(mesh.material.map.image, true);
        const actual = pixels(material.map.image);
        check(
          actual.length === reference.length && actual.every((v, i) => v === reference[i]),
          'painted face and vertical orientation',
        );
      }
      disposeDoll(model);
      return { zip: zip.size, glb: glb.length, png: png.length };
    });
    console.log('CPU-only doll export passed (bytes)', result);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
