// End-to-end editor round trip. Set MAZAT_LIBRARY to the pinned upstream
// public/library directory to run the same test with local stock assets.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
  });
  const p = await browser.newPage({ viewport: { width: 1340, height: 870 } });
  const root = process.env.TARGET || 'http://127.0.0.1:8060/';
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e);
    console.log(e);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.type(), m.text().slice(0, 180));
  });
  p.on('requestfailed', (r) =>
    console.log('request failed', r.url().slice(0, 180), r.failure().errorText),
  );
  const lib = process.env.MAZAT_LIBRARY;
  if (lib)
    await p.route(
      'https://raw.githubusercontent.com/maravillalabs/mazat/*/public/library/**',
      (route) => {
        const f = path.resolve(
          lib,
          decodeURIComponent(route.request().url().split('/public/library/').pop()),
        );
        if (!f.startsWith(path.resolve(lib) + '/') || !fs.existsSync(f)) return route.abort();
        return route.fulfill({ path: f, headers: { 'access-control-allow-origin': '*' } });
      },
    );
  const shot = async (name) => {
    if (process.env.SNAPSHOTS) {
      await p.waitForTimeout(550);
      await p.screenshot({ path: 'test-results/' + name + '.png' });
    }
  };
  const state = () => p.evaluate(() => JSON.parse(localStorage.getItem('lunaCatch.v1')));
  const load = async () => {
    await p.waitForSelector('#loading.done', { state: 'attached', timeout: 60000 });
    await p.waitForTimeout(600);
  };
  try {
    await p.goto(root);
    await load();
    await shot('v4-game');
    await p.click('#studio');
    await shot('v4-studio');
    assert.equal(await p.inputValue('#name'), 'ももね');
    for (const width of [320, 390, 768, 1340]) {
      await p.setViewportSize({ width, height: width < 400 ? 810 : 875 });
      await shot('v4-' + width);
      assert(await p.locator('#sheet').evaluate((e) => e.scrollWidth <= e.clientWidth + 1));
    }
    await p.click('#editMazat');
    const f = p.frameLocator('#editorWindow iframe');
    const on = f.locator('#prize:enabled');
    await on.waitFor({ timeout: 150000 });
    await shot('v4-editor');
    const slider = f.locator('#controls input[type=range]').first(),
      old = Number(await slider.inputValue());
    console.log('eyeSize', old);
    await slider.press('ArrowRight');
    await p.waitForTimeout(430);
    await on.waitFor({ timeout: 30000 });
    await f.locator('#name').fill('月見うさぎ');
    await on.click();
    await p.waitForFunction(() => document.getElementById('name')?.value === '月見うさぎ');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#projectFile')]);
    assert.equal(JSON.parse(fs.readFileSync(await dl.path(), 'utf8')).values.eyeSize, old + 1);
    await p.click('#save');
    await p.waitForSelector('#modal[open]', { state: 'hidden' });
    const key = (await state()).configs[0].figure;
    assert(key.startsWith('local-'));
    console.log('Mazat → slot OK');
    await p.reload();
    await load();
    await p.click('#studio');
    assert.equal(await p.inputValue('#name'), '月見うさぎ');
    assert(await p.locator('#editMazat').isEnabled());
    await p.click('#save');
    await p.click('#catch');
    await p.waitForSelector('#modal.award[open]', { timeout: 80000 });
    assert.equal(await p.textContent('#prizeName'), '月見うさぎ');
    await shot('v4-award');
    await p.click('#again');
    await p.click('#studio');
    await p.click('#resetStock');
    await p.waitForFunction(() => document.getElementById('name').value === 'ももね');
    await p.click('#save');
    await p.waitForSelector('#modal[open]', { state: 'hidden' });
    assert.equal((await state()).configs[0].figure, 'momone');
    await p.reload();
    await load();
    await p.click('#collection');
    await p.waitForFunction(() => document.getElementById('times')?.textContent.includes('獲得数'));
    await shot('v4-restored');
    assert.equal(await p.textContent('#prizeName'), '月見うさぎ');
    assert.equal((await state()).collection[0].config.figure, key);
    assert.deepEqual(errors, []);
    console.log('PASS real Mazat → prize → reload → win → reset → gallery');
  } catch (e) {
    await shot('v4-error');
    throw e;
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
