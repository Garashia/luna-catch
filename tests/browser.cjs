const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: process.env.CPU
      ? ['--disable-webgl']
      : [
          '--disable-dev-shm-usage',
          '--enable-unsafe-swiftshader',
          '--use-gl=angle',
          '--use-angle=swiftshader',
        ],
  });
  const errors = [];
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    p.on('pageerror', (e) => {
      console.error(e);
      errors.push(e);
    });
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
      console.log(m.type(), m.text().slice(0, 160));
    });
    p.on('response', (r) => {
      if (r.status() > 399) errors.push(r.url());
    });
    const load = async () => {
      await p.waitForSelector('#loading.done', { state: 'attached', timeout: 45000 });
      await p.waitForTimeout(550);
    };
    const snap = async (n) => {
      if (process.env.SNAPSHOTS) await p.screenshot({ path: 'test-results/' + n + '.png' });
    };
    const check = async (selector) => {
      const el = await p.locator(selector).boundingBox();
      assert(
        el && el.x >= 0 && el.y >= 0 && el.width + el.x <= 391 && el.height + el.y <= 845,
        JSON.stringify(el),
      );
    };
    const tap = (selector) => p.tap(selector, { timeout: 20000 });
    const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('lunaCatch.v1')));
    await p.goto(process.env.TARGET || 'http://127.0.0.1:8060/');
    await load();
    await tap('#studio');
    await p.waitForTimeout(500);
    await snap('small');
    await check('#preview');
    await check('#name');
    await tap('#random');
    await tap('#expression-2');
    assert.equal(await p.inputValue('#select-eyes'), '4');
    await p.selectOption('#select-mouth', '2');
    await tap('#zoom');
    assert.equal(await p.textContent('#zoom'), '顔アップ');
    await tap('#zoom');
    await tap('#fine');
    await check('#adjust-lipLevel');
    await p.selectOption('#select-shine', '2');
    await p.focus('#adjust-eyeSize');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.inputValue('#adjust-eyeSize'), '1');
    await snap('fine');
    await tap('#hair');
    await p.selectOption('#select-fringe', '2');
    await tap('#clothes');
    await tap('#random');
    await p.selectOption('#select-outfit', '3');
    await p.selectOption('#select-pose', '1');
    await p.fill('#name', 'シャーベット');
    await snap('outfit');
    await tap('#finish');
    await tap('#theme-2');
    await check('#exportDoll');
    await snap('theme');
    const download = p.waitForEvent('download', { timeout: 30000 });
    await tap('#exportDoll');
    const zip = await download;
    assert.ok(zip.suggestedFilename().endsWith('.zip'));
    await tap('#theme-0');
    await p.fill('#name', '編集を復元');
    await p.setInputFiles('#designFile', {
      name: 'doll.zip',
      mimeType: 'application/zip',
      buffer: require('node:fs').readFileSync(await zip.path()),
    });
    await p.waitForFunction(() => document.getElementById('name').value === 'シャーベット');
    await p.setInputFiles('#designFile', {
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    });
    await p.waitForFunction(() =>
      document.getElementById('fileInfo').textContent.includes('読み込めません'),
    );
    await tap('#save');
    const d = (await state()).configs[0];
    assert(d.eyes === 4 && d.mouth === 2 && d.shine === 2 && d.eyeSize === 1 && d.fringe === 2);
    assert(d.name === 'シャーベット' && d.pose === 1 && d.outfit === 3);
    await tap('#catch');
    await p.waitForSelector('#modal.award[open]', { timeout: 55000 });
    await p.waitForTimeout(500);
    await snap('award');
    assert.equal(await p.textContent('#prizeName'), 'シャーベット');
    assert.equal((await state()).collection[0].total, 1);
    await tap('#again');
    await tap('#sound');
    assert.equal((await state()).enabled, false);
    await p.reload();
    await load();
    assert.equal(await p.textContent('#count'), '1 / 8');
    await tap('#collection');
    assert.equal(await p.textContent('#prizeName'), 'シャーベット');
    await tap('#dismiss');
    await tap('#help');
    await snap('help');
    await tap('#backToPlay');
    await p.keyboard.press('Space');
    await p.waitForSelector('#catch[aria-disabled=true]');
    await p.waitForSelector('#catch:not([aria-disabled])', { timeout: 30000 });
    assert.equal((await state()).collection[0].total, 1);
    const radar = await p.locator('#radar').boundingBox();
    await p.touchscreen.tap(radar.x + radar.width * 0.864, radar.y + radar.height * 0.233);
    await tap('#catch');
    await p.waitForSelector('#modal.award[open]', { timeout: 55000 });
    assert.equal(await p.textContent('#prizeName'), 'るり');
    await tap('#again');
    assert.equal(await p.textContent('#count'), '2 / 8');
    await tap('#view');
    assert.equal(await p.getAttribute('#view', 'aria-pressed'), 'true');
    // Previously acquired prizes had neither separate face layers nor a fringe.
    await p.evaluate(() => {
      const legacy = {
        name: 'こはる',
        hair: '#524578',
        iris: '#fffffd',
        dress: '#cf7a90',
        accent: '#7cd6c5',
        skin: '#ffe1ce',
        style: 3,
        expression: 4,
        accessory: 3,
        outfit: 2,
        pose: 1,
      };
      localStorage.setItem(
        'lunaCatch.v1',
        JSON.stringify({ configs: [legacy], collection: [{ config: legacy, total: 2, slot: 0 }] }),
      );
    });
    await p.reload();
    await load();
    assert.equal(await p.textContent('#count'), '1 / 8');
    await tap('#collection');
    assert.equal(await p.textContent('#prizeName'), 'こはる');
    await tap('#dismiss');
    await tap('#studio');
    assert.equal(await p.inputValue('#name'), 'こはる');
    assert.equal(await p.inputValue('#select-mouth'), '2');
    await tap('#save');
    const legacyState = await state();
    assert.equal(legacyState.configs[0].fringe, 0);
    assert.equal(legacyState.collection[0].config.hair, '#524578');
    assert.equal(legacyState.collection[0].total, 2);
    await p.goto((process.env.TARGET || 'http://127.0.0.1:8060/') + '?v=3#studio');
    await load();
    await p.waitForSelector('#modal.studio[open]');
    console.log('PASS themes, download, restore, legacy, deep link');
    console.log('PASS browser editor, win, reload, mute, gallery, miss, radar, second win, camera');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
