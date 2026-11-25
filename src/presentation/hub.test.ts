import { describe, expect, it } from 'vitest';
import { getStarter, openingStarters as starters } from '../content/starters';
import { characterDetail, characterHub, characterInformation, characterTabs, homeHub, inventoryHub, isCharacterTab } from './hub';
import { emptyAccount } from '../game/account';
import { storyRules } from '../content/story';
import { abilityIcons } from './ability-icon';
import { characterArt, characterName } from '../content/character-art';
import { nativeIdentities } from '../content/native-identities';
import { formatStat, resolveFighter } from '../content/combat';
import { createCreatureCopy } from '../game/character-instances';
import { radiantBearerKits, resolveRadiantStarterStats } from '../content/combat-kits';
import { radiantCharacterLoadout } from './character-combat';
import type { Account } from '../game/account';

const radiantStats = (account: Account | null, id: string, override?: { level?: number; evolution?: number }) =>
  resolveRadiantStarterStats(radiantCharacterLoadout(account, id, override)!.loadout);

describe('game-specific hub layouts', () => {
  it.each(['ozriel', 'ilvaris', 'kaelith'] as const)('%s displays Evo.2 as Uncommon and Evo.7 as Calamitic', (id) => {
    const starter = getStarter(id);
    const account = emptyAccount();
    account.characters[id] = { level: 0, evolution: 1 };
    const starting = characterHub(starter, 'overview', account);
    expect(starting).toContain('Evo.2');
    expect(starting).toContain('Uncommon');
    account.characters[id] = { level: 110, evolution: 6 };
    const final = characterHub(starter, 'overview', account);
    expect(final).toContain('Evo.7');
    expect(final).toContain('Calamitic');
  });
  it.each([1, 2, 3, 4, 5])('blocks evolving form %i until its level cap, even with resources', (evolution) => {
    const account = emptyAccount();
    const cap = 15 * evolution + 15;
    account.characters.ember = { level: cap - 1, evolution };
    account.fractalis = Number.MAX_SAFE_INTEGER;
    for (const rarity of ['common', 'uncommon', 'rare', 'epic', 'legendary']) account.materials[`infernic-${rarity}`] = 1000;
    account.materials['heavens-evolution'] = 1000;
    const below = characterDetail(starters[0], 'upgrade-0', account);
    expect(below).toContain(`Reach Lv.${cap} to evolve.`);
    expect(below).toMatch(/data-upgrade="evolve"[^>]*data-upgrade-blocked="true"[^>]*disabled/);
    account.characters.ember.level = cap;
    expect(characterDetail(starters[0], 'upgrade-0', account)).toContain('data-upgrade-blocked="false"');
  });
  it('emphasizes stat gains and resource affordability without changing preview values', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 0, evolution: 1 };
    const before = structuredClone(account);
    const level = characterDetail(starters[0], 'upgrade-1', account);
    expect(level).toContain('stat-change--increase');
    const from = radiantStats(account, 'ember');
    const to = radiantStats(account, 'ember', { level: 1 });
    expect(level).toContain(`${formatStat(from.hp)} &rarr;`);
    expect(level).toContain(`${formatStat(to.hp)}</b>`);
    expect(level).toContain('data-radiant-stat="recovery"');
    expect(level).not.toContain('Critical Rate');
    expect(level).toContain('aria-label="Increased to');
    expect(level).toContain('resource-missing');
    account.fractalis = 10000;
    account.materials['infernic-common'] = 100;
    expect(characterDetail(starters[0], 'upgrade-1', account)).toContain('resource-sufficient');
    expect(characterDetail(starters[0], 'upgrade-0', account)).toContain('stat-change--increase');
    account.conduits = { 'vigil-core': 1 };
    account.conduitEquipment = { ember: ['vigil-core', null, null, null, null, null, null, null] };
    const equipped = characterDetail(starters[0], 'equipment', account);
    expect(equipped).toContain('class="stat-change stat-change--increase"');
    expect(equipped).toContain('Before Conduits:');
    expect(before.characters).toEqual(account.characters);
  });
  it('composes Home with left banners, a central portrait and three squad slots', () => {
    const html = homeHub(starters[0], false);
    expect(html).toContain('class="home-banner home-summon-banner"');
    expect(html).toContain('class="home-banner home-summon-banner home-special-banner"');
    expect(html).toContain('data-page="summon" data-rose-banner');
    expect(html).toContain('banners/summon-roses.png');
    expect(html).toContain('<strong>Roses Under Sunny Skies</strong><span>View rewards, rates and pity</span>');
    expect(html).not.toContain('home-event-banner');
    expect(html).not.toContain('35 stages · Lv.80-140');
    expect(html).toContain('class="home-squad" aria-label="Current squad"');
    expect(html.match(/class="team-companion/g)).toHaveLength(3);
    expect(html.match(/team-empty/g)).toHaveLength(2);
    expect(html.indexOf('class="home-destinations"')).toBeLessThan(html.indexOf('class="hub-showcase'));
    expect(html.indexOf('class="hub-showcase')).toBeLessThan(html.indexOf('class="home-squad"'));
    expect(html).not.toContain('class="hub-rail"');
    expect(html).not.toContain('home-menu-shortcuts');
    expect(html).toContain('sanctuary-identity-plate');
    for (const page of ['squad', 'summon']) {
      expect(html).toContain(`data-page="${page}"`);
    }
  });
  it('uses a compact face only in the saved squad thumbnail and preserves the full-form centerpiece', () => {
    const account = emptyAccount();
    account.characters.tide = { level: 45, evolution: 3 };
    account.squad = ['tide'];
    const art = characterArt('tide', 3).art;
    const html = homeHub(getStarter('tide'), false, account);
    expect(html).toContain(`characters/${art}.png`);
    expect(html).toContain(`character-faces/${art}.png`);
  });
  it('retains exact endgame stats and large inventory counts without abbreviated values', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 105, evolution: 6 };
    account.fractalis = Number.MAX_SAFE_INTEGER;
    account.lycalis = Number.MAX_SAFE_INTEGER;
    account.materials = { 'infernic-common': Number.MAX_SAFE_INTEGER };
    const legacy = homeHub(starters[0], false, account);
    expect(legacy).toContain('<strong>5335</strong>');
    expect(legacy).toContain('<strong>1843</strong>');
    expect(legacy).toContain('<strong>93.17</strong>');
    const radiant = radiantStats(account, 'ember');
    const overview = characterDetail(starters[0], 'overview', account);
    for (const key of ['hp', 'attack', 'defense', 'recovery'] as const) expect(overview).toContain(`<strong>${formatStat(radiant[key])}</strong>`);
    expect(overview).not.toContain('e+');
    // Two balances, then the material's count, its accessible name and its details row.
    expect(inventoryHub(account).match(/9,007,199,254,740,991/g)).toHaveLength(5);
  });
  it.each(starters)('$name uses its real art, stats, passive, and ability costs', (starter) => {
    const home = homeHub(starter, false);
    expect(home).toContain(`characters/${starter.art}.png`);
    expect(home).toContain(starter.name);
    expect(home).toContain('data-page="story"');
    expect(home).toContain('<strong>Continue story</strong>');
    expect(home).toContain(`Story · 0 / ${storyRules.stages}`);
    expect(home).not.toContain('Free Battle');
    expect(home).toContain('data-page="squad"');
    expect(home).toContain('data-page="summon"');
    const overview = characterDetail(starter, 'overview');
    const kit = radiantBearerKits[starter.id as keyof typeof radiantBearerKits];
    expect(overview).toContain(`Costs ${kit.baseCost} Luminosity.`);
    expect(overview).toContain(kit.passive.name);
    expect(overview).toContain(kit.leader);
    for (const tier of ['Sparkling Convergent Light', 'Glimmering Convergent Light', 'Ultimate Convergence of Light'])
      expect(overview).toContain(tier);
    expect(overview).toContain('Rank 6+ and Evo.4');
    expect(overview).not.toContain('Elemental Gauge');
    if (starter.id === 'tide') expect(home).toContain(`<strong>${formatStat(resolveFighter('tide').stats.defense)}</strong>`);
  });
  it('offers overview, seven upgrade areas, and inventory with real progression costs', () => {
    expect(characterTabs).toHaveLength(8);
    for (const tab of characterTabs) {
      expect(isCharacterTab(tab.id)).toBe(true);
      expect(characterHub(starters[0], tab.id)).toContain(`>${tab.label}</h2>`);
    }
    expect(isCharacterTab('missing')).toBe(false);
    expect(() => characterHub(starters[0], 'missing')).toThrow('Unknown');
    expect(characterHub(starters[0], 'upgrade-0')).toContain('+10 Null-Prismatica');
    expect(characterInformation()).toContain('Evolving requires max level and keeps it');
    expect(characterInformation()).toContain('30 / 45 / 60 / 75 / 90');
    expect(characterHub(starters[0], 'upgrade-0')).toContain('disabled>Evolve');
    expect(characterHub(starters[0], 'upgrade-0')).not.toContain('Costs unset');
    const inventory = characterHub(starters[0], 'equipment');
    expect(inventory.match(/data-conduit-slot=/g)).toHaveLength(8);
    expect(inventory).toContain('Master Conduit');
    expect(homeHub(starters[0], true)).toContain('Your starter is ready. Open Story to begin.');
  });
  it.each(starters)('$name uses icons in existing shortcuts without an extra ability strip', (starter) => {
    for (const html of [characterHub(starter, 'overview')]) {
      expect(html).not.toContain('companion-kit');
      const icons = abilityIcons[starter.id];
      for (const [tab, asset] of [
        ['upgrade-3', icons.passive], ['upgrade-4', icons.skill1],
        ['upgrade-5', icons.skill2], ['upgrade-6', icons.ultimate],
      ]) {
        const button = html.match(new RegExp(`<button[^>]*data-character-tab="${tab}"[^>]*>[\\s\\S]*?</button>`))?.[0];
        expect(button).toBeDefined();
        expect(button).toContain(`abilities/${asset}.png`);
      }
    }
    const home = homeHub(starter, false);
    expect(home).not.toContain('passive-summary');
    expect(home).not.toContain('assets/abilities/');
    for (const id of ['upgrade-3', 'upgrade-4', 'upgrade-5', 'upgrade-6']) {
      expect(home).not.toContain(`data-character-tab="${id}"`);
    }
    expect(home).not.toContain('hub-dock');
    expect(home).not.toContain('data-character-tab=');
    expect(home).not.toContain('Costs 25 Elemental Gauge');
  });
  it.each(starters)('$name keeps Home stats inside Information and displays all stats on Overview', (starter) => {
    const home = homeHub(starter, false);
    expect(home.slice(0, home.indexOf('<dialog'))).not.toContain('Attack Damage');
    expect(home).toContain('data-information="home-information"');
    for (const label of ['Elemental Gauge Capacity', 'Health', 'Defense', 'Direct Attack', 'Critical Rate', 'Critical Damage Multiplier', 'Skill Power', 'Skill Duration', 'Skill Efficiency', 'Elemental Gauge Gain']) {
      expect(home).toContain(label);
    }
    const overview = characterDetail(starter, 'overview');
    for (const label of ['HP', 'Attack', 'Defense', 'Recovery']) expect(overview).toContain(`<small>${label}</small>`);
    expect(overview).not.toContain('Elemental Gauge Capacity');
    // D-493 crit step: critical hits are back, so the stats show Critical Rate and Critical Damage.
    expect(overview).toContain('data-radiant-stat="crit-rate"');
    expect(overview).toContain('data-radiant-stat="crit-damage"');
    expect(overview).toContain('Skill Power');
    expect(overview).toContain('Attunement · Equinox');
    expect(overview).toContain('Health, Attack, Defense and Recovery are unchanged. No personal Master equipped.');
  });

  it('renders tab details independently without replacing the character or navigation', () => {
    for (const starter of starters) {
      for (const tab of characterTabs) {
        const detail = characterDetail(starter, tab.id);
        expect(detail).toContain(`>${tab.label}</h2>`);
        if (tab.id !== 'upgrade-0' && tab.id !== 'overview') expect(detail).not.toContain('assets/characters/');
        if (tab.id === 'overview') {
          expect(detail).toContain('mono-character-quad');
          expect(detail).toContain('data-upgrade="level"');
          expect(detail).toContain('data-upgrade="evolve"');
          expect(detail.match(/id="upgrade-result"/g)).toHaveLength(1);
        }
        expect(detail).not.toContain('hub-showcase');
        expect(detail).not.toContain('data-character-tab');
        expect(characterHub(starter, tab.id)).toContain(detail);
      }
    }
    expect(() => characterDetail(starters[0], 'invalid')).toThrow('Unknown');
  });
  it.each(characterTabs)('$label opens the matching Details, Growth or Conduits section', (tab) => {
    const html = characterHub(starters[0], tab.id);
    const expected = tab.id === 'equipment' ? 'equipment' : ['upgrade-0', 'upgrade-1'].includes(tab.id) ? 'growth' : 'details';
    const sections = [...html.matchAll(/<section class="character-nav-group"[^>]*data-character-section="([^"]+)"([^>]*)>/g)];
    expect(sections).toHaveLength(3);
    expect(sections.filter(([, , attributes]) => !attributes.includes('hidden')).map(([, id]) => id)).toEqual([expected]);
    expect(html.match(/data-character-tab="/g)).toHaveLength(8);
    expect(html).toContain(`aria-labelledby="upgrade-heading"`);
  });
  it.each(starters)('$name organizes all nine destinations and its combat kit into compact categories', (starter) => {
    const hub = characterHub(starter, 'overview');
    for (const category of ['Character', 'Growth', 'Combat']) {
      expect(hub).toContain(`class="character-nav-group" aria-label="${category}"`);
    }
    expect(hub.match(/data-character-tab="/g)).toHaveLength(8);
    expect(hub.match(/aria-pressed="true"/g)).toHaveLength(2);
    expect(hub.match(/data-character-section-tab="/g)).toHaveLength(3);
    expect(hub.indexOf('class="hub-showcase"')).toBeLessThan(hub.indexOf('class="character-control-panel"'));
    expect(hub.indexOf('class="character-control-panel"')).toBeLessThan(hub.indexOf('class="hub-rail"'));
    expect(hub).toContain(`<span data-owned-title>${characterName(starter.id)}</span>`);
    const overview = characterDetail(starter, 'overview');
    for (const heading of ['Stats', 'Skill stats', 'Leader Skill', 'Skills', 'Convergent Light', 'Passive Skill', 'Personal Master / Conduits']) {
      expect(overview).toContain(`>${heading}</h3>`);
    }
    expect(overview).not.toContain('Last Flare');
    expect(overview.match(/class="hub-ability /g)).toHaveLength(8);
    for (const id of ['upgrade-0', 'upgrade-1']) {
      const detail = characterDetail(starter, id);
      expect(detail).toContain('class="character-upgrade-grid"');
      expect(detail).toContain('Required resources');
      expect(detail).toContain('Owned / Required');
      expect(detail.match(/id="upgrade-result"/g)).toHaveLength(1);
      expect(detail.match(/data-radiant-stat="/g)).toHaveLength(4);
    }
    expect(isCharacterTab('upgrade-2')).toBe(false);
    expect(() => characterDetail(starter, 'upgrade-2')).toThrow('Unknown character upgrade area');
    expect(characterHub(starter, 'overview')).not.toContain('Weapon upgrade');
    for (const id of ['upgrade-3', 'upgrade-4', 'upgrade-5', 'upgrade-6']) {
      const detail = characterDetail(starter, id);
      expect(detail).toContain('Current effect');
      expect(detail).not.toContain('Upgrade availability');
      expect(detail).not.toContain('Upgrade unavailable');
      expect(detail).not.toContain('disabled');
      expect(detail).not.toContain('Costs unset');
    }
    expect(characterDetail(starter, 'equipment')).toContain('Master slot');
    expect(characterDetail(starter, 'equipment')).toContain('Conduit slots');
  });
  it.each(starters)('$name previews only the next form as a silhouette, with its accessible form name', (starter) => {
    for (let evolution = 1; evolution < 6; evolution++) {
      const account = emptyAccount();
      account.characters[starter.id] = { level: 0, evolution };
      const detail = characterDetail(starter, 'upgrade-0', account);
      expect(detail).toContain('class="evolution-silhouette unreached-character-art"');
      expect(detail).toContain(`characters/${starter.art}-evo-${evolution + 1}.png`);
      expect(detail).toContain(`alt="${characterName(starter.id, evolution + 1)} next evolution silhouette"`);
      expect(detail).toContain('width="150" height="150"');
      expect(detail.match(/<img[^>]*characters\//g)).toHaveLength(1);
      expect(characterDetail(starter, 'upgrade-1', account)).not.toContain('evolution-silhouette');
    }
    const final = { ...emptyAccount(), characters: { [starter.id]: { level: 105, evolution: 6 } } };
    expect(characterDetail(starter, 'upgrade-0', final)).not.toContain('evolution-silhouette');
  });
  it('renders funded upgrades, fixed native coefficients, final caps and real inventory', () => {
    const account = emptyAccount();
    account.fractalis = 500;
    account.materials['infernic-common'] = 30;
    account.capturedCharacters = [createCreatureCopy('infusion:heavens:0')];
    account.characters.ember = { level: 30, evolution: 1 };
    const evolve = characterDetail(starters[0], 'upgrade-0', account);
    const evolveButton = evolve.match(/<button[^>]*data-upgrade="evolve"[^>]*>Evolve<\/button>/)?.[0];
    expect(evolveButton).toContain('disabled');
    expect(evolve).toContain('data-fodder-value-required="1"');
    expect(evolve).toContain('Value 1');
    expect(evolve).toContain('data-eligible-count="1"');
    expect(evolve).toContain('30 / 23');
    expect(evolve).toContain('500 / 300');
    expect(evolve).not.toContain('PREVIEW');
    expect(evolve).not.toContain('Materials coming later');
    expect(characterDetail(starters[0], 'upgrade-1', account)).toContain('Level cap reached');
    expect(characterDetail(starters[0], 'overview', account)).toContain(radiantBearerKits.ember.passive.description);
    expect(characterDetail(starters[0], 'overview', account)).not.toContain(nativeIdentities.ember.abilities.skill1.description);
    expect(homeHub(starters[0], false, account)).toContain('Lv.30 · Evo.1');
    account.characters.ember = { level: 105, evolution: 6 };
    expect(characterDetail(starters[0], 'upgrade-0', account)).toContain('Final evolution reached');
    expect(characterDetail(starters[0], 'upgrade-1', account)).toContain('Maximum level reached');
    for (const tab of ['upgrade-0', 'upgrade-1']) {
      expect(characterDetail(starters[0], tab, account)).toContain('id="upgrade-result" role="status"');
    }
    expect(inventoryHub(account)).toContain('Seed of Infernic');
    expect(characterDetail(starters[0], 'upgrade-0', null)).toContain('Upgrades unavailable');
  });
  it.each(starters)('$name owns its equipment menu separately from material inventory', (starter) => {
    const equipment = characterDetail(starter, 'equipment');
    expect(equipment).toContain(`data-character-equipment="${starter.id}"`);
    expect(equipment).toContain(`${characterName(starter.id)}'s Conduits`);
    expect(equipment).toContain('Master Conduit');
    expect(equipment.match(/data-conduit-slot=/g)).toHaveLength(8);
    expect(equipment).not.toContain('<h2>Materials</h2>');
    expect(characterInformation()).toContain('No duplicate names on the same member');
    expect(equipment).not.toContain('data-information="equipment-information"');
    expect(homeHub(starter, false)).not.toContain('data-character-tab="equipment"');
  });
  it('shows fractional growth consistently on Home, Overview and upgrade previews', () => {
    const account = emptyAccount();
    const preview = characterDetail(starters[0], 'upgrade-1', account);
    const from = radiantStats(null, 'ember');
    const to = radiantStats(null, 'ember', { level: 1 });
    for (const key of ['hp', 'attack', 'defense', 'recovery'] as const)
      expect(preview.replace(/<[^>]*>/g, '')).toContain(`${formatStat(from[key])} &rarr; ${formatStat(to[key])}`);
    account.characters.ember = { level: 1, evolution: 1 };
    const legacy = homeHub(starters[0], false, account);
    for (const value of ['11.03', '87.4', '150%']) expect(legacy).toContain(`<strong>${value}</strong>`);
    const overview = characterDetail(starters[0], 'overview', account);
    for (const key of ['hp', 'attack', 'defense', 'recovery'] as const) expect(overview).toContain(`<strong>${formatStat(to[key])}</strong>`);
    expect(overview).not.toContain('000000000');
  });
});
