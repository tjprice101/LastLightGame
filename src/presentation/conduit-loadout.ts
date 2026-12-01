import { morphElement } from './dom-morph';
import { conduitConfigurationsPanel } from './saved-loadouts';
import { conduits, conduitEffect, conduitEquipReason, conduitSlotCount, conduitUpgradeCap, getConduit, isConduitId, type Conduit, type ConduitId, type ConduitSlots } from '../content/conduits';
import { radiantGearAmount, type RadiantGear } from '../content/conduit-effects';
import { radiantConduitDescription, radiantConduitEffectLines, radiantSummedConduitEffects } from '../content/conduit-effect-text';
import { isRadiantMaster, radiantMasterEffect, radiantMasterUnavailable, radiantNoMasterEffect } from './master-text';
import { getStarter, isStarterId } from '../content/starters';
import { getElement, type ElementId } from '../content/activities';
import { artifactSlots } from '../content/progression';
import { getMasterConduit, isMasterConduitId, masterConduits } from '../content/master-conduits';
import { equippedSquad, type Account } from '../game/account';
import { getCreature } from '../content/creatures';
import { conduitIcon, conduitLore } from './conduit-store';
import { conduitElement, omnicTheme } from './conduit-element';
import { masterConduitIcon } from './master-conduits';
import { escapeDialogText, gameChoose } from './game-dialog';
import { plainEffect, readableEffect } from './effect-copy';
import { conduitEffectHtml, effectLinesHtml, masterEffectHtml, splitEffectLine } from './effect-lines';
import { rarityFeedback } from './rarity-feedback';
import { isRarity } from '../content/rarity';
import { catalogInformation } from './information-layout';
import { informationDialog } from './information';
import { button, panel, segmented } from '../ui-kit/html';
import { motionAllowed } from '../ui-kit/motion';
import { uiIcon } from './ui-icon';

const rarityOrder = ['Common', 'Rare', 'Legendary', 'Omnic', 'Calamitic'] as const;
type RarityFilter = '' | (typeof rarityOrder)[number];
type EquipmentFilter = 'all' | 'equipped' | 'unequipped';
export type ConduitLoadoutSort = 'rarity' | 'level' | 'name' | 'ready';
export interface ConduitLoadoutChange { owner: string; slot: number; conduit: ConduitId | null; fromSlot?: number }
const sortLabels: Record<ConduitLoadoutSort, string> = { rarity: 'Rarity (highest first)', level: 'Upgrade level (highest first)', name: 'Name (A–Z)', ready: 'Ready to equip first' };

/** Transient, in-memory Conduit page state; never saved to the account. */
export interface ConduitLoadoutView {
  query: string;
  rarity: RarityFilter;
  equipment: EquipmentFilter;
  sort: ConduitLoadoutSort;
  target: { owner: string; slot: number; signature: string } | null;
  /** What the selection panel shows: a Conduit picked in the strip, or the Master. Null shows the target slot. */
  selected: { owner: string; kind: 'conduit' | 'master'; id: string } | null;
}
const initialView = (): ConduitLoadoutView => ({ query: '', rarity: '', equipment: 'all', sort: 'rarity', target: null, selected: null });
let view = initialView();

export function conduitLoadoutView(): Readonly<ConduitLoadoutView> {
  return { ...view, target: view.target ? { ...view.target } : null, selected: view.selected ? { ...view.selected } : null };
}

/** Clears transient filter/sort/target state, e.g. when returning to the title screen. */
export function resetConduitLoadoutView(): void {
  view = initialView();
}

/** Concise Radiant summary of a Conduit at an upgrade rank: each exact combat effect, separated by " · ". */
export function conduitBuffLine(conduit: Conduit, level = 0): string {
  return radiantConduitEffectLines(conduit.id, level).map(line => line.replace(/\.$/, '')).join(' · ');
}
/** Full Conduit Ability text at the displayed upgrade level, including conditional mechanics. */
export function conduitRuleText(conduit: Conduit, level = 0): string {
  return readableEffect(conduitEffect(conduit, level));
}

export function conduitMatchesSearch(conduit: Conduit, query: string): boolean {
  const element = conduit.element ? getElement(conduit.element) : null;
  const text = [conduit.name, conduit.id, conduit.rarity, conduit.power, conduitEffect(conduit),
    conduit.lore, conduitBuffLine(conduit), element?.name,
    element ? '' : 'Any element'].join(' ').toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every(term => text.includes(term));
}

/** The latest render's data per owner, so the selection panel can be redrawn on a click without the account. */
interface LoadoutContext { owner: string; element: ElementId; slots: ConduitSlots; account: Account | null }
const contexts = new Map<string, LoadoutContext>();

function rowLevel(row: HTMLElement): number { return Number(row.dataset.loadoutLevel ?? 0); }
function rowRarity(row: HTMLElement): number { return rarityOrder.indexOf((row.dataset.loadoutRarity ?? 'Common') as (typeof rarityOrder)[number]); }
function rowReason(row: HTMLElement, target: number): string { return target < 0 ? 'All slots full' : (row.dataset.loadoutReasons ?? '').split('|')[target] ?? ''; }

function compareRows(sort: ConduitLoadoutSort, target: number, a: HTMLElement, b: HTMLElement): number {
  const catalog = Number(a.dataset.loadoutOrder) - Number(b.dataset.loadoutOrder);
  const name = (a.dataset.loadoutName ?? '').localeCompare(b.dataset.loadoutName ?? '');
  if (sort === 'name') return name || catalog;
  if (sort === 'level') return rowLevel(b) - rowLevel(a) || rowRarity(b) - rowRarity(a) || name || catalog;
  if (sort === 'ready') {
    const ready = (row: HTMLElement) => row.hasAttribute('data-equipped') ? 2 : rowReason(row, target) ? 1 : 0;
    return ready(a) - ready(b) || rowRarity(b) - rowRarity(a) || name || catalog;
  }
  return rowRarity(b) - rowRarity(a) || rowLevel(b) - rowLevel(a) || name || catalog;
}

/** The slot Equip aims at: the chosen slot while the loadout is unchanged, else the first empty one (-1 when full). */
function currentTarget(owner: string, signature: string, firstEmpty: number): number {
  return view.target && view.target.owner === owner && view.target.signature === signature ? view.target.slot : firstEmpty;
}

/** Same rules as Radiant gear validation, with the element named so players see why a slot is refused. */
function equipReason(conduit: Conduit, element: ElementId, slots: ConduitSlots, slot: number): string | null {
  const reason = conduitEquipReason(conduit, element, slots, slot);
  return reason === 'Element mismatch' && conduit.element ? `Requires ${getElement(conduit.element).name}` : reason;
}

/**
 * The selection panel (D-501): whatever is selected (a slot, a Conduit picked in the strip, or the Master) with its
 * labelled effect and its actions. Every action keeps the hook attributes `main.ts` binds.
 */
function selectionPanel(context: LoadoutContext, target: number, selected: ConduitLoadoutView['selected']): string {
  const { owner, element, slots, account } = context;
  const locked = !account;
  if (selected?.kind === 'master' && isStarterId(owner)) {
    const current = account?.masterEquipment?.[owner] ?? null;
    const entry = current ? getMasterConduit(current) : null;
    return `<div class="lk-gear-pick-head"><span class="lk-gear-pick-art" aria-hidden="true">${current ? masterConduitIcon(current) : 'M'}</span>
      <span class="lk-gear-pick-title"><span class="lk-eyebrow">Master slot</span><strong>${entry ? entry.name : 'No Master equipped'}</strong>
      <small class="lk-gear-pick-meta">${entry ? 'Omnic Master · Always active' : `Equinox attunement without a Master`}</small></span></div>
      <div class="lk-gear-pick-effect">${entry ? isRadiantMaster(entry.id) ? masterEffectHtml(entry.id, { compact: true }) : `<p class="lk-muted">${radiantMasterUnavailable}</p>`
        : effectLinesHtml([splitEffectLine(radiantNoMasterEffect.replace(/^No Master: /, ''))], { compact: true })}</div>
      ${entry ? `<div class="lk-gear-pick-actions">${button({ label: 'Details', variant: 'quiet', attrs: `data-loadout-master-rule="${entry.id}" aria-label="${escapeDialogText(entry.name)} rule details"` })}</div>` : ''}`;
  }
  const picked = selected?.kind === 'conduit' && isConduitId(selected.id) && (account?.conduits?.[selected.id] ?? 0) > 0 ? selected.id : null;
  const id = picked ?? (target >= 0 ? slots[target] : null);
  if (!id) {
    return `<div class="lk-gear-pick-head"><span class="lk-gear-pick-art lk-gear-pick-empty" aria-hidden="true">+</span>
      <span class="lk-gear-pick-title"><span class="lk-eyebrow">${target < 0 ? 'All slots full' : `Slot ${target + 1}`}</span><strong>${target < 0 ? 'Select a slot to replace' : 'Empty slot'}</strong></span></div>
      <p class="lk-gear-pick-hint">${target < 0 ? 'Choose a slot above, then a Conduit in the strip below.' : 'Choose a Conduit in the strip below, or drag one onto a slot.'}</p>`;
  }
  const conduit = getConduit(id);
  const level = account?.conduitUpgrades?.[id] ?? 0;
  const equippedSlot = slots.indexOf(id);
  const where = equippedSlot >= 0 ? `Slot ${equippedSlot + 1}` : 'Not equipped';
  const head = `<div class="lk-gear-pick-head"><span class="lk-gear-pick-art" aria-hidden="true">${conduitIcon(id, level)}</span>
    <span class="lk-gear-pick-title"><span class="lk-eyebrow">${where}</span><strong>${conduit.name}</strong>
    <small class="lk-gear-pick-meta">${conduit.rarity} · +${level} / ${conduitUpgradeCap}${conduitElement(id)}</small></span></div>
    <div class="lk-gear-pick-effect">${conduitEffectHtml(id, level, { compact: true })}</div>`;
  const details = button({ label: 'Details', variant: 'quiet', attrs: `data-loadout-rule="${id}" data-loadout-detail-level="${level}" aria-label="${conduit.name} details"` });
  const upgrade = button({ label: 'Upgrade', variant: 'quiet', attrs: `data-page="conduit-upgrade" data-upgrade-target="${id}"` });
  if (equippedSlot >= 0) {
    return `${head}<div class="lk-gear-pick-actions" data-loadout-actions-for="${equippedSlot}">${details}
      ${button({ label: 'Move', variant: 'quiet', disabled: locked, attrs: `data-loadout-move="${equippedSlot}" aria-label="Move or swap ${conduit.name}"` })}${upgrade}
      ${button({ label: 'Remove', variant: 'quiet', disabled: locked, attrs: `data-loadout-unequip="${equippedSlot}" data-loadout-owner="${owner}"` })}</div>`;
  }
  const reason = target < 0 ? 'All slots full' : equipReason(conduit, element, slots, target) ?? '';
  const replacing = target >= 0 && slots[target] ? getConduit(slots[target]!).name : '';
  const verb = replacing ? 'Replace' : 'Equip';
  return `${head}<p class="lk-gear-pick-reason" data-loadout-reason${reason ? '' : ' hidden'}>${reason}</p>
    <div class="lk-gear-pick-actions">${button({ label: verb, variant: 'primary', disabled: !!reason || locked,
      attrs: `data-loadout-equip="${id}" data-loadout-owner="${owner}" data-loadout-target="${target}"${locked ? ' data-loadout-locked' : ''} aria-label="${verb} ${conduit.name}${target >= 0 ? ` in slot ${target + 1}${replacing ? `, replacing ${replacing}` : ''}` : ''}"` })}${details}${upgrade}</div>`;
}

function panelKey(loadout: HTMLElement, target: number): string {
  const selected = view.selected?.owner === loadout.dataset.characterEquipment ? view.selected : null;
  return `${loadout.dataset.loadoutSignature}|${target}|${selected ? `${selected.kind}:${selected.id}` : ''}`;
}

function applyTarget(loadout: HTMLElement): void {
  const owner = loadout.dataset.characterEquipment ?? '';
  const signature = loadout.dataset.loadoutSignature ?? '';
  const target = currentTarget(owner, signature, Number(loadout.dataset.loadoutFirstEmpty ?? -1));
  const slotCard = target >= 0 ? loadout.querySelector<HTMLElement>(`[data-loadout-slot="${target}"]`) : null;
  const filledName = slotCard?.dataset.loadoutSlotName;
  const selected = view.selected?.owner === owner ? view.selected : null;
  loadout.querySelectorAll<HTMLElement>('[data-loadout-slot]').forEach((card) => card.toggleAttribute('data-target', card === slotCard));
  loadout.querySelectorAll<HTMLButtonElement>('[data-loadout-select-slot]').forEach((control) => control.setAttribute('aria-pressed', String(!selected && Number(control.dataset.loadoutSelectSlot) === target)));
  loadout.querySelector('[data-loadout-master-pick]')?.setAttribute('aria-pressed', String(selected?.kind === 'master'));
  loadout.querySelectorAll<HTMLButtonElement>('[data-loadout-pick]').forEach(control => control.setAttribute('aria-pressed', String(selected?.kind === 'conduit' && control.dataset.loadoutPick === selected.id)));
  const cue = loadout.querySelector<HTMLElement>('[data-loadout-target-cue]');
  if (cue) cue.textContent = target < 0 ? 'All slots full · select a slot to replace'
    : filledName ? `Replacing Slot ${target + 1} · ${filledName}` : `Equipping to Slot ${target + 1}`;
  loadout.querySelectorAll<HTMLElement>('[data-loadout-conduit]').forEach(row => {
    row.toggleAttribute('data-blocked', !row.hasAttribute('data-equipped') && !!rowReason(row, target));
  });
  const host = loadout.querySelector<HTMLElement>('[data-loadout-selection]');
  const context = contexts.get(owner);
  const key = panelKey(loadout, target);
  if (host && context && host.dataset.panelKey !== key) {
    host.innerHTML = selectionPanel(context, target, selected);
    host.dataset.panelKey = key;
  }
}

function updateArrows(owned: HTMLElement): void {
  const list = owned.querySelector<HTMLElement>('[data-loadout-list]');
  if (!list) return;
  const max = list.scrollWidth - list.clientWidth;
  owned.querySelectorAll<HTMLButtonElement>('[data-loadout-scroll]').forEach(arrow => {
    arrow.disabled = max <= 1 || (Number(arrow.dataset.loadoutScroll) < 0 ? list.scrollLeft <= 1 : list.scrollLeft >= max - 1);
  });
}

const pendingArrows = new Set<HTMLElement>();
/** Updates the strip arrows on the next frame, so reading the strip's width never forces an extra layout mid-change. */
function scheduleArrows(owned: HTMLElement): void {
  if (pendingArrows.size === 0) requestAnimationFrame(() => {
    const owners = Array.from(pendingArrows);
    pendingArrows.clear();
    for (const entry of owners) if (entry.isConnected) updateArrows(entry);
  });
  pendingArrows.add(owned);
}

/** Applies search, filters, sort and the equip target to every rendered loadout without account writes. */
function applyLoadoutView(host: HTMLElement): void {
  host.querySelectorAll<HTMLElement>('[data-conduit-loadout]').forEach(loadout => {
    const owner = loadout.dataset.characterEquipment ?? '';
    const target = currentTarget(owner, loadout.dataset.loadoutSignature ?? '', Number(loadout.dataset.loadoutFirstEmpty ?? -1));
    loadout.querySelectorAll<HTMLElement>('[data-loadout-owned]').forEach(owned => {
      const input = owned.querySelector<HTMLInputElement>('[data-loadout-search]');
      if (!input) return;
      input.value = view.query;
      const rarity = owned.querySelector<HTMLSelectElement>('[data-loadout-filter="rarity"]');
      if (rarity && rarity.value !== view.rarity) rarity.value = view.rarity;
      const equipment = owned.querySelector<HTMLSelectElement>('[data-loadout-filter="equipment"]');
      if (equipment && equipment.value !== view.equipment) equipment.value = view.equipment;
      const sort = owned.querySelector<HTMLSelectElement>('[data-loadout-sort]');
      if (sort && sort.value !== view.sort) sort.value = view.sort;
      const active = (view.rarity ? 1 : 0) + (view.equipment !== 'all' ? 1 : 0);
      const count = owned.querySelector<HTMLElement>('[data-loadout-filter-count]');
      if (count) count.textContent = active ? ` · ${active}` : '';
      const list = owned.querySelector<HTMLElement>('[data-loadout-list]');
      const rows = Array.from(owned.querySelectorAll<HTMLElement>('[data-loadout-conduit]'));
      const matches = rows.filter(row => {
        const id = row.dataset.loadoutConduit;
        if (!id || !isConduitId(id)) throw new Error('Conduit search row has an invalid identity.');
        const equipped = row.hasAttribute('data-equipped');
        return conduitMatchesSearch(getConduit(id), view.query) && (!view.rarity || row.dataset.loadoutRarity === view.rarity)
          && (view.equipment === 'all' || (view.equipment === 'equipped') === equipped);
      }).sort((a, b) => compareRows(view.sort, target, a, b));
      const empty = owned.querySelector<HTMLElement>('[data-loadout-search-empty]');
      const shown = new Set(matches);
      if (list) {
        // Move only the cards that are out of place: re-inserting every card re-laid out the whole strip on each
        // refresh and made equipping stall (N10).
        let cursor = list.firstElementChild;
        for (const row of [...matches, ...rows.filter(row => !shown.has(row))]) {
          if (row === cursor) { cursor = row.nextElementSibling; continue; }
          list.insertBefore(row, cursor ?? (empty && empty.parentElement === list ? empty : null));
        }
      }
      rows.forEach(row => { if (row.hidden === shown.has(row)) row.hidden = !shown.has(row); });
      const status = owned.querySelector<HTMLElement>('[data-loadout-search-status]');
      if (status) status.textContent = `Showing ${matches.length} of ${rows.length} Conduits`;
      if (empty) empty.hidden = matches.length > 0 || rows.length === 0;
      scheduleArrows(owned);
    });
    applyTarget(loadout);
  });
}

/** Compatible search entry point used by main/hub after every render; also reapplies filters, sort and target. */
export function applyConduitSearch(host: HTMLElement, query: string): void {
  view.query = query;
  applyLoadoutView(host);
}

const boundHosts = new WeakSet<HTMLElement>();

async function showRule(title: string, html: string, rule: string, lore: string): Promise<void> {
  await gameChoose(rule, [{ value: 'close', label: 'Close', primary: true }], 'close',
    { title, messageHtml: `<div class="loadout-detail">${html}</div>${conduitLore(lore)}` });
}

function visiblePicks(list: HTMLElement): HTMLButtonElement[] {
  return Array.from(list.querySelectorAll<HTMLButtonElement>('[data-loadout-conduit]:not([hidden]) [data-loadout-pick]'));
}

/**
 * Binds root-delegated selection, strip, filter, sort, replacement-target and rule-detail controls.
 * Idempotent per host: safe to call on every render; state survives re-renders and updateCharacterTab.
 */
export function bindConduitLoadout(host: HTMLElement, change?: (request: ConduitLoadoutChange) => void): void {
  applyLoadoutView(host);
  if (boundHosts.has(host)) return;
  boundHosts.add(host);
  // Capture phase: this runs before the app's save handlers, which refresh the loadout in place during the same click
  // (a refreshed Equip button can become the panel's Details button, and must not then open its dialog).
  host.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLButtonElement>('[data-loadout-select-slot], [data-loadout-rule], [data-loadout-master-rule], [data-loadout-move], [data-loadout-pick], [data-loadout-master-pick], [data-loadout-scroll]');
    if (!control || control.disabled || !host.contains(control)) return;
    const data = control.dataset;
    const loadout = control.closest<HTMLElement>('[data-conduit-loadout]');
    const owner = loadout?.dataset.characterEquipment ?? '';
    if (data.loadoutScroll !== undefined) {
      const list = control.closest('[data-loadout-owned]')?.querySelector<HTMLElement>('[data-loadout-list]');
      list?.scrollBy?.({ left: Number(data.loadoutScroll) * Math.max(160, list.clientWidth * .8), behavior: motionAllowed() ? 'smooth' : 'auto' });
      return;
    }
    if (data.loadoutMove !== undefined && change) {
      const fromSlot = Number(data.loadoutMove);
      const card = loadout?.querySelector<HTMLElement>(`[data-loadout-slot="${fromSlot}"]`);
      const conduit = card?.dataset.conduitDrag;
      if (!loadout || !isConduitId(conduit)) return;
      const choices = Array.from(loadout.querySelectorAll<HTMLElement>('[data-loadout-slot]'))
        .filter(slot => Number(slot.dataset.loadoutSlot) !== fromSlot)
        .map(slot => ({ value: slot.dataset.loadoutSlot!, label: `Slot ${Number(slot.dataset.loadoutSlot) + 1} · ${slot.dataset.loadoutSlotName ?? 'Empty'}` }));
      choices.push({ value: 'cancel', label: 'Cancel' });
      void gameChoose('Choose a destination. Occupied slots swap; empty slots move the Conduit.', choices, 'cancel', { title: `Move ${getConduit(conduit).name}` }).then(slot => {
        if (slot !== 'cancel') {
          view.target = { owner, slot: Number(slot), signature: loadout.dataset.loadoutSignature ?? '' };
          view.selected = null;
          change({ owner, slot: Number(slot), conduit, fromSlot });
        }
      }).catch((error: unknown) => {
        const status = host.querySelector<HTMLElement>('#conduit-equipment-result');
        if (status) status.textContent = error instanceof Error ? error.message : 'Could not open Conduit move choices.';
      });
      return;
    }
    if (data.loadoutRule !== undefined || data.loadoutMasterRule !== undefined) {
      const id = data.loadoutRule ?? data.loadoutMasterRule;
      if (data.loadoutRule !== undefined && isConduitId(id)) {
        const conduit = getConduit(id);
        const level = Number(control.dataset.loadoutDetailLevel ?? 0);
        const rule = conduitRuleText(conduit, level);
        const element = conduit.element ? getElement(conduit.element).name : 'Any element';
        const detail = `${conduit.rarity} · Level ${level} of ${conduitUpgradeCap} · ${element}.`;
        const restrictions = [conduit.element ? `Requires a ${element} Element-Bearer.` : '',
          conduit.rarity === 'Omnic' ? 'Maximum 4 Omnic Conduits per character.' : '',
          conduit.rarity === 'Calamitic' ? 'Maximum 5 Calamitic Conduits per character.' : ''].filter(Boolean).join(' ');
        void gameChoose(`${detail} ${rule ?? ''} ${restrictions}`, [{ value: 'close', label: 'Close', primary: true }], 'close', {
          title: conduit.name,
          messageHtml: `<div class="loadout-detail">${catalogInformation({ name: conduit.name, art: conduitIcon(conduit.id, level), metadata: `${conduit.rarity} · +${level} / ${conduitUpgradeCap} ${conduitElement(conduit.id)}`, effects: [escapeDialogText(detail), conduitEffectHtml(conduit.id, level)], state: restrictions || undefined, lore: conduit.lore })}</div>`,
        });
      } else if (isMasterConduitId(id)) {
        const master = getMasterConduit(id);
        const html = isRadiantMaster(master.id) ? masterEffectHtml(master.id) : `<p class="game-confirm-message">${radiantMasterUnavailable}</p>`;
        void showRule(`${master.name} · Master`, html, radiantMasterEffect(master.id), master.lore);
      }
      return;
    }
    if (!loadout) return;
    if (data.loadoutPick !== undefined) {
      if (!isConduitId(data.loadoutPick)) return;
      view.selected = { owner, kind: 'conduit', id: data.loadoutPick };
    } else if (data.loadoutMasterPick !== undefined) {
      view.selected = { owner, kind: 'master', id: 'master' };
    } else if (data.loadoutSelectSlot !== undefined) {
      const slot = Number(data.loadoutSelectSlot);
      if (!Number.isInteger(slot) || slot < 0 || slot >= conduitSlotCount) return;
      view.target = { owner, slot, signature: loadout.dataset.loadoutSignature ?? '' };
      view.selected = null;
      const card = loadout.querySelector<HTMLElement>(`[data-loadout-slot="${slot}"]`);
      const equipped = card?.querySelector<HTMLElement>('[data-rarity]')?.dataset.rarity;
      if (card && isRarity(equipped)) rarityFeedback(card, equipped);
    }
    applyLoadoutView(host);
  }, true);
  host.addEventListener('keydown', (event) => {
    if (!(event.target instanceof HTMLElement) || !event.target.matches('[data-loadout-pick]') || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const list = event.target.closest<HTMLElement>('[data-loadout-list]');
    if (!list) return;
    const picks = visiblePicks(list);
    const index = picks.indexOf(event.target as HTMLButtonElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? picks.length - 1 : index + (event.key === 'ArrowRight' ? 1 : -1);
    const focus = picks[Math.max(0, Math.min(picks.length - 1, next))];
    if (!focus) return;
    event.preventDefault();
    focus.focus();
    focus.scrollIntoView?.({ block: 'nearest', inline: 'nearest', behavior: motionAllowed() ? 'smooth' : 'auto' });
  });
  // A vertical wheel scrolls the strip sideways, so a mouse can move through it without a horizontal wheel.
  host.addEventListener('wheel', (event) => {
    const list = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-loadout-list]') : null;
    if (!list || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || list.scrollWidth <= list.clientWidth) return;
    event.preventDefault();
    // Line and page wheels (Firefox, some mice) report small deltas; convert them to pixels. Instant, so quick
    // consecutive steps add up instead of restarting a smooth animation.
    const step = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? list.clientWidth : 1;
    list.scrollLeft += event.deltaY * step;
  }, { passive: false });
  host.addEventListener('scroll', (event) => {
    const owned = event.target instanceof HTMLElement && event.target.matches('[data-loadout-list]') ? event.target.closest<HTMLElement>('[data-loadout-owned]') : null;
    if (owned) updateArrows(owned);
  }, true);
  host.addEventListener('change', (event) => {
    const select = event.target;
    if (!(select instanceof HTMLSelectElement)) return;
    if (select.matches('[data-loadout-sort]')) {
      const sort = select.value as ConduitLoadoutSort;
      if (!(sort in sortLabels)) return;
      view.sort = sort;
    } else if (select.matches('[data-loadout-filter="rarity"]')) {
      const rarity = select.value as RarityFilter;
      if (rarity !== '' && !rarityOrder.includes(rarity)) return;
      view.rarity = rarity;
    } else if (select.matches('[data-loadout-filter="equipment"]')) {
      const filter = select.value as EquipmentFilter;
      if (!['all', 'equipped', 'unequipped'].includes(filter)) return;
      view.equipment = filter;
    } else return;
    applyLoadoutView(host);
  });
  let drag: { loadout: HTMLElement; conduit: ConduitId; fromSlot?: number; signature: string } | null = null;
  const clearDrag = () => {
    host.querySelectorAll('[data-dragging], [data-drop-target]').forEach(node => { node.removeAttribute('data-dragging'); node.removeAttribute('data-drop-target'); });
    host.querySelectorAll<HTMLElement>('[data-drop-state]').forEach(node => { delete node.dataset.dropState; });
    drag = null;
    applyLoadoutView(host);
  };
  host.addEventListener('dragstart', event => {
    const source = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-conduit-drag][draggable="true"]') : null;
    const loadout = source?.closest<HTMLElement>('[data-conduit-loadout]');
    const conduit = source?.dataset.conduitDrag;
    if (!change || !source || !loadout || !isConduitId(conduit) || !event.dataTransfer) { event.preventDefault(); return; }
    drag = { loadout, conduit, signature: loadout.dataset.loadoutSignature ?? '',
      ...(source.dataset.loadoutSlot !== undefined ? { fromSlot: Number(source.dataset.loadoutSlot) } : {}) };
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/x-last-light-conduit', conduit);
    source.toggleAttribute('data-dragging', true);
  });
  const destination = (event: DragEvent) => {
    const slot = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-loadout-slot]') : null;
    if (!drag || !slot || slot.closest('[data-conduit-loadout]') !== drag.loadout ||
        drag.loadout.dataset.loadoutSignature !== drag.signature || Number(slot.dataset.loadoutSlot) === drag.fromSlot) return null;
    const row = drag.loadout.querySelector<HTMLElement>(`[data-loadout-conduit="${drag.conduit}"]`);
    const reason = drag.fromSlot === undefined ? (row?.dataset.loadoutReasons ?? '').split('|')[Number(slot.dataset.loadoutSlot)] : '';
    return reason ? null : slot;
  };
  host.addEventListener('dragover', event => {
    host.querySelectorAll('[data-drop-target]').forEach(node => node.removeAttribute('data-drop-target'));
    const slot = destination(event);
    if (!slot || !drag) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    slot.toggleAttribute('data-drop-target', true);
    slot.dataset.dropState = slot.dataset.loadoutSlotName ? drag.fromSlot === undefined ? 'Replace' : 'Swap' : 'Equip';
    const cue = drag.loadout.querySelector<HTMLElement>('[data-loadout-target-cue]');
    if (cue) cue.textContent = `${slot.dataset.dropState} in Slot ${Number(slot.dataset.loadoutSlot) + 1}`;
  });
  host.addEventListener('drop', event => {
    const slot = destination(event);
    const source = drag;
    event.preventDefault();
    clearDrag();
    if (!slot || !source || !change) return;
    const owner = source.loadout.dataset.characterEquipment ?? '';
    const index = Number(slot.dataset.loadoutSlot);
    view.target = { owner, slot: index, signature: source.signature };
    view.selected = null;
    change({ owner, slot: index, conduit: source.conduit, ...(source.fromSlot === undefined ? {} : { fromSlot: source.fromSlot }) });
  });
  host.addEventListener('dragend', clearDrag);
}

function slotsFor(id: string, account: Account | null): ConduitSlots {
  return account?.conduitEquipment?.[id] ?? Array<null>(conduitSlotCount).fill(null);
}

export function filledConduitSlots(id: string, account: Account | null): number {
  return slotsFor(id, account).filter((entry) => entry !== null).length;
}

function totalBonuses(id: string, account: Account | null): string {
  const slots = slotsFor(id, account);
  const gear: RadiantGear = slots.map(entry => entry === null ? null : { id: entry, rank: account?.conduitUpgrades?.[entry] ?? 0 });
  const rows = radiantSummedConduitEffects.flatMap(kind => {
    const amount = radiantGearAmount(gear, kind);
    return amount ? [`<li data-radiant-effect="${kind}">${plainEffect(escapeDialogText(radiantConduitDescription({ kind, amount })))}</li>`] : [];
  });
  const dialog = `conduit-totals-${id}`;
  return `${button({ label: 'Effects &amp; rules', variant: 'quiet', attrs: `data-information="${dialog}"` })}${informationDialog(dialog, 'Combined Conduit effects', `<section class="lk-gear-bonuses" aria-label="Combined Conduit effects">
    ${rows.length ? `<ul class="lk-gear-bonus-list">${rows.join('')}</ul><p>Totals of all equipped ranks. Triggered effects resolve separately for each Conduit; see each slot.</p>` : '<p>No combined modifiers yet. Equip a Conduit to see them here.</p>'}
    <p>Up to four matching Omnic and five Calamitic Conduits across fourteen designs. Calamitic Conduits work on every element and use ordinary slots. One name per character.</p></section>`, 'Combined Conduit effects')}`;
}

/** The Master card: art, name and the Master select. Selecting the card shows its labelled effect in the panel. */
function masterCard(owner: string, account: Account | null): string {
  if (!isStarterId(owner)) {
    return '<div class="lk-gear-master lk-frame" data-loadout-master aria-label="Master slot"><span class="lk-gear-master-art" aria-hidden="true">M</span><span class="lk-gear-master-copy"><span class="lk-eyebrow">Master</span><small class="lk-muted">Character Masters are for their named Element-Bearer only.</small></span></div>';
  }
  const current = account?.masterEquipment?.[owner] ?? null;
  const entry = current ? getMasterConduit(current) : null;
  const choices = masterConduits.filter(master => master.character === owner && account?.masterConduits?.[master.id] === 1);
  return `<div class="lk-gear-master lk-frame" data-loadout-master aria-label="Master slot">
    <button type="button" class="lk-gear-master-target" data-loadout-master-pick aria-pressed="false" aria-label="Show the Master slot${entry ? `, ${escapeDialogText(entry.name)}` : ''}"></button>
    <span class="lk-gear-master-art" aria-hidden="true">${current ? masterConduitIcon(current) : 'M'}</span>
    <span class="lk-gear-master-copy"><span class="lk-eyebrow">Master</span><strong>${entry ? entry.name : 'None equipped'}</strong>
      <small class="lk-muted">${entry ? 'Always active' : choices.length ? `${choices.length} owned` : 'From Master Chests'}</small></span>
    <span class="lk-gear-master-pick"><label for="master-${owner}" class="lk-team-sr">Master Conduit · ${getStarter(owner).name}</label><select class="lk-select" id="master-${owner}" data-master-equipment="${owner}" data-native-select ${!account ? 'disabled' : ''}>
      <option value="">No Master equipped</option>${choices.map(master => `<option value="${master.id}" ${master.id === current ? 'selected' : ''}${isRadiantMaster(master.id) ? '' : ' disabled'}>${master.name}${isRadiantMaster(master.id) ? '' : ` · ${radiantMasterUnavailable}`}</option>`).join('')}</select></span></div>`;
}

function slotCard(owner: string, captured: boolean, element: ElementId, slots: ConduitSlots, index: number, account: Account | null): string {
  const slot = artifactSlots[index];
  const selected = slots[index];
  const conduit = selected ? getConduit(selected) : null;
  const level = conduit ? account?.conduitUpgrades?.[conduit.id] ?? 0 : 0;
  const select = `<label for="conduit-slot-${index}" class="lk-team-sr">Conduit ${slot}</label><select class="lk-select" id="conduit-slot-${index}" data-native-select ${captured ? `data-capture-conduit="${owner}" data-capture-slot="${index}"` : `data-conduit-slot="${index}"`} ${!account ? 'disabled' : ''}><option value="">${conduit ? 'Remove Conduit' : 'Choose'}</option>
    ${conduits.filter((entry) => (account?.conduits?.[entry.id] ?? 0) > 0).map((entry) => {
      const reason = equipReason(entry, element, slots, index);
      return `<option value="${entry.id}" ${entry.id === selected ? 'selected' : ''} ${reason ? 'disabled' : ''}>${entry.name} · ${entry.rarity} · +${account?.conduitUpgrades?.[entry.id] ?? 0}${reason ? ` · ${reason}` : ''}</option>`;
    }).join('')}</select>`;
  const target = `<button type="button" class="lk-gear-slot-target" data-loadout-select-slot="${index}" aria-pressed="false" aria-label="Slot ${index + 1}${conduit ? `, ${conduit.name}` : ', empty'}"><span class="lk-gear-slot-number">${index + 1}</span></button>`;
  if (!conduit) {
    return `<li class="lk-gear-slot lk-frame" data-loadout-slot="${index}" data-empty aria-label="Slot ${index + 1} · Empty">${target}
      <span class="lk-gear-slot-art" aria-hidden="true">+</span><span class="lk-gear-slot-copy"><small class="lk-gear-level">Empty</small></span>
      <span class="lk-gear-swap" hidden>${select}</span></li>`;
  }
  return `<li class="lk-gear-slot lk-frame" data-loadout-slot="${index}" data-loadout-slot-name="${conduit.name}" data-conduit-drag="${conduit.id}" draggable="${!!account}" data-rarity="${conduit.rarity}" ${omnicTheme(conduit.id)} title="${conduit.name} · ${conduit.rarity} · +${level}">
    ${target}<span class="lk-gear-slot-art">${conduitIcon(conduit.id, level)}</span>
    <span class="lk-gear-slot-copy"><strong class="lk-gear-slot-name">${conduit.name}</strong>${conduitElement(conduit.id)}
      <small class="lk-gear-level"><span class="lk-gear-level-rarity">${conduit.rarity} · </span>+${level}<span class="lk-team-sr"> · Level ${level} of ${conduitUpgradeCap}</span></small></span>
    <span class="lk-gear-swap" hidden>${select}</span></li>`;
}

const chevron = (direction: 'left' | 'right') => `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;

/**
 * Your Conduits (D-501): Search and one "Filter & sort" sub-menu beside the results line, then one sideways strip of
 * cards (art, name, rarity and level). Picking a card shows it in the selection panel, where it is equipped.
 */
function ownedStrip(owner: string, element: ElementId, slots: ConduitSlots, account: Account | null): string {
  const owned = conduits.filter((entry) => (account?.conduits?.[entry.id] ?? 0) > 0);
  const option = (value: string, label: string, current: string) => `<option value="${value}"${value === current ? ' selected' : ''}>${label}</option>`;
  const field = (label: string, control: string) => `<label class="lk-col-field"><span class="lk-eyebrow">${label}</span>${control}</label>`;
  const popover = `loadout-filters-${owner}`;
  const filters = `<button class="lk-button lk-gear-filter-toggle" type="button" data-variant="secondary" popovertarget="${popover}" aria-haspopup="dialog"><span>Filter &amp; sort<span data-loadout-filter-count></span></span></button>
    <div class="lk-frame lk-tip lk-gear-filters" id="${popover}" popover role="dialog" aria-label="Filter and sort your Conduits">
      <p class="lk-eyebrow">Filter &amp; sort</p>
      ${field('Rarity', `<select class="lk-select" data-loadout-filter="rarity" data-native-select aria-label="Filter by rarity">${(['', ...rarityOrder] as RarityFilter[]).map(rarity => option(rarity, rarity || 'All', view.rarity)).join('')}</select>`)}
      ${field('Status', `<select class="lk-select" data-loadout-filter="equipment" data-native-select aria-label="Filter by equipment">${([['all', 'All'], ['equipped', 'Equipped'], ['unequipped', 'Unequipped']] as const).map(([value, label]) => option(value, label, view.equipment)).join('')}</select>`)}
      ${field('Sort', `<select class="lk-select" data-loadout-sort data-native-select aria-label="Sort Conduits">${(Object.keys(sortLabels) as ConduitLoadoutSort[]).map(key => option(key, sortLabels[key], view.sort)).join('')}</select>`)}
      <button class="lk-button" type="button" data-variant="primary" popovertarget="${popover}" popovertargetaction="hide"><span>Done</span></button>
    </div>`;
  const tools = `<div class="lk-gear-tools" role="search" aria-label="Find your Conduits">
      <h2 class="lk-gear-owned-title">Your Conduits <small>${owned.length}</small></h2>
      <input class="lk-input lk-gear-search" type="search" data-loadout-search placeholder="Search name or effect" aria-label="Search your Conduits by name, element or effect" autocomplete="off">
      ${filters}
      <p class="lk-col-results" data-loadout-search-status role="status">Showing ${owned.length} of ${owned.length} Conduits</p>
      ${button({ label: 'Conduit Store', variant: 'quiet', attrs: 'data-page="conduit-store"' })}
    </div>`;
  const cards = owned.map((conduit, order) => {
    const level = account?.conduitUpgrades?.[conduit.id] ?? 0;
    const equipped = slots.includes(conduit.id);
    const reasons = artifactSlots.map((_, index) => equipReason(conduit, element, slots, index) ?? '');
    return `<li class="lk-gear-card"${equipped ? ' data-equipped' : ''} ${omnicTheme(conduit.id)} data-loadout-conduit="${conduit.id}" data-conduit-drag="${conduit.id}" draggable="${!!account && !equipped}" data-loadout-name="${conduit.name}" data-loadout-rarity="${conduit.rarity}" data-rarity="${conduit.rarity}" data-loadout-level="${level}" data-loadout-order="${order}" data-loadout-reasons="${reasons.join('|')}">
      <button type="button" class="lk-gear-pick lk-frame" data-loadout-pick="${conduit.id}" aria-pressed="false" aria-label="${conduit.name}, ${conduit.rarity}, upgrade +${level}${equipped ? ', equipped' : ''}">
        <span class="lk-gear-pick-card-art" aria-hidden="true">${conduitIcon(conduit.id, level)}</span>${equipped ? '<span class="lk-col-badge">Equipped</span>' : ''}
        <span class="lk-gear-pick-name">${conduit.name}</span><span class="lk-gear-pick-level">${conduit.rarity} · +${level}</span>${conduitElement(conduit.id)}
      </button></li>`;
  });
  return `<section class="lk-gear-owned-area" data-loadout-owned aria-label="Your Conduits">
    ${tools}
    ${owned.length ? `<div class="lk-gear-reel">
      <button class="lk-icon-button lk-gear-arrow" type="button" data-loadout-scroll="-1" aria-label="Previous Conduits">${chevron('left')}</button>
      <ul class="lk-gear-strip" data-loadout-list aria-label="Owned Conduits">${cards.join('')}<li class="lk-gear-empty" data-loadout-search-empty hidden>No Conduits match your search or filters. Try another keyword or filter.</li></ul>
      <button class="lk-icon-button lk-gear-arrow" type="button" data-loadout-scroll="1" aria-label="Next Conduits">${chevron('right')}</button></div>`
      : '<p class="lk-col-line">You do not own any Conduits yet. Buy them in the Store or earn them in Awaken the Machines.</p>'}
  </section>`;
}

/** Squad tabs for switching whose Conduits are shown; the Team screen places them in the screen's action group. */
export function conduitMemberTabs(owner: string, account: Account | null): string {
  if (!account) return '';
  let squad: string[];
  try { squad = equippedSquad(account); } catch { return ''; }
  if (squad.length < 2) return '';
  return segmented({ label: 'Squad Conduit loadouts', options: squad.map((id) => ({
    label: isStarterId(id) ? getStarter(id).name : getCreature(account.capturedCharacters?.find((entry) => entry.instanceId === id)?.creatureId ?? '').name,
    attrs: `${isStarterId(id) ? `data-team-detail="${id}"` : `data-team-capture-detail="${id}"`} data-team-tab="equipment"`,
    selected: id === owner,
  })) });
}

/**
 * Full Conduit page for one Element-Bearer or captured creature (D-501, N7d): the Loadout across the top (Master,
 * eight slots in one row, the selection panel) and the sideways strip of owned Conduits below.
 */
export function conduitLoadout(owner: string, name: string, element: ElementId, account: Account | null): string {
  const slots = slotsFor(owner, account);
  const captured = !isStarterId(owner);
  const filled = slots.filter((entry) => entry !== null).length;
  const shortName = isStarterId(owner) ? getStarter(owner).name : name;
  const hasEquipment = filled > 0 || !!(isStarterId(owner) && account?.masterEquipment?.[owner]);
  const signature = slots.map(entry => entry ?? '').join(',');
  const context: LoadoutContext = { owner, element, slots, account };
  contexts.set(owner, context);
  const target = currentTarget(owner, signature, slots.indexOf(null));
  const selected = view.selected?.owner === owner ? view.selected : null;
  const key = `${signature}|${target}|${selected ? `${selected.kind}:${selected.id}` : ''}`;
  const loadoutActions = `${account ? totalBonuses(owner, account) : ''}${button({ label: 'Unequip All', variant: 'quiet', disabled: !(hasEquipment && account), attrs: `data-loadout-clear data-loadout-owner="${owner}" aria-label="Unequip all Conduits${captured ? '' : ', including Master'} from ${escapeDialogText(shortName)}"` })}`;
  const loadout = panel(`<div class="lk-gear-row">${masterCard(owner, account)}
      <ol class="lk-gear-slots" aria-label="Ordinary Conduit slots">${artifactSlots.map((_, index) => slotCard(owner, captured, element, slots, index, account)).join('')}</ol></div>
      <div class="lk-gear-selection" data-loadout-selection data-panel-key="${escapeDialogText(key)}" aria-live="polite">${selectionPanel(context, target, selected)}</div>`,
  { title: `Loadout · ${filled} of ${conduitSlotCount}`, glyph: uiIcon('weapon'), attrs: 'data-loadout-slots aria-label="Loadout"',
    aside: `<span class="lk-gear-head"><span id="conduit-equipment-result" class="lk-team-result lk-gear-result" role="status"></span><span class="lk-gear-cue" data-loadout-target-cue aria-live="polite">${target < 0 ? 'All slots full · select a slot to replace'
      : slots[target] ? `Replacing Slot ${target + 1} · ${getConduit(slots[target]!).name}` : `Equipping to Slot ${target + 1}`}</span>
      <span class="lk-gear-bar-actions">${loadoutActions}${account ? conduitConfigurationsPanel(account, owner) : ''}</span></span>` });
  return `<section class="lk-gear" data-conduit-loadout aria-label="${name} equipment" data-character-equipment="${owner}" data-loadout-signature="${signature}" data-loadout-first-empty="${slots.indexOf(null)}">
    ${loadout}${ownedStrip(owner, element, slots, account)}
    ${!account ? '<p role="alert">Equipment unavailable. Resolve the save error.</p>' : ''}</section>`;
}
/**
 * Updates a rendered loadout in place after an equipment change: unchanged artwork, filters, search,
 * and scroll position survive, so swapping Conduits never blanks or rebuilds the screen.
 * Returns false when no loadout for `owner` is rendered (callers then fall back to a full render).
 */
export function refreshConduitLoadout(host: HTMLElement, owner: string, name: string, element: ElementId, account: Account | null): boolean {
  const current = Array.from(host.querySelectorAll<HTMLElement>('[data-conduit-loadout]')).find(entry => entry.dataset.characterEquipment === owner);
  if (!current) return false;
  const expandedConfigurations = Array.from(current.querySelectorAll<HTMLDetailsElement>('[data-config-equipment][open]'))
    .map(details => details.closest<HTMLElement>('[data-config-index]')?.dataset.configIndex);
  const strip = current.querySelector<HTMLElement>('[data-loadout-list]');
  const stripScroll = strip?.scrollLeft ?? 0;
  if (view.target?.owner === owner) {
    const signature = slotsFor(owner, account).map(entry => entry ?? '').join(',');
    view.target.signature = signature;
  }
  const next = document.createElement('template');
  next.innerHTML = conduitLoadout(owner, name, element, account);
  const openDialogs = new Set(Array.from(current.querySelectorAll<HTMLDialogElement>('dialog[open]')).map(dialog => dialog.id));
  next.content.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => { dialog.open = openDialogs.has(dialog.id); });
  // Keep the strip's current order and visibility in the fresh markup, so the morph moves no cards and the view pass
  // below moves only the ones whose sort position really changed (N10: moving every card made equipping stall).
  const nextList = next.content.querySelector<HTMLElement>('[data-loadout-list]');
  if (strip && nextList) {
    const fresh = new Map(Array.from(nextList.querySelectorAll<HTMLElement>(':scope > [data-loadout-conduit]')).map(row => [row.dataset.loadoutConduit, row]));
    const anchor = nextList.querySelector<HTMLElement>(':scope > [data-loadout-search-empty]');
    strip.querySelectorAll<HTMLElement>(':scope > [data-loadout-conduit]').forEach(row => {
      const twin = fresh.get(row.dataset.loadoutConduit);
      if (!twin) return;
      twin.hidden = row.hidden;
      nextList.insertBefore(twin, anchor);
    });
    const liveEmpty = strip.querySelector<HTMLElement>(':scope > [data-loadout-search-empty]');
    if (anchor && liveEmpty) anchor.hidden = liveEmpty.hidden;
  }
  morphElement(current, next.innerHTML);
  current.querySelectorAll<HTMLDetailsElement>('[data-config-equipment]').forEach(details => {
    details.open = expandedConfigurations.includes(details.closest<HTMLElement>('[data-config-index]')?.dataset.configIndex);
  });
  const list = current.querySelector<HTMLElement>('[data-loadout-list]');
  if (list) list.scrollLeft = stripScroll;
  applyLoadoutView(host);
  return true;
}
