/**
 * Interface quality (D-498, N10c): one switch, `data-scene-quality="low"` on <html>. The kit reads it to drop its
 * glass blur and travelling edges; the living scene and the battle effect layer read it to start at low quality.
 * It is set for a weak device, when WebGL is missing or software-rendered, and after a slow-frame downgrade. A
 * downgrade is remembered under `SCENE_QUALITY_KEY` in the preferences storage (the isolated workspace keeps it in
 * its test save), so later sessions start low. There is no Settings option for it (owner decision).
 */
import { type ProfileStorage } from '../game/profile';

export const SCENE_QUALITY_KEY = 'last-light.scene-quality';
let store: ProfileStorage | null = null;

/** Where a slow-frame downgrade is remembered; set once at start-up. */
export function useQualityStorage(storage: ProfileStorage | null): void { store = storage; }

/** True when an earlier session could not keep pace. Only `"low"` counts; anything else is ignored, never rewritten. */
export function rememberedLowQuality(): boolean {
  try { return store?.getItem(SCENE_QUALITY_KEY) === 'low'; } catch { return false; }
}

/** A device with four or fewer cores or 4 GB or less of memory starts at low quality. */
export function weakDevice(): boolean {
  const info = navigator as Navigator & { deviceMemory?: number };
  return (navigator.hardwareConcurrency || 8) <= 4 || (info.deviceMemory ?? 8) <= 4;
}

export function interfaceQualityLow(): boolean { return document.documentElement.dataset.sceneQuality === 'low'; }

/** Switches the interface to low quality for this session; `remember` keeps it for later sessions (a slow-frame
 * downgrade only, never a capability check that runs again anyway). */
export function lowerInterfaceQuality(options: { remember?: boolean } = {}): void {
  document.documentElement.dataset.sceneQuality = 'low';
  if (!options.remember || !store || rememberedLowQuality()) return;
  try { store.setItem(SCENE_QUALITY_KEY, 'low'); } catch { /* storage full or blocked: this session stays low */ }
}
