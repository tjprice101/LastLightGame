import { type Account } from '../game/account';
import { getConduit, type ConduitId } from '../content/conduits';
import { conduitIcon, conduitRarity } from './conduit-store';
import { escapeDialogText } from './game-dialog';
import { type RewardPresentation } from './reward-screen';
import { conduitEffectHtml } from './effect-lines';
import { elementAccents } from '../content/dungeon-art';
import { imageSource, rarityPalette, rarityTier } from './bubble-ui';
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

const equipGlowMs = 900;

/**
 * The equip sparkle (D-501): after a Conduit or Master equip has been saved, the receiving slot gets one light sweep,
 * a ring of sparks in the item's rarity colour on the shared effects canvas, and a short glow. Finite,
 * pointer-transparent and self-removing; under Reduce motion only the static confirmed highlight shows. Never call it
 * for a failed, cancelled or removing change. Returns a function that removes it at once.
 */
export function equipSparkle(slot: HTMLElement, rarity: Rarity): () => void {
  if (!slot.isConnected) return () => {};
  const stopFx = actionFx(slot, { accent: rarityColors[rarity], kick: .55 });
  if (!motionAllowed()) return stopFx;
  const stopSheen = lusterSheen(slot, equipGlowMs);
  slot.removeAttribute('data-lk-equipped');
  void slot.offsetWidth;
  slot.setAttribute('data-lk-equipped', '');
  const timer = setTimeout(() => slot.removeAttribute('data-lk-equipped'), equipGlowMs + 50);
  return () => { clearTimeout(timer); slot.removeAttribute('data-lk-equipped'); stopSheen(); stopFx(); };
}
