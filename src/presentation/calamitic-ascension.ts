/**
 * Calamitic Ascension on the interface kit (D-498, N10): one kit dialog in Calamity's crimson with a lit head, the
 * Element-Bearer and their Shards, the four steps (Ascend, then three Imbues) with their exact effects and cost, and
 * an inline confirmation (only one game dialog may be open). Each confirmed step rereads the account, saves once
 * through `transact`, and only then plays its feedback. The Team panel's button (`data-calamitic-ascension`) opens it.
 */
import { type Starter } from '../content/starters';
import { characterRarity, displayEvolution, type CharacterProgress } from '../content/progression';
import { radiantBearerKits } from '../content/combat-kits';
import { characterName } from '../content/character-art';
import { materialArt } from '../content/dungeon-art';
import { ownedProgress, canAscendCharacter, calamiticAscensionCost, type Account, type CalamiticAscensionStep } from '../game/account';
import { portrait, assetUrl } from './portrait';
import { abilityIcon } from './ability-icon';
import { createGameDialog, escapeDialogText as escape, gameDialogPending } from './game-dialog';
import { celebrateAscension } from './upgrade-celebration';
import { isRadiantBearer } from './character-combat';
import { lusterSheen } from './luster';
import { accentChannels } from '../ui-kit/accent';
import { actionFx } from '../ui-kit/fx';
import { bar, button, chip, dialogActions, dialogHead } from '../ui-kit/html';
import '../ui-kit/screens/ascension.css';

/** Calamity's crimson drives the dialog frame, pills and glow (D-498: the UI recolours to its context). */
const calamityColor = '#a80f2d';
const calamityAccent = accentChannels(calamityColor);

const steps = ['stats', 'skill1', 'skill2', 'lastFlare'] as const;
const glyph = (symbol: string): string => `<span class="lk-ascension-glyph" aria-hidden="true">${symbol}</span>`;

function stepName(starter: Starter, step: CalamiticAscensionStep): string {
  if (step === 'stats') return 'Ascend';
  if (!isRadiantBearer(starter.id)) throw new Error('This Element-Bearer has no available Radiant combat kit.');
  const kit = radiantBearerKits[starter.id];
  return step === 'skill1' ? kit.passive.name : step === 'skill2' ? kit.leader : 'Convergent Light';
}

function stepDescription(starter: Starter, step: CalamiticAscensionStep): string {
  if (step === 'stats') return 'Health, Attack, Defense and Recovery ×1.5 · Level cap 115';
  if (!isRadiantBearer(starter.id)) throw new Error('This Element-Bearer has no available Radiant combat kit.');
  if (step === 'skill1') return 'Add 50% of the evolution-enhanced Passive Skill bonus.';
  return step === 'skill2'
    ? 'Increase native Leader Skill effects by 50% while leading and alive.'
    : 'Add 50% of evolution- and rank-enhanced Convergent Light effect magnitudes; durations do not change.';
}

const stepLabel = (step: CalamiticAscensionStep): string =>
  step === 'stats' ? 'Ascension' : step === 'skill1' ? 'Passive Skill' : step === 'skill2' ? 'Leader Skill' : 'Convergent Light';

function stepIcon(starter: Starter, step: CalamiticAscensionStep): string {
  if (step === 'stats') return glyph('♛');
  if (step === 'skill2') return glyph('★');
  return abilityIcon(starter.id, step === 'skill1' ? 'passive' : 'ultimate') || glyph('◆');
}

export function ascensionContents(starter: Starter, account: Account): string {
  const progress = ownedProgress(account, starter.id);
  const ascended = progress.ascension?.stats === true;
  const shards = account.materials['shard-of-calamity'] ?? 0;
  const done = steps.filter(step => progress.ascension?.[step]).length;
  const art = materialArt('shard-of-calamity');
  const shardArt = art ? `<img src="${assetUrl(`materials/${art}.png`)}" alt="" width="40" height="40">` : glyph('◆');
  const hero = `<header class="lk-ascension-hero">
    <div class="lk-ascension-figure" data-ascension-portrait><span class="lk-ascension-halo" aria-hidden="true"></span>${portrait(starter, progress.evolution, ascended)}</div>
    <div class="lk-ascension-identity">
      <h3 class="lk-ascension-name" data-ascension-name>${escape(characterName(starter.id, progress.evolution, ascended))}</h3>
      <p class="lk-copy">Evo. ${displayEvolution(starter.id, progress.evolution)} · ${characterRarity(starter.id, progress.evolution)}</p>
      <div class="lk-ascension-shards">${shardArt}<span><strong data-ascension-shards>${shards}</strong><small>Shards of Calamity</small></span></div>
      ${bar({ value: done, max: steps.length, ariaLabel: 'Ascension steps completed', label: `${done} / ${steps.length} steps` })}
    </div></header>`;
  const rows = steps.map(step => {
    const complete = progress.ascension?.[step] === true;
    const locked = step !== 'stats' && !ascended;
    const affordable = shards >= calamiticAscensionCost;
    const available = !locked && affordable && canAscendCharacter(starter.id, progress, step);
    const label = locked ? 'Ascend first' : !affordable ? 'Not enough Shards' : step === 'stats' ? 'Ascend' : 'Imbue';
    const action = complete ? chip('Done', { on: true })
      : button({ label, variant: 'primary', disabled: !available, attrs: `data-ascension-select="${step}"` });
    return `<li class="lk-ascension-step lk-frame" data-ascension-step="${step}"${complete ? ' data-done' : ''}${locked ? ' data-locked' : ''}>
      <span class="lk-ascension-icon">${stepIcon(starter, step)}</span>
      <div class="lk-ascension-copy"><p class="lk-eyebrow">${stepLabel(step)}</p><h4>${escape(stepName(starter, step))}</h4><p class="lk-copy">${escape(stepDescription(starter, step))}</p>${chip(`${calamiticAscensionCost} Shards`)}</div>
      <div class="lk-ascension-action">${action}</div></li>`;
  }).join('');
  return `${hero}<ol class="lk-ascension-steps" aria-label="Ascension steps">${rows}</ol>`;
}

export function openCalamiticAscension(starter: Starter, readAccount: () => Account,
  transact: (step: CalamiticAscensionStep, expected: CharacterProgress) => Promise<void>, refresh: () => void): void {
  if (gameDialogPending()) return;
  const returnFocus = document.activeElement;
  const { dialog, dispose } = createGameDialog('Calamitic Ascension', 'lg');
  dialog.classList.add('lk-ascension');
  dialog.style.setProperty('--ui-accent', calamityAccent.accent);
  dialog.style.setProperty('--ui-accent-2', calamityAccent.accent2);
  dialog.style.setProperty('--ui-accent-glow', calamityAccent.glow);
  dialog.innerHTML = `${dialogHead({ title: 'Calamitic Ascension', closeLabel: 'Calamitic Ascension', closeAttrs: 'data-ascension-close autofocus' })}
    <div class="lk-dialog-body"><p class="lk-ascension-status" data-ascension-result role="status" aria-live="polite"></p><div class="lk-ascension-layout" data-ascension-content></div>
    <div class="lk-ascension-confirm lk-frame" data-ascension-confirm-panel hidden></div></div>`;
  const content = dialog.querySelector<HTMLElement>('[data-ascension-content]')!;
  const confirmation = dialog.querySelector<HTMLElement>('[data-ascension-confirm-panel]')!;
  const status = dialog.querySelector<HTMLElement>('[data-ascension-result]')!;
  const render = (): void => { content.innerHTML = ascensionContents(starter, readAccount()); };
  let selected: CalamiticAscensionStep | undefined;
  let pending = false;
  let closed = false;
  const feedback: Array<() => void> = [];
  const clearFeedback = (): void => { feedback.splice(0).forEach(clear => clear()); };
  const close = (): void => { if (closed) return; closed = true; clearFeedback(); dispose();
    if (!(returnFocus instanceof HTMLElement) || !returnFocus.isConnected) document.querySelector<HTMLButtonElement>(`[data-calamitic-ascension="${starter.id}"]`)?.focus({ preventScroll: true });
  };
  const cancelConfirmation = (): void => {
    confirmation.hidden = true;
    dialog.querySelector<HTMLButtonElement>(`[data-ascension-select="${selected}"]`)?.focus();
    selected = undefined;
  };
  dialog.addEventListener('cancel', event => { event.preventDefault(); if (selected && !pending) cancelConfirmation(); else close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const controls = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter(button => !button.closest('[hidden]'));
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault(); first?.focus();
      }
      return;
    }
    if (event.key !== 'Escape') return;
    event.preventDefault(); event.stopPropagation();
    if (selected && !pending) cancelConfirmation(); else close();
  });
  dialog.addEventListener('close', close, { once: true });
  dialog.addEventListener('click', async event => {
    const target = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button') : null;
    if (!target || target.disabled) return;
    if (target.matches('[data-ascension-close]')) { close(); return; }
    if (pending) return;
    if (target.hasAttribute('data-ascension-cancel')) { cancelConfirmation(); return; }
    const step = target.dataset.ascensionSelect;
    if (steps.includes(step as CalamiticAscensionStep)) {
      selected = step as CalamiticAscensionStep;
      status.textContent = '';
      confirmation.innerHTML = `<p class="lk-ascension-question">${escape(selected === 'stats' ? 'Ascend' : `Imbue ${stepName(starter, selected)}`)} · <b>${calamiticAscensionCost}</b> Shards of Calamity?</p>${dialogActions([
        button({ label: 'Cancel', attrs: 'data-ascension-cancel' }),
        button({ label: 'Confirm', variant: 'primary', attrs: 'data-ascension-confirm' }),
      ])}`;
      confirmation.hidden = false;
      confirmation.querySelector<HTMLButtonElement>('[data-ascension-cancel]')!.focus();
      confirmation.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (!target.hasAttribute('data-ascension-confirm') || !selected) return;
    const chosen = selected;
    const expected = ownedProgress(readAccount(), starter.id);
    pending = true;
    dialog.setAttribute('aria-busy', 'true');
    dialog.querySelectorAll<HTMLButtonElement>('[data-ascension-step] button, [data-ascension-confirm-panel] button').forEach(button => { button.disabled = true; });
    let saved = false;
    try {
      await transact(chosen, expected);
      saved = true;
      refresh();
      if (closed) return;
      clearFeedback();
      render();
      confirmation.hidden = true;
      selected = undefined;
      status.textContent = chosen === 'stats' ? 'Ascended' : `${stepName(starter, chosen)} imbued`;
      // Feedback only after the saved write: the portrait's crown burst, then light through the completed row.
      // The confirmation scrolled the body down; bring the portrait back into view so the burst is seen.
      dialog.scrollTop = 0;
      feedback.push(celebrateAscension(dialog, starter, chosen, ownedProgress(readAccount(), starter.id)));
      const row = dialog.querySelector<HTMLElement>(`[data-ascension-step="${chosen}"]`);
      if (row) feedback.push(actionFx(row, { accent: calamityColor, kick: chosen === 'stats' ? .9 : .7 }), lusterSheen(row, 1100));
      dialog.querySelector<HTMLButtonElement>('[data-ascension-select]:not(:disabled), [data-ascension-close]')?.focus({ preventScroll: true });
    } catch (error) {
      if (!closed) {
        status.textContent = saved ? 'Saved. Close to refresh.' : error instanceof Error ? error.message : 'Ascension failed.';
        confirmation.hidden = true;
        selected = undefined;
        render();
        dialog.querySelector<HTMLButtonElement>('[data-ascension-close]')?.focus({ preventScroll: true });
      }
    } finally { pending = false; dialog.removeAttribute('aria-busy'); }
  });
  render();
  dialog.showModal();
}
