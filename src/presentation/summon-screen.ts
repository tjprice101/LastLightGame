/**
 * Summon (D-498 step N7a, D-499 frames): the summon hub and the Special Banner Archive on the interface kit.
 * One screen in the Astral scene: a strip of banners, the selected banner's artwork large with its name, a draw
 * panel of exact balances and costs with both draw actions, the pity counter, and the featured Element-Bearers by
 * tier. Rates, pity and reward rules live in the Rates & Information dialog. Rendering never writes to the account.
 *
 * Hooks used by `main.ts`, `summon-hub.ts` and the Back snapshot are unchanged: `data-summon-banner`,
 * `data-banner`/`data-summon-view`, `#summon-character`, `#summon-ten`, `#summon-result`, `#banner-cost-note`,
 * `data-information="summon-information"` and the `data-rate-*` table hooks.
 */
import { getStarter, isStarterId, type StarterId } from '../content/starters';
import { ownedCharacters, multiSummonCount, type Account } from '../game/account';
import { getCreature } from '../content/creatures';
import { characterName } from '../content/character-art';
import { materialName } from '../content/dungeon-art';
import { bannerPercent, bannerPityLimits, validateBannerPity, type BannerOutcome } from '../content/standard-banner';
import { summonBanners as allBanners, getSummonBanner, type SummonBannerId } from '../content/summon-banners';
import { eventReleased } from '../content/release-visibility';
import { characterRarity, evolutionRarity } from '../content/progression';
import { bannerMaterialTiers, bannerDuplicateMaterialAmount } from '../content/banner-materials';
import { roseEventActive, roseAccessMessage, type EventAccess } from '../content/event-schedule';
import { isNewEventId, newEventAccessMessage, newEventWindowActive, moonSunshadePityLimit } from '../content/moon-sunshade-events';
import { bar, button, chip, panel, screen, text, type Html } from '../ui-kit/html';
import { informationDialog } from './information';
import { roseEventRules } from './rose-event';
import { compactPortrait } from './compact-portrait';
import { currencyIcon } from './currency-icon';
import { assetUrl } from './portrait';
import { uiIcon } from './ui-icon';

const summonBanners = allBanners.filter(banner => eventReleased(banner.id));

/** The banner strip. Each banner is a pill on the delegated `data-summon-banner` handler; the open one is `aria-current`. */
export function bannerNavigation(banners: readonly { id: string; name: string }[], selected: string): string {
  if (!banners.some((banner) => banner.id === selected)) throw new Error('Selected summon banner is missing.');
  return `<nav class="lk-summon-banners" aria-label="Summon banners">${banners.map((banner, index) =>
    `<button type="button" class="lk-summon-banner lk-frame" style="--lk-i:${index}" data-summon-banner="${banner.id}" ${banner.id === selected ? 'aria-current="page"' : ''}>${text(banner.name)}</button>`).join('')}</nav>`;
}

const selectedRateTiers = new Map<string, string>();

/* The rate tables sit in the shared Information dialog, which keeps its own look until N8. */
function bannerRates(banner: { id: string; name: string }, pool: readonly BannerOutcome[]): string {
  const tiers = [...new Set(pool.map((entry) => entry.stars))].sort((a, b) => b - a);
  const tierName = (stars: number): string => stars <= 3 ? `${bannerMaterialTiers[stars - 1].rarity} materials` : `${stars}-star`;
  return `<section class="summon-rates" aria-label="Banner drop rates" data-rate-banner="${banner.id}"><header><h3>Drop rates</h3><p class="quiet" id="banner-rate-note">Base rates exclude pity guarantees. Values are rounded to six decimal places.</p></header>
    <nav class="banner-rate-filters lk-seg" aria-label="Filter rates by reward tier"><button type="button" data-rate-stars="all" aria-pressed="true">All</button>${tiers.map((stars) => `<button type="button" data-rate-stars="${stars}" aria-pressed="false">${tierName(stars)}</button>`).join('')}</nav>
    <div class="lk-rate-columns">${tiers.map(stars => `<section class="lk-rate-tier" data-rate-tier="${stars}"><h4>${tierName(stars)} · ${bannerPercent(pool.filter(entry => entry.stars === stars).reduce((sum, entry) => sum + entry.chance, 0))}</h4><div class="lk-rate-scroll"><table class="summon-drop-table" aria-describedby="banner-rate-note"><caption>${banner.name} · ${tierName(stars)} outcomes</caption>
      <thead class="lk-sr-only"><tr><th scope="col">Name</th><th scope="col">Rarity · Stars</th><th scope="col">Rate</th></tr></thead>
      <tbody>${pool.filter(entry => entry.stars === stars).map((entry) => {
        let name: string;
        if (entry.kind === 'character') {
          if (!isStarterId(entry.id)) throw new Error('Banner character definition is missing.');
          name = characterName(entry.id);
        } else if (entry.kind === 'material') name = `${bannerMaterialTiers[entry.stars - 1].amount} ${materialName(entry.id)}`;
        else name = getCreature(entry.id).name;
        const rarity = entry.kind === 'character' ? characterRarity(entry.id as StarterId, 1) : evolutionRarity(entry.stars);
        return `<tr data-banner-entry="${entry.id}" data-entry-stars="${entry.stars}"><th scope="row">${name}</th><td>${rarity}${entry.kind === 'character' ? `<span>${entry.stars}-star</span>` : ''}</td><td>${bannerPercent(entry.chance)} per draw</td></tr>`;
      }).join('')}</tbody></table></div></section>`).join('')}</div></section>`;
}

export function bindSummonRates(host: HTMLElement): void {
  const panel = host.querySelector<HTMLElement>('[data-rate-banner]');
  if (!panel) return;
  const banner = panel.dataset.rateBanner;
  if (!banner) throw new Error('Rate table is missing its banner.');
  const buttons = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-rate-stars]'));
  const select = (stars: string): void => {
    if (!buttons.some((button) => button.dataset.rateStars === stars)) throw new Error('Unknown banner star filter.');
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.rateStars === stars)));
    panel.querySelectorAll<HTMLTableRowElement>('[data-entry-stars]').forEach((row) => {
      row.hidden = stars !== 'all' && row.dataset.entryStars !== stars;
    });
    panel.querySelectorAll<HTMLElement>('[data-rate-tier]').forEach(tier => {
      tier.hidden = stars !== 'all' && tier.dataset.rateTier !== stars;
    });
    selectedRateTiers.set(banner, stars);
  };
  buttons.forEach((button) => button.addEventListener('click', () => select(button.dataset.rateStars ?? '')));
  select(selectedRateTiers.get(banner) ?? 'all');
}

/** Featured Element-Bearers by tier, each a face card in their element; owned ones are marked. No rates here. */
function featuredCharacters(account: Account, pool: readonly BannerOutcome[]): Html {
  const owned = new Set(ownedCharacters(account));
  const tiers = [...new Set(pool.filter(entry => entry.kind === 'character').map(entry => entry.stars))].sort((a, b) => b - a);
  if (!tiers.length) return '';
  let index = 0;
  const groups = tiers.map(stars => `<div class="lk-summon-tier" data-featured-tier="${stars}">
    <h3 class="lk-summon-tier-title"><span aria-hidden="true">${'★'.repeat(stars)}</span><span class="lk-summon-sr">${stars} star</span></h3>
    <ul class="lk-summon-faces">${pool.filter(entry => entry.kind === 'character' && entry.stars === stars).map(entry => {
      if (!isStarterId(entry.id)) throw new Error('Banner character definition is missing.');
      const starter = getStarter(entry.id);
      const isOwned = owned.has(entry.id);
      return `<li class="lk-summon-face lk-frame" style="--lk-i:${index++}" data-accent="${starter.elementId}" data-featured-character="${entry.id}" title="${text(characterName(entry.id))}${isOwned ? ' · Owned' : ''}">
        <span class="lk-summon-face-art" aria-hidden="true">${compactPortrait(starter, 1)}</span>
        <span class="lk-summon-face-name">${text(starter.name)}</span>${isOwned ? `<span class="lk-summon-owned">${chip('Owned', { on: true })}</span>` : ''}</li>`;
    }).join('')}</ul></div>`).join('');
  return panel(`<div class="lk-summon-featured" data-summon-featured aria-label="Featured Element-Bearers">${groups}</div>`, { title: 'Featured Element-Bearers', glyph: uiIcon('summon') });
}

function poolRules(bannerId: string, eventBanner: boolean): Html {
  const family = bannerId === 'moon' ? 'Moonwake' : 'Dawnforge';
  if (eventBanner) return `<section class="summon-rules"><h3>Event banner rules</h3><ul>
    <li>1.1% total six-star rate, split equally among six featured Element-Bearers.</li>
    <li>Independent ${moonSunshadePityLimit}-pull pity; any event character resets this banner’s counter. Progress carries through explicitly scheduled reruns.</li>
    <li>Owned featured Element-Bearers convert to ${bannerDuplicateMaterialAmount} Rare ${family} materials (Bloom).</li>
    <li>Other outcomes grant ${bannerMaterialTiers.map(tier => `${tier.amount} ${tier.rarity}`).join(' / ')} materials from this event family only. No bonus Conduit roll.</li>
    <li>Draws remain unavailable until this event has an explicitly published window.</li>
    </ul></section>`;
  return `<section class="summon-rules"><h3>Pity and reward rules</h3>
      <ul><li>Each banner has its own ${bannerPityLimits.pulls}-pull counter. A new 5-star or 6-star Element-Bearer resets only this banner's counter. Natural duplicates advance it instead.</li><li>The guarantee chooses an unowned 5-star or unowned 6-star with a 50 / 50 tier chance, then equally among eligible characters in that tier.</li><li>If one tier has no unowned characters, the other tier is guaranteed instead. If every character in this banner is owned, the guarantee awards a duplicate with the usual conversion and restarts this banner's pity cycle.</li><li>Only this banner's characters are eligible. A banner with only one character tier uses that tier. A full pity counter guarantees the next draw.</li></ul>
      <p>Bonus Legendary Conduit: 0.5% per pull, 0.1% each of five. Never auto-equipped.</p>
      <p>Non-character draws give ${bannerMaterialTiers.map(tier => `${tier.amount} ${tier.rarity}`).join(' / ')} materials ${bannerId === 'roses' ? '(Rosethorn materials)' : 'from one of the six elements, equally likely'}. Owned Element-Bearers convert to ${bannerDuplicateMaterialAmount} Rare ${bannerId === 'roses' ? 'Rosethorn materials' : 'materials of one random element'}.</p>
      <p>A 10-Pull uses the same rates and guarantees as ten single pulls. No extra bonus or discount.</p></section>`;
}

/** Two-line draw action: the verb, then the exact cost; the full label is its accessible name. */
function drawButton(id: string, label: string, cost: number, disabled: boolean): Html {
  return `<button id="${id}" class="lk-button lk-summon-draw" type="button" data-variant="primary"${disabled ? ' disabled' : ''} aria-describedby="banner-cost-note" aria-label="${label} · ${cost} Null-Prismatica"><span class="lk-summon-draw-label">${label}</span><span class="lk-summon-draw-cost">${currencyIcon('lycalis')}${cost} Null-Prismatica</span></button>`;
}

export function summonHub(account: Account | null, selected: SummonBannerId = 'standard',
  access: EventAccess = { online: true, now: Date.now() }, archive = false): string {
  const page = archive ? 'special-banner-archive' : 'summon';
  const title = archive ? 'Special Banner Archive' : 'Summon';
  if (!account) return screen({ page, title, body: '<p role="alert">Summoning unavailable. Resolve the save error.</p>' });
  if (!eventReleased(selected)) return screen({ page, title, body: '<p role="alert">This banner is not released.</p>' });
  const banner = getSummonBanner(selected);
  const eventBanner = isNewEventId(banner.id);
  const timed = banner.id === 'roses' || eventBanner;
  const active = eventBanner ? newEventWindowActive(banner.id, access.now) : roseEventActive(access.now);
  const eventMessage = eventBanner ? newEventAccessMessage(banner.id, access.online, access.now) : roseAccessMessage(access);
  const available = banner.available && !archive && (!timed || access.online && active);
  const pool = banner.pool();
  const pityLimit = eventBanner ? moonSunshadePityLimit : bannerPityLimits.pulls;
  const pity = eventBanner ? account.eventBannerPity?.[banner.id] ?? 0
    : validateBannerPity(account.bannerPity?.[banner.id] ?? { highestStar: 0, unownedHighestStar: 0 }).highestStar;
  const tenCost = banner.cost * multiSummonCount;
  const canOne = account.lycalis >= banner.cost;
  const canTen = account.lycalis >= tenCost;

  const status = archive
    ? `${active ? 'Current event record' : 'Archived event'} · Browse only. Reruns must be explicitly scheduled.`
    : timed && available ? eventMessage : '';
  const hero = `<section class="lk-summon-hero lk-frame" data-summon-hero>
    <div class="lk-summon-art" data-summon-art aria-label="${text(banner.name)} artwork">
      ${banner.artwork.path ? `<img src="${assetUrl(banner.artwork.path)}" alt="${text(banner.artwork.alt)}" width="1456" height="816">`
        : '<span class="lk-summon-pending">Artwork pending</span>'}</div>
    <h2 class="lk-summon-name">${text(banner.name)}</h2></section>`;

  const note = !available ? archive ? 'Archived information only.' : timed ? eventMessage : 'Banner unavailable.'
    : !canOne ? 'Not enough Null-Prismatica.' : !canTen ? `A 10-Pull needs ${tenCost} Null-Prismatica.` : '';
  const wallet = `<dl class="lk-summon-wallet" data-summon-wallet>
      <div><dt>Owned</dt><dd>${currencyIcon('lycalis')}<span><strong>${account.lycalis}</strong> Null-Prismatica</span></dd></div>
      <div><dt>Per draw</dt><dd><span><strong>${banner.cost}</strong> Null-Prismatica</span></dd></div>
    </dl>`;
  const actions = archive ? '' : `<div class="lk-summon-actions">${drawButton('summon-character', 'Summon', banner.cost, !available || !canOne)}${drawButton('summon-ten', 'Summon 10-Pull', tenCost, !available || !canTen)}</div>`;
  const draw = panel(`${status ? `<p class="lk-summon-status" data-summon-status role="status">${text(status)}</p>` : ''}${wallet}
    ${actions}
    <p id="banner-cost-note" class="lk-summon-note"${available && canTen ? ' hidden' : ''}${available && !canTen ? ' data-tone="loss"' : ''}>${text(note)}</p>
    <p id="summon-result" class="lk-summon-result" role="status"></p>
    <div class="lk-summon-links">${button({ label: 'Rates &amp; Information', variant: 'quiet', attrs: 'data-information="summon-information" aria-haspopup="dialog"' })}
      ${archive ? button({ label: 'Event rules', variant: 'quiet', attrs: 'data-information="archived-rose-event" aria-haspopup="dialog"' }) : ''}
      ${!archive && !canOne ? button({ label: 'Earn more in Play', variant: 'quiet', attrs: 'data-page="gameplay"' }) : ''}</div>`,
  { title: archive ? 'Preserved draw rules' : 'Draw', glyph: uiIcon('summon'), attrs: 'data-summon-draw' });

  const pityPanel = panel(`<div class="lk-summon-pity" data-summon-pity>${bar({ value: Math.min(pity, pityLimit), max: pityLimit, ariaLabel: `${pityLimit}-pull pity progress`,
    label: `Guaranteed Element-Bearer <b>${pity} / ${pityLimit}</b>${pity + 1 >= pityLimit ? ' · Next draw guaranteed' : ''}` })}</div>`, { title: 'Pity guarantees' });

  const banners = archive ? bannerNavigation(summonBanners.filter(entry => entry.id !== 'standard'), selected) : bannerNavigation(summonBanners, selected);
  const crumbs = archive ? '<button type="button" class="lk-crumb" data-page="summon">Summon</button>' : undefined;
  const headerActions = archive ? '' : button({ label: 'Special Banner Archive', variant: 'quiet', attrs: 'data-page="special-banner-archive"' });
  const dialogs = `${informationDialog('summon-information', 'Rates & Information', `${bannerRates(banner, pool)}${poolRules(banner.id, eventBanner)}`, 'Rates & Information')}
    ${archive ? informationDialog('archived-rose-event', 'Event rules and progression', roseEventRules, 'Event rules and progression') : ''}`;

  return screen({
    page, title, crumbs, actions: headerActions || undefined,
    flavour: archive ? 'Every event banner, kept on record. Browse only.' : 'Call new Element-Bearers into your light.',
    body: `<div class="lk-summon" data-summon-root data-banner="${banner.id}" data-summon-view="${archive ? 'archive' : 'summon'}">
      ${banners}
      <div class="lk-summon-stage">${hero}<div class="lk-summon-side">${draw}${pityPanel}</div></div>
      ${featuredCharacters(account, pool)}
    </div>${dialogs}`,
  });
}
