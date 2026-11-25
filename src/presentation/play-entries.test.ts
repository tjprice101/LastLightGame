import { describe, expect, it } from 'vitest';
import { playScreenAllCategories } from './play-screen';
import { emptyAccount } from '../game/account';
import { storyRules } from '../content/story';
import { machineStageCount } from '../content/activities';
import { elementalWars, warEncounter } from '../content/elemental-war';

describe('Play activity entries on the kit (D-498 N5)', () => {
  it('preserves all ten War entries, final-stage choices and free entry without mutating progress', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 105, evolution: 6 };
    account.warStages = Object.fromEntries(elementalWars.map(mode => [mode.character, 10]));
    const before = structuredClone(account);
    const html = playScreenAllCategories(account);
    const war = html.slice(html.indexOf('id="gameplay-war"'), html.indexOf('id="gameplay-events"'));
    for (const mode of elementalWars) {
      expect(war).toContain(`<h2 class="lk-heading">${mode.name}</h2>`);
      expect(war).toContain(`data-war-stage="${mode.character}"`);
      expect(war).toContain(`data-war="${mode.character}" data-lk-fx><span>Enter trial · Free</span>`);
      expect(war).toContain(`10 · Lv.${warEncounter(mode.character, 10).level}</option>`);
    }
    expect(war.match(/class="lk-panel lk-play-enter"/g)).toHaveLength(10);
    expect(war).not.toContain('class="lk-play-hint"');
    expect(account).toEqual(before);
  });
  it('retains all staged entry selectors inside real entry footers and all named reward panels', () => {
    const account = emptyAccount();
    account.infusionStages.machines = machineStageCount;
    const html = playScreenAllCategories(account);
    // Every Enter panel is on the kit (D-498 N5): Training, six dungeons, two infusions, two currency farms,
    // Machines, Oblivion, ten War trials and two events, plus the six Story regions (N5b).
    expect(html).not.toContain('class="activity-entry"');
    expect(html.match(/class="lk-panel lk-play-enter"/g)).toHaveLength(31);
    expect(html).toContain('id="gameplay-oblivion"');
    expect(html.match(/data-dungeon-stage=/g)).toHaveLength(6);
    expect(html.match(/data-infusion-stage=/g)).toHaveLength(7);
    expect(html).toContain(`value="${machineStageCount}" selected`);
    expect(html).toContain('data-infusion="machines"');
    expect(html).toContain('data-play-facts');
    expect(html).toContain('data-showcase-item="mechanical-components"');
    expect(html).toContain('Passion of Crimson Roses</h2>');
    const events = html.slice(html.indexOf('id="gameplay-events"'));
    expect(events).not.toContain('data-page="events"');
    expect(events).not.toContain('Event details');
    expect(events).toContain('data-infusion="roses"');
    expect(events).toContain('data-rose-banner');
    expect(playScreenAllCategories(null)).not.toContain('class="activity-entry"');
    expect(playScreenAllCategories(null)).not.toMatch(/data-(dungeon|infusion)-stage=/);
  });
  it.each([
    [0, 0, 22],
    [10, storyRules.regionStages - 1, 22],
    [10, storyRules.regionStages, 21],
    [29, 25, 21],
    [30, 25, 13],
    [50, 25, 13],
    [60, 25, 11],
    [75, 25, 10],
    [85, 25, 0],
  ])('shows requirements only for locked entries at Lv.%i with %i Story clears', (level, storyCompleted, lockedCount) => {
    const account = emptyAccount();
    account.characters.ember = { level, evolution: 6 };
    account.storyCompleted = storyCompleted;
    const before = structuredClone(account);
    const html = playScreenAllCategories(account);
    const entries = [...html.matchAll(/<footer class="activity-entry">([\s\S]*?)<\/footer>|<aside class="lk-panel lk-play-enter"[^>]*>([\s\S]*?)<\/aside>/g)]
      .map(match => match[1] ?? match[2]).filter(entry => !entry.includes('data-page="battle"') && !entry.includes('data-story-stage'));
    const isLocked = (entry: string) => /<button[^>]*>(<span>)?Locked(<\/span>)?<\/button>/.test(entry);
    const hasHint = (entry: string) => entry.includes('class="activity-unlock-hint"') || entry.includes('class="lk-play-hint"');
    expect(entries).toHaveLength(24);
    const oblivion = entries.find(entry => entry.includes('data-oblivion'));
    expect(isLocked(oblivion!)).toBe(true);
    expect(oblivion).toContain('Own any Calamitic Element-Bearer.');
    expect(oblivion).not.toContain('Your highest:');
    const establishedEntries = entries.filter(entry => !entry.includes('data-oblivion') && !entry.includes('data-infusion="moon"'));
    expect(establishedEntries).toHaveLength(22);
    expect(establishedEntries.filter(hasHint)).toHaveLength(lockedCount);
    for (const entry of establishedEntries) {
      const locked = isLocked(entry);
      expect(hasHint(entry)).toBe(locked);
      expect(entry.includes('Your highest:')).toBe(locked);
      if (locked) expect(entry).toContain('Requires ');
    }
    expect(account).toEqual(before);
  });
});
