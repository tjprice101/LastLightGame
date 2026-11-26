// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { emptyAccount } from '../game/account';
import { createBattle } from '../game/battle';
import { openingStarters, starters } from '../content/starters';
import { elements } from '../content/activities';
import { machineRules } from '../content/machines';
import { conduits, conduitEffect, getConduit } from '../content/conduits';
import { readableEffect, referencedEffect } from './effect-copy';
import { conduitEffectLines, effectLinesText } from './effect-lines';
import { defaultBindings } from '../game/hotkeys';
import { homeHub, characterHub } from './hub';
import { playScreenAllCategories } from './play-screen';
import { roseEvent } from './rose-event';
import { squadHub } from './roster';
import { summonHub } from './summon-screen';
import { archives } from './archives';
import { settingsPanel } from './settings-panel';
import { conduitStore } from './conduit-store';
import { conduitUpgradeMenu } from './conduit-upgrade';
import { machineComponentRulesText } from '../content/mechanical-components';
import { battleResults } from './battle-results';
import { unitReadout } from './unit-readout';
import { inventoryView } from './inventory';
import { itemShowcase } from './item-showcase';
import { sanctuaryHeader, sanctuaryHelpDialog } from './sanctuary';
import { loadAccount, ACCOUNT_KEY, summonCharacter } from '../game/account';
import { SAVE_KEY } from '../game/profile';
import { elementLabel } from './element-label';
import { homeScreen } from './home-screen';
import { teamScreen as referenceTeam } from './team-screen';
import { portrait } from './portrait';
import { onlineStores } from './stores-screen';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const plain = (text?: string | null): string => (text ?? '').replace(/\[([^[\]]+)\]/g, '$1');

const textContent = (markup: string) => markup.replace(/<[^>]*>/g, ' ');

describe('visible UI copy', () => {
  it('replaces mood text with rewards, saved results and usable screen guidance', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 0, evolution: 1 };
    account.squad = ['ember'];
    const home = homeHub(openingStarters[0], false, account);
    expect(home).toContain('View rewards, rates and pity');
    expect(home).toContain('Buy materials, profile frames and Conduits');
    const text = plain(textContent(playScreenAllCategories(account)));
    for (const phrase of ['practice with your saved squad and earn Prismatica',
      'Defeat Infernic enemies for materials', 'Captured copies can also be sold for Prismatica',
      'Challenge fellow Element-Bearers for a chance to recruit them']) expect(text).toContain(phrase);
    expect(text).not.toMatch(/grieving shores|same low endpoints|not a third creator|not a found creator|unfinished search/);
    expect(plain(inventoryView(account))).toContain('filter shows items shared by several');
  });
  it('gives each menu useful Help instead of one generic browsing paragraph', () => {
    for (const [page, phrase] of [
      ['home', 'Home shows your Squad leader, your three Squad slots'],
      ['home', 'The left rail opens Home, Elemental-Bearers, Play, Shop, Summon and Social'],
      ['team', 'cannot be sold or consumed'],
      ['inventory', 'Open chests here; equip Conduits in Team'],
      ['collections', 'defeat them to reveal loot'],
      ['stores', 'Buy materials in Material Exchange'],
      ['conduit-store', 'compare its current and maximum effects'],
      ['conduit-upgrade', 'Spend Broken Mechanical Components'],
      ['profile', 'View Story progress, collection totals'],
      ['battle', 'Training starts at wave 1'],
    ] as const) {
      expect(plain(sanctuaryHelpDialog(page))).toContain(phrase);
      expect(sanctuaryHelpDialog(page)).not.toContain('viewing never spends anything');
    }
  });
  it('uses player-facing language in activity, loot, Inventory and summon descriptions', () => {
    const account = emptyAccount();
    for (const html of [playScreenAllCategories(account), roseEvent(account), inventoryView(account), summonHub(account)]) {
      const text = textContent(html);
      expect(text).not.toMatch(/\bauthored\b|\batomically\b|independent weighted bundle rolls|linear interpolation|intentional difficulty walls|base quantity rounds|verified final-clear receipt/i);
    }
    expect(playScreenAllCategories(account)).toContain('Each victory earns one chest and a chance to recruit an Element-Bearer.');
    expect(plain(playScreenAllCategories(account))).toContain('Every Machine drops Broken Mechanical Components');
  });
  it('keeps developer notes, filler and advance system prompts out of rendered menus', () => {
    const account = emptyAccount();
    account.characters = Object.fromEntries(starters.map(starter => [starter.id, { level: 0, evolution: 1 }]));
    account.squad = ['ember'];
    account.calamityClears = { machines: 1 };
    account.calamiticTokens = 100;
    account.materials = { 'calamity-common': 1, 'feather-severed-dawn': 1, 'splinter-unmade-night': 1, 'fragment-of-rise': 1, 'shard-of-calamity': 1 };
    const before = structuredClone(account);
    const battle = createBattle();
    battle.phase = 'cleared';
    const surfaces = [
      playScreenAllCategories(emptyAccount()), playScreenAllCategories(account), roseEvent(account),
      inventoryView(account), archives(account),
      conduitStore(emptyAccount(), undefined, 'Calamitic'),
      conduitStore(account, undefined, 'Calamitic'), conduitStore(account),
      conduitUpgradeMenu(account), onlineStores(account, null, 'materials'),
      summonHub(account, 'standard'), summonHub(account, 'roses'),
      settingsPanel('system', defaultBindings, 1), battleResults(battle, []),
      ...battle.allies.map(unit => unitReadout(unit)),
      ...starters.map(starter => characterHub(starter, 'overview', account)),
      ...['home', 'team', 'inventory', 'gameplay', 'collections', 'stores', 'summon', 'profile'].map(page =>
        sanctuaryHeader(page as Parameters<typeof sanctuaryHeader>[0], 0, 0) + sanctuaryHelpDialog(page as Parameters<typeof sanctuaryHeader>[0])),
    ];
    const banned = /D-\d{3}|\b(?:RNG|atomic(?:ally)?|server-validated|first pass|not yet implemented|saved once)\b|independent (?:recruitment|weighted bundle|random stream)|before upgrading skills|unlocks after|you(?:'|’)ll later|harness the power|a testament to|seamlessly|embark|unleash|delve into(?! the Abyss)|until artwork is delivered/i;
    for (const html of surfaces) {
      const rendered = document.createElement('div');
      rendered.innerHTML = html;
      expect(rendered.textContent).not.toMatch(banned);
      for (const element of Array.from(rendered.querySelectorAll('[aria-label], [title]'))) {
        expect(element.getAttribute('aria-label') ?? '').not.toMatch(banned);
        expect(element.getAttribute('title') ?? '').not.toMatch(banned);
      }
    }
    const gameplay = plain(playScreenAllCategories(account));
    expect(gameplay).toContain('10% chance to recruit');
    expect(gameplay).toContain('Evo.2 (Uncommon) Lv.0');
    expect(gameplay).toContain('Rise’s constructs guard 25 floors.');
    const store = plain(conduitStore(account, undefined, 'Calamitic')).replace(/<[^>]+>/g, '');
    expect(store).toContain('100 Calamitic Tokens');
    expect(store).toContain('five-per-character limit');
    expect(conduitStore(emptyAccount(), undefined, 'Calamitic')).toContain('Clear a Calamity tier.');
    expect(account).toEqual(before);
  }, 60_000);
  it('never uses affinity aliases in element filters or presentation data sources', () => {
    const account = emptyAccount();
    account.characters = Object.fromEntries(starters.map(starter => [starter.id, { level: 0, evolution: 1 }]));
    account.squad = ['ember'];
    const team = referenceTeam(account, { view: 'bearers', selected: 'ember', element: '', sort: 'level' });
    const teamRoot = document.createElement('div');
    teamRoot.innerHTML = team;
    const archive = archives(account);
    for (const element of elements) {
      const filter = teamRoot.querySelector(`[data-team-element="${element.id}"]`);
      expect(filter?.textContent).toBe(element.name);
      expect(filter?.getAttribute('aria-pressed')).toBe('false');
      expect(archive).toContain(`<option value="${element.id}">${element.name}</option>`);
      expect(onlineStores(account, null, 'materials', element.id)).toContain(`${element.name} leveling and evolution material.`);
    }
    function check(directory: string): void {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) check(path);
        else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) {
          expect(readFileSync(path, 'utf8'), path).not.toMatch(/\.affinity\b/);
        }
      }
    }
    check(join(process.cwd(), 'src', 'presentation'));
  });
  it('uses canonical element names without affinity suffixes on labels, portraits and menu screens', () => {
    const account = emptyAccount();
    account.characters = Object.fromEntries(starters.map(starter => [starter.id, { level: 0, evolution: 1 }]));
    account.squad = ['ember'];
    const suffix = /\((?:peace|fire|water|wind|nature|dark matter & energy)\)/i;
    for (const starter of starters) {
      expect(starter.element).toBe(elements.find(element => element.id === starter.elementId)?.name);
      expect(portrait(starter)).not.toMatch(suffix);
      expect(characterHub(starter, 'overview', account)).not.toMatch(suffix);
      expect(homeScreen(starter, { ...account, squad: [starter.id] })).not.toMatch(suffix);
    }
    for (const element of elements) {
      expect(elementLabel(element.id)).toContain(`${element.name}</span>`);
      expect(elementLabel(element.id)).not.toMatch(suffix);
    }
    for (const markup of [archives(account), playScreenAllCategories(account), squadHub(account),
      summonHub(account, 'standard'), summonHub(account, 'roses'),
      referenceTeam(account, { view: 'bearers', selected: 'ember', element: '', sort: 'level' })]) {
      expect(markup).not.toMatch(suffix);
    }
  });
  it('keeps redundant instructions and implementation notes off primary screens without hiding decision-critical data', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 0, evolution: 1 };
    account.squad = ['ember'];
    account.fractalis = 10000;
    account.lycalis = 100;
    account.conduits = { 'vigil-core': 1 };
    const before = structuredClone(account);
    const primary = (html: string) => html.replace(/<dialog\b[^>]*>[\s\S]*?<\/dialog>/g, '');
    const inventory = primary(inventoryView(account));
    expect(inventory).not.toContain('Your currencies, materials and Conduits.');
    expect(inventory).not.toContain('Earn materials in');
    expect(inventory).not.toContain('Main currency');
    expect(inventory).not.toContain('Premium currency');
    expect(inventory).toContain('No resources yet');
    expect(inventory).not.toContain('data-inventory-resource="mechanical-components"');
    expect(inventory).not.toContain('data-page=');
    const store = primary(conduitStore(account));
    expect(store).not.toContain('Purchase requires confirmation.');
    expect(store).not.toContain('Mechanical drive');
    const storeText = document.createElement('div');
    storeText.innerHTML = store;
    expect(storeText.textContent).toContain(effectLinesText(conduitEffectLines('vigil-core'), { skipNotes: /^Any fraction is rounded once\.$/ }));
    expect(store).toContain('data-buy-conduit="vigil-core"');
    expect(store).toContain('Prismatica');
    const upgrades = primary(conduitUpgradeMenu(account));
    expect(upgrades).not.toContain('Restore your mechanisms');
    expect(upgrades).toContain('Not enough Broken Mechanical Components.');
    expect(upgrades).toContain('Current');
    expect(upgrades).toContain('Next · +1');
    const gameplay = playScreenAllCategories(account);
    expect(primary(gameplay)).not.toContain(machineComponentRulesText);
    expect(plain(gameplay)).toContain(plain(machineComponentRulesText));
    expect(primary(gameplay)).toContain(`Rare 5%-35% and Legendary 5%-20% from stage 1; Omnic 5%-15% from stage ${machineRules.omnicStage}. Each rate grows linearly to stage 35.`);
    expect(primary(gameplay)).not.toContain('no battles or rewards yet');
    expect(primary(squadHub(account))).not.toContain('Save to apply changes.');
    expect(primary(squadHub(account))).toContain('Save squad');
    const summon = primary(summonHub(account));
    expect(summon).not.toContain('You will confirm before spending.');
    expect(summon).not.toContain('Drop rates');
    expect(summon).toContain('Rates &amp; Information');
    expect(summon).toContain('Pity guarantees');
    expect(summon).toContain('<dt>Per draw</dt><dd><span><strong>10</strong> Null-Prismatica');
    expect(primary(sanctuaryHeader('inventory', 10000, 100) + sanctuaryHelpDialog('inventory'))).not.toContain('Prelude 0.1');
    expect(primary(sanctuaryHeader('inventory', 10000, 100) + sanctuaryHelpDialog('inventory'))).not.toContain('Each Adventure entry starts a new run.');
    expect(account).toEqual(before);
  });
  it('renames both currencies without changing legacy balances, assets or rejected draw behavior', () => {
    const account = emptyAccount();
    account.fractalis = Number.MAX_SAFE_INTEGER;
    account.lycalis = 9;
    account.characters.ember = { level: 0, evolution: 1 };
    const saved = JSON.stringify(account);
    const storage = {
      getItem: vi.fn((key: string) => key === ACCOUNT_KEY ? saved
        : key === SAVE_KEY ? JSON.stringify({ version: 1, starterId: 'ember' }) : null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    expect(loadAccount(storage).fractalis).toBe(Number.MAX_SAFE_INTEGER);
    expect(loadAccount(storage).lycalis).toBe(9);
    expect(storage.setItem).not.toHaveBeenCalled();
    expect(() => summonCharacter(storage, () => 0)).toThrow('10 Null-Prismatica');
    expect(storage.setItem).not.toHaveBeenCalled();
    const surfaces = [
      sanctuaryHeader('home', account.fractalis, account.lycalis), sanctuaryHelpDialog('home'),
      inventoryView(account),
      homeHub(openingStarters[0], false, account),
      characterHub(openingStarters[0], 'upgrade-0', account),
      conduitStore(account), playScreenAllCategories(account), roseEvent(account),
      summonHub(account, 'standard'), summonHub(account, 'roses'),
      itemShowcase([{ id: 'fractalis', amount: 12 }, { id: 'lycalis', amount: 2 }], 'Currencies'),
    ];
    for (const html of surfaces) {
      expect(textContent(html)).not.toMatch(/\b(?:Fractalis|Lycalis|Lysalis)\b/i);
      expect(html).not.toMatch(/(?:aria-label|title)="[^"]*(?:Fractalis|Lycalis|Lysalis)/i);
    }
    const header = surfaces[0];
    expect(header).toContain('Prismatica');
    expect(header).toContain('Null-Prismatica');
    expect(header).toContain(`id="fractalis-balance">${Number.MAX_SAFE_INTEGER}`);
    expect(header).toContain('id="lycalis-balance">9');
    expect(header).toContain('currencies/fractalis.png');
    expect(header).toContain('currencies/lycalis.png');
    expect(inventoryView(account)).toContain('<dt class="lk-stat-label">Null-Prismatica</dt>');
  });
  it('uses spaced slashes for counts and middle dots for labels, never tildes', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 0, evolution: 1 };
    account.squad = ['ember'];
    const battle = createBattle();
    battle.phase = 'cleared';
    const surfaces = [
      homeHub(openingStarters[0], false, account),
      characterHub(openingStarters[0], 'overview', account),
      playScreenAllCategories(account), roseEvent(account), squadHub(account),
      summonHub(account, 'standard'), summonHub(account, 'roses'),
      archives(account), settingsPanel('system', defaultBindings, 1),
      conduitStore(account), battleResults(battle, []),
      ...battle.allies.map((unit) => unitReadout(unit)),
      ...elements.map((element) => element.affinity),
      ...conduits.map((conduit) => readableEffect(conduit.effect)),
    ];
    for (const markup of surfaces) {
      const text = textContent(markup);
      expect(text).not.toContain('~');
      // Preserve the approved literal mitigation formula; prose alternatives and counts still require spacing.
      const prose = text.replaceAll('`D/(D + enemy Defense)`', '');
      expect(prose, prose.match(/.{0,35}(?:\S\/|\/\S).{0,35}/g)?.join('\n')).not.toMatch(/\S\/|\/\S/);
      expect(text).not.toMatch(/\b(?:levels?|forms?|stage|quantities|separate|Rare|Legendary|Omnic)\d/i);
    }
    expect(textContent(characterHub(openingStarters[0], 'upgrade-1', account))).toMatch(/Owned \/ Required/);
    expect(textContent(squadHub(account))).toContain('1 / 3 slots filled');
    expect(textContent(characterHub(openingStarters[0], 'overview', account))).toContain('Lv.0 · Evo.1');
  });
  it('fixes the exact event caption and preserves numeric values and asset paths', () => {
    const html = roseEvent(emptyAccount());
    expect(html).toContain('<dt class="lk-stat-label">Stages</dt><dd class="lk-stat-value">35</dd>');
    expect(html).toContain('<dt class="lk-stat-label">Enemy levels</dt><dd class="lk-stat-value">80-140</dd>');
    expect(html).toContain('banners/roses-banner.png');
    expect(unitReadout(createBattle().allies[0])).toContain('HP 220 / 220');
  });
});
