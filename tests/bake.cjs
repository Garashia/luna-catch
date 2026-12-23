// Render the game's own meshes to WebP for devices without WebGL.
// Run against a local dev server with node tests/bake.cjs.
const fs = require('node:fs');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1360 } });
    page.on('pageerror', console.error);
    await page.route('**/src/main.js*', (route) =>
      route.fulfill({ contentType: 'application/javascript', body: '' }),
    );
    await page.exposeFunction('saveTexture', (name, data) => {
      if (!['front', 'above', 'claw', 'deck', 'small', 'controls'].includes(name)) throw Error(name);
      const out = Buffer.from(data.split(',')[1], 'base64');
      fs.writeFileSync('assets/compact/' + name + '.webp', out);
      console.log(name, out.length);
    });
    await page.goto(process.env.TARGET || 'http://127.0.0.1:8060/');
    await page.evaluate(async () => {
      const T = await import('three');
      const { createStage } = await import('./src/scene.js');
      const { createPanel } = await import('./src/panel.js');
      await document.fonts.ready;
      function sheet(w, h) {
        const el = document.createElement('canvas');
        el.width = w;
        el.height = h;
        return el;
      }
      const save = (name, el) => window.saveTexture(name, el.toDataURL('image/webp', 0.94));
      const board = sheet(1920, 1344),
        { renderer, scene, cam, claw } = createStage(board, [], true);
      renderer.setSize(1920, 1344, false);
      claw.group.visible = false;
      for (let j = 0; j < 2; j++) {
        const a = 0.263 + j * 0.71,
          Y = 2.88 - j * 0.54;
        cam.position.set(0, Y + Math.sin(a) * 15.95, Math.cos(a) * 15.95);
        cam.lookAt(0, Y, 0);
        cam.aspect = 1920 / 1344;
        cam.fov = (2 * Math.atan(5.6 / 15.95) * 180) / Math.PI;
        cam.updateProjectionMatrix();
        renderer.render(scene, cam);
        await save(j ? 'above' : 'front', board);
      }
      scene.background = null;
      scene.children.forEach((o) => (o.visible = o.isLight || o === claw.group));
      const atlas = sheet(320 * 6, 640),
        ctx = atlas.getContext('2d');
      renderer.setSize(320, 320, false);
      renderer.setClearColor(0x000000, 0);
      const camera = new T.OrthographicCamera(-1.55, 1.55, 1.55, -1.55, 0.01, 20);
      claw.group.children.forEach((o, i) => (o.visible = i === 0));
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 6; i++) {
          const a = j ? 0.82 : 0.152;
          camera.position.set(0, Math.sin(a) * 8 - 0.34, Math.cos(a) * 8);
          camera.lookAt(0, -0.34, 0);
          claw.update({ x: 0, y: 0, z: 0, closed: i / 5 }, 0, 0);
          renderer.render(scene, camera);
          ctx.drawImage(board, i * 320, j * 320);
        }
      await save('claw', atlas);
      const el = document.getElementById('controls'),
        panel = document.getElementById('panel');
      const { r, scene: deck, camera: deckCam, stick, key, resize, screen } = createPanel(el, true);
      stick.visible = key.visible = screen.visible = false;
      for (const [width, spacing, name] of [
        [1890, 509, 'deck'],
        [870, 274, 'small'],
      ]) {
        panel.style.cssText =
          'position:fixed;left:0;top:0;height:300px;width:' + width + 'px;--spacing:' + spacing + 'px';
        resize();
        r.render(deck, deckCam);
        await save(name, el);
      }
      const controls = sheet(600, 300),
        ct = controls.getContext('2d');
      deck.children.forEach((o) => (o.visible = !!o.isLight));
      r.setSize(300, 300, false);
      r.setClearColor(0x000000, 0);
      deckCam.left = -1.1;
      deckCam.right = 1.1;
      deckCam.updateProjectionMatrix();
      for (const [i, obj] of [stick, key].entries()) {
        const group = obj.parent;
        group.visible = true;
        group.children.forEach((o) => (o.visible = o === obj));
        group.position.x = 0;
        r.render(deck, deckCam);
        ct.drawImage(el, i * 300, 0);
        group.visible = false;
      }
      await save('controls', controls);
    });
  } finally {
    await browser.close();
  }
})();
