/**
 * Play (D-498 step N5): one flow on the interface kit. The overview shows one card per category; a category
 * with several activities lists them as cards; each activity opens as one view with Enter (and Normal and
 * Calamity tabs where it has a Calamity). The route lives in the hash (`#gameplay`, `#gameplay-dungeons`,
 * `#gameplay-dungeons/infernic`), so Back snapshots and returns from battle restore the exact view.
 *
 * Story (N5b) has two levels: the world map (`#gameplay-story`) and a region (`#gameplay-story/emberwake-march`).
 * Rendering never writes to the account.
 */
import { elements, type ElementId } from '../content/activities';
import { storyRegions, storyRules, storyEncounter } from '../content/story';
import { storyWorldMap } from '../content/story-art';
import type { EventAccess } from '../content/event-schedule';
import { emptyAccount, unlockedStoryStage, type Account } from '../game/account';
import { actionFx } from '../ui-kit/fx';
import { button, screen, text, type Accent, type Html } from '../ui-kit/html';
import { activityCategories, gameplayInformation } from './gameplay';
import { informationDialog } from './information';
import { activityDetail, banner, categoryViews, type ActivityView, type KitCategory } from './play-activities';
import { moonView, roseView } from './rose-event';
import { currentStoryRegion, storyAll, storyMap, storyRegionHash, storyRegionIndex, storyRegionView } from './story';

export type PlayCategory = (typeof activityCategories)[number][0];
export interface PlayRoute { category: PlayCategory | null; activity: string | null }

const isCategory = (id: string): id is PlayCategory => activityCategories.some(([entry]) => entry === id);

/** The route a hash asks for; the overview when it names no known category. */
export function playRouteFromHash(hash: string): PlayRoute {
  const match = /^#gameplay-([a-z]+)(?:\/([a-z0-9-]+))?$/.exec(hash);
  if (!match || !isCategory(match[1])) return { category: null, activity: null };
  return { category: match[1], activity: match[2] ?? null };
}

export function playHash(route: PlayRoute): string {
  return route.category ? `#gameplay-${route.category}${route.activity ? `/${route.activity}` : ''}` : '#gameplay';
}

const categoryName = (id: PlayCategory): string => activityCategories.find(([entry]) => entry === id)![1];
const categoryLine = (id: PlayCategory): string => activityCategories.find(([entry]) => entry === id)![2];

function viewsFor(category: Exclude<PlayCategory, 'story'>, account: Account | null, eventAccess?: EventAccess): ActivityView[] {
  return category === 'events' ? [roseView(account, eventAccess), moonView(account, eventAccess)] : categoryViews(category as KitCategory, account);
}

interface PlayCard { route: PlayRoute; title: string; line: string; status: string; locked: boolean; accent: Accent; art: Html }

function playCard(o: PlayCard, index: number): Html {
  const hash = playHash(o.route);
  return `<li class="lk-play-cell" style="--lk-i:${Math.min(index, 8)}"><a class="lk-play-card lk-frame" href="${hash}" data-play-route="${hash}"${o.route.activity ? '' : ` data-play-category="${o.route.category}"`} data-accent="${o.accent}"${o.locked ? ' data-state="locked"' : ''}>
    <span class="lk-play-card-art" aria-hidden="true">${o.art}</span>
    <span class="lk-play-card-copy"><strong class="lk-play-card-title">${text(o.title)}</strong><span class="lk-play-card-line">${text(o.line)}</span>
    <span class="lk-play-card-status">${text(o.status)}</span></span></a></li>`;
}

const cardArt = (view: ActivityView): Html => view.banner.path ? banner(view.banner, view.name) : `<span class="lk-play-card-pending">Artwork pending</span>`;

function storyCard(account: Account | null): PlayCard {
  const completed = account?.storyCompleted ?? 0;
  const region = storyRegions[account ? storyEncounter(unlockedStoryStage(account)).regionIndex : 0];
  return {
    route: { category: 'story', activity: null }, title: categoryName('story'), line: categoryLine('story'), accent: region.element,
    status: account ? `${completed} / ${storyRules.stages} cleared · ${region.name}` : 'Unavailable: resolve the save error', locked: !account,
    art: banner({ path: `backgrounds/${storyWorldMap}`, alt: '', width: 1456, height: 816 }, 'Story'),
  };
}

function categoryCard(category: Exclude<PlayCategory, 'story'>, account: Account | null, eventAccess?: EventAccess): PlayCard {
  const views = viewsFor(category, account, eventAccess);
  const open = views.filter(view => !view.status.locked).length;
  const lead = views.find(view => view.banner.path) ?? views[0];
  return {
    route: { category, activity: null }, title: categoryName(category), line: categoryLine(category), accent: views[0].element,
    status: views.length === 1 ? views[0].status.line : `${open} of ${views.length} open`, locked: open === 0, art: cardArt(lead),
  };
}

function overview(account: Account | null, eventAccess?: EventAccess): Html {
  const cards = activityCategories.map(([category]) => category === 'story' ? storyCard(account) : categoryCard(category, account, eventAccess));
  return `<ul class="lk-play-cards" data-play-overview aria-label="Activity types">${cards.map(playCard).join('')}</ul>`;
}

function activityList(category: Exclude<PlayCategory, 'story'>, views: readonly ActivityView[]): Html {
  return `<ul class="lk-play-cards" data-play-list="${category}" aria-label="${text(categoryName(category))}">${views.map((view, index) => playCard({
    route: { category, activity: view.id }, title: view.name, line: view.eyebrow, status: view.status.line, locked: view.status.locked, accent: view.element, art: cardArt(view),
  }, index)).join('')}</ul>`;
}

function crumbs(route: PlayRoute, multiple: boolean): Html {
  if (!route.category) return '';
  const link = (target: PlayRoute, label: string): Html => `<a class="lk-crumb" href="${playHash(target)}" data-play-route="${playHash(target)}">${text(label)}</a>`;
  const parts = [link({ category: null, activity: null }, 'Play')];
  if (route.activity && multiple) parts.push(link({ category: route.category, activity: null }, categoryName(route.category)));
  return parts.join('<span class="lk-crumb-sep" aria-hidden="true">›</span>');
}

export interface PlayScreenOptions {
  route: PlayRoute;
  /** True when the player has just opened Play from another screen. */
  arrive?: boolean;
  eventAccess?: EventAccess;
}

interface PlayLevel { title: string; flavour: string; body: Html; accent?: Accent; crumbs: Html }

function level(route: PlayRoute, account: Account | null, eventAccess?: EventAccess): PlayLevel {
  const { category } = route;
  if (!category) return { title: 'Play', flavour: 'Every path out of the dark begins here.', body: overview(account, eventAccess), crumbs: '' };
  if (category === 'story') {
    const region = storyRegionIndex(route.activity);
    if (region === null) return { title: categoryName('story'), flavour: 'Restore the six beacons and reopen the roads.', crumbs: crumbs(route, false), body: storyMap(account) };
    return { ...storyRegionView(account, region), crumbs: crumbs(route, true) };
  }
  const views = viewsFor(category, account, eventAccess);
  const chosen = views.length === 1 ? views[0] : views.find(view => view.id === route.activity);
  if (!chosen) return { title: categoryName(category), flavour: categoryLine(category), body: activityList(category, views), crumbs: crumbs(route, true) };
  return {
    title: chosen.name, flavour: chosen.lore, accent: chosen.element, crumbs: crumbs({ ...route, activity: chosen.id }, views.length > 1),
    body: `<section class="lk-play-group" id="gameplay-${category}" data-play-group aria-label="${text(chosen.name)}">${activityDetail(chosen, account)}</section>`,
  };
}

const informationAction = (): Html =>
  `${button({ label: 'Information', variant: 'quiet', attrs: 'data-information="gameplay-information" aria-haspopup="dialog"' })}${informationDialog('gameplay-information', 'Gameplay information', gameplayInformation())}`;

let shownRoute: string | null = null;

export function playScreen(account: Account | null = emptyAccount(), o: PlayScreenOptions = { route: { category: null, activity: null } }): Html {
  const hash = playHash(o.route);
  const moved = shownRoute !== null && shownRoute !== hash;
  shownRoute = hash;
  const view = level(o.route, account, o.eventAccess);
  return screen({
    page: 'gameplay', title: view.title, flavour: view.flavour, crumbs: view.crumbs, accent: view.accent,
    arrive: o.arrive || moved, actions: informationAction(),
    body: `<div class="lk-play" data-play-route-current="${hash}">${view.body}</div>`,
  });
}

/** Every Play view on one screen, for content checks that must see all of Play at once. Not used by the game. */
export function playScreenAllCategories(account: Account | null = emptyAccount(), eventAccess?: EventAccess): Html {
  const body = activityCategories.map(([category]) => category === 'story'
    ? `<section class="lk-play-group" id="gameplay-story" data-play-group>${storyAll(account)}</section>`
    : `<section class="lk-play-group" id="gameplay-${category}" data-play-group>${viewsFor(category, account, eventAccess).map(view => `<h2 class="lk-heading">${text(view.name)}</h2><p class="lk-flavour">${text(view.lore)}</p>${activityDetail(view, account)}`).join('')}</section>`).join('');
  return screen({ page: 'gameplay', title: 'Play', actions: informationAction(), body: `<div class="lk-play">${overview(account, eventAccess)}${body}</div>` });
}

/** Where Story opens from outside Play (Home's Continue Story, the first run): the player's current region. */
export function storyEntryHash(account: Account | null): string {
  return account ? storyRegionHash(currentStoryRegion(account)) : '#gameplay-story';
}

/** The element whose scene and accent the current Play view takes over, if any. */
export function playSceneElement(host: ParentNode): ElementId | null {
  const accent = host.querySelector<HTMLElement>('.lk-screen[data-menu-screen="gameplay"][data-accent]')?.dataset.accent;
  return elements.find(element => element.id === accent)?.id ?? null;
}

/**
 * Cards and breadcrumbs move through Play: `navigate` records the current view for Back, sets the hash and
 * redraws synchronously. Entering an activity elsewhere keeps its own handlers.
 */
export function bindPlayNavigation(host: HTMLElement, navigate: (hash: string) => void): void {
  host.querySelectorAll<HTMLAnchorElement>('.lk-screen[data-menu-screen="gameplay"] [data-play-route]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    const hash = link.dataset.playRoute!;
    if (hash === location.hash) return;
    navigate(hash);
  }));
  // Entering an activity saves nothing, so its Enter lights on press (D-498); `data-page` entries light in `main.ts`.
  host.querySelectorAll<HTMLButtonElement>('.lk-screen[data-menu-screen="gameplay"] button[data-lk-fx]:not([data-page])').forEach(enter =>
    enter.addEventListener('click', () => { if (!enter.disabled) actionFx(enter, { kick: .6 }); }));
}
