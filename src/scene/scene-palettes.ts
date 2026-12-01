/**
 * Which living scene each screen shows, and in which four colours (D-496, D-498). One table feeds the shader;
 * `accentFor` gives the interface the same accent, so light and interface always agree. A `SceneFocus` lets
 * the item selected inside a screen (an activity's element, a banner) take over the scene and the accent.
 */
import { type ElementId } from '../content/activities';
import { elementAccents } from '../content/dungeon-art';
import { type AmbientScreen } from '../presentation/ambient-background';
import { rgbFromHex, type Rgb, type ScenePalette } from './scene-engine';
import { type SceneId } from './scene-glsl';

/** Deep, mid, accent (also the interface accent) and a second hue of light. */
export function scenePalette(deep: string, mid: string, accent: string, glow: string): ScenePalette {
  return { deep: rgbFromHex(deep), mid: rgbFromHex(mid), accent: rgbFromHex(accent), glow: rgbFromHex(glow) };
}

/** Gold on violet: the look with no element in play. Accent is `--gild-mid`. */
export const sanctuaryPalette = scenePalette('#150d2e', '#4b2f8f', '#e0b45a', '#ff9d7a');
/** Home before a leader exists: pale starlight over twilight blue, with a warm second light. */
export const hubPalette = scenePalette('#141a4d', '#3d4fc4', '#cfd6ff', '#ffc38a');

export const elementScenes: Readonly<Record<ElementId, { scene: SceneId; palette: ScenePalette }>> = {
  infernic: { scene: 'ember', palette: scenePalette('#3a0c18', '#b02a1c', elementAccents.infernic, '#ffc94d') },
  oceanic: { scene: 'tide', palette: scenePalette('#071a52', '#1560c2', elementAccents.oceanic, '#5df2e0') },
  atmospheric: { scene: 'gale', palette: scenePalette('#082f4a', '#0f8a9c', elementAccents.atmospheric, '#b8f27a') },
  botanic: { scene: 'grove', palette: scenePalette('#06341f', '#178a4a', elementAccents.botanic, '#f2e86a') },
  tranquilitic: { scene: 'stillness', palette: scenePalette('#2a1456', '#7a3fc0', elementAccents.tranquilitic, '#8fd0ff') },
  chaotic: { scene: 'rift', palette: scenePalette('#32082e', '#a3167a', elementAccents.chaotic, '#a678ff') },
};

interface ScreenScene {
  scene: SceneId;
  palette: ScenePalette;
  /** The hub and showcase screens run brightest; working screens sit a step lower behind their panels. */
  intensity: number;
  /** `scene`: the squad leader's element scene and colours replace this entry. `tint`: this scene keeps its
   * shapes and takes the leader element's colours. */
  leader?: 'scene' | 'tint';
  /** The interface accent when it differs from the scene's light: the Title keeps its gold orbits while the
   * interface takes starlight, because gold is only trim (D-498 step N8c). A focus still overrides it. */
  interfaceAccent?: string;
}
const working = .25, hub = .45;
/** Pale starlight, the accent of Home before a leader exists; the opening's interface accent (N8c). */
const starlightAccent = '#cfd6ff';
const sanctuary: ScreenScene = { scene: 'sanctuary', palette: sanctuaryPalette, intensity: hub };
const vault: ScreenScene = { scene: 'vault', palette: scenePalette('#10143a', '#2f4396', '#e0b45a', '#8fd0ff'), intensity: working };
const expanse: ScreenScene = { scene: 'expanse', palette: scenePalette('#0a1c4a', '#1f5f9c', '#a9dccb', '#c9a8ff'), intensity: working };

/** `battle` has no entry: the backdrop sleeps while a battle owns the screen. */
export const screenScenes: Readonly<Record<Exclude<AmbientScreen, 'battle'>, ScreenScene>> = {
  title: { ...sanctuary, interfaceAccent: starlightAccent },
  selection: { ...sanctuary, interfaceAccent: starlightAccent },
  home: { scene: 'hub', palette: hubPalette, intensity: hub, leader: 'tint' },
  settings: { ...sanctuary, intensity: working },
  summon: { scene: 'astral', palette: scenePalette('#140c40', '#4a2fb0', '#c9b8ff', '#ff9de0'), intensity: hub },
  character: { ...sanctuary, intensity: working, leader: 'scene' },
  squad: { ...sanctuary, intensity: working, leader: 'scene' },
  inventory: vault,
  stores: vault,
  collections: vault,
  gameplay: expanse,
  story: expanse,
  events: expanse,
};

export interface ResolvedScene { scene: SceneId; palette: ScenePalette; intensity: number }

/**
 * The selected item inside a screen. `element` shows that element's scene and colours; `scene` and `palette`
 * override either half (a banner's own colours, say). The screen keeps its intensity.
 */
export interface SceneFocus { element?: ElementId; scene?: SceneId; palette?: ScenePalette }

export function sceneFor(screen: AmbientScreen, leader: ElementId | null, focus: SceneFocus | null = null): ResolvedScene | null {
  if (screen === 'battle') return null;
  const entry = screenScenes[screen];
  const led = leader ? elementScenes[leader] : null;
  let scene = entry.scene, palette = entry.palette;
  if (led && entry.leader === 'scene') ({ scene, palette } = led);
  else if (led && entry.leader === 'tint') palette = led.palette;
  if (focus?.element) ({ scene, palette } = elementScenes[focus.element]);
  return { scene: focus?.scene ?? scene, palette: focus?.palette ?? palette, intensity: entry.intensity };
}

/** Text white: the interface accent when no element is in play in battle. */
export const neutralAccent = '#f4f4f5';

function hexFromRgb(rgb: Rgb): string {
  return `#${rgb.map(channel => Math.round(channel * 255).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * The interface accent for a screen: the accent of the scene behind it, so light and interface agree.
 * Battle has no scene and keeps the squad leader's element accent.
 */
export function accentFor(screen: AmbientScreen, leader: ElementId | null, focus: SceneFocus | null = null): string {
  if (screen === 'battle') return leader ? elementAccents[leader] : neutralAccent;
  const own = focus ? undefined : screenScenes[screen].interfaceAccent;
  return own ?? hexFromRgb(sceneFor(screen, leader, focus)!.palette.accent);
}
