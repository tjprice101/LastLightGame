// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { emptyAccount } from '../game/account';
import { dungeonEncounter } from '../content/dungeons';
import { bindEnemyStrength } from './enemy-strength';
import { bindPlayNavigation, playCategoryFromHash, playScreen } from './play-screen';

function owned() {
  const account = emptyAccount();
  account.characters.ember = { level: 105, evolution: 6 };
  account.dungeonStages.infernic = 12;
  return account;
}

afterEach(() => {
  document.body.innerHTML = '';
  history.replaceState(null, '', '/');
});

describe('Play on the interface kit (D-497 G1b)', () => {
  it('reads the category from the hash and falls back to Story', () => {
    expect(playCategoryFromHash('#gameplay-dungeons')).toBe('dungeons');
    expect(playCategoryFromHash('#gameplay-nowhere')).toBe('story');
    expect(playCategoryFromHash('')).toBe('story');
  });

  it('renders one kit screen with the rail, and only the selected category', () => {
    const account = owned();
    const before = structuredClone(account);
    document.body.innerHTML = playScreen(account, { category: 'dungeons' });
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelectorAll('[data-play-category]')).toHaveLength(9);
    expect(document.querySelector('[data-play-category][aria-current="true"]')!.getAttribute('data-play-category')).toBe('dungeons');
    expect(document.querySelectorAll('[data-play-group]')).toHaveLength(1);
    expect(document.querySelector('.lk-legacy-embed .gameplay-hub')).toBeNull();
    expect(document.querySelectorAll('[data-play-activity]')).toHaveLength(6);
    expect(document.querySelectorAll('[data-play-activity]:not([hidden])')).toHaveLength(1);
    expect(document.querySelector('[data-dungeon-stage="infernic"] option[selected]')!.textContent).toBe(`12 · Lv.${dungeonEncounter('infernic', 12).level}`);
    expect(document.querySelector('[data-dungeon="infernic"]')!.hasAttribute('disabled')).toBe(false);
    expect(account).toEqual(before);
  });

  it('keeps not-yet-rebuilt categories in a legacy embed with their old ancestors', () => {
    document.body.innerHTML = playScreen(owned(), { category: 'war' });
    const embed = document.querySelector('.lk-play-main > .sanctuary-shell.lk-legacy.lk-legacy-embed')!;
    expect(embed.querySelector('.gameplay-hub.ref-play > section.activity-group#gameplay-war[data-play-group]')).not.toBeNull();
    expect(document.querySelectorAll('[data-play-activity]')).toHaveLength(0);
  });

  it('shows the actual unlock reason and a locked Enter for an unmet requirement', () => {
    document.body.innerHTML = playScreen(emptyAccount(), { category: 'infusion' });
    const enter = document.querySelector('[data-play-activity]:not([hidden]) .lk-play-enter')!;
    expect(enter.querySelector('[data-infusion="heavens"]')!.hasAttribute('disabled')).toBe(true);
    expect(enter.querySelector('.lk-play-hint')!.textContent).toMatch(/^Requires .+\. Your highest: Lv\.0\.$/);
  });

  it('switches activities in place and changes category through the hash and a re-render', () => {
    document.body.innerHTML = playScreen(owned(), { category: 'dungeons' });
    const rerender = vi.fn(() => { document.body.innerHTML = playScreen(owned(), { category: playCategoryFromHash(location.hash) }); });
    bindPlayNavigation(document.body, rerender);
    const choice = document.querySelector<HTMLButtonElement>('[data-activity-choice="2"]')!;
    choice.click();
    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-play-activity]'));
    expect(cards.map(card => card.hidden)).toEqual([true, true, false, true, true, true]);
    expect(choice.getAttribute('aria-pressed')).toBe('true');
    expect(choice.getAttribute('aria-controls')).toBe(cards[2].id);
    expect(cards[2].hasAttribute('data-reveal')).toBe(true);

    document.querySelector<HTMLAnchorElement>('[data-play-category="currency"]')!.click();
    expect(rerender).toHaveBeenCalledTimes(1);
    expect(location.hash).toBe('#gameplay-currency');
    expect(document.querySelector('[data-play-group]')!.id).toBe('gameplay-currency');
    expect(document.querySelector('.lk-play-main')!.hasAttribute('data-arrive')).toBe(true);
    // The new heading, or (without layout, as in jsdom) the category's rail link.
    expect(document.activeElement?.closest('#gameplay-currency h2, [data-play-category="currency"]')).not.toBeNull();
  });

  it('updates the kit enemy strength when the stage changes', () => {
    document.body.innerHTML = playScreen(owned(), { category: 'dungeons' });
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
