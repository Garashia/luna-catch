import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import * as THREE from 'three';
import { createGame } from '../src/physics.js';
import { makeClaw } from '../src/claw.js';

// Compare the actual contact bodies with the moving rubber pads in the merged model.
test('Bullet tips follow the rendered pads throughout a grab', async (t) => {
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
  const tips = [];
  const world = Ammo.btDiscreteDynamicsWorld.prototype;
  const addRigidBody = world.addRigidBody;
  world.addRigidBody = function (body, ...args) {
    if (body.getUserIndex() >= 100) tips[body.getUserIndex() - 100] = body;
    return addRigidBody.call(this, body, ...args);
  };
  const game = createGame(Ammo);
  t.after(() => game.dispose());
  world.addRigidBody = addRigidBody;
  assert.equal(tips.length, 2);
  const claw = makeClaw();
  const pads = [];
  // In each gripper the central rubber pad uses the rose enamel colour.
  const rose = new THREE.Color(0xff6599),
    colour = new THREE.Color();
  claw.group.traverse((node) => {
    if (node.name !== 'Gripper') return;
    const box = new THREE.Box3();
    for (const { geometry } of node.children) {
      const { position, color } = geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        colour.fromBufferAttribute(color, i);
        if (
          Math.abs(colour.r - rose.r) + Math.abs(colour.g - rose.g) + Math.abs(colour.b - rose.b) <
          0.0001
        ) {
          box.expandByPoint(new THREE.Vector3().fromBufferAttribute(position, i));
        }
      }
    }
    assert.ok(!box.isEmpty());
    pads[node.scale.x < 0 ? 0 : 1] = { node, center: box.getCenter(new THREE.Vector3()) };
  });
  assert.equal(pads.length, 2);
  game.move(-3 / 3.35, 1 / 2.65);
  let maxXY = 0,
    maxZ = 0,
    closing = 0,
    opening = 0;
  for (let i = 0; i < 790; i++) {
    if (i === 120) game.drop();
    game.step(1 / 120);
    if (game.phase === 'close') closing++;
    if (game.phase === 'release') opening++;
    claw.update(game.claw, i / 120);
    claw.group.updateMatrixWorld();
    for (const [j, { node, center }] of pads.entries()) {
      const pos = center.clone().applyMatrix4(node.matrixWorld);
      const p = tips[j].getWorldTransform().getOrigin();
      maxXY = Math.max(maxXY, Math.hypot(pos.x - p.x(), pos.y - p.y()));
      maxZ = Math.max(maxZ, Math.abs(pos.z - p.z()));
    }
  }
  t.diagnostic(JSON.stringify({ maxXY, maxZ, closing, opening }));
  assert.ok(closing >= 40 && opening >= 30);
  assert.ok(maxXY < 0.00001 && maxZ < 0.007);
});
