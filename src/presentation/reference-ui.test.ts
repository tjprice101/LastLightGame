import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { emptyAccount, type Account } from '../game/account';
import { getStarter } from '../content/starters';
import { createCreatureCopy } from '../game/character-instances';
import { characterArt, characterName } from '../content/character-art';
import { teamScreen as referenceTeam } from './team-screen';
import { summonHub } from './summon-screen';
import { conduitStore } from './conduit-store';
import { conduitUpgradeMenu } from './conduit-upgrade';
import { onlineProfile } from './online-store-profile';
import { onlineStores } from './stores-screen';
import { storyMap, storyRegionView } from './story';
import { playScreenAllCategories } from './play-screen';
import { storyEncounter, storyRules } from '../content/story';
import { assetUrl } from './portrait';
import { getCreature } from '../content/creatures';
import { capturedProgress } from '../game/character-instances';
import { stats } from './hub';

function account(): Account {
  return { ...emptyAccount(), characters: {
    ember: { level: 12, evolution: 1 }, tide: { level: 20, evolution: 1 },
  }, squad: ['tide', 'ember'] };
}

describe('replacement reference screen structures', () => {
  it('anchors ability copy to its grid column regardless of description length or missing artwork', () => {
    const css = readFileSync(new URL('./bubble-ui.css', import.meta.url), 'utf8');
    const selector = 'html body #app .sanctuary-shell .ref-ability-buttons:not(#_) > button[data-information]';
    expect(css).toContain('repeat(auto-fit, minmax(min(300px, 100%), 1fr))');
    expect(css).toContain(`${selector} { justify-items: stretch !important; }`);
    expect(css).toContain(`${selector}:not(:has(> .ability-icon)) { grid-template-columns: minmax(0, 1fr) !important; }`);
    expect(css).not.toMatch(/\.bubble-skill-summary\s*\{[^}]*-webkit-line-clamp/);
  });
  it('keeps three formation slots and picker filtering usable on the kit (N6a)', () => {
    const main = readFileSync(new URL('../main.ts', import.meta.url), 'utf8');
    const css = readFileSync(new URL('../ui-kit/screens/team.css', import.meta.url), 'utf8');
    expect(main.indexOf("import './ui-kit/screens/team.css'")).toBeGreaterThan(main.indexOf("import './ui-kit/screens/play.css'"));
    expect(css).toContain('.lk-team-pick-entry[hidden] { display: none; }');
    expect(css).toContain('.lk-team-slots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));');
    expect(css).toMatch(/\.lk-team-member-art img, \.lk-team-slot-art img[^{]*\{[^}]*object-fit: contain/);
  });
  it('gives Training its own scenery header, compact facts and real entry without a location picker', () => {
    const wallet = account();
    const before = structuredClone(wallet);
    const html = playScreenAllCategories(wallet);
    const training = html.slice(html.indexOf('id="gameplay-adventure"'), html.indexOf('id="gameplay-dungeons"'));
    expect(training).toContain('data-play-activity');
    expect(training).toContain('class="lk-play-banner"');
    expect(training).toContain(assetUrl('backgrounds/grassy-field.png'));
    // Three facts (Stages, Enemy levels, Drops) and three first-wave stats (HP, Attack, Defense).
    expect(training.match(/<dt class="lk-stat-label">/g)).toHaveLength(6);
    expect(training).toContain('<strong>Lv.1</strong> · Standard enemy');
    expect(training).toContain('First wave');
    expect(training).toContain('class="lk-panel lk-play-enter"');
    expect(training.match(/data-page="battle"/g)).toHaveLength(1);
    expect(training).not.toContain('data-activity-choice');
    expect(wallet).toEqual(before);
  });
  it('organizes Play into activity groups and Story into regions, stages, boss rewards and a shared entry footer', () => {
    const wallet = account();
    wallet.storyCompleted = storyRules.regionStages + 8;
    const before = structuredClone(wallet);
    const html = playScreenAllCategories(wallet);
    expect(html.match(/data-play-overview/g)).toHaveLength(1);
    for (const category of ['story', 'adventure', 'dungeons', 'infusion', 'machines', 'war', 'currency', 'events']) {
      expect(html.match(new RegExp(`href="#gameplay-${category}"`, 'g'))).toHaveLength(1);
    }
    expect(html).toContain('data-story-map');
    expect(html).toContain('Next: Glasswater Reach, stage 9 · Lv.');
    expect(html).toContain('<li><a class="lk-story-region lk-frame" href="#gameplay-story/glasswater-reach" data-play-route="#gameplay-story/glasswater-reach" data-story-region="1" data-accent="oceanic" data-state="open" aria-current="step">');
    expect(html.match(/data-story-region-view=/g)).toHaveLength(6);
    expect(html.match(/class="lk-story-boss"/g)).toHaveLength(6);
    expect(html.match(/data-story-detail=/g)).toHaveLength(storyRules.stages);
    const region = storyRegionView(wallet, 1);
    expect(region.title).toBe('Glasswater Reach');
    expect(region.accent).toBe('oceanic');
    expect(region.body).toContain(`<dd class="lk-stat-value">8 / ${storyRules.regionStages}</dd>`);
    // The next stage is chosen and its Enter panel is the only one shown.
    expect(region.body.match(/data-story-detail="\d+">/g)).toEqual([`data-story-detail="${storyRules.regionStages + 9}">`]);
    expect(region.body).toContain(`data-story-stage="${storyRules.regionStages + 9}" data-lk-fx><span>Enter stage 9</span>`);
    expect(region.body).toContain('Deepbell Leviathan');
    expect(region.body).toContain('1,150');
    expect(region.body).toContain('<dt>Per defeat</dt>');
    expect(wallet).toEqual(before);
  });
  it('connects all six real world-map beacons with completion-aware roads without unlocking stages', () => {
    const wallet = account();
    wallet.storyCompleted = 25;
    const before = structuredClone(wallet);
    const html = storyMap(wallet);
    expect(html.match(/data-story-map-region=/g)).toHaveLength(6);
    expect(html).toContain('class="lk-story-map lk-frame" data-live');
    expect(html).toContain('width="1456" height="816"');
    for (const [index, left, top] of [[0, 24, 33], [1, 73, 33], [2, 47, 20], [3, 50, 73], [4, 23, 65], [5, 80, 66]]) {
      expect(html).toMatch(new RegExp(`data-story-map-region="${index}"[^>]*style="--lk-x:${left}%;--lk-y:${top}%"`));
    }
    expect(html).toContain('<strong>Stillhalo Vale</strong>');
    expect(html.match(/<line /g)).toHaveLength(5);
    expect(html.match(/vector-effect="non-scaling-stroke"/g)).toHaveLength(5);
    // Region 1 is restored and region 2 is under way: its road is open, the rest are locked.
    expect(html.match(/<line [^>]*data-state="open"/g)).toHaveLength(1);
    expect(html.match(/<line [^>]*data-state="locked"/g)).toHaveLength(4);
    expect(html.match(/class="lk-story-beacon"[^>]*data-state="restored"/g)).toHaveLength(1);
    expect(html.match(/class="lk-story-beacon"[^>]*data-state="locked"/g)).toHaveLength(4);
    expect(storyRegionView(wallet, 1).body).toContain('disabled data-story-stage="27"');
    expect(wallet).toEqual(before);
  });

  it('offers owned profile icons and automatic field saving with an accurate bio count', () => {
    const wallet = account();
    const html = onlineProfile(wallet, { username: 'Test_Player', displayName: 'Player', bio: 'A spark', icon: 'tide', frame: 'default', ownedFrames: ['default'], createdAt: '2026-01-01', totalDraws: 0 });
    expect(html.match(/<option value=/g)).toHaveLength(3);
    expect(html).toContain('value="profile:tide:base" selected');
    expect(html).not.toContain('value="profile:sprout:base"');
    expect(html).toContain('data-bio-count>7 / 120');
    expect(html).toContain('Edits save when you finish a field.');
    expect(html).toContain('data-profile-retry hidden');
    expect(html).not.toContain('>Save profile<');
    expect(html).toContain(`character-faces/${characterArt('tide', 1).art}.png`);
  });

  it('uses face crops in compact squad rows and the gallery', () => {
    const wallet = account();
    const state = { view: 'detail' as const, selected: 'tide' as const, element: '', sort: 'name' as const };
    const squad = referenceTeam(wallet, { ...state, view: 'menu' });
    expect(squad.slice(squad.indexOf('data-team-squad'))).toContain(`character-faces/${characterArt('tide', 1).art}.png`);
    const gallery = referenceTeam(wallet, { ...state, view: 'bearers' });
    const grid = gallery.slice(gallery.indexOf('class="lk-team-cards"'));
    expect(grid).toContain(`character-faces/${characterArt('tide', 1).art}.png`);
    expect(grid).toContain(`character-faces/${characterArt('ember', 1).art}.png`);
    expect(grid).not.toContain('>Leader<');
    expect(grid).not.toContain('>In squad<');
    expect(gallery).not.toContain('ref-team-sidebar');
    expect(grid).toContain(`aria-label="${characterName('tide', 1)}, level 20"`);
  });

  it('separates Team growth and equipment into persistent sub-menus with exact kit details', () => {
    const wallet = account();
    const html = referenceTeam(wallet, { view: 'detail', selected: 'ember', element: '', sort: 'level' });
    expect(html).not.toContain('ref-team-sidebar');
    expect(html).toContain('lk-team-plate');
    expect(html).toContain('data-reference-level>12 / 30');
    expect(html.match(/<i data-filled>/g)).toHaveLength(1);
    for (const eyebrow of ['Skill 1', 'Skill 2', 'Leader Skill', 'Passive Skill', 'Attunement']) expect(html).toContain(`<p class="lk-eyebrow">${eyebrow}</p>`);
    for (const heading of ['Stats', 'Skill stats', 'Leader Skill', 'Skills', 'Convergent Light', 'Passive Skill', 'Personal Master / Conduits']) expect(html).toContain(`>${heading}</h3>`);
    expect(html).toContain('Attunement · Equinox');
    for (const tab of ['overview', 'upgrade-1', 'upgrade-0', 'equipment']) expect(html).toContain(`data-character-tab="${tab}"`);
    expect(html).not.toContain('data-information="bearer-lore-');
    expect(html.match(/class="hub-ability radiant-flare/g)).toHaveLength(3);
    expect(html.match(/class="lk-team-tier"/g)).toHaveLength(3);
    expect(html).toContain('data-character-view="overview"');
    expect(html).toContain('aria-label="Current combat stats"');
    expect(html).toContain('>Health</dt>');
    expect(html).not.toContain('data-conduit-slot=');
    expect(html).not.toContain('loadout-summary');
    expect(html).not.toContain('data-team-view="formation">Edit squad');
    expect(html).not.toContain('data-upgrade=');
    expect(html).toContain('data-make-leader="ember"');
    expect(html).not.toContain('character-upgrade-grid');
    expect(html).not.toContain('lk-legacy');
    expect(html).toContain(characterName('ember'));
    const state = { view: 'detail', selected: 'ember', element: '', sort: 'level' } as const;
    const equipment = referenceTeam(wallet, { ...state, view: 'conduits' });
    expect(equipment.match(/data-conduit-slot=/g)).toHaveLength(8);
    expect(equipment).toContain('Master slot');
    expect(equipment).not.toContain('data-upgrade="level"');
    for (const [tab, action] of [['upgrade-1', 'level'], ['upgrade-0', 'evolve']]) {
      const growth = referenceTeam(wallet, { ...state, tab });
      expect(growth).toContain(`aria-pressed="true" data-character-tab="${tab}"`);
      expect(growth).toContain(`data-upgrade="${action}"`);
      expect(growth).toContain('Owned / Required');
      expect(growth).toContain('class="lk-team-changes"');
      expect(growth).toContain('class="lk-team-step"');
      expect(growth).not.toContain('<details');
      expect(growth).not.toContain('lk-legacy');
      expect(growth).toContain('id="upgrade-result"');
    }
  });

  it('filters and sorts only actual owned Element-Bearers without a squad sidebar', () => {
    const wallet = account();
    const state = { view: 'bearers', selected: 'ember', element: '', sort: 'level' } as const;
    const html = referenceTeam(wallet, state);
    const grid = html.slice(html.indexOf('class="lk-team-cards"'));
    expect(grid.match(/data-team-detail=/g)).toHaveLength(2);
    expect(grid.indexOf('data-team-detail="tide"')).toBeLessThan(grid.indexOf('data-team-detail="ember"'));
    expect(html).toContain('data-team-sort data-native-select');
    const filtered = referenceTeam(wallet, { ...state, element: 'infernic' });
    expect(filtered).toContain('data-collection-total="1">1 shown</span>');
    expect(filtered.slice(filtered.indexOf('class="lk-team-cards"'))).not.toContain('data-team-detail="tide"');
    expect(filtered).not.toContain('data-reference-member="tide"');
    expect(wallet.squad).toEqual(['tide', 'ember']);
  });

  it.each(['ember', 'tide', 'sprout'] as const)('keeps %s detail controls compact without duplicate collection or Conduit shortcuts', selected => {
    const wallet = account();
    wallet.characters.sprout = { level: 0, evolution: 1 };
    const before = structuredClone(wallet);
    const html = referenceTeam(wallet, { view: 'detail', selected, element: '', sort: 'level' });
    const header = html.slice(html.indexOf('<div class="lk-team-plate'), html.indexOf('data-character-panel'));
    expect(header).not.toContain('data-team-view="bearers"');
    expect(header).not.toContain('data-open-loadout');
    expect(header).not.toContain('data-conduit-count');
    expect(html).not.toContain('ref-team-sidebar');
    expect(html).toContain('data-character-tab="equipment"');
    expect(html).not.toContain('data-information="bearer-lore-');
    expect(html.match(/class="hub-ability radiant-flare/g)).toHaveLength(3);
    expect(html).not.toContain('Select an ability to see');
    expect(header).toContain(selected === 'tide' ? 'Squad leader' : selected === 'ember' ? 'data-make-leader="ember"' : 'Add to squad');
    expect(wallet).toEqual(before);
  });

  it('renders independent captured-copy cards and retains their actual locks', () => {
    const wallet = account();
    const first = createCreatureCopy('infusion:treasury:0', 1, 65);
    const second = { ...createCreatureCopy('infusion:treasury:0', 1, 65), locked: true };
    wallet.capturedCharacters = [first, second];
    const html = referenceTeam(wallet, { view: 'creatures', selected: 'ember', element: '', sort: 'level' });
    for (const copy of [first, second]) expect(html).toContain(`data-team-capture-detail="${copy.instanceId}"`);
    expect(html).toContain('data-team-collection="creatures"');
    expect(html).not.toContain('data-menu-page-size');
    expect(html).toContain('class="lk-team-cards" aria-label="Captured Elemental-Devourers"');
    expect(html).toContain('Search captured Elemental-Devourers');
    expect(html).toContain('data-team-sort');
    expect(html).toContain('data-collection-item');
    expect(html).toContain('Filter captured Elemental-Devourers');
    expect(html).toContain('data-bulk-sale');
    expect(html).toContain(`data-character-lock="${first.instanceId}" data-lock-value="true" aria-pressed="false"`);
    expect(html).toContain(`data-character-lock="${second.instanceId}" data-lock-value="false" aria-pressed="true"`);
    expect(html).not.toContain('data-captured-copy');
    expect(html).not.toMatch(/class="[^"]*\b(ref|hub)-/);
    const detail = referenceTeam(wallet, { view: 'capture', selected: 'ember', capture: first.instanceId, element: '', sort: 'level' });
    expect(detail).toContain('lk-team-plate');
    expect(detail).toContain('data-capture-panel="overview"');
    expect(detail).toContain('data-capture-tab="upgrade-1"');
    expect(detail).toContain('data-capture-tab="sale"');
    expect(detail).not.toContain('mono-character-quad');
    expect(detail).not.toContain('data-conduit-count');
    expect(detail).not.toContain('data-master-equipment');
    expect(detail).not.toContain('data-owned-capture');
    expect(detail.match(/data-captured-copy=/g)).toHaveLength(1);
    expect(detail).not.toContain('data-capture-conduit=');
    expect(detail).not.toContain('loadout-summary');
    expect(detail.match(/data-open-loadout/g)).toHaveLength(1);
    expect(detail).not.toContain('data-team-view="formation">Edit squad');
    expect(detail).not.toContain(`data-level-capture="${first.instanceId}"`);
    expect(detail).toContain('Maximum level 60');
    expect(detail).toContain(`data-max-level="${first.instanceId}"`);
    expect(detail).not.toMatch(/class="[^"]*\b(ref|hub)-/);
  });

  it('searches and filters the owned Element-Bearer collection without mutating account data', () => {
    const wallet = account();
    const before = structuredClone(wallet);
    const html = referenceTeam(wallet, { view: 'bearers', selected: 'ember', element: '', sort: 'level', query: '" <tag>' });
    expect(html).toContain('Search owned Element-Bearers');
    expect(html).toContain('Filter owned Element-Bearers');
    expect(html).toContain('value="&quot; &lt;tag&gt;"');
    expect(html).toContain('data-collection-search=');
    expect(html).toContain('data-collection-empty');
    expect(wallet).toEqual(before);
  });

  it('rejects invalid selected ownership and explicitly distinguishes account errors from empty collections', () => {
    const state = { view: 'detail', selected: 'sprout', element: '', sort: 'name' } as const;
    expect(() => referenceTeam(account(), state)).toThrow('owned Element-Bearer');
    expect(referenceTeam(null, state)).toContain('role="alert"');
    expect(() => referenceTeam(account(), { ...state, selected: 'ember', view: 'capture', capture: 'removed' })).toThrow('owned captured Elemental-Devourer');
  });

  it.each(['infusion:treasury:0', 'infusion:sanctuary:0', 'infusion:roses:1', 'infusion:heavens:0'])('uses bearer panels for %s while preserving its own kit and sale eligibility', (creatureId) => {
    const wallet = account();
    const creature = getCreature(creatureId);
    const copy = createCreatureCopy(creatureId, creature.stages[0], 89);
    wallet.capturedCharacters = [copy];
    wallet.squad = [copy.instanceId, 'ember'];
    const before = structuredClone(wallet);
    const html = referenceTeam(wallet, { view: 'capture', selected: 'ember', capture: copy.instanceId, element: '', sort: 'level' });
    expect(html).toContain(`class="lk-team-detail" data-captured-copy="${copy.instanceId}"`);
    expect(html).toContain('aria-label="Archived stats"');
    expect(html.match(/class="lk-stat"/g)).toHaveLength(10);
    expect(html).not.toContain('loadout-summary');
    expect(html).toContain('data-open-loadout');
    expect(html).not.toContain('data-loadout-slot=');
    const loadout = referenceTeam(wallet, { view: 'capture-conduits', selected: 'ember', capture: copy.instanceId, element: '', sort: 'level' });
    expect(loadout).toContain('Character Masters are for their named Element-Bearer only.');
    expect(loadout).toContain('data-loadout-master');
    expect(html).not.toContain('data-master-equipment=');
    expect(html).toContain(`data-character-lock="${copy.instanceId}"`);
    expect(html).toContain('Fixed form · Cannot evolve');
    for (const skill of capturedProgress(copy).skills) expect(html).toContain(skill.name);
    if (creatureId.includes('heavens')) {
      expect(html.match(/disabled data-sell-creature="[^"]+" data-sale-option="[^"]+"/g)).toHaveLength(4);
    } else expect(html).toContain(`disabled data-sell-creature="${copy.instanceId}"`);
    expect(html).toContain('Sale protected: In squad');
    expect(wallet).toEqual(before);
  });

  it('retains an available sale outside the squad and caps Elemental-Devourer growth without an evolution action', () => {
    const wallet = account();
    const copy = createCreatureCopy('infusion:treasury:0', 1, 120);
    wallet.capturedCharacters = [copy];
    const html = referenceTeam(wallet, { view: 'capture', selected: 'ember', capture: copy.instanceId, element: '', sort: 'level' });
    expect(html).toContain(`data-variant="danger" data-sell-creature="${copy.instanceId}"><span>Sell copy</span>`);
    expect(html).toContain('Maximum level 60');
    expect(html).not.toContain('data-level-capture');
    expect(html).not.toContain('data-upgrade-kind="evolve"');
  });

  it('positions the banner strip before the hero, then the draw command and pity, with all real rate tiers in the dialog', () => {
    const html = summonHub(account(), 'standard');
    expect(html.indexOf('aria-label="Summon banners"')).toBeLessThan(html.indexOf('data-summon-hero'));
    expect(html.indexOf('data-summon-hero')).toBeLessThan(html.indexOf('data-summon-draw'));
    expect(html.indexOf('data-summon-draw')).toBeLessThan(html.indexOf('data-summon-pity'));
    expect(html.indexOf('data-summon-pity')).toBeLessThan(html.indexOf('id="summon-information"'));
    expect(html).not.toContain('ref-summon-rates');
    expect(html).not.toContain('data-banner-character');
    expect(html).not.toContain('banner-showcase-control');
    expect(html.match(/data-banner-entry=/g)).toHaveLength(28);
    expect(html.match(/id="summon-character"/g)).toHaveLength(1);
    expect(html.match(/class="ref-rate-tier"/g)).toHaveLength(5);
  });

  it('selects one real Store or restoration detail without losing catalog/owned entries', () => {
    const wallet = account();
    wallet.conduits = { 'vigil-core': 1, 'worldbreaker-drive': 1 };
    const before = structuredClone(wallet);
    const store = conduitStore(wallet, 'bastion-lock');
    expect(store.match(/data-store-conduit=/g)).toHaveLength(10);
    expect(store.match(/data-buy-conduit=/g)).toHaveLength(1);
    expect(store).toContain('data-buy-conduit="bastion-lock" disabled');
    const upgrade = conduitUpgradeMenu(wallet, 'worldbreaker-drive');
    expect(upgrade.match(/data-select-upgrade-conduit=/g)).toHaveLength(2);
    expect(upgrade.match(/data-upgrade-conduit=/g)).toHaveLength(2);
    expect(upgrade).toContain('data-upgrade-conduit="worldbreaker-drive"');
    expect(upgrade.match(/aria-current="step"/g)).toHaveLength(1);
    expect(wallet).toEqual(before);
  });

  it('keeps every material and frame selectable while exposing only the selected transaction', () => {
    const wallet = account();
    const material = onlineStores(wallet, null, 'materials', 'oceanic');
    expect(material.match(/data-market-material=/g)).toHaveLength(36);
    expect(material).toContain('data-buy-material="oceanic" data-quantity="1" disabled');
    expect(material.match(/data-buy-material=/g)).toHaveLength(3);
    const frames = onlineStores(wallet, null, 'cosmetics', 'infernic', 'double-outline');
    expect(frames.match(/data-market-frame=/g)).toHaveLength(4);
    expect(frames).toContain('data-buy-frame="double-outline" disabled');
  });

  it('shows real profile information or Friends without fabricating activity history', () => {
    const wallet = account();
    const profile = { username: 'Test_Player', displayName: 'Test Player', bio: '', icon: 'neutral',
      frame: 'default', ownedFrames: ['default'], createdAt: '2026-10-10T00:00:00Z', totalDraws: 17,
      friendCode: 'LL-ABCD-1234', playerId: 'ABCD-1234' };
    const social = { friends: [], incoming: [], outgoing: [] };
    const info = onlineProfile(wallet, profile, social);
    expect(info).toContain('data-profile-tab="info" aria-pressed="true"');
    expect(info).toContain('class="ref-profile-social" hidden');
    expect(info).toContain('data-copy-profile="LL-ABCD-1234"');
    expect(info).toContain('Earlier history is not reconstructed.');
    const friends = onlineProfile(wallet, profile, social, 'friends');
    expect(friends).toContain('class="online-profile-statistics" hidden');
    expect(friends).toContain('data-friend-search');
    expect(friends).toContain('data-refresh-social');
  });
});
