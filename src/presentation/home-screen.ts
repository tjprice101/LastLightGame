/**
 * Home (D-497, step G1a): the leader on a lit stage with the squad beneath, the next Story stage as the
 * one clear task, and the other destinations as visible cards. Built only from the interface kit; no
 * legacy class names, no carousel, nothing hidden. Rendering never writes to the account.
 */
import { getStarter, type Starter } from '../content/starters';
import { characterName } from '../content/character-art';
import { squadMemberLimit } from '../content/squad-rules';
import { getSummonBanner } from '../content/summon-banners';
import { radiantBearerKits, type RadiantLoadout } from '../content/combat-kits';
import { storyEncounter, storyRegions, storyRules } from '../content/story';
import { chapterOneTitle } from '../content/story-codex';
import { attendanceReward } from '../content/social-calendar';
import { equippedSquad, unlockedStoryStage, type Account } from '../game/account';
import type { SocialCalendarView } from '../online/social-calendar';
import { bar, button, card, chip, grid, panel, screen, text, type Html } from '../ui-kit/html';
import { uiIcon } from './ui-icon';
import { assetUrl } from './portrait';
import { radiantAllyArt } from './battle-art';
import { isRadiantBearer, radiantAttunementName, radiantCharacterLoadout, radiantLeaderText } from './character-combat';
import { socialRewardText } from './social-calendar';
import { currencyIcon } from './currency-icon';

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

function leaderStage(leader: RadiantLoadout | undefined): Html {
  if (!leader) {
    return `<div class="lk-home-stage" data-empty>
      <span class="lk-home-portrait" aria-hidden="true">${uiIcon('squad')}</span>
      <div class="lk-home-identity"><p class="lk-home-eyebrow">Squad leader</p><h2 class="lk-home-name">No leader selected</h2>
        <p class="lk-home-skill">Choose an acquired Element-Bearer in Manage squad.</p></div></div>`;
  }
  const bearer = getStarter(leader.starter);
  const name = displayName(leader);
  return `<div class="lk-home-stage">
    <button type="button" class="lk-home-portrait" data-page="team" data-team-area="bearers" data-team-character="${leader.starter}"
      aria-label="Open squad leader ${text(name)} in Team"><span class="lk-home-halo" aria-hidden="true"></span>${radiantAllyArt(leader)}</button>
    <div class="lk-home-identity">
      <p class="lk-home-eyebrow">Squad leader</p>
      <h2 class="lk-home-name">${text(name)}</h2>
      <p class="lk-home-tags">${chip(text(bearer.element), { accent: bearer.elementId, on: true })}${chip(`Lv.${leader.level}`)}${chip(text(radiantAttunementName(leader)))}</p>
      <p class="lk-home-skill"><strong>Leader Skill · ${text(radiantBearerKits[leader.starter].leader)}</strong> ${text(radiantLeaderText(leader))}</p>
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
      <span class="lk-home-member-name">${text(bearer.name)}</span><span class="lk-home-member-meta">${index === 0 ? 'Leader · ' : ''}Lv.${loadout.level}</span>`,
  });
}

function emptySlot(index: number): Html {
  return card({
    as: 'button',
    attrs: `data-home-member data-empty data-page="team" data-team-area="squad" aria-label="Add an Element-Bearer to squad slot ${index + 1}"`,
    body: `<span class="lk-home-member-art" aria-hidden="true">+</span><span class="lk-home-member-name">Empty</span><span class="lk-home-member-meta">Slot ${index + 1}</span>`,
  });
}

function storyCard(account: Account): Html {
  const completed = account.storyCompleted ?? 0;
  const encounter = storyEncounter(unlockedStoryStage(account));
  const region = storyRegions.find(entry => entry.element === encounter.element);
  const verb = completed >= storyRules.stages ? 'Replay' : 'Continue';
  return `<button type="button" class="lk-home-story" data-accent="${encounter.element}" data-page="story" aria-label="${verb} ${text(chapterOneTitle)}">
    ${encounter.background ? `<img class="lk-home-story-art" src="${assetUrl(`backgrounds/${encounter.background}`)}" alt="" draggable="false">` : ''}
    <span class="lk-home-story-copy">
      <span class="lk-home-eyebrow">Story · Chapter 1</span>
      <strong class="lk-home-story-title">${text(region?.name ?? encounter.name)}</strong>
      <span class="lk-home-story-meta">Stage ${encounter.regionStage} · Lv.${encounter.level} · ${text(chapterOneTitle)}</span>
      ${bar({ value: completed, max: storyRules.stages, ariaLabel: 'Story progress', label: `${completed} / ${storyRules.stages} cleared` })}
      <span class="lk-home-cta">${verb} <span aria-hidden="true">&rarr;</span></span>
    </span>
  </button>`;
}

interface Destination { icon: Icon; eyebrow: string; title: string; detail: string; attrs: string; art?: string; pending?: string }

function destination(o: Destination): Html {
  return `<button type="button" class="lk-home-destination" ${o.attrs}>
    ${o.art ? `<img class="lk-home-destination-art" src="${o.art}" alt="" draggable="false">` : ''}
    <span class="lk-home-destination-icon" aria-hidden="true">${uiIcon(o.icon)}</span>
    <span class="lk-home-eyebrow">${text(o.eyebrow)}</span>
    <strong class="lk-home-destination-title">${text(o.title)}</strong>
    <span class="lk-home-destination-detail">${o.pending ? `${text(o.pending)} · ` : ''}${text(o.detail)}</span>
  </button>`;
}

function attendanceCard(online: boolean): Html {
  return card({
    attrs: 'data-home-attendance-card',
    body: `<div class="lk-home-attendance" data-home-attendance><div class="lk-home-attendance-info">
      <span class="lk-home-eyebrow">Daily rewards</span><strong class="lk-home-destination-title">Attendance</strong>
      <p>${online ? 'Loading attendance…' : 'Sign in online to claim attendance rewards.'}</p>
    </div>${button({ label: online ? 'Review attendance' : 'Open Social', attrs: online ? 'data-social-calendar="attendance"' : 'data-page="profile"' })}</div>`,
  });
}

const quickLinks: readonly (readonly [page: string, label: string, icon: Icon])[] = [
  ['inventory', 'Inventory', 'inventory'],
  ['collections', 'Collections', 'overview'],
  ['stores', 'Exchange', 'weapon'],
  ['profile', 'Friends', 'squad'],
];

export function homeScreen(starter: Starter, account: Account | null, online = false, arrive = false): Html {
  if (!account) return screen({ page: 'home', title: 'Sanctuary', body: '<p role="alert">Home unavailable. Resolve the account error.</p>' });
  const { squad, eligible, loadouts, leader } = homeFormation(starter, account);
  const banner = getSummonBanner('standard');
  const excluded = squad.length - eligible.length;
  const members = loadouts.map(squadMember)
    .concat(Array.from({ length: squadMemberLimit - loadouts.length }, (_, index) => emptySlot(loadouts.length + index)));
  const leaderPanel = panel(`${leaderStage(leader)}
    ${excluded > 0 ? `<p class="lk-home-note" role="note">${excluded === 1 ? 'One saved member is' : `${excluded} saved members are`} not an acquired Element-Bearer and cannot fight. Replace them in Manage squad.</p>` : ''}
    <div class="lk-home-squad" role="group" aria-label="Your squad, ${loadouts.length} / ${squadMemberLimit} Element-Bearers">${members.join('')}</div>
    <div class="lk-home-squad-actions">${button({ label: 'Manage squad', icon: uiIcon('squad'), attrs: 'data-page="team" data-team-area="squad"' })}${button({ label: 'Loadouts', variant: 'quiet', attrs: 'data-page="team" data-team-area="squad" data-home-loadouts' })}</div>`,
  { title: 'Squad', aside: `${loadouts.length} / ${squadMemberLimit} Element-Bearers`, filigree: true, accent: leader ? getStarter(leader.starter).elementId : 'gild', attrs: 'data-home-leader' });
  const destinations = grid([
    destination({
      icon: 'summon', eyebrow: 'Summoning', title: banner.name, detail: `Single draw · ${banner.cost.toLocaleString('en-US')} Null-Prismatica`,
      attrs: 'data-page="summon" data-accent="gild"', art: banner.artwork.path ? assetUrl(banner.artwork.path) : undefined,
      pending: banner.artwork.path ? undefined : 'Banner artwork pending',
    }),
    destination({ icon: 'gameplay', eyebrow: 'Endgame activity', title: 'Elemental War', detail: 'Choose a trial', attrs: 'data-page="gameplay" data-war-activity data-accent="chaotic"' }),
    destination({ icon: 'events', eyebrow: 'Limited activities', title: 'Events', detail: 'Explore event stages', attrs: 'data-page="events" data-accent="gild"' }),
    attendanceCard(online),
  ], { min: 220, attrs: 'data-home-destinations' });
  const links = `<nav class="lk-home-links" aria-label="Quick access">${quickLinks.map(([page, label, icon]) =>
    button({ label, icon: uiIcon(icon), variant: 'quiet', attrs: `data-page="${page}"` })).join('')}</nav>`;
  return screen({
    page: 'home', title: 'Sanctuary', flavour: 'Your squad rests in the light between journeys.', arrive, actions: links,
    body: `${leaderPanel}${storyCard(account)}${destinations}`,
  });
}

/** Fills the attendance card with the server's saved state. Never claims; the button opens the real dialog. */
export function updateHomeAttendance(root: ParentNode, view: SocialCalendarView): void {
  const host = root.querySelector<HTMLElement>('[data-home-attendance]');
  if (!host) return;
  const ordinal = Math.max(1, Math.min(view.daysInMonth, view.attendance + (view.attendedToday ? 0 : 1)));
  const first = Math.floor((ordinal - 1) / 7) * 7 + 1;
  const canClaim = !view.attendedToday && view.attendance < view.daysInMonth;
  const days = Array.from({ length: Math.min(7, view.daysInMonth - first + 1) }, (_, index) => {
    const day = first + index;
    const reward = day === view.attendance + 1 ? view.nextReward : attendanceReward(day, 1);
    return `<li${day <= view.attendance ? ' data-saved' : ''}${day === ordinal ? ' aria-current="step"' : ''}>
      <small>Day ${day}${day <= view.attendance ? ' · Saved' : ''}</small>
      <span class="lk-home-day-rewards"><b>${currencyIcon('fractalis')}${reward.fractalis.toLocaleString('en-US')}<span class="lk-sr-only"> Prismatica</span></b>${reward.lycalis ? `<b>${currencyIcon('lycalis')}${reward.lycalis.toLocaleString('en-US')}<span class="lk-sr-only"> Null-Prismatica</span></b>` : ''}</span>
    </li>`;
  }).join('');
  host.innerHTML = `<div class="lk-home-attendance-info">
      <span class="lk-home-eyebrow">Daily login bonus · ${text(view.month)}</span>
      <strong class="lk-home-destination-title">Day ${ordinal} of ${view.daysInMonth}</strong>
      <p>${canClaim ? `Next claim: ${text(socialRewardText(view.nextReward))}, including any streak bonus.` : 'Saved for today. Come back after the next reset.'}</p>
    </div>
    ${button({ label: canClaim ? 'Review &amp; claim' : 'View attendance', variant: canClaim ? 'primary' : 'secondary', attrs: 'data-social-calendar="attendance"' })}
    <ol class="lk-home-days" aria-label="Monthly attendance rewards, days ${first} to ${Math.min(first + 6, view.daysInMonth)}">${days}</ol>`;
}
