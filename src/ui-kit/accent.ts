/**
 * The interface accent channels (D-496, D-497, D-498): the colour the living scene uses for its light is
 * also the interface accent, and the whole kit recolours to it. One scene accent gives three channels:
 * `--ui-accent` (the light itself), `--ui-accent-2` (a deeper, richer shade for gradient pills and bar
 * fills) and `--ui-accent-glow` (a vivid translucent halo). All three are registered in `interface.css`,
 * so a change of context fades instead of snapping. Kit markup reads them as `--accent`, `--accent-2`
 * and `--accent-glow`.
 */

export interface AccentChannels {
  accent: string;
  accent2: string;
  /** Eight-digit hex: the halo carries its own transparency. */
  glow: string;
}

const hexPattern = /^#[0-9a-f]{6}$/i;
/** Below this saturation a colour reads as neutral (the battle white); it stays neutral instead of tinting. */
const neutral = .12;
const glowAlpha = '73';

type Hsl = [h: number, s: number, l: number];

function rgb(hex: string): [number, number, number] {
  return [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255) as [number, number, number];
}

function hsl([r, g, b]: [number, number, number]): Hsl {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function hex([h, s, l]: Hsl): string {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, g, b].map(channel => Math.round((channel + m) * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** WCAG relative luminance of a six-digit hex colour. */
function luminance(colour: string): number {
  const [r, g, b] = rgb(colour).map(channel => channel <= .03928 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return .2126 * r! + .7152 * g! + .0722 * b!;
}

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** Derives the three channels from one six-digit hex scene accent. Pure; the same input always gives the same colours. */
export function accentChannels(accent: string): AccentChannels {
  if (!hexPattern.test(accent)) throw new Error('The interface accent must be a six-digit hex colour.');
  const [h, s, l] = hsl(rgb(accent));
  const tinted = s >= neutral;
  // Deeper but never dark: dark ink text must stay readable across the whole primary pill gradient.
  const s2 = tinted ? clamp(s + .2, 0, 1) : s;
  let l2 = clamp(l - .16, .52, .8);
  // A saturated green or teal is brighter to the eye than its paler accent: step down until it reads deeper.
  const ceiling = luminance(accent) * .9;
  while (tinted && l2 > .4 && luminance(hex([h, s2, l2])) > ceiling) l2 -= .02;
  const accent2 = hex([h, s2, l2]);
  const glow = hex([h, tinted ? clamp(s + .3, 0, 1) : s, clamp(l, .6, .74)]);
  return { accent: accent.toLowerCase(), accent2, glow: `${glow}${glowAlpha}` };
}

/** Writes all three channels on `root` (normally `<html>`). */
export function applyAccent(root: { style: Pick<CSSStyleDeclaration, 'setProperty'> }, accent: string): void {
  const channels = accentChannels(accent);
  root.style.setProperty('--ui-accent', channels.accent);
  root.style.setProperty('--ui-accent-2', channels.accent2);
  root.style.setProperty('--ui-accent-glow', channels.glow);
}
