import { describe, expect, it } from 'vitest';
import { rarityColors } from '../content/rarity';
import { evolutionTier, imageSource, rarityPalette, rarityTier } from './rarity-art';

describe('reward art helpers (moved from bubble-ui, N10)', () => {
  it('colours a celebration by the rarity of the thing obtained', () => {
    expect(rarityPalette('Calamitic')).toEqual({ accent: '#e8203f', theme: 'calamitic' });
    expect(rarityPalette('Omnic')).toEqual({ accent: '#c9b3ff', theme: 'prismatic' });
    expect(rarityPalette('Rare')).toEqual({ accent: rarityColors.Rare });
    expect(rarityPalette(undefined, '#123456')).toEqual({ accent: '#123456' });
  });
  it('picks the cinematic tier from rarity and evolution', () => {
    expect(rarityTier('Omnic')).toBe('prismatic');
    expect(rarityTier('Epic')).toBe('gold');
    expect(rarityTier('Common')).toBe('normal');
    expect(evolutionTier(6)).toBe('prismatic');
    expect(evolutionTier(4)).toBe('gold');
    expect(evolutionTier(1)).toBe('normal');
  });
  it('reads the first real image from rendered art and nothing from pending art', () => {
    expect(imageSource('<span><img class="a" src="/art/x.webp?v=1&amp;w=2" alt=""></span>')).toBe('/art/x.webp?v=1&w=2');
    expect(imageSource('<span class="art-pending">Artwork pending</span>')).toBeUndefined();
  });
});
