import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { archives } from './archives';
import { emptyAccount } from '../game/account';
import { conduits } from '../content/conduits';
import { masterConduits as allMasters } from '../content/master-conduits';
import { elements } from '../content/activities';
import { starters as allStarters } from '../content/starters';
import { characterReleased } from '../content/release-visibility';
const starters = allStarters.filter(character => characterReleased(character.id));
const masterConduits = allMasters.filter(master => characterReleased(master.character));
import { characterArt, characterName } from '../content/character-art';
import { sanctuaryHeader, sanctuaryContext, isMenuPage } from './sanctuary';
import { inventoryHub, characterHub } from './hub';
import { elementLabel } from './element-label';
import { elementAssetIds } from '../content/element-migration';
import { formatStat } from '../content/combat';
import { radiantFlares, resolveRadiantStarterStats } from '../content/combat-kits';
import { radiantAttunementName, radiantCharacterLoadout } from './character-combat';
import { conduitEffectHtml } from './effect-lines';

describe('unified Archives', () => {
  it('keeps Collections Information focused on rules without a character biography list', () => {
    const html = archives(emptyAccount());
    const dialog = html.match(/<dialog\b[^>]*id="collections-information"[\s\S]*?<\/dialog>/)?.[0];
    expect(dialog).toBeDefined();
    expect(dialog?.replace(/[[\]]/g, '')).toContain('Other forms preview Lv.0 without Conduits');
    expect(dialog).not.toContain('Element-Bearer identities');
    for (const starter of starters) expect(dialog).not.toContain(starter.description);
  });

  it('keeps ownership, form rarity and effects visible without requiring detail dialogs', () => {
    const html = archives(emptyAccount(), 'conduits');
    expect(html).toContain('data-page="conduit-store"><span>Conduit Store</span>');
    const card = html.slice(html.indexOf('data-archive-character="ember"'), html.indexOf('data-information="archive-kit-ember-1"'));
    expect(card).toContain('aria-label="5-star character"');
    expect(card).toContain('aria-label="Common rarity"');
    expect(card).toContain('<p class="lk-col-line" data-archive-ownership>Not owned</p>');
    expect(html.match(/data-archive-effect>/g)).toHaveLength(conduits.filter(entry => entry.rarity !== 'Calamitic').length + masterConduits.length);
  });
  it('disables native image drag previews so locked art cannot reveal its colored drag ghost', () => {
    const html = archives(emptyAccount());
    const images = html.match(/<img\b[^>]*src="[^"]*\/(?:characters|enemies|conduits)\/[^"]*"[^>]*>/g) ?? [];
    expect(images.length).toBeGreaterThan(0);
    for (const image of images) expect(image).toContain('draggable="false"');
  });
  it('groups the four galleries with compact controls and one visible default panel', () => {
    const html = archives(emptyAccount());
    expect(html.match(/data-archive-gallery=/g)).toHaveLength(4);
    expect(html.match(/class="lk-col-sr" id="archive-/g)).toHaveLength(4);
    expect(html).not.toContain('data-menu-page');
    expect(html).toContain('id="archive-characters" class="lk-col-panel" data-archive-panel="characters" aria-labelledby="archive-characters-heading">');
    expect(html).toContain('id="archive-conduits" class="lk-col-panel" data-archive-panel="conduits" aria-labelledby="archive-conduits-heading" hidden>');
    expect(html).toContain('id="archive-creatures" class="lk-col-panel" data-archive-panel="creatures" aria-labelledby="archive-creatures-heading" hidden>');
    expect(archives(emptyAccount(), 'creatures')).toContain('id="archive-creatures" class="lk-col-panel" data-archive-panel="creatures" aria-labelledby="archive-creatures-heading">');
  });

  it('previews all characters without granting ownership and shows real owned forms and effective stats', () => {
    const account = emptyAccount();
    account.characters.ember = { level: 0, evolution: 2, weaponRank: 0 };
    account.conduits = { 'vigil-core': 1 };
    account.conduitEquipment = { ember: ['vigil-core', null, null, null, null, null, null, null] };
    account.masterConduits = { 'master-ember-1': 1 };
    account.masterEquipment = { ember: 'master-ember-1' };
    const before = structuredClone(account);
    const html = archives(account);
    for (const starter of starters) expect(html).toContain(`data-archive-character="${starter.id}"`);
    expect(html).toContain('Current form · Lv.0');
    expect(html).toContain('<p class="lk-col-line" data-archive-ownership>Not owned</p>');
    expect(html).toContain('<p class="lk-col-line" data-archive-ownership>Reached form</p>');
    expect(html).toContain('<p class="lk-col-line" data-archive-ownership>Evolution not reached</p>');
    expect(html).toContain('Level 0 preview');
    expect(html).not.toMatch(/ \/ (Silhouette|Art locked|Art revealed|Loot locked|Loot revealed|Includes equipped Conduits)/);
    expect(html).not.toContain('Current saved stats');
    expect(html.match(/data-archive-character=/g)).toHaveLength(starters.length * 6);
    expect(html.match(/data-archive-character="[^"]+"[^>]*data-revealed/g)).toHaveLength(2);
    expect(html.match(/data-archive-character="[^"]+"[^>]*data-state="locked"/g)).toHaveLength(starters.length * 6 - 2);
    for (const starter of starters) for (let evolution = 1; evolution <= 6; evolution++) {
      expect(html).toContain(`data-archive-character="${starter.id}" data-form="${evolution}"`);
      expect(html).toContain(characterName(starter.id, evolution));
    }
    expect(html).toContain(characterArt('ember', 2).title);
    expect(html).toContain('aria-label="Uncommon rarity"');
    expect(html).toContain('aria-label="5-star character"');
    expect(html).toContain('aria-label="7-star character"');
    const current = html.match(/<dialog\b[^>]*id="archive-kit-ember-2"[\s\S]*?<\/dialog>/)?.[0];
    const preview = html.match(/<dialog\b[^>]*id="archive-kit-ember-1"[\s\S]*?<\/dialog>/)?.[0];
    const loadout = radiantCharacterLoadout(account, 'ember')!.loadout;
    const previewLoadout = radiantCharacterLoadout(null, 'ember', { level: 0, evolution: 1, weaponRank: 0 })!.loadout;
    for (const value of Object.values(resolveRadiantStarterStats(loadout))) expect(current).toContain(formatStat(value));
    for (const value of Object.values(resolveRadiantStarterStats(previewLoadout))) expect(preview).toContain(formatStat(value));
    expect(current).toContain(radiantAttunementName(loadout));
    expect(preview).toContain('Equinox');
    expect(current).toContain(radiantFlares.ember.sparkling.name);
    expect(current).toContain('Cinder Cleave');
    expect(html).toContain('Current combat kit');
    expect(account).toEqual(before);
  });

  it('catalogs every Conduit with supplied artwork, effects and saved counts', () => {
    const account = emptyAccount();
    account.conduits = { 'bastion-lock': 3 };
    account.calamityClears = { machines: 1 };
    const html = archives(account, 'conduits');
    for (const conduit of conduits) {
      expect(html).toContain(`data-archive-conduit="${conduit.id}"`);
      const card = html.match(new RegExp(`<li [^>]*data-archive-conduit="${conduit.id}"[^>]*>`))?.[0];
      expect(card).toBeDefined();
      expect(card).toContain(conduit.id === 'bastion-lock' ? 'data-revealed' : 'data-state="locked"');
      // D-501: the same exact rules as labelled lines on each card.
      expect(html).toContain(conduitEffectHtml(conduit.id, 0, { compact: true }));
    }
    expect(html).toContain('Owned 3');
    const conduitsSection = html.slice(html.indexOf('id="archive-conduits"'), html.indexOf('id="archive-creatures"'));
    expect(conduitsSection).not.toContain('Master Conduit artwork pending');
    expect(conduitsSection.match(/assets\/master-conduits\/master-[a-z]+-[123]\.png\?v=[0-9a-f]{16}/g)).toHaveLength(84);
    expect(conduitsSection.match(/data-archive-master=/g)).toHaveLength(masterConduits.length);
    for (const conduit of conduits) {
      if (conduit.art) expect(html).toContain(`assets/conduits/${conduit.art}.png`);
      else expect(html).toContain('Artwork pending');
    }
    const fullArchive = archives(account);
    for (const gallery of ['characters', 'conduits', 'creatures']) {
      expect(fullArchive).toContain(`id="archive-${gallery}-heading"`);
    }
  });

  it('keeps unowned and unavailable Conduit art silhouetted without changing holdings', () => {
    for (const account of [emptyAccount(), { ...emptyAccount(), conduits: { 'vigil-core': 0 } }, null]) {
      const before = structuredClone(account);
      const html = archives(account, 'conduits');
      expect(html.match(/<li [^>]*data-archive-(?:conduit|master)="[^"]+"[^>]*data-state="locked"/g)).toHaveLength(conduits.filter(entry => entry.rarity !== 'Calamitic').length + masterConduits.length);
      expect(html).not.toContain('data-revealed');
      expect(html).toContain('Everything else stays silhouetted');
      if (!account) expect(html).toContain('Ownership unavailable');
      expect(account).toEqual(before);
    }
  });

  it('reveals Master Conduit art only when that Master is owned', () => {
    const html = archives({ ...emptyAccount(), masterConduits: { 'master-ember-1': 1 } }, 'conduits');
    expect(html.match(/data-revealed/g)).toHaveLength(1);
    expect(html.match(/<li [^>]*data-archive-(?:conduit|master)="[^"]+"[^>]*data-state="locked"/g)).toHaveLength(conduits.filter(entry => entry.rarity !== 'Calamitic').length + masterConduits.length - 1);
    const css = readFileSync(new URL('../ui-kit/screens/collections.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.lk-col-card\[data-state="locked"\] \.lk-col-art \.master-art \{ background: none; border-color: transparent; \}/);
    for (const entry of masterConduits) {
      const card = html.match(new RegExp(`<li [^>]*data-archive-master="${entry.id}"[\\s\\S]*?<\\/li>`))?.[0];
      expect(card).toContain(entry.id === 'master-ember-1' ? 'data-revealed' : 'data-state="locked"');
      expect(card).toContain(entry.id === 'master-ember-1' ? 'class="lk-col-art"' : 'class="lk-col-art unreached-character-art"');
      expect(card).toContain('class="master-art master-element-art"');
    }
  });

  it('retains discovery locks and explicitly reports unavailable saves', () => {
    const locked = archives(emptyAccount(), 'creatures');
    expect(locked).not.toContain('>Goblin</h3>');
    expect(locked.slice(locked.indexOf('id="archive-creatures"'))).not.toContain('data-element="chaotic"');
    const account = emptyAccount();
    account.creatures['adventure:goblin'] = { defeated: false };
    const revealed = archives(account, 'creatures');
    expect(revealed).toContain('<h3 class="lk-col-name">Goblin</h3>');
    expect(revealed).toContain('data-element="botanic"');
    expect(revealed).not.toContain('Drop pool and chances');
    const unavailable = archives(null);
    expect(unavailable).toContain('Ownership unavailable');
    expect(unavailable).toContain('Elemental-Devourer and Machine discoveries unavailable');
    expect(unavailable).not.toContain('Owned 0');
    expect(unavailable).not.toContain('<p class="lk-col-line" data-archive-ownership>Not owned</p>');
    expect(unavailable).not.toContain('Art locked');
    expect(unavailable.match(/data-archive-character="[^"]+"[^>]*data-state="locked"/g)).toHaveLength(starters.length * 6);
    expect(unavailable).not.toContain('data-revealed');
  });

  it('routes galleries through Collections instead of Inventory and retains legacy aliases', () => {
    expect(isMenuPage('archives')).toBe(true);
    expect(isMenuPage('glossary')).toBe(true);
    expect(sanctuaryHeader('archives', 0)).toContain('Archives');
    expect(sanctuaryHeader('glossary', 0)).toContain('Archives');
    expect(isMenuPage('collections')).toBe(true);
    expect(sanctuaryContext('archives')).toBe('');
    expect(sanctuaryHeader('archives', 0).match(/data-menu-back/g)).toHaveLength(1);
    expect(archives(emptyAccount(), 'conduits')).not.toContain('Recovered ancient-war mechanism');
    expect(sanctuaryHeader('home', 0)).toContain('data-page="collections"');
    expect(sanctuaryContext('inventory') + inventoryHub()).not.toContain('data-page="archives"');
    expect(characterHub(starters[0], 'overview')).not.toContain('data-page="archives"');
    expect(elementLabel('tranquilitic')).toContain('Tranquilitic</span>');
    expect(elementLabel('tranquilitic')).not.toContain('(Peace)');
    expect(elementLabel('tranquilitic')).toContain('assets/elements/tranquilitic.png');
    for (const element of elements) {
      expect(elementLabel(element.id)).toContain(`assets/elements/${elementAssetIds[element.id]}.png`);
      expect(elementLabel(element.id)).toContain(element.name);
    }
  });
});
