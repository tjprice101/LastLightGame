import { createGameDialog, escapeDialogText } from './game-dialog';
import { rarityFeedback, clearRarityFeedback, rarityMotionReduced } from './rarity-feedback';
import { type Rarity, rarityColors, isRarity } from '../content/rarity';
import { bubbleMotionAllowed, celebrate, cinematic, type CinematicSpec } from './bubble-ui';
import { rarityPalette } from './rarity-art';
import { catalogInformation, type CatalogInformation } from './information-layout';
import { lusterSheen, staggerIn } from './luster';
import { button, dialogActions } from '../ui-kit/html';

export interface RewardPresentation {
  title: string;
  name: string;
  art: string;
  details: string;
  information?: Omit<CatalogInformation, 'name' | 'art'>;
  accent: string;
  animationLabel: string;
  savedLabel?: string;
  /** Highest summon star tier, used only for the pull screen's colour and animation. */
  tier?: SummonRevealTier;
  /** Actual awarded rarity; summon star-tier anticipation remains independent. */
  rarity?: Rarity;
  /** D-433 full-screen cinematic played after saving, before this receipt opens. */
  cinematic?: CinematicSpec;
  /** D-433 celebratory pop-up shown after the receipt is dismissed. */
  celebration?: string;
  /** D-464: summon receipts use the Jewel & Gold frame and the 10-pull reveal wave. */
  kind?: 'summon';
}

/** D-464 10-pull wave: delay between cards landing, and when a highlighted card's burst fires. */
export const summonWaveStepMs = 110;
const summonWaveImpactMs = 320;

export type SummonRevealTier = 'five-star' | 'six-star';

export function summonRevealTier(stars: number): SummonRevealTier | undefined {
  return stars >= 6 ? 'six-star' : stars === 5 ? 'five-star' : undefined;
}

const tierLabels: Record<SummonRevealTier, string> = {
  'five-star': 'A golden light answers the call\u2026',
  'six-star': 'Prismatic radiance erupts!',
};
const portalDurations = { none: 2400, 'five-star': 3200, 'six-star': 4300 } as const;

function tierEffects(tier: SummonRevealTier | undefined): string {
  if (!tier) return '';
  const sparks = tier === 'six-star' ? 18 : 10;
  return `<span class="reward-rays" aria-hidden="true"></span><span class="reward-ring" aria-hidden="true"></span>
      <span class="reward-sparks" aria-hidden="true">${Array.from({ length: sparks }, (_, index) =>
    `<i style="--spark-index:${index};--spark-count:${sparks}"></i>`).join('')}</span><span class="reward-flash" aria-hidden="true"></span>`;
}

export function rewardScreenMarkup(reward: RewardPresentation): string {
  const label = reward.tier ? tierLabels[reward.tier] : reward.animationLabel;
  return `<div class="reward-content"><h2 class="lk-reward-title">${escapeDialogText(reward.title)}</h2>
    <div class="reward-stage">${tierEffects(reward.tier)}<span class="reward-halo" aria-hidden="true"></span><span class="reward-portal" aria-hidden="true"></span>
      <div class="reward-art" hidden>${reward.art}</div></div>
    <p class="reward-animation-label" role="status">${escapeDialogText(label)}</p>
    <section class="reward-details" hidden>${catalogInformation({ name: reward.name, art: '', ...(reward.information ?? { details: reward.details }) })}</section>
    <p class="reward-art-error" role="alert" hidden></p></div>
    ${dialogActions([button({ label: 'Skip animation', variant: 'quiet', attrs: 'data-skip-reward' }), button({ label: 'Continue', variant: 'primary', attrs: 'data-close-reward hidden' })])}`;
}

export async function presentReward(reward: RewardPresentation): Promise<void> {
  const cinematicPlayed = Boolean(reward.cinematic) && bubbleMotionAllowed();
  if (reward.cinematic) await cinematic(reward.cinematic);
  const { dialog, dispose } = createGameDialog(reward.title, 'md');
  dialog.classList.add('reward-screen', 'lk-reward');
  dialog.style.setProperty('--reward-accent', reward.accent);
  if (reward.rarity) {
    dialog.setAttribute('data-rarity', reward.rarity);
    if (!reward.tier) dialog.style.setProperty('--reward-accent', rarityColors[reward.rarity]);
  }
  if (reward.tier) dialog.setAttribute('data-reward-tier', reward.tier);
  if (reward.kind) dialog.setAttribute('data-reward-kind', reward.kind);
  dialog.innerHTML = rewardScreenMarkup(reward);
  const portal = dialog.querySelector<HTMLElement>('.reward-portal');
  const art = dialog.querySelector<HTMLElement>('.reward-art');
  const details = dialog.querySelector<HTMLElement>('.reward-details');
  const label = dialog.querySelector<HTMLElement>('.reward-animation-label');
  const skip = dialog.querySelector<HTMLButtonElement>('[data-skip-reward]');
  const close = dialog.querySelector<HTMLButtonElement>('[data-close-reward]');
  const artError = dialog.querySelector<HTMLElement>('.reward-art-error');
  if (!portal || !art || !details || !label || !skip || !close || !artError) {
    dispose();
    throw new Error('Reward screen controls are missing.');
  }
  let animation: Animation | undefined;
  let artAnimation: Animation | undefined;
  let flashAnimation: Animation | undefined;
  const waveTimers: number[] = [];
  const effectStops: (() => void)[] = [];
  let revealed = false;
  const reveal = (animateArt = false): void => {
    if (revealed) return;
    revealed = true;
    animation?.cancel();
    portal.hidden = true;
    art.hidden = false;
    details.hidden = false;
    label.textContent = reward.savedLabel ?? 'Reward saved';
    label.hidden = !label.textContent;
    skip.hidden = true;
    close.hidden = false;
    dialog.setAttribute('aria-busy', 'false');
    close.focus({ preventScroll: true });
    dialog.setAttribute('data-reward-revealed', 'true');
    if (animateArt && !rarityMotionReduced()) {
      const cards = dialog.querySelectorAll<HTMLElement>('.summon-ten-result[data-rarity], .master-bulk-reward[data-rarity]');
      const grid = dialog.querySelector<HTMLElement>('.summon-ten-grid');
      if (reward.kind === 'summon' && grid && cards.length) {
        // One controlled wave: cards land in order; only star-tier hits and bonus Conduits burst, as they land.
        effectStops.push(staggerIn(grid, ':scope > .summon-ten-result', { stepMs: summonWaveStepMs, maxSteps: cards.length, durationMs: 420 }));
        cards.forEach((card, index) => {
          const rarity = card.dataset.rarity;
          if (!isRarity(rarity) || !card.matches('.is-five-star, .is-six-star, .has-bonus')) return;
          waveTimers.push(window.setTimeout(() => {
            effectStops.push(rarityFeedback(card, rarity));
            effectStops.push(lusterSheen(card, 800));
          }, index * summonWaveStepMs + summonWaveImpactMs));
        });
      } else if (cards.length) cards.forEach(card => {
        const rarity = card.dataset.rarity;
        if (isRarity(rarity)) rarityFeedback(card, rarity);
      });
      else if (reward.rarity) rarityFeedback(art, reward.rarity);
      if (reward.kind === 'summon' && reward.tier && !grid) effectStops.push(lusterSheen(art, reward.tier === 'six-star' ? 1300 : 1000));
      artAnimation = reward.tier
        ? art.animate([{ opacity: 0, transform: 'scale(.96)', filter: 'brightness(1.15)' },
          { opacity: 1, transform: 'scale(1)', filter: 'brightness(1)', offset: .55 },
          { opacity: 1, transform: 'scale(1)', filter: 'brightness(1)' }], { duration: reward.tier === 'six-star' ? 900 : 650, easing: 'ease-out' })
        : art.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 360, easing: 'ease-out' });
      const flash = dialog.querySelector<HTMLElement>('.reward-flash');
      flashAnimation = flash?.animate([{ opacity: .2, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(1)' }],
        { duration: reward.tier === 'six-star' ? 450 : 300, easing: 'ease-out' });
    }
  };
  dialog.addEventListener('error', (event) => {
    if (!(event.target instanceof HTMLImageElement)) return;
    console.error('Reward artwork failed to load', event.target.src);
    artError.hidden = false;
    artError.textContent = 'Reward artwork could not load. Your reward is saved; reload to retry the artwork.';
  }, true);
  let motionQuery: MediaQueryList | undefined;
  const stopWave = (): void => {
    waveTimers.splice(0).forEach(timer => clearTimeout(timer));
    effectStops.splice(0).forEach(stop => stop());
  };
  const motionChanged = (): void => { if (rarityMotionReduced()) { reveal(); artAnimation?.cancel(); flashAnimation?.cancel(); stopWave(); } };
  try {
    motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
    motionQuery.addEventListener('change', motionChanged);
    window.addEventListener('last-light-motion-change', motionChanged);
    await new Promise<void>((resolve, reject) => {
      dialog.addEventListener('close', () => resolve(), { once: true });
      const finish = (): void => {
        dialog.close();
        resolve();
      };
      dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        if (!revealed) reveal();
        else finish();
      });
      dialog.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        if (!revealed) reveal();
        else finish();
      });
      close.addEventListener('click', finish);
      skip.addEventListener('click', () => reveal());
      try {
        dialog.showModal();
        dialog.setAttribute('aria-busy', 'true');
        if (rarityMotionReduced()) reveal();
        else if (cinematicPlayed) reveal(true);
        else {
          animation = portal.animate(reward.tier === 'six-star' ? [
            { transform: 'rotate(45deg) scale(.3)', opacity: 0 },
            { transform: 'rotate(225deg) scale(1)', opacity: 1, offset: .25 },
            { transform: 'rotate(405deg) scale(.85)', opacity: 1, offset: .5 },
            { transform: 'rotate(585deg) scale(1.35)', opacity: 1, offset: .75 },
            { transform: 'rotate(720deg) scale(.7)', opacity: 1, offset: .9 },
            { transform: 'rotate(765deg) scale(3)', opacity: 0 },
          ] : [
            { transform: 'rotate(45deg) scale(.3)', opacity: 0 },
            { transform: 'rotate(135deg) scale(1)', opacity: 1, offset: .3 },
            { transform: 'rotate(225deg) scale(1.2)', opacity: 1, offset: .8 },
            { transform: `rotate(315deg) scale(${reward.tier ? 2.6 : 2})`, opacity: 0 },
          ], { duration: portalDurations[reward.tier ?? 'none'], easing: 'ease-in-out', fill: 'forwards' });
          animation.onfinish = () => reveal(true);
        }
      } catch (error) { reject(error); }
    });
  } finally {
    motionQuery?.removeEventListener('change', motionChanged);
    window.removeEventListener('last-light-motion-change', motionChanged);
    animation?.cancel();
    artAnimation?.cancel();
    flashAnimation?.cancel();
    stopWave();
    clearRarityFeedback(dialog);
    dispose();
  }
  if (reward.celebration) celebrate(reward.celebration, reward.cinematic?.palette ?? (reward.rarity ? rarityPalette(reward.rarity, reward.accent) : { accent: reward.accent }));
}
