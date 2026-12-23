// Regenerate the README illustration with the workshop's meshes and studio lighting.
const { chromium } = require('playwright');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'],
  });
  try {
    const page = await browser.newPage();
    await page.route('**/src/main.js*', (r) =>
      r.fulfill({ contentType: 'application/javascript', body: '' }),
    );
    await page.goto(process.env.TARGET || 'http://127.0.0.1:8060/');
    const img = await page.evaluate(async () => {
      const { preload, stock } = await import('./src/figures.js');
      const T = await import('three'),
        { lightScene } = await import('./src/scene.js'),
        { makeDoll, disposeDoll, presets } = await import('./src/dolls.js');
      await document.fonts.load('800 24px Round', 'ももね');
      const output = document.createElement('canvas');
      output.width = 1460;
      output.height = 956;
      const g = output.getContext('2d');
      g.fillStyle = '#fffaf6';
      g.fillRect(0, 0, 1460, 956);
      const scene = new T.Scene(),
        camera = new T.OrthographicCamera(-1.02, 1.02, 1.42, -1.04, 0.1, 60);
      camera.position.set(0, 0.69, 10);
      camera.lookAt(0, 0, 0);
      const renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      renderer.setSize(680, 820);
      lightScene(scene, renderer);
      const tints = [
        '#ffd5e7',
        '#c7e9ff',
        '#ffe2b2',
        '#e1d5ff',
        '#bceee2',
        '#ffc9d7',
        '#ffddc7',
        '#cfdbff',
      ];
      for (const [index, config] of presets.entries()) {
        g.save();
        g.translate(18 + (index % 4) * 360, 18 + (index >= 4 ? 468 : 0));
        g.beginPath();
        g.roundRect(0, 0, 344, 452, 30);
        const fill = g.createRadialGradient(168, 191, 12, 167, 219, 268);
        fill.addColorStop(0, '#fff');
        fill.addColorStop(1, tints[index]);
        g.fillStyle = fill;
        g.fill();
        g.clip();
        g.save();
        g.translate(172, 393);
        g.scale(1, 0.143);
        const shadow = g.createRadialGradient(0, 0, 24, 0, 0, 122);
        shadow.addColorStop(0, '#60274548');
        shadow.addColorStop(0.79, '#69236508');
        shadow.addColorStop(1, '#6d327000');
        g.fillStyle = shadow;
        g.fillRect(-130, -130, 260, 260);
        g.restore();
        await preload(stock[index]);
        const doll = makeDoll({ ...config, figure: stock[index] });
        doll.rotation.y = [0.12, -0.13, 0.09, -0.17, 0.18, 0.03, -0.18, -0.12][index];
        scene.add(doll);
        renderer.render(scene, camera);
        g.drawImage(renderer.domElement, 2, 2, 340, 410);
        scene.remove(doll);
        disposeDoll(doll);
        g.beginPath();
        g.roundRect(100, 405, 144, 36, 18);
        g.fillStyle = '#ffffffe6';
        g.fill();
        g.textAlign = 'center';
        g.font = '800 21px Round';
        g.fillStyle = '#623752';
        g.fillText(config.name, 172, 431);
        g.restore();
      }
      return output.toDataURL('image/webp', 0.95);
    });
    fs.writeFileSync('assets/lineup.webp', Buffer.from(img.split(',')[1], 'base64'));
  } finally {
    await browser.close();
  }
})();
