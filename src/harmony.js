// All hues are in OKLCH degrees. Gamut-map each ink before storing its sRGB hex
// so the canvas face, Three.js meshes and editor swatches use the same colour.
import { oklch, formatHex, clampChroma } from '../vendor/culori.js';

export const harmonyNames = ['ミルキー', 'ベリー', '夜空', 'レトロ'];

function ink(l, c, h) {
  return formatHex(clampChroma({ mode: 'oklch', l, c, h: (h + 360) % 360 }, 'oklch'));
}

export function harmonize(config, mode = 0) {
  // Six-degree steps absorb rounding from the hex round trip, keeping the base
  // stable as the user tries different looks. Neutral wigs start at lavender.
  const h = (6 * Math.round((oklch(config.hair)?.h ?? 294) / 6)) % 360;
  const warm = h < 126 || h >= 318;
  const honey = h >= 60 && h < 126;
  const gold = h >= 36 && h < 144;
  // Split complements keep lemon and lime out of the shadows. The dress shifts
  // towards coral on warm wigs and towards periwinkle on cool ones.
  const fabric = h + (warm ? -22 : 20);
  const trim = warm ? h + 162 : h - 156 - 0.72 * Math.max(0, h - 234);
  const shift = Math.sin(((h - 208) * Math.PI) / 180);
  let hair, dress, accent, iris;
  switch (mode) {
    case 1: // Candy dyes, fruit-coloured ribbons and deep iris ink.
      hair = ink(honey ? 0.81 : 0.705, honey ? 0.157 : 0.178, h);
      dress = ink(gold ? 0.681 : 0.565, 0.207, fabric);
      accent = ink(0.857, 0.147, trim);
      iris = ink(gold ? 0.622 : 0.55, 0.18, fabric + 12);
      break;
    case 2: {
      // Midnight satin with either blue moonlight or warm starlight.
      const midnight = 265 + 22 * shift;
      const glint = warm ? 224 + 16 * shift : 78 + 8 * shift;
      hair = ink(0.465, honey ? 0.069 : 0.102, h);
      dress = ink(0.323, 0.081, midnight);
      accent = warm ? ink(0.84, 0.112, glint) : ink(0.867, 0.132, glint);
      iris = warm ? ink(0.693, 0.15, glint + 13) : ink(0.722, 0.15, glint - 15);
      break;
    }
    case 3: // Cocoa, antique rose and a small mint or caramel detail.
      hair = ink(0.603, honey ? 0.057 : 0.069, h);
      dress = warm ? ink(0.416, 0.063, 34 - 10 * shift) : ink(0.431, 0.094, 7 - 14 * shift);
      accent = warm ? ink(0.791, 0.065, 180 - 19 * shift) : ink(0.817, 0.099, 71 + 12 * shift);
      iris = warm ? ink(0.506, 0.114, 355 - 15 * shift) : ink(0.534, 0.099, 43 + 14 * shift);
      break;
    default: // Milky pastels, with a darker dress to outline the collar.
      hair = ink(honey ? 0.887 : 0.838, 0.102, h);
      dress = ink(gold ? 0.753 : 0.682, 0.14, fabric);
      accent = ink(0.859, 0.095, trim);
      iris = ink(gold ? 0.578 : 0.549, 0.146, fabric);
  }
  return { ...config, hair, dress, accent, iris };
}
