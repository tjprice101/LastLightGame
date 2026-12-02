// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { archives, bindArchives } from './archives';
import { bindSelectionPanels } from './selection-panel';
import { bindInformation } from './information';
import { bindCreatureGlossary } from './creature-glossary';
import { emptyAccount } from '../game/account';
import { machineComponentDrop } from '../content/mechanical-components';
import { conduits, getConduit } from '../content/conduits';
import { masterConduits as allMasters } from '../content/master-conduits';
import { characterReleased } from '../content/release-visibility';
const masterConduits = allMasters.filter(master => characterReleased(master.character));

let disposeSelection: (() => void) | undefined;
afterEach(() => {
  disposeSelection?.();
  disposeSelection = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function fixture(prepare?: (account: ReturnType<typeof emptyAccount>) => void) {
  const account = emptyAccount();
  account.characters.ember = { level: 30, evolution: 1 };
  account.creatures['infusion:machines:0'] = { defeated: true };
  prepare?.(account);
  const before = structuredClone(account);
  const host = document.createElement('main');
  host.className = 'sanctuary-content';
  host.innerHTML = archives(account);
  document.body.append(host);
  const mockDialog = (dialog: HTMLDialogElement) => {
    dialog.showModal = vi.fn(() => { dialog.open = true; });
    dialog.close = vi.fn(() => {
      dialog.open = false;
      dialog.dispatchEvent(new Event('close'));
    });
  };
  host.querySelectorAll<HTMLDialogElement>('dialog').forEach(mockDialog);
  bindArchives(host);
  bindCreatureGlossary(host);
  bindInformation(host);
  disposeSelection = bindSelectionPanels(host);
  const selectionModal = document.querySelector<HTMLDialogElement>('.selection-modal');
  if (selectionModal) mockDialog(selectionModal);
  const select = (name: string, value: string) => {
    const control = host.querySelector<HTMLSelectElement>(`[data-character-filter="${name}"]`)!;
    control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const visible = () => Array.from(host.querySelectorAll<HTMLElement>('[data-archive-character]')).filter(card => !card.hidden);
  return { host, account, before, select, visible };
}

// Renders every gallery card; under a full parallel run one case took 41 s (N10 S5), alone it is far quicker.
describe('Collections controls', { timeout: 120_000 }, () => {
  it('shows every card of all three galleries in one grid and narrows it when a filter changes', () => {
    const host = document.createElement('main');
    host.innerHTML = archives(emptyAccount());
    bindArchives(host);
    bindCreatureGlossary(host);
    for (const id of ['characters', 'conduits', 'creatures']) {
      const panel = host.querySelector<HTMLElement>(`#archive-${id}`)!;
      const cards = () => panel.querySelectorAll('.lk-col-card');
      const visible = () => panel.querySelectorAll('.lk-col-card:not([hidden])').length;
      expect(panel.querySelector('[data-menu-page]')).toBeNull();
      expect(visible()).toBe(cards().length);
      const filter = panel.querySelector<HTMLSelectElement>(id === 'characters' ? '[data-character-filter="element"]'
        : id === 'conduits' ? '[data-conduit-filter="rarity"]' : '#glossary-area')!;
      filter.value = id === 'characters' ? 'infernic' : id === 'conduits' ? 'Master' : 'Awaken the Machines';
      filter.dispatchEvent(new Event('change'));
      expect(visible()).toBeGreaterThan(0);
      expect(visible()).toBeLessThan(cards().length);
    }
  });
  it('combines all five filters, reports empty matches and resets the visible selection labels', () => {
    const f = fixture();
    f.select('element', 'infernic');
    f.select('rarity', 'Common');
    f.select('ownership', 'owned');
    f.select('discovery', 'revealed');
    f.select('stars', '5');
    expect(f.visible()).toHaveLength(1);
    expect(f.visible()[0].dataset.archiveCharacter).toBe('ember');
    expect(f.host.querySelector('[data-character-filter-result]')?.textContent).toBe('1 / 192 forms shown');
    f.select('discovery', 'locked');
    expect(f.visible()).toHaveLength(0);
    expect(f.host.querySelector('[data-character-filter-result]')?.textContent).toBe('No forms match these filters.');
    f.host.querySelector<HTMLButtonElement>('[data-reset-character-filters]')!.click();
    expect(f.visible()).toHaveLength(192);
    expect(Array.from(f.host.querySelectorAll<HTMLSelectElement>('#archive-characters [data-character-filter]')).map(select => select.selectedOptions[0].textContent))
      .toEqual(['All elements', 'All rarities', 'All characters', 'All forms', 'All stars']);
    expect(f.account).toEqual(f.before);
  });

  it('changes filters through native selects, retaining card DOM and gallery state', () => {
    const f = fixture();
    const card = f.host.querySelector('[data-archive-character="ember"]');
    expect(f.host.querySelectorAll('[data-character-filter]:not([data-native-select])')).toHaveLength(0);
    f.select('element', 'infernic');
    expect(f.visible()).toHaveLength(30);
    for (const gallery of ['conduits', 'creatures', 'characters']) {
      f.host.querySelector<HTMLButtonElement>(`[data-archive-gallery="${gallery}"]`)!.click();
      const panels = Array.from(f.host.querySelectorAll<HTMLElement>('[data-archive-panel]'));
      expect(panels.filter(panel => !panel.hidden).map(panel => panel.id)).toEqual([`archive-${gallery}`]);
      expect(f.host.querySelector(`[data-archive-gallery="${gallery}"]`)?.getAttribute('aria-pressed')).toBe('true');
      expect(document.activeElement?.id).toBe(`archive-${gallery}-heading`);
    }
    expect(f.visible()).toHaveLength(30);
    expect(f.host.querySelector('[data-archive-character="ember"]')).toBe(card);
    expect(f.account).toEqual(f.before);
  });

  it('opens combat kits, Conduit details and Information with native dialog close controls', () => {
    const f = fixture();
    for (const id of ['archive-kit-ember-1', 'archive-conduit-vigil-core', 'collections-information']) {
      f.host.querySelector<HTMLButtonElement>(`[data-information="${id}"]`)!.click();
      const dialog = f.host.querySelector<HTMLDialogElement>(`#${id}`)!;
      expect(dialog.open).toBe(true);
      dialog.querySelector<HTMLButtonElement>('[data-close-information]')!.click();
      expect(dialog.open).toBe(false);
    }
    expect(f.account).toEqual(f.before);
  });

  it('filters enemy discoveries and updates loot for the selected real stage', () => {
    const f = fixture();
    f.host.querySelector<HTMLButtonElement>('[data-archive-gallery="creatures"]')!.click();
    const activity = f.host.querySelector<HTMLSelectElement>('#glossary-area')!;
    activity.value = 'Awaken the Machines';
    activity.dispatchEvent(new Event('change', { bubbles: true }));
    const cards = Array.from(f.host.querySelectorAll<HTMLElement>('[data-creature]'));
    expect(cards.filter(card => !card.hidden)).toHaveLength(6);
    expect(cards.filter(card => !card.hidden).every(card => card.dataset.area === activity.value)).toBe(true);
    const stage = f.host.querySelector<HTMLSelectElement>('[data-loot-stage="infusion:machines:0"]')!;
    stage.value = '5';
    stage.dispatchEvent(new Event('change', { bubbles: true }));
    const loot = stage.closest('[data-creature]')!.querySelector('.glossary-loot')!;
    expect(loot.textContent).toContain('Stage 5');
    const quantity = machineComponentDrop(5).minimum;
    expect(loot.innerHTML).toContain(`<td>${quantity}-${quantity}</td><td>100%</td>`);
    activity.value = '';
    activity.dispatchEvent(new Event('change', { bubbles: true }));
    expect(cards.every(card => !card.hidden)).toBe(true);
    expect(f.account).toEqual(f.before);
  });

  it('searches Conduits by name, effect, ability term and lore, combined with rarity and ownership', () => {
    const f = fixture(account => { account.conduits = { 'bastion-lock': 1 }; });
    const search = f.host.querySelector<HTMLInputElement>('[data-conduit-search]')!;
    const scope = f.host.querySelector<HTMLSelectElement>('[data-conduit-search-scope]')!;
    const all = () => Array.from(f.host.querySelectorAll<HTMLElement>('[data-archive-conduit], [data-archive-master]'));
    const shown = () => all().filter(card => !card.hidden);
    const result = () => f.host.querySelector('[data-conduit-filter-result]')?.textContent;
    const type = (value: string) => { search.value = value; search.dispatchEvent(new Event('input')); };
    const choose = (control: HTMLSelectElement, value: string) => { control.value = value; control.dispatchEvent(new Event('change', { bubbles: true })); };
    const total = conduits.filter(entry => entry.rarity !== 'Calamitic').length + masterConduits.length;
    expect(all()).toHaveLength(total);
    expect(result()).toBe(`${total} / ${total} Conduits shown`);

    const vigil = getConduit('vigil-core');
    type(vigil.name.toUpperCase());
    choose(scope, 'name');
    expect(shown().map(card => card.dataset.archiveConduit)).toEqual(['vigil-core']);

    type('Convergent Light');
    choose(scope, 'ability');
    const flares = shown();
    expect(flares.length).toBeGreaterThan(0);
    expect(flares.every(card => /convergent light/i.test(card.textContent ?? ''))).toBe(true);
    choose(scope, 'effect');
    expect(shown().length).toBeGreaterThanOrEqual(flares.length);

    const lore = vigil.lore.split(/\s+/).slice(0, 3).join(' ');
    type(lore);
    choose(scope, 'lore');
    expect(shown().map(card => card.dataset.archiveConduit)).toContain('vigil-core');
    choose(scope, 'name');
    expect(shown().map(card => card.dataset.archiveConduit)).not.toContain('vigil-core');

    type('');
    choose(scope, 'all');
    choose(f.host.querySelector<HTMLSelectElement>('[data-conduit-filter="ownership"]')!, 'owned');
    expect(shown().map(card => card.dataset.archiveConduit)).toEqual(['bastion-lock']);
    choose(f.host.querySelector<HTMLSelectElement>('[data-conduit-filter="rarity"]')!, 'Master');
    expect(shown()).toHaveLength(0);
    expect(result()).toBe('No Conduits match these filters.');
    choose(f.host.querySelector<HTMLSelectElement>('[data-conduit-filter="ownership"]')!, '');
    expect(shown()).toHaveLength(masterConduits.length);
    expect(shown().every(card => card.dataset.archiveMaster)).toBe(true);

    type('zzzz-no-match');
    f.host.querySelector<HTMLButtonElement>('[data-reset-conduit-filters]')!.click();
    expect(search.value).toBe('');
    expect(scope.value).toBe('all');
    expect(shown()).toHaveLength(total);
    expect(f.account).toEqual(f.before);
  }, 180_000);

  it('lists only Element-Bearer forms, never captured Elemental-Devourers', () => {
    const f = fixture();
    expect(f.host.querySelector('[data-archive-character^="infusion:"]')).toBeNull();
    expect(f.host.querySelector('[data-archive-character="ember"] [data-archive-art]')?.classList.contains('unreached-character-art')).toBe(false);
    expect(f.host.querySelector('[data-archive-character="ember"][data-form="2"] [data-archive-art]')?.classList.contains('unreached-character-art')).toBe(true);
  });
});
