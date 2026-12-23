import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oklch } from '../vendor/culori.js';
import { palette, presets } from '../src/dolls.js';
import { harmonize, harmonyNames } from '../src/harmony.js';

test('each harmony recolours only the four inks, even on a customised doll', () => {
  for (const preset of presets) {
    const original = Object.freeze({ ...preset, eyeLevel: 7, fringe: 2 });
    const inks = harmonyNames.map((_, mode) => {
      const next = harmonize(original, mode);
      const { hair, dress, accent, iris } = next;
      assert.deepEqual(next, { ...original, hair, dress, accent, iris });
      for (const c of [hair, dress, accent, iris]) assert.match(c, /^#[a-f0-9]{6}$/i);
      assert.ok(oklch(accent).l - oklch(dress).l > 0.09, 'ribbons stay lighter than fabric');
      return oklch(hair);
    });
    const [milky, berry, night, retro] = inks;
    assert.ok(milky.l > berry.l && berry.l > retro.l && retro.l > night.l);
    assert.ok(berry.c > milky.c && milky.c > retro.c);
  }
});

test('switching looks preserves the original hue family, including on neutral hair', () => {
  for (const hair of [...palette, ...presets.map((p) => p.hair), '#000000', '#ffffff']) {
    const doll = { ...presets[0], hair };
    const looks = harmonyNames.map((_, mode) => harmonize(doll, mode));
    for (const look of looks) {
      looks.forEach((expected, mode) => assert.deepEqual(harmonize(look, mode), expected));
    }
  }
});
