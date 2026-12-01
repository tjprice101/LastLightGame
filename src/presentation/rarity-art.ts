/**
 * Pure helpers for reward and celebration art (moved from bubble-ui.ts, N10): the colours and cinematic tier of the
 * thing obtained, and the first real image inside rendered artwork markup.
 */
import { isRarity, rarityColors } from '../content/rarity';

export type CinematicTier = 'normal' | 'gold' | 'prismatic';
/** Colour theme of the thing obtained: Calamitic is black/white/crimson, Omnic prismatic. */
export type FxTheme = 'calamitic' | 'prismatic';
export interface FxPalette { accent?: string; theme?: FxTheme }

const calamiticCrimson = '#e8203f';

export function rarityPalette(rarity: string | undefined, fallback?: string): FxPalette {
  if (rarity === 'Calamitic') return { accent: calamiticCrimson, theme: 'calamitic' };
  if (rarity === 'Omnic') return { accent: '#c9b3ff', theme: 'prismatic' };
  return { accent: isRarity(rarity) ? rarityColors[rarity] : fallback };
}

export function evolutionTier(evolution: number): CinematicTier {
  return evolution >= 6 ? 'prismatic' : evolution >= 4 ? 'gold' : 'normal';
}

export function rarityTier(rarity: string | undefined): CinematicTier {
  return rarity === 'Omnic' || rarity === 'Calamitic' ? 'prismatic' : rarity === 'Legendary' || rarity === 'Epic' ? 'gold' : 'normal';
}

/** First real image URL inside already-rendered artwork markup; pending art has none. */
export function imageSource(markup: string): string | undefined {
  const match = /<img\b[^>]*\bsrc="([^"]+)"/.exec(markup);
  return match ? match[1].replace(/&amp;/g, '&') : undefined;
}
