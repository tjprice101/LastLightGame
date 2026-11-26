import type { Account } from '../game/account';
import { chapterOneTitle, storyCodexEntries } from '../content/story-codex';
import { escapeDialogText as escape } from './game-dialog';
import { bar, text } from '../ui-kit/html';

/** Unlocked and total Story Codex records; existing clears count. */
export function storyCodexProgress(account: Account): { unlocked: number; total: number } {
  const completed = account.storyCompleted ?? 0;
  return { unlocked: storyCodexEntries.filter(entry => entry.stage <= completed).length, total: storyCodexEntries.length };
}

/**
 * The Story Codex gallery (D-498 step N7c): the chapter, a bar of records found, and one list of records. Locked
 * records show only their number and the stage that unlocks them; their titles and text never enter the DOM.
 */
export function storyCodex(account: Account | null): string {
  if (!account) return '<p class="lk-col-alert" role="alert">Story Codex progress unavailable. Resolve the save error to read your discoveries.</p>';
  const completed = account.storyCompleted ?? 0;
  const { unlocked, total } = storyCodexProgress(account);
  return `<section class="lk-codex" aria-label="Story Codex">
    <header class="lk-codex-head"><div class="lk-codex-heading"><p class="lk-eyebrow">Chapter one</p><h3 class="lk-codex-title">${text(chapterOneTitle)}</h3>
      <p class="lk-codex-line">Restore the beacons to uncover the story. Existing clears count.</p></div>
      ${bar({ value: unlocked, max: total, ariaLabel: `${unlocked} of ${total} Story Codex entries discovered`, label: `<b>${unlocked}</b> / ${total} records` })}</header>
    <ol class="lk-codex-entries">${storyCodexEntries.map((entry, index) => entry.stage <= completed
      ? `<li class="lk-codex-entry lk-frame" style="--lk-i:${index}"><details data-story-codex-entry="${entry.id}"><summary><span class="lk-codex-number" aria-hidden="true">${index + 1}</span><span class="lk-codex-name">${escape(entry.title)}<small>${entry.stage ? `Stage ${entry.stage} cleared` : 'Opening prologue'}</small></span></summary><div class="lk-codex-copy">${entry.paragraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}</div></details></li>`
      : `<li class="lk-codex-entry lk-frame" style="--lk-i:${index}" data-story-codex-locked data-state="locked"><span class="lk-codex-number" aria-hidden="true">${index + 1}</span><span class="lk-codex-name">Undiscovered entry<small>Clear Chapter 1 stage ${entry.stage} to unlock</small></span></li>`).join('')}</ol>
  </section>`;
}
