import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, features, faceDefaults, expressionNames } from '../src/face.js';
import { presets, randomize, sculptKey } from '../src/dolls.js';

test('Each expression supplies a valid set of editable layers', () => {
  const distinct = new Set();
  for (let i = 0; i < expressionNames.length; i++) {
    const parts = faceDefaults(i);
    distinct.add(JSON.stringify(parts));
    for (const key in features) assert.ok(features[key][parts[key]]);
    const normalized = normalize({ expression: i });
    assert.deepEqual(normalize(normalized), normalized);
    assert.equal(normalized.fringe, 0);
    assert.equal(normalized.eyeSize, 0);
    assert.equal(normalized.eyes, parts.eyes);
  }
  assert.equal(distinct.size, 8);
});
test('Editing in one panel leaves the other generators intact', () => {
  for (const preset of presets) {
    const original = normalize(preset),
      snapshot = { ...original };
    const rand = () => 0.9;
    const face = randomize(original, 'face', rand),
      hair = randomize(face, 'hair', rand),
      outfit = randomize(hair, 'clothes', rand);
    for (const k of ['fringe', 'style', 'hair', 'accessory']) assert.equal(original[k], face[k]);
    for (const k of [...Object.keys(features), 'iris', 'skin']) assert.equal(face[k], outfit[k]);
    for (const k of ['outfit', 'pose', 'dress', 'accent']) assert.equal(original[k], hair[k]);
    assert.equal(
      sculptKey(original),
      sculptKey({ ...original, eyeLevel: 2, iris: '#000000', mouth: 5 }),
    );
    assert.notEqual(sculptKey(original), sculptKey({ ...original, fringe: 2 }));
    assert.deepEqual(original, snapshot);
  }
});
test('Invalid or missing data falls back to the initial expression with bounded offsets', () => {
  const changed = normalize({
    expression: 2,
    eyes: -1,
    shine: 15,
    cheeks: 2,
    lipLevel: 19,
    eyeLevel: -88,
    eyeSize: 4.3,
  });
  assert.equal(changed.eyes, faceDefaults(2).eyes);
  assert.equal(changed.shine, faceDefaults(2).shine);
  assert.equal(changed.cheeks, 2);
  assert.equal(changed.eyeLevel, -10);
  assert.equal(changed.lipLevel, 10);
  assert.equal(changed.eyeSize, 4);
});
