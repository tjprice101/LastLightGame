/**
 * Home (D-498, step N4): the Radiance hub. The squad leader stands large in their own light on the living
 * scene; Continue Story is the one clear task; Summon, Elemental War and Events are three tiles; the squad
 * and daily rewards sit side by side beneath. The rail and top bar carry every other destination, so Home
 * repeats none of them. Built only from the interface kit. Rendering never writes to the account.
 */
import { getStarter, type Starter } from '../content/starters';
import { characterName } from '../content/character-art';
import { squadMemberLimit } from '../content/squad-rules';
import { getSummonBanner } from '../content/summon-banners';
import { radiantBearerKits, type RadiantLoadout } from '../content/combat-kits';
import { storyEncounter, storyRegions, storyRules } from '../content/story';
import { chapterOneTitle } from '../content/story-codex';
import { equippedSquad, unlockedStoryStage, type Account } from '../game/account';
import type { SocialCalendarView } from '../online/social-calendar';
import { bar, button, card, chip, info, panel, screen, text, type Html } from '../ui-kit/html';
import { uiIcon } from './ui-icon';
import { assetUrl } from './portrait';
import { radiantAllyArt } from './battle-art';
import { isRadiantBearer, radiantAttunementName, radiantCharacterLoadout, radiantLeaderText } from './character-combat';
import { currencyIcon } from './currency-icon';
import { categoryViews } from './play-activities';
import { roseView } from './rose-event';

type Icon = Parameters<typeof uiIcon>[0];

function homeFormation(starter: Starter, account: Account) {
  const squad = equippedSquad(account);
  const eligible = squad.filter(isRadiantBearer);
  const fallback = !squad.length && account.characters[starter.id] && isRadiantBearer(starter.id) ? [starter.id] : [];
  const bearers = (eligible.length ? eligible : fallback).slice(0, squadMemberLimit);
  const loadouts = bearers.map(id => radiantCharacterLoadout(account, id)?.loadout).filter((entry): entry is RadiantLoadout => !!entry);
  return { squad, eligible, loadouts, leader: loadouts[0] };
}

const displayName = (loadout: RadiantLoadout) => characterName(loadout.starter, loadout.form, loadout.ascension.stats === true);

/** The focal figure. The portrait is the control; the name plate over its feet ignores the pointer except for
 * its Leader Skill button, which opens the exact effect. */
function leaderHero(leader: RadiantLoadout | undefined): Html {
  if (!leader) {
    return `<div class="lk-home-hero" data-home-leader data-empty>
      <button type="button" class="lk-home-figure" data-page="team" data-team-area="squad" aria-label="Choose a squad leader in Team">
        <span class="lk-home-halo" aria-hidden="true"></span><span class="lk-home-figure-empty" aria-hidden="true">${uiIcon('squad')}</span></button>
      <div class="lk-home-plate lk-frame"><p class="lk-eyebrow">Squad leader</p><h2 class="lk-home-name">No leader yet</h2>
        <p class="lk-copy">Choose an Element-Bearer to lead your squad.</p></div>
    </div>`;
  }
  const bearer = getStarter(leader.starter);
  const name = displayName(leader);
  return `<div class="lk-home-hero" data-home-leader data-accent="${bearer.elementId}">
    <button type="button" class="lk-home-figure" data-page="team" data-team-area="bearers" data-team-character="${leader.starter}"
      aria-label="Open squad leader ${text(name)} in Team"><span class="lk-home-halo" aria-hidden="true"></span>${radiantAllyArt(leader)}</button>
    <div class="lk-home-plate lk-frame" data-live>
      <p class="lk-eyebrow">Squad leader</p>
      <h2 class="lk-home-name">${text(name)}</h2>
      <p class="lk-home-tags">${chip(text(bearer.element), { accent: bearer.elementId, on: true })}${chip(`Lv.${leader.level}`)}${chip(text(radiantAttunementName(leader)))}</p>
      <div class="lk-home-skill"><span>Leader Skill · ${text(radiantBearerKits[leader.starter].leader)}</span>${info({ label: `Leader Skill · ${radiantBearerKits[leader.starter].leader}`, body: `<p>${text(radiantLeaderText(leader))}</p>` })}</div>
    </div>
  </div>`;
}

function squadMember(loadout: RadiantLoadout, index: number): Html {
  const bearer = getStarter(loadout.starter);
  const role = index === 0 ? 'squad leader' : `squad member ${index + 1}`;
  return card({
    as: 'button', accent: bearer.elementId, state: index === 0 ? 'selected' : undefined,
    attrs: `data-home-member data-page="team" data-team-area="bearers" data-team-character="${loadout.starter}" aria-label="Open ${text(displayName(loadout))} in Team, ${role}"`,
    body: `<span class="lk-home-member-art" aria-hidden="true">${radiantAllyArt(loadout)}</span>
      <span class="lk-home-member-name">${text(bearer.name)}</span><span class="lk-home-member-meta">Lv.${loadout.level}</span>`,
  });
}

function emptySlot(index: number): Html {
  return card({
    as: 'button',
    attrs: `data-home-member data-empty data-page="team" data-team-area="squad" aria-label="Add an Element-Bearer to squad slot ${index + 1}"`,
    body: `<span class="lk-home-member-art" aria-hidden="true">+</span><span class="lk-home-member-name">Open slot</span><span class="lk-home-member-meta">Add a member</span>`,
  });
}

/** The one clear task. Entering a screen saves nothing, so its light plays on press (`data-lk-fx`). */
function storyCard(account: Account): Html {
  const completed = account.storyCompleted ?? 0;
  const encounter = storyEncounter(unlockedStoryStage(account));
  const region = storyRegions.find(entry => entry.element === encounter.element);
  const verb = completed >= storyRules.stages ? 'Replay' : 'Continue';
  return `<button type="button" class="lk-home-story lk-frame" data-live data-art data-accent="${encounter.element}" data-page="story" data-lk-fx aria-label="${verb} ${text(chapterOneTitle)}">
    ${encounter.background ? `<img class="lk-home-story-art" src="${assetUrl(`backgrounds/${encounter.background}`)}" alt="" draggable="false">` : ''}
    <span class="lk-home-story-scrim" aria-hidden="true"></span>
    <span class="lk-home-story-copy">
      <span class="lk-eyebrow">${text(chapterOneTitle)}</span>
      <strong class="lk-home-story-title">${text(region?.name ?? encounter.name)}</strong>
      <span class="lk-home-story-meta"><b>Stage ${encounter.regionStage}</b><b>Lv.${encounter.level}</b><b>${completed} / ${storyRules.stages} cleared</b></span>
      ${bar({ value: completed, max: storyRules.stages, ariaLabel: `Story progress, ${completed} / ${storyRules.stages} stages cleared` })}
      <span class="lk-home-cta">${verb} <span aria-hidden="true">&rarr;</span></span>
    </span>
  </button>`;
}

interface Tile { icon: Icon; title: string; detail: string; attrs: string; art?: string; pending?: string }

/** One tile anatomy: art or glyph, name, one line. Art is framed above the copy and never painted over. */
function tile(o: Tile): Html {
  return `<button type="button" class="lk-home-tile lk-frame"${o.art ? ' data-art' : ''} ${o.attrs}>
    <span class="lk-home-tile-visual" aria-hidden="true">${o.art
    ? `<img class="lk-home-tile-art" src="${o.art}" alt="" draggable="false">`
    : `<span class="lk-home-glyph">${uiIcon(o.icon)}</span>`}</span>
    <span class="lk-home-tile-copy"><strong class="lk-home-tile-title">${text(o.title)}</strong>
    <span class="lk-home-tile-detail">${o.pending ? `${text(o.pending)} · ` : ''}${text(o.detail)}</span></span>
  </button>`;
}

function squadPanel(loadouts: readonly RadiantLoadout[], excluded: number): Html {
  const members = loadouts.map(squadMember)
    .concat(Array.from({ length: squadMemberLimit - loadouts.length }, (_, index) => emptySlot(loadouts.length + index)));
  return panel(`${excluded > 0 ? `<p class="lk-home-note" role="note">${excluded === 1 ? 'One saved member is' : `${excluded} saved members are`} not an acquired Element-Bearer and cannot fight. Replace them in Manage squad.</p>` : ''}
    <div class="lk-home-squad" role="group" aria-label="Your squad, ${loadouts.length} / ${squadMemberLimit} Element-Bearers">${members.join('')}</div>`,
  {
    title: `Squad ${loadouts.length} / ${squadMemberLimit}`, glyph: uiIcon('squad'), attrs: 'data-home-squad',
    aside: `${button({ label: 'Manage', attrs: 'data-page="team" data-team-area="squad" aria-label="Manage squad"' })}${button({ label: 'Loadouts', variant: 'quiet', attrs: 'data-page="team" data-team-area="squad" data-home-loadouts' })}`,
  });
}

function attendancePanel(online: boolean): Html {
  return panel(`<div class="lk-home-attendance" data-home-attendance>
      <div class="lk-home-attendance-info"><strong class="lk-home-attendance-title">Attendance</strong>
        <p>${online ? 'Loading attendance…' : 'Sign in online to claim a reward every day.'}</p></div>
      ${button({ label: online ? 'Review attendance' : 'Open Social', attrs: online ? 'data-social-calendar="attendance"' : 'data-page="profile"' })}
    </div>`, { title: 'Daily rewards', glyph: uiIcon('events'), attrs: 'data-home-attendance-card' });
}

export function homeScreen(starter: Starter, account: Account | null, online = false, arrive = false): Html {
  if (!account) return screen({ page: 'home', title: 'Sanctuary', body: '<p role="alert">Home unavailable. Resolve the account error.</p>' });
  const { squad, eligible, loadouts, leader } = homeFormation(starter, account);
  const banner = getSummonBanner('standard');
  // The same existing banners Play's War and Events cards lead with; a glyph only while art is pending.
  const warArt = categoryViews('war', account).find(view => view.banner.path)?.banner.path;
  const eventArt = roseView(account).banner.path;
  const tiles = `<div class="lk-home-tiles" data-home-destinations>${[
    tile({
      icon: 'summon', title: 'Summon', detail: `${banner.name} is open`,
      attrs: 'data-page="summon"', art: banner.artwork.path ? assetUrl(banner.artwork.path) : undefined,
      pending: banner.artwork.path ? undefined : 'Banner artwork pending',
    }),
    tile({ icon: 'gameplay', title: 'Elemental War', detail: 'Face the endgame trials', attrs: 'data-page="gameplay" data-war-activity', art: warArt ? assetUrl(warArt) : undefined }),
    tile({ icon: 'events', title: 'Events', detail: 'Limited-time stages', attrs: 'data-page="events"', art: eventArt ? assetUrl(eventArt) : undefined }),
  ].join('')}</div>`;
  return screen({
    page: 'home', title: 'Sanctuary', flavour: 'The Last Light burns on. Your squad stands ready.', arrive,
    body: `${leaderHero(leader)}${storyCard(account)}${tiles}${squadPanel(loadouts, squad.length - eligible.length)}${attendancePanel(online)}`,
  });
}

/** Fills the daily rewards panel with the server's saved state. Never claims; the button opens the real dialog. */
export function updateHomeAttendance(root: ParentNode, view: SocialCalendarView): void {
  const host = root.querySelector<HTMLElement>('[data-home-attendance]');
  if (!host) return;
  const ordinal = Math.max(1, Math.min(view.daysInMonth, view.attendance + (view.attendedToday ? 0 : 1)));
  const canClaim = !view.attendedToday && view.attendance < view.daysInMonth;
  const reward = view.nextReward;
  const amounts = `<b>${currencyIcon('fractalis')}${reward.fractalis.toLocaleString('en-US')} Prismatica</b>${reward.lycalis ? `<b>${currencyIcon('lycalis')}${reward.lycalis.toLocaleString('en-US')} Null-Prismatica</b>` : ''}`;
  host.innerHTML = `<div class="lk-home-attendance-info">
      <strong class="lk-home-attendance-title">Day ${ordinal} of ${view.daysInMonth}<span class="lk-home-attendance-month"> · ${text(view.month)}</span></strong>
      ${canClaim
    ? `<p class="lk-home-attendance-next"><span>Next claim, including any streak bonus:</span> ${amounts}</p>`
    : `<p>Saved for today (${view.attendance} of ${view.daysInMonth} days this month). Come back after the next reset.</p>`}
    </div>
    ${button({ label: canClaim ? 'Review &amp; claim' : 'View attendance', variant: canClaim ? 'primary' : 'secondary', attrs: 'data-social-calendar="attendance"' })}`;
}
