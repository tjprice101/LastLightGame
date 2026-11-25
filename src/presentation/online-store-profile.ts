import { squadMemberLimit } from '../content/squad-rules';
import { characterName } from '../content/character-art';
import { getStarter, isStarterId, starters as allStarters, type StarterId } from '../content/starters';
import { type Account, ownedCharacters, ownedProgress, equippedSquad } from '../game/account';
import { portrait } from './portrait';
import './online-store-profile.css';
import { storyRegions, storyRules } from '../content/story';
import { creatures as allCreatures } from '../content/creatures';
import { conduits } from '../content/conduits';
import { ownedCompanion } from './owned-companion';
import './profile-layout.css';
import { profilePictures, profilePictureUnlocked, canonicalProfilePicture } from '../content/profile-pictures';
import { profilePicture } from './profile-picture';
import { chatShell } from './friend-chat';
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

function socialPeer(peer: SocialPeerDisplay, category: 'friends' | 'incoming' | 'outgoing'): string {
  const icon = profilePicture(peer.icon);
  const id = escape(peer.userId);
  const buttons = category === 'incoming'
    ? `<button data-friend-action="acceptFriendRequest" data-user-id="${id}">Accept</button><button data-friend-action="declineFriendRequest" data-user-id="${id}">Decline</button>`
    : category === 'outgoing' ? `<button data-friend-action="cancelFriendRequest" data-user-id="${id}">Cancel request</button>`
    : `<button data-message-friend="${id}">Message</button><button data-friend-action="removeFriend" data-user-id="${id}">Remove friend</button>`;
  if (category === 'friends') return `<li class="online-friend online-friend-accepted" data-friend-name="${escape(`${peer.displayName} ${peer.username}`.toLowerCase())}"><div class="profile-frame-preview" data-profile-frame="${escape(peer.frame)}">${icon}</div><div><strong>${escape(peer.displayName)}</strong><p>@${escape(peer.username)}</p><small data-presence-user="${id}" data-online="${peer.online === undefined ? 'unknown' : String(peer.online)}">${escape(friendPresence(peer))}</small></div><div><button type="button" data-view-friend-profile="${id}">View profile</button><button type="button" data-message-friend="${id}">Message</button></div></li>`;
  return `<li class="online-friend"><div class="profile-frame-preview" data-profile-frame="${escape(peer.frame)}">${icon}</div><div><strong>${escape(peer.displayName)}</strong><p>@${escape(peer.username)}</p></div><div>${buttons}</div></li>`;
}

function socialPanel(profile: OnlineProfileDisplay, social?: SocialDisplay, requestView: 'incoming' | 'outgoing' = 'incoming'): string {
  return `<section class="online-friends profile-friends-list ref-panel"><header class="ref-panel-heading">Friends · ${social ? `${social.friends.length} / 30` : 'Unavailable'}<button data-refresh-social>Refresh</button></header>
    <label class="ref-friend-search">Search friends<input data-friend-search type="search" placeholder="Name or username"></label>
    <div class="profile-friend-list-scroll"><ul>${social?.friends.map(peer => socialPeer(peer, 'friends')).join('') ?? ''}</ul><p data-friend-empty ${social?.friends.length ? 'hidden' : ''}>${social ? 'No friends yet.' : 'Friends could not be loaded. Refresh to reconnect.'}</p><p data-friend-no-match hidden>No matching friends.</p></div><p class="profile-social-privacy">Friends can view your Player info profile (Story progress, collection, squad, summons and recent activity) and online/last-seen status, never your email, balances, materials or gear. Online means activity within the last 90 seconds.</p><p id="online-friend-result" role="status"></p></section>
    <aside class="profile-friends-sidebar"><section class="ref-panel profile-add-friend"><h2>Add a friend</h2>
    <form id="online-friend-form"><label>Username or friend code<input name="username" minlength="3" maxlength="16" pattern="[A-Za-z0-9_-]{3,16}" autocomplete="off" placeholder="Username or LL-XXXX-XXXX" required></label><button type="submit">Send request</button></form>
    ${profile.friendCode ? `<p class="profile-share-code" aria-label="Your friend code"><b>${escape(profile.friendCode)}</b><button type="button" data-copy-profile="${escape(profile.friendCode)}">Copy</button></p>` : '<p>Your code is unavailable. Refresh to reconnect.</p>'}
    </section>
    <section class="ref-panel profile-friend-requests"><h2>Requests · ${social ? social.incoming.length + social.outgoing.length : 'Unavailable'}</h2><nav aria-label="Friend requests"><button data-social-tab="incoming" aria-pressed="${requestView === 'incoming'}">Received (${social?.incoming.length ?? '—'})</button><button data-social-tab="outgoing" aria-pressed="${requestView === 'outgoing'}">Sent (${social?.outgoing.length ?? '—'})</button></nav>
    ${(['incoming', 'outgoing'] as const).map(category => `<div data-social-panel="${category}" ${category === requestView ? '' : 'hidden'}><ul>${social?.[category].map(peer => socialPeer(peer, category)).join('') ?? ''}</ul>${social?.[category].length ? '' : `<p>${!social ? 'Requests unavailable. Refresh to reconnect.' : category === 'incoming' ? 'No incoming requests.' : 'No outgoing requests.'}</p>`}</div>`).join('')}</section></aside>`;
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

function profileStatistics(account: Account, profile: ProfileView, friendsMetric: string): string {
  const ids = ownedCharacters(account);
  const beacons = Math.floor((account.storyCompleted ?? 0) / storyRules.regionStages);
  const completed = account.storyCompleted ?? 0;
  const capturedForms = creatures.filter(creature => creature.mode && creature.mode !== 'machines');
  const captured = new Set(account.capturedCharacters?.map(copy => copy.creatureId) ?? []);
  const forms = ids.reduce((sum, id) => sum + ownedProgress(account, id).evolution, 0) + capturedForms.filter(creature => captured.has(creature.id)).length;
  const currentRegion = storyRegions[Math.min(Math.floor(completed / storyRules.regionStages), storyRegions.length - 1)];
  const number = (value: number) => value.toLocaleString('en-US');
  const progress = (value: number, maximum: number, label: string) => `<progress value="${value}" max="${maximum}" aria-label="${escape(label)}">${value} / ${maximum}</progress>`;
  const metric = (label: string, value: number, maximum: number, footer = '') => `<article class="profile-metric"><h2>${label}</h2><p><strong>${number(value)}</strong><span> / ${number(maximum)}</span></p>${footer || progress(value, maximum, label)}</article>`;
  const collection = (label: string, value: number, maximum: number) => `<div class="profile-progress-row"><span>${label}</span>${progress(value, maximum, label)}<b>${number(value)}/${number(maximum)}</b></div>`;
  const pity = (['standard', 'roses'] as const).map(id => {
    const counters = account.bannerPity?.[id];
    return `<div class="profile-pity-row"><span>${id === 'standard' ? 'Standard' : 'Roses'}</span><b>${counters?.highestStar ?? 0}/200</b><b>${counters?.unownedHighestStar ?? 0}/500</b></div>`;
  }).join('');
  return `<div class="profile-metrics">${metric('Stages cleared', completed, storyRules.stages)}${metric('Beacons restored', beacons, storyRegions.length)}${metric('Element-Bearers', ids.length, starters.length)}${friendsMetric}</div>
      <article class="profile-story"><header><h2>Story progress</h2><span>${currentRegion.name}</span></header>${storyRegions.map((region, index) => {
        const cleared = Math.max(0, Math.min(storyRules.regionStages, completed - index * storyRules.regionStages));
        return `<div class="profile-progress-row ${region === currentRegion ? 'is-current' : ''}"><span>${region.name}</span>${progress(cleared, storyRules.regionStages, `${region.name} stages cleared`)}<b>${cleared}/${storyRules.regionStages}</b></div>`;
      }).join('')}</article>
      <article class="profile-collection"><h2>Collection</h2>${collection('Element-Bearers', ids.length, starters.length)}${collection('Captured forms', capturedForms.filter(creature => captured.has(creature.id)).length, capturedForms.length)}${collection('Conduit types', conduits.filter(conduit => (account.conduits?.[conduit.id] ?? 0) > 0).length, conduits.length)}${collection('Forms reached', forms, starters.length * 6 + capturedForms.length)}<p>${number(account.capturedCharacters?.length ?? 0)} captured Elemental-Devourer copies</p></article>
      <article class="profile-account"><h2>Account &amp; summons</h2><dl><div><dt>Joined</dt><dd>${escape(new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}</dd></div><div><dt>Days played</dt><dd data-profile-days>${profile.daysPlayed === undefined ? 'Tracking starts now' : number(profile.daysPlayed)}</dd></div><div><dt>Play time</dt><dd data-profile-time>${profilePlayTime(profile.playTimeSeconds)}</dd></div><div><dt>Total summons</dt><dd>${number(profile.totalDraws)}</dd></div></dl><div class="profile-pity-heading"><span>Banner</span><span>Since highest</span><span>Since unowned</span></div>${pity}<p>Online totals; earlier untracked activity is not estimated.</p></article>`;
}

function profileSidePanels(account: Account, profile: ProfileView, readOnly: boolean): string {
  const ids = ownedCharacters(account);
  const squad = ids.length || account.capturedCharacters?.length ? equippedSquad(account) : [];
  return `<section class="ref-panel profile-squad"><header class="ref-panel-heading">Squad · ${squad.length} of ${squadMemberLimit}</header>${Array.from({ length: squadMemberLimit }, (_, index) => {
      const id = squad[index];
      if (!id) return readOnly ? '<div class="ref-member-row ref-empty-row">Empty slot</div>' : '<button type="button" class="ref-member-row ref-empty-row" data-team-view="formation">+ Add a member</button>';
      const member = ownedCompanion(account, id);
      const body = `<span class="ref-thumb">${member.compactArt}</span><span><b>${member.name}</b><small>${index ? 'Member' : 'Leader'} · Lv.${member.level}</small></span>`;
      if (readOnly) return `<div class="ref-member-line"><div class="ref-member-row">${body}</div></div>`;
      return `<div class="ref-member-line"><button type="button" class="ref-member-row" ${isStarterId(id) ? `data-team-detail="${id}"` : `data-team-capture-detail="${id}"`}>${body}</button>${index ? `<button type="button" class="ref-chip" data-make-leader="${id}" aria-label="Make ${member.name} the leader">Lead</button>` : ''}</div>`;
    }).join('')}</section><section class="ref-panel profile-recent"><h2>Recent activity</h2>${profile.recentActivity?.length ? `<ul>${profile.recentActivity.slice(0, 5).map(entry => `<li><b>${escape(entry.message)}</b><small>${escape(entry.detail)}</small><time datetime="${escape(entry.at)}">${escape(new Date(entry.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))}</time></li>`).join('')}</ul>` : `<p>${readOnly ? 'No recent activity yet.' : 'New activity will appear here as you play. Earlier history is not reconstructed.'}</p>`}</section>`;
}

export function onlineProfile(account: Account | null, profile: OnlineProfileDisplay | null, social?: SocialDisplay, view: 'info' | 'friends' | 'chats' = 'info', requestView: 'incoming' | 'outgoing' = 'incoming'): string {
  if (!profile || !account) return `<section class="online-profile"><h1 tabindex="-1">Player info</h1><ll-player-save-data></ll-player-save-data></section>`;
  const navigation = `<nav class="ref-market-tabs"><button data-profile-tab="info" aria-pressed="${view === 'info'}">Player info</button><button data-profile-tab="chats" aria-pressed="${view === 'chats'}">Chats <span data-chat-unread></span></button><button data-profile-tab="friends" aria-pressed="${view === 'friends'}">Friends · ${social?.friends.length ?? 'unavailable'}${social?.incoming.length ? `<span class="profile-new-requests">${social.incoming.length} new</span>` : ''}</button><button type="button" data-social-calendar="attendance">Attendance</button><button type="button" data-social-calendar="mail">Mailbox</button><button type="button" data-social-calendar="gifts">Free gift</button></nav>`;
  if (view === 'chats') return `<section class="online-profile ref-screen ref-profile profile-chat-layout">${navigation}${chatShell()}</section>`;
  const canonicalIcon = canonicalProfilePicture(profile.icon);
  const icon = canonicalIcon === 'neutral' || profilePictureUnlocked(account, canonicalIcon) ? profilePicture(profile.icon) : profilePicture('neutral');
  const unlockedPictures = profilePictures.filter(picture => profilePictureUnlocked(account, picture.id));
  const friendCount = (label: string, value: number, maximum: number, footer: string) => `<article class="profile-metric"><h2>${label}</h2><p><strong>${value.toLocaleString('en-US')}</strong><span> / ${maximum.toLocaleString('en-US')}</span></p>${footer}</article>`;
  const friendsMetric = social ? friendCount('Friends', social.friends.length, 30, `<button type="button" data-profile-tab="friends">${social.incoming.length} new requests</button>`)
    : '<article class="profile-metric"><h2>Friends</h2><p>Unavailable</p><button type="button" data-profile-tab="friends">Reconnect to load</button></article>';
  return `<section class="online-profile ref-screen ref-profile profile-layout">${navigation}<form id="online-profile-form" class="online-profile-panel ref-panel" aria-label="Edit public profile"><h2 class="profile-accessible-heading">Profile</h2>
    <div class="profile-frame-preview profile-main-avatar" data-profile-frame="${escape(profile.frame)}">${icon}</div>
    <label>Display name<input name="displayName" value="${escape(profile.displayName)}" maxlength="16" required></label>
    <div class="ref-profile-code"><small>Friend code · Share it to add friends</small>${profile.friendCode ? `<div><b>${escape(profile.friendCode)}</b><button type="button" data-copy-profile="${escape(profile.friendCode)}">Copy</button></div>` : '<p>Reconnect to receive your friend code.</p>'}<span>@${escape(profile.username)}</span></div>
    <div class="profile-picture-summary"><span>${unlockedPictures.length} / 32 pictures unlocked</span><button type="button" data-browse-profile-pictures>Change / Browse</button></div><select name="icon" data-profile-icon-picker data-native-select hidden aria-label="Profile picture"><option value="neutral" ${canonicalIcon === 'neutral' ? 'selected' : ''}>Last Light</option>${unlockedPictures.map(picture => `<option value="${picture.id}" ${canonicalIcon === picture.id ? 'selected' : ''}>${escape(picture.name)}</option>`).join('')}</select>
    <label><span class="ref-bio-label">Bio <small data-bio-count>${profile.bio.length} / 120</small></span><textarea name="bio" maxlength="120" rows="3">${escape(profile.bio)}</textarea></label>
    <div class="profile-id-row"><span>Player ID ${profile.playerId ? `<button type="button" data-copy-profile="${escape(profile.playerId)}">${escape(profile.playerId)} · Copy</button>` : 'pending'}</span></div>
    <p class="ref-profile-save-note">Edits save when you finish a field.</p><button type="submit" data-profile-retry hidden>Retry saving profile</button><div class="profile-frame-row"><button type="button" data-page="stores" data-cosmetic-store>Frame · ${profileFrames.find(frame => frame.id === profile.frame)?.name ?? 'Default'}</button><button type="button" data-online-signout>Sign out</button></div><p id="online-profile-result" role="status"></p></form>
    <div class="online-profile-statistics" ${view !== 'info' ? 'hidden' : ''}>
      ${profileStatistics(account, profile, friendsMetric)}
      ${view === 'info' ? `<ll-player-save-data compact online-user="${escape(profile.username)}"></ll-player-save-data>` : ''}
    </div><div class="ref-profile-social" ${view !== 'friends' ? 'hidden' : ''}>${socialPanel(profile, social, requestView)}</div>
    <aside class="ref-profile-right" ${view === 'friends' ? 'hidden' : ''}>${profileSidePanels(account, profile, false)}</aside></section>`;
}

/** D-340: a friend's profile exactly as their own Player info screen shows it, without any editing controls. */
export function friendProfileScreen(account: Account, profile: FriendProfileDisplay): string {
  const canonicalIcon = canonicalProfilePicture(profile.icon);
  const icon = canonicalIcon === 'neutral' || profilePictureUnlocked(account, canonicalIcon) ? profilePicture(profile.icon) : profilePicture('neutral');
  const navigation = `<nav class="ref-market-tabs"><button type="button" data-close-friend-profile>&lsaquo; Back to friends</button><button type="button" aria-pressed="true" disabled>${escape(profile.displayName)}'s profile</button></nav>`;
  return `<section class="online-profile ref-screen ref-profile profile-layout friend-profile-view" data-friend-profile="${escape(profile.userId)}">${navigation}<div class="online-profile-panel ref-panel" aria-label="Friend profile"><h2 class="profile-accessible-heading">Profile</h2>
    <div class="profile-frame-preview profile-main-avatar" data-profile-frame="${escape(profile.frame)}">${icon}</div>
    <h1 class="friend-profile-name" tabindex="-1">${escape(profile.displayName)}</h1>
    <div class="ref-profile-code"><small>Friend code</small>${profile.friendCode ? `<div><b>${escape(profile.friendCode)}</b><button type="button" data-copy-profile="${escape(profile.friendCode)}">Copy</button></div>` : '<p>Unavailable</p>'}<span>@${escape(profile.username)}</span></div>
    <div class="friend-profile-bio"><span class="ref-bio-label">Bio</span><p>${profile.bio ? escape(profile.bio) : 'No bio yet.'}</p></div>
    <div class="profile-id-row"><span>Player ID ${profile.playerId ? escape(profile.playerId) : 'unavailable'}</span><span>Frame · ${profileFrames.find(frame => frame.id === profile.frame)?.name ?? 'Default'}</span></div>
    <div class="profile-frame-row"><button type="button" data-message-friend="${escape(profile.userId)}">Message</button><button type="button" data-friend-action="removeFriend" data-user-id="${escape(profile.userId)}">Remove friend</button></div></div>
    <div class="online-profile-statistics">${profileStatistics(account, profile, '')}</div>
    <aside class="ref-profile-right">${profileSidePanels(account, profile, true)}</aside></section>`;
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
