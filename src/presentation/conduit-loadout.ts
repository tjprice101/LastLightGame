import { morphElement } from './dom-morph';
import { conduitConfigurationsPanel } from './saved-loadouts';
import { conduits, conduitEffect, conduitEquipReason, conduitSlotCount, conduitUpgradeCap, getConduit, isConduitId, type Conduit, type ConduitId, type ConduitSlots } from '../content/conduits';
import { radiantGearAmount, type RadiantGear } from '../content/conduit-effects';
import { radiantConduitDescription, radiantConduitEffectLines, radiantSummedConduitEffects } from '../content/conduit-effect-text';
import { isRadiantMaster, radiantMasterAttunement, radiantMasterEffect, radiantMasterUnavailable, radiantNoMasterEffect } from './master-text';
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
import { rarityFeedback } from './rarity-feedback';
import { isRarity } from '../content/rarity';
import { catalogInformation } from './information-layout';
import { information, informationDialog } from './information';
import { button, panel, segmented } from '../ui-kit/html';
import { uiIcon } from './ui-icon';

const rarityOrder = ['Common', 'Rare', 'Legendary', 'Omnic', 'Calamitic'] as const;
type RarityFilter = '' | (typeof rarityOrder)[number];
type EquipmentFilter = 'all' | 'equipped' | 'unequipped';
export type ConduitLoadoutSort = 'rarity' | 'level' | 'name' | 'ready';
export interface ConduitLoadoutChange { owner: string; slot: number; conduit: ConduitId | null; fromSlot?: number }
const sortLabels: Record<ConduitLoadoutSort, string> = { rarity: 'Rarity (highest first)', level: 'Upgrade level (highest first)', name: 'Name (A–Z)', ready: 'Ready to equip first' };

/** Transient, in-memory Your Conduits view state; never saved to the account. */
export interface ConduitLoadoutView {
  query: string;
  rarity: RarityFilter;
  equipment: EquipmentFilter;
  sort: ConduitLoadoutSort;
  target: { owner: string; slot: number; signature: string } | null;
}
const initialView = (): ConduitLoadoutView => ({ query: '', rarity: '', equipment: 'all', sort: 'rarity', target: null });
let view = initialView();

export function conduitLoadoutView(): Readonly<ConduitLoadoutView> {
  return { ...view, target: view.target ? { ...view.target } : null };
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

function rowLevel(row: HTMLElement): number { return Number(row.dataset.loadoutLevel ?? 0); }
function rowRarity(row: HTMLElement): number { return rarityOrder.indexOf((row.dataset.loadoutRarity ?? 'Common') as (typeof rarityOrder)[number]); }

function compareRows(sort: ConduitLoadoutSort, a: HTMLElement, b: HTMLElement): number {
  const catalog = Number(a.dataset.loadoutOrder) - Number(b.dataset.loadoutOrder);
  const name = (a.dataset.loadoutName ?? '').localeCompare(b.dataset.loadoutName ?? '');
  if (sort === 'name') return name || catalog;
  if (sort === 'level') return rowLevel(b) - rowLevel(a) || rowRarity(b) - rowRarity(a) || name || catalog;
  if (sort === 'ready') {
    const ready = (row: HTMLElement) => row.querySelector<HTMLButtonElement>('[data-loadout-equip]:not(:disabled)') ? 0 : row.hasAttribute('data-equipped') ? 2 : 1;
    return ready(a) - ready(b) || rowRarity(b) - rowRarity(a) || name || catalog;
  }
  return rowRarity(b) - rowRarity(a) || rowLevel(b) - rowLevel(a) || name || catalog;
}

function applyTarget(loadout: HTMLElement): void {
  const owner = loadout.dataset.characterEquipment ?? '';
  const signature = loadout.dataset.loadoutSignature ?? '';
  const firstEmpty = Number(loadout.dataset.loadoutFirstEmpty ?? -1);
  const target = view.target && view.target.owner === owner && view.target.signature === signature ? view.target.slot : firstEmpty;
  const slotCard = target >= 0 ? loadout.querySelector<HTMLElement>(`[data-loadout-slot="${target}"]`) : null;
  const filledName = slotCard?.dataset.loadoutSlotName;
  loadout.querySelectorAll<HTMLElement>('[data-loadout-slot]').forEach((card) => card.toggleAttribute('data-target', card === slotCard));
  loadout.querySelectorAll<HTMLButtonElement>('[data-loadout-select-slot]').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.loadoutSelectSlot) === target)));
  loadout.querySelectorAll<HTMLElement>('[data-loadout-actions-for]').forEach(group => { group.hidden = Number(group.dataset.loadoutActionsFor) !== target; });
  const selected = loadout.querySelector<HTMLElement>('[data-loadout-selected-name]');
  if (selected) selected.textContent = target < 0 ? 'Select or drag a slot' : `Slot ${target + 1}${filledName ? ' selected' : ' · Empty'}`;
  const cue = loadout.querySelector<HTMLElement>('[data-loadout-target-cue]');
  if (cue) cue.textContent = target < 0 ? 'All slots full · select a slot to replace'
    : filledName ? `Replacing Slot ${target + 1} · ${filledName}` : `Equipping to Slot ${target + 1}`;
  loadout.querySelectorAll<HTMLElement>('[data-loadout-conduit]').forEach((row) => {
    const button = row.querySelector<HTMLButtonElement>('[data-loadout-equip]');
    if (!button) return;
    const reasons = (row.dataset.loadoutReasons ?? '').split('|');
    const reason = target < 0 ? 'All slots full' : reasons[target] ?? '';
    button.dataset.loadoutTarget = String(target);
    button.disabled = !!reason || button.hasAttribute('data-loadout-locked');
    (button.querySelector('span') ?? button).textContent = filledName ? 'Replace' : 'Equip';
    button.setAttribute('aria-label', `${filledName ? 'Replace' : 'Equip'} ${row.dataset.loadoutName ?? 'Conduit'}${target >= 0 ? ` in slot ${target + 1}` : ''}`);
    const note = row.querySelector<HTMLElement>('[data-loadout-reason]');
    if (note) { note.textContent = reason; note.hidden = !reason; }
  });
}

/** Applies search, filters, sort and the equip target to every rendered loadout without account writes. */
function applyLoadoutView(host: HTMLElement): void {
  host.querySelectorAll<HTMLElement>('[data-conduit-loadout]').forEach(applyTarget);
  host.querySelectorAll<HTMLElement>('[data-loadout-owned]').forEach(panel => {
    const input = panel.querySelector<HTMLInputElement>('[data-loadout-search]');
    if (!input) return;
    input.value = view.query;
    const rarity = panel.querySelector<HTMLSelectElement>('[data-loadout-filter="rarity"]');
    if (rarity && rarity.value !== view.rarity) rarity.value = view.rarity;
    const equipment = panel.querySelector<HTMLSelectElement>('[data-loadout-filter="equipment"]');
    if (equipment && equipment.value !== view.equipment) equipment.value = view.equipment;
    const sort = panel.querySelector<HTMLSelectElement>('[data-loadout-sort]');
    if (sort && sort.value !== view.sort) sort.value = view.sort;
    const list = panel.querySelector<HTMLElement>('[data-loadout-list]');
    const rows = Array.from(panel.querySelectorAll<HTMLElement>('[data-loadout-conduit]'));
    const matches = rows.filter(row => {
      const id = row.dataset.loadoutConduit;
      if (!id || !isConduitId(id)) throw new Error('Conduit search row has an invalid identity.');
      const equipped = row.hasAttribute('data-equipped');
      return conduitMatchesSearch(getConduit(id), view.query) && (!view.rarity || row.dataset.loadoutRarity === view.rarity)
        && (view.equipment === 'all' || (view.equipment === 'equipped') === equipped);
    }).sort((a, b) => compareRows(view.sort, a, b));
    const empty = panel.querySelector<HTMLElement>('[data-loadout-search-empty]');
    if (list) [...matches, ...rows.filter(row => !matches.includes(row))].forEach(row => list.insertBefore(row, empty && empty.parentElement === list ? empty : null));
    rows.forEach(row => { row.hidden = !matches.includes(row); });
    const status = panel.querySelector<HTMLElement>('[data-loadout-search-status]');
    if (status) status.textContent = `Showing ${matches.length} of ${rows.length} Conduits`;
    if (empty) empty.hidden = matches.length > 0 || rows.length === 0;
  });
}

/** Compatible search entry point used by main/hub after every render; also reapplies filters, sort and target. */
export function applyConduitSearch(host: HTMLElement, query: string): void {
  view.query = query;
  applyLoadoutView(host);
}

const boundHosts = new WeakSet<HTMLElement>();

async function showRule(title: string, rule: string, lore: string): Promise<void> {
  await gameChoose(rule, [{ value: 'close', label: 'Close', primary: true }], 'close',
    { title, messageHtml: `<p class="game-confirm-message">${escapeDialogText(rule)}</p>${conduitLore(lore)}` });
}

/**
 * Binds root-delegated filter, sort, replacement-target and rule-detail controls.
 * Idempotent per host: safe to call on every render; state survives re-renders and updateCharacterTab.
 */
export function bindConduitLoadout(host: HTMLElement, change?: (request: ConduitLoadoutChange) => void): void {
  applyLoadoutView(host);
  if (boundHosts.has(host)) return;
  boundHosts.add(host);
  host.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest<HTMLButtonElement>('[data-loadout-select-slot], [data-loadout-rule], [data-loadout-master-rule], [data-loadout-move]');
    if (!control || control.disabled || !host.contains(control)) return;
    const data = control.dataset;
    if (data.loadoutMove !== undefined && change) {
      const loadout = control.closest<HTMLElement>('[data-conduit-loadout]');
      const fromSlot = Number(data.loadoutMove);
      const card = loadout?.querySelector<HTMLElement>(`[data-loadout-slot="${fromSlot}"]`);
      const conduit = card?.dataset.conduitDrag;
      if (!loadout || !isConduitId(conduit)) return;
      const owner = loadout.dataset.characterEquipment ?? '';
      const choices = Array.from(loadout.querySelectorAll<HTMLElement>('[data-loadout-slot]'))
        .filter(slot => Number(slot.dataset.loadoutSlot) !== fromSlot)
        .map(slot => ({ value: slot.dataset.loadoutSlot!, label: `Slot ${Number(slot.dataset.loadoutSlot) + 1} · ${slot.dataset.loadoutSlotName ?? 'Empty'}` }));
      choices.push({ value: 'cancel', label: 'Cancel' });
      void gameChoose('Choose a destination. Occupied slots swap; empty slots move the Conduit.', choices, 'cancel', { title: `Move ${getConduit(conduit).name}` }).then(slot => {
        if (slot !== 'cancel') {
          view.target = { owner, slot: Number(slot), signature: loadout.dataset.loadoutSignature ?? '' };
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
          messageHtml: `<div class="loadout-detail">${catalogInformation({ name: conduit.name, art: conduitIcon(conduit.id, level), metadata: `${conduit.rarity} · +${level} / ${conduitUpgradeCap} ${conduitElement(conduit.id)}`, effects: [escapeDialogText(detail), plainEffect(escapeDialogText(rule))], state: restrictions || undefined, lore: conduit.lore })}</div>`,
        });
      } else if (isMasterConduitId(id)) {
        const master = getMasterConduit(id);
        void showRule(`${master.name} · Master`, radiantMasterEffect(master.id), master.lore);
      }
      return;
    }
    if (data.loadoutSelectSlot !== undefined) {
      const loadout = control.closest<HTMLElement>('[data-conduit-loadout]');
      const slot = Number(data.loadoutSelectSlot);
      if (!loadout || !Number.isInteger(slot) || slot < 0 || slot >= conduitSlotCount) return;
      view.target = { owner: loadout.dataset.characterEquipment ?? '', slot, signature: loadout.dataset.loadoutSignature ?? '' };
      const card = loadout.querySelector<HTMLElement>(`[data-loadout-slot="${slot}"]`);
      const equipped = card?.querySelector<HTMLElement>('[data-rarity]')?.dataset.rarity;
      if (card && isRarity(equipped)) rarityFeedback(card, equipped);
    }
    applyLoadoutView(host);
  });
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
function masterRow(owner: string, account: Account | null): string {
  if (!isStarterId(owner)) return '<div class="lk-gear-master" data-loadout-master><span class="lk-gear-master-art" aria-hidden="true">M</span><span class="lk-gear-master-copy"><span class="lk-eyebrow">Master slot</span><span class="lk-muted">Character Masters are for their named Element-Bearer only.</span></span></div>';
  const current = account?.masterEquipment?.[owner] ?? null;
  const entry = current ? getMasterConduit(current) : null;
  const choices = masterConduits.filter(master => master.character === owner && account?.masterConduits?.[master.id] === 1);
  const attunement = entry ? radiantMasterAttunement(entry.id) ?? radiantMasterUnavailable : radiantNoMasterEffect;
  return `<div class="lk-gear-master lk-frame" data-loadout-master aria-label="Master slot">
    <span class="lk-gear-master-art" aria-hidden="true">${current ? masterConduitIcon(current) : 'M'}</span>
    <span class="lk-gear-master-copy"><span class="lk-eyebrow">Master slot</span><strong>${entry ? entry.name : 'No Master equipped'}</strong>
      <small data-master-attunement>${escapeDialogText(attunement)}</small>
      <small class="lk-muted">${entry ? 'Always active · Omnic Master' : choices.length ? `${choices.length} owned for ${getStarter(owner).name}` : "Found in Machine's Master Chests"}</small></span>
    <span class="lk-gear-master-pick"><label for="master-${owner}" class="lk-team-sr">Master Conduit · ${getStarter(owner).name}</label><select class="lk-select" id="master-${owner}" data-master-equipment="${owner}" data-native-select ${!account ? 'disabled' : ''}>
      <option value="">No Master equipped</option>${choices.map(master => `<option value="${master.id}" ${master.id === current ? 'selected' : ''}${isRadiantMaster(master.id) ? '' : ' disabled'}>${master.name} · Omnic Master${isRadiantMaster(master.id) ? '' : ` · ${radiantMasterUnavailable}`}</option>`).join('')}</select>
    ${entry ? button({ label: 'Details', variant: 'quiet', attrs: `data-loadout-master-rule="${entry.id}" aria-label="${escapeDialogText(entry.name)} rule details"` }) : ''}</span></div>`;
}

/** Same rules as Radiant gear validation, with the element named so players see why a slot is refused. */
function equipReason(conduit: Conduit, element: ElementId, slots: ConduitSlots, slot: number): string | null {
  const reason = conduitEquipReason(conduit, element, slots, slot);
  return reason === 'Element mismatch' && conduit.element ? `Requires ${getElement(conduit.element).name}` : reason;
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
  const target = `<button type="button" class="lk-gear-slot-target" data-loadout-select-slot="${index}" aria-pressed="false" aria-label="Target slot ${index + 1} for Equip"><span class="lk-gear-slot-number">${index + 1}</span></button>`;
  if (!conduit) {
    return `<li class="lk-gear-slot lk-frame" data-loadout-slot="${index}" data-empty aria-label="Slot ${index + 1} · Empty">${target}
      <span class="lk-gear-slot-art" aria-hidden="true">+</span><span class="lk-gear-slot-copy"><small class="lk-gear-level">Empty</small></span>
      <span class="lk-gear-swap" hidden>${select}</span></li>`;
  }
  const next = level < conduitUpgradeCap ? `next level ${readableEffect(conduitEffect(conduit, level + 1))}` : 'Maximum';
  return `<li class="lk-gear-slot lk-frame" data-loadout-slot="${index}" data-loadout-slot-name="${conduit.name}" data-conduit-drag="${conduit.id}" draggable="${!!account}" data-rarity="${conduit.rarity}">
    ${target}<span class="lk-gear-slot-art">${conduitIcon(conduit.id, level)}</span>
    <span class="lk-gear-slot-copy"><strong class="lk-gear-slot-name">${conduit.name}</strong>${conduitElement(conduit.id)}
      <small class="lk-gear-level" title="Level ${level} of ${conduitUpgradeCap} · ${next}">${conduit.rarity} · +${level}<span class="lk-team-sr"> · Level ${level} of ${conduitUpgradeCap} · ${next}</span></small></span>
    <span class="lk-gear-swap" hidden>${select}</span></li>`;
}

/** Your Conduits (D-498, Collections recipe): labelled finding tools, one results line with the equip target, and
 * one grid of vertical cards in the screen's scroll body. Every owned Conduit is in the grid; no pages. */
function ownedList(owner: string, element: ElementId, slots: ConduitSlots, account: Account | null): string {
  const owned = conduits.filter((entry) => (account?.conduits?.[entry.id] ?? 0) > 0);
  const firstEmpty = slots.indexOf(null);
  const option = (value: string, label: string, current: string) => `<option value="${value}"${value === current ? ' selected' : ''}>${label}</option>`;
  const field = (label: string, control: string, wide = false) => `<label class="lk-col-field${wide ? ' lk-col-search' : ''}"><span class="lk-eyebrow">${label}</span>${control}</label>`;
  const tools = `<div class="lk-col-tools lk-gear-tools" role="search" aria-label="Find your Conduits">
      ${field('Search', '<input class="lk-input" type="search" data-loadout-search placeholder="Name or effect" aria-label="Search your Conduits by name, element or effect" autocomplete="off">', true)}
      ${field('Rarity', `<select class="lk-select" data-loadout-filter="rarity" data-native-select aria-label="Filter by rarity">${(['', ...rarityOrder] as RarityFilter[]).map(rarity => option(rarity, rarity || 'All', view.rarity)).join('')}</select>`)}
      ${field('Status', `<select class="lk-select" data-loadout-filter="equipment" data-native-select aria-label="Filter by equipment">${([['all', 'All'], ['equipped', 'Equipped'], ['unequipped', 'Unequipped']] as const).map(([value, label]) => option(value, label, view.equipment)).join('')}</select>`)}
      ${field('Sort', `<select class="lk-select" data-loadout-sort data-native-select aria-label="Sort Conduits">${(Object.keys(sortLabels) as ConduitLoadoutSort[]).map(key => option(key, sortLabels[key], view.sort)).join('')}</select>`)}
    </div>
    <div class="lk-col-bar"><p class="lk-gear-cue" data-loadout-target-cue aria-live="polite">${firstEmpty < 0 ? 'All slots full · select a slot to replace' : `Equipping to Slot ${firstEmpty + 1}`}</p>
      <p class="lk-col-results" data-loadout-search-status role="status">Showing ${owned.length} of ${owned.length} Conduits</p></div>`;
  const cards = owned.map((conduit, order) => {
    const level = account?.conduitUpgrades?.[conduit.id] ?? 0;
    const equipped = slots.includes(conduit.id);
    const reasons = artifactSlots.map((_, index) => equipReason(conduit, element, slots, index) ?? '');
    const reason = equipped ? null : firstEmpty < 0 ? 'All slots full' : reasons[firstEmpty] || null;
    return `<li class="lk-col-card lk-frame lk-gear-card"${equipped ? ' data-equipped' : ''} style="--lk-i:${Math.min(order, 12)}" ${omnicTheme(conduit.id)} data-loadout-conduit="${conduit.id}" data-conduit-drag="${conduit.id}" draggable="${!!account && !equipped}" data-loadout-name="${conduit.name}" data-loadout-rarity="${conduit.rarity}" data-rarity="${conduit.rarity}" data-loadout-level="${level}" data-loadout-order="${order}" data-loadout-reasons="${reasons.join('|')}">
      <span class="lk-col-art" aria-hidden="true">${conduitIcon(conduit.id, level)}</span>${equipped ? '<span class="lk-col-badge">Equipped</span>' : ''}
      <div class="lk-col-copy"><h3 class="lk-col-name">${conduit.name}</h3><span class="lk-col-tags"><span class="lk-col-own">${conduit.rarity} · +${level}</span>${conduitElement(conduit.id)}</span>
        ${equipped ? '' : `<p class="lk-col-line lk-gear-reason" data-loadout-reason${reason ? '' : ' hidden'}>${reason ?? ''}</p>`}</div>
      <div class="lk-col-actions">${button({ label: 'Details', variant: 'quiet', attrs: `data-loadout-rule="${conduit.id}" data-loadout-detail-level="${level}" aria-label="${conduit.name} details"` })}
        ${equipped ? '' : button({ label: 'Equip', variant: 'primary', disabled: !!reason || !account, attrs: `data-loadout-equip="${conduit.id}" data-loadout-owner="${owner}" data-loadout-target="${firstEmpty}"${!account ? ' data-loadout-locked' : ''}` })}</div></li>`;
  });
  return `<section class="lk-gear-owned-area" data-loadout-owned aria-label="Your Conduits">
    <header class="lk-gear-owned-head"><h2 class="lk-gear-owned-title">Your Conduits <small>${owned.length}</small></h2>${button({ label: 'Conduit Store', variant: 'quiet', attrs: 'data-page="conduit-store"' })}</header>
    ${tools}
    ${owned.length ? `<ul class="lk-col-grid lk-gear-grid" data-loadout-list aria-label="Owned Conduits">${cards.join('')}<li class="lk-gear-empty" data-loadout-search-empty hidden>No Conduits match your search or filters. Try another keyword or filter.</li></ul>`
      : '<p class="lk-col-line">You do not own any Conduits yet. Buy them in the Store or earn them in Awaken the Machines.</p>'}
  </section>`;
}

function memberTabs(owner: string, account: Account | null): string {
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

/** Full Conduit loadout screen for one Element-Bearer or captured creature (kit markup, D-498 N6b). */
export function conduitLoadout(owner: string, name: string, element: ElementId, account: Account | null): string {
  const slots = slotsFor(owner, account);
  const captured = !isStarterId(owner);
  const filled = slots.filter((entry) => entry !== null).length;
  const shortName = isStarterId(owner) ? getStarter(owner).name : name;
  const hasEquipment = filled > 0 || !!(isStarterId(owner) && account?.masterEquipment?.[owner]);
  const loadout = panel(`${masterRow(owner, account)}
      <ol class="lk-gear-slots" aria-label="Ordinary Conduit slots">${artifactSlots.map((_, index) => slotCard(owner, captured, element, slots, index, account)).join('')}</ol>
      <div class="lk-gear-selection"><span class="lk-eyebrow" data-loadout-selected-name>Select or drag a slot</span>${slots.map((id, index) => id ? `<div class="lk-gear-slot-actions" data-loadout-actions-for="${index}" hidden>
        ${button({ label: 'Details', variant: 'quiet', attrs: `data-loadout-rule="${id}" data-loadout-detail-level="${account?.conduitUpgrades?.[id] ?? 0}"` })}
        ${button({ label: 'Move / swap', variant: 'quiet', disabled: !account, attrs: `data-loadout-move="${index}"` })}
        ${button({ label: 'Upgrade', variant: 'quiet', attrs: `data-page="conduit-upgrade" data-upgrade-target="${id}"` })}
        ${button({ label: 'Remove', variant: 'quiet', disabled: !account, attrs: `data-loadout-unequip="${index}" data-loadout-owner="${owner}"` })}</div>` : '').join('')}</div>
`,
  { title: `Loadout · ${filled} of ${conduitSlotCount}`, glyph: uiIcon('weapon'), attrs: 'data-loadout-slots aria-label="Loadout"' });
  const loadoutActions = `${account ? totalBonuses(owner, account) : ''}${button({ label: 'Unequip All', variant: 'quiet', disabled: !(hasEquipment && account), attrs: `data-loadout-clear data-loadout-owner="${owner}" aria-label="Unequip all Conduits${captured ? '' : ', including Master'} from ${escapeDialogText(shortName)}"` })}`;
  return `<section class="lk-gear" data-conduit-loadout aria-label="${name} equipment" data-character-equipment="${owner}" data-loadout-signature="${slots.map(entry => entry ?? '').join(',')}" data-loadout-first-empty="${slots.indexOf(null)}">
    <div class="lk-gear-bar">${memberTabs(owner, account)}<p id="conduit-equipment-result" class="lk-team-result" role="status"></p><span class="lk-gear-bar-actions">${loadoutActions}${account ? conduitConfigurationsPanel(account, owner) : ''}</span></div>
    <div class="lk-gear-layout">${loadout}${ownedList(owner, element, slots, account)}</div>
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
  const next = document.createElement('template');
  next.innerHTML = conduitLoadout(owner, name, element, account);
  const openDialogs = new Set(Array.from(current.querySelectorAll<HTMLDialogElement>('dialog[open]')).map(dialog => dialog.id));
  next.content.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => { dialog.open = openDialogs.has(dialog.id); });
  morphElement(current, next.innerHTML);
  if (view.target?.owner === owner) view.target.signature = current.dataset.loadoutSignature ?? '';
  current.querySelectorAll<HTMLDetailsElement>('[data-config-equipment]').forEach(details => {
    details.open = expandedConfigurations.includes(details.closest<HTMLElement>('[data-config-index]')?.dataset.configIndex);
  });
  applyLoadoutView(host);
  return true;
}
