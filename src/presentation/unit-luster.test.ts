// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const motion = vi.hoisted(() => ({ reduced: false }));
vi.mock('./settings', () => ({ reducedMotion: () => motion.reduced }));
import { animateUnitWorkshop, resetUnitWorkshopEntrance } from './unit-luster';

function roster(): HTMLElement {
  // The Team collection rises on the kit's own stagger (N6a); the open saved loadout's members cascade here (N6b).
  document.body.innerHTML = '<section data-saved-loadouts><div data-saved-entry><article class="lk-loadout-member"></article><article class="lk-loadout-member"></article><article class="lk-loadout-member"></article></div><div data-saved-entry hidden><article class="lk-loadout-member"></article></div></section>';
  return document.body;
}
function store(selected: string): HTMLElement {
  document.body.innerHTML = `<section class="ref-conduit-store" data-store-mode="ordinary"><div class="info-catalog-grid">
    <button class="info-catalog-choice" data-store-conduit="vigil-core" aria-pressed="${selected === 'vigil-core'}"></button>
    <button class="info-catalog-choice" data-store-conduit="siegebound-drive" aria-pressed="${selected === 'siegebound-drive'}"></button></div>
    <aside class="ref-store-detail"><div class="ref-store-hero"></div></aside></section>`;
  return document.body;
}
function loadout(owner: string): HTMLElement {
  document.body.innerHTML = `<section data-conduit-loadout data-character-equipment="${owner}"><div data-loadout-master></div><ol><li data-loadout-slot="0"></li><li data-loadout-slot="1"></li></ol>
    <div data-loadout-list><article data-loadout-conduit="vigil-core"></article><article data-loadout-conduit="siegebound-drive" hidden></article></div></section>`;
  return document.body;
}
const cascading = () => document.querySelectorAll('.luster-stagger-item').length;
const glinting = () => document.querySelectorAll('.luster-sheen').length;

beforeEach(() => { vi.useFakeTimers(); motion.reduced = false; resetUnitWorkshopEntrance(); });
afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ''; });

describe('Element-Bearer and Conduit workshop entrance (D-466)', () => {
  it('cascades roster cards once per arrival and never on a re-render', () => {
    animateUnitWorkshop(roster());
    expect(cascading()).toBe(3);
    vi.advanceTimersByTime(2000);
    expect(cascading()).toBe(0);
    animateUnitWorkshop(roster());
    expect(cascading()).toBe(0);
  });

  it('skips hidden owned Conduits and treats each Bearer loadout as its own arrival', () => {
    animateUnitWorkshop(loadout('ember'));
    expect(cascading()).toBe(4);
    expect(document.querySelector('[data-loadout-conduit][hidden]')?.classList.contains('luster-stagger-item')).toBe(false);
    vi.advanceTimersByTime(2000);
    animateUnitWorkshop(loadout('ember'));
    expect(cascading()).toBe(0);
    animateUnitWorkshop(loadout('tide'));
    expect(cascading()).toBe(4);
  });

  it('glints the selected Conduit only when the player picks a different one', () => {
    animateUnitWorkshop(store('vigil-core'));
    expect(glinting()).toBe(0);
    vi.advanceTimersByTime(2000);
    animateUnitWorkshop(store('vigil-core'));
    expect(glinting()).toBe(0);
    animateUnitWorkshop(store('siegebound-drive'));
    expect(cascading()).toBe(0);
    expect(document.querySelector('.ref-store-hero .luster-sheen')).not.toBeNull();
    vi.advanceTimersByTime(2000);
    expect(glinting()).toBe(0);
  });

  it('replays after leaving the workshop and stays static under Reduce motion', () => {
    animateUnitWorkshop(roster());
    vi.advanceTimersByTime(2000);
    document.body.innerHTML = '<div class="home"></div>';
    animateUnitWorkshop(document.body);
    animateUnitWorkshop(roster());
    expect(cascading()).toBe(3);
    vi.advanceTimersByTime(2000);
    resetUnitWorkshopEntrance();
    motion.reduced = true;
    animateUnitWorkshop(store('vigil-core'));
    animateUnitWorkshop(store('siegebound-drive'));
    expect(cascading() + glinting()).toBe(0);
  });
});

describe('Workshop Jewel & Gold skin (D-466)', () => {
  const css = (name: string) => readFileSync(resolve(__dirname, name), 'utf8');
  it('replaces mono-gray surfaces, borders and text with tokens', () => {
    for (const name of ['upgrade-result.css', 'calamitic-ascension.css', 'calamity.css', 'shop-host.css', 'roster.css',
      'conduit-loadout.css', 'conduit-store.css', 'conduit-upgrade.css', '../character-screen.css']) {
      expect(css(name), name).not.toMatch(/#(1a1a1c|18181b|131314|0b0b0c|09090c|2d2d31|3a3a3f|a9a9ae|f4f4f5|211b1b|a94646)\b/i);
    }
  });
  it('keeps the workshop stylesheet in the menu-reference layer (growth bars are kit bars since N6b)', () => {
    const workshop = css('unit-workshop.css');
    expect(workshop).not.toContain('workspace-evolution-steps');
    expect(workshop).toContain('@layer menu-reference');
  });
  it('keeps Squad formation controls at the 44px target (kit buttons and slot cards, N6a)', () => {
    const team = readFileSync(resolve(__dirname, '../ui-kit/screens/team.css'), 'utf8');
    expect(team).toMatch(/\.lk-team-member, \.lk-team-tile, \.lk-team-card, \.lk-team-slot-pick, \.lk-team-pick \{[^}]*min-height: 44px/);
  });
});
