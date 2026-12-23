// node --test tests/physics.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createGame, CHUTE, SLOTS, LIMITS, TOP } from '../src/physics.js';

// Load the same classic Emscripten script and binary as the browser. No mock.
const path = fileURLToPath(new URL('../vendor/ammo.wasm.js', import.meta.url));
const factory = runInNewContext(readFileSync(path, 'utf8') + '\nAmmo;', {
  process,
  require: createRequire(path),
  __filename: path,
  __dirname: dirname(path),
  console,
});
const Ammo = await factory({
  wasmBinary: readFileSync(new URL('../vendor/ammo.wasm.wasm', import.meta.url)),
});

function fixture(t) {
  const events = [];
  const game = createGame(Ammo, (name, id) => {
    events.push([name, id]);
    if (name === 'win') {
      const doll = game.dolls[id];
      assert.ok(doll.y < 0.16 && Math.hypot(doll.x - CHUTE.x, doll.z - CHUTE.z) < 0.05);
    }
  });
  t.after(() => game.dispose());
  return { game, events };
}

function aim(game, x, z, fps) {
  const frames = Math.ceil(fps * Math.hypot(x / 3.35, z / 2.65));
  if (!frames) return;
  const time = frames / fps;
  game.move(x / (3.35 * time), z / (2.65 * time));
  for (let i = 0; i < frames; i++) game.step(1 / fps);
  game.move(0, 0);
  assert.ok(Math.hypot(x - game.claw.railX, z - game.claw.railZ) < 0.04);
}
function play(game, x, z, fps = 60) {
  aim(game, x, z, fps);
  assert.ok(game.drop());
  assert.equal(game.drop(), false); // buttons must lock during a turn
  for (let i = 0; i < 8 * fps && game.phase !== 'aim'; i++) {
    game.step(1 / fps);
    assert.ok(game.claw.closed >= 0 && game.claw.closed <= 1);
    for (const d of game.dolls) {
      assert.ok(Math.abs(Math.hypot(d.qx, d.qy, d.qz, d.qw) - 1) < 0.001);
      assert.ok(Math.abs(d.x) <= 5 && Math.abs(d.z) <= 2.3);
    }
  }
  assert.equal(game.phase, 'aim');
  assert.ok(game.dolls.every((d) => d.visible));
}

test('all eight figures can be won and replenished in one session', (t) => {
  const { game, events } = fixture(t);
  for (const [id, [x, z]] of SLOTS.entries()) {
    events.length = 0;
    play(game, x, z, [30, 60, 90, 144][id % 4]);
    assert.deepEqual(events, [
      ['drop', null],
      ['close', null],
      ['grab', id],
      ['win', id],
      ['ready', null],
    ]);
  }
});

test('an empty drop and an off-centre slip do not award prizes', (t) => {
  const { game, events } = fixture(t);
  play(game, 0, 0);
  assert.deepEqual(
    events.map((e) => e[0]),
    ['drop', 'close', 'miss', 'ready'],
  );
  events.length = 0;
  const [x, z] = SLOTS[1];
  play(game, x + 0.63, z);
  assert.deepEqual(
    events.map((e) => e[0]),
    ['drop', 'close', 'grab', 'slip', 'miss', 'ready'],
  );
  for (let i = 0; i < 180; i++) game.step(1 / 60);
  assert.ok(Math.hypot(x - game.dolls[1].x, z - game.dolls[1].z) < 0.1);
});

test('rail limits, suspension, and reset while carrying a prize', (t) => {
  const { game, events } = fixture(t);
  game.move(1, -1);
  game.step(0.15);
  assert.ok(game.claw.x < game.claw.railX);
  for (let i = 0; i < 24; i++) game.step(0.2);
  assert.equal(game.claw.railX, LIMITS.x);
  assert.equal(game.claw.railZ, -LIMITS.z);
  game.reset();
  aim(game, ...SLOTS[7], 60);
  game.drop();
  for (let i = 0; i < 180 && game.phase !== 'carry'; i++) game.step(1 / 60);
  assert.equal(game.phase, 'carry');
  game.reset();
  assert.equal(game.claw.y, TOP);
  assert.equal(game.phase, 'aim');
  assert.deepEqual(
    game.dolls.map((d) => [Math.round(d.x * 100) / 100, Math.round(d.z * 100) / 100]),
    SLOTS,
  );
  events.length = 0;
  play(game, ...SLOTS[0]);
  assert.deepEqual(
    events.filter((e) => e[0] === 'win'),
    [['win', 0]],
  );
});
