// @vitest-environment jsdom
import { radiantBearerKits } from '../content/combat-kits';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { creatureSaleOffer, emptyAccount } from '../game/account';
import { getStarter, starters } from '../content/starters';
import { characterReleased } from '../content/release-visibility';
import { characterEvolutionCost, characterLevelCost, characterLevelCap } from '../content/progression';
import { materialName } from '../content/dungeon-art';
import { bindCaptureTabs } from './team-devourers';
import { teamScreen as referenceTeam } from './team-screen';
import { createCreatureCopy, capturedProgress, capturedLevelCost, resolveCapturedFighter } from '../game/character-instances';
import { getCreature } from '../content/creatures';
import { statChange } from './stat-change';
import { saleLabel } from './creature-sale';
import { updateCharacterTab, updateEvolutionSelection } from './hub';
import { celebrateUpgrade } from './upgrade-celebration';
import { presentUpgrade } from './upgrade-result';
import { presentReward } from './reward-screen';
import { reducedMotion } from './settings';
import { bindInformation } from './information';
import { archives } from './archives';
import { characterName } from '../content/character-art';
import { phaseZeroStatKeys, statDisplayUnit } from '../content/phase-zero-stats';

vi.mock('./reward-screen', () => ({ presentReward: vi.fn().mockResolvedValue(undefined) }));
vi.mock('./settings', () => ({ reducedMotion: vi.fn(() => false) }));
afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.mocked(reducedMotion).mockReturnValue(false);
  document.body.replaceChildren();
});

describe('reference Team upgrade presentation', () => {
  it('shows the matching element on every bearer plate and preserves it across tab refreshes', () => {
    for (const starter of starters) {
      const account = emptyAccount();
      account.characters[starter.id] = { level: 0, evolution: 1 };
      const host = document.createElement('main');
      host.innerHTML = referenceTeam(account, { view: 'detail', selected: starter.id, element: '', sort: 'level' });
      const element = host.querySelector(`.lk-team-tags .lk-chip[data-accent="${starter.elementId}"]`)!;
      expect(element.textContent).toBe(starter.element);
      expect(host.querySelector('.lk-screen')?.getAttribute('data-accent')).toBe(starter.elementId);
      updateCharacterTab(host, starter, 'upgrade-1', account);
      expect(host.querySelector(`.lk-team-tags .lk-chip[data-accent="${starter.elementId}"]`)).toBe(element);
      expect(host.querySelector('.lk-flavour')?.textContent).toContain(starter.weapon);
    }
  });

  it('shows captured members actual combat-element medals', () => {
    for (const id of ['infusion:heavens:0', 'infusion:abyss:0', 'infusion:roses:2']) {
      const account = emptyAccount();
      const copy = createCreatureCopy(id);
      account.capturedCharacters = [copy];
      account.squad = [copy.instanceId];
      const host = document.createElement('main');
      host.innerHTML = referenceTeam(account, { view: 'capture', selected: 'ember', capture: copy.instanceId, element: '', sort: 'level' });
      const medal = host.querySelector('.lk-team-tags .lk-chip[data-accent]');
      expect(medal?.getAttribute('data-accent')).toBe(getCreature(id).element);
      expect(host.querySelector('.lk-screen')?.getAttribute('data-accent')).toBe(getCreature(id).element);
    }
  });
  it('groups evolution copies with required resources and actions while preserving live selection progress', () => {
    const account = emptyAccount();
    account.characters.rosetta = { level: 60, evolution: 3 };
    account.fractalis = 100000;
    account.materials = { 'rosethorn-uncommon': 100, 'rosethorn-rare': 100 };
    const wrong = createCreatureCopy('infusion:sanctuary:0');
    const first = createCreatureCopy('infusion:roses:2');
    const second = createCreatureCopy('infusion:roses:3');
    const locked = { ...createCreatureCopy('infusion:roses:2'), locked: true };
    account.capturedCharacters = [wrong, first, locked, second];
    const before = structuredClone(account);
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(account, { view: 'detail', selected: 'rosetta', tab: 'upgrade-0', element: '', sort: 'level' });
    const picker = host.querySelector<HTMLElement>('[data-evolution-fodder-set]')!;
    const evolvePanel = picker.closest('[data-team-growth="evolve"]')!;
    expect(evolvePanel.querySelector('.lk-team-costs')).not.toBeNull();
    expect(evolvePanel.querySelector('[data-upgrade="evolve"]')).not.toBeNull();
    expect(picker.querySelector('.lk-info')?.getAttribute('aria-label')).toBe('About Evolution Values');
    expect(host.querySelectorAll('[data-evolution-fodder]')).toHaveLength(3);
    const checkboxes = Array.from(host.querySelectorAll<HTMLInputElement>('[data-evolution-fodder]'));
    expect(checkboxes.map(input => input.dataset.evolutionFodder)).toEqual([
      first.instanceId, second.instanceId, locked.instanceId,
    ]);
    expect(checkboxes.map(input => input.disabled)).toEqual([false, false, true]);
    expect(picker.querySelector('.lk-team-fodder-list')?.textContent).not.toMatch(/Copy \d|Form \d/);
    expect(picker.querySelector('legend')?.textContent).toBe('Elemental-Devourers to consume \u00b7 3 Evolution Value');
    expect(picker.querySelector('p')?.textContent).toContain('Choose copies from [Passion of Crimson Roses]');
    expect(picker.textContent).toContain('Locked');
    expect(picker.textContent).toContain('permanently consumed');
    const button = host.querySelector<HTMLButtonElement>('[data-upgrade="evolve"]')!;
    const meter = host.querySelector<HTMLMeterElement>('[data-fodder-progress]')!;
    expect(button.disabled).toBe(true);
    expect(button.dataset.fodderValueRequired).toBe('3');
    expect(button.dataset.fodderCount).toBeUndefined();
    expect(checkboxes.map(input => input.dataset.fodderValue)).toEqual([
      String(capturedProgress(first).tier + 1), String(capturedProgress(second).tier + 1), String(capturedProgress(locked).tier + 1),
    ]);
    expect(meter.max).toBe(3);
    expect(meter.value).toBe(0);
    checkboxes[0].checked = true;
    updateEvolutionSelection(host);
    expect(button.disabled).toBe(false);
    expect(meter.value).toBe(capturedProgress(first).tier + 1);
    expect(picker.dataset.selectionState).toBe('complete');
    expect(host.querySelector('[data-fodder-status]')?.textContent).toBe(`${capturedProgress(first).tier + 1} / 3 value chosen \u00b7 2 available \u00b7 Ready to evolve`);
    checkboxes[1].checked = true;
    updateEvolutionSelection(host);
    expect(button.disabled).toBe(true);
    expect(picker.dataset.selectionState).toBe('excess');
    expect(host.querySelector('[data-fodder-status]')?.textContent).toContain('Remove extra Elemental-Devourers');
    checkboxes[1].checked = false;
    button.dataset.upgradeBlocked = 'true';
    updateEvolutionSelection(host);
    expect(button.disabled).toBe(true);
    checkboxes[0].checked = false;
    updateEvolutionSelection(host);
    expect(picker.dataset.selectionState).toBe('incomplete');
    expect(meter.value).toBe(0);
    expect(account).toEqual(before);
    expect(() => updateEvolutionSelection(document.createElement('div'))).toThrow('controls are missing');
  });

  it('lists every copy in one named group while retaining selection and protection', () => {
    const account = emptyAccount();
    account.characters.rosetta = { level: 60, evolution: 3 };
    account.fractalis = 100000;
    account.materials = { 'rosethorn-uncommon': 100, 'rosethorn-rare': 100 };
    account.capturedCharacters = [
      createCreatureCopy('infusion:roses:0'),
      createCreatureCopy('infusion:roses:1'),
      { ...createCreatureCopy('infusion:roses:2'), locked: true },
    ];
    const before = structuredClone(account);
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(account, { view: 'detail', selected: 'rosetta', tab: 'upgrade-0', element: '', sort: 'level' });
    document.body.append(host);
    const cards = Array.from(host.querySelectorAll<HTMLElement>('[data-fodder-copy]'));
    const inputs = Array.from(host.querySelectorAll<HTMLInputElement>('[data-evolution-fodder]'));
    const group = host.querySelector<HTMLElement>('.lk-team-fodder-list')!;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Evolution Devourer copies');
    expect(host.querySelector('[data-menu-page-size]')).toBeNull();
    expect(cards.map(card => card.hidden)).toEqual([false, false, false]);
    expect(cards.map(card => card.dataset.rarity)).toEqual(['Common', 'Uncommon', 'Rare']);
    expect(cards.map(card => card.hasAttribute('data-locked'))).toEqual([false, false, true]);
    inputs[0].checked = true;
    inputs[1].checked = true;
    updateEvolutionSelection(host);
    expect(host.querySelector<HTMLButtonElement>('[data-upgrade="evolve"]')!.disabled).toBe(false);
    expect(host.querySelector('[data-fodder-status]')?.textContent).toContain('3 / 3 value chosen');
    expect(inputs[2].disabled).toBe(true);
    expect(inputs.map(input => input.checked)).toEqual([true, true, false]);
    expect(account).toEqual(before);
  });

  it('explains insufficient eligible copies without hiding protected copies', () => {
    const account = emptyAccount();
    account.characters.rosetta = { level: 75, evolution: 4 };
    account.capturedCharacters = [{ ...createCreatureCopy('infusion:roses:3'), locked: true }];
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(account, { view: 'detail', selected: 'rosetta', tab: 'upgrade-0', element: '', sort: 'level' });
    expect(host.querySelector('[data-fodder-need]')?.textContent).toContain('Need 8 more Evolution Value from [Passion of Crimson Roses].');
    expect(host.querySelectorAll('[data-evolution-fodder]:disabled')).toHaveLength(1);
    expect(host.querySelector('.lk-team-fodder-list')?.textContent).toContain('Locked');
    expect(host.querySelector('[data-fodder-status]')?.textContent).toBe('0 / 8 value chosen \u00b7 0 available');
  });
  it.each(['infusion:heavens:0', 'infusion:abyss:3', 'infusion:treasury:2', 'infusion:sanctuary:0', 'infusion:roses:2'])('opens exact per-copy Quick Sell choices for %s without changing ownership', creatureId => {
    const account = emptyAccount();
    account.characters.ember = { level: 0, evolution: 1 };
    account.squad = ['ember'];
    const first = createCreatureCopy(creatureId, getCreature(creatureId).stages[0], 119);
    const locked = { ...first, instanceId: 'capture:00000000-0000-4000-8000-000000000001', locked: true };
    account.capturedCharacters = [first, locked];
    const before = structuredClone(account);
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(account, { view: 'creatures', selected: 'ember', element: '', sort: 'level' });
    document.body.append(host);
    bindInformation(host);
    for (const copy of [first, locked]) {
      const trigger = host.querySelector<HTMLButtonElement>(`[data-information="quick-sale-${copy.instanceId}"]`)!;
      const dialog = document.getElementById(`quick-sale-${copy.instanceId}`) as HTMLDialogElement;
      expect(trigger.textContent).toBe('Sell');
      const offer = creatureSaleOffer(account, copy.instanceId);
      const content = dialog.querySelector('.information-content')!;
      expect(content.textContent).toContain('Sales are permanent.');
      if (offer.options.length < 2) expect(content.querySelectorAll('[data-showcase-item]').length).toBeGreaterThan(0);
      else expect(Array.from(content.querySelectorAll('[data-sale-option]'), button => button.getAttribute('aria-label'))).toEqual(offer.options.map(option => `Sell for ${saleLabel(option)}`));
      dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''));
      dialog.close = vi.fn(() => dialog.removeAttribute('open'));
      trigger.click();
      expect(dialog.showModal).toHaveBeenCalledOnce();
      const actions = dialog.querySelectorAll<HTMLButtonElement>('[data-sell-creature]');
      expect(actions.length).toBeGreaterThan(0);
      for (const button of Array.from(actions)) {
        expect(button.dataset.sellCreature).toBe(copy.instanceId);
        expect(button.disabled).toBe(copy.locked);
      }
      dialog.querySelector<HTMLButtonElement>('[data-close-information]')!.click();
      expect(dialog.close).toHaveBeenCalledOnce();
    }
    expect(account).toEqual(before);
  });
  it.each(['infusion:heavens:0', 'infusion:abyss:3', 'infusion:treasury:2', 'infusion:sanctuary:0', 'infusion:roses:2'])('switches %s panels without replacing its portrait, copy or controls', creatureId => {
    const account = emptyAccount();
    account.characters.ember = { level: 0, evolution: 1 };
    account.squad = ['ember'];
    const copy = createCreatureCopy(creatureId, getCreature(creatureId).stages[0], creatureId === 'infusion:heavens:0' ? 59 : undefined);
    account.capturedCharacters = [copy];
    const before = structuredClone(account);
    const host = document.createElement('div');
    host.innerHTML = referenceTeam(account, { view: 'capture', selected: 'ember', capture: copy.instanceId, element: '', sort: 'level' });
    const changed = vi.fn();
    bindCaptureTabs(host, changed);
    const image = host.querySelector('[data-team-portrait] img');
    const levelButton = host.querySelector('[data-level-capture]');
    const overview = host.querySelector<HTMLElement>('#capture-panel-overview')!;
    const level = host.querySelector<HTMLElement>('#capture-panel-upgrade-1')!;
    expect(overview.hidden).toBe(false);
    expect(level.hidden).toBe(true);
    host.querySelector<HTMLButtonElement>('[data-capture-tab="upgrade-1"]')!.click();
    expect(changed).toHaveBeenLastCalledWith('upgrade-1');
    expect(overview.hidden).toBe(true);
    expect(level.hidden).toBe(false);
    if (capturedProgress(copy).level < 60) {
      expect(level.querySelectorAll('.lk-team-changes > div')).toHaveLength(10);
      expect(level.textContent).toContain(`0 / ${capturedLevelCost(copy).fractalis}`);
      const beforeStats = resolveCapturedFighter(copy).stats;
      const afterStats = resolveCapturedFighter({ ...copy, level: 60 }).stats;
      for (const [index, key] of phaseZeroStatKeys.entries()) {
        const expected = document.createElement('div');
        expected.innerHTML = statChange(beforeStats[key]!, afterStats[key]!, statDisplayUnit(key));
        expect(level.querySelectorAll('.lk-team-changes > div dd')[index].textContent!.replace(/\s/g, '')).toBe(expected.textContent!.replace(/\s/g, ''));
      }
      for (const [id, amount] of Object.entries(capturedLevelCost(copy).materials)) {
        const row = Array.from(level.querySelectorAll('.lk-team-costs li')).find(row => row.querySelector('.lk-team-cost-name')?.textContent === materialName(id));
        expect(row?.querySelector('.lk-team-cost-value')?.textContent).toBe(`0 / ${amount}`);
      }
    } else {
      expect(level.textContent).toContain('Maximum level 60');
      expect(level.querySelector('[data-level-capture]')).toBeNull();
    }
    host.querySelector<HTMLButtonElement>('[data-capture-tab="sale"]')!.click();
    expect(host.querySelector<HTMLElement>('#capture-panel-sale')!.hidden).toBe(false);
    expect(level.hidden).toBe(true);
    expect(host.querySelector('[data-team-portrait] img')).toBe(image);
    expect(host.querySelector('[data-level-capture]')).toBe(levelButton);
    expect(host.querySelector('[data-character-tab="upgrade-0"]')).toBeNull();
    expect(host.querySelector('[data-open-loadout]')).not.toBeNull();
    expect(account).toEqual(before);
  });
  it('switches sub-menus in place and shows exact Radiant ability details inline', () => {
    const account = emptyAccount();
    account.characters.tide = { level: 0, evolution: 1 };
    account.squad = ['tide'];
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(account, { view: 'detail', selected: 'tide', element: '', sort: 'level' });
    document.body.append(host);
    bindInformation(host);
    const plate = host.querySelector('.lk-team-plate');
    const portrait = host.querySelector('[data-team-portrait] img');
    const navigation = host.querySelector('[data-character-tabs]');
    expect(host.querySelector('[data-radiant-flare-active="sparkling"]')?.textContent).toContain(`Costs ${radiantBearerKits.tide.baseCost} Luminosity.`);
    expect(host.querySelector('[data-radiant-flare="sparkling"]')).not.toBeNull();
    expect(host.querySelectorAll('.lk-team-tier[data-locked]')).toHaveLength(2);
    expect(host.querySelector('[data-radiant-passive]')?.textContent).toContain(radiantBearerKits.tide.passive.name);
    expect(host.querySelector('[data-radiant-leader]')?.textContent).toContain(radiantBearerKits.tide.leader);
    expect(host.querySelector('[data-radiant-skill-slot="1"] [data-radiant-kit-text="skill1"]')).not.toBeNull();
    expect(host.textContent).not.toContain('Elemental Gauge');
    expect(host.querySelector('[data-information="bearer-sheet-tide"]')).not.toBeNull();
    updateCharacterTab(host, getStarter('tide'), 'upgrade-1', account);
    expect(host.querySelector('[data-team-growth="level"] [data-max-level]')).not.toBeNull();
    expect(host.querySelector('[data-team-convergence] [data-upgrade="convergence"]')).not.toBeNull();
    expect(host.querySelector('[data-team-kit]')).toBeNull();
    expect(host.querySelector('[data-team-portrait] img')).toBe(portrait);
    updateCharacterTab(host, getStarter('tide'), 'upgrade-0', account);
    expect(host.querySelector('[data-team-growth="evolve"]')).not.toBeNull();
    expect(host.querySelector('.lk-team-plate')).toBe(plate);
    updateCharacterTab(host, getStarter('tide'), 'overview', account);
    expect(host.querySelector('[data-team-growth]')).toBeNull();
    expect(host.querySelector('[data-team-kit]')).not.toBeNull();
    expect(host.querySelector('.lk-team-plate')).toBe(plate);
    expect(host.querySelector('[data-character-tabs]')).toBe(navigation);
    expect(host.querySelector('[data-character-tab="overview"]')?.getAttribute('aria-pressed')).toBe('true');
    const conduits = document.createElement('main');
    conduits.innerHTML = referenceTeam(account, { view: 'conduits', selected: 'tide', element: '', sort: 'level' });
    expect(conduits.querySelectorAll('[data-conduit-slot]')).toHaveLength(8);
    expect(conduits.querySelector('[data-master-equipment]')).not.toBeNull();
    expect(conduits.querySelector('.lk-crumb[data-team-view="detail"]')?.textContent).toBe(getStarter('tide').name);
  });

  it.each(starters)('$name shows exact level and evolution costs for every nonfinal form without changing the account', starter => {
    for (let evolution = 1; evolution <= 5; evolution++) {
      const account = emptyAccount();
      const progress = { level: characterLevelCap(evolution) - 1, evolution };
      account.characters[starter.id] = progress;
      account.squad = [starter.id];
      account.fractalis = Number.MAX_SAFE_INTEGER;
      const before = structuredClone(account);
      for (const [tab, cost] of [
        ['upgrade-1', characterLevelCost(starter.id, progress)],
        ['upgrade-0', characterEvolutionCost(starter.id, progress)],
      ] as const) {
        const host = document.createElement('div');
        host.innerHTML = referenceTeam(account, { view: 'detail', selected: starter.id, element: '', sort: 'level', tab });
        const growth = host.querySelector(`[data-team-growth="${tab === 'upgrade-0' ? 'evolve' : 'level'}"]`)!;
        const resources = growth.querySelector('.lk-team-costs')!;
        expect(resources.textContent).toContain(`${Number.MAX_SAFE_INTEGER} / ${cost.fractalis}`);
        for (const [id, amount] of Object.entries(cost.materials)) {
          const row = Array.from(resources.querySelectorAll('li')).find(row => row.querySelector('.lk-team-cost-name')?.textContent === materialName(id));
          expect(row?.querySelector('.lk-team-cost-value')?.textContent).toBe(`0 / ${amount}`);
          expect(row?.getAttribute('data-tone')).toBe('loss');
        }
        const statRows = characterReleased(starter.id) ? 4 : 0;
        expect(growth.querySelectorAll('.lk-team-changes > div')).toHaveLength(statRows);
        expect(growth.querySelector('.lk-team-step')).not.toBeNull();
        expect(host.querySelectorAll('[data-portrait-stats] .lk-stat').length).toBe(statRows);
        expect(host.querySelector('.upgrade-progress')).toBeNull();
        expect(growth.querySelector(`.lk-team-actions [data-upgrade="${tab === 'upgrade-0' ? 'evolve' : 'level'}"]`)).not.toBeNull();
      }
      expect(account).toEqual(before);
    }
  });
  it.each(starters.filter(starter => characterReleased(starter.id)))('$name uses the Collections silhouette treatment and actual next form', { timeout: 90_000 }, starter => {
    const account = emptyAccount();
    account.characters[starter.id] = { level: 0, evolution: 1 };
    account.squad = [starter.id];
    const collection = document.createElement('div');
    collection.innerHTML = archives(account);
    for (let evolution = 1; evolution <= 5; evolution++) {
      account.characters[starter.id] = { level: characterLevelCap(evolution), evolution };
      const host = document.createElement('div');
      host.innerHTML = referenceTeam(account, { view: 'detail', selected: starter.id, element: '', sort: 'level', tab: 'upgrade-0' });
      const silhouette = host.querySelector('.lk-team-next img');
      const archived = collection.querySelector(`[data-archive-character="${starter.id}"][data-form="${evolution + 1}"] .unreached-character-art img`);
      expect(archived).not.toBeNull();
      expect(silhouette?.getAttribute('src')).toBe(archived?.getAttribute('src'));
      expect(silhouette?.getAttribute('data-mirrored')).toBe(archived?.getAttribute('data-mirrored'));
      expect(host.querySelector('[data-team-growth="evolve"]')?.textContent).toContain(characterName(starter.id, evolution + 1));
    }
  });
  it.each(['level', 'evolve'] as const)('plays %s celebration and then the saved stat reveal on the real Team markup', async kind => {
    vi.useFakeTimers();
    const before = emptyAccount();
    before.characters.ember = { level: kind === 'level' ? 12 : 30, evolution: 1 };
    before.squad = ['ember'];
    const after = structuredClone(before);
    after.characters.ember = kind === 'level' ? { level: 13, evolution: 1 } : { level: 30, evolution: 2 };
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(before, { view: 'detail', selected: 'ember', element: '', sort: 'level' });
    document.body.append(host);
    expect(host.querySelector('.character-hub')).toBeNull();
    const portrait = host.querySelector('[data-team-portrait] .lk-team-portrait')!;
    const image = portrait.querySelector('img');
    updateCharacterTab(host, getStarter('ember'), 'overview', after);
    expect(portrait.querySelector('img')).toBe(image);
    expect(host.querySelector('.lk-title')?.textContent).toBe(characterName('ember', after.characters.ember.evolution));
    expect(host.querySelector('[data-reference-level]')?.textContent).toMatch(new RegExp(`^${after.characters.ember.level} / `));
    expect(host.querySelectorAll('[data-reference-pips] i[data-filled]')).toHaveLength(after.characters.ember.evolution);
    expect(host.querySelector('[data-team-detail-view]')?.getAttribute('data-character-view')).toBe('overview');
    celebrateUpgrade(host, getStarter('ember'), kind, after.characters.ember);
    expect(portrait.classList.contains(`celebrating-${kind}`)).toBe(true);
    expect(portrait.querySelector('.upgrade-aura-ring')).not.toBeNull();
    expect(portrait.querySelectorAll('.upgrade-spark')).toHaveLength(kind === 'level' ? 6 : 12);
    await presentUpgrade(before, after, 'ember', kind);
    expect(presentReward).toHaveBeenCalledOnce();
    const reveal = vi.mocked(presentReward).mock.calls[0][0];
    expect(reveal.details).toContain('Stat changes');
    expect(reveal.art).toContain('upgrade-result-portrait');
    vi.runAllTimers();
    expect(portrait.querySelector('.upgrade-celebration')).toBeNull();
    expect(portrait.classList.contains(`celebrating-${kind}`)).toBe(false);
  });

  it('keeps reduced-motion feedback on the reference portrait', () => {
    vi.useFakeTimers();
    vi.mocked(reducedMotion).mockReturnValue(true);
    const account = emptyAccount();
    account.characters.ember = { level: 1, evolution: 1 };
    account.squad = ['ember'];
    const host = document.createElement('main');
    host.innerHTML = referenceTeam(account, { view: 'detail', selected: 'ember', element: '', sort: 'level' });
    celebrateUpgrade(host, getStarter('ember'), 'level', account.characters.ember);
    expect(host.querySelector('.celebration-reduced')?.textContent).toContain('Level up');
    vi.runAllTimers();
  });
});
