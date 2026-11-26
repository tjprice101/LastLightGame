// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { calamiticConduits, calamiticLockMessage } from '../content/calamitic-conduits';
import { getConduit } from '../content/conduits';
import { emptyAccount, type Account } from '../game/account';
import { conduitStore, updateConduitStore, conduitDetails, conduitIcon } from './conduit-store';
import { onlineStores } from './stores-screen';
import { inventoryView } from './inventory';
import { archives } from './archives';
import { conduitUpgradeMenu } from './conduit-upgrade';
import { calamityLoot, calamityOpeningReward } from './calamity';
import { rollCalamityChest } from '../content/calamity';
import { conduitStatuses } from './conduit-status';
import { currencyIcon, currencyArt } from './currency-icon';
import { currencyArtRevisions } from '../content/currency-art-revisions';
import { conduitArtRevisions } from '../content/conduit-art-revisions';

afterEach(() => { document.body.replaceChildren(); });
const first = calamiticConduits[0].id;
function unlocked(): Account {
  return { ...emptyAccount(), calamityClears: { oceanic: 1 }, calamiticTokens: 100 };
}
function render(html: string): HTMLDivElement {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  return host;
}

describe('Calamitic market and shared surfaces', () => {
  it('always exposes the market destination, but reveals only the exact locked message', () => {
    for (const tab of ['materials', 'cosmetics'] as const)
      expect(onlineStores(emptyAccount(), null, tab)).toContain('data-market-calamitic');
    for (const account of [null, emptyAccount(), { ...emptyAccount(), normalFinalClears: { machines: true } }]) {
      const before = structuredClone(account);
      const host = render(conduitStore(account, first, 'Calamitic'));
      const lock = host.querySelector('.lk-store-lock > p')!;
      expect(lock.textContent).toBe(calamiticLockMessage);
      expect(host.querySelectorAll('[data-buy-conduit], [data-store-conduit], dialog')).toHaveLength(0);
      expect(host.querySelectorAll('img')).toHaveLength(0);
      expect(host.textContent).not.toMatch(/beat|defeat|unlock|EX\+|Tokens|100|Artwork pending/i);
      for (const design of calamiticConduits) expect(host.textContent).not.toContain(design.name);
      expect(account).toEqual(before);
      host.remove();
    }
  });

  it('shows all fourteen universal creations with installed art after any recorded EX clear and prevents duplicate purchases', () => {
    const account = unlocked();
    const host = render(conduitStore(account, first, 'Calamitic'));
    expect(host.querySelectorAll('[data-store-conduit]')).toHaveLength(14);
    expect(host.textContent).toContain('Universal');
    expect(host.textContent!.replace(/\s+/g, ' ')).toContain('100 Calamitic Tokens');
    expect(host.querySelector<HTMLButtonElement>('[data-buy-conduit]')!.disabled).toBe(false);
    expect(calamiticConduits.filter(design => 'art' in design && design.art === null)).toHaveLength(0);
    for (const design of calamiticConduits) {
      const live = getConduit(design.id);
      if (live.art) expect(host.querySelector(`img[src*="${design.id}.png?v=${conduitArtRevisions[design.id]}"]`)).not.toBeNull();
      else {
        expect(conduitIcon(design.id)).toContain('Artwork pending');
        expect(conduitIcon(design.id)).not.toContain('src=');
      }
    }
    expect(host.querySelector(`img[src="${currencyArt('calamitic-tokens')}"]`)).not.toBeNull();
    updateConduitStore(host, { ...account, calamiticTokens: 0, conduits: { [first]: 1 } }, first, 'Calamitic');
    expect(host.querySelector<HTMLButtonElement>('[data-buy-conduit]')!.disabled).toBe(true);
    expect(host.querySelector('[data-buy-conduit]')!.textContent).toBe('Owned');
    expect(host.querySelector('[data-store-detail]')!.textContent!.replace(/\s+/g, ' ')).toContain('You have0 Calamitic Tokens');
    expect(host.textContent).not.toContain('Not enough Calamitic Tokens.');
  });

  it('updates locked/ordinary/Calamitic modes without exposing stale products or losing the selector', () => {
    const host = render(conduitStore(emptyAccount()));
    expect(host.querySelectorAll('[data-store-conduit]')).toHaveLength(10);
    updateConduitStore(host, emptyAccount(), first, 'Calamitic');
    expect(host.querySelectorAll('[data-store-conduit]')).toHaveLength(0);
    expect(host.querySelector('.lk-store-lock > p')!.textContent).toBe(calamiticLockMessage);
    updateConduitStore(host, unlocked(), first, 'Calamitic');
    expect(host.querySelectorAll('[data-store-conduit]')).toHaveLength(14);
    updateConduitStore(host, unlocked());
    expect(host.querySelectorAll('[data-store-conduit]')).toHaveLength(10);
    expect(host.querySelector('[data-store-rarity="Calamitic"]')).not.toBeNull();
  });

  it('carries the real currency, rarity, costs and acquisition into Inventory, Collections and Upgrade', () => {
    const account = { ...unlocked(), conduits: { [first]: 1 } };
    const inventory = render(inventoryView(account));
    expect(Array.from(inventory.querySelectorAll('[data-inventory-wallet] .lk-stat')).find(entry => entry.textContent?.includes('Calamitic Tokens'))!.textContent).toContain('100');
    expect(inventory.querySelector('option[value="Calamitic"]')).not.toBeNull();
    const upgrade = render(conduitUpgradeMenu(account, first));
    expect(upgrade.querySelector('[data-upgrade-rarity] option:last-child')?.textContent).toBe('Calamitic');
    expect(upgrade.textContent).toContain('10000 / 20000 / 40000 / 70000 / 100000');
    expect(render(conduitDetails(first)).textContent).toContain("Rise's Conduit Store");
    expect(conduitDetails(first)).not.toContain('Awaken the Machines drop');
    expect(conduitIcon(first)).toContain(`${first}.png?v=${conduitArtRevisions[first]}`);
    expect(archives(emptyAccount(), 'conduits')).not.toContain(first);
    expect(archives(account, 'conduits')).toContain(first);
    expect(currencyIcon('calamitic-tokens')).toContain('<img');
    expect(currencyArt('calamitic-tokens')).toBe(`${import.meta.env.BASE_URL}assets/currencies/calamitic-tokens.png?v=${currencyArtRevisions['calamitic-tokens']}`);
    expect(inventory.innerHTML).toContain(currencyArt('calamitic-tokens'));
  });

  it('shows exact tokens in every tier preview and in the saved opening receipt', () => {
    for (const [tier, tokens] of [[1, 1], [2, 3], [3, 8]] as const) {
      const preview = render(calamityLoot('machines', tier));
      const row = Array.from(preview.querySelectorAll('li')).find(row => row.textContent?.includes('Calamitic Tokens'));
      expect(row?.querySelector('strong')?.textContent).toBe(String(tokens));
      expect(row?.querySelector('img')?.getAttribute('src')).toBe(currencyArt('calamitic-tokens'));
      const reward = rollCalamityChest('machines', tier, () => 0);
      expect(calamityOpeningReward(`calamity:machines:${tier}`, reward).art).toContain(`${tokens} Calamitic Tokens`);
      expect(calamityOpeningReward(`calamity:machines:${tier}`, reward).art).toContain(currencyArt('calamitic-tokens'));
    }
  });

  it('reports actual resources and owed turns with no invented status icon URLs', () => {
    const html = conduitStatuses({ numbers: { calamiticOrrery: 123, calamiticDebt: 80, calamiticDebtDue: 3,
      calamiticThroneArmed: 2, calamiticThroneSkip: 3, calamiticEquation: 5 }, owners: {} }, 2);
    expect(html).toContain('123 force');
    expect(html).toContain('80 HP');
    expect(html).toContain('enemy phase 3');
    expect(html).toContain('player turn 3');
    expect(html).toContain('2 / 3 different actions');
    expect(html).not.toContain('<img');
  });
});
