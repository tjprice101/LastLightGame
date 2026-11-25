/**
 * Team detail hero parts (D-498 step N6) shared by the first render (`team-screen.ts`) and the in-place
 * refresh after a level, evolution or ascension (`hub.ts` `updateCharacterTab`), so both draw the same exact
 * values. Kit markup only; rendering never writes to the account.
 */
import { formatStat } from '../content/combat';
import { resolveRadiantStarterStats, type RadiantLoadout } from '../content/combat-kits';
import { stat, statRow, type Html } from '../ui-kit/html';
import { radiantStatKeys, radiantStatLabels } from './character-combat';

/** Current combat stats as large exact values (Health, Attack, Defense, Recovery). */
export function teamHeroStats(loadout: RadiantLoadout): Html {
  const values = resolveRadiantStarterStats(loadout);
  return statRow(radiantStatKeys.map(key => stat({ label: key === 'hp' ? 'Health' : radiantStatLabels[key], value: formatStat(values[key]) })), 'aria-label="Current combat stats"');
}

/** Sets a kit bar (`ui-kit/html.ts` `bar`) to a new exact value without redrawing it. */
export function setKitBar(host: ParentNode | null, value: number, max: number): void {
  const track = host?.querySelector<HTMLElement>('.lk-bar-track');
  const fill = host?.querySelector<HTMLElement>('.lk-bar-fill');
  if (!track || !fill || !(max > 0)) return;
  track.setAttribute('aria-valuemax', String(max));
  track.setAttribute('aria-valuenow', String(Math.min(max, Math.max(0, value))));
  fill.style.setProperty('--lk-fill', String(Math.min(1, Math.max(0, value / max))));
}
