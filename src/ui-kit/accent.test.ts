import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { elementAccents } from '../content/dungeon-art';
import { ambientScreens } from '../presentation/ambient-background';
import { accentFor, neutralAccent } from '../scene/scene-palettes';
import { accentChannels, applyAccent } from './accent';

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255)
    .map(channel => channel <= .03928 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return .2126 * r! + .7152 * g! + .0722 * b!;
};
const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + .05) / (dark! + .05);
};
const ink = /--accent-ink: (#[0-9a-f]{6});/.exec(readFileSync(join(process.cwd(), 'src', 'interface.css'), 'utf8'))![1]!;
const every = [...new Set([...ambientScreens.flatMap(screen => [null, ...Object.keys(elementAccents)].map(leader =>
  accentFor(screen, leader as keyof typeof elementAccents | null))), neutralAccent, ...Object.values(elementAccents)])];

describe('interface accent channels (D-498)', () => {
  it('shares one element colour set between the scenes and the interface tokens', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'interface.css'), 'utf8');
    for (const [element, accent] of Object.entries(elementAccents)) expect(css).toContain(`--element-${element}: ${accent};`);
  });
  it('writes the light, a deeper shade and a translucent halo, and rejects anything but a hex colour', () => {
    const setProperty = vi.fn();
    applyAccent({ style: { setProperty } }, '#C9B8FF');
    const channels = accentChannels('#c9b8ff');
    expect(setProperty.mock.calls).toEqual([['--ui-accent', '#c9b8ff'], ['--ui-accent-2', channels.accent2], ['--ui-accent-glow', channels.glow]]);
    expect(channels.accent2).toMatch(/^#[0-9a-f]{6}$/);
    expect(channels.glow).toMatch(/^#[0-9a-f]{6}73$/);
    expect(() => applyAccent({ style: { setProperty } }, 'red')).toThrow('hex colour');
  });
  it('makes the second channel deeper than the accent and keeps the hue', () => {
    for (const accent of every) expect(luminance(accentChannels(accent).accent2), accent).toBeLessThan(luminance(accent));
    expect(accentChannels(elementAccents.infernic).accent2.slice(1, 3) > accentChannels(elementAccents.infernic).accent2.slice(5, 7)).toBe(true);
  });
  it('keeps the battle white neutral instead of tinting it', () => {
    const { accent2 } = accentChannels(neutralAccent);
    const [r, g, b] = [1, 3, 5].map(index => parseInt(accent2.slice(index, index + 2), 16));
    expect(Math.max(r!, g!, b!) - Math.min(r!, g!, b!)).toBeLessThan(12);
  });
  it.each(every)('keeps dark pill text readable across the whole gradient for %s', (accent) => {
    expect(contrast(ink, accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ink, accentChannels(accent).accent2)).toBeGreaterThanOrEqual(4.5);
  });
});
