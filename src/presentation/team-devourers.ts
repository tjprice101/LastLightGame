/**
 * Team: captured Elemental-Devourers on the interface kit (D-498 step N6b, D-499 frames). The collection is one
 * card grid with the Element-Bearer collection's filters, search and sort, plus Lock, Quick sell and the
 * multi-select sale; a copy opens like an Element-Bearer (the figure beside a plate of exact values) with its
 * archived stats and skills, Level and Sale behind tabs. Captured copies hold no Radiant kit and never fight.
 * Every hook the handlers in `main.ts` use is kept (`data-team-*`, `data-character-lock`, `data-lock-value`,
 * `data-capture-tab`, `data-level-capture`, `data-expected-level`, `data-max-level`, `data-sell-creature`,
 * `data-sale-option`, `data-open-loadout`, `data-bulk-sale-*`, `#character-lock-result`). Rendering never writes.
 */
import { elements } from '../content/activities';
import { formatStat, shatterGauge, type Stats } from '../content/combat';
import { creatureLore, getCreature } from '../content/creatures';
import { normalizeStats, statDisplayUnit } from '../content/phase-zero-stats';
import { evolutionRarity } from '../content/progression';
import { characterProtection, creatureSaleOffer, equippedSquad, isSellableCreatureMode, type Account } from '../game/account';
import { capturedLevelCap, capturedLevelCost, capturedProgress, resolveCapturedFighter } from '../game/character-instances';
import { bar, button, chip, info, panel, segmented, stat, statRow, text, type Html } from '../ui-kit/html';
import { bulkSaleControls, bulkSaleCopy } from './creature-bulk-sale';
import { saleItems, saleLabel } from './creature-sale';
import { escapeDialogText } from './game-dialog';
import { informationDialog } from './information';
import { kitItemShowcase } from './item-showcase';
import { ownedCompanion } from './owned-companion';
import type { ReferenceTeamState } from './reference-team';
import { displayStatKeys, displayStatLabels } from './stat-preview';
import { costLines, costList } from './team-panels';

type SaleOffer = ReturnType<typeof creatureSaleOffer>;

/** Sale value and the Sell control(s); several payouts render one button each and the player picks one. */
function sale(offer: SaleOffer, id: string, label = 'Sell copy'): Html {
  const protectedNote = offer.reasons.length ? `<p class="lk-team-note">Sale protected: ${text(offer.reasons.join(', '))}</p>` : '';
  if (offer.options.length < 2) {
    return `${kitItemShowcase(saleItems(offer), 'Sale value')}<div class="lk-team-actions">${button({ label, variant: 'danger', disabled: !!offer.reasons.length, attrs: `data-sell-creature="${id}"` })}</div>${protectedNote}`;
  }
  return `<p class="lk-eyebrow">Choose one payout</p><div class="lk-team-actions" role="group" aria-label="Choose one sale payout">${offer.options.map(option =>
    button({ label: `Sell for ${text(saleLabel(option))}`, variant: 'danger', disabled: !!offer.reasons.length, attrs: `data-sell-creature="${id}" data-sale-option="${option.id}" aria-label="Sell for ${escapeDialogText(saleLabel(option))}"` })).join('')}</div>${protectedNote}`;
}

/* ---------- Collection ---------- */

export function devourerCollection(account: Account, state: ReferenceTeamState): Html {
  const copies = account.capturedCharacters ?? [];
  const squad = equippedSquad(account);
  if (!copies.length) {
    return panel(`<p class="lk-team-lead">Defeat eligible enemies in Heaven, Abyss, Crownfall Treasury, Rosethorn Sanctuary or Passion of Crimson Roses to capture them.</p>
      <div class="lk-team-actions">${button({ label: 'Go to Play', variant: 'primary', attrs: 'data-page="gameplay"' })}</div>`, { title: 'No captured Elemental-Devourers yet' });
  }
  const list = copies.map((copy, index) => ({ copy, index }))
    .filter(({ copy }) => !state.element || getCreature(copy.creatureId).element === state.element)
    .sort(({ copy: a }, { copy: b }) => {
      const first = getCreature(a.creatureId), second = getCreature(b.creatureId);
      if (state.sort === 'level') return capturedProgress(b).level - capturedProgress(a).level || first.name.localeCompare(second.name);
      if (state.sort === 'element') return first.element.localeCompare(second.element) || first.name.localeCompare(second.name);
      return first.name.localeCompare(second.name);
    });
  const present = elements.filter(element => copies.some(copy => getCreature(copy.creatureId).element === element.id));
  const filters = segmented({ label: 'Filter captured Elemental-Devourers', options: [
    { label: 'All', attrs: 'data-team-element=""', selected: !state.element },
    ...present.map(element => ({ label: text(element.name), attrs: `data-team-element="${element.id}" data-accent="${element.id}"`, selected: state.element === element.id })),
  ] });
  const sort = (value: string, label: string) => `<option value="${value}"${state.sort === value ? ' selected' : ''}>${label}</option>`;
  const cards = list.map(({ copy, index }, position) => {
    const member = ownedCompanion(account, copy.instanceId);
    const creature = getCreature(copy.creatureId);
    const progress = capturedProgress(copy);
    const locked = characterProtection(account, copy.instanceId).locked;
    const slot = squad.indexOf(copy.instanceId);
    const offer = isSellableCreatureMode(creature.mode) ? creatureSaleOffer(account, copy.instanceId) : null;
    const search = `${member.name} ${creature.name} ${member.element} ${progress.tier + 1} ${progress.level} ${index + 1}`.toLowerCase();
    const quick = `quick-sale-${copy.instanceId}`;
    return `<li class="lk-team-cell lk-team-capture" style="--lk-i:${Math.min(position, 10)}" data-collection-item data-collection-search="${escapeDialogText(search)}">
      <button type="button" class="lk-team-card lk-frame" data-team-capture-detail="${copy.instanceId}" data-accent="${creature.element}" aria-label="Open ${text(member.name)}, copy ${index + 1}">
        <span class="lk-team-card-art" aria-hidden="true">${member.art}</span>${slot >= 0 ? `<span class="lk-team-card-tag">${slot === 0 ? 'Leader' : 'In squad'}</span>` : ''}
        <span class="lk-team-card-copy"><strong class="lk-team-card-name">${text(creature.name)}</strong>
          <span class="lk-team-card-meta"><span class="lk-team-stars" aria-hidden="true">${'★'.repeat(progress.tier + 1)}</span>Lv.${formatStat(progress.level)} · Copy ${index + 1}</span></span></button>
      <span class="lk-team-capture-actions">${button({ label: locked ? 'Locked' : 'Lock', variant: locked ? 'secondary' : 'quiet', attrs: `data-character-lock="${copy.instanceId}" data-lock-value="${!locked}" aria-pressed="${locked}" aria-label="${locked ? 'Unlock' : 'Lock'} ${escapeDialogText(creature.name)}, copy ${index + 1}"` })}
        ${offer ? `${button({ label: 'Sell', variant: 'quiet', attrs: `data-information="${quick}" aria-label="Quick sell ${escapeDialogText(creature.name)}, copy ${index + 1}"` })}${informationDialog(quick, `${member.name} · Copy ${index + 1}`, `<p>Sales are permanent.</p>${sale(offer, copy.instanceId, 'Sell')}`, 'Quick sell')}` : ''}</span>
      ${offer ? bulkSaleCopy(account, copy.instanceId) : ''}</li>`;
  }).join('');
  return `<div class="lk-team-collection" data-team-collection="creatures">
    <div class="lk-team-toolbar">${filters}
      <label class="lk-team-field"><span class="lk-eyebrow">Search</span><input class="lk-input" type="search" data-team-search value="${escapeDialogText(state.query ?? '')}" placeholder="Name, element, form or level" aria-label="Search captured Elemental-Devourers"></label>
      <label class="lk-team-field"><span class="lk-eyebrow">Sort</span><select class="lk-select" data-team-sort data-native-select aria-label="Sort captured Elemental-Devourers">${sort('level', 'Level')}${sort('name', 'Name')}${sort('element', 'Element')}</select></label>
      <span class="lk-team-count" data-collection-count data-collection-total="${list.length}">${list.length} shown</span></div>
    ${bulkSaleControls()}
    <ul class="lk-team-cards" aria-label="Captured Elemental-Devourers">${cards}</ul>
    <p class="lk-muted lk-team-empty" data-collection-empty${list.length ? ' hidden' : ''}>No Elemental-Devourers match. Clear the search or choose All.</p>
    <p id="character-lock-result" class="lk-team-result" role="status"></p></div>`;
}

/* ---------- One copy ---------- */

export type CaptureTab = 'overview' | 'upgrade-1' | 'sale';
export function isCaptureTab(value: unknown): value is CaptureTab {
  return value === 'overview' || value === 'upgrade-1' || value === 'sale';
}

const statLabel = (key: (typeof displayStatKeys)[number]): string => displayStatLabels[key];
const statValue = (stats: Stats, key: (typeof displayStatKeys)[number]): string => {
  const values = normalizeStats(stats);
  const unit = statDisplayUnit(key);
  return `${formatStat(unit === '%' ? values[key] * 100 : values[key])}${unit}`;
};

export function devourerDetail(account: Account, id: string, tab = 'overview'): { title: string; flavour: string; accent: string; body: Html } {
  if (!isCaptureTab(tab)) throw new Error('Unknown Elemental-Devourer area.');
  const copy = account.capturedCharacters?.find(entry => entry.instanceId === id);
  if (!copy) throw new Error('Choose an owned captured Elemental-Devourer.');
  const creature = getCreature(copy.creatureId);
  const member = ownedCompanion(account, id);
  const progress = capturedProgress(copy);
  const equipment = account.conduitEquipment?.[id];
  const kit = resolveCapturedFighter(copy, equipment, account.conduitUpgrades);
  const locked = characterProtection(account, id).locked;
  const inSquad = equippedSquad(account).includes(id);
  const index = (account.capturedCharacters ?? []).indexOf(copy) + 1;
  const cost = progress.level < capturedLevelCap ? capturedLevelCost(copy) : null;
  const lines = cost ? costLines(cost, account) : [];
  const canLevel = !!cost && lines.every(line => line.owned >= line.needed);
  const next = cost ? resolveCapturedFighter({ ...copy, level: progress.level + 1 }, equipment, account.conduitUpgrades).stats : null;
  const offer = isSellableCreatureMode(creature.mode) ? creatureSaleOffer(account, id) : null;
  const rarity = evolutionRarity(progress.tier + 1);
  const lore = `capture-lore-${id}`;
  const plate = `<div class="lk-team-plate lk-frame">
    <p class="lk-team-tags">${chip(text(member.element), { accent: creature.element, on: true })}${chip(`<span aria-label="${progress.tier + 1} stars">${'★'.repeat(progress.tier + 1)}</span>`)}<span class="lk-team-rarity" data-rarity="${rarity}">${rarity}</span>${chip('Fixed form · Cannot evolve')}</p>
    <div class="lk-team-growth">${bar({ value: progress.level, max: capturedLevelCap, ariaLabel: 'Level', label: `Level <b>${formatStat(progress.level)} / ${capturedLevelCap}</b>` })}</div>
    <p class="lk-team-note">Captured Elemental-Devourers cannot join Radiant squads. Their archived stats, skills and Conduits do not affect live battles.</p>
    <div class="lk-team-standing">${inSquad ? button({ label: 'Replace in squad', attrs: 'data-team-view="formation"' }) : chip('Holding only · Cannot join the squad')}
      ${button({ label: `${locked ? 'Unlock' : 'Lock'} copy`, variant: 'quiet', attrs: `data-character-lock="${id}" data-lock-value="${!locked}" aria-pressed="${locked}"` })}
      ${button({ label: 'Lore', variant: 'quiet', attrs: `data-information="${lore}"` })}${informationDialog(lore, creature.name, `<p>${creatureLore(creature)}</p>`, 'Lore')}</div>
    <p id="character-lock-result" class="lk-team-result" role="status"></p></div>`;
  const tabs = segmented({ label: 'Elemental-Devourer sections', attrs: 'data-capture-tabs', options: [
    ...([['overview', 'Archived'], ['upgrade-1', 'Level'], ['sale', 'Sale']] as const).map(([key, label]) => ({ label, attrs: `data-capture-tab="${key}" aria-controls="capture-panel-${key}"`, selected: tab === key })),
    { label: 'Conduits', attrs: 'data-open-loadout' },
  ] });
  const skills = (['skill1', 'skill2', 'ultimate'] as const).map(action => {
    const ability = kit.abilities[action];
    const label = action === 'skill1' ? 'Skill 1' : action === 'skill2' ? 'Skill 2' : 'Convergent Light';
    const unavailable = kit.unavailableActions?.includes(action);
    return `<article class="lk-team-ability lk-frame" data-archived-skill="${action}"><div class="lk-team-ability-copy"><p class="lk-eyebrow">${label} · Archived</p><h3 class="lk-team-ability-name">${text(unavailable ? label : ability.name)}</h3>
      <p class="lk-team-ability-text">${unavailable ? 'This slot was unavailable for this Elemental-Devourer.' : text(ability.description)}</p>
      ${unavailable ? '' : `<p class="lk-team-ability-cost">Former cost: ${shatterGauge.costs[action]} Elemental Gauge · ${ability.cooldown ? `${ability.cooldown}-turn cooldown` : 'No cooldown'}. Not usable in Radiant combat.</p>`}</div></article>`;
  }).join('');
  const archived = `<div id="capture-panel-overview" class="lk-team-panels" data-capture-panel="overview"${tab === 'overview' ? '' : ' hidden'}>
    ${panel(statRow(displayStatKeys.map(key => stat({ label: statLabel(key), value: statValue(kit.stats, key) })), 'aria-label="Archived stats"'), { title: 'Archived stats', aside: info({ label: 'Archived stats', body: '<p>Values include this copy’s equipped Conduits. They describe the retired combat rules and do not affect live battles.</p>' }) })}
    <div class="lk-team-kit">${skills}</div></div>`;
  const level = `<div id="capture-panel-upgrade-1" class="lk-team-panels" data-capture-panel="upgrade-1"${tab === 'upgrade-1' ? '' : ' hidden'}>${panel(cost && next
    ? `<p class="lk-team-step" aria-label="Level ${progress.level} to ${progress.level + 1}"><span>Lv. ${progress.level}</span><span class="lk-team-step-arrow" aria-hidden="true">→</span><b>Lv. ${progress.level + 1}</b></p>
      <dl class="lk-team-changes" aria-label="Archived stat changes">${displayStatKeys.map(key => {
        const before = normalizeStats(kit.stats)[key], after = normalizeStats(next)[key];
        return `<div><dt>${statLabel(key)}</dt><dd><span>${statValue(kit.stats, key)}</span><span aria-hidden="true">→</span><b${after > before ? ' data-tone="gain"' : after < before ? ' data-tone="loss"' : ''}>${statValue(next, key)}</b></dd></div>`;
      }).join('')}</dl>
      ${costList(lines)}
      <div class="lk-team-actions">${button({ label: 'Level up', variant: 'primary', disabled: !canLevel, attrs: `data-level-capture="${id}" data-expected-level="${progress.level}"` })}${button({ label: 'Max Level', attrs: `data-max-level="${id}"` })}</div>
      <p class="lk-team-reason">${canLevel ? '' : 'Insufficient resources.'}</p>
      <p class="lk-team-note">Leveling does not enable squad combat. Sale and evolution values depend on form, not level.</p>`
    : `<p class="lk-team-lead">Maximum level ${capturedLevelCap} reached.</p><div class="lk-team-actions">${button({ label: 'Max Level', disabled: true, attrs: `data-max-level="${id}"` })}</div>`,
  { title: 'Level up', aside: chip(`Lv. ${progress.level} / ${capturedLevelCap}`, { on: true }) })}</div>`;
  const selling = `<div id="capture-panel-sale" class="lk-team-panels" data-capture-panel="sale"${tab === 'sale' ? '' : ' hidden'}>${panel(offer
    ? `<p class="lk-team-lead">Sales are permanent. Prices depend on form, not level.</p>${sale(offer, id)}`
    : '<p class="lk-team-lead">This Elemental-Devourer cannot be sold or evolved.</p>', { title: offer ? 'Sell copy' : 'Fixed form' })}</div>`;
  return {
    title: creature.name, flavour: `Captured Elemental-Devourer · Copy ${index}`, accent: creature.element,
    body: `<div class="lk-team-detail" data-captured-copy="${id}">
      <div class="lk-team-hero"><div class="lk-team-figure" data-team-portrait><span class="lk-team-halo" aria-hidden="true"></span><span class="lk-team-portrait">${member.art}</span></div></div>
      <div class="lk-team-work">${plate}${tabs}<div class="lk-team-panel">${archived}${level}${selling}</div></div></div>`,
  };
}

/** Switches a copy's tab in place (no render), and tells `main.ts` which tab is open. */
export function bindCaptureTabs(host: HTMLElement, onSelect: (tab: CaptureTab) => void): void {
  const detail = host.querySelector<HTMLElement>('[data-captured-copy]');
  if (!detail) return;
  detail.querySelectorAll<HTMLButtonElement>('[data-capture-tab]').forEach(button => button.addEventListener('click', () => {
    const tab = button.dataset.captureTab;
    if (!isCaptureTab(tab)) throw new Error('Unknown Elemental-Devourer area.');
    detail.querySelectorAll<HTMLElement>('[data-capture-panel]').forEach(panel => { panel.hidden = panel.dataset.capturePanel !== tab; });
    detail.querySelectorAll<HTMLButtonElement>('[data-capture-tab]').forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
    onSelect(tab);
  }));
}
