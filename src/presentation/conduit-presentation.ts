import { type Account } from '../game/account';
import { getConduit, type ConduitId } from '../content/conduits';
import { conduitIcon, conduitRarity } from './conduit-store';
import { escapeDialogText } from './game-dialog';
import { type RewardPresentation } from './reward-screen';
import { conduitEffectHtml } from './effect-lines';
import { elementAccents } from '../content/dungeon-art';
import { imageSource, rarityPalette, rarityTier } from './rarity-art';
import { conduitElement } from './conduit-element';
import { rarityColors, type Rarity } from '../content/rarity';
import { actionFx } from '../ui-kit/fx';
import { motionAllowed } from '../ui-kit/motion';
import { lusterSheen } from './luster';

export function conduitReward(id: ConduitId, account: Account, title: string, receipt: string): RewardPresentation {
  const conduit = getConduit(id);
  const owned = account.conduits?.[id] ?? 0;
  if (owned < 1) throw new Error('Saved Conduit reward is not owned.');
  const level = account.conduitUpgrades?.[id] ?? 0;
  const art = conduitIcon(id, level);
  const effect = conduitEffectHtml(id, level);
  return {
    cinematic: { kind: 'conduit', eyebrow: `${conduit.rarity} Conduit`, title: conduit.name, subtitle: title, art: imageSource(art), tier: rarityTier(conduit.rarity),
      palette: conduit.rarity === 'Omnic' && conduit.element ? { accent: elementAccents[conduit.element], theme: 'prismatic' } : rarityPalette(conduit.rarity) },
    celebration: title,
    title, name: conduit.name, rarity: conduit.rarity, accent: conduit.rarity === 'Omnic' && conduit.element ? elementAccents[conduit.element] : '#ffffff', animationLabel: 'Conduit unlocked',
    art: `<span class="conduit-reward-art">${art}</span>`,
    information: { metadata: `${conduitRarity(id)}${conduitElement(id)}`, effects: [effect], owned,
      state: `Upgrade +${level} · Account-wide unlock · Not auto-equipped`, acquisition: receipt },
    details: `${conduitRarity(id)}<p>Upgrade +${level} · Owned ${owned}</p>
      ${effect}<p>${escapeDialogText(receipt)}</p><p>Account-wide unlock · Not auto-equipped</p>`,
  };
}

const equipGlowMs = 1100;
/** Fixed glint positions around the slot (percent of its box) so the sparkle is the same every time (no RNG). */
const glints: readonly [number, number][] = [[8, 12], [88, 6], [96, 58], [74, 96], [22, 92], [-4, 50], [50, -6], [58, 46]];

/**
 * The equip sparkle (D-501): after a Conduit or Master equip has been saved, the receiving slot gets a burst of light
 * on the shared effects canvas (the screen's accent, with the item's rarity colour mixed in), twinkling star glints
 * around the slot, a light sweep, the art popping and a short glow. Finite, pointer-transparent and self-removing;
 * under Reduce motion only the static confirmed highlight shows. Never call it for a failed, cancelled or removing
 * change. Returns a function that removes it at once.
 */
export function equipSparkle(slot: HTMLElement, rarity: Rarity): () => void {
  if (!slot.isConnected) return () => {};
  const stopFx = actionFx(slot, { kick: .9 });
  const moving = motionAllowed();
  // Under Reduce motion the glints still appear, standing still beside the confirmed highlight, then go.
  const stopTint = moving ? actionFx(slot, { accent: rarityColors[rarity], kick: .45 }) : () => {};
  const stopSheen = moving ? lusterSheen(slot, equipGlowMs) : () => {};
  slot.querySelector(':scope > .lk-gear-sparkle')?.remove();
  const sparkle = document.createElement('span');
  sparkle.className = 'lk-gear-sparkle';
  sparkle.setAttribute('aria-hidden', 'true');
  sparkle.innerHTML = glints.map(([x, y], index) => `<i class="lk-gear-glint" style="--lk-x:${x}%;--lk-y:${y}%;--lk-i:${index}"></i>`).join('');
  slot.append(sparkle);
  slot.removeAttribute('data-lk-equipped');
  if (moving) { void slot.offsetWidth; slot.setAttribute('data-lk-equipped', ''); }
  const cleanup = (): void => { clearTimeout(timer); slot.removeAttribute('data-lk-equipped'); sparkle.remove(); };
  const timer = setTimeout(cleanup, moving ? equipGlowMs + 150 : 1400);
  return () => { cleanup(); stopSheen(); stopTint(); stopFx(); };
}
