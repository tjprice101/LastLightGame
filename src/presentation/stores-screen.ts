/**
 * Shop (D-498 step N7b, D-499 frames): the Material Exchange, Event Elemental-Devourers and Cosmetic Store on the
 * interface kit. Every store, including the Conduit Store (`conduit-store.ts`), shares one strip of store pills and
 * one layout: a catalog of offer cards beside a sticky side panel with the store's host, the chosen offer's exact
 * figures and its purchase actions. Rules live behind information. Rendering never writes to the account.
 *
 * Hooks used by `main.ts` are unchanged: `data-store-tab`, `data-market-category`, `data-market-material`,
 * `data-market-frame`, `data-buy-material` + `data-quantity`, `data-buy-frame`, `data-equip-frame`,
 * `data-buy-event-devourer`, `data-page="conduit-store"` (+ `data-market-calamitic`), `data-page="stores"`
 * (+ `data-market-materials` / `data-market-cosmetics` / `data-market-devourers`) and `data-store-rarity`.
 */
import { elements } from '../content/activities';
import { materialArt, materialName } from '../content/dungeon-art';
import { exchangeProducts as allProducts, exchangeProductUnlocked, exchangeQuantities, type ExchangeProduct } from '../content/material-exchange';
import { eventDevourers as allDevourers, eventDevourerAvailable } from '../content/event-devourers';
import { eventReleased, materialReleased } from '../content/release-visibility';
import { newEventWindowActive } from '../content/moon-sunshade-events';
import { roseEventActive, type EventAccess } from '../content/event-schedule';
import { type Account } from '../game/account';
import { button, info, panel, screen, segmented, text, type Html } from '../ui-kit/html';
import { currencyIcon } from './currency-icon';
import { assetUrl } from './portrait';
import { shopHost } from './shop-host';
import { profileFrames, type OnlineProfileDisplay } from './online-store-profile';
import { uiIcon } from './ui-icon';

const exchangeProducts = allProducts.filter(product => materialReleased(product.materialId));
const eventDevourers = allDevourers.filter(product => eventReleased(product.eventId));

export type StoreTab = 'materials' | 'cosmetics' | 'event-devourers';
export type StoreId = StoreTab | 'conduits' | 'calamitic';

const storeNames: Record<StoreId, string> = {
  materials: 'Material Exchange', conduits: 'Conduit Store', calamitic: 'Calamitic Conduits',
  'event-devourers': 'Event Elemental-Devourers', cosmetics: 'Cosmetic Store',
};
const storeOrder: readonly StoreId[] = ['materials', 'conduits', 'calamitic', 'event-devourers', 'cosmetics'];

/** The strip of stores. On the Shop page the three shop stores switch in place (`data-store-tab`) and the two
 * Conduit stores open the Conduit Store page; on that page its own two switch in place (`data-store-rarity`). */
export function storeStrip(current: StoreId): Html {
  const onConduitPage = current === 'conduits' || current === 'calamitic';
  const hook = (store: StoreId): string => {
    if (store === 'conduits') return onConduitPage ? 'data-store-rarity=""' : 'data-page="conduit-store"';
    if (store === 'calamitic') return onConduitPage ? 'data-store-rarity="Calamitic"' : 'data-page="conduit-store" data-market-calamitic';
    if (!onConduitPage) return `data-store-tab="${store}"`;
    return `data-page="stores" ${store === 'materials' ? 'data-market-materials' : store === 'cosmetics' ? 'data-market-cosmetics' : 'data-market-devourers'}`;
  };
  return `<nav class="lk-store-strip" aria-label="Stores">${storeOrder.map((store, index) =>
    `<button type="button" class="lk-store-pill lk-frame" style="--lk-i:${index}" ${hook(store)}${store === current ? ' aria-current="page"' : ''}>${storeNames[store]}</button>`).join('')}</nav>`;
}

/** The whole Shop screen around one store's body. The flavour line stays the same for every store. */
export function storeScreen(page: 'stores' | 'conduit-store', current: StoreId, body: Html, arrive = false): Html {
  return screen({ page, title: 'Shop', flavour: 'Trade for what your squad needs next.', arrive,
    body: `<div class="lk-store" data-store-root data-store="${current}">${body}</div>` });
}

/** One offer in a catalog: art, name, one line, the exact price and holdings. The whole card chooses it. */
export function offerCard(o: { attrs: string; art: Html; name: string; meta: Html; price: Html; owned?: number; state?: string; selected: boolean; index: number; accent?: string }): Html {
  return `<button type="button" class="lk-store-card lk-frame" style="--lk-i:${Math.min(o.index, 12)}" aria-pressed="${o.selected}"${o.accent ? ` data-accent="${o.accent}"` : ''}${o.state ? ' data-state="locked"' : ''} ${o.attrs}>
    <span class="lk-store-card-art" aria-hidden="true">${o.art}</span>
    <span class="lk-store-card-copy"><strong class="lk-store-card-name">${text(o.name)}</strong><small class="lk-store-card-meta">${o.meta}</small></span>
    <span class="lk-store-card-foot"><span class="lk-store-price">${o.price}</span>${o.owned === undefined ? '' : `<span class="lk-store-owned" data-store-owned>Owned ${o.owned.toLocaleString('en-US')}</span>`}</span>
    ${o.state ? `<span class="lk-store-card-state">${text(o.state)}</span>` : ''}</button>`;
}

/** The chosen offer at the top of the side panel: large art, name and one line. */
export function offerHero(art: Html, name: string, meta: Html): Html {
  return `<div class="lk-store-hero" data-store-hero>${art}</div><div class="lk-store-identity"><h2 class="lk-store-name">${text(name)}</h2><p class="lk-store-meta">${meta}</p></div>`;
}

/** Exact figures as label / value pairs. Values are trusted markup, already formatted. */
export function storeFacts(rows: readonly (readonly [string, Html])[]): Html {
  return `<dl class="lk-store-facts">${rows.map(([label, value]) => `<div><dt>${text(label)}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}

/** Why an offer cannot be bought. Red only when a currency is short; locks and sign-in stay neutral. */
export function storeReason(reason: string | undefined, short: boolean, id?: string): Html {
  return reason ? `<p class="lk-store-reason"${id ? ` id="${id}"` : ''}${short ? ' data-tone="loss"' : ''}>${text(reason)}</p>` : '';
}

/** A purchase action: the primary kit pill with its hooks first, so the transaction attributes read together. */
export function buyButton(label: Html, hooks: string, disabled: boolean, extraClass = ''): Html {
  return `<button type="button" class="lk-button${extraClass ? ` ${extraClass}` : ''}" data-variant="primary" ${hooks}${disabled ? ' disabled' : ''}><span>${label}</span></button>`;
}

export function price(currency: 'fractalis' | 'lycalis' | 'calamitic-tokens', amount: number, suffix = ''): Html {
  const name = currency === 'fractalis' ? 'Prismatica' : currency === 'lycalis' ? 'Null-Prismatica' : 'Calamitic Tokens';
  return `${currencyIcon(currency)}<span><strong>${amount.toLocaleString('en-US')}</strong> ${name}${suffix}</span>`;
}

function exchangeArt(materialId: string): Html {
  const art = materialArt(materialId);
  return art ? `<img draggable="false" src="${assetUrl(`materials/${art}.png`)}" alt="" width="256" height="256" loading="lazy">` : '<span class="lk-store-pending">Artwork pending</span>';
}

function exchangeUse(product: ExchangeProduct, restricted: string): string {
  return product.category === 'event'
    ? `${product.eventName} upgrade material. Only for ${restricted}.`
    : `${elements.find(element => product.materialId.startsWith(`${element.id}-`))?.name ?? ''} leveling and evolution material.`;
}

export function materialExchange(account: Account | null, selected: string): Html {
  const product = exchangeProducts.find(entry => entry.id === selected) ?? exchangeProducts[0];
  const category = product.category;
  const products = exchangeProducts.filter(entry => entry.category === category);
  const funds = account?.fractalis ?? 0;
  const unlocked = exchangeProductUnlocked(product, account);
  const restricted = product.restrictedTo ? product.restrictedTo.join(', ') : '';
  const owned = account?.materials[product.materialId] ?? 0;
  const categories = segmented({ label: 'Material categories', options: [
    { label: 'Elemental', attrs: 'data-market-category="normal"', selected: category === 'normal' },
    { label: 'Event', attrs: 'data-market-category="event"', selected: category === 'event' },
  ] });
  const elementOf = (entry: ExchangeProduct) => elements.find(value => entry.materialId.startsWith(`${value.id}-`));
  // One group per element (or per event), so a long catalog reads at a glance.
  const groups = new Map<string, ExchangeProduct[]>();
  for (const entry of products) {
    const key = category === 'event' ? entry.eventName ?? 'Event' : elementOf(entry)?.name ?? 'Shared';
    groups.set(key, [...groups.get(key) ?? [], entry]);
  }
  let index = 0;
  const cards = [...groups].map(([name, entries]) => `<section class="lk-store-group" aria-label="${text(name)}"><h3 class="lk-store-group-name">${text(name)}</h3>
    <div class="lk-store-cards">${entries.map(entry => offerCard({ attrs: `data-market-material="${entry.id}"`, art: exchangeArt(entry.materialId), name: materialName(entry.materialId),
      meta: text(entry.rarity), price: price('fractalis', entry.price), owned: account?.materials[entry.materialId] ?? 0,
      state: exchangeProductUnlocked(entry, account) ? undefined : `Requires a Lv.${entry.unlockLevel ?? 0} Element-Bearer`,
      selected: product.id === entry.id, index: index++, accent: elementOf(entry)?.id })).join('')}</div></section>`).join('');
  const catalog = panel(`${category === 'event' ? `<p class="lk-store-note" role="note">Event materials are only for their listed Element-Bearers.</p>` : ''}
    <div class="lk-store-groups" aria-label="Materials">${cards}</div>`, { title: 'Materials', glyph: uiIcon('inventory'), aside: categories, attrs: 'data-store-catalog' });
  const lockReason = !account ? 'Account unavailable.' : !unlocked ? `Requires an owned Element-Bearer at level ${product.unlockLevel ?? 0}.` : undefined;
  const cheapest = product.price * exchangeQuantities[0];
  const buys = exchangeQuantities.map(quantity => {
    const cost = product.price * quantity;
    return `<button type="button" class="lk-button lk-store-buy" data-variant="primary" data-buy-material="${product.id}" data-quantity="${quantity}"${!unlocked || funds < cost ? ' disabled' : ''} aria-label="Buy ${quantity} ${text(materialName(product.materialId))} · ${cost.toLocaleString('en-US')} Prismatica"><span class="lk-store-buy-label">Buy ${quantity}</span><span class="lk-store-buy-cost" aria-hidden="true">${currencyIcon('fractalis')}${cost.toLocaleString('en-US')}</span></button>`;
  }).join('');
  const side = panel(`${shopHost('mirel')}
    ${offerHero(`<span data-showcase-item="${product.materialId}">${exchangeArt(product.materialId)}</span>`, materialName(product.materialId), `${text(product.rarity)} · ${text(exchangeUse(product, restricted))}`)}
    ${storeFacts([['Owned', `<strong>${owned.toLocaleString('en-US')}</strong>`], ['Per unit', price('fractalis', product.price)], ['You have', price('fractalis', funds)]])}
    ${product.category === 'normal' ? `<p class="lk-store-unlock" role="status">${unlocked ? 'Available' : 'Locked'} · Requires a Lv.${product.unlockLevel ?? 0} Element-Bearer.</p>` : ''}
    <div class="lk-store-buys lk-store-buys-row" role="group" aria-label="Buy quantity">${buys}</div>
    ${storeReason(lockReason ?? (funds < cheapest ? 'Not enough Prismatica.' : undefined), !lockReason && funds < cheapest)}
    <div class="lk-store-links">${info({ label: 'Material Exchange rules', body: '<p>Elemental material tiers unlock when any owned Element-Bearer reaches the required level. Captured Elemental-Devourers do not unlock tiers.</p><p>Event materials are restricted to their listed characters and remain available permanently. Prices are per unit; there are no bulk discounts or daily limits.</p>' })}<span class="lk-store-link-label">Purchase rules</span></div>`,
  { attrs: 'data-store-detail' });
  return `${storeStrip('materials')}<div class="lk-store-layout" data-exchange-category="${category}">${catalog}<aside class="lk-store-side">${side}</aside></div>`;
}

function eventDevourerStore(account: Account | null, access: EventAccess): Html {
  const cards = eventDevourers.map((product, index) => {
    const available = eventDevourerAvailable(product.eventId, access.now);
    const active = product.eventId === 'roses' ? roseEventActive(access.now) : newEventWindowActive(product.eventId, access.now);
    const status = product.eventId === 'roses'
      ? active ? 'Purchases unlock after the event ends; unavailable during any scheduled rerun.' : 'Event window completed. Purchases are available until a rerun begins.'
      : available ? 'A scheduled event window has completed. Purchases are available until a rerun begins.'
        : active ? 'Purchases are unavailable during an active rerun.'
          : 'Unavailable until this event has actually completed a scheduled launch window.';
    const short = !!account && access.online && available && account.fractalis < product.price;
    const reason = !account ? 'Account unavailable.' : !access.online ? 'Sign in online to purchase.' : !available ? status : short ? 'Not enough Prismatica.' : '';
    const name = text(product.creature.name);
    return `<article class="lk-store-copy lk-frame" style="--lk-i:${Math.min(index, 12)}" data-accent="${product.creature.element}" data-event="${product.eventId}" data-creature="${product.id}">
      <span class="lk-store-card-art">${product.creature.art ? `<img draggable="false" src="${assetUrl(`enemies/${product.creature.art}.png`)}" alt="${name}" width="160" height="160" loading="lazy">` : '<span class="lk-store-pending">Artwork pending</span>'}</span>
      <h3 class="lk-store-card-name">${name}</h3>
      <p class="lk-store-price" data-event-price>${price('fractalis', product.price)}</p>
      ${buyButton('Buy', `data-buy-event-devourer="${product.id}" aria-label="Buy ${name}"${reason ? ` aria-describedby="event-copy-${product.id}-reason"` : ''}`, !!reason)}
      ${storeReason(reason || undefined, short, `event-copy-${product.id}-reason`)}</article>`;
  }).join('');
  const catalog = panel(`<div class="lk-store-copies" aria-label="Event Elemental-Devourers">${cards}</div>`, { title: 'Event Elemental-Devourers', glyph: uiIcon('events'), attrs: 'data-store-catalog' });
  const side = panel(`${shopHost('nimra', access.online ? 'welcome' : 'offline')}
    <p class="lk-store-status" role="status">${access.online ? 'Available after their event ends; closed during reruns.' : 'Sign in to buy. Copies unlock after their event ends.'}</p>
    ${storeFacts([['You have', price('fractalis', account?.fractalis ?? 0)]])}
    <div class="lk-store-links">${info({ label: 'Event copy purchases', body: '<p>Copies become available only after an actual scheduled event window has completed, never during an active rerun. An event that has not launched does not unlock purchases.</p><p>Each purchase adds one unlocked, unequipped copy, capped at Lv.60. Copies cannot join Radiant squads; their form determines sale and evolution value. No automatic equipment or squad changes.</p><p>Event materials remain permanently available in Material Exchange.</p>' })}<span class="lk-store-link-label">Purchase rules</span></div>`,
  { attrs: 'data-store-detail' });
  return `${storeStrip('event-devourers')}<div class="lk-store-layout">${catalog}<aside class="lk-store-side">${side}</aside></div>`;
}

function framePreview(id: string): Html {
  return `<span class="profile-frame-preview lk-avatar" data-profile-frame="${id}"><span>L/L</span></span>`;
}

function cosmeticStore(account: Account | null, profile: OnlineProfileDisplay | null, selected: string): Html {
  const online = profile !== null;
  const choice = profileFrames.find(frame => frame.id === selected) ?? profileFrames[0];
  const isOwned = (id: string): boolean => id === 'default' || !!profile?.ownedFrames.includes(id);
  const owned = isOwned(choice.id);
  const balance = account?.lycalis ?? 0;
  const cards = profileFrames.map((frame, index) => offerCard({ attrs: `data-market-frame="${frame.id}"`, art: framePreview(frame.id), name: frame.name,
    meta: isOwned(frame.id) ? 'Owned' : 'Not owned', price: frame.price ? price('lycalis', frame.price) : '<span>Free</span>', selected: choice.id === frame.id, index })).join('');
  const catalog = panel(`<div class="lk-store-cards" aria-label="Profile frames">${cards}</div>`, { title: 'Profile frames', glyph: uiIcon('character'), attrs: 'data-store-catalog' });
  const equipped = profile?.frame === choice.id;
  const short = online && !owned && balance < choice.price;
  const reason = !online ? 'Sign in to buy or equip a frame.' : equipped ? 'Already equipped.' : short ? 'Not enough Null-Prismatica.' : undefined;
  const side = panel(`${shopHost('veylin', online ? 'welcome' : 'offline')}
    ${offerHero(framePreview(choice.id), choice.name, 'Profile decoration only. No gameplay effects.')}
    ${storeFacts([['Owned', owned ? 'Yes' : 'No'], ['Price', choice.price ? price('lycalis', choice.price) : 'Free default frame'], ['You have', price('lycalis', balance)]])}
    <div class="lk-store-buys">${buyButton(equipped ? 'Equipped' : owned ? 'Equip' : 'Buy frame', owned ? `data-equip-frame="${choice.id}"` : `data-buy-frame="${choice.id}"`, !online || equipped || short)}</div>
    ${storeReason(reason, short)}
    ${online ? '' : '<p class="lk-store-note" role="status" data-online-perk>Profile frames are visible to friends on your online profile. Sign in to buy or equip a frame. Frames have no gameplay effects.</p>'}`,
  { attrs: 'data-store-detail' });
  return `${storeStrip('cosmetics')}<div class="lk-store-layout">${catalog}<aside class="lk-store-side">${side}</aside></div>`;
}

export function onlineStores(account: Account | null, profile: OnlineProfileDisplay | null, tab: StoreTab, selectedMaterial = 'infernic', selectedFrame = 'default',
  access: EventAccess = { online: !!profile, now: Date.now() }, arrive = false): string {
  const body = tab === 'materials' ? materialExchange(account, selectedMaterial)
    : tab === 'event-devourers' ? eventDevourerStore(account, access)
      : cosmeticStore(account, profile, selectedFrame);
  return storeScreen('stores', tab, `${body}${account ? '' : '<p class="lk-store-reason" role="alert">Stores unavailable. Resolve the save error before purchasing.</p>'}`, arrive);
}
