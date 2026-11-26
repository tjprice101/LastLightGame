import { squadMemberLimit } from '../content/squad-rules';
import { getStarter, isStarterId, starters as allStarters, type StarterId } from '../content/starters';
import { type Account, ownedCharacters, ownedProgress, equippedSquad } from '../game/account';
import { portrait } from './portrait';
import { storyRegions, storyRules } from '../content/story';
import { creatures as allCreatures } from '../content/creatures';
import { conduits } from '../content/conduits';
import { ownedCompanion } from './owned-companion';
import { profilePictures, profilePictureUnlocked, canonicalProfilePicture } from '../content/profile-pictures';
import { profilePicture } from './profile-picture';
import { chatShell } from './friend-chat';
import { bar, button, panel, screen, segmented, stat, statRow } from '../ui-kit/html';
import { kitInformation } from './information';
import { uiIcon } from './ui-icon';
import { characterReleased, creatureReleased } from '../content/release-visibility';
const starters = allStarters.filter(character => characterReleased(character.id));
const creatures = allCreatures.filter(creature => creatureReleased(creature.id));

export interface OnlineProfileDisplay {
  username: string;
  displayName: string;
  bio: string;
  icon: string;
  frame: string;
  ownedFrames: readonly string[];
  createdAt: string;
  totalDraws: number;
  friendCode?: string;
  playerId?: string;
  daysPlayed?: number;
  playTimeSeconds?: number;
  recentActivity?: readonly { id: string; message: string; detail: string; at: string }[];
}

export interface FriendProfileDisplay extends Omit<OnlineProfileDisplay, 'ownedFrames'> { userId: string }

export interface SocialPeerDisplay {
  userId: string;
  username: string;
  displayName: string;
  icon: string;
  frame: string;
  online?: boolean;
  lastSeenAt?: string | null;
}
export interface SocialDisplay {
  friends: readonly SocialPeerDisplay[];
  incoming: readonly SocialPeerDisplay[];
  outgoing: readonly SocialPeerDisplay[];
}

export function friendPresence(peer: SocialPeerDisplay): string {
  if (peer.online === undefined) return 'Status unavailable';
  if (peer.online) return 'Online';
  if (!peer.lastSeenAt) return 'Offline · Last seen unavailable';
  return `Offline · Last seen ${new Date(peer.lastSeenAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
}

export function refreshFriendPresence(host: HTMLElement, social: SocialDisplay): void {
  for (const peer of social.friends) {
    const row = Array.from(host.querySelectorAll<HTMLElement>('[data-presence-user]')).find(entry => entry.dataset.presenceUser === peer.userId);
    if (!row) continue;
    row.textContent = friendPresence(peer);
    row.dataset.online = peer.online === undefined ? 'unknown' : String(peer.online);
  }
}

function peerAvatar(peer: Pick<SocialPeerDisplay, 'frame' | 'icon'>): string {
  return `<span class="profile-frame-preview lk-avatar lk-soc-peer-avatar" data-profile-frame="${escape(peer.frame)}">${profilePicture(peer.icon)}</span>`;
}

function socialPeer(peer: SocialPeerDisplay, category: 'friends' | 'incoming' | 'outgoing'): string {
  const id = escape(peer.userId);
  const copy = `<span class="lk-soc-peer-copy"><b>${escape(peer.displayName)}</b><small>@${escape(peer.username)}</small>${category === 'friends' ? `<small class="lk-soc-presence" data-presence-user="${id}" data-online="${peer.online === undefined ? 'unknown' : String(peer.online)}">${escape(friendPresence(peer))}</small>` : ''}</span>`;
  const actions = category === 'incoming'
    ? `${button({ label: 'Accept', variant: 'primary', attrs: `data-friend-action="acceptFriendRequest" data-user-id="${id}"` })}${button({ label: 'Decline', variant: 'quiet', attrs: `data-friend-action="declineFriendRequest" data-user-id="${id}"` })}`
    : category === 'outgoing' ? button({ label: 'Cancel request', variant: 'quiet', attrs: `data-friend-action="cancelFriendRequest" data-user-id="${id}"` })
    : `${button({ label: 'Message', variant: 'primary', attrs: `data-message-friend="${id}"` })}${button({ label: 'View profile', attrs: `data-view-friend-profile="${id}"` })}`;
  const name = category === 'friends' ? ` data-friend-name="${escape(`${peer.displayName} ${peer.username}`.toLowerCase())}"` : '';
  return `<li class="lk-soc-peer"${name}>${peerAvatar(peer)}${copy}<span class="lk-soc-peer-actions">${actions}</span></li>`;
}

function socialPanel(profile: OnlineProfileDisplay, social?: SocialDisplay, requestView: 'incoming' | 'outgoing' = 'incoming'): string {
  const friends = panel(`<label class="lk-soc-field lk-soc-search"><span class="lk-eyebrow">Search friends</span><input class="lk-input" data-friend-search type="search" placeholder="Name or username"></label>
    <ul class="lk-soc-peers" data-friend-list>${social?.friends.map(peer => socialPeer(peer, 'friends')).join('') ?? ''}</ul>
    <p class="lk-soc-empty" data-friend-empty ${social?.friends.length ? 'hidden' : ''}>${social ? 'No friends yet. Send a request with a username or friend code.' : 'Friends could not be loaded. Refresh to reconnect.'}</p><p class="lk-soc-empty" data-friend-no-match hidden>No matching friends.</p>
    <p class="lk-soc-status" id="online-friend-result" role="status"></p>`, {
    title: `Friends · ${social ? `${social.friends.length} / 30` : 'Unavailable'}`, glyph: uiIcon('squad'),
    aside: button({ label: 'Refresh', variant: 'quiet', attrs: 'data-refresh-social' }), attrs: ' data-social-friends',
  });
  const add = panel(`<form id="online-friend-form" class="lk-soc-add"><label class="lk-soc-field"><span class="lk-eyebrow">Username or friend code</span><input class="lk-input" name="username" minlength="3" maxlength="16" pattern="[A-Za-z0-9_-]{3,16}" autocomplete="off" placeholder="Username or LL-XXXX-XXXX" required></label>${button({ label: 'Send request', variant: 'primary', submit: true })}</form>
    ${profile.friendCode ? `<p class="lk-soc-row" aria-label="Your friend code"><span class="lk-eyebrow">Your code</span><b class="lk-soc-code">${escape(profile.friendCode)}</b>${button({ label: 'Copy', variant: 'quiet', attrs: `data-copy-profile="${escape(profile.friendCode)}"` })}</p>` : '<p class="lk-soc-empty">Your code is unavailable. Refresh to reconnect.</p>'}`, { title: 'Add a friend' });
  const requests = panel(`${segmented({ label: 'Friend requests', options: [
    { label: `Received · ${social?.incoming.length ?? '—'}`, attrs: ' data-social-tab="incoming"', selected: requestView === 'incoming' },
    { label: `Sent · ${social?.outgoing.length ?? '—'}`, attrs: ' data-social-tab="outgoing"', selected: requestView === 'outgoing' },
  ] })}
    ${(['incoming', 'outgoing'] as const).map(category => `<div class="lk-soc-requests" data-social-panel="${category}" ${category === requestView ? '' : 'hidden'}><ul class="lk-soc-peers">${social?.[category].map(peer => socialPeer(peer, category)).join('') ?? ''}</ul>${social?.[category].length ? '' : `<p class="lk-soc-empty">${!social ? 'Requests unavailable. Refresh to reconnect.' : category === 'incoming' ? 'No incoming requests.' : 'No outgoing requests.'}</p>`}</div>`).join('')}`,
  { title: `Requests · ${social ? social.incoming.length + social.outgoing.length : 'Unavailable'}`, attrs: ' data-social-requests' });
  return `<div class="lk-soc-main lk-soc-friends">${friends}<div class="lk-soc-side">${add}${requests}</div></div>`;
}

export const profileFrames = [
  { id: 'default', name: 'Default', price: 0 },
  { id: 'thin-outline', name: 'Thin Outline', price: 10 },
  { id: 'double-outline', name: 'Double Outline', price: 10 },
  { id: 'corner-brackets', name: 'Corner Brackets', price: 10 },
] as const;

function escape(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

function profilePlayTime(seconds: number | undefined): string {
  if (seconds === undefined) return 'Tracking starts now';
  return `${Math.floor(seconds / 3600).toLocaleString('en-US')} h ${Math.floor(seconds % 3600 / 60)} m`;
}

export function refreshProfileTracking(host: HTMLElement, profile: OnlineProfileDisplay): void {
  const days = host.querySelector('[data-profile-days]');
  const time = host.querySelector('[data-profile-time]');
  if (days) days.textContent = profile.daysPlayed === undefined ? 'Tracking starts now' : profile.daysPlayed.toLocaleString('en-US');
  if (time) time.textContent = profilePlayTime(profile.playTimeSeconds);
}

type ProfileView = Pick<OnlineProfileDisplay, 'createdAt' | 'totalDraws' | 'daysPlayed' | 'playTimeSeconds' | 'recentActivity'>;

const number = (value: number) => value.toLocaleString('en-US');

/** One labelled progress line: name, bar and the exact figures (never abbreviated). */
function progressRow(label: string, value: number, maximum: number, current = false): string {
  const meter = maximum > 0 ? bar({ value, max: maximum, ariaLabel: label }) : '';
  return `<div class="lk-soc-progress"${current ? ' data-current' : ''}><span class="lk-soc-progress-name">${escape(label)}</span>${meter}<b>${number(value)}/${number(maximum)}</b></div>`;
}

function profileStatistics(account: Account, profile: ProfileView, friends: { count: number } | 'unavailable' | undefined, extra: string): string {
  const ids = ownedCharacters(account);
  const beacons = Math.floor((account.storyCompleted ?? 0) / storyRules.regionStages);
  const completed = account.storyCompleted ?? 0;
  const capturedForms = creatures.filter(creature => creature.mode && creature.mode !== 'machines');
  const captured = new Set(account.capturedCharacters?.map(copy => copy.creatureId) ?? []);
  const forms = ids.reduce((sum, id) => sum + ownedProgress(account, id).evolution, 0) + capturedForms.filter(creature => captured.has(creature.id)).length;
  const currentRegion = storyRegions[Math.min(Math.floor(completed / storyRules.regionStages), storyRegions.length - 1)];
  const ofMax = (value: number, maximum: number) => `${number(value)}<small> / ${number(maximum)}</small>`;
  const friendStat = friends === undefined ? ''
    : stat({ label: 'Friends', value: friends === 'unavailable' ? 'Unavailable' : ofMax(friends.count, 30) });
  const metrics = statRow([
    stat({ label: 'Stages cleared', value: ofMax(completed, storyRules.stages) }),
    stat({ label: 'Beacons restored', value: ofMax(beacons, storyRegions.length) }),
    stat({ label: 'Element-Bearers', value: ofMax(ids.length, starters.length) }),
    friendStat,
  ], 'data-profile-metrics');
  const story = panel(storyRegions.map((region, index) => {
    const cleared = Math.max(0, Math.min(storyRules.regionStages, completed - index * storyRules.regionStages));
    return progressRow(region.name, cleared, storyRules.regionStages, region === currentRegion);
  }).join(''), { title: 'Story progress', glyph: uiIcon('story'), aside: escape(currentRegion.name), attrs: ' data-profile-story' });
  const capturedOwned = capturedForms.filter(creature => captured.has(creature.id)).length;
  const collection = panel(`${progressRow('Element-Bearers', ids.length, starters.length)}${progressRow('Captured forms', capturedOwned, capturedForms.length)}${progressRow('Conduit types', conduits.filter(conduit => (account.conduits?.[conduit.id] ?? 0) > 0).length, conduits.length)}${progressRow('Forms reached', forms, starters.length * 6 + capturedForms.length)}<p class="lk-soc-note">${number(account.capturedCharacters?.length ?? 0)} captured Elemental-Devourer copies</p>`,
    { title: 'Collection', glyph: uiIcon('inventory'), attrs: ' data-profile-collection' });
  const pity = (['standard', 'roses'] as const).map(id => {
    const counters = account.bannerPity?.[id];
    return `<tr><th scope="row">${id === 'standard' ? 'Standard' : 'Roses'}</th><td>${counters?.highestStar ?? 0}/200</td><td>${counters?.unownedHighestStar ?? 0}/500</td></tr>`;
  }).join('');
  const summary = panel(`<dl class="lk-soc-facts"><div><dt>Joined</dt><dd>${escape(new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}</dd></div><div><dt>Days played</dt><dd data-profile-days>${profile.daysPlayed === undefined ? 'Tracking starts now' : number(profile.daysPlayed)}</dd></div><div><dt>Play time</dt><dd data-profile-time>${profilePlayTime(profile.playTimeSeconds)}</dd></div><div><dt>Total summons</dt><dd>${number(profile.totalDraws)}</dd></div></dl>
    <table class="lk-soc-pity"><caption class="lk-eyebrow">Summons since a 6-star</caption><thead><tr><th scope="col">Banner</th><th scope="col">Since highest</th><th scope="col">Since unowned</th></tr></thead><tbody>${pity}</tbody></table>`,
  { title: 'Account & summons', glyph: uiIcon('summon'), attrs: ' data-profile-account' });
  return `${metrics}<div class="lk-soc-panels">${story}${collection}${summary}${extra}</div>`;
}

function profileSidePanels(account: Account, profile: ProfileView, readOnly: boolean): string {
  const ids = ownedCharacters(account);
  const squad = ids.length || account.capturedCharacters?.length ? equippedSquad(account) : [];
  const members = Array.from({ length: squadMemberLimit }, (_, index) => {
    const id = squad[index];
    if (!id) return readOnly ? '<li class="lk-soc-member" data-empty><span class="lk-soc-member-copy"><b>Empty slot</b></span></li>'
      : `<li class="lk-soc-member" data-empty><button type="button" class="lk-soc-member-main" data-team-view="formation"><span class="lk-soc-member-copy"><b>+ Add a member</b><small>Open squad formation</small></span></button></li>`;
    const member = ownedCompanion(account, id);
    const body = `<span class="lk-soc-member-art">${member.compactArt}</span><span class="lk-soc-member-copy"><b>${member.name}</b><small>${index ? 'Member' : 'Leader'} · Lv.${member.level}</small></span>`;
    if (readOnly) return `<li class="lk-soc-member"><span class="lk-soc-member-main">${body}</span></li>`;
    return `<li class="lk-soc-member"><button type="button" class="lk-soc-member-main" ${isStarterId(id) ? `data-team-detail="${id}"` : `data-team-capture-detail="${id}"`}>${body}</button>${index ? button({ label: 'Lead', variant: 'quiet', attrs: `data-make-leader="${id}" aria-label="Make ${member.name} the leader"` }) : ''}</li>`;
  }).join('');
  const recent = profile.recentActivity?.length
    ? `<ul class="lk-soc-recent">${profile.recentActivity.slice(0, 5).map(entry => `<li><b>${escape(entry.message)}</b><small>${escape(entry.detail)}</small><time datetime="${escape(entry.at)}">${escape(new Date(entry.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</time></li>`).join('')}</ul>`
    : `<p class="lk-soc-empty">${readOnly ? 'No recent activity yet.' : 'New activity appears here as you play. Earlier history is not reconstructed.'}</p>`;
  return `${panel(`<ul class="lk-soc-members">${members}</ul>`, { title: `Squad · ${squad.length} of ${squadMemberLimit}`, glyph: uiIcon('character'), attrs: ' data-profile-squad' })}${panel(recent, { title: 'Recent activity', glyph: uiIcon('events'), attrs: ' data-profile-recent' })}`;
}

const socialRules = `<p>Player info shows your Story progress, collection, squad, summon totals and recent activity. Edits to your name, picture and bio save when you finish a field.</p>
  <p>Friends (up to 30) can view your Player info profile (Story progress, collection, squad, summons and recent activity) and online/last-seen status, never your email, balances, materials or gear. Online means activity within the last 90 seconds.</p>
  <p>Chats are text only, up to 500 characters per message. Groups are invite only, up to 10 members including invitations. Blocked players cannot message you or send new friend requests.</p>
  <p>Attendance, Mailbox and Free gift open from this screen. Summon counts are online totals; earlier untracked activity is not estimated.</p>`;

function socialScreen(view: 'info' | 'friends' | 'chats', body: string, social?: SocialDisplay): string {
  const tabs = segmented({ label: 'Social views', options: [
    { label: 'Player info', attrs: ' data-profile-tab="info"', selected: view === 'info' },
    { label: 'Chats <span class="lk-soc-badge" data-chat-unread></span>', attrs: ' data-profile-tab="chats"', selected: view === 'chats' },
    { label: `Friends · ${social?.friends.length ?? 'unavailable'}${social?.incoming.length ? `<span class="lk-soc-badge" data-tone="new">${social.incoming.length} new</span>` : ''}`, attrs: ' data-profile-tab="friends"', selected: view === 'friends' },
  ], attrs: 'data-profile-tabs' });
  const calendar = ([['attendance', 'Attendance', 'events'], ['mail', 'Mailbox', 'mail'], ['gifts', 'Free gift', 'summon']] as const)
    .map(([id, label, icon]) => button({ label, variant: 'quiet', icon: uiIcon(icon), attrs: `data-social-calendar="${id}"` })).join('');
  return screen({ page: 'profile', title: 'Social', flavour: view === 'chats' ? 'Messages with your friends and groups.' : view === 'friends' ? 'Friends, requests and your friend code.' : 'Your public profile and progress.',
    actions: `${tabs}<span class="lk-soc-calendar">${calendar}</span>${kitInformation('social-information', 'Social', socialRules)}`, body });
}

/** The page when no online profile is loaded (offline or local saves): save-data controls only. */
function offlineProfile(): string {
  return screen({ page: 'profile', title: 'Player info', flavour: 'Your local save. Sign in for friends, chat and mail.', body: '<ll-player-save-data></ll-player-save-data>' });
}

function profileCard(account: Account, profile: OnlineProfileDisplay): string {
  const canonicalIcon = canonicalProfilePicture(profile.icon);
  const icon = canonicalIcon === 'neutral' || profilePictureUnlocked(account, canonicalIcon) ? profilePicture(profile.icon) : profilePicture('neutral');
  const unlockedPictures = profilePictures.filter(picture => profilePictureUnlocked(account, picture.id));
  return panel(`<form id="online-profile-form" class="lk-soc-card" aria-label="Edit public profile">
    <div class="lk-soc-identity"><div class="profile-frame-preview lk-avatar profile-main-avatar lk-soc-avatar" data-profile-frame="${escape(profile.frame)}">${icon}</div>
      <div class="lk-soc-identity-copy"><label class="lk-soc-field"><span class="lk-eyebrow">Display name</span><input class="lk-input" name="displayName" value="${escape(profile.displayName)}" maxlength="16" required></label><span class="lk-soc-handle">@${escape(profile.username)}</span></div></div>
    <div class="lk-soc-row"><span class="lk-eyebrow">Pictures</span><span class="lk-soc-row-value">${unlockedPictures.length} / 32 unlocked</span>${button({ label: 'Change', variant: 'quiet', attrs: 'data-browse-profile-pictures' })}</div>
    <select name="icon" data-profile-icon-picker data-native-select hidden aria-label="Profile picture"><option value="neutral" ${canonicalIcon === 'neutral' ? 'selected' : ''}>Last Light</option>${unlockedPictures.map(picture => `<option value="${picture.id}" ${canonicalIcon === picture.id ? 'selected' : ''}>${escape(picture.name)}</option>`).join('')}</select>
    <div class="lk-soc-row"><span class="lk-eyebrow">Friend code</span>${profile.friendCode ? `<b class="lk-soc-code lk-soc-row-value">${escape(profile.friendCode)}</b>${button({ label: 'Copy', variant: 'quiet', attrs: `data-copy-profile="${escape(profile.friendCode)}"` })}` : '<span class="lk-soc-row-value">Reconnect to receive your code</span>'}</div>
    <div class="lk-soc-row"><span class="lk-eyebrow">Player ID</span>${profile.playerId ? `<b class="lk-soc-code lk-soc-row-value">${escape(profile.playerId)}</b>${button({ label: 'Copy', variant: 'quiet', attrs: `data-copy-profile="${escape(profile.playerId)}"` })}` : '<span class="lk-soc-row-value">Pending</span>'}</div>
    <label class="lk-soc-field"><span class="lk-eyebrow">Bio <small data-bio-count>${profile.bio.length} / 120</small></span><textarea class="lk-input lk-soc-bio" name="bio" maxlength="120" rows="2">${escape(profile.bio)}</textarea></label>
    <p class="lk-soc-note">Edits save when you finish a field.</p>${button({ label: 'Retry saving profile', variant: 'primary', submit: true, attrs: 'data-profile-retry hidden' })}
    <div class="lk-soc-card-actions">${button({ label: `Frame · ${profileFrames.find(frame => frame.id === profile.frame)?.name ?? 'Default'}`, attrs: 'data-page="stores" data-cosmetic-store' })}${button({ label: 'Sign out', variant: 'quiet', attrs: 'data-online-signout' })}</div>
    <p class="lk-soc-status" id="online-profile-result" role="status"></p></form>`, { title: 'Profile', glyph: uiIcon('squad'), attrs: ' data-profile-card' });
}

export function onlineProfile(account: Account | null, profile: OnlineProfileDisplay | null, social?: SocialDisplay, view: 'info' | 'friends' | 'chats' = 'info', requestView: 'incoming' | 'outgoing' = 'incoming'): string {
  if (!profile || !account) return offlineProfile();
  if (view === 'chats') return socialScreen(view, `<div class="lk-soc lk-soc-chats" data-social-view="chats">${chatShell()}</div>`, social);
  const main = view === 'friends' ? socialPanel(profile, social, requestView)
    : `<div class="lk-soc-main">${profileStatistics(account, profile, social ? { count: social.friends.length } : 'unavailable', profileSidePanels(account, profile, false))}<ll-player-save-data compact online-user="${escape(profile.username)}"></ll-player-save-data></div>`;
  return socialScreen(view, `<div class="lk-soc" data-social-view="${view}">${profileCard(account, profile)}${main}</div>`, social);
}

/** D-340: a friend's profile exactly as their own Player info screen shows it, without any editing controls. */
export function friendProfileScreen(account: Account, profile: FriendProfileDisplay): string {
  const canonicalIcon = canonicalProfilePicture(profile.icon);
  const icon = canonicalIcon === 'neutral' || profilePictureUnlocked(account, canonicalIcon) ? profilePicture(profile.icon) : profilePicture('neutral');
  const card = panel(`<div class="lk-soc-card" aria-label="Friend profile">
    <div class="lk-soc-identity"><div class="profile-frame-preview lk-avatar profile-main-avatar lk-soc-avatar" data-profile-frame="${escape(profile.frame)}">${icon}</div>
      <div class="lk-soc-identity-copy"><b class="lk-soc-name">${escape(profile.displayName)}</b><span class="lk-soc-handle">@${escape(profile.username)}</span></div></div>
    <div class="lk-soc-row"><span class="lk-eyebrow">Friend code</span>${profile.friendCode ? `<b class="lk-soc-code lk-soc-row-value">${escape(profile.friendCode)}</b>${button({ label: 'Copy', variant: 'quiet', attrs: `data-copy-profile="${escape(profile.friendCode)}"` })}` : '<span class="lk-soc-row-value">Unavailable</span>'}</div>
    <div class="lk-soc-row"><span class="lk-eyebrow">Player ID</span><span class="lk-soc-row-value">${profile.playerId ? escape(profile.playerId) : 'Unavailable'}</span></div>
    <div class="lk-soc-row"><span class="lk-eyebrow">Frame</span><span class="lk-soc-row-value">${profileFrames.find(frame => frame.id === profile.frame)?.name ?? 'Default'}</span></div>
    <div class="lk-soc-field"><span class="lk-eyebrow">Bio</span><p class="lk-soc-bio-text">${profile.bio ? escape(profile.bio) : 'No bio yet.'}</p></div>
    <div class="lk-soc-card-actions">${button({ label: 'Message', variant: 'primary', attrs: `data-message-friend="${escape(profile.userId)}"` })}${button({ label: 'Remove friend', variant: 'quiet', attrs: `data-friend-action="removeFriend" data-user-id="${escape(profile.userId)}"` })}</div></div>`,
  { title: 'Profile', glyph: uiIcon('squad') });
  return screen({ page: 'profile', title: profile.displayName, flavour: `@${profile.username} · read-only friend profile`,
    actions: button({ label: 'Back to friends', icon: uiIcon('back'), attrs: 'data-close-friend-profile' }),
    body: `<div class="lk-soc" data-social-view="friend" data-friend-profile="${escape(profile.userId)}">${card}<div class="lk-soc-main">${profileStatistics(account, profile, undefined, profileSidePanels(account, profile, true))}</div></div>` });
}

export interface ProfileEdits {
  displayName: string;
  bio: string;
  icon: string;
}

export function bindProfileEditor(host: HTMLElement, save: (edits: ProfileEdits) => Promise<void>, reportError: (error: unknown) => void): void {
  const form = host.querySelector<HTMLFormElement>('#online-profile-form');
  if (!form) return;
  const result = form.querySelector<HTMLElement>('#online-profile-result')!;
  const retry = form.querySelector<HTMLButtonElement>('[data-profile-retry]')!;
  const read = (): ProfileEdits => {
    const data = new FormData(form);
    return { displayName: String(data.get('displayName') ?? ''), bio: String(data.get('bio') ?? ''), icon: String(data.get('icon') ?? '') };
  };
  let saved = JSON.stringify(read());
  let pending: ProfileEdits | undefined;
  let failed: ProfileEdits | undefined;
  let saving = false;
  const iconPicker = form.querySelector<HTMLSelectElement>('[data-profile-icon-picker]');
  const refreshIcon = (): void => {
    if (!iconPicker) return;
    const id = iconPicker.value;
    const preview = form.querySelector('.profile-main-avatar');
    if (preview) preview.innerHTML = profilePicture(id);
  };
  const persist = async (): Promise<void> => {
    if (saving || !form.reportValidity()) return;
    saving = true;
    try {
      while (failed || pending) {
        const edits = failed ?? pending!;
        if (edits === pending) pending = undefined;
        if (JSON.stringify(edits) === saved) continue;
        result.textContent = 'Saving profile…';
        try {
          await save(edits);
        } catch (error) {
          failed = edits;
          throw error;
        }
        saved = JSON.stringify(edits);
        failed = undefined;
      }
      result.textContent = JSON.stringify(read()) === saved ? 'Profile saved.' : 'Unsaved changes. Finish editing the field to save.';
      retry.hidden = true;
    } catch (error) {
      result.textContent = 'Profile was not confirmed saved. Retry to confirm the previous update before saving newer edits.';
      retry.hidden = false;
      reportError(error);
    } finally {
      saving = false;
    }
  };
  form.addEventListener('input', () => {
    form.querySelector<HTMLElement>('[data-bio-count]')!.textContent = `${read().bio.length} / 120`;
    result.textContent = 'Unsaved changes. Finish editing the field to save.';
  });
  form.addEventListener('change', () => { refreshIcon(); pending = read(); void persist(); });
  form.addEventListener('submit', event => { event.preventDefault(); pending = read(); void persist(); });
}
