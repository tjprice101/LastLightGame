import { conduits, getConduit, isConduitId, conduitEffect, conduitUpgradeCap, conduitUpgradeCost, conduitUpgradeCosts, conduitUpgradeRarityMultipliers, type Conduit, type ConduitId } from '../content/conduits';
import { upgradeConduit, conduitMaxLevelPlan, upgradeConduitToMaximum, type ConduitMaxLevelPlan, type Account } from '../game/account';
import { type ProfileStorage } from '../game/profile';
import { conduitIcon, conduitRarity } from './conduit-store';
import { conduitElement, omnicTheme } from './conduit-element';
import { mechanicalComponentIcon } from './mechanical-component-icon';
import { bar, button, info, panel, screen, segmented } from '../ui-kit/html';
import { uiIcon } from './ui-icon';
import { machineComponentRulesText } from '../content/mechanical-components';
import { gameConfirm } from './game-dialog';
import { presentReward } from './reward-screen';
import { conduitReward } from './conduit-presentation';
import { readableEffect } from './effect-copy';
import { conduitEffectHtml } from './effect-lines';
import { setShopHostLine, shopHost } from './shop-host';

const pageSize = 6;
interface CatalogState { query: string; rarity: string; status: string; sort: string; page: number }
type OwnedEntry = { id: ConduitId; copies: number; level: number };
const catalogStates = new WeakMap<HTMLElement, CatalogState>();
const boundCatalogs = new WeakSet<HTMLElement>();
const boundUpgrades = new WeakSet<HTMLButtonElement>();
const pendingUpgrades = new WeakSet<HTMLElement>();
const initialState = (): CatalogState => ({ query: '', rarity: '', status: '', sort: 'name', page: 0 });
const escapeAttribute = (value: string): string => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function catalogPage(entries: OwnedEntry[], components: number, selected: string | undefined, state: CatalogState): string {
  const filtered = entries.filter(entry => {
    const conduit = getConduit(entry.id);
    const cost = conduitUpgradeCost(conduit, entry.level);
    return conduit.name.toLowerCase().includes(state.query.trim().toLowerCase())
      && (!state.rarity || conduit.rarity === state.rarity)
      && (!state.status || (state.status === 'maximum' ? cost === null
        : state.status === 'available' ? cost !== null && components >= cost : cost !== null));
  }).sort((a, b) => {
    const first = getConduit(a.id), second = getConduit(b.id);
    const rarities = ['Common', 'Rare', 'Legendary', 'Omnic', 'Calamitic'];
    const delta = state.sort === 'rarity' ? rarities.indexOf(second.rarity) - rarities.indexOf(first.rarity)
      : state.sort === 'level' ? b.level - a.level : 0;
    return delta || first.name.localeCompare(second.name) || a.id.localeCompare(b.id);
  });
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  state.page = Math.max(0, Math.min(state.page, pages - 1));
  const start = state.page * pageSize;
  return `<div class="lk-upgrade-rows" data-upgrade-rows aria-label="Owned Conduits to upgrade">${filtered.slice(start, start + pageSize).map(entry => {
    const conduit = getConduit(entry.id);
    return `<button type="button" class="lk-upgrade-row lk-frame" ${omnicTheme(entry.id)} aria-pressed="${entry.id === selected}" data-select-upgrade-conduit="${entry.id}"><span class="lk-upgrade-thumb" data-upgrade-thumb>${conduitIcon(entry.id, entry.level)}</span><span class="lk-upgrade-row-copy"><b>${conduit.name}</b><small>${conduit.rarity} · +${entry.level} / ${conduitUpgradeCap}</small>${conduitElement(entry.id)}<small>Owned ${entry.copies}</small></span></button>`;
  }).join('') || '<p class="lk-muted lk-upgrade-none">No matching owned Conduits. Adjust your filters.</p>'}</div>
    <nav class="lk-upgrade-pages" data-upgrade-pages aria-label="Owned Conduit pages">${button({ label: 'Previous', attrs: `data-upgrade-page="-1" aria-label="Previous owned Conduit page"`, disabled: state.page === 0 })}<span data-upgrade-page-status role="status">${filtered.length ? `${start + 1}–${Math.min(start + pageSize, filtered.length)} of ${filtered.length}` : '0 of 0'} · Page ${state.page + 1} / ${pages}</span>${button({ label: 'Next', attrs: `data-upgrade-page="1" aria-label="Next owned Conduit page"`, disabled: state.page + 1 === pages })}</nav>`;
}

function ownedEntries(account: Account | null): OwnedEntry[] {
  return conduits.filter(conduit => (account?.conduits?.[conduit.id] ?? 0) > 0)
    .map(conduit => ({ id: conduit.id, copies: account!.conduits![conduit.id]!, level: account?.conduitUpgrades?.[conduit.id] ?? 0 }));
}

/** One upgrade level's exact effect as labelled lines (D-501). */
function upgradeStatEffect(id: ConduitId, level: number): string {
  return conduitEffectHtml(id, level, { compact: true });
}

export function conduitUpgradeMenu(account: Account | null, selected?: string, arrive = false): string {
  return screen({ page: 'conduit-upgrade', title: 'Conduit Upgrade', flavour: 'Tune your Conduits with salvaged parts.', arrive,
    actions: button({ label: 'Conduit Store', variant: 'quiet', attrs: 'data-page="conduit-store"' }),
    body: renderConduitUpgradeMenu(account, selected, initialState()) });
}

const rarityOptions = ['Common', 'Rare', 'Legendary', 'Omnic', 'Calamitic'] as const;
const statusOptions = [['', 'All'], ['available', 'Can upgrade'], ['unfinished', 'Below maximum'], ['maximum', 'Maximum +5']] as const;

function upgradeDetail(account: Account, choice: Conduit): string {
  const level = account.conduitUpgrades?.[choice.id] ?? 0;
  const cost = conduitUpgradeCost(choice, level);
  const components = account.mechanicalComponents ?? 0;
  const affordable = cost !== null && components >= cost;
  const maximum = conduitMaxLevelPlan(account, choice.id);
  return panel(`${shopHost('edda')}
    <div class="lk-upgrade-identity"><span class="lk-upgrade-hero" data-upgrade-hero>${conduitIcon(choice.id, level)}</span>
      <div><h2 class="lk-upgrade-name">${choice.name}</h2><p class="lk-upgrade-meta">${conduitRarity(choice.id)} · Upgrade +${level} / ${conduitUpgradeCap} · Owned ${account.conduits?.[choice.id] ?? 0}</p></div></div>
    <section class="lk-upgrade-values" data-upgrade-values><div><p class="lk-eyebrow">Current · +${level}</p>${upgradeStatEffect(choice.id, level)}</div><span class="lk-upgrade-arrow" aria-hidden="true">→</span><div>${cost !== null ? `<p class="lk-eyebrow">Next · +${level + 1}</p>${upgradeStatEffect(choice.id, level + 1)}` : '<p class="lk-eyebrow">Maximum · +5</p><p>Maximum upgrade reached.</p>'}</div></section>
    <details class="lk-upgrade-ladder"><summary>Effect at every upgrade</summary><ol class="lk-upgrade-steps" data-upgrade-steps>${Array.from({ length: conduitUpgradeCap + 1 }, (_, upgrade) => `<li${upgrade === level ? ' aria-current="step"' : ''}><small>+${upgrade}${upgrade === level ? ' · Current' : ''}</small>${upgradeStatEffect(choice.id, upgrade)}</li>`).join('')}</ol></details>
    <section class="lk-upgrade-resources" data-upgrade-resources>
      <div class="lk-upgrade-balance">${mechanicalComponentIcon()}<p><strong id="mechanical-components-balance">${components.toLocaleString('en-US')}</strong> Broken Mechanical Components</p></div>
      ${cost === null ? '<p class="lk-upgrade-cost">Maximum upgrade reached.</p>' : bar({ value: Math.min(components, cost), max: cost, ariaLabel: 'Components towards upgrade', label: `Next upgrade <b>${Math.min(components, cost).toLocaleString('en-US')} / ${cost.toLocaleString('en-US')}</b>` })}
      <div class="lk-upgrade-actions">
        ${button({ label: cost === null ? 'Maximum upgrade +5' : `Upgrade to +${level + 1} · ${cost} components`, variant: 'primary', disabled: !affordable, attrs: `data-upgrade-conduit="${choice.id}" data-expected-upgrade="${level}"` })}
        ${button({ label: `Max Level${maximum.targetLevel > level ? ` · +${maximum.targetLevel} · ${maximum.cost} components` : ''}`, disabled: maximum.targetLevel <= level, attrs: `data-upgrade-conduit="${choice.id}" data-max-conduit data-expected-upgrade="${level}" data-target-upgrade="${maximum.targetLevel}" data-total-cost="${maximum.cost}"` })}
      </div>
      ${cost !== null && !affordable ? '<p class="lk-upgrade-short" data-tone="loss">Not enough Broken Mechanical Components.</p>' : ''}
      ${button({ label: 'Earn components in Machines', variant: 'quiet', attrs: 'data-page="gameplay" data-machine-activity' })}
    </section>`, { attrs: `data-upgrade-card="${choice.id}"` });
}

function renderConduitUpgradeMenu(account: Account | null, selected: string | undefined, state: CatalogState): string {
  const owned = conduits.filter((conduit) => (account?.conduits?.[conduit.id] ?? 0) > 0);
  const choice = owned.find(entry => entry.id === selected) ?? owned[0];
  const entries = ownedEntries(account);
  const costInformation = Object.entries(conduitUpgradeRarityMultipliers).map(([rarity, multiplier]) =>
    `<p>${rarity}: ${conduitUpgradeCosts.map((cost) => cost * multiplier).join(' / ')} components for +1 through +5.</p>`).join('')
    + '<p>Max Level previews the highest affordable upgrade and its total cost.</p>';
  const list = panel(`<div class="lk-upgrade-tools"><label class="lk-upgrade-field"><span class="lk-eyebrow">Search</span><input class="lk-input" type="search" data-upgrade-search placeholder="Conduit name" aria-label="Search owned Conduits" value="${escapeAttribute(state.query)}"></label>
      <label class="lk-upgrade-field"><span class="lk-eyebrow">Sort</span><select class="lk-select" data-upgrade-sort data-native-select aria-label="Sort owned Conduits">${[['name', 'Name A–Z'], ['rarity', 'Rarity highest'], ['level', 'Upgrade highest']].map(([value, label]) => `<option value="${value}" ${state.sort === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
    <div class="lk-upgrade-filters">
      ${segmented({ label: 'Filter owned Conduits by rarity', options: [['', 'All'], ...rarityOptions.map(rarity => [rarity, rarity])].map(([value, label]) => ({ label, attrs: `data-upgrade-rarity-chip="${value}"`, selected: state.rarity === value })) })}
      <select hidden data-native-select data-upgrade-rarity aria-label="Rarity"><option value="">All rarities</option>${rarityOptions.map(rarity => `<option ${state.rarity === rarity ? 'selected' : ''}>${rarity}</option>`).join('')}</select>
      ${segmented({ label: 'Filter owned Conduits by upgrade status', options: statusOptions.map(([value, label]) => ({ label, attrs: `data-upgrade-status-chip="${value}"`, selected: state.status === value })) })}
      <select hidden data-native-select data-upgrade-status aria-label="Status">${statusOptions.map(([value, label]) => `<option value="${value}" ${state.status === value ? 'selected' : ''}>${value ? label : 'All statuses'}</option>`).join('')}</select></div>
    <div class="lk-upgrade-catalog" data-upgrade-catalog>${catalogPage(entries, account?.mechanicalComponents ?? 0, choice?.id, state)}</div>`,
  { title: 'Owned', aside: `<span data-upgrade-owned-count>${owned.length}</span>`, glyph: uiIcon('weapon'), attrs: 'data-upgrade-list' });
  const detail = account && choice ? upgradeDetail(account, choice)
    : panel(`${shopHost('edda')}<p ${account ? '' : 'role="alert"'}>${account ? 'No owned Conduits to upgrade.' : 'Conduit upgrades unavailable. Resolve the save error.'}</p>${button({ label: 'Open Conduit Store', variant: 'primary', attrs: 'data-page="conduit-store"' })}`, { attrs: 'data-upgrade-empty' });
  return `<div class="lk-upgrade" data-upgrade-root data-upgrade-owned="${escapeAttribute(JSON.stringify(entries))}" data-upgrade-components="${account?.mechanicalComponents ?? 0}">
    <p id="conduit-upgrade-result" class="lk-upgrade-result" role="status" tabindex="-1"></p>
    <div class="lk-upgrade-layout">${list}<div class="lk-upgrade-side">${detail}
      <div class="lk-upgrade-links">${info({ label: 'Conduit upgrades', body: `<p>Upgrades apply account-wide, up to +5. No copies consumed.</p><p>Each rank multiplies every Radiant effect value by 1 + 0.1 × rank; +5 gives 1.5×. Fixed caps (such as 80% pierce and 60% Defense enhancement) do not scale.</p><p class="lk-eyebrow">Component costs</p>${costInformation}<p>${machineComponentRulesText}</p><p>Upgrade changes apply to the next run.</p>` })}<span class="lk-upgrade-link-label">Upgrade rules and costs</span></div></div></div>
  </div>`;
}

export function bindConduitUpgrades(host: HTMLElement, storage: ProfileStorage,
  refresh: (account: Account) => void, reportError: (message: string) => void,
  performUpgrade?: (id: ConduitId, level: number) => Promise<Account>,
  performMaximum?: (expected: ConduitMaxLevelPlan) => Promise<Account>): void {
  bindUpgradeCatalog(host);
  host.querySelectorAll<HTMLButtonElement>('[data-upgrade-conduit]').forEach((button) => {
    if (boundUpgrades.has(button)) return;
    boundUpgrades.add(button);
    button.addEventListener('click', async () => {
      if (button.disabled || pendingUpgrades.has(host)) return;
      pendingUpgrades.add(host);
      let saved = false;
      try {
        const id = button.dataset.upgradeConduit;
        if (!isConduitId(id)) throw new Error('Unknown Conduit.');
        const level = Number(button.dataset.expectedUpgrade);
        const conduit = getConduit(id);
        const maximum = button.dataset.maxConduit !== undefined;
        const targetLevel = maximum ? Number(button.dataset.targetUpgrade) : level + 1;
        const cost = maximum ? Number(button.dataset.totalCost) : conduitUpgradeCost(conduit, level);
        if (cost === null) throw new Error('This Conduit is already fully upgraded.');
        if (!Number.isSafeInteger(cost) || cost <= 0 || !Number.isInteger(targetLevel) || targetLevel <= level || targetLevel > conduitUpgradeCap) throw new Error('Invalid Conduit upgrade preview.');
        if (!await gameConfirm(`Spend ${cost} Broken Mechanical Components to upgrade ${conduit.name} from +${level} to +${targetLevel} account-wide? Current: ${readableEffect(conduitEffect(conduit, level)).replace(/\.$/, '')}. ${maximum ? 'Target' : 'Next'}: ${readableEffect(conduitEffect(conduit, targetLevel)).replace(/\.$/, '')}. No copies or other currency are spent.${maximum ? ' This is the highest affordable level, up to +5.' : ''}`, { title: maximum ? 'Max Level Conduit' : 'Upgrade Conduit', confirmLabel: maximum ? 'Max Level' : 'Upgrade' })) {
          setShopHostLine(host, 'edda', 'cancel');
          return;
        }
        const plan: ConduitMaxLevelPlan = { id, currentLevel: level, targetLevel, cost };
        if (maximum && performUpgrade && !performMaximum) throw new Error('Online Conduit Max Level is unavailable.');
        const account = maximum
          ? performMaximum ? await performMaximum(plan) : upgradeConduitToMaximum(storage, plan)
          : performUpgrade ? await performUpgrade(id, level) : upgradeConduit(storage, id, level);
        saved = true;
        refresh(account);
        setShopHostLine(host, 'edda', 'saved');
        const status = host.querySelector<HTMLElement>('#conduit-upgrade-result');
        if (!status) throw new Error('Conduit upgrade status is missing.');
        status.textContent = `${conduit.name} upgraded to +${targetLevel}. ${cost} Broken Mechanical Components spent. Applies account-wide to new runs.`;
        await presentReward(conduitReward(id, account, 'Conduit upgraded', `${cost} Broken Mechanical Components spent`));
        const next = host.querySelector<HTMLButtonElement>(`[data-upgrade-conduit="${id}"]${maximum ? '[data-max-conduit]' : ':not([data-max-conduit])'}`);
        if (next && !next.disabled) next.focus({ preventScroll: true });
        else status.focus({ preventScroll: true });
      } catch (error) {
        console.error('Conduit upgrade rejected', error);
        reportError(`${saved ? 'Conduit upgrade is saved, but its presentation could not complete.' : 'Conduit upgrade was not completed.'} ${error instanceof Error ? error.message : String(error)}`);
      } finally { pendingUpgrades.delete(host); }
    });
  });
}

export function updateConduitUpgradeMenu(host: HTMLElement, account: Account | null, selected?: string): void {
  const current = host.querySelector<HTMLElement>('[data-upgrade-root]');
  if (!current) throw new Error('Conduit Upgrade is missing.');
  const template = document.createElement('template');
  const state = catalogStates.get(current) ?? initialState();
  catalogStates.set(current, state);
  template.innerHTML = renderConduitUpgradeMenu(account, selected ?? current.querySelector<HTMLElement>('[data-upgrade-card]')?.dataset.upgradeCard, state);
  const next = template.content;
  const nextScreen = next.querySelector<HTMLElement>('[data-upgrade-root]')!;
  current.dataset.upgradeOwned = nextScreen.dataset.upgradeOwned;
  current.dataset.upgradeComponents = nextScreen.dataset.upgradeComponents;
  const chosen = next.querySelector<HTMLElement>('[data-upgrade-card]')?.dataset.upgradeCard;
  const heading = current.querySelector('[data-upgrade-owned-count]');
  if (heading) heading.textContent = String(ownedEntries(account).length);
  updateCatalog(current, chosen, state);
  const panel = current.querySelector<HTMLElement>('[data-upgrade-card], [data-upgrade-empty]');
  const updated = next.querySelector<HTMLElement>('[data-upgrade-card], [data-upgrade-empty]');
  if (!panel || !updated) throw new Error('Conduit Upgrade panels are missing.');
  const resource = panel.querySelector('[data-upgrade-resources]');
  const earnComponents = resource?.querySelector('[data-machine-activity]');
  const active = document.activeElement;
  const focusedAction = active instanceof HTMLElement && panel.contains(active)
    ? active.hasAttribute('data-max-conduit') ? 'maximum' : active.hasAttribute('data-upgrade-conduit') ? 'upgrade' : active.hasAttribute('data-machine-activity') ? 'earn' : undefined
    : undefined;
  if (updated.dataset.upgradeCard) panel.dataset.upgradeCard = updated.dataset.upgradeCard;
  else delete panel.dataset.upgradeCard;
  if (updated.hasAttribute('data-upgrade-empty')) panel.setAttribute('data-upgrade-empty', '');
  else panel.removeAttribute('data-upgrade-empty');
  panel.replaceChildren(...Array.from(updated.childNodes));
  const nextResource = panel.querySelector('[data-upgrade-resources]');
  if (resource && nextResource) {
    resource.replaceChildren(...Array.from(nextResource.childNodes));
    nextResource.replaceWith(resource);
    if (earnComponents) resource.querySelector('[data-machine-activity]')?.replaceWith(earnComponents);
  }
  if (focusedAction) {
    const target = panel.querySelector<HTMLButtonElement>(focusedAction === 'maximum' ? '[data-max-conduit]' : focusedAction === 'upgrade' ? '[data-upgrade-conduit]:not([data-max-conduit])' : '[data-machine-activity]');
    if (target && !target.disabled) target.focus({ preventScroll: true });
    else current.querySelector<HTMLElement>('#conduit-upgrade-result')?.focus({ preventScroll: true });
  }
}

function updateCatalog(screen: HTMLElement, selected: string | undefined, state: CatalogState): void {
  const catalog = screen.querySelector<HTMLElement>('[data-upgrade-catalog]');
  if (!catalog) throw new Error('Conduit Upgrade catalog is missing.');
  const template = document.createElement('template');
  template.innerHTML = catalogPage(JSON.parse(screen.dataset.upgradeOwned ?? '[]') as OwnedEntry[],
    Number(screen.dataset.upgradeComponents ?? 0), selected, state);
  const grid = catalog.querySelector('[data-upgrade-rows]')!;
  const nextGrid = template.content.querySelector('[data-upgrade-rows]')!;
  const existing = new Map(Array.from(grid.querySelectorAll<HTMLElement>('[data-select-upgrade-conduit]'))
    .map(card => [card.dataset.selectUpgradeConduit, card]));
  const active = document.activeElement;
  const nodes = Array.from(nextGrid.childNodes).map(node => {
    if (!(node instanceof HTMLElement)) return node;
    const card = existing.get(node.dataset.selectUpgradeConduit);
    if (!card) return node;
    card.setAttribute('aria-pressed', node.getAttribute('aria-pressed') ?? 'false');
    if (card.querySelector('.conduit-icon-frame')?.getAttribute('data-conduit-upgrade')
      !== node.querySelector('.conduit-icon-frame')?.getAttribute('data-conduit-upgrade')) {
      card.querySelector('[data-upgrade-thumb]')?.replaceChildren(...Array.from(node.querySelector('[data-upgrade-thumb]')!.childNodes));
    }
    card.querySelectorAll('small').forEach((small, index) => { small.textContent = node.querySelectorAll('small')[index]?.textContent ?? ''; });
    return card;
  });
  grid.replaceChildren(...nodes);
  if (active instanceof HTMLElement && grid.contains(active)) active.focus({ preventScroll: true });
  else if (active instanceof HTMLElement && [...existing.values()].includes(active)) {
    screen.querySelector<HTMLElement>('[data-upgrade-search]')?.focus({ preventScroll: true });
  }
  const pagination = catalog.querySelector('[data-upgrade-pages]')!;
  const nextPagination = template.content.querySelector('[data-upgrade-pages]')!;
  pagination.querySelector('[data-upgrade-page-status]')!.textContent = nextPagination.querySelector('[data-upgrade-page-status]')!.textContent;
  pagination.querySelectorAll<HTMLButtonElement>('button').forEach((button, index) => {
    button.disabled = nextPagination.querySelectorAll<HTMLButtonElement>('button')[index].disabled;
  });
}

function bindUpgradeCatalog(host: HTMLElement): void {
  const screen = host.querySelector<HTMLElement>('[data-upgrade-root]');
  if (!screen || boundCatalogs.has(screen)) return;
  boundCatalogs.add(screen);
  const state = catalogStates.get(screen) ?? initialState();
  catalogStates.set(screen, state);
  const refreshCatalog = () => {
    screen.querySelectorAll<HTMLButtonElement>('[data-upgrade-rarity-chip], [data-upgrade-status-chip]').forEach(button => {
      const rarity = button.dataset.upgradeRarityChip;
      button.setAttribute('aria-pressed', String(rarity !== undefined ? state.rarity === rarity : state.status === button.dataset.upgradeStatusChip));
    });
    updateCatalog(screen, screen.querySelector<HTMLElement>('[data-upgrade-card]')?.dataset.upgradeCard, state);
  };
  screen.querySelector<HTMLInputElement>('[data-upgrade-search]')?.addEventListener('input', event => {
    state.query = (event.currentTarget as HTMLInputElement).value;
    state.page = 0;
    refreshCatalog();
  });
  for (const [selector, key] of [['[data-upgrade-rarity]', 'rarity'], ['[data-upgrade-status]', 'status'], ['[data-upgrade-sort]', 'sort']] as const) {
    screen.querySelector<HTMLSelectElement>(selector)?.addEventListener('change', event => {
      state[key] = (event.currentTarget as HTMLSelectElement).value;
      state.page = 0;
      refreshCatalog();
    });
  }
  screen.querySelectorAll<HTMLButtonElement>('[data-upgrade-rarity-chip], [data-upgrade-status-chip]').forEach(button => button.addEventListener('click', () => {
    const rarity = button.dataset.upgradeRarityChip;
    const control = screen.querySelector<HTMLSelectElement>(rarity !== undefined ? '[data-upgrade-rarity]' : '[data-upgrade-status]')!;
    control.value = rarity ?? button.dataset.upgradeStatusChip ?? '';
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }));
  screen.querySelectorAll<HTMLButtonElement>('[data-upgrade-page]').forEach(button => button.addEventListener('click', () => {
    if (button.disabled) return;
    state.page += Number(button.dataset.upgradePage);
    refreshCatalog();
  }));
}
