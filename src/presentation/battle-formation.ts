export interface RadiantFormationSlot {
  x: number;
  y: number;
  scale: number;
}

const formations: readonly (readonly RadiantFormationSlot[])[] = [
  [{ x: 50, y: 90, scale: 1.35 }],
  [{ x: 34, y: 80, scale: 1.1 }, { x: 66, y: 92, scale: 1.2 }],
  [{ x: 34, y: 84, scale: 1.08 }, { x: 50, y: 67, scale: 1 }, { x: 66, y: 92, scale: 1.16 }],
  [{ x: 26, y: 62, scale: .88 }, { x: 70, y: 58, scale: .86 },
    { x: 37, y: 94, scale: 1 }, { x: 70, y: 91, scale: .97 }],
  [{ x: 25, y: 59, scale: .86 }, { x: 49, y: 57, scale: .82 }, { x: 75, y: 57, scale: .86 },
    { x: 32, y: 95, scale: .97 }, { x: 69, y: 90, scale: .96 }],
  [{ x: 25, y: 62, scale: .85 }, { x: 49, y: 52, scale: .82 }, { x: 75, y: 64, scale: .85 },
    { x: 30, y: 92, scale: .97 }, { x: 55, y: 97, scale: .94 }, { x: 70, y: 94, scale: .97 }],
];

export function radiantFormation(size: number): readonly RadiantFormationSlot[] {
  if (!Number.isInteger(size) || size < 1 || size > formations.length)
    throw new Error('Radiant formations require one to six units.');
  return formations[size - 1];
}

/** Largest design size each formation size can hold before neighbours overlap (one to six units). */
const crowdLimits = [1.75, 1.6, 1.45, 1.3, 1.2, 1.15] as const;
/** Largest final scale (slot times design size) so a lone colossal boss still fits under the HUD. */
const maxFieldScale = 2;

/**
 * Field placement for one unit. `size` is the unit's design size (`radiantEnemySize` / `radiantBearerSize`), capped
 * for crowded formations; the final `--formation-scale` is the slot's depth scale times that size.
 */
export function radiantFormationStyle(slot: RadiantFormationSlot, index: number, ally: boolean, size = 1, count = 1): string {
  const x = ally ? 100 - slot.x : slot.x;
  const limit = crowdLimits[Math.min(crowdLimits.length, Math.max(1, count)) - 1];
  const scale = Math.round(Math.min(maxFieldScale, slot.scale * Math.min(size, limit)) * 1000) / 1000;
  return `--formation:${index};--formation-x:${x}%;--formation-y:${slot.y}%;` +
    `--formation-scale:${scale};--formation-depth:${slot.y}`;
}
