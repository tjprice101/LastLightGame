// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { additionalCommonConduits, commonConduits as conduits, conduits as allConduits } from '../content/conduits';
import { radiantConduitEffectText } from '../content/conduit-effect-text';
import { emptyAccount } from '../game/account';
import { conduitStore, conduitInventory, conduitDetails, conduitLore } from './conduit-store';
import { masterConduits } from '../content/master-conduits';
import { masterReference } from './master-conduits';
import { inventoryHub, characterHub } from './hub';
import { starters } from '../content/starters';
import { isMenuPage, sanctuaryContext, sanctuaryHeader } from './sanctuary';
import { readableEffect } from './effect-copy';
import { conduitEffectLines, effectLinesText } from './effect-lines';

describe('Conduit Store and discovery routes', () => {
  it('shows the current maximum effect once and retains acquisition information outside the Store', () => {
    const account = { ...emptyAccount(), conduits: { 'vigil-core': 1 }, conduitUpgrades: { 'vigil-core': 5 } };
    const host = document.createElement('div');
    host.innerHTML = conduitStore(account, 'vigil-core');
    const detail = host.querySelector('[data-store-detail] .lk-store-effect')!;
    expect(detail.querySelectorAll('.lk-effects')).toHaveLength(1);
    expect(detail.textContent).toContain('Maximum');
    expect(detail.textContent).not.toContain('At +5');
    expect(host.querySelector('[data-store-detail]')!.textContent).not.toContain('in the Conduit Store');
    host.innerHTML = conduitDetails('vigil-core', 5);
    expect(host.querySelector('.info-acquisition')).not.toBeNull();
  });
  it('keeps upgrade navigation outside the Store and shows the complete catalog without pages', () => {
    const host = document.createElement('div');
    host.innerHTML = conduitStore(emptyAccount());
    expect(host.querySelector('[data-page="conduit-upgrade"]')).toBeNull();
    const panel = host.querySelector<HTMLElement>('[data-store-catalog]')!;
    expect(panel.querySelector('[data-menu-page]')).toBeNull();
    const cards = Array.from(panel.querySelectorAll<HTMLElement>('[data-store-conduit]:not([hidden])'));
    expect(new Set(cards.map(card => card.dataset.storeConduit)).size).toBe(10);
  });
  it('keeps all Conduit lore collapsed while effects remain outside the disclosure', () => {
    const host = document.createElement('div');
    for (const entry of [...allConduits, ...masterConduits]) {
      host.innerHTML = 'buffs' in entry ? conduitDetails(entry.id) : masterReference(entry.id);
      const lore = host.querySelector<HTMLDetailsElement>('details.conduit-lore-disclosure')!;
      expect(lore.open).toBe(false);
      expect(lore.querySelector('summary')?.textContent).toBe('Lore');
      expect(lore.textContent).toContain(entry.lore);
      expect(host.querySelector('.info-effects')).not.toBeNull();
      expect(lore.querySelector('dd')).toBeNull();
      lore.open = true;
      expect(lore.open).toBe(true);
      expect(lore.querySelector('.conduit-lore')?.textContent).toContain(entry.lore);
    }
    host.innerHTML = conduitStore({ ...emptyAccount(), fractalis: 10000 }, 'vigil-core');
    const tip = Array.from(host.querySelectorAll<HTMLElement>('[data-store-detail] .lk-tip')).find(entry => entry.textContent?.includes(allConduits.find(conduit => conduit.id === 'vigil-core')!.lore));
    expect(tip?.hasAttribute('popover')).toBe(true);
    expect(host.querySelector('[data-store-detail] .lk-store-effect')!.textContent).not.toContain(allConduits.find(conduit => conduit.id === 'vigil-core')!.lore);
    expect(conduitLore('<test> & lore')).toContain('&lt;test&gt; &amp; lore');
  });

  it('retains all ten original Common Store mechanisms after the Omnic replacements', () => {
    const account = { ...emptyAccount(), fractalis: 10000 };
    const html = conduitStore(account);
    const host = document.createElement('div');
    host.innerHTML = html;
    const text = host.textContent!.replace(/\s+/g, ' ');
    expect(html.match(/data-store-conduit=/g)).toHaveLength(10);
    expect(html.match(/data-buy-conduit=/g)).toHaveLength(1);
    expect(html).not.toContain('disabled');
    for (const conduit of conduits) {
      expect(conduit.rarity).toBe('Common');
      expect(html).toContain(conduit.name);
      const chosen = document.createElement('div');
      chosen.innerHTML = conduitStore(account, conduit.id);
      expect(chosen.querySelector('[data-store-detail]')!.textContent).toContain(effectLinesText(conduitEffectLines(conduit.id), { skipNotes: /^Any fraction is rounded once\.$/ }));
      expect(text).toContain(`${conduit.price?.toLocaleString('en-US')} Prismatica`);
    }
    expect(html).not.toContain('Elemental Light core');
    expect(html).not.toContain('Mechanical drive');
    expect(html).toContain('Unlock once');
    expect(text).toContain('Purchase rules');
    expect(html).not.toContain('Recovered mechanism');
    for (const conduit of conduits) expect(html).toContain(`assets/conduits/${conduit.id}.png`);
    for (const conduit of additionalCommonConduits) {
      expect(html).toContain(conduit.name);
      expect(text).toContain(`${conduit.price?.toLocaleString('en-US')} Prismatica`);
      expect(html).toContain(`assets/conduits/${conduit.id}.png`);
    }
    expect(html).toContain('data-store-detail');
    expect(conduits.map((entry) => entry.price)).toEqual([1000, 1200, 1000, 1500, 1200]);
    expect(conduits.map(entry => entry.buffs.map(buff => buff.amount))).toEqual([[6], [], [10], [], [10]]);
    expect(additionalCommonConduits.map((entry) => entry.price)).toEqual([1600, 1800, 1400, 1500, 1500]);
  });
  it('shows owned quantities, empty/error states and unaffordable disabled buttons', () => {
    const account = { ...emptyAccount(), conduits: { 'vigil-core': 2, 'bastion-lock': 0 } };
    expect(conduitInventory(account)).toContain('Owned 2');
    expect(conduitInventory(account)).not.toContain('Bastion Lock');
    expect(conduitInventory(emptyAccount())).toContain('No Conduits owned');
    expect(conduitInventory(null)).toContain('role="alert"');
    expect(conduitStore(emptyAccount()).match(/ disabled/g)).toHaveLength(1);
    expect(conduitStore(null)).toContain('Store unavailable');
  });
  it('belongs to Stores while retaining the contextual Character equipment route', () => {
    expect(isMenuPage('conduit-store')).toBe(true);
    expect(isMenuPage('stores')).toBe(true);
    expect(inventoryHub()).not.toContain('data-page="conduit-store"');
    expect(characterHub(starters[0], 'equipment')).toContain('data-page="conduit-store"');
    expect(characterHub(starters[0], 'equipment')).not.toContain('Artifact');
    expect(sanctuaryContext('conduit-store')).toBe('');
    expect(sanctuaryHeader('conduit-store', 0).match(/data-menu-back/g)).toHaveLength(1);
  });
});
