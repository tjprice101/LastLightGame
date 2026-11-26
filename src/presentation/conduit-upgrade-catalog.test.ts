// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { conduits, conduitEffect, getConduit, type ConduitId } from '../content/conduits';
import { emptyAccount, type Account } from '../game/account';
import { bindConduitUpgrades, conduitUpgradeMenu, updateConduitUpgradeMenu } from './conduit-upgrade';
import { bindSelectionPanels } from './selection-panel';
import { readableEffect } from './effect-copy';
import { conduitEffectLines, effectLinesText, masterEffectLines } from './effect-lines';

afterEach(() => document.body.replaceChildren());

function fixture(account: Account = { ...emptyAccount(), mechanicalComponents: 1000,
  conduits: Object.fromEntries(conduits.map(conduit => [conduit.id, 1])) }) {
  const host = document.createElement('div');
  host.innerHTML = conduitUpgradeMenu(account);
  document.body.append(host);
  const write = vi.fn();
  const bind = () => bindConduitUpgrades(host, { getItem: () => null, setItem: write, removeItem: vi.fn() }, vi.fn(), vi.fn());
  bind();
  const ids = () => Array.from(host.querySelectorAll<HTMLElement>('[data-select-upgrade-conduit]'))
    .map(card => card.dataset.selectUpgradeConduit as ConduitId);
  const change = (selector: string, value: string, event = 'change') => {
    const control = host.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
    control.value = value;
    control.dispatchEvent(new Event(event, { bubbles: true }));
    return control;
  };
  const results = () => host.querySelector('[data-upgrade-results]')!.textContent;
  return { host, account, write, bind, ids, change, results };
}

describe('owned Conduit upgrade catalog', () => {
  it('shows all 99 real names exactly once in one grid with an exact results line and no pages (D-500)', () => {
    const f = fixture();
    const before = structuredClone(f.account);
    expect(conduits).toHaveLength(99);
    expect(f.ids()).toHaveLength(99);
    expect(new Set(f.ids()).size).toBe(99);
    expect(f.ids()).toEqual([...conduits].sort((a, b) => a.name.localeCompare(b.name)).map(conduit => conduit.id));
    expect(f.results()).toBe('99 / 99 Conduits shown');
    expect(f.host.querySelector('[data-upgrade-page], [data-upgrade-pages]')).toBeNull();
    expect(f.host.querySelectorAll('[data-upgrade-rows] > .lk-col-card')).toHaveLength(99);
    expect(f.account).toEqual(before);
    expect(f.write).not.toHaveBeenCalled();
  });

  it('combines trimmed case-insensitive search, rarity, status and deterministic sorting', () => {
    const f = fixture({ ...emptyAccount(), mechanicalComponents: 25,
      conduits: { 'vigil-core': 1, 'siegebound-drive': 1, 'worldbreaker-drive': 1 },
      conduitUpgrades: { 'siegebound-drive': 5, 'worldbreaker-drive': 4 } });
    f.change('[data-upgrade-search]', '  DRIVE  ', 'input');
    expect(new Set(f.ids())).toEqual(new Set(['siegebound-drive', 'worldbreaker-drive']));
    f.change('[data-upgrade-rarity]', 'Legendary');
    expect(f.ids()).toEqual(['worldbreaker-drive']);
    f.change('[data-upgrade-status]', 'available');
    expect(f.ids()).toEqual([]);
    expect(f.results()).toBe('No owned Conduits match these filters.');
    expect(f.host.querySelector('[data-upgrade-card]')!.getAttribute('data-upgrade-card')).toBe('vigil-core');
    f.change('[data-upgrade-search]', '', 'input');
    f.change('[data-upgrade-rarity]', '');
    expect(f.ids()).toEqual(['vigil-core']);
    f.change('[data-upgrade-status]', 'maximum');
    expect(f.ids()).toEqual(['siegebound-drive']);
    f.change('[data-upgrade-status]', 'unfinished');
    expect(new Set(f.ids())).toEqual(new Set(['vigil-core', 'worldbreaker-drive']));
    f.change('[data-upgrade-status]', '');
    f.change('[data-upgrade-sort]', 'level');
    expect(f.ids()).toEqual(['siegebound-drive', 'worldbreaker-drive', 'vigil-core']);
    f.change('[data-upgrade-sort]', 'rarity');
    expect(f.ids()[0]).toBe('worldbreaker-drive');
    expect(f.write).not.toHaveBeenCalled();
  });

  it('retains filters, controls, selection, owned art and focus through account updates', () => {
    const f = fixture();
    f.change('[data-upgrade-rarity]', 'Common');
    f.change('[data-upgrade-sort]', 'level');
    const beforeIds = f.ids();
    const id = beforeIds[0];
    const card = f.host.querySelector<HTMLButtonElement>(`[data-select-upgrade-conduit="${id}"]`)!;
    const art = card.querySelector('img');
    const search = f.host.querySelector<HTMLInputElement>('[data-upgrade-search]')!;
    const rarity = f.host.querySelector('[data-upgrade-rarity]');
    const results = f.host.querySelector('[data-upgrade-results]');
    card.focus();
    updateConduitUpgradeMenu(f.host, { ...f.account, mechanicalComponents: 777 }, id);
    expect(f.ids()).toEqual(beforeIds);
    expect(f.host.querySelector('[data-upgrade-rarity]')).toBe(rarity);
    expect(f.host.querySelector('[data-upgrade-results]')).toBe(results);
    expect(f.host.querySelector(`[data-select-upgrade-conduit="${id}"]`)).toBe(card);
    expect(card.querySelector('img')).toBe(art);
    expect(card.getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe(card);
    expect(f.host.querySelector('#mechanical-components-balance')!.textContent).toBe('777');
    search.focus();
    f.change('[data-upgrade-search]', 'NO MATCH <"', 'input');
    updateConduitUpgradeMenu(f.host, f.account);
    expect(search.value).toBe('NO MATCH <"');
    expect(document.activeElement).toBe(search);
    expect(f.host.querySelector('[data-upgrade-card]')!.getAttribute('data-upgrade-card')).toBe(id);
    expect(f.ids()).toHaveLength(0);
    expect(f.write).not.toHaveBeenCalled();
  });

  it('recalculates availability and the results line after changed holdings without duplicate binding', () => {
    const f = fixture();
    f.bind();
    f.change('[data-upgrade-status]', 'available');
    updateConduitUpgradeMenu(f.host, { ...f.account, mechanicalComponents: 0 });
    expect(f.ids()).toHaveLength(0);
    updateConduitUpgradeMenu(f.host, f.account);
    expect(f.ids().every(id => getConduit(id).rarity !== 'Omnic')).toBe(true);
    f.change('[data-upgrade-status]', '');
    updateConduitUpgradeMenu(f.host, { ...f.account, conduits: { 'vigil-core': 1 } });
    expect(f.ids()).toEqual(['vigil-core']);
    expect(f.results()).toBe('1 / 1 Conduits shown');
    updateConduitUpgradeMenu(f.host, emptyAccount());
    expect(f.host.textContent).toContain('No owned Conduits to upgrade');
    expect(f.ids()).toHaveLength(0);
    updateConduitUpgradeMenu(f.host, f.account, 'worldbreaker-drive');
    expect(f.host.querySelector('[data-upgrade-card]')!.getAttribute('data-upgrade-card')).toBe('worldbreaker-drive');
    updateConduitUpgradeMenu(f.host, null);
    expect(f.host.querySelector('[role="alert"]')!.textContent).toContain('Resolve the save error');
  });

  it('keeps resource navigation and restores upgrade-action focus, using status at the real cap', () => {
    const f = fixture({ ...emptyAccount(), mechanicalComponents: 1000, conduits: { 'vigil-core': 1 } });
    const resources = f.host.querySelector('[data-upgrade-resources]');
    const earn = f.host.querySelector('[data-machine-activity]');
    f.host.querySelector<HTMLButtonElement>('[data-upgrade-conduit]')!.focus();
    updateConduitUpgradeMenu(f.host, { ...f.account, conduitUpgrades: { 'vigil-core': 4 } });
    expect(document.activeElement).toBe(f.host.querySelector('[data-upgrade-conduit]'));
    expect(f.host.querySelector('[data-upgrade-resources]')).toBe(resources);
    expect(f.host.querySelector('[data-machine-activity]')).toBe(earn);
    expect(f.host.querySelectorAll('[data-upgrade-steps] li')).toHaveLength(6);
    expect(f.host.querySelector('[aria-current="step"]')!.textContent).toContain('+4');
    updateConduitUpgradeMenu(f.host, { ...f.account, conduitUpgrades: { 'vigil-core': 5 } });
    expect(document.activeElement).toBe(f.host.querySelector('#conduit-upgrade-result'));
    expect(f.host.querySelector<HTMLButtonElement>('[data-upgrade-conduit]')!.disabled).toBe(true);
    expect(f.host.querySelector('[role="meter"]')).toBeNull();
    expect(f.host.textContent).not.toContain('Prismatica required');
  });

  it('shows complete upgraded mechanics at all six levels without falsely marking them immutable', () => {
    expect(conduits).toHaveLength(99);
    for (const conduit of conduits) {
      const root = document.createElement('div');
      root.innerHTML = conduitUpgradeMenu({ ...emptyAccount(), conduits: { [conduit.id]: 1 } }, conduit.id);
      expect(root.textContent).not.toContain('Special effect unchanged');
      // D-501: the exact rules as labelled lines.
      expect(root.querySelector('[data-upgrade-values]')!.textContent).toContain(effectLinesText(conduitEffectLines(conduit.id, 0)));
      expect(root.querySelector('[data-upgrade-values]')!.textContent).toContain(effectLinesText(conduitEffectLines(conduit.id, 1)));
      const cards = root.querySelectorAll('[data-upgrade-steps] li');
      expect(cards).toHaveLength(6);
      Array.from(cards).forEach((card, level) => expect(card.querySelector('.lk-effects')!.textContent).toBe(effectLinesText(conduitEffectLines(conduit.id, level))));
      expect(root.querySelector('[data-expected-upgrade]')!.getAttribute('data-expected-upgrade')).toBe('0');
    }
  });

  it('keeps the native kit sort select through updates without a shared selection trigger', async () => {
    const f = fixture();
    const dispose = bindSelectionPanels(f.host);
    try {
      const select = f.host.querySelector<HTMLSelectElement>('[data-upgrade-sort]')!;
      expect(select.hasAttribute('data-native-select')).toBe(true);
      expect(select.previousElementSibling?.classList.contains('selection-trigger')).toBe(false);
      f.change('[data-upgrade-sort]', 'rarity');
      updateConduitUpgradeMenu(f.host, f.account);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(f.host.querySelector('[data-upgrade-sort]')).toBe(select);
      expect(select.value).toBe('rarity');
      const visibleIds = f.ids();
      expect(visibleIds.slice(0, 14).every(id => getConduit(id).rarity === 'Calamitic')).toBe(true);
      expect(getConduit(visibleIds[14]).rarity).toBe('Omnic');
      expect(f.host.querySelectorAll('.selection-trigger')).toHaveLength(0);
    } finally { dispose(); }
  });

  it('uses labelled rarity, status and sort selects with a Reset, preserving filters and focus on refresh', () => {
    const f = fixture();
    expect(f.host.querySelectorAll('.lk-col-tools .lk-col-field .lk-eyebrow')).toHaveLength(4);
    expect(f.host.querySelector('[data-upgrade-rarity-chip], [data-upgrade-status-chip]')).toBeNull();
    const rarity = f.change('[data-upgrade-rarity]', 'Common');
    f.change('[data-upgrade-status]', 'available');
    expect(f.ids().length).toBeGreaterThan(0);
    expect(f.ids().every(id => getConduit(id).rarity === 'Common')).toBe(true);
    rarity.focus();
    updateConduitUpgradeMenu(f.host, { ...f.account, mechanicalComponents: 0 });
    expect(document.activeElement).toBe(rarity);
    expect(f.host.querySelector('[data-upgrade-rarity]')).toBe(rarity);
    expect((rarity as HTMLSelectElement).value).toBe('Common');
    expect(f.ids()).toHaveLength(0);
    f.host.querySelector<HTMLButtonElement>('[data-upgrade-reset]')!.click();
    expect((rarity as HTMLSelectElement).value).toBe('');
    expect(f.host.querySelector<HTMLSelectElement>('[data-upgrade-status]')!.value).toBe('');
    expect(f.ids()).toHaveLength(99);
    expect(f.write).not.toHaveBeenCalled();
  });
});
