/**
 * Collections (D-498 step N7c, D-499 frames): one kit screen with four galleries (Characters, Conduits, Creatures,
 * Story Codex) as tabs. Each gallery is one row of finding tools, one results line and one grid of cards in the
 * stage's single scroll body; no pages. Rules, combat kits, Conduit details, lore and loot tables live behind
 * information dialogs (shared dialog look until N8). Browsing never writes the account.
 */
import { storyCodex, storyCodexProgress } from './story-codex';
import { starters as allStarters } from '../content/starters';
import { characterName } from '../content/character-art';
import { characterRarity, displayEvolution } from '../content/progression';
import { elements, materialRarities } from '../content/activities';
import { conduits, conduitEffect } from '../content/conduits';
import { plainEffect, readableEffect } from './effect-copy';
import { ownedProgress, type Account } from '../game/account';
import { portrait } from './portrait';
import { characterRating } from './character-rating';
import { characterRole } from './character-role';
import { conduitIcon, conduitRarity, conduitDetails, conduitLore } from './conduit-store';
import { conduitElementLabel, conduitElementTheme, omnicTheme } from './conduit-element';
import { calamiticStoreUnlocked } from '../content/calamitic-conduits';
import { creatureGlossary, creatureDiscoveries } from './creature-glossary';
import { elementLabel } from './element-label';
import { kitInformation } from './information';
import { radiantCharacterLoadout, radiantCharacterSheet, radiantUnavailable } from './character-combat';
import { masterChest, masterConduits as allMasters } from '../content/master-conduits';
import { masterConduitIcon } from './master-conduits';
import { radiantMasterEffect } from './master-text';
import { escapeDialogText } from './game-dialog';
import { getStarter } from '../content/starters';
import { characterReleased } from '../content/release-visibility';
import { button, screen, text, type Html } from '../ui-kit/html';

const starters = allStarters.filter(character => characterReleased(character.id));
const masterConduits = allMasters.filter(master => characterReleased(master.character));

const galleries = [
  { id: 'characters', tab: 'Characters', name: 'Character Archive' },
  { id: 'conduits', tab: 'Conduits', name: 'Conduit Archive' },
  { id: 'creatures', tab: 'Creatures', name: 'Elemental-Devourer &amp; Machine Glossary' },
  { id: 'story', tab: 'Story Codex', name: 'Story Codex' },
] as const;
export type ArchiveGallery = (typeof galleries)[number]['id'];

export function isArchiveGallery(value: unknown): value is ArchiveGallery {
  return galleries.some(gallery => gallery.id === value);
}

const option = (value: string, label: string) => `<option value="${value}">${label}</option>`;
const field = (label: string, control: Html, wide = false) =>
  `<label class="lk-col-field${wide ? ' lk-col-search' : ''}"><span class="lk-eyebrow">${label}</span>${control}</label>`;
const select = (attrs: string, label: string, options: readonly (readonly [string, string])[]) =>
  `<select class="lk-select" data-native-select ${attrs} aria-label="${label}">${options.map(([value, name]) => option(value, name)).join('')}</select>`;
/** Native lazy loading: a gallery holds every form, so art outside the view waits until it scrolls near. */
const lazy = (html: Html) => html.replace(/<img /g, '<img loading="lazy" ');

/** One collection card: framed art, a name, short lines and its actions. Locked cards silhouette their art. */
function collectionCard(o: { hooks: string; accent?: string; locked: boolean; art: Html; badge?: Html; name: string; lines: Html; actions: Html; index: number }): Html {
  return `<li class="lk-col-card lk-frame" style="--lk-i:${Math.min(o.index, 12)}" ${o.hooks}${o.accent ? ` data-accent="${o.accent}"` : ''}${o.locked ? ' data-state="locked"' : ''}>
    <span class="lk-col-art${o.locked ? ' unreached-character-art' : ''}" data-archive-art aria-hidden="true">${o.art}</span>${o.badge ? `<span class="lk-col-badge">${o.badge}</span>` : ''}
    <div class="lk-col-copy"><h3 class="lk-col-name" data-archive-name>${o.name}</h3>${o.lines}</div>
    <div class="lk-col-actions">${o.actions}</div>
  </li>`;
}

function characterArchive(account: Account | null): Html {
  const total = starters.length * 6;
  const tools = `<div class="lk-col-tools" role="search" aria-label="Character archive filters">
      ${field('Element', select('data-character-filter="element"', 'Element', [['', 'All elements'], ...elements.map(element => [element.id, element.name] as const)]))}
      ${field('Rarity', select('data-character-filter="rarity"', 'Rarity', [['', 'All rarities'], ...[...materialRarities, 'Calamitic'].map(rarity => [rarity, rarity] as const)]))}
      ${field('Ownership', select('data-character-filter="ownership"', 'Ownership', [['', 'All characters'], ['owned', 'Owned'], ['unowned', 'Not owned']]))}
      ${field('Forms', select('data-character-filter="discovery"', 'Form discovery', [['', 'All forms'], ['revealed', 'Reached'], ['locked', 'Unreached']]))}
      ${field('Stars', select('data-character-filter="stars"', 'Stars', [['', 'All stars'], ...[1, 2, 3, 4, 5, 6, 7].map(stars => [String(stars), `${stars}-star`] as const)]))}
      ${button({ label: 'Reset', variant: 'quiet', attrs: 'data-reset-character-filters' })}
    </div>
    <div class="lk-col-bar"><p class="lk-col-results" data-character-filter-result role="status">${total} / ${total} forms shown</p>
      ${button({ label: 'Manage Element-Bearers', variant: 'quiet', attrs: 'data-page="character"' })}</div>`;
  let index = 0;
  const cards = starters.flatMap(starter => {
    const owned = !!account?.characters[starter.id];
    const progress = owned && account ? ownedProgress(account, starter.id) : undefined;
    return Array.from({ length: 6 }, (_, form) => {
      const evolution = form + 1;
      const revealed = !!progress && progress.evolution >= evolution;
      const current = progress?.evolution === evolution;
      const rise = current && progress?.ascension?.stats === true;
      const radiant = current ? radiantCharacterLoadout(account, starter.id)
        : radiantCharacterLoadout(null, starter.id, { level: 0, evolution, weaponRank: 0 });
      const ownership = !account ? 'Ownership unavailable' : !owned ? 'Not owned' : current ? `Current form · Lv.${progress?.level}` : revealed ? 'Reached form' : 'Evolution not reached';
      const title = `${characterName(starter.id, evolution, rise)} · Evo.${displayEvolution(starter.id, evolution)}`;
      // One lead line (role, standing, which kit), then the shared sheet; element, stars and rarity are in its profile.
      const kit = kitInformation(`archive-kit-${starter.id}-${evolution}`, title, `<div class="lk-sheet">
        <p class="lk-sheet-lead">${characterRole(starter.id)}<span>${ownership}</span><strong>${current ? 'Current combat kit' : 'Form combat-kit preview'}</strong>${current ? '' : '<span>Level 0 preview</span>'}</p>
        ${radiant ? `${radiant.issue ? `<p role="alert">${escapeDialogText(radiant.issue)}</p>` : ''}${radiantCharacterSheet(radiant.loadout)}` : radiantUnavailable()}</div>`, 'Combat kit');
      return collectionCard({
        hooks: `data-archive-character="${starter.id}" data-form="${evolution}" data-filter-element="${starter.elementId}" data-filter-rarity="${characterRarity(starter.id, evolution)}" data-filter-ownership="${!account ? 'unavailable' : owned ? 'owned' : 'unowned'}" data-filter-discovery="${!account ? 'unavailable' : revealed ? 'revealed' : 'locked'}" data-filter-stars="${starter.stars}"${revealed ? ' data-revealed' : ''}`,
        accent: starter.elementId, locked: !revealed, index: index++,
        art: lazy(portrait(starter, evolution, rise)), badge: `Evo.${displayEvolution(starter.id, evolution)}`,
        name: text(starter.name),
        lines: `<span class="lk-col-tags">${elementLabel(starter.elementId)}${characterRating(starter.id, evolution, rise)}</span><p class="lk-col-line" data-archive-ownership>${ownership}</p>`,
        actions: kit,
      });
    });
  });
  return `${tools}<ul class="lk-col-grid" aria-label="Element-Bearer forms">${cards.join('')}</ul>`;
}

export const conduitSearchScopes = [
  { id: 'all', name: 'Everything' },
  { id: 'name', name: 'Name' },
  { id: 'effect', name: 'Effect' },
  { id: 'ability', name: 'Ability term' },
  { id: 'lore', name: 'Lore' },
] as const;

function shownConduits(account: Account | null) {
  return conduits.filter(conduit => conduit.rarity !== 'Calamitic' || calamiticStoreUnlocked(account));
}

function conduitArchive(account: Account | null): Html {
  const shown = shownConduits(account);
  const rarities = [...new Set(shown.map(conduit => conduit.rarity as string)), 'Master'];
  const total = shown.length + masterConduits.length;
  const ownership = (owned: boolean) => !account ? 'unavailable' : owned ? 'owned' : 'unowned';
  const tools = `<div class="lk-col-tools" role="search" aria-label="Conduit archive filters">
      ${field('Search', '<input class="lk-input" type="search" data-conduit-search placeholder="Name, effect, [Burn], Flare…" aria-label="Search Conduits" autocomplete="off">', true)}
      ${field('Search in', select('data-conduit-search-scope', 'Search in', conduitSearchScopes.map(scope => [scope.id, scope.name] as const)))}
      ${field('Rarity', select('data-conduit-filter="rarity"', 'Rarity', [['', 'All rarities'], ...rarities.map(rarity => [rarity, rarity] as const)]))}
      ${field('Ownership', select('data-conduit-filter="ownership"', 'Ownership', [['', 'All Conduits'], ['owned', 'Owned'], ['unowned', 'Not owned']]))}
      ${button({ label: 'Reset', variant: 'quiet', attrs: 'data-reset-conduit-filters' })}
    </div>
    <div class="lk-col-bar"><p class="lk-col-results" data-conduit-filter-result role="status">${total} / ${total} Conduits shown</p>
      <span class="lk-col-links">${button({ label: 'Conduit Store', variant: 'quiet', attrs: 'data-page="conduit-store"' })}${button({ label: 'Conduit Upgrade', variant: 'quiet', attrs: 'data-page="conduit-upgrade"' })}</span></div>`;
  let index = 0;
  const ordinary = shown.map(conduit => {
    const count = account?.conduits?.[conduit.id] ?? 0;
    const level = account?.conduitUpgrades?.[conduit.id];
    return collectionCard({
      hooks: `data-archive-conduit="${conduit.id}" data-filter-rarity="${conduit.rarity}" data-filter-ownership="${ownership(count > 0)}"${count > 0 ? ' data-revealed' : ''} ${omnicTheme(conduit.id)}`,
      locked: count === 0, index: index++, art: lazy(conduitIcon(conduit.id, level)), name: text(conduit.name),
      lines: `<span class="lk-col-tags" data-archive-meta>${conduitRarity(conduit.id)}<span class="lk-col-own">${account ? `Owned ${count}` : 'Ownership unavailable'}</span></span>
        <p class="lk-col-effect" data-archive-effect>${readableEffect(conduitEffect(conduit, level))}</p>`,
      actions: kitInformation(`archive-conduit-${conduit.id}`, conduit.name, conduitDetails(conduit.id, level, count > 0), 'Details'),
    });
  });
  const masters = masterConduits.map(entry => {
    const owned = account?.masterConduits?.[entry.id] === 1;
    const bearer = getStarter(entry.character);
    const effect = escapeDialogText(radiantMasterEffect(entry.id));
    return collectionCard({
      hooks: `${conduitElementTheme(bearer.elementId)} data-archive-master="${entry.id}" data-filter-rarity="Master" data-filter-ownership="${ownership(owned)}"${owned ? ' data-revealed' : ''}`,
      locked: !owned, index: index++, art: lazy(masterConduitIcon(entry.id)), name: text(entry.name),
      lines: `<span class="lk-col-tags" data-archive-meta><span class="lk-col-own">Omnic Master · ${bearer.name}</span>${conduitElementLabel(bearer.elementId)}<span class="lk-col-own">${account ? owned ? 'Owned' : 'Not owned' : 'Ownership unavailable'}</span></span>
        <p class="lk-col-effect" data-archive-effect>${readableEffect(effect)}</p>`,
      actions: kitInformation(`archive-master-${entry.id}`, entry.name, `${conduitElementLabel(bearer.elementId)}${conduitLore(entry.lore)}<p>${plainEffect(effect)}</p>
        <p>Choose from a ${masterChest.name}. Final Machines boss: ${masterChest.chance * 100}% chest drop. Every Calamity EX+3 chest contains two guaranteed Master chests. Character-specific; cannot be upgraded.</p>`, 'Details'),
    });
  });
  return `${tools}<ul class="lk-col-grid lk-col-grid-conduits" aria-label="Conduits">${ordinary.join('')}${masters.join('')}</ul>`;
}

function galleryCount(id: ArchiveGallery, account: Account | null): string {
  if (!account) return '';
  if (id === 'characters') {
    const reached = starters.reduce((sum, starter) => sum + (account.characters[starter.id] ? ownedProgress(account, starter.id).evolution : 0), 0);
    return `${reached.toLocaleString('en-US')} / ${(starters.length * 6).toLocaleString('en-US')}`;
  }
  if (id === 'conduits') {
    const shown = shownConduits(account);
    const owned = shown.filter(conduit => (account.conduits?.[conduit.id] ?? 0) > 0).length + masterConduits.filter(entry => account.masterConduits?.[entry.id] === 1).length;
    return `${owned.toLocaleString('en-US')} / ${(shown.length + masterConduits.length).toLocaleString('en-US')}`;
  }
  if (id === 'creatures') {
    const { seen, total } = creatureDiscoveries(account);
    return `${seen.toLocaleString('en-US')} / ${total.toLocaleString('en-US')}`;
  }
  const { unlocked, total } = storyCodexProgress(account);
  return `${unlocked} / ${total}`;
}

const collectionsRules = `<h3>Forms and stats</h3><p>Color marks reached Element-Bearer forms and owned Conduits. Everything else stays silhouetted.</p><p>Your current forms show equipped stats. Other forms preview Lv.0 without Conduits. Stars and form rarity are separate.</p>
    <h3>Enemy discovery</h3><p>Encounter an enemy to reveal its identity and lore; defeat it to reveal its loot table.</p><p>Loot quantities are equally likely within each range. Each rarity rolls separately, with no pity. See each loot table for quantities and chances.</p>
    <h3>Captures</h3><p>50% per kill in Heaven, Abyss, Treasury and Sanctuary. Crimson Roses has the same chance up to enemy Lv.120. No captures in Story, Training or elemental dungeons.</p><p>Captures keep their form and skills, cap at Lv.60 and sell by form, not level.</p>`;

export function archives(account: Account | null, selected: ArchiveGallery = 'characters', arrive = false): string {
  const tabs = `<div class="lk-seg lk-col-tabs" role="group" aria-label="Collections galleries">${galleries.map(gallery => {
    const count = galleryCount(gallery.id, account);
    return `<button type="button" data-archive-gallery="${gallery.id}" aria-label="${gallery.name}${count ? `, ${count}` : ''}" aria-controls="archive-${gallery.id}" aria-pressed="${selected === gallery.id}">${gallery.tab}${count ? `<small class="lk-col-count">${count}</small>` : ''}</button>`;
  }).join('')}</div>`;
  const body = `<div class="lk-col" data-collections-root>
    ${tabs}
    ${!account ? '<p class="lk-col-alert" role="alert">Ownership and discoveries unavailable. Check the save error. You can still browse the catalog.</p>' : ''}
    ${galleries.map(gallery => `<section id="archive-${gallery.id}" class="lk-col-panel" data-archive-panel="${gallery.id}" aria-labelledby="archive-${gallery.id}-heading"${selected === gallery.id ? '' : ' hidden'}>
      <h2 class="lk-col-sr" id="archive-${gallery.id}-heading" tabindex="-1">${gallery.name}</h2>
      ${gallery.id === 'characters' ? characterArchive(account) : gallery.id === 'conduits' ? conduitArchive(account) : gallery.id === 'story' ? storyCodex(account) : creatureGlossary(account)}
    </section>`).join('')}
  </div>`;
  return screen({
    page: 'collections', title: 'Collections', flavour: 'Every form, Conduit and enemy the beacons remember.', arrive,
    actions: kitInformation('collections-information', 'Collections', collectionsRules), body,
  });
}

export function bindArchives(host: HTMLElement): void {
  const filters = Array.from(host.querySelectorAll<HTMLSelectElement>('[data-character-filter]'));
  const cards = Array.from(host.querySelectorAll<HTMLElement>('[data-archive-character]'));
  const filterCards = (): void => {
    let shown = 0;
    for (const card of cards) {
      card.hidden = !filters.every((filter) => !filter.value ||
        card.getAttribute(`data-filter-${filter.dataset.characterFilter}`) === filter.value);
      if (!card.hidden) shown++;
    }
    const result = host.querySelector<HTMLElement>('[data-character-filter-result]');
    if (!result) throw new Error('Character archive filter status is missing.');
    result.textContent = shown ? `${shown} / ${cards.length} forms shown` : 'No forms match these filters.';
  };
  filters.forEach((filter) => filter.addEventListener('change', filterCards));
  host.querySelector('[data-reset-character-filters]')?.addEventListener('click', () => {
    filters.forEach((filter) => {
      filter.value = '';
      filter.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  host.querySelectorAll<HTMLButtonElement>('[data-archive-gallery]').forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.archiveGallery;
      if (!isArchiveGallery(selected)) throw new Error('Unknown archive gallery.');
      host.querySelectorAll<HTMLButtonElement>('[data-archive-gallery]').forEach((entry) => {
        entry.setAttribute('aria-pressed', String(entry === button));
      });
      for (const gallery of galleries) {
        const panel = host.querySelector<HTMLElement>(`#archive-${gallery.id}`);
        if (!panel) throw new Error('Archive panel is missing.');
        panel.hidden = gallery.id !== selected;
      }
      // A different gallery starts at its top, like a new screen.
      const body = host.querySelector<HTMLElement>('.lk-screen-body');
      if (body) body.scrollTop = 0;
      host.querySelector<HTMLElement>(`#archive-${selected}-heading`)?.focus({ preventScroll: true });
    });
  });
  if (filters.length) filterCards();
  bindConduitFilters(host);
}

type ConduitSearchScope = (typeof conduitSearchScopes)[number]['id'];

function bindConduitFilters(host: HTMLElement): void {
  const search = host.querySelector<HTMLInputElement>('[data-conduit-search]');
  const scope = host.querySelector<HTMLSelectElement>('[data-conduit-search-scope]');
  const result = host.querySelector<HTMLElement>('[data-conduit-filter-result]');
  if (!search || !scope || !result) return;
  const filters = Array.from(host.querySelectorAll<HTMLSelectElement>('[data-conduit-filter]'));
  const textOf = (nodes: ArrayLike<Element>) => Array.from(nodes, node => node.textContent ?? '').join(' ').toLowerCase();
  const cards = Array.from(host.querySelectorAll<HTMLElement>('[data-archive-conduit], [data-archive-master]')).map(card => {
    const effect = textOf(card.querySelectorAll('[data-archive-effect], .information-content dd'));
    const index: Record<ConduitSearchScope, string> = {
      name: textOf(card.querySelectorAll('[data-archive-name]')),
      effect,
      ability: (effect.match(/\[[^\]]+\]|\b(?:normal attack|convergent light|leader skill|defense|shield|burn|weaken|critical up|critical rate|critical damage)\b/g) ?? []).join(' '),
      lore: textOf(card.querySelectorAll('.conduit-lore')),
      all: '',
    };
    index.all = `${index.name} ${effect} ${index.lore} ${textOf(card.querySelectorAll('[data-archive-meta]'))} ${card.dataset.filterRarity ?? ''}`.toLowerCase();
    return { card, index };
  });
  const apply = (): void => {
    const terms = search.value.toLowerCase().replace(/[[\]]/g, ' ').split(/\s+/).filter(Boolean);
    const field = (conduitSearchScopes.some(entry => entry.id === scope.value) ? scope.value : 'all') as ConduitSearchScope;
    let shown = 0;
    for (const { card, index } of cards) {
      card.hidden = !filters.every(filter => !filter.value || card.getAttribute(`data-filter-${filter.dataset.conduitFilter}`) === filter.value)
        || !terms.every(term => index[field].includes(term));
      if (!card.hidden) shown++;
    }
    result.textContent = shown ? `${shown} / ${cards.length} Conduits shown` : 'No Conduits match these filters.';
  };
  search.addEventListener('input', apply);
  scope.addEventListener('change', apply);
  filters.forEach(filter => filter.addEventListener('change', apply));
  host.querySelector('[data-reset-conduit-filters]')?.addEventListener('click', () => {
    search.value = '';
    for (const control of [scope, ...filters]) {
      control.value = control === scope ? 'all' : '';
      control.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  apply();
}
