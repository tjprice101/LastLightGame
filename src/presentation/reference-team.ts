/**
 * Team view state (kept in memory by `main.ts` and walked by Back) and the in-place collection search shared by
 * the Element-Bearer and Elemental-Devourer grids. The screens themselves are `team-screen.ts`,
 * `team-panels.ts` and `team-devourers.ts`.
 */
import { type StarterId } from '../content/starters';

export type ReferenceTeamView = 'menu' | 'detail' | 'bearers' | 'creatures' | 'capture' | 'formation' | 'loadouts' | 'conduits' | 'capture-conduits';
export interface ReferenceTeamState {
  view: ReferenceTeamView;
  selected: StarterId;
  capture?: string;
  element: string;
  sort: 'level' | 'name' | 'element';
  query?: string;
  tab?: string;
}

export function filterTeamCollection(host: HTMLElement, query: string): void {
  const normalized = query.trim().toLowerCase();
  const items = Array.from(host.querySelectorAll<HTMLElement>('[data-collection-item]'));
  let visible = 0;
  items.forEach((item) => {
    const matches = !normalized || (item.dataset.collectionSearch ?? '').includes(normalized);
    const hidden = !matches;
    if (item.dataset.menuFiltered !== String(hidden)) item.dataset.menuFiltered = String(hidden);
    if (item.hidden !== hidden) item.hidden = hidden;
    if (matches) visible++;
  });
  const count = host.querySelector<HTMLElement>('[data-collection-count]');
  if (count) count.textContent = `${visible} shown`;
  const empty = host.querySelector<HTMLElement>('[data-collection-empty]');
  if (empty) empty.hidden = visible > 0;
  host.querySelector<HTMLElement>('[data-team-collection="creatures"]')
    ?.dispatchEvent(new Event('team-collection-filtered'));
}
