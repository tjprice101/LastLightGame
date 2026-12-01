// @vitest-environment jsdom
import { radiantConduitDescription, radiantConduitEffectLines, radiantSummedConduitEffects } from '../content/conduit-effect-text';
import { radiantGearAmount } from '../content/conduit-effects';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyAccount, type Account } from '../game/account';
import { createCreatureCopy } from '../game/character-instances';
import { applyConduitSearch, bindConduitLoadout, conduitBuffLine, conduitLoadout, conduitLoadoutView, conduitMatchesSearch, conduitRuleText, filledConduitSlots, refreshConduitLoadout, resetConduitLoadoutView } from './conduit-loadout';
import { conduits, getConduit, conduitEffect } from '../content/conduits';
import { teamScreen as referenceTeam } from './team-screen';
import { updateCharacterTab } from './hub';
import { getStarter } from '../content/starters';
import { readableEffect } from './effect-copy';
import { conduitEffectLines, effectLinesText } from './effect-lines';

function account(): Account {
  return { ...emptyAccount(), characters: { ember: { level: 12, evolution: 1 }, tide: { level: 20, evolution: 1 } }, squad: ['ember', 'tide'],
    conduits: { 'siegebound-drive': 1, 'vigil-core': 1, 'ward-stitch-spool': 1 }, conduitUpgrades: { 'siegebound-drive': 2 },
    conduitEquipment: { ember: ['siegebound-drive', null, null, null, null, null, null, null] } };
}

describe('Conduit loadout (D-229)', () => {
  beforeEach(() => resetConduitLoadoutView());

  it('replaces from inventory and swaps equipped slots without changing equipment during dragover', () => {
    const wallet = account();
    const before = structuredClone(wallet);
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    const change = vi.fn();
    bindConduitLoadout(host, change);
    const transfer = { setData: vi.fn(), effectAllowed: '', dropEffect: '' };
    const dragEvent = (type: string, selector: string) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'dataTransfer', { value: transfer });
      host.querySelector(selector)!.dispatchEvent(event);
      return event;
    };
    dragEvent('dragstart', '[data-loadout-conduit="vigil-core"]');
    expect(dragEvent('dragover', '[data-loadout-slot="0"]').defaultPrevented).toBe(true);
    expect(host.querySelector('[data-loadout-slot="0"]')?.getAttribute('data-drop-state')).toBe('Replace');
    expect(change).not.toHaveBeenCalled();
    expect(wallet).toEqual(before);
    dragEvent('drop', '[data-loadout-slot="0"]');
    expect(change).toHaveBeenLastCalledWith({ owner: 'ember', slot: 0, conduit: 'vigil-core' });
    expect(host.querySelector('[data-dragging], [data-drop-target]')).toBeNull();
    dragEvent('dragstart', '[data-loadout-slot="0"]');
    dragEvent('drop', '[data-loadout-slot="1"]');
    expect(change).toHaveBeenLastCalledWith({ owner: 'ember', slot: 1, conduit: 'siegebound-drive', fromSlot: 0 });
  });

  it('ignores external and stale drops and cleans cancelled drags without a transaction', () => {
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', account());
    const change = vi.fn();
    bindConduitLoadout(host, change);
    const event = (type: string, selector: string) => {
      const drag = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(drag, 'dataTransfer', { value: { setData: vi.fn() } });
      host.querySelector(selector)!.dispatchEvent(drag);
    };
    event('drop', '[data-loadout-slot="0"]');
    event('dragstart', '[data-loadout-conduit="vigil-core"]');
    event('dragend', '[data-loadout-conduit="vigil-core"]');
    expect(host.querySelector('[data-dragging]')).toBeNull();
    event('dragstart', '[data-loadout-conduit="vigil-core"]');
    host.querySelector<HTMLElement>('[data-conduit-loadout]')!.dataset.loadoutSignature = 'changed';
    event('drop', '[data-loadout-slot="0"]');
    expect(change).not.toHaveBeenCalled();
  });

  it('offers Unequip All directly in the loadout and enables it for ordinary, Master-only and captured gear', () => {
    const wallet = account();
    const host = document.createElement('div');
    const button = () => host.querySelector<HTMLButtonElement>('[data-loadout-clear]')!;
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    expect(button().disabled).toBe(false);
    expect(button().textContent).toBe('Unequip All');
    expect(button().dataset.loadoutOwner).toBe('ember');
    expect(button().getAttribute('aria-label')).toContain('including Master');
    expect(button().closest('[data-loadout-slots] .lk-panel-head')).not.toBeNull();
    wallet.conduitEquipment = {};
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    expect(button().disabled).toBe(true);
    wallet.masterEquipment = { ember: 'master-ember-1' };
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    expect(button().disabled).toBe(false);
    const copy = createCreatureCopy('infusion:treasury:0');
    wallet.capturedCharacters = [copy];
    wallet.conduitEquipment = { [copy.instanceId]: ['vigil-core', null, null, null, null, null, null, null] };
    host.innerHTML = conduitLoadout(copy.instanceId, 'Copy', 'tranquilitic', wallet);
    expect(button().disabled).toBe(false);
    expect(button().getAttribute('aria-label')).not.toContain('Master');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', null);
    expect(button().disabled).toBe(true);
  });

  it('shows slot cards, and a selected slot in the panel with its effect, upgrade and unequip actions (D-501)', () => {
    const wallet = account();
    const before = structuredClone(wallet);
    const html = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    expect(html).toContain('aria-label="Infernis equipment"');
    expect(html).not.toContain('Back to Infernis');
    expect(html).toContain('Loadout · 1 of 8');
    expect(html.match(/data-page="conduit-store"/g)).toHaveLength(1);
    expect(html).not.toContain('loadout-heading-links');
    expect(html.match(/data-conduit-slot=/g)).toHaveLength(8);
    expect(html.match(/data-loadout-slot="\d" data-empty/g)).toHaveLength(7);
    expect(html).toContain('Slot 2 · Empty');
    expect(html).toContain('conduit-icon-frame');
    expect(html).toContain('data-conduit-upgrade="2"');
    expect(html).toContain('Level 2 of 5');
    expect(html).toContain('data-master-equipment="ember"');
    const host = document.createElement('div');
    host.innerHTML = html;
    bindConduitLoadout(host);
    const panel = () => host.querySelector<HTMLElement>('[data-loadout-selection]')!;
    expect(panel().textContent).toContain('Empty slot');
    click(host, '[data-loadout-select-slot="0"]');
    expect(panel().querySelector('[data-loadout-rule="siegebound-drive"]')?.getAttribute('data-loadout-detail-level')).toBe('2');
    expect(panel().querySelector('[data-page="conduit-upgrade"][data-upgrade-target="siegebound-drive"]')).not.toBeNull();
    expect(panel().querySelector('[data-loadout-unequip="0"][data-loadout-owner="ember"]')?.textContent).toBe('Remove');
    expect(panel().querySelector('[data-loadout-move="0"]')).not.toBeNull();
    expect(panel().querySelector('.lk-effects')?.textContent).toBe(effectLinesText(conduitEffectLines('siegebound-drive', 2)));
    expect(wallet).toEqual(before);
  });

  it('lists owned Conduits in the strip and equips a picked one from the panel with first-empty targets and reasons', () => {
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', account());
    bindConduitLoadout(host);
    expect(host.innerHTML).toContain('Your Conduits <small>3</small>');
    expect(host.querySelector('[data-loadout-conduit="siegebound-drive"] .lk-col-badge')?.textContent).toBe('Equipped');
    expect(host.querySelectorAll('[data-loadout-list] [data-loadout-pick]')).toHaveLength(3);
    expect(host.querySelector('[data-loadout-list] [data-loadout-equip]')).toBeNull();
    click(host, '[data-loadout-pick="vigil-core"]');
    const equip = host.querySelector<HTMLButtonElement>('[data-loadout-selection] [data-loadout-equip="vigil-core"]')!;
    expect(equip.dataset.loadoutOwner).toBe('ember');
    expect(equip.dataset.loadoutTarget).toBe('1');
    expect(equip.disabled).toBe(false);
    expect(host.querySelector('[data-loadout-pick="vigil-core"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-loadout-conduit="ward-stitch-spool"]')?.hasAttribute('data-blocked')).toBe(true);
    click(host, '[data-loadout-pick="ward-stitch-spool"]');
    expect(host.querySelector<HTMLButtonElement>('[data-loadout-equip="ward-stitch-spool"]')?.disabled).toBe(true);
    expect(host.querySelector('[data-loadout-selection] [data-loadout-reason]')?.textContent).toBe('Requires Oceanic');
    const full = account();
    full.conduitEquipment = { ember: conduits.filter((entry) => !entry.element && entry.id !== 'vigil-core').slice(0, 8).map((entry) => entry.id) };
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', full);
    expect(host.innerHTML).toContain('Loadout · 8 of 8');
    click(host, '[data-loadout-pick="vigil-core"]');
    const blocked = host.querySelector<HTMLButtonElement>('[data-loadout-equip="vigil-core"]')!;
    expect(blocked.disabled).toBe(true);
    expect(blocked.dataset.loadoutTarget).toBe('-1');
    expect(host.querySelector('[data-loadout-reason]')?.textContent).toBe('All slots full');
  });

  it('sums equipped Radiant effects at their saved ranks', () => {
    const wallet = account();
    wallet.conduitEquipment = { ember: ['vigil-core', null, null, null, null, null, null, null] };
    const dom = document.createElement('div');
    dom.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    expect(dom.querySelector('#conduit-totals-ember-heading')?.textContent).toBe('Combined Conduit effects');
    expect(dom.querySelector('[data-information="conduit-totals-ember"]')?.textContent).toBe('Effects & rules');
    expect(dom.querySelector('[data-radiant-effect="hp"]')?.textContent).toBe('Maximum Health increases by 20%.');
    expect(conduitLoadout('tide', 'Tizu', 'oceanic', account())).toContain('No combined modifiers yet');
    wallet.conduitEquipment = { ember: ['wardglass-transformer', 'bastion-lock', null, null, null, null, null, null] };
    wallet.conduitUpgrades = { 'bastion-lock': 5 };
    dom.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    const gear = [{ id: 'wardglass-transformer', rank: 0 }, { id: 'bastion-lock', rank: 5 }] as const;
    for (const kind of radiantSummedConduitEffects) {
      const amount = radiantGearAmount([...gear], kind);
      const row = dom.querySelector(`[data-radiant-effect="${kind}"]`);
      if (!amount) expect(row).toBeNull();
      else expect(row?.textContent?.replace(/[[\]]/g, '')).toBe(readableEffect(radiantConduitDescription({ kind, amount })));
    }
    expect(dom.querySelectorAll('[data-radiant-effect]').length).toBeGreaterThan(0);
    expect(wallet.conduitUpgrades).toEqual({ 'bastion-lock': 5 });
  });
  it.each([
    ['siegebound-drive', '  SIEGEBOUND  ', true],
    ['siegebound-drive', 'interlocking gears', true],
    ['siegebound-drive', 'attack mechanical', true],
    ['siegebound-drive', 'any element', true],
    ['siegebound-drive', 'oceanic', false],
    ['infernic-cinder-testament', 'infernic burn', true],
    ['infernic-cinder-testament', 'omnic', true],
    ['infernic-cinder-testament', 'oceanic burn', false],
    ['siegebound-drive', '   ', true],
  ] as const)('searches %s for %s using all keywords (%s)', (id, query, matches) => {
    expect(conduitMatchesSearch(getConduit(id), query)).toBe(matches);
  });

  it('filters only the owned list, preserves controls and exposes counts/no results without account writes', () => {
    const wallet = account();
    const before = structuredClone(wallet);
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    const attackRow = host.querySelector<HTMLElement>('[data-loadout-conduit="siegebound-drive"]')!;
    const card = host.querySelector<HTMLElement>('[data-loadout-conduit="vigil-core"]')!;
    applyConduitSearch(host, 'interlocking');
    expect(host.querySelector('[data-loadout-search-status]')?.textContent).toBe('Showing 1 of 3 Conduits');
    expect(attackRow.hidden).toBe(false);
    expect(host.querySelector<HTMLElement>('[data-loadout-conduit="vigil-core"]')?.hidden).toBe(true);
    expect(host.querySelectorAll('[data-loadout-slot]')).toHaveLength(8);
    expect(host.querySelector('[data-loadout-conduit="vigil-core"]')).toBe(card);
    applyConduitSearch(host, '<not-a-conduit>');
    expect(host.querySelector<HTMLElement>('[data-loadout-search-empty]')?.hidden).toBe(false);
    expect(host.querySelector('[data-loadout-search-status]')?.textContent).toBe('Showing 0 of 3 Conduits');
    expect(host.querySelector('not-a-conduit')).toBeNull();
    applyConduitSearch(host, '');
    bindConduitLoadout(host);
    expect(host.querySelectorAll('[data-loadout-conduit]:not([hidden])')).toHaveLength(3);
    expect(host.querySelector<HTMLElement>('[data-loadout-search-empty]')?.hidden).toBe(true);
    expect(host.querySelector('[data-loadout-filter-count]')?.textContent).toBe('');
    expect(wallet).toEqual(before);
  });

  it('retains the search through the Element-Bearer equipment refresh', () => {
    const wallet = account();
    const host = document.createElement('div');
    host.innerHTML = referenceTeam(wallet, { view: 'conduits', selected: 'ember', element: '', sort: 'level' });
    applyConduitSearch(host, 'attack');
    wallet.conduitEquipment = { ember: ['siegebound-drive', 'vigil-core', null, null, null, null, null, null] };
    expect(refreshConduitLoadout(host, 'ember', 'Infernis', 'infernic', wallet)).toBe(true);
    expect(host.querySelector<HTMLInputElement>('[data-loadout-search]')?.value).toBe('attack');
    expect(host.querySelector('[data-loadout-search-status]')?.textContent).toBe('Showing 1 of 3 Conduits');
    expect(host.querySelector<HTMLElement>('[data-loadout-conduit="vigil-core"]')?.hidden).toBe(true);
  });

  it('distinguishes no owned Conduits from an unsuccessful search', () => {
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', emptyAccount());
    applyConduitSearch(host, 'shield');
    expect(host.textContent).toContain('You do not own any Conduits yet');
    expect(host.querySelector('[data-loadout-search-status]')?.textContent).toBe('Showing 0 of 0 Conduits');
    expect(host.querySelector('[data-loadout-search-empty]:not([hidden])')).toBeNull();
  });

  it('formats compact buff lines and counts filled slots', () => {
    expect(conduitBuffLine(getConduit('parallax-relay'))).toBe(radiantConduitEffectLines('parallax-relay').map(line => line.replace(/\.$/, '')).join(' · '));
    expect(conduitBuffLine(getConduit('vigil-core'), 2)).toBe('Maximum Health increases by 24%');
    expect(filledConduitSlots('ember', account())).toBe(1);
    expect(filledConduitSlots('tide', account())).toBe(0);
  });

  it('opens a full kit page with squad tabs, crumbs and no legacy markup', () => {
    const wallet = account();
    const before = structuredClone(wallet);
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(wallet, { view: 'conduits', selected: 'ember', element: '', sort: 'level' });
    expect(host.querySelector('.lk-screen[data-menu-screen="team"] [data-conduit-loadout][data-character-equipment="ember"]')).not.toBeNull();
    expect(host.querySelector('.lk-title')?.textContent).toBe('Conduits');
    expect(Array.from(host.querySelectorAll('.lk-crumb'), crumb => crumb.textContent)).toEqual(['Team', 'Element-Bearers', 'Infernis']);
    expect(host.innerHTML).not.toMatch(/class="[^"]*\b(ref|hub|sanctuary)-/);
    expect(host.querySelectorAll('[data-conduit-slot]')).toHaveLength(8);
    expect(host.querySelector('[data-team-detail="tide"][data-team-tab="equipment"]')?.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-team-detail="ember"][data-team-tab="equipment"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(wallet).toEqual(before);
    const detail = referenceTeam(wallet, { view: 'detail', selected: 'ember', element: '', sort: 'level' });
    expect(detail).not.toContain('data-conduit-count');
    expect(detail).toContain('data-character-tab="equipment"');
  });

  it('uses captured-copy slot controls without a Master selector', () => {
    const wallet = account();
    const copy = createCreatureCopy('infusion:treasury:0', 1, 65);
    wallet.capturedCharacters = [copy];
    const html = conduitLoadout(copy.instanceId, 'Copy', 'tranquilitic', wallet);
    expect(html.match(new RegExp(`data-capture-conduit="${copy.instanceId}"`, 'g'))).toHaveLength(8);
    expect(html).not.toContain('data-master-equipment');
    expect(html).not.toContain('data-loadout-unequip');
  });

  it('opens a captured member full page with copy-specific crumbs, tabs and slot controls', () => {
    const wallet = account();
    const copy = createCreatureCopy('infusion:treasury:0', 1, 65);
    wallet.capturedCharacters = [copy];
    wallet.squad = ['ember', copy.instanceId];
    wallet.conduitEquipment![copy.instanceId] = ['vigil-core', null, null, null, null, null, null, null];
    const before = structuredClone(wallet);
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(wallet, { view: 'capture-conduits', selected: 'ember', capture: copy.instanceId, element: '', sort: 'level' });
    expect(host.querySelector(`[data-conduit-loadout][data-character-equipment="${copy.instanceId}"]`)).not.toBeNull();
    expect(host.querySelector('.lk-crumb[data-team-view="capture"]')).not.toBeNull();
    expect(host.querySelector('.lk-flavour')?.textContent).toContain('do not affect live battles');
    expect(host.querySelector(`[data-team-capture-detail="${copy.instanceId}"][data-team-tab="equipment"]`)?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelectorAll(`[data-capture-conduit="${copy.instanceId}"]`)).toHaveLength(8);
    bindConduitLoadout(host);
    click(host, '[data-loadout-select-slot="0"]');
    expect(host.querySelector(`[data-loadout-unequip="0"][data-loadout-owner="${copy.instanceId}"]`)).not.toBeNull();
    expect(host.querySelector('[data-master-equipment]')).toBeNull();
    expect(wallet).toEqual(before);
  });

  it('rejects unowned full-page selections instead of substituting a character', () => {
    expect(() => referenceTeam(account(), { view: 'conduits', selected: 'sprout', element: '', sort: 'level' })).toThrow('Choose an owned Element-Bearer.');
    expect(() => referenceTeam(account(), { view: 'capture-conduits', selected: 'ember', capture: 'capture:missing', element: '', sort: 'level' })).toThrow('Choose an owned captured Elemental-Devourer.');
  });

  it('disables controls without an account', () => {
    const html = conduitLoadout('ember', 'Infernis', 'infernic', null);
    expect(html).toContain('Equipment unavailable');
    expect(html).toContain('You do not own any Conduits yet');
  });

  function fullAccount(): Account {
    const wallet = account();
    wallet.conduits = Object.fromEntries(conduits.map((entry) => [entry.id, 1]));
    return wallet;
  }
  const visibleIds = (host: HTMLElement) => Array.from(host.querySelectorAll<HTMLElement>('[data-loadout-conduit]')).filter(row => !row.hidden).map(row => row.dataset.loadoutConduit);
  const click = (host: HTMLElement, selector: string) => host.querySelector<HTMLElement>(selector)!.click();
  const pick = (host: HTMLElement, filter: 'rarity' | 'equipment', value: string) => {
    const select = host.querySelector<HTMLSelectElement>(`[data-loadout-filter="${filter}"]`)!;
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const picked = (host: HTMLElement, filter: 'rarity' | 'equipment') => host.querySelector<HTMLSelectElement>(`[data-loadout-filter="${filter}"]`)?.value;

  it('renders the Master card, eight slots, combined effects and one strip of every owned Conduit', () => {
    const wallet = fullAccount();
    wallet.masterConduits = { 'master-ember-1': 1 } as Account['masterConduits'];
    wallet.masterEquipment = { ember: 'master-ember-1' } as Account['masterEquipment'];
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    const loadout = host.querySelector('[data-loadout-slots]')!;
    expect(loadout.querySelector('[data-loadout-master] [data-master-equipment="ember"]')).not.toBeNull();
    expect(loadout.querySelector('[data-loadout-master-rule]')).toBeNull();
    bindConduitLoadout(host);
    click(host, '[data-loadout-master-pick]');
    expect(loadout.querySelector('[data-loadout-selection] [data-loadout-master-rule="master-ember-1"]')).not.toBeNull();
    expect(loadout.querySelector('[data-loadout-selection] .lk-effect-when')?.textContent).toMatch(/attunement$/);
    expect(loadout.querySelectorAll('.lk-gear-slots > [data-loadout-slot]')).toHaveLength(8);
    expect(host.querySelector('#conduit-totals-ember .lk-gear-bonuses')).not.toBeNull();
    expect(host.querySelectorAll('.lk-gear-bonuses [data-radiant-effect]').length).toBeGreaterThan(0);
    expect(host.querySelectorAll('[data-loadout-slot][data-empty] .lk-gear-swap [data-conduit-slot]')).toHaveLength(7);
    click(host, '[data-loadout-select-slot="0"]');
    expect(host.querySelector('[data-loadout-unequip="0"]')?.textContent).toBe('Remove');
    expect(host.querySelector('[data-loadout-list].lk-scroll')).toBeNull();
    expect(host.querySelector('[data-loadout-list]')?.classList.contains('lk-gear-strip')).toBe(true);
    expect(host.querySelectorAll('[data-loadout-scroll]')).toHaveLength(2);
    // A vertical wheel moves the strip sideways at once; line-mode wheels are converted to pixels (N10).
    const strip = host.querySelector<HTMLElement>('[data-loadout-list]')!;
    Object.defineProperty(strip, 'scrollWidth', { configurable: true, value: 4000 });
    Object.defineProperty(strip, 'clientWidth', { configurable: true, value: 800 });
    const wheel = (init: WheelEventInit) => {
      const event = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init });
      strip.querySelector('[data-loadout-pick]')!.dispatchEvent(event);
      return event;
    };
    strip.scrollLeft = 0;
    expect(wheel({ deltaY: 100 }).defaultPrevented).toBe(true);
    expect(strip.scrollLeft).toBe(100);
    wheel({ deltaY: 3, deltaMode: 1 });
    expect(strip.scrollLeft).toBe(220);
    expect(wheel({ deltaX: 50, deltaY: 10 }).defaultPrevented).toBe(false);
    strip.scrollLeft = 0;
    expect(host.querySelector('[popovertarget^="loadout-filters-"]')?.textContent).toBe('Filter & sort');
    expect(host.querySelector('[popover] [data-loadout-filter="rarity"]')).not.toBeNull();
    const rows = host.querySelectorAll<HTMLElement>('[data-loadout-conduit]');
    expect(rows).toHaveLength(conduits.length);
    applyConduitSearch(host, '');
    expect(visibleIds(host)).toHaveLength(conduits.length);
    expect(host.querySelector('[data-loadout-page]')).toBeNull();
    expect(host.querySelector('[data-loadout-target-cue]')?.textContent).toBe('Replacing Slot 1 · Siegebound Drive');
  });

  it('filters and sorts through the binder, survives re-renders and never writes the account', () => {
    const wallet = fullAccount();
    const before = structuredClone(wallet);
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    bindConduitLoadout(host);
    bindConduitLoadout(host);
    expect(visibleIds(host)).toHaveLength(conduits.length);
    applyConduitSearch(host, 'attack');
    expect(visibleIds(host).length).toBeLessThan(conduits.length);
    pick(host, 'rarity', 'Omnic');
    expect(picked(host, 'rarity')).toBe('Omnic');
    const omnic = visibleIds(host);
    expect(omnic.length).toBeGreaterThan(0);
    expect(omnic.every(id => getConduit(id as never).rarity === 'Omnic')).toBe(true);
    pick(host, 'rarity', '');
    pick(host, 'equipment', 'equipped');
    applyConduitSearch(host, '');
    expect(visibleIds(host)).toEqual(['siegebound-drive']);
    expect(host.querySelector('[data-loadout-search-status]')?.textContent).toBe(`Showing 1 of ${conduits.length} Conduits`);
    pick(host, 'equipment', 'unequipped');
    expect(visibleIds(host)).not.toContain('siegebound-drive');
    pick(host, 'equipment', 'all');
    const sort = host.querySelector<HTMLSelectElement>('[data-loadout-sort]')!;
    sort.value = 'name';
    sort.dispatchEvent(new Event('change', { bubbles: true }));
    const names = Array.from(host.querySelectorAll<HTMLElement>('[data-loadout-conduit]')).map(row => row.dataset.loadoutName!);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(conduitLoadoutView().sort).toBe('name');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    expect(host.querySelector<HTMLSelectElement>('[data-loadout-sort]')?.value).toBe('name');
    sort.value = 'rarity';
    host.querySelector<HTMLSelectElement>('[data-loadout-sort]')!.value = 'rarity';
    host.querySelector<HTMLSelectElement>('[data-loadout-sort]')!.dispatchEvent(new Event('change', { bubbles: true }));
    const rarities = visibleIds(host).map(id => getConduit(id as never).rarity);
    expect(rarities[0]).toBe('Calamitic');
    expect(wallet).toEqual(before);
  });

  it('changes the rarity filter only from the rarity select, never from clicks inside a Conduit row', () => {
    const wallet = account();
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    bindConduitLoadout(host);
    host.querySelector<HTMLElement>('[data-loadout-pick="vigil-core"]')!.click();
    host.querySelector<HTMLButtonElement>('[data-loadout-equip="vigil-core"]')!.click();
    expect(conduitLoadoutView().rarity).toBe('');
    expect(picked(host, 'rarity')).toBe('');
    host.remove();
  });

  it('refreshes equipment in place, keeping the screen, unchanged artwork and the chosen filters', () => {
    const wallet = account();
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    bindConduitLoadout(host);
    pick(host, 'equipment', 'unequipped');
    host.querySelector<HTMLInputElement>('[data-loadout-search]')!.value = 'vigil';
    applyConduitSearch(host, 'vigil');
    const screen = host.querySelector('[data-conduit-loadout]');
    const art = host.querySelector('[data-loadout-conduit="ward-stitch-spool"] img');
    const slotArt = host.querySelector('[data-loadout-slot="0"] img');
    wallet.conduitEquipment = { ember: ['siegebound-drive', 'vigil-core', null, null, null, null, null, null] };
    expect(refreshConduitLoadout(host, 'ember', 'Infernis', 'infernic', wallet)).toBe(true);
    expect(host.querySelector('[data-conduit-loadout]')).toBe(screen);
    expect(host.querySelector('[data-loadout-conduit="ward-stitch-spool"] img')).toBe(art);
    expect(host.querySelector('[data-loadout-slot="0"] img')).toBe(slotArt);
    expect(host.querySelector('[data-loadout-slot="1"]')?.getAttribute('data-loadout-slot-name')).toBe(getConduit('vigil-core').name);
    expect(host.querySelector('[data-loadout-conduit="vigil-core"]')?.hasAttribute('data-equipped')).toBe(true);
    expect(host.querySelector<HTMLInputElement>('[data-loadout-search]')!.value).toBe('vigil');
    expect(conduitLoadoutView().equipment).toBe('unequipped');
    expect(picked(host, 'equipment')).toBe('unequipped');
    expect(host.querySelector<HTMLElement>('[data-loadout-conduit="vigil-core"]')!.hidden).toBe(true);
    expect(refreshConduitLoadout(host, 'tide', 'Tizu', 'oceanic', wallet)).toBe(false);
  });

  it('selects a replacement target and propagates it to equip hooks with per-slot reasons', () => {
    const wallet = fullAccount();
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    bindConduitLoadout(host);
    applyConduitSearch(host, 'vigil');
    const vigil = () => host.querySelector<HTMLButtonElement>('[data-loadout-equip="vigil-core"]')!;
    click(host, '[data-loadout-pick="vigil-core"]');
    expect(vigil().dataset.loadoutTarget).toBe('1');
    expect(vigil().textContent).toBe('Equip');
    click(host, '[data-loadout-select-slot="0"]');
    expect(host.querySelector('[data-loadout-select-slot="0"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-loadout-slot="0"]')?.hasAttribute('data-target')).toBe(true);
    expect(host.querySelector('[data-loadout-target-cue]')?.textContent).toBe('Replacing Slot 1 · Siegebound Drive');
    expect(host.querySelector('[data-loadout-selection] [data-loadout-unequip="0"]')).not.toBeNull();
    click(host, '[data-loadout-pick="vigil-core"]');
    expect(vigil().dataset.loadoutTarget).toBe('0');
    expect(vigil().dataset.loadoutOwner).toBe('ember');
    expect(vigil().textContent).toBe('Replace');
    expect(vigil().disabled).toBe(false);
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    applyConduitSearch(host, 'vigil');
    expect(vigil().dataset.loadoutTarget).toBe('0');
    wallet.conduitEquipment = { ember: ['siegebound-drive', 'vigil-core', null, null, null, null, null, null] };
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    applyConduitSearch(host, '');
    expect(host.querySelector('[data-loadout-target-cue]')?.textContent).toBe('Equipping to Slot 3');
    const full = account();
    full.conduitEquipment = { ember: conduits.filter((entry) => !entry.element && entry.id !== 'vigil-core').slice(0, 8).map((entry) => entry.id) };
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', full);
    applyConduitSearch(host, '');
    expect(host.querySelector('[data-loadout-target-cue]')?.textContent).toBe('All slots full · select a slot to replace');
    click(host, '[data-loadout-pick="vigil-core"]');
    expect(vigil().disabled).toBe(true);
    click(host, '[data-loadout-select-slot="3"]');
    click(host, '[data-loadout-pick="vigil-core"]');
    expect(vigil().dataset.loadoutTarget).toBe('3');
    expect(vigil().disabled).toBe(false);
    click(host, '[data-loadout-pick="ward-stitch-spool"]');
    const mismatch = host.querySelector<HTMLButtonElement>('[data-loadout-equip="ward-stitch-spool"]')!;
    expect(mismatch.disabled).toBe(true);
    expect(host.querySelector('[data-loadout-selection] [data-loadout-reason]')?.textContent).toBe('Requires Oceanic');
  });

  it('never opens Details when an app save handler refreshes the panel during the Equip click (D-501)', () => {
    const wallet = account();
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    // Registered first, like main.ts: saves and refreshes in place during the same click.
    host.addEventListener('click', event => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-loadout-equip]')) return;
      wallet.conduitEquipment = { ember: ['siegebound-drive', 'vigil-core', null, null, null, null, null, null] };
      refreshConduitLoadout(host, 'ember', 'Infernis', 'infernic', wallet);
    });
    bindConduitLoadout(host);
    click(host, '[data-loadout-pick="vigil-core"]');
    const equip = host.querySelector<HTMLButtonElement>('[data-loadout-equip="vigil-core"]')!;
    equip.click();
    expect(document.querySelector('.game-dialog')).toBeNull();
    expect(host.querySelector('[data-loadout-selection] [data-loadout-unequip="1"]')).not.toBeNull();
    host.remove();
  });

  it('keeps no-account equip buttons disabled even when a target is chosen', () => {
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', null);
    bindConduitLoadout(host);
    expect(host.querySelectorAll('[data-loadout-equip]:not(:disabled)')).toHaveLength(0);
  });

  it('exposes long kit rules through an accessible detail button instead of card prose', () => {
    const kit = conduits.find((entry) => conduitRuleText(entry));
    expect(kit).toBeDefined();
    const wallet = account();
    wallet.conduits = { [kit!.id]: 1 } as Account['conduits'];
    const host = document.createElement('div');
    host.innerHTML = conduitLoadout('ember', 'Infernis', kit!.element ?? 'infernic', wallet);
    bindConduitLoadout(host);
    expect(host.querySelector(`[data-loadout-conduit="${kit!.id}"]`)?.textContent).not.toContain(conduitRuleText(kit!)!);
    click(host, `[data-loadout-pick="${kit!.id}"]`);
    expect(host.querySelector(`[data-loadout-selection] [data-loadout-rule="${kit!.id}"]`)).not.toBeNull();
    expect(conduitRuleText(getConduit('siegebound-drive'))).toBe(readableEffect(conduitEffect(getConduit('siegebound-drive'))));
  });

  it('opens complete upgraded Omnic stats and mechanics in a Details dialog', async () => {
    const conduit = getConduit('infernic-phoenix-reactor');
    const wallet = account();
    wallet.conduits = { [conduit.id]: 1 };
    wallet.conduitUpgrades = { [conduit.id]: 5 };
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', wallet);
    const prototype = HTMLDialogElement.prototype;
    const show = Object.getOwnPropertyDescriptor(prototype, 'showModal');
    const close = Object.getOwnPropertyDescriptor(prototype, 'close');
    Object.defineProperty(prototype, 'showModal', { configurable: true, value: function (this: HTMLDialogElement) { this.open = true; } });
    Object.defineProperty(prototype, 'close', { configurable: true, value: function (this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    } });
    try {
      const change = vi.fn();
      bindConduitLoadout(host, change);
      host.querySelector<HTMLButtonElement>(`[data-loadout-pick="${conduit.id}"]`)!.click();
      const button = host.querySelector<HTMLButtonElement>(`[data-loadout-rule="${conduit.id}"]`)!;
      button.focus();
      button.click();
      const dialog = document.querySelector<HTMLDialogElement>('.game-dialog')!;
      expect(dialog.open).toBe(true);
      expect(dialog.textContent).toContain('Level 5 of 5');
      expect(dialog.textContent).toContain(effectLinesText(conduitEffectLines(conduit.id, 5)));
      expect(dialog.textContent).toContain('Maximum 4 Omnic');
      const lore = dialog.querySelector<HTMLDetailsElement>('.conduit-lore-disclosure')!;
      expect(lore.open).toBe(false);
      expect(lore.querySelector('summary')?.textContent).toBe('Lore');
      expect(lore.querySelector('.conduit-lore')?.textContent).toBe(conduit.lore);
      expect(dialog.querySelector('.info-item-header h3')?.textContent).toBe(conduit.name);
      expect(dialog.querySelector('.info-effects')?.textContent).toContain(effectLinesText(conduitEffectLines(conduit.id, 5)));
      lore.open = true;
      expect(lore.open).toBe(true);
      dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      await Promise.resolve();
      expect(document.querySelector('.game-dialog')).toBeNull();
      expect(document.activeElement).toBe(button);
      wallet.conduitEquipment = { ember: [conduit.id, null, null, null, null, null, null, null] };
      refreshConduitLoadout(host, 'ember', 'Infernis', 'infernic', wallet);
      host.querySelector<HTMLButtonElement>('[data-loadout-select-slot="0"]')!.click();
      host.querySelector<HTMLButtonElement>('[data-loadout-move="0"]')!.click();
      document.querySelector<HTMLButtonElement>('.game-dialog button[value="3"]')!.click();
      await vi.waitFor(() => expect(change).toHaveBeenCalledWith({ owner: 'ember', slot: 3, conduit: conduit.id, fromSlot: 0 }));
      wallet.conduitEquipment.ember = [null, null, null, conduit.id, null, null, null, null];
      refreshConduitLoadout(host, 'ember', 'Infernis', 'infernic', wallet);
      expect(host.querySelector('[data-loadout-select-slot="3"]')?.getAttribute('aria-pressed')).toBe('true');
      expect(host.querySelector('[data-loadout-actions-for="3"]')?.hasAttribute('hidden')).toBe(false);
    } finally {
      if (show) Object.defineProperty(prototype, 'showModal', show);
      else Reflect.deleteProperty(prototype, 'showModal');
      if (close) Object.defineProperty(prototype, 'close', close);
      else Reflect.deleteProperty(prototype, 'close');
      host.remove();
    }
  });
});
