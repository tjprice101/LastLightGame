import { materialArt, materialName } from '../content/dungeon-art';
import { currencyArt } from './currency-icon';
import { assetUrl } from './portrait';
import './item-showcase.css';
import { mechanicalComponents } from '../content/mechanical-components';
import { mechanicalComponentIcon } from './mechanical-component-icon';

interface ShowcaseItem { id: string; name: string; art: string }

/** Name and artwork markup for one reward; neutral "Artwork pending" when no art exists. */
function showcaseItem(id: string): ShowcaseItem {
  if (id === mechanicalComponents.id) return { id, name: mechanicalComponents.name, art: mechanicalComponentIcon() };
  const currency = id === 'fractalis' || id === 'lycalis';
  const name = currency ? id === 'fractalis' ? 'Prismatica' : 'Null-Prismatica' : materialName(id);
  const art = currency ? currencyArt(id) : materialArt(id);
  const src = currency ? art : art ? assetUrl(`materials/${art}.png`) : undefined;
  return { id, name, art: src ? `<img src="${src}" alt="" width="80" height="80" loading="lazy">` : '' };
}

export function itemShowcase(items: readonly { id: string; amount?: number }[], label: string): string {
  return `<section class="item-showcase" aria-label="${label}"><h4>${label}</h4><ul>${items.map(({ id, amount }) => {
    const item = showcaseItem(id);
    return `<li data-showcase-item="${id}"><span class="item-showcase-art">${item.art || '<span class="item-showcase-pending">Artwork pending</span>'}</span><span class="item-showcase-name">${item.name}</span>${amount !== undefined ? `<strong>${amount.toLocaleString('en-US')}</strong>` : ''}</li>`;
  }).join('')}</ul></section>`;
}

/** Interface-kit reward row (D-497): the same items and names as `itemShowcase`, on kit markup. */
export function kitItemShowcase(items: readonly { id: string; amount?: number }[], label: string): string {
  return `<section class="lk-loot" aria-label="${label}"><h3 class="lk-loot-title">${label}</h3><ul class="lk-loot-list">${items.map(({ id, amount }) => {
    const item = showcaseItem(id);
    return `<li class="lk-loot-item" data-showcase-item="${id}"><span class="lk-loot-art">${item.art || '<span class="lk-loot-pending">Artwork pending</span>'}</span><span class="lk-loot-name">${item.name}</span>${amount !== undefined ? `<strong class="lk-loot-amount">${amount.toLocaleString('en-US')}</strong>` : ''}</li>`;
  }).join('')}</ul></section>`;
}
