// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { emptyAccount } from '../game/account';
import { dungeonEncounter } from '../content/dungeons';
import { elementalDungeonRules } from '../content/activities';
import { bindEnemyStrength } from './enemy-strength';
import { bindPlayNavigation, playHash, playRouteFromHash, playScreen, playSceneElement } from './play-screen';

function owned() {
  const account = emptyAccount();
  account.characters.ember = { level: 105, evolution: 6 };
  account.dungeonStages.infernic = 12;
  return account;
}

const route = (hash: string) => playRouteFromHash(hash);

afterEach(() => {
  document.body.innerHTML = '';
  history.replaceState(null, '', '/');
});

describe('Play as one flow on the interface kit (D-498 N5)', () => {
  it('reads and writes routes, falling back to the overview', () => {
    expect(route('#gameplay-dungeons')).toEqual({ category: 'dungeons', activity: null });
    expect(route('#gameplay-dungeons/infernic')).toEqual({ category: 'dungeons', activity: 'infernic' });
    expect(route('#gameplay-nowhere')).toEqual({ category: null, activity: null });
    expect(route('')).toEqual({ category: null, activity: null });
    expect(playHash({ category: 'war', activity: 'nerithe' })).toBe('#gameplay-war/nerithe');
    expect(playHash({ category: null, activity: null })).toBe('#gameplay');
  });

  it('opens on one card per category, without writing to the account', () => {
    const account = owned();
    const before = structuredClone(account);
    document.body.innerHTML = playScreen(account, { route: route('#gameplay') });
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('h1')!.textContent).toBe('Play');
    const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-play-overview] [data-play-category]'));
    expect(cards.map(card => card.dataset.playCategory)).toEqual(['story', 'adventure', 'dungeons', 'infusion', 'currency', 'machines', 'oblivion', 'war', 'events']);
    expect(cards.find(card => card.dataset.playCategory === 'dungeons')!.textContent).toContain('of 6 open');
    expect(document.querySelector('.lk-crumbs')).toBeNull();
    expect(playSceneElement(document)).toBeNull();
    expect(account).toEqual(before);
  });

  it('lists a category as activity cards with each one\'s standing', () => {
    document.body.innerHTML = playScreen(owned(), { route: route('#gameplay-dungeons') });
    expect(document.querySelector('h1')!.textContent).toBe('Elemental dungeons');
    const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-play-list="dungeons"] [data-play-route]'));
    expect(cards).toHaveLength(6);
    expect(cards[0].dataset.playRoute).toBe('#gameplay-dungeons/infernic');
    expect(cards[0].textContent).toContain(`Stage 12 / ${elementalDungeonRules.stages} · Lv.${dungeonEncounter('infernic', 12).level}`);
    expect(document.querySelector('.lk-crumbs [data-play-route="#gameplay"]')).not.toBeNull();
  });

  it('opens one activity with its Enter, its element and the way back', () => {
    document.body.innerHTML = playScreen(owned(), { route: route('#gameplay-dungeons/infernic') });
    expect(document.querySelector('h1')!.textContent).toBe('Flaming Depths');
    expect(document.querySelectorAll('[data-play-activity]')).toHaveLength(1);
    expect(document.querySelector('[data-dungeon-stage="infernic"] option[selected]')!.textContent).toBe(`12 · Lv.${dungeonEncounter('infernic', 12).level}`);
    expect(document.querySelector('[data-dungeon="infernic"]')!.hasAttribute('disabled')).toBe(false);
    expect(document.querySelector('[data-dungeon="infernic"]')!.hasAttribute('data-lk-fx')).toBe(true);
    expect(Array.from(document.querySelectorAll<HTMLAnchorElement>('.lk-crumbs a')).map(link => link.dataset.playRoute)).toEqual(['#gameplay', '#gameplay-dungeons']);
    expect(playSceneElement(document)).toBe('infernic');
  });

  it('opens single-activity categories straight into the activity', () => {
    document.body.innerHTML = playScreen(owned(), { route: route('#gameplay-machines') });
    expect(document.querySelector('h1')!.textContent).toBe('Awaken the Machines');
    expect(document.querySelector('[data-infusion="machines"]')).not.toBeNull();
    expect(document.querySelector('[data-information="machine-loot-focus"]')).not.toBeNull();
    expect(document.querySelector('dialog#machine-loot-focus')).not.toBeNull();
    expect(Array.from(document.querySelectorAll<HTMLAnchorElement>('.lk-crumbs a')).map(link => link.dataset.playRoute)).toEqual(['#gameplay']);
  });

  it('builds Oblivion and War on the kit with their entry hooks', () => {
    document.body.innerHTML = playScreen(owned(), { route: route('#gameplay-oblivion') });
    expect(document.querySelector('[data-oblivion-stage]')).not.toBeNull();
    expect(document.querySelector<HTMLButtonElement>('[data-oblivion]')!.disabled).toBe(true);
    expect(document.querySelector('.lk-play-hint')!.textContent).toBe('Own any Calamitic Element-Bearer.');
    document.body.innerHTML = playScreen(owned(), { route: route('#gameplay-war/nerithe') });
    expect(document.querySelector('[data-war-stage="nerithe"]')).not.toBeNull();
    expect(document.querySelector<HTMLButtonElement>('[data-war="nerithe"]')!.disabled).toBe(false);
    expect(document.querySelector('.lk-legacy-embed')).toBeNull();
  });

  it('opens Story as the world map, then one region with its stages and Enter (N5b)', () => {
    const account = owned();
    account.storyCompleted = 25;
    const before = structuredClone(account);
    document.body.innerHTML = playScreen(account, { route: route('#gameplay-story') });
    expect(document.querySelector('.lk-legacy-embed')).toBeNull();
    expect(document.querySelector('h1')!.textContent).toBe('Story');
    expect(document.querySelectorAll('.lk-crumb')).toHaveLength(1);
    expect(document.querySelectorAll('[data-story-map] .lk-story-region')).toHaveLength(6);
    // Continue and the current region both lead to region 2, where the next stage (26) is.
    expect(document.querySelector<HTMLElement>('[data-story-continue]')!.dataset.playRoute).toBe('#gameplay-story/glasswater-reach');
    expect(document.querySelector('.lk-story-region[aria-current="step"]')!.getAttribute('href')).toBe('#gameplay-story/glasswater-reach');
    expect(playSceneElement(document)).toBeNull();

    document.body.innerHTML = playScreen(account, { route: route('#gameplay-story/glasswater-reach') });
    expect(document.querySelector('h1')!.textContent).toBe('Glasswater Reach');
    expect(Array.from(document.querySelectorAll('.lk-crumb'), crumb => crumb.textContent)).toEqual(['Play', 'Story']);
    expect(playSceneElement(document)).toBe('oceanic');
    expect(document.querySelectorAll('[data-story-select]')).toHaveLength(20);
    expect(document.querySelector('[data-story-select="26"]')!.getAttribute('aria-current')).toBe('step');
    expect(document.querySelector<HTMLButtonElement>('[data-story-select="27"]')!.disabled).toBe(true);
    const shown = document.querySelectorAll('[data-story-detail]:not([hidden])');
    expect(shown).toHaveLength(1);
    expect(shown[0].querySelector<HTMLButtonElement>('[data-story-stage="26"]')!.disabled).toBe(false);
    expect(shown[0].querySelector('[data-enemy-strength="kit"]')).not.toBeNull();
    expect(document.querySelector('[data-stage-loot="story"][data-stage-loot-stage="26"]')).not.toBeNull();
    // An unknown region falls back to the map.
    document.body.innerHTML = playScreen(account, { route: route('#gameplay-story/nowhere') });
    expect(document.querySelector('[data-story-map]')).not.toBeNull();
    expect(account).toEqual(before);
  });

  it('shows the actual unlock reason and a locked Enter for an unmet requirement', () => {
    document.body.innerHTML = playScreen(emptyAccount(), { route: route('#gameplay-infusion/heavens') });
    const enter = document.querySelector('.lk-play-enter')!;
    expect(enter.querySelector('[data-infusion="heavens"]')!.hasAttribute('disabled')).toBe(true);
    expect(enter.querySelector('.lk-play-hint')!.textContent).toMatch(/^Requires .+\. Your highest: Lv\.0\.$/);
  });

  it('moves through Play by its links and marks the new view as arriving', () => {
    document.body.innerHTML = playScreen(owned(), { route: route('#gameplay') });
    const navigate = vi.fn((hash: string) => {
      history.replaceState(null, '', hash);
      document.body.innerHTML = playScreen(owned(), { route: route(location.hash) });
    });
    bindPlayNavigation(document.body, navigate);
    document.querySelector<HTMLAnchorElement>('[data-play-category="currency"]')!.click();
    expect(navigate).toHaveBeenCalledWith('#gameplay-currency');
    expect(document.querySelector('h1')!.textContent).toBe('Currency farms');
    expect(document.querySelector('.lk-screen')!.hasAttribute('data-arrive')).toBe(true);
  });

  it('updates the kit enemy strength when the stage changes', () => {
    document.body.innerHTML = playScreen(owned(), { route: route('#gameplay-dungeons/infernic') });
    bindEnemyStrength(document.body);
    const stage = document.querySelector<HTMLSelectElement>('[data-dungeon-stage="infernic"]')!;
    stage.value = '1';
    stage.dispatchEvent(new Event('change'));
    const strength = stage.closest('[data-difficulty-panel]')!.querySelector('[data-enemy-strength="kit"]')!;
    expect(strength.querySelector('.lk-strength-head')!.textContent).toBe(`Lv.${dungeonEncounter('infernic', 1).level} · Standard enemy`);
  });

  it('loads its stylesheet after the kit and before the legacy bridge', () => {
    const main = readFileSync(join(process.cwd(), 'src', 'main.ts'), 'utf8');
    expect(main.indexOf("import './ui-kit/screens/play.css'")).toBeGreaterThan(main.indexOf("import './ui-kit/screens/home.css'"));
    expect(main.indexOf("import './ui-kit/screens/play.css'")).toBeLessThan(main.indexOf("import './ui-kit/legacy-host.css'"));
  });
});
