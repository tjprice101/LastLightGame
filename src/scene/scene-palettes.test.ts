import { describe, expect, it } from 'vitest';
import { elements } from '../content/activities';
import { ambientScreens } from '../presentation/ambient-background';
import { sceneIds } from './scene-glsl';
import { elementAccents } from '../content/dungeon-art';
import { accentFor, elementScenes, hubPalette, neutralAccent, sanctuaryPalette, sceneFor, scenePalette, screenScenes } from './scene-palettes';

const luminance = ([r, g, b]: readonly number[]) => .2126 * r + .7152 * g + .0722 * b;

describe('scene palettes', () => {
  it('every screen but battle has a scene; battle sleeps', () => {
    for (const screen of ambientScreens) {
      if (screen === 'battle') expect(sceneFor(screen, 'infernic')).toBeNull();
      else expect(sceneIds).toContain(sceneFor(screen, null)!.scene);
    }
  });
  it('every scene is reachable from a screen or an element', () => {
    const used = new Set([...Object.values(screenScenes).map(entry => entry.scene), ...Object.values(elementScenes).map(entry => entry.scene)]);
    expect([...used].sort()).toEqual([...sceneIds].sort());
  });
  it('each element has its own scene', () => {
    expect(Object.keys(elementScenes).sort()).toEqual(elements.map(element => element.id).sort());
    expect(new Set(Object.values(elementScenes).map(entry => entry.scene)).size).toBe(elements.length);
  });
  it('palettes are coloured, not near-black, and run deep to mid to accent (D-498)', () => {
    const saturation = (rgb: readonly number[]) => (Math.max(...rgb) - Math.min(...rgb)) / Math.max(...rgb);
    const palettes = [sanctuaryPalette, hubPalette, ...Object.values(elementScenes).map(entry => entry.palette), ...Object.values(screenScenes).map(entry => entry.palette)];
    for (const palette of palettes) {
      expect(luminance(palette.deep)).toBeGreaterThan(.03);
      expect(luminance(palette.deep)).toBeLessThan(luminance(palette.mid));
      expect(luminance(palette.mid)).toBeGreaterThan(.1);
      expect(luminance(palette.mid)).toBeLessThan(luminance(palette.accent));
      expect(luminance(palette.accent)).toBeGreaterThan(.35);
      expect(saturation(palette.deep)).toBeGreaterThan(.5);
      expect(saturation(palette.mid)).toBeGreaterThan(.5);
      // The second light is a different colour from the accent, or the scene is one hue again.
      expect(palette.glow).not.toEqual(palette.accent);
      expect(luminance(palette.glow)).toBeGreaterThan(.35);
    }
  });
  it('team screens take the leader element scene; Home keeps the hub and takes the leader colours', () => {
    expect(sceneFor('character', 'oceanic')).toMatchObject({ scene: 'tide', palette: elementScenes.oceanic.palette });
    expect(sceneFor('squad', 'chaotic')!.scene).toBe('rift');
    expect(sceneFor('character', null)!.scene).toBe('sanctuary');
    expect(sceneFor('home', 'botanic')).toMatchObject({ scene: 'hub', palette: elementScenes.botanic.palette });
    expect(sceneFor('home', null)).toMatchObject({ scene: 'hub', palette: hubPalette });
    expect(sceneFor('summon', 'botanic')!.scene).toBe('astral');
  });
  it('the selected item takes over the scene and the accent, and the screen keeps its intensity', () => {
    const play = sceneFor('gameplay', 'infernic')!;
    expect(sceneFor('gameplay', 'infernic', { element: 'oceanic' })).toEqual({ ...elementScenes.oceanic, intensity: play.intensity });
    expect(accentFor('gameplay', 'infernic', { element: 'oceanic' })).toBe(elementAccents.oceanic);
    const banner = scenePalette('#201040', '#6030c0', '#ffd0f0', '#80e0ff');
    expect(sceneFor('summon', null, { palette: banner })).toMatchObject({ scene: 'astral', palette: banner });
    expect(accentFor('summon', null, { palette: banner })).toBe('#ffd0f0');
    expect(sceneFor('home', 'botanic', { scene: 'vault' })).toMatchObject({ scene: 'vault', palette: elementScenes.botanic.palette });
    expect(sceneFor('events', null, { element: 'chaotic', scene: 'expanse' })).toMatchObject({ scene: 'expanse', palette: elementScenes.chaotic.palette });
    expect(sceneFor('gameplay', 'infernic', null)).toEqual(play);
    expect(sceneFor('battle', 'infernic', { element: 'oceanic' })).toBeNull();
    expect(accentFor('battle', 'infernic', { element: 'oceanic' })).toBe(elementAccents.infernic);
  });
  it('the interface accent is the accent of the scene behind the screen', () => {
    expect(accentFor('summon', 'botanic')).toBe('#c9b8ff');
    expect(accentFor('inventory', 'infernic')).toBe('#e0b45a');
    expect(accentFor('gameplay', null)).toBe('#a9dccb');
    expect(accentFor('home', null)).toBe('#cfd6ff');
    for (const element of elements) {
      const accent = elementAccents[element.id].toLowerCase();
      expect(accentFor('home', element.id)).toBe(accent);
      expect(accentFor('character', element.id)).toBe(accent);
      expect(accentFor('squad', element.id)).toBe(accent);
    }
    for (const screen of ambientScreens) expect(accentFor(screen, null)).toMatch(/^#[0-9a-f]{6}$/);
  });
  it('lights the opening in starlight over the gold-orbit scene, and lets a picked starter take over (N8c)', () => {
    for (const screen of ['title', 'selection'] as const) {
      expect(accentFor(screen, null)).toBe('#cfd6ff');
      expect(sceneFor(screen, null)).toMatchObject({ scene: 'sanctuary', palette: sanctuaryPalette });
    }
    expect(sceneFor('selection', null, { element: 'oceanic' })).toMatchObject(elementScenes.oceanic);
    expect(accentFor('selection', null, { element: 'oceanic' })).toBe(elementAccents.oceanic.toLowerCase());
  });
  it('battle has no scene and keeps the leader accent', () => {
    expect(accentFor('battle', 'oceanic')).toBe(elementAccents.oceanic);
    expect(accentFor('battle', null)).toBe(neutralAccent);
  });
  it('the hub and showcase screens run brighter than working screens', () => {
    expect(sceneFor('home', null)!.intensity).toBe(.45);
    expect(sceneFor('inventory', null)!.intensity).toBe(.25);
    expect(sceneFor('home', null)!.intensity).toBeGreaterThan(sceneFor('inventory', null)!.intensity);
    expect(sceneFor('summon', null)!.intensity).toBeGreaterThan(sceneFor('settings', null)!.intensity);
  });
});
