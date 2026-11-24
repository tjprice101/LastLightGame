import { describe, expect, it } from 'vitest';
import { activityBanner } from './activity-banner';
import { playScreenAllCategories } from './play-screen';
import { emptyAccount } from '../game/account';
import { storyRules } from '../content/story';
import { machineStageCount } from '../content/activities';
import { elementalWars, warEncounter } from '../content/elemental-war';

describe('reference activity banners', () => {
  it('uses real base-aware artwork with a separate activity heading', () => {
    const html = activityBanner('Awaken the Machines', 'banners/machines-banner.png', 'An ancient machine awakens.');
    expect(html).toContain('class="activity-banner"');
    expect(html).toContain('assets/banners/machines-banner.png');
    expect(html).toContain('alt="An ancient machine awakens."');
    expect(html).toContain('<h3>Awaken the Machines</h3>');
    expect(html).not.toContain('loading="lazy"');
    expect(activityBanner('City of Heaven', 'banners/heavens-banner.png', undefined, true)).toContain('loading="lazy"');
  });
  it('keeps missing-art activities named without requesting a missing image', () => {
    const html = activityBanner('An authored dungeon', null);
    expect(html).toContain('Artwork pending');
    expect(html).toContain('<h3>An authored dungeon</h3>');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('src=');
  });
  it('preserves all ten War entries, final-stage choices and free entry without mutating progress', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 105, evolution: 6 };
    account.warStages = Object.fromEntries(elementalWars.map(mode => [mode.character, 10]));
    const before = structuredClone(account);
    const html = playScreenAllCategories(account);
    const war = html.slice(html.indexOf('id="gameplay-war"'), html.indexOf('id="gameplay-events"'));
    for (const mode of elementalWars) {
      expect(war).toContain(`<h3>${mode.name}</h3>`);
      expect(war).toContain(`data-war-stage="${mode.character}"`);
      expect(war).toContain(`data-war="${mode.character}" >Enter trial · Free`);
      expect(war).toContain(`10 · Lv.${warEncounter(mode.character, 10).level}</option>`);
    }
    expect(war.match(/class="activity-entry"/g)).toHaveLength(10);
    expect(war).not.toContain('class="activity-unlock-hint"');
    expect(account).toEqual(before);
  });
  it('retains all staged entry selectors inside real entry footers and all named reward panels', () => {
    const account = emptyAccount();
    account.infusionStages.machines = machineStageCount;
    const html = playScreenAllCategories(account);
    // Legacy footers: Machines, Oblivion, ten War trials, two events. Kit Enter panels (D-497 G1b): Training,
    // six dungeons, two infusions, two currency farms.
    expect(html.match(/class="activity-entry"/g)).toHaveLength(14);
    expect(html.match(/class="lk-panel lk-play-enter"/g)).toHaveLength(11);
    expect(html).toContain('id="gameplay-oblivion"');
    expect(html.match(/data-dungeon-stage=/g)).toHaveLength(6);
    expect(html.match(/data-infusion-stage=/g)).toHaveLength(7);
    expect(html).toContain(`value="${machineStageCount}" selected`);
    expect(html).toContain('data-infusion="machines"');
    expect(html).toContain('class="activity-facts"');
    expect(html).toContain('Conduit upgrade currency');
    expect(html).toContain('Passion of Crimson Roses</h3>');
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
      .map(match => match[1] ?? match[2]).filter(entry => !entry.includes('data-page="battle"'));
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
