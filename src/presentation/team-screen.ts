/**
 * Team (D-498 step N6, D-499 frames): one screen on the interface kit with in-memory levels, walked by the
 * crumbs and Back (`menuSnapshot` keeps the view). The hub shows the squad and six destinations; the
 * Element-Bearer collection is one card grid; an Element-Bearer opens art first, with their exact level,
 * evolution and combat stats on a glass plate and the kit and growth behind tabs; the squad is three slots
 * with a picker. Every `data-*` hook the handlers in `main.ts` use is unchanged.
 *
 * The tab panels are `team-panels.ts`, captured Elemental-Devourers `team-devourers.ts`, the Conduit page
 * `conduit-loadout.ts` and Loadouts `saved-loadouts.ts`, all on the kit (N6b). Rendering never writes to the account.
 */
import { elements, type ElementId } from '../content/activities';
import { characterArt, characterName } from '../content/character-art';
import { radiantBearerKits } from '../content/combat-kits';
import { formatStat } from '../content/combat';
import { characterLevelCap, characterRarity, displayEvolution } from '../content/progression';
import { squadMemberLimit } from '../content/squad-rules';
import { getStarter, isStarterId, type StarterId } from '../content/starters';
import { equippedSquad, ownedCharacters, ownedProgress, type Account } from '../game/account';
import { bar, button, chip, info, panel, screen, segmented, text, type Html } from '../ui-kit/html';
import { isRadiantBearer, radiantAttunementName, radiantCharacterLoadout, radiantLeaderText } from './character-combat';
import { bearerPanel } from './team-panels';
import { portrait } from './portrait';
import { compactPortrait } from './compact-portrait';
import { type ReferenceTeamState } from './reference-team';
import { conduitLoadout, conduitMemberTabs } from './conduit-loadout';
import { squadLoadoutsPanel } from './saved-loadouts';
import { devourerCollection, devourerDetail } from './team-devourers';
import { getCreature } from '../content/creatures';
import { squadFormation } from './roster';
import { teamHeroStats } from './team-hero';
import { uiIcon } from './ui-icon';
import { escapeDialogText } from './game-dialog';

type Icon = Parameters<typeof uiIcon>[0];

/** Crumbs are buttons on the Team handler (`data-team-view`), so Back history records each level. */
function crumbs(parts: readonly [string, string][]): Html {
  return parts.map(([view, label]) => `<button type="button" class="lk-crumb" data-team-view="${view}">${text(label)}</button>`).join('<span class="lk-crumb-sep" aria-hidden="true">›</span>');
}
const toHub = crumbs([['menu', 'Team']]);
const toCollection = crumbs([['menu', 'Team'], ['bearers', 'Element-Bearers']]);
const toCreatures = crumbs([['menu', 'Team'], ['creatures', 'Elemental-Devourers']]);

/** A face crop for small cards; the full figure is kept for the hero and the squad slots. */
const face = (id: StarterId, account: Account): Html => {
  const progress = ownedProgress(account, id);
  return compactPortrait(getStarter(id), progress.evolution, { riseBlessed: progress.ascension?.stats === true });
};
const nameOf = (id: StarterId, account: Account): string => {
  const progress = ownedProgress(account, id);
  return characterName(id, progress.evolution, progress.ascension?.stats === true);
};

/* ---------- Hub ---------- */

function squadCard(account: Account, id: string | undefined, index: number): Html {
  const role = index === 0 ? 'Leader' : `Member ${index + 1}`;
  if (!id || !isStarterId(id) || !account.characters[id]) {
    return `<button type="button" class="lk-team-member lk-frame" data-empty data-team-view="formation" aria-label="Choose squad ${index === 0 ? 'leader' : `member ${index + 1}`}">
      <span class="lk-team-member-art" aria-hidden="true"><span class="lk-team-member-plus">+</span></span>
      <span class="lk-team-member-copy"><span class="lk-eyebrow">${role}</span><strong class="lk-team-member-name">Open slot</strong><span class="lk-team-member-meta">Choose a member</span></span></button>`;
  }
  const starter = getStarter(id);
  const eligible = isRadiantBearer(id);
  return `<button type="button" class="lk-team-member lk-frame" data-accent="${starter.elementId}"${index === 0 ? ' data-state="selected"' : ''}${eligible ? ` data-team-detail="${id}"` : ' data-team-view="formation" data-state="locked"'} data-reference-member="${id}"
    aria-label="${text(nameOf(id, account))}, ${eligible ? role.toLowerCase() : 'cannot fight, replace in squad'}">
    <span class="lk-team-member-art" aria-hidden="true">${face(id, account)}</span>
    <span class="lk-team-member-copy"><span class="lk-eyebrow">${role}</span><strong class="lk-team-member-name">${text(starter.name)}</strong>
    <span class="lk-team-member-meta">${eligible ? `Lv.${formatStat(ownedProgress(account, id).level)} · ${text(starter.element)}` : 'Cannot fight · Replace'}</span></span></button>`;
}

interface Tile { icon: Icon; title: string; line: string; attrs: string }

function tile(o: Tile, index: number): Html {
  return `<li class="lk-team-cell" style="--lk-i:${index}"><button type="button" class="lk-team-tile lk-frame" ${o.attrs}>
    <span class="lk-team-tile-glyph" aria-hidden="true">${uiIcon(o.icon)}</span>
    <span class="lk-team-tile-copy"><strong class="lk-team-tile-title">${text(o.title)}</strong><span class="lk-team-tile-line">${text(o.line)}</span></span>
    <span class="lk-team-tile-go" aria-hidden="true">&rsaquo;</span></button></li>`;
}

function hub(account: Account): Html {
  const squad = equippedSquad(account);
  const bearers = ownedCharacters(account).length;
  const captured = account.capturedCharacters?.length ?? 0;
  const leader = squad[0] && isStarterId(squad[0]) && account.characters[squad[0]] ? getStarter(squad[0]) : null;
  const members = Array.from({ length: squadMemberLimit }, (_, index) => squadCard(account, squad[index], index)).join('');
  const squadPanel = panel(`<div class="lk-team-squad" data-team-squad role="group" aria-label="Your squad">${members}</div>`, {
    title: leader ? `Squad · Led by ${leader.name}` : 'Squad', glyph: uiIcon('squad'),
    aside: `${button({ label: 'Manage squad', variant: 'primary', attrs: 'data-team-view="formation"' })}${button({ label: 'Loadouts', attrs: 'data-team-view="loadouts"' })}`,
  });
  const tiles: Tile[] = [
    { icon: 'character', title: 'Element-Bearers', line: `${bearers} owned`, attrs: 'data-team-view="bearers"' },
    { icon: 'squad', title: 'Elemental-Devourers', line: `${captured} captured`, attrs: 'data-team-view="creatures"' },
    { icon: 'level', title: 'Level up', line: 'Raise an Element-Bearer’s level', attrs: 'data-team-view="bearers" data-workspace-tab="upgrade-1"' },
    { icon: 'evolution', title: 'Evolve', line: 'Advance to the next form', attrs: 'data-team-view="bearers" data-workspace-tab="upgrade-0"' },
    { icon: 'weapon', title: 'Equip Conduits', line: 'Choose who to equip', attrs: 'data-team-view="bearers" data-workspace-tab="equipment"' },
    { icon: 'weapon', title: 'Upgrade Conduits', line: 'Raise owned Conduits’ levels', attrs: 'data-page="conduit-upgrade"' },
  ];
  return `${squadPanel}<ul class="lk-team-tiles" data-team-hub aria-label="Team destinations">${tiles.map(tile).join('')}</ul>`;
}

/* ---------- Element-Bearer collection ---------- */

const collectionTitles: Record<string, [string, string]> = {
  'upgrade-1': ['Level up', 'Choose an Element-Bearer to level up.'],
  'upgrade-0': ['Evolve', 'Choose an Element-Bearer to evolve.'],
  equipment: ['Equip Conduits', 'Choose an Element-Bearer to equip.'],
};

function bearerCard(account: Account, id: StarterId, index: number): Html {
  const starter = getStarter(id);
  const progress = ownedProgress(account, id);
  const name = nameOf(id, account);
  const search = `${name} ${starter.name} ${starter.element} ${starter.elementId} ${progress.level} ${starter.stars}`.toLowerCase();
  return `<li class="lk-team-cell" style="--lk-i:${Math.min(index, 10)}" data-collection-item data-collection-search="${escapeDialogText(search)}">
    <button type="button" class="lk-team-card lk-frame" data-team-detail="${id}" data-accent="${starter.elementId}" aria-label="${text(name)}, level ${progress.level}">
    <span class="lk-team-card-art" aria-hidden="true">${face(id, account)}</span>
    <span class="lk-team-card-copy"><strong class="lk-team-card-name">${text(starter.name)}</strong>
    <span class="lk-team-card-meta"><span class="lk-team-stars" aria-hidden="true">${'★'.repeat(starter.stars)}</span>Lv.${formatStat(progress.level)}</span></span></button></li>`;
}

function collection(account: Account, state: ReferenceTeamState): Html {
  const ids = ownedCharacters(account);
  const list = ids.filter(id => !state.element || getStarter(id).elementId === state.element).sort((a, b) =>
    state.sort === 'level' ? ownedProgress(account, b).level - ownedProgress(account, a).level || getStarter(a).name.localeCompare(getStarter(b).name)
      : state.sort === 'element' ? getStarter(a).elementId.localeCompare(getStarter(b).elementId) || getStarter(a).name.localeCompare(getStarter(b).name)
        : getStarter(a).name.localeCompare(getStarter(b).name));
  const present = elements.filter(element => ids.some(id => getStarter(id).elementId === element.id));
  const filters = segmented({ label: 'Filter owned Element-Bearers', options: [
    { label: 'All', attrs: 'data-team-element=""', selected: !state.element },
    ...present.map(element => ({ label: text(element.name), attrs: `data-team-element="${element.id}" data-accent="${element.id}"`, selected: state.element === element.id })),
  ] });
  const sort = (value: string, label: string) => `<option value="${value}"${state.sort === value ? ' selected' : ''}>${label}</option>`;
  return `<div class="lk-team-collection" data-team-collection="bearers">
    <div class="lk-team-toolbar">${filters}
      <label class="lk-team-field"><span class="lk-eyebrow">Search</span><input class="lk-input" type="search" data-team-search value="${escapeDialogText(state.query ?? '')}" placeholder="Name, element or level" aria-label="Search owned Element-Bearers"></label>
      <label class="lk-team-field"><span class="lk-eyebrow">Sort</span><select class="lk-select" data-team-sort data-native-select aria-label="Sort owned Element-Bearers">${sort('level', 'Level')}${sort('name', 'Name')}${sort('element', 'Element')}</select></label>
      <span class="lk-team-count" data-collection-count data-collection-total="${list.length}">${list.length} shown</span></div>
    <ul class="lk-team-cards" aria-label="Owned Element-Bearers">${list.map((id, index) => bearerCard(account, id, index)).join('')}
      <li class="lk-team-cell"><button type="button" class="lk-team-card lk-team-summon lk-frame" data-page="summon"><span class="lk-team-card-art" aria-hidden="true">${uiIcon('summon')}</span><span class="lk-team-card-copy"><strong class="lk-team-card-name">Summon</strong><span class="lk-team-card-meta">Find more Element-Bearers</span></span></button></li></ul>
    <p class="lk-muted lk-team-empty" data-collection-empty${list.length ? ' hidden' : ''}>No Element-Bearers match. Clear the search or choose All.</p></div>`;
}

/* ---------- Element-Bearer detail ---------- */

const detailTabs: readonly [string, string][] = [['overview', 'Kit'], ['upgrade-1', 'Level'], ['upgrade-0', 'Evolve'], ['equipment', 'Conduits']];

function detail(account: Account, id: StarterId, tab: string): { title: string; flavour: string; accent: ElementId; actions: Html; body: Html } {
  const starter = getStarter(id);
  const progress = ownedProgress(account, id);
  const rise = progress.ascension?.stats === true;
  const squad = equippedSquad(account);
  const cap = characterLevelCap(progress.evolution, id, rise);
  const radiant = radiantCharacterLoadout(account, id);
  const rarity = characterRarity(id, progress.evolution);
  const finalForm = displayEvolution(id, 6);
  const standing = squad[0] === id ? chip('Squad leader', { on: true })
    : squad.includes(id) ? button({ label: 'Make leader', attrs: `data-make-leader="${id}" aria-label="Make ${text(starter.name)} the squad leader"` })
      : radiant ? button({ label: 'Add to squad', attrs: 'data-team-view="formation"' }) : chip('Not yet available for combat');
  const leader = radiant ? `<div class="lk-team-skill"><span class="lk-eyebrow">Leader Skill</span><strong>${text(radiantBearerKits[radiant.loadout.starter].leader)}</strong>${info({ label: `Leader Skill · ${radiantBearerKits[radiant.loadout.starter].leader}`, body: `<p>${text(radiantLeaderText(radiant.loadout))}</p>` })}</div>` : '';
  const plate = `<div class="lk-team-plate lk-frame" data-live>
    <p class="lk-team-tags">${chip(text(starter.element), { accent: starter.elementId, on: true })}${chip(`<span aria-label="${starter.stars} stars">${'★'.repeat(starter.stars)}</span>`)}<span data-reference-rarity class="lk-team-rarity" data-rarity="${rarity}">${rarity}</span>${radiant ? `<span class="lk-chip" data-reference-attunement>${text(radiantAttunementName(radiant.loadout))}</span>` : ''}</p>
    <div class="lk-team-growth">
      <div data-reference-level-bar>${bar({ value: progress.level, max: cap, ariaLabel: 'Level', label: `Level <b data-reference-level>${formatStat(progress.level)} / ${cap}</b>` })}</div>
      <div class="lk-team-evolution"><span class="lk-bar-label" data-reference-evolution>Evolution ${displayEvolution(id, progress.evolution)} / ${finalForm}</span>
        <span class="lk-team-pips" data-reference-pips aria-hidden="true">${Array.from({ length: finalForm }, (_, index) => `<i${index < displayEvolution(id, progress.evolution) ? ' data-filled' : ''}></i>`).join('')}</span></div>
    </div>
    <div data-portrait-stats>${radiant ? teamHeroStats(radiant.loadout) : ''}</div>
    ${leader}
    <div class="lk-team-standing">${standing}</div>
    <span data-owned-progress class="lk-team-sr">Lv.${progress.level} · Evo.${displayEvolution(id, progress.evolution)}</span>
  </div>`;
  const tabs = segmented({ label: 'Element-Bearer sections', attrs: 'data-character-tabs', options: detailTabs.map(([key, label]) => ({ label, attrs: `data-character-tab="${key}"`, selected: key === tab })) });
  const panels = bearerPanel(starter, tab, account);
  return {
    title: characterName(id, progress.evolution, rise), flavour: `${characterArt(id, progress.evolution).title} · ${starter.weapon}`, accent: starter.elementId,
    // The section tabs sit in the heading's action slot, so a section starts at the top of the right column.
    actions: tabs,
    body: `<div class="lk-team-detail" data-team-detail-view data-acquisition-character="${id}" data-character-view="${tab}">
      <div class="lk-team-hero"><div class="lk-team-figure" data-team-portrait><span class="lk-team-halo" aria-hidden="true"></span><span class="lk-team-portrait">${portrait(starter, progress.evolution, rise)}</span></div>${plate}</div>
      <div class="lk-team-work"><div class="lk-team-panel" data-character-panel>${panels}</div></div></div>`,
  };
}

/* ---------- Screen ---------- */

interface TeamLevel { title: string; flavour?: string; crumbs?: Html; accent?: ElementId; actions?: Html; body: Html }

function level(account: Account, state: ReferenceTeamState): TeamLevel {
  switch (state.view) {
    case 'menu': return { title: 'Team', flavour: 'Your Element-Bearers, your squad and the Conduits they carry.', body: hub(account) };
    case 'bearers': {
      const [title, flavour] = collectionTitles[state.tab ?? ''] ?? ['Element-Bearers', 'Every Element-Bearer who answered your light.'];
      return { title, flavour, crumbs: toHub, body: collection(account, state) };
    }
    case 'formation': {
      const squad = squadFormation(account);
      return { title: 'Squad', flavour: `Up to ${squadMemberLimit} Element-Bearers. The first slot leads.`, crumbs: toHub, actions: squad.actions, body: squad.body };
    }
    case 'loadouts': return { title: 'Loadouts', flavour: 'Save a squad and every member’s Conduits, then swap in one tap.', crumbs: toHub, body: squadLoadoutsPanel(account) };
    case 'creatures': return { title: 'Elemental-Devourers', flavour: 'Captured in the field. Lock the ones you want to keep.', crumbs: toHub, body: devourerCollection(account, state) };
    case 'capture': {
      const copy = devourerDetail(account, state.capture ?? '', state.tab);
      return { ...copy, accent: copy.accent as ElementId, crumbs: toCreatures };
    }
    case 'conduits': {
      if (!account.characters[state.selected]) throw new Error('Choose an owned Element-Bearer.');
      const owner = getStarter(state.selected);
      return {
        title: 'Conduits', flavour: `Equipping ${nameOf(owner.id, account)}.`, accent: owner.elementId,
        crumbs: crumbs([['menu', 'Team'], ['bearers', 'Element-Bearers'], ['detail', owner.name]]), actions: conduitMemberTabs(owner.id, account), body: conduitLoadout(owner.id, nameOf(owner.id, account), owner.elementId, account),
      };
    }
    case 'capture-conduits': {
      const copy = account.capturedCharacters?.find(entry => entry.instanceId === state.capture);
      if (!copy) throw new Error('Choose an owned captured Elemental-Devourer.');
      const creature = getCreature(copy.creatureId);
      return {
        title: 'Conduits', flavour: `Equipping ${creature.name}. Archived only: these Conduits do not affect live battles.`, accent: creature.element,
        crumbs: crumbs([['menu', 'Team'], ['creatures', 'Elemental-Devourers'], ['capture', creature.name]]), actions: conduitMemberTabs(copy.instanceId, account), body: conduitLoadout(copy.instanceId, creature.name, creature.element, account),
      };
    }
    default: {
      if (!account.characters[state.selected]) throw new Error('Choose an owned Element-Bearer.');
      return { ...detail(account, state.selected, state.tab ?? 'overview'), crumbs: toCollection };
    }
  }
}

export interface TeamScreenOptions { arrive?: boolean }

let shownView: string | null = null;

export function teamScreen(account: Account | null, state: ReferenceTeamState, o: TeamScreenOptions = {}): Html {
  if (!account) return screen({ page: 'team', title: 'Team', body: '<p role="alert">Team unavailable. Resolve the account error.</p>' });
  const key = `${state.view}:${state.view === 'detail' ? state.selected : state.view === 'capture' ? state.capture : ''}`;
  const moved = shownView !== null && shownView !== key;
  shownView = key;
  const view = level(account, state);
  return screen({
    page: 'team', title: view.title, flavour: view.flavour, crumbs: view.crumbs, accent: view.accent, actions: view.actions, arrive: o.arrive || moved,
    body: `<div class="lk-team" data-team-view-current="${state.view}">${view.body}</div>`,
  });
}

/** The element whose scene and accent the open Element-Bearer takes over, if any. */
export function teamSceneElement(host: ParentNode): ElementId | null {
  const accent = host.querySelector<HTMLElement>('.lk-screen[data-menu-screen="team"][data-accent]')?.dataset.accent;
  return elements.find(element => element.id === accent)?.id ?? null;
}
