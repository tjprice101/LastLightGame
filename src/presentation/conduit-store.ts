import { conduits, getConduit, conduitEffect, validateConduitUpgradeLevel, type ConduitId, type ConduitSlots, type ConduitUpgrades } from '../content/conduits';
import { type Account } from '../game/account';
import { assetUrl } from './portrait';
import { conduitUpgradeMeter } from './conduit-upgrade-meter';
import { isBannerConduitEligible } from '../content/machines';
import { readableEffect } from './effect-copy';
import { conduitEffectHtml } from './effect-lines';
import { escapeDialogText } from './game-dialog';
import { calamiticLockMessage, calamiticStoreUnlocked, calamiticTokenPrice, isCalamiticConduitId } from '../content/calamitic-conduits';
import { conduitElement, omnicTheme } from './conduit-element';
import { shopHost } from './shop-host';
import './conduit-store.css';
import './rarity-feedback.css';
import { catalogInformation } from './information-layout';
import { button, info, panel, segmented } from '../ui-kit/html';
import { buyButton, offerCard, offerHero, price, storeFacts, storeReason, storeScreen, storeStrip } from './stores-screen';
import { uiIcon } from './ui-icon';

/** The Store states the rounding rule once in its purchase rules, so effect lines skip the repeated sentence. */
const roundingNote = /^Any fraction is rounded once\.$/;

export function conduitLore(...paragraphs: string[]): string {
  return `<details class="conduit-lore-disclosure"><summary>Lore</summary>${paragraphs.map(text => `<p class="conduit-lore">${escapeDialogText(text)}</p>`).join('')}</details>`;
}

export function conduitDetails(id: ConduitId, level = 0, revealArt = true, storeView = false): string {
  const conduit = getConduit(id);
  const effect = (rank: number) => conduitEffectHtml(id, rank, storeView ? { skipNotes: roundingNote } : {});
  const current = effect(level);
  const maximum = effect(5);
  return catalogInformation({ name: conduit.name, art: `<div class="conduit-details-art${revealArt ? '' : ' unreached-character-art'}">${conduitIcon(id, level)}</div>`,
    metadata: `${conduitRarity(id)} · +${level}`, effects: [`<p class="lk-eyebrow">${level === 5 ? 'Maximum' : `Current · +${level}`}</p>${current}`, ...(current === maximum ? [] : [`<p class="lk-eyebrow">At +5</p>${maximum}`])],
    lore: `${conduit.lore} ${conduit.power}`, acquisition: !storeView ? `${isCalamiticConduitId(id) ? `${calamiticTokenPrice} Calamitic Tokens in Rise's Conduit Store · Universal` : conduit.price !== null ? `${conduit.price.toLocaleString('en-US')} Prismatica in the Conduit Store` : 'Awaken the Machines drop'}${isBannerConduitEligible(id) ? ' · Part of the 0.5% Legendary banner bonus pool' : ''}` : undefined });
}

export function conduitIcon(id: ConduitId, level = 0): string {
  const conduit = getConduit(id);
  validateConduitUpgradeLevel(level);
  return `<span class="conduit-icon-frame" data-rarity="${conduit.rarity}" ${omnicTheme(id)} role="img" aria-label="${conduit.name} · Upgrade +${level} of 5" data-conduit-upgrade="${level}">${conduit.art ? `<img draggable="false" class="conduit-icon" src="${assetUrl(`conduits/${conduit.art}.png`)}" alt="" aria-hidden="true" width="256" height="256" loading="lazy">`
    : '<span class="conduit-icon conduit-art-pending">Artwork pending</span>'}${conduitUpgradeMeter(level)}</span>`;
}
export function conduitRarity(id: ConduitId): string {
  const rarity = getConduit(id).rarity;
  return `<span class="rarity-badge conduit-rarity conduit-${rarity.toLowerCase()}">${rarity}</span>${conduitElement(id)}`;
}
export function conduitInventory(account: Account | null): string {
  return `<section class="inventory-section"><div class="conduit-section-heading"><h2>Conduits</h2></div>
    ${!account ? '<p role="alert">Conduit inventory unavailable. Check the save error.</p>' :
      conduits.some((conduit) => (account.conduits?.[conduit.id] ?? 0) > 0)
        ? `<ul class="conduit-owned-list">${conduits.filter((conduit) => (account.conduits?.[conduit.id] ?? 0) > 0).map((conduit) =>
          `<li ${omnicTheme(conduit.id)}>${conduitIcon(conduit.id, account.conduitUpgrades?.[conduit.id])}<div><strong>${conduit.name}</strong>${conduitRarity(conduit.id)}<small>${readableEffect(conduitEffect(conduit, account.conduitUpgrades?.[conduit.id]))}</small></div><span>Owned ${account.conduits?.[conduit.id]}</span></li>`).join('')}</ul>`
        : '<p>No Conduits owned yet.</p>'}
    </section>`;
}
/** The Conduit Store and Calamitic Conduits on the Shop layout (D-498 step N7b): rarity filter and offer cards
 * beside the chosen Conduit's exact effect, price and Buy one. Hooks: `data-store-rarity`, `data-store-conduit`,
 * `data-buy-conduit`, `#conduit-purchase-result`; `updateConduitStore` swaps the parts in place. */
function conduitStoreBody(account: Account | null, selected?: string, rarity = ''): string {
  const calamitic = rarity === 'Calamitic';
  const strip = storeStrip(calamitic ? 'calamitic' : 'conduits');
  if (calamitic && !calamiticStoreUnlocked(account)) {
    return `<div class="lk-store-conduits" data-conduit-store data-store-mode="locked">${strip}<div class="lk-store-layout">
      ${panel(`<div class="lk-store-lock" role="region" aria-label="Calamitic Conduits locked"><span class="lk-store-lock-mark" aria-hidden="true"></span><p>${calamiticLockMessage}</p>
        <div class="lk-store-links">${button({ label: 'Go to Play', variant: 'primary', attrs: 'data-page="gameplay"' })}</div></div>`, { title: 'Calamitic Conduits', glyph: uiIcon('weapon'), attrs: 'data-store-catalog' })}
      <aside class="lk-store-side">${panel(shopHost('sarev', 'locked'), { attrs: 'data-store-detail' })}</aside></div></div>`;
  }
  const catalog = conduits.filter(entry => calamitic ? entry.rarity === 'Calamitic' : entry.price !== null && (!rarity || entry.rarity === rarity));
  const choice = catalog.find(entry => entry.id === selected) ?? catalog[0];
  const currency = calamitic ? 'calamitic-tokens' : 'fractalis';
  const currencyName = calamitic ? 'Calamitic Tokens' : 'Prismatica';
  const cost = calamitic ? calamiticTokenPrice : choice?.price ?? null;
  const balance = calamitic ? account?.calamiticTokens ?? 0 : account?.fractalis ?? 0;
  const owned = !!choice && (account?.conduits?.[choice.id] ?? 0) > 0;
  const priced = conduits.filter(entry => entry.price !== null);
  const filter = calamitic ? '<span class="lk-store-aside-note">Universal · Any element</span>' : segmented({ label: 'Filter by rarity', attrs: 'data-store-filter', options:
    ['', ...new Set(priced.map(entry => entry.rarity))].map(value => ({ label: `${value || 'All'} <small>${priced.filter(entry => !value || entry.rarity === value).length}</small>`, attrs: `data-store-rarity="${value}"`, selected: value === rarity })) });
  const cards = catalog.map((conduit, index) => offerCard({ attrs: `data-store-conduit="${conduit.id}"`, accent: conduit.rarity === 'Omnic' ? conduit.element : undefined, art: conduitIcon(conduit.id, account?.conduitUpgrades?.[conduit.id]), name: conduit.name,
    meta: `${conduit.rarity}${calamitic ? ' · Universal' : ''}`, price: price(currency, calamitic ? calamiticTokenPrice : conduit.price ?? 0), owned: account?.conduits?.[conduit.id] ?? 0,
    selected: conduit.id === choice?.id, index })).join('');
  const catalogPanel = panel(`<div class="lk-store-cards" aria-label="${calamitic ? 'Calamitic Conduits' : 'Available Conduits'}">${cards || '<p class="lk-muted">No Conduits match this filter.</p>'}</div>`,
    { title: `${calamitic ? 'Calamitic Conduits' : 'Available Conduits'} · ${catalog.length}`, glyph: uiIcon('weapon'), aside: filter, attrs: 'data-store-catalog' });
  const short = !!account && cost !== null && balance < cost && !(calamitic && owned);
  const reason = !account ? 'Account unavailable.' : calamitic && owned ? 'Already owned.' : short ? `Not enough ${currencyName}.` : undefined;
  const level = choice ? account?.conduitUpgrades?.[choice.id] ?? 0 : 0;
  const effect = (rank: number): string => choice ? conduitEffectHtml(choice.id, rank, { compact: true, skipNotes: roundingNote }) : '';
  const detail = choice ? `${offerHero(conduitIcon(choice.id, level), choice.name, `${conduitRarity(choice.id)} · +${level} / 5`)}
    <section class="lk-store-effect"><p class="lk-eyebrow">${level === 5 ? 'Maximum' : `Effect at +${level}`}</p>${effect(level)}${level < 5 && effect(5) !== effect(level) ? `<p class="lk-eyebrow">At +5</p>${effect(5)}` : ''}</section>
    ${storeFacts([['Owned', `<strong>${(account?.conduits?.[choice.id] ?? 0).toLocaleString('en-US')}</strong>`], ['Price', price(currency, cost ?? 0)], ['You have', price(currency, balance)]])}
    <div class="lk-store-buys">${buyButton(calamitic && owned ? 'Owned' : 'Buy one', `data-buy-conduit="${choice.id}"`, !account || cost === null || balance < cost || (calamitic && owned))}</div>
    ${storeReason(reason, short)}
    <div class="lk-store-links">${info({ label: 'Lore', body: `<p>${escapeDialogText(`${choice.lore} ${choice.power}`)}</p>` })}<span class="lk-store-link-label">Lore</span>
      ${info({ label: 'Conduit purchases', body: `<p>Unlock once, equip across your squad. Purchases do not equip automatically. ${calamitic ? 'Calamitic Conduits fit any element and share a five-per-character limit.' : 'Extra copies give no benefit.'}</p><p>Fractional Luminosity grants round once to whole units.</p>` })}<span class="lk-store-link-label">Purchase rules</span></div>`
    : '<p class="lk-muted">No Conduits match this filter.</p>';
  const side = panel(`${shopHost(calamitic ? 'sarev' : 'torven')}${detail}
    ${!account ? '<p class="lk-store-reason" role="alert">Store unavailable. Resolve the save error before purchasing.</p>' : ''}
    <p id="conduit-purchase-result" class="lk-store-result" role="status"></p>`, { attrs: 'data-store-detail' });
  return `<div class="lk-store-conduits" data-conduit-store data-store-mode="${calamitic ? 'calamitic' : 'ordinary'}">${strip}<div class="lk-store-layout">${catalogPanel}<aside class="lk-store-side">${side}</aside></div></div>`;
}

export function conduitStore(account: Account | null, selected?: string, rarity = '', arrive = false): string {
  return storeScreen('conduit-store', rarity === 'Calamitic' ? 'calamitic' : 'conduits', conduitStoreBody(account, selected, rarity), arrive);
}

/** Refreshes the Conduit Store in place after a selection, filter or purchase: the chosen card and holdings
 * update and the side panel is swapped keeping its scroll; switching between the two stores replaces the body. */
export function updateConduitStore(host: HTMLElement, account: Account | null, selected?: string, rarity = ''): void {
  const current = host.querySelector<HTMLElement>('[data-conduit-store]');
  if (!current) throw new Error('Conduit Store is missing.');
  const template = document.createElement('template');
  template.innerHTML = conduitStoreBody(account, selected, rarity);
  const next = template.content.querySelector<HTMLElement>('[data-conduit-store]');
  if (!next) throw new Error('Conduit Store replacement is missing.');
  const root = current.closest<HTMLElement>('[data-store-root]');
  if (root) root.dataset.store = rarity === 'Calamitic' ? 'calamitic' : 'conduits';
  if (current.dataset.storeMode !== next.dataset.storeMode) {
    current.replaceWith(next);
    return;
  }
  if (current.dataset.storeMode === 'locked') return;
  const catalog = current.querySelector<HTMLElement>('[data-store-catalog]');
  const nextCatalog = next.querySelector<HTMLElement>('[data-store-catalog]');
  const detail = current.querySelector<HTMLElement>('[data-store-detail]');
  const nextDetail = next.querySelector<HTMLElement>('[data-store-detail]');
  if (!catalog || !nextCatalog || !detail || !nextDetail) throw new Error('Conduit Store panels are missing.');
  const cards = Array.from(catalog.querySelectorAll<HTMLButtonElement>('[data-store-conduit]'));
  const nextCards = Array.from(nextCatalog.querySelectorAll<HTMLButtonElement>('[data-store-conduit]'));
  if (cards.length !== nextCards.length || cards.some((card, index) => card.dataset.storeConduit !== nextCards[index]?.dataset.storeConduit)) {
    catalog.replaceChildren(...Array.from(nextCatalog.childNodes));
  } else {
    cards.forEach((card, index) => {
      const updated = nextCards[index];
      card.setAttribute('aria-pressed', updated.getAttribute('aria-pressed') ?? 'false');
      const count = card.querySelector('[data-store-owned]');
      const nextCount = updated.querySelector('[data-store-owned]');
      if (!count || !nextCount) throw new Error('Conduit holdings label is missing.');
      count.textContent = nextCount.textContent;
    });
    current.querySelectorAll<HTMLButtonElement>('[data-store-filter] [data-store-rarity]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.storeRarity === rarity)));
  }
  const scroll = detail.scrollTop;
  detail.replaceChildren(...Array.from(nextDetail.childNodes));
  detail.scrollTop = scroll;
}
