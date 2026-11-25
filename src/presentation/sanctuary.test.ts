import { describe, expect, it } from 'vitest';
import { sanctuaryRail, sanctuaryHeader, sanctuaryHelpDialog, sanctuaryContext, sanctuaryPages, isMenuPage, sanctuaryDestination } from './sanctuary';
import { inventoryHub } from './hub';
import { playScreenAllCategories } from './play-screen';
import { elements, infusionModes } from '../content/activities';
import { emptyAccount } from '../game/account';

describe('full sanctuary UI', () => {
  it('keeps primary navigation and direct utilities without a Menu sidebar', () => {
    for (const page of sanctuaryPages) {
      const html = sanctuaryHeader(page, 0, 0);
      expect(html).not.toContain('sanctuary-nav');
      expect(html).not.toContain('Show navigation');
      expect(html).not.toContain('Hide navigation');
      expect(html).not.toContain('sanctuary-header-controls');
      expect(html).not.toContain('sanctuary-menu');
      expect(html).toContain('id="open-settings"');
      expect(html).not.toContain('id="return-title"');
      for (const destination of ['inventory', 'collections']) {
        expect(html).toContain(`data-page="${destination}"`);
      }
      if (page !== 'home') expect(html).toContain('data-page="profile"');
      expect(html).not.toContain('class="sanctuary-home"');
      expect(html).not.toContain('class="sanctuary-dock"');
      // Kit markup only (D-497): nothing in the top bar or rail may match a legacy stylesheet, and the collapse toggles are gone.
      expect(html + sanctuaryRail(page)).not.toMatch(/class="(?!lk-|ui-icon|currency-icon)|data-menu-frame/);
    }
    for (const page of ['home', 'team', 'character', 'gameplay', 'events', 'inventory', 'stores', 'collections', 'squad', 'summon', 'story', 'battle', 'profile']) {
      expect(isMenuPage(page)).toBe(true);
    }
    expect(isMenuPage('settings')).toBe(false);
    expect(isMenuPage(undefined)).toBe(false);
  });
  it('keeps the rail separate from the contextual header and normalizes old Character/Squad links to Team', () => {
    for (const page of sanctuaryPages) expect(sanctuaryHeader(page, 0, 0)).not.toMatch(/sanctuary-dock|sanctuary-brand|Main destinations/);
    for (const page of ['home', 'team', 'gameplay', 'stores', 'summon', 'profile'] as const) {
      expect(sanctuaryRail(page)).toContain('aria-label="Primary navigation"');
      expect(sanctuaryRail(page)).toMatch(new RegExp(`data-page="${page}"[^>]+aria-current="page"`));
    }
    expect(sanctuaryRail('events')).toMatch(/data-page="gameplay"[^>]+aria-current="page"/);
    expect(sanctuaryRail('conduit-store')).toMatch(/data-page="stores"[^>]+aria-current="page"/);
    expect(sanctuaryRail('conduit-upgrade')).toMatch(/data-page="team"[^>]+aria-current="page"/);
    expect(sanctuaryRail('team')).toContain('Elemental-Bearers');
    // The rail (D-498 N2) carries the brand, decorative only; the top bar no longer has the wordmark.
    expect(sanctuaryRail('home')).toMatch(/<div class="lk-rail-brand" aria-hidden="true">[\s\S]*Last Light/);
    expect(sanctuaryRail('home').match(/class="lk-rail-item"/g)).toHaveLength(6);
    expect([...sanctuaryRail('home').matchAll(/data-page="([^"]+)"/g)].map(match => match[1])).toEqual(['home', 'team', 'gameplay', 'stores', 'summon', 'profile']);
    for (const page of sanctuaryPages) expect(sanctuaryHeader(page, 0, 0)).not.toContain('lk-wordmark');
    expect(sanctuaryDestination('character')).toBe('team');
    expect(sanctuaryDestination('squad')).toBe('team');
    expect(sanctuaryDestination('conduit-upgrade')).toBe('conduit-upgrade');
  });
  it('renders all three Team areas and contextual Help without changing balances', () => {
    for (const area of ['squad', 'bearers', 'creatures'] as const) {
      const context = sanctuaryContext('team', area);
      expect(context.match(/data-character-category=/g)).toHaveLength(3);
      expect(context).toContain(`data-character-category="${area}" aria-pressed="true"`);
    }
    const header = sanctuaryHeader('team', Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER);
    expect(header).toContain('Help for Elemental-Bearers');
    expect(header).toContain('aria-controls="sanctuary-help"');
    expect(sanctuaryHelpDialog('team')).toContain('id="sanctuary-help"');
    expect(header.match(/data-page="inventory"/g)).toHaveLength(2);
    expect(header).toContain('id="fractalis-balance">9007199254740991');
    expect(header).toContain('id="lycalis-balance">9007199254740991');
    expect(header).toContain('aria-label="Open Collections"');
    expect(header).toContain('aria-label="Open Settings"');
  });
  it('renders real currency without inventing a premium balance or level', () => {
    const html = sanctuaryHeader('home', 123);
    expect(html).toContain('id="fractalis-balance">123');
    expect(html).toContain('id="lycalis-balance">Unavailable');
    expect(sanctuaryHeader('home', 123, 10)).toContain('id="lycalis-balance">10');
    expect(sanctuaryHeader('inventory', null)).toContain('Unavailable');
    expect(html).toContain('aria-haspopup="dialog"');
  });
  it('exposes Profile as a reachable menu page with a contextual header', () => {
    const html = sanctuaryHeader('profile', 0, 0);
    expect(html).toContain('<h1 class="lk-sr-only" tabindex="-1">Profile</h1>');
    expect(sanctuaryHeader('profile', 0, 0, '', false)).not.toContain('<h1');
    expect(html).toContain('data-page="profile"');
    expect(sanctuaryDestination('profile')).toBe('profile');
  });
  it('separates holdings, stores and collections and exposes both Character categories', () => {
    expect(sanctuaryContext('inventory')).toBe('');
    expect(inventoryHub()).not.toMatch(/data-page="(?:archives|collections)"/);
    expect(inventoryHub()).not.toContain('data-page="conduit-store"');
    expect(sanctuaryContext('conduit-store')).toBe('');
    for (const page of ['archives', 'glossary'] as const) expect(sanctuaryContext(page)).toBe('');
    expect(sanctuaryContext('character')).toContain('data-character-category="bearers"');
    expect(sanctuaryContext('character')).toContain('data-character-category="creatures"');
    expect(sanctuaryContext('story')).toBe('');
    expect(sanctuaryContext('home')).toBe('');
  });
  it('keeps the Last Light emblem and wordmark in the rail and one Back control on every non-Home screen', () => {
    expect(sanctuaryHeader('home', 0, 0)).not.toContain('data-menu-back');
    expect(sanctuaryHeader('home', 0, 0)).not.toContain('lk-emblem');
    expect(sanctuaryRail('home')).toContain('lk-emblem');
    expect(sanctuaryRail('home')).toContain('lk-wordmark');
    for (const page of sanctuaryPages.filter(page => page !== 'battle' && page !== 'home')) {
      const header = sanctuaryHeader(page, 0, 0);
      expect(header.match(/data-menu-back/g)).toHaveLength(1);
      expect(header).toContain('aria-label="Back"');
      expect(sanctuaryHelpDialog(page)).toContain('aria-label="Close Help"');
      expect(header).not.toContain('aria-label="Close Menu"');
    }
  });
  it('limits global inventory to owned materials, separate from character equipment', () => {
    const html = inventoryHub();
    expect(html).not.toContain('artifact-slot');
    expect(html).not.toContain('Master Artifact');
    expect(html).not.toContain('equipment-panel');
    expect(html).toContain('No resources yet');
    const account = emptyAccount();
    account.materials = { 'botanic-common': 3, 'chaotic-omnic': 1, 'oceanic-rare': 0 };
    const owned = inventoryHub(account);
    expect(owned).toContain('Seed of Botanic');
    expect(owned).toContain('Soul of Chaotic');
    expect(owned).not.toContain('Shard of Aquatic');
    expect(owned).not.toContain('artifact-slot');
    expect(inventoryHub(null)).toContain('Resource inventory unavailable');
  });
  it('keeps canonical dungeon and infusion content while separating activity categories', () => {
    const html = playScreenAllCategories(undefined, { online: true, now: Date.parse('2026-11-08T00:00:00Z') });
    for (const element of elements) expect(html).toContain(element.dungeon);
    for (const mode of infusionModes) expect(html).toContain(mode.name);
    expect(html.match(/data-play-group/g)).toHaveLength(9);
    expect(html).toContain('id="gameplay-oblivion"');
    expect(html).not.toContain('Dungeon not playable yet');
    expect(html.match(/data-dungeon="/g)).toHaveLength(6);
    expect(html.match(/data-infusion="/g)).toHaveLength(7);
    expect(html).toContain('data-page="battle"');
    expect(html.match(/class="activity-picker"/g)).toHaveLength(2);
    expect(html.match(/data-play-picker/g)).toHaveLength(3);
    expect(html.match(/data-activity-choice=/g)).toHaveLength(22);
    expect(html).toContain('Tranquilitic · Prismatica');
    expect(html).not.toContain('LUMINOUS');
    expect(html).toContain('data-information="gameplay-information"');
  });
});
