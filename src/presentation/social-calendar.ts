import { attendanceReward, type SocialReward } from '../content/social-calendar';
import { materialArt, materialName } from '../content/dungeon-art';
import { createGameDialog, escapeDialogText as escape } from './game-dialog';
import { currencyIcon } from './currency-icon';
import { assetUrl } from './portrait';
import { uiIcon } from './ui-icon';
import { presentReward } from './reward-screen';
import { rarityFeedback, clearRarityFeedback } from './rarity-feedback';
import { staggerIn } from './luster';
import { SocialCalendarRejected, type SocialCalendarCommand, type SocialCalendarView, type PlayerMail } from '../online/social-calendar';
import type { SocialPeerDisplay } from './online-store-profile';
import { button, dialogHead, segmented } from '../ui-kit/html';

export interface SocialCalendarUiState {
  identity?: string;
  pending?: { command: SocialCalendarCommand; requestId: string };
}
interface SocialCalendarOptions {
  identity: string;
  state: SocialCalendarUiState;
  friends: () => readonly SocialPeerDisplay[];
  transport: (command: SocialCalendarCommand, requestId?: string) => Promise<SocialCalendarView>;
  onError: (message: string) => void;
}
export function socialRewardText(reward: SocialReward): string {
  return [
    reward.fractalis ? `${reward.fractalis.toLocaleString('en-US')} Prismatica` : '',
    reward.lycalis ? `${reward.lycalis.toLocaleString('en-US')} Null-Prismatica` : '',
    ...Object.entries(reward.materials).filter(([, n]) => n > 0).map(([id, n]) => `${n.toLocaleString('en-US')} ${materialName(id)}`),
  ].filter(Boolean).join(' + ') || 'No attachment';
}
function rewardArt(reward: SocialReward): string {
  return `<div class="lk-cal-reward-art">${reward.fractalis ? currencyIcon('fractalis') : ''}${reward.lycalis ? currencyIcon('lycalis') : ''}</div>
    <p>${escape(socialRewardText(reward))}</p>`;
}
export function attendanceMarkup(view: SocialCalendarView): string {
  const canClaim = !view.attendedToday && view.attendance < view.daysInMonth;
  const currentDay = view.attendedToday ? view.attendance : canClaim ? view.attendance + 1 : 0;
  const today = view.attendedToday ? 'Attendance saved' : canClaim ? socialRewardText(view.nextReward) : 'Monthly rewards complete';
  return `<section class="social-calendar-panel lk-cal-panel" data-calendar-panel="attendance">
    <dl class="lk-stats lk-cal-metrics">
      <div class="lk-stat"><dt class="lk-stat-label">Saved · ${escape(view.month)}</dt><dd class="lk-stat-value">${view.attendance}<small> / ${view.daysInMonth}</small></dd>
        <dd class="lk-stat-sub"><progress class="lk-cal-progress" value="${view.attendance}" max="${view.daysInMonth}" aria-label="Monthly attendance rewards saved"></progress></dd></div>
      <div class="lk-stat"><dt class="lk-stat-label">Consecutive streak</dt><dd class="lk-stat-value">${view.streak} ${view.streak === 1 ? 'day' : 'days'}</dd></div>
      <div class="lk-stat"${view.attendedToday ? ' data-tone="gain"' : ''}><dt class="lk-stat-label">${canClaim ? `Next · Day ${view.attendance + 1}` : 'Today'}</dt><dd class="lk-stat-value lk-cal-today">${escape(today)}</dd>
        ${view.nextReward.streakPremium && canClaim ? `<dd class="lk-stat-sub">Includes ${view.nextReward.streakPremium} Null-Prismatica streak bonus.</dd>` : ''}</div>
    </dl>
    ${canClaim ? `<div class="lk-cal-action">${button({ label: 'Save today’s attendance', variant: 'primary', attrs: 'data-calendar-action="attend"' })}<span>Rewards are saved only when you claim.</span></div>` : ''}
    <ol class="lk-cal-ladder" data-days="${view.daysInMonth}" aria-label="Monthly ordinal attendance rewards">${Array.from({ length: view.daysInMonth }, (_, index) => {
      const ordinal = index + 1;
      const reward = attendanceReward(ordinal, 1);
      const state = ordinal <= view.attendance ? 'claimed' : ordinal === currentDay ? 'current' : 'upcoming';
      return `<li class="lk-cal-day" data-state="${ordinal === currentDay ? 'current' : state}">
        <span class="lk-cal-day-head"><small>Day ${String(ordinal).padStart(2, '0')}</small>${ordinal === currentDay ? '<small class="lk-cal-day-state">Today</small>' : ordinal <= view.attendance ? '<small class="lk-cal-day-state">✓ Saved</small>' : ''}</span>
        <strong class="lk-cal-day-amount">${reward.fractalis.toLocaleString('en-US')}</strong><small>Prismatica</small>
        ${reward.lycalis ? `<small>+${reward.lycalis.toLocaleString('en-US')} Null-Prismatica</small>` : ''}</li>`;
    }).join('')}</ol>
    <p class="lk-cal-note">Claim once per New York reset day at 8:00 PM. Missed days keep monthly progress but break the consecutive streak. Streaks carry across months; there is no catch-up.</p>
  </section>`;
}
const mailBodyPageSize = 1200;
function mailDate(createdAt: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric' })
    .format(Date.parse(createdAt));
}
/** Every letter in one list that scrolls inside the dialog, with an exact count line (D-502: no pages). */
function mailboxMarkup(view: SocialCalendarView): string {
  const unclaimed = view.mail.filter(mail => !mail.informational && !mail.claimed).length;
  const unread = view.mail.filter(mail => !mail.read).length;
  return `<section class="social-calendar-panel lk-cal-panel" data-calendar-panel="mail">
    <div class="lk-cal-bar"><p class="lk-cal-count" data-calendar-mail-count role="status">${unread.toLocaleString('en-US')} unread · ${view.mail.length.toLocaleString('en-US')} ${view.mail.length === 1 ? 'letter' : 'letters'}</p>
      ${unclaimed ? button({ label: `Claim all attachments · ${unclaimed}`, variant: 'primary', attrs: 'data-calendar-action="claimAll"' }) : ''}</div>
    ${view.mail.length ? `<ul class="lk-cal-mail">${view.mail.map(mail => `<li class="lk-cal-letter" ${mail.read ? '' : 'data-unread="true"'}>
      <button type="button" class="lk-cal-letter-open" data-calendar-mail="${escape(mail.id)}" aria-label="Open ${escape(mail.title)} from ${escape(mail.sender)}">
        <span class="lk-cal-letter-icon">${uiIcon('mail')}</span><span class="lk-cal-letter-copy">
          <span class="lk-cal-letter-meta">${escape(mail.sender)} · <time datetime="${escape(mail.createdAt)}">${escape(mailDate(mail.createdAt))}</time></span>
          <b>${escape(mail.title)}</b>${mail.informational ? '' : `<span class="lk-cal-attachment">${escape(socialRewardText(mail.attachment))}</span>`}</span>
        <span class="lk-cal-letter-state">${mail.read ? 'Read' : 'Unread'} · ${mail.informational ? 'No attachment' : mail.claimed ? 'Claimed' : 'Unclaimed'}</span>
      </button>
      ${!mail.informational && !mail.claimed ? button({ label: 'Claim', variant: 'primary', attrs: `data-calendar-claim="${escape(mail.id)}"` }) : ''}</li>`).join('')}</ul>`
      : '<p class="lk-cal-empty">Your mailbox is empty.</p>'}
    <p class="lk-cal-note">Mail never expires; reading does not claim attachments. Receiving gifts has no daily cap.</p>
  </section>`;
}
function giftsMarkup(view: SocialCalendarView, friends: readonly SocialPeerDisplay[]): string {
  const canSend = !view.giftSentToday && friends.length > 0;
  const seed = (id: string) => {
    const art = materialArt(id);
    return `<label><input type="radio" name="gift" value="${escape(id)}"><span class="lk-cal-gift-option">
      <span class="lk-cal-gift-art">${art ? `<img src="${assetUrl(`materials/${art}.png`)}" alt="" width="48" height="48">` : '<span>Art pending</span>'}</span>
      <span class="lk-cal-gift-amount">10 ${escape(materialName(id))}</span></span></label>`;
  };
  return `<section class="social-calendar-panel lk-cal-panel" data-calendar-panel="gifts">
    <form data-calendar-gift class="lk-cal-gift"><div class="lk-cal-gift-overview">
      <span class="lk-eyebrow">Daily friend benefit</span><h3 class="lk-cal-heading">Send a free gift</h3>
      <p class="lk-cal-count" role="status">${view.giftSentToday ? 'Sent today' : 'One send available'}</p>
      <p class="lk-cal-note">Send once per account each New York reset day to one accepted friend. Nothing is deducted from your inventory. Unlaunched Moon/Sunshade Seeds are not eligible.</p>
      <label class="lk-soc-field"><span class="lk-eyebrow">Accepted friend</span><select class="lk-select" name="friend" required aria-label="Choose an accepted friend" ${canSend ? '' : 'disabled'}>
        <option value="" selected disabled>Choose a friend</option>${friends.map(friend => `<option value="${escape(friend.userId)}">${escape(friend.displayName)} (@${escape(friend.username)})</option>`).join('')}
      </select></label>${!view.giftSentToday && !friends.length ? '<p class="lk-cal-empty">No accepted friends yet. Add and accept a friend first.</p>' : ''}
    </div><div class="lk-cal-gift-selection">
      <fieldset class="lk-cal-gift-options" ${view.giftSentToday ? 'disabled' : ''}><legend class="lk-eyebrow">Gift attachment · Choose one</legend>
        <label><input type="radio" name="gift" value="fractalis" checked><span class="lk-cal-gift-option"><span class="lk-cal-gift-art">${currencyIcon('fractalis')}</span><span class="lk-cal-gift-amount">1,000 Prismatica</span></span></label>
        <label><input type="radio" name="gift" value="lycalis"><span class="lk-cal-gift-option"><span class="lk-cal-gift-art">${currencyIcon('lycalis')}</span><span class="lk-cal-gift-amount">10 Null-Prismatica</span></span></label>
        ${view.seedChoices.map(seed).join('')}
      </fieldset>
      <div class="lk-cal-action">${button({ label: 'Review free gift', variant: 'primary', submit: true, disabled: !canSend })}<span>One recipient · No inventory cost · Saved to their mailbox</span></div>
    </div></form></section>`;
}
export function socialCalendarMarkup(view: SocialCalendarView, tab: string, friends: readonly SocialPeerDisplay[]): string {
  return tab === 'attendance' ? attendanceMarkup(view) : tab === 'gifts' ? giftsMarkup(view, friends) : mailboxMarkup(view);
}
function serverTimeMarkup(view: SocialCalendarView): string {
  return `Server reset day <time>${escape(view.resetDay)}</time> · Next reset <time datetime="${escape(view.nextResetAt)}">${escape(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(Date.parse(view.nextResetAt)))}</time>`;
}

function readMailMarkup(mail: PlayerMail, requestedPage = 0): string {
  const bodyCharacters = Array.from(mail.body);
  const pages = Math.max(1, Math.ceil(bodyCharacters.length / mailBodyPageSize));
  const page = Math.max(0, Math.min(pages - 1, requestedPage));
  const body = bodyCharacters.slice(page * mailBodyPageSize, (page + 1) * mailBodyPageSize).join('');
  return `<section class="social-calendar-panel lk-cal-panel lk-cal-reader" data-calendar-panel="reader">
    <header class="lk-cal-reader-head"><div><span class="lk-eyebrow">${escape(mail.sender)} · ${escape(mailDate(mail.createdAt))}</span><h3 class="lk-cal-heading">${escape(mail.title)}</h3></div>
      ${button({ label: 'Back to mailbox', icon: uiIcon('back'), attrs: 'data-calendar-back' })}</header>
    <div class="social-mail-body lk-cal-body">${escape(body)}</div>
    ${pages > 1 ? `<nav class="lk-cal-pages" aria-label="Message pages">${button({ label: 'Previous', variant: 'quiet', attrs: 'data-calendar-body-page="-1"', disabled: page === 0 })}<span>Message page ${page + 1} of ${pages}</span>${button({ label: 'Next', variant: 'quiet', attrs: 'data-calendar-body-page="1"', disabled: page === pages - 1 })}</nav>` : ''}
    <div class="lk-cal-reader-attachment"><div><span class="lk-eyebrow">Attachment · No expiry</span><strong>${escape(socialRewardText(mail.attachment))}</strong></div>
      <span>${mail.informational ? 'Informational patch notes' : mail.claimed ? 'Attachment already saved' : 'Unclaimed attachment'}</span>
      ${!mail.informational && !mail.claimed ? button({ label: 'Claim attachment', variant: 'primary', attrs: `data-calendar-claim="${escape(mail.id)}"` }) : ''}</div>
  </section>`;
}

export async function openSocialCalendar(tab: string, options: SocialCalendarOptions): Promise<void> {
  if (options.state.identity !== options.identity) {
    options.state.identity = options.identity;
    options.state.pending = undefined;
  }
  const { dialog, dispose } = createGameDialog('Attendance & mail', 'lg');
  dialog.classList.add('social-calendar-dialog', 'lk-cal');
  dialog.innerHTML = `${dialogHead({ title: 'Attendance & mail', closeLabel: 'Attendance and mail', closeAttrs: 'data-calendar-close' })}
    <div class="lk-cal-tools">${segmented({ label: 'Attendance and mail', options: [
      { label: 'Attendance', attrs: 'data-calendar-tab="attendance"' }, { label: 'Mailbox', attrs: 'data-calendar-tab="mail"' }, { label: 'Free gift', attrs: 'data-calendar-tab="gifts"' },
    ] })}${button({ label: 'Refresh', variant: 'quiet', icon: uiIcon('refresh'), attrs: 'data-calendar-refresh aria-label="Refresh from server"' })}</div>
    <div class="lk-cal-content" data-calendar-content></div>
    <footer class="lk-cal-footer"><div class="lk-cal-feedback" data-calendar-feedback><p data-calendar-status role="status">Loading from the server…</p><p class="lk-soc-alert" data-calendar-error role="alert"></p>
      ${button({ label: 'Retry pending action', variant: 'primary', attrs: 'data-calendar-retry hidden' })}</div><p class="lk-cal-time" data-calendar-time></p></footer>`;
  const content = dialog.querySelector<HTMLElement>('[data-calendar-content]')!;
  const status = dialog.querySelector<HTMLElement>('[data-calendar-status]')!;
  const error = dialog.querySelector<HTMLElement>('[data-calendar-error]')!;
  const retry = dialog.querySelector<HTMLButtonElement>('[data-calendar-retry]')!;
  const feedback = dialog.querySelector<HTMLElement>('[data-calendar-feedback]')!;
  const clock = dialog.querySelector<HTMLElement>('[data-calendar-time]')!;
  let currentTab = ['attendance', 'mail', 'gifts'].includes(tab) ? tab : 'attendance';
  let view: SocialCalendarView | undefined;
  let busy = false;
  let selectedMail: string | undefined;
  let mailBodyPage = 0;
  let proposedGift: Extract<SocialCalendarCommand, { kind: 'sendGift' }> | undefined;
  let disposed = false;
  let resolveClosed: (() => void) | undefined;
  let shownTab: string | undefined;
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    clearRarityFeedback(feedback);
    dispose();
    resolveClosed?.();
  };
  const paint = () => {
    if (!dialog.isConnected || !dialog.open) return;
    dialog.querySelectorAll<HTMLButtonElement>('[data-calendar-tab]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.calendarTab === currentTab)));
    const mail = view?.mail.find(item => item.id === selectedMail);
    content.classList.toggle('is-mail-reader', !!mail);
    content.classList.toggle('is-gift-confirmation', !!proposedGift);
    if (proposedGift) {
      content.innerHTML = `<section class="social-calendar-panel lk-cal-panel" data-calendar-panel="confirm"><span class="lk-eyebrow">Confirm free gift</span>
        <h3 class="lk-cal-heading" data-calendar-gift-confirmation></h3><p class="lk-cal-note">This uses your one free send for this reset day. Nothing is deducted from your inventory.</p>
        <div class="lk-cal-action">${button({ label: 'Cancel', variant: 'quiet', attrs: 'data-calendar-send-cancel' })}${button({ label: 'Send gift', variant: 'primary', attrs: 'data-calendar-send-confirm' })}</div></section>`;
      const recipient = options.friends().find(item => item.userId === proposedGift!.userId);
      const gift = proposedGift.gift === 'seed' ? `10 ${materialName(proposedGift.materialId)}` :
        proposedGift.gift === 'fractalis' ? '1,000 Prismatica' : '10 Null-Prismatica';
      content.querySelector('[data-calendar-gift-confirmation]')!.textContent = `Send ${gift} to ${recipient?.displayName ?? 'your friend'}?`;
    } else content.innerHTML = mail ? readMailMarkup(mail, mailBodyPage) :
      view ? socialCalendarMarkup(view, currentTab, options.friends()) : '';
    clock.innerHTML = view ? serverTimeMarkup(view) : '';
    // Cards cascade once per tab arrival after the server view loads (D-469); refreshes, busy states and
    // the mail reader never replay it. Static under Reduce motion.
    if (view && !mail && !proposedGift && shownTab !== currentTab) {
      shownTab = currentTab;
      const panel = content.querySelector<HTMLElement>('.social-calendar-panel');
      if (panel) staggerIn(panel, '.lk-cal-metrics > .lk-stat, .lk-cal-ladder > li, .lk-cal-letter, .lk-cal-gift-options > label', { stepMs: 18, maxSteps: 16, durationMs: 300 });
    }
    feedback.dataset.state = busy ? 'loading' : error.textContent ? 'error' : 'ready';
    retry.hidden = !options.state.pending;
    dialog.setAttribute('aria-busy', String(busy));
    content.querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLSelectElement>('button,input,select').forEach(control => {
      if (busy || options.state.pending) control.disabled = true;
    });
  };
  const execute = async (command: SocialCalendarCommand) => {
    if (busy) return;
    const pending = options.state.pending;
    if (command.kind !== 'read' && pending && JSON.stringify(pending.command) !== JSON.stringify(command)) {
      error.textContent = 'Retry the previous pending action before starting another.';
      return;
    }
    const request = command.kind === 'read' ? undefined : pending ?? { command, requestId: crypto.randomUUID() };
    if (request) options.state.pending = request;
    busy = true; error.textContent = ''; status.textContent = 'Checking the server…'; paint();
    let saved = false;
    try {
      view = await options.transport(command, request?.requestId);
      if (command.kind !== 'read') { saved = true; options.state.pending = undefined; }
      status.textContent = command.kind === 'sendGift' ? 'Gift sent and saved in your friend’s mailbox. Nothing was deducted.' :
        command.kind === 'readMail' ? 'Mail marked as read.' : command.kind === 'read' ? 'Server state loaded.' : 'Saved.';
      if (command.kind === 'readMail') {
        selectedMail = command.id;
        mailBodyPage = 0;
      } else if (saved && view.reward && (view.reward.fractalis || view.reward.lycalis || Object.values(view.reward.materials).some(n => n))) {
        if (dialog.open && !disposed) {
          // The shared dialog foundation permits one modal at a time.
          cleanup();
          await presentReward({
            title: command.kind === 'attend' ? 'Attendance reward saved' : 'Mail attachments saved',
            name: socialRewardText(view.reward), art: rewardArt(view.reward), details: '<p>Saved to your online account. No additional claim is needed.</p>',
            accent: '#c7cbd1', animationLabel: 'Your saved reward', savedLabel: 'Reward saved', rarity: 'Uncommon',
          });
        } else options.onError(`Reward saved to your online account: ${socialRewardText(view.reward)}.`);
      }
    } catch (failure) {
      if (failure instanceof SocialCalendarRejected && !saved) options.state.pending = undefined;
      const message = failure instanceof Error ? failure.message : 'The operation failed.';
      error.textContent = saved ? `Your reward is saved, but its presentation could not complete. Check Inventory. ${message}` : message;
      status.textContent = '';
      if (!dialog.open) options.onError(error.textContent);
    } finally {
      busy = false; paint();
      if (saved && command.kind === 'readMail' && dialog.open) content.querySelector<HTMLButtonElement>('[data-calendar-back]')?.focus();
      if (saved && command.kind === 'sendGift' && dialog.open) rarityFeedback(feedback, 'Uncommon');
    }
  };
  dialog.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-calendar-close]')) { cleanup(); return; }
    const tabButton = event.target.closest<HTMLButtonElement>('[data-calendar-tab]');
    if (tabButton) {
      currentTab = tabButton.dataset.calendarTab!;
      selectedMail = undefined; mailBodyPage = 0; proposedGift = undefined; paint(); return;
    }
    const bodyPage = event.target.closest<HTMLButtonElement>('[data-calendar-body-page]');
    if (bodyPage && selectedMail) {
      mailBodyPage += Number(bodyPage.dataset.calendarBodyPage);
      paint();
      content.querySelector<HTMLButtonElement>(`[data-calendar-body-page="${bodyPage.dataset.calendarBodyPage}"]`)?.focus();
      return;
    }
    if (event.target.closest('[data-calendar-back]')) {
      selectedMail = undefined; mailBodyPage = 0; paint(); content.querySelector<HTMLButtonElement>('[data-calendar-mail]')?.focus(); return;
    }
    if (event.target.closest('[data-calendar-send-cancel]')) {
      proposedGift = undefined; paint(); content.querySelector<HTMLButtonElement>('[data-calendar-gift] button')?.focus(); return;
    }
    if (event.target.closest('[data-calendar-send-confirm]') && proposedGift) {
      const command = proposedGift; proposedGift = undefined; void execute(command); return;
    }
    if (event.target.closest('[data-calendar-refresh]')) { void execute({ kind: 'read' }); return; }
    if (event.target.closest('[data-calendar-retry]') && options.state.pending) { void execute(options.state.pending.command); return; }
    const action = event.target.closest<HTMLButtonElement>('[data-calendar-action]')?.dataset.calendarAction;
    if (action === 'attend' || action === 'claimAll') { void execute({ kind: action }); return; }
    const mail = event.target.closest<HTMLButtonElement>('[data-calendar-mail]')?.dataset.calendarMail;
    const claim = event.target.closest<HTMLButtonElement>('[data-calendar-claim]')?.dataset.calendarClaim;
    if (mail) void execute({ kind: 'readMail', id: mail });
    else if (claim) void execute({ kind: 'claimMail', id: claim });
  });
  dialog.addEventListener('submit', event => {
    if (!(event.target instanceof HTMLFormElement) || !event.target.hasAttribute('data-calendar-gift')) return;
    event.preventDefault();
    if (busy || options.state.pending) return;
    const form = new FormData(event.target);
    const userId = String(form.get('friend') ?? '');
    const gift = String(form.get('gift') ?? '');
    const friend = options.friends().find(item => item.userId === userId);
    if (!view || view.giftSentToday || !friend) {
      error.textContent = 'Choose an accepted friend with an available free send.';
      return;
    }
    if (gift !== 'fractalis' && gift !== 'lycalis' && !view.seedChoices.includes(gift)) {
      error.textContent = 'Choose an available gift attachment.';
      return;
    }
    error.textContent = '';
    proposedGift = gift === 'fractalis' || gift === 'lycalis' ? { kind: 'sendGift', userId, gift } :
      { kind: 'sendGift', userId, gift: 'seed', materialId: gift };
    paint();
    content.querySelector<HTMLButtonElement>('[data-calendar-send-cancel]')?.focus();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    cleanup();
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    cleanup();
  });
  try {
    await new Promise<void>(resolve => {
      resolveClosed = resolve;
      dialog.addEventListener('close', cleanup, { once: true });
      dialog.showModal();
      dialog.querySelector<HTMLButtonElement>('[data-calendar-close]')?.focus();
      void execute({ kind: 'read' });
    });
  } finally { cleanup(); }
}

export function bindSocialCalendar(root: HTMLElement, options: SocialCalendarOptions): () => void {
  let open = false;
  const click = (event: MouseEvent) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-social-calendar]') : null;
    if (!button || open) return;
    open = true;
    void openSocialCalendar(button.dataset.socialCalendar ?? 'attendance', options)
      .catch(failure => options.onError(failure instanceof Error ? failure.message : 'Social/calendar could not open.'))
      .finally(() => { open = false; });
  };
  root.addEventListener('click', click);
  return () => root.removeEventListener('click', click);
}
