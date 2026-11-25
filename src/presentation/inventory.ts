import { plainEffect } from './effect-copy';
import { type Account } from '../game/account';
import { conduits, conduitEffect } from '../content/conduits';
import { mechanicalComponentIcon } from './mechanical-component-icon';
import { currencyIcon } from './currency-icon';
import { conduitIcon } from './conduit-store';
import { conduitElement } from './conduit-element';
import { materialArt, materialName } from '../content/dungeon-art';
import { assetUrl } from './portrait';
import { informationDialog, informationTopics } from './information';
import { masterChest, masterConduits as allMasters } from '../content/master-conduits';
import { radiantMasterEffect } from './master-text';
import { characterReleased, materialReleased } from '../content/release-visibility';
const masterConduits = allMasters.filter(master => characterReleased(master.character));
import { masterChestIcon, masterConduitIcon } from './master-conduits';
import { getStarter } from '../content/starters';
import { specialtyMaterials } from '../content/infusions';
import { roseMaterials } from '../content/roses';
import { calamiticMaterials, isCalamiticMaterialId } from '../content/calamitic-materials';
import { elementalMaterials, elements, materialRarities, machineStageCount } from '../content/activities';
import { escapeDialogText } from './game-dialog';
import { mechanicalComponents, machineComponentRulesText } from '../content/mechanical-components';
import { calamityChest, parseCalamityChestId } from '../content/calamity';
import { calamityLoot, calamityChestIcon } from './calamity';
import { conduitGlossary } from '../content/conduit-glossary';
import { catalogInformation } from './information-layout';
import { button, chip, screen, segmented, stat, statRow, text, type Html } from '../ui-kit/html';

export type InventoryTab = 'materials' | 'conduits';
export type InventorySection = InventoryTab;
export type InventorySections = Record<InventorySection, boolean>;
export const defaultInventorySections: Readonly<InventorySections> = { materials: true, conduits: true };
export interface InventoryFilters { query: string; type: string; rarity: string; element: string; sort: 'rarity' | 'level' | 'name' }
export const defaultInventoryFilters: Readonly<InventoryFilters> = { query: '', type: '', rarity: '', element: '', sort: 'rarity' };

function itemMetadata(name: string, type: string, rarity = '', element = '', level = 0): string {
  return `data-inventory-entry data-item-name="${escapeDialogText(name)}" data-item-type="${type}" data-item-rarity="${rarity}" data-item-level="${level}"${rarity ? ` data-rarity="${rarity}"` : ''} data-item-elements="${element}"`;
}

function inventoryInspectionTemplate(id: string, name: string, art: string, badge: string, rows: readonly [string, string][], description: string, extra = '', descriptionHtml = false): string {
  const safeName = escapeDialogText(name);
  return `<template data-inventory-inspection-template="${escapeDialogText(id)}" data-inspection-name="${safeName}">
      <div class="inventory-inspection-art">${art}</div><div class="inventory-inspection-details">
        ${badge ? `<span class="inventory-inspection-badge">${escapeDialogText(badge)}</span>` : ''}
        ${rows.some(([label]) => label === 'Level') ? `<p class="inventory-inspection-level">${escapeDialogText(rows.find(([label]) => label === 'Level')?.[1] ?? '')}<span>level</span></p>` : ''}
        <dl>${rows.map(([label, value]) => `<div><dt>${escapeDialogText(label)}</dt><dd>${escapeDialogText(value)}</dd></div>`).join('')}</dl>
        <p class="inventory-inspection-description">${descriptionHtml ? description : escapeDialogText(description)}</p>
        ${extra ? `<p class="inventory-inspection-extra">${escapeDialogText(extra)}</p>` : ''}
      </div>
    </template>`;
}

function inventoryInspectionDialog(): string {
  return `<dialog class="information-modal lk-dialog inventory-inspection" id="inventory-item-inspection" aria-labelledby="inventory-inspection-heading">
    <header class="drawer-heading"><h2 id="inventory-inspection-heading" tabindex="-1"></h2><button type="button" class="drawer-close" data-close-information aria-label="Close item details">&times;</button></header>
    <div class="inventory-inspection-content" data-inventory-inspection-content aria-live="polite"></div>
    <nav class="inventory-inspection-nav" aria-label="Owned item details">
      <button type="button" data-inventory-inspection-step="-1" aria-label="Previous item">&lsaquo;</button>
      <span data-inventory-inspection-count aria-live="polite"></span>
      <button type="button" data-inventory-inspection-step="1" aria-label="Next item">&rsaquo;</button>
    </nav>
  </dialog>`;
}

function materialMetadata(id: string): string {
  const calamitic = calamiticMaterials.find(entry => entry.id === id);
  const ordinary = elementalMaterials.find(entry => entry.id === id);
  const rose = roseMaterials.find(entry => entry.id === id);
  const specialty = specialtyMaterials.find(entry => entry.id === id);
  return itemMetadata(materialName(id), calamitic ? 'calamitic' : 'materials', calamitic?.rarity ?? ordinary?.rarity ?? rose?.rarity ?? '',
    ordinary?.elementId ?? (specialty ? elements.filter(element => id.startsWith(`${element.infusion}-`)).map(element => element.id).join(' ') : ''));
}

/** A kit pill that opens one of the shared information dialogs (their look moves with the dialogs in N8). */
function information(id: string, title: string, content: string, label = 'Information'): string {
  return `${button({ label: text(label), variant: 'quiet', attrs: `data-information="${id}" aria-haspopup="dialog"` })}${informationDialog(id, title, content, label)}`;
}

function inventoryInformation(): string {
  return information('inventory-information', 'Inventory', informationTopics('inventory-help', [
    { id: 'holdings', title: 'Finding items', summary: 'Counts and shared items', content: '<p>Counts show distinct item types, not total quantities. The "No element" filter shows items shared by several elements.</p>' },
    { id: 'materials', title: 'Materials', summary: 'Sources and banner bundles', content: '<p>Earned in Story, elemental dungeons, Heaven, Abyss and Passion of Crimson Roses.</p><p>Summon bundles contain Common, Uncommon or Rare materials: one random element on Standard, Rosethorn on Roses. Duplicate Element-Bearers give larger Rare bundles.</p>' },
    { id: 'conduits', title: 'Conduits', summary: 'Where to get them', content: '<p>Common: Conduit Store. Rare, Legendary and Omnic: Awaken the Machines. Summons can also award a Legendary bonus.</p><p>Unlock once, equip across your squad. Upgrade with Broken Mechanical Components.</p>' },
    { id: 'conduit-terms', title: 'Conduit terms', summary: 'Words used in Conduit effects', content: `<dl class="conduit-glossary">${conduitGlossary.map(entry => `<dt>${entry.term}</dt><dd>${entry.definition}</dd>`).join('')}</dl>` },
    { id: 'masters', title: 'Masters & chests', summary: 'Sources and selection', content: `<p>${masterChest.name}s: ${masterChest.chance * 100}% from the stage ${machineStageCount} Machines boss; two guaranteed in each Calamity EX+3 chest.</p><p>Choose any unowned released Master, even for an unowned Element-Bearer. Masters are character-specific and cannot be upgraded.</p><p>Each changes its bearer's Health, Attack, Defense or Recovery and strengthens one ability. Without a Master, stats are unchanged. Chests stay unopened once you own all ${masterConduits.length}.</p>` },
  ]));
}
export function isInventoryTab(value: unknown): value is InventoryTab {
  return value === 'materials' || value === 'conduits';
}

function materialDescription(id: string): string {
  materialName(id);
  if (id.endsWith('-weapon') && specialtyMaterials.some(material => material.id === id)) {
    return 'Weapon material. No current use.';
  }
  if (id.endsWith('-level') && specialtyMaterials.some(material => material.id === id)) {
    return 'Levels matching Element-Bearers in Legendary and Omnic forms.';
  }
  if (id.endsWith('-evolution') && specialtyMaterials.some(material => material.id === id)) {
    return 'Evolves matching Element-Bearers into late forms.';
  }
  if (isCalamiticMaterialId(id)) {
    const source = calamiticMaterials.find(material => material.id === id)?.source;
    return source ? `Levels and evolves Calamitic Element-Bearers. Found in ${source}.` : 'Calamitic material.';
  }
  if (roseMaterials.some(material => material.id === id)) {
    return 'Levels and evolves Rosetta, Thornia and Crinso.';
  }
  return 'Levels and evolves matching Element-Bearers.';
}

/** One owned item: art, name, one line and the exact count. Inspectable items open the shared item dialog. */
function itemCard(o: { hooks: string; art: Html; name: string; meta?: Html; count: number; inspect?: { id: string; template: Html }; actions?: Html; equipped?: boolean; accent?: string; index: number }): Html {
  const inner = `<span class="lk-inv-art" aria-hidden="true">${o.art}</span><span class="lk-inv-copy"><strong class="lk-inv-name">${text(o.name)}</strong>${o.meta ? `<small class="lk-inv-meta">${o.meta}</small>` : ''}</span><span class="lk-inv-count">×${o.count.toLocaleString('en-US')}</span>`;
  const card = o.inspect
    ? `<button type="button" class="lk-inv-card" data-inventory-inspect="${escapeDialogText(o.inspect.id)}" aria-label="Inspect ${escapeDialogText(o.name)}, owned ${o.count.toLocaleString('en-US')}">${inner}</button>${o.inspect.template}`
    : `<div class="lk-inv-card">${inner}</div>`;
  return `<li class="lk-inv-item lk-frame" style="--lk-i:${Math.min(o.index, 12)}" ${o.hooks}${o.accent ? ` data-accent="${o.accent}"` : ''}>${o.equipped ? `<span class="lk-inv-tag">${chip('Equipped', { on: true })}</span>` : ''}${card}${o.actions ? `<div class="lk-inv-actions">${o.actions}</div>` : ''}</li>`;
}

function materialArtwork(id: string, full = false): Html {
  const art = materialArt(id);
  return art ? `<img src="${assetUrl(`materials/${art}.png`)}" alt=""${full ? '' : ' aria-hidden="true" width="256" height="256" loading="lazy"'}>` : '<span class="lk-inv-pending">Artwork pending</span>';
}

export function inventoryView(account: Account | null, selected: InventoryTab = 'materials', _sections: Readonly<InventorySections> = defaultInventorySections, filters: Readonly<InventoryFilters> = defaultInventoryFilters, arrive = false): string {
  const materials = Object.entries(account?.materials ?? {}).filter(([id, amount]) => amount > 0 && materialReleased(id));
  const components = account?.mechanicalComponents ?? 0;
  const calamityChests = Object.entries(account?.calamityChests ?? {}).filter(([, count]) => count > 0);
  const resourceCount = materials.length + (components > 0 ? 1 : 0) + calamityChests.length + ((account?.masterChests ?? 0) > 0 ? 1 : 0);
  const ownedConduits = conduits.filter((conduit) => (account?.conduits?.[conduit.id] ?? 0) > 0);
  const ownedMasters = masterConduits.filter(entry => account?.masterConduits?.[entry.id] === 1);
  let index = 0;
  const chestItems = calamityChests.map(([id, count]) => {
    const { activity, tier } = parseCalamityChestId(id);
    const chest = calamityChest(activity, tier);
    return itemCard({ hooks: `data-inventory-chest="${id}" ${itemMetadata(chest.name, 'chests')}`, art: calamityChestIcon(tier), name: chest.name, meta: 'Calamity chest', count, index: index++,
      actions: `${information(`inventory-${id}-loot`, 'Calamity chest · View Loot', calamityLoot(activity, tier), 'View Loot')}${button({ label: 'Open', variant: 'primary', attrs: `data-open-calamity-chest="${id}"` })}` });
  }).join('') + ((account?.masterChests ?? 0) > 0 ? itemCard({ hooks: `data-inventory-chest="${masterChest.id}" ${itemMetadata(masterChest.name, 'chests')}`, art: masterChestIcon(), name: masterChest.name,
    meta: 'Choose one unowned Omnic Master', count: account?.masterChests ?? 0, index: index++,
    actions: `${information('inventory-chest-details', masterChest.name, catalogInformation({ name: masterChest.name, art: masterChestIcon(), effects: ['Choose one unowned Omnic Master. Equip it in Team.'], acquisition: `Final Awaken the Machines boss: ${masterChest.chance * 100}% per defeat. Each Calamity EX+3 chest: two. Extra chests stay unopened once you own every Master.` }), 'Details')}
      ${button({ label: 'Open', variant: 'primary', disabled: ownedMasters.length === masterConduits.length, attrs: `data-open-master-chest aria-label="Open ${masterChest.name} · Choose a Master"` })}` }) : '');
  const ordinaryMaterials = materials.filter(([id]) => !isCalamiticMaterialId(id));
  const calamiticMaterialItems = materials.filter(([id]) => isCalamiticMaterialId(id));
  const renderMaterials = (items: typeof materials) => items.map(([id, amount]) => {
    const name = materialName(id);
    const rarity = materialRarities.find(value => id.includes(value.toLowerCase())) ?? calamiticMaterials.find(entry => entry.id === id)?.rarity ?? '';
    const element = elements.find(value => id.startsWith(`${value.infusion}-`));
    const inspectionRows: [string, string][] = [['Type', isCalamiticMaterialId(id) ? 'Calamitic material' : 'Material'], ['Owned', amount.toLocaleString('en-US')]];
    if (rarity) inspectionRows.splice(1, 0, ['Rarity', rarity]);
    if (element) inspectionRows.splice(1, 0, ['Element', element.name]);
    return itemCard({ hooks: `data-inventory-material="${id}" ${materialMetadata(id)}`, art: materialArtwork(id), name, meta: text([rarity, element?.name].filter(Boolean).join(' · ') || 'Material'), count: amount, index: index++,
      inspect: { id: `material:${id}`, template: inventoryInspectionTemplate(`material:${id}`, name, materialArtwork(id, true), rarity || 'Material', inspectionRows, materialDescription(id)) } });
  }).join('');
  const componentDescription = "Upgrades ordinary Conduits up to +5; Conduit Upgrade shows costs. Masters can't be upgraded.";
  const componentItem = components > 0 ? itemCard({ hooks: `data-inventory-resource="${mechanicalComponents.id}" ${itemMetadata(mechanicalComponents.name, 'components')}`, art: mechanicalComponentIcon(), name: mechanicalComponents.name, meta: 'Conduit upgrades', count: components, index: index++,
    inspect: { id: 'resource:mechanical-components', template: inventoryInspectionTemplate('resource:mechanical-components', mechanicalComponents.name, mechanicalComponentIcon(), 'Resource', [['Type', 'Component'], ['Owned', components.toLocaleString('en-US')]], componentDescription, machineComponentRulesText) } }) : '';
  index = 0;
  const conduitItems = ownedConduits.map(conduit => {
    const level = account?.conduitUpgrades?.[conduit.id] ?? 0;
    const amount = account?.conduits?.[conduit.id] ?? 0;
    const equipped = Object.values(account?.conduitEquipment ?? {}).some(slots => slots?.includes(conduit.id));
    const effect = plainEffect(escapeDialogText(conduitEffect(conduit, level)));
    return itemCard({ hooks: `data-inventory-conduit="${conduit.id}" ${itemMetadata(conduit.name, 'conduits', conduit.rarity, conduit.element ?? '', level)}`, accent: conduit.rarity === 'Omnic' ? conduit.element : undefined, art: conduitIcon(conduit.id, level), name: conduit.name,
      meta: `${conduitElement(conduit.id)}${text(conduit.rarity)} · +${level} / 5`, count: amount, equipped, index: index++,
      inspect: { id: `conduit:${conduit.id}`, template: inventoryInspectionTemplate(`conduit:${conduit.id}`, conduit.name, conduitIcon(conduit.id, level), conduit.rarity,
        [['Rarity', conduit.rarity], ['Level', `${level} / 5`], ['Equipped', equipped ? 'Equipped' : 'Not equipped'], ['Owned', amount.toLocaleString('en-US')]],
        effect, `${conduit.lore} Equip in Team; equipping does not consume a copy.`, true) } });
  }).join('');
  const masterItems = ownedMasters.map(entry => {
    const bearer = getStarter(entry.character);
    const equipped = account?.masterEquipment?.[entry.character] === entry.id;
    const effect = plainEffect(escapeDialogText(radiantMasterEffect(entry.id)));
    return itemCard({ hooks: `data-inventory-master="${entry.id}" ${itemMetadata(`${entry.name} ${bearer.name}`, 'masters', entry.rarity, bearer.elementId)}`, accent: bearer.elementId, art: masterConduitIcon(entry.id), name: entry.name,
      meta: `Omnic Master · ${text(bearer.name)}`, count: 1, equipped, index: index++,
      inspect: { id: `master:${entry.id}`, template: inventoryInspectionTemplate(`master:${entry.id}`, entry.name, masterConduitIcon(entry.id), 'Omnic Master', [['Rarity', entry.rarity], ['Equipped', equipped ? `Equipped by ${bearer.name}` : 'Not equipped'], ['Owned', '1']], effect, `${bearer.name} only · Cannot be upgraded. ${entry.lore}`, true) } });
  }).join('');
  const conduitCount = ownedConduits.length + ownedMasters.length;
  const empty = (tab: InventoryTab) => `<div class="lk-inv-empty"><h3>${tab === 'materials' ? 'No resources yet' : 'No Conduits owned yet'}</h3></div>`;
  const disabled = !account ? ' disabled' : '';
  const option = (value: string, label: string, current: string) => `<option value="${value}"${current === value ? ' selected' : ''}>${label}</option>`;
  const wallet = statRow([
    stat({ label: 'Prismatica', value: account ? account.fractalis.toLocaleString('en-US') : 'Unavailable', icon: currencyIcon('fractalis') }),
    stat({ label: 'Null-Prismatica', value: account ? account.lycalis.toLocaleString('en-US') : 'Unavailable', icon: currencyIcon('lycalis') }),
    stat({ label: 'Calamitic Tokens', value: account ? (account.calamiticTokens ?? 0).toLocaleString('en-US') : 'Unavailable', icon: currencyIcon('calamitic-tokens') }),
  ], 'data-inventory-wallet aria-label="Balances"');
  const elementChips = segmented({ label: 'Filter by element', attrs: 'data-inventory-chip-set="element"', options: ([
    ['', 'All'], ...elements.map(element => [element.id, element.name] as const), ['none', 'Shared'] as const,
  ] as const).map(([value, label]) => ({ label: text(label), attrs: `data-inventory-chip="element" data-inventory-value="${value}"${value && value !== 'none' ? ` data-accent="${value}"` : ''}${disabled}`, selected: filters.element === value || (!filters.element && value === '') })) });
  const tools = `<div class="lk-inv-tools" role="search" aria-label="Find owned items">
      <label class="lk-inv-field lk-inv-search"><span class="lk-eyebrow">Search</span><input class="lk-input" type="search" data-inventory-query placeholder="Item name" aria-label="Search items" value="${escapeDialogText(filters.query)}"${disabled}></label>
      <label class="lk-inv-field"><span class="lk-eyebrow">Type</span><select class="lk-select" data-native-select data-inventory-filter="type" aria-label="Item type"${disabled}>${[
        ['', 'All types'], ['materials', 'Materials'], ['calamitic', 'Calamitic materials'], ['conduits', 'Conduits'], ['masters', 'Master Conduits'], ['chests', 'Chests'], ['components', 'Components'],
      ].map(([value, label]) => option(value, label, filters.type)).join('')}</select></label>
      <label class="lk-inv-field"><span class="lk-eyebrow">Rarity</span><select class="lk-select" data-native-select data-inventory-filter="rarity" aria-label="Rarity"${disabled}>${[['', 'All rarities'], ...materialRarities.map(rarity => [rarity, rarity]), ['Calamitic', 'Calamitic'], ['none', 'No rarity']].map(([value, label]) => option(value, label, filters.rarity)).join('')}</select></label>
      <label class="lk-inv-field"><span class="lk-eyebrow">Sort</span><select class="lk-select" data-native-select data-inventory-sort aria-label="Sort by"${disabled}>${[
        ['rarity', 'Rarity (highest first)'], ['level', 'Upgrade level (highest first)'], ['name', 'Name (A–Z)'],
      ].map(([value, label]) => option(value, label, filters.sort)).join('')}</select></label>
      <select hidden data-native-select data-inventory-filter="element" aria-label="Element"${disabled}>${[['', 'All elements'], ...elements.map(element => [element.id, element.name]), ['none', 'No element']].map(([value, label]) => option(value, label, filters.element)).join('')}</select>
      ${button({ label: 'Clear', variant: 'quiet', disabled: !account, attrs: 'data-inventory-clear' })}
    </div>
    <div class="lk-inv-chips">${elementChips}</div>`;
  const tabs = `<div class="lk-seg lk-inv-tabs" role="tablist" aria-label="Inventory sections">${([
    ['materials', 'Resources &amp; Items', account ? resourceCount : 'Unavailable'],
    ['conduits', 'Conduits', account ? conduitCount : 'Unavailable'],
  ] as const).map(([tab, label, count]) => `<button type="button" role="tab" id="inventory-tab-${tab}" data-inventory-tab="${tab}" aria-controls="inventory-panel-${tab}" aria-selected="${selected === tab}" tabindex="${selected === tab ? 0 : -1}">${label} · ${count}</button>`).join('')}</div>`;
  const section = (tab: InventoryTab, content: Html) => `<section class="lk-panel lk-inv-panel" id="inventory-panel-${tab}" role="tabpanel" aria-labelledby="inventory-tab-${tab}" data-inventory-section="${tab}"${selected === tab ? '' : ' hidden'}>${content}</section>`;
  const body = `<div class="lk-inv" data-inventory-root data-inventory-active-tab="${selected}" aria-label="Inventory holdings">
    ${wallet}
    ${!account ? '<p class="lk-inv-alert" role="alert">Currency inventory unavailable. Check the save error.</p>' : ''}
    ${tools}
    <div class="lk-inv-bar">${tabs}<p class="lk-inv-results" data-inventory-results role="status"${!account ? ' hidden' : ''}></p></div>
    ${section('materials', !account ? '<p role="alert">Resource inventory unavailable. Check the save error.</p>' : resourceCount
      ? `<ul class="lk-inv-grid" aria-label="Resources and items">${chestItems}${componentItem}${renderMaterials(ordinaryMaterials)}${renderMaterials(calamiticMaterialItems)}</ul>` : empty('materials'))}
    ${section('conduits', !account ? '<p role="alert">Conduit inventory unavailable. Check the save error.</p>' : conduitCount
      ? `<ul class="lk-inv-grid" aria-label="Owned Conduits">${conduitItems}${masterItems}</ul>` : empty('conduits'))}
    ${inventoryInspectionDialog()}
  </div>`;
  return screen({ page: 'inventory', title: 'Inventory', flavour: 'Everything you carry between the beacons.', arrive, actions: inventoryInformation(), body });
}

export function inventorySections(host: HTMLElement): InventorySections {
  const state = { ...defaultInventorySections };
  host.querySelectorAll<HTMLElement>('[data-inventory-section]').forEach(panel => {
    const section = panel.dataset.inventorySection;
    if (!isInventoryTab(section)) throw new Error('Unknown Inventory category.');
    state[section] = !panel.hidden;
  });
  return state;
}

export function inventoryFilters(host: HTMLElement): InventoryFilters {
  const query = host.querySelector<HTMLInputElement>('[data-inventory-query]');
  if (!query) throw new Error('Inventory search is missing.');
  const state = { ...defaultInventoryFilters, query: query.value };
  for (const key of ['type', 'rarity', 'element'] as const) {
    const control = host.querySelector<HTMLSelectElement>(`[data-inventory-filter="${key}"]`);
    if (!control) throw new Error('Inventory filter is missing.');
    state[key] = control.value;
  }
  const sort = host.querySelector<HTMLSelectElement>('[data-inventory-sort]');
  if (!sort || (sort.value !== 'rarity' && sort.value !== 'level' && sort.value !== 'name')) throw new Error('Inventory sort is missing or invalid.');
  state.sort = sort.value;
  return state;
}

function sortInventoryItems(host: HTMLElement, sort: InventoryFilters['sort']): void {
  const rarityRank: Record<string, number> = Object.fromEntries([...materialRarities, 'Calamitic'].map((rarity, index) => [rarity, index]));
  const groups = new Set(Array.from(host.querySelectorAll<HTMLElement>('[data-inventory-entry]'), item => item.parentElement).filter((parent): parent is HTMLElement => parent !== null));
  for (const group of groups) {
    const items = Array.from(group.querySelectorAll<HTMLElement>(':scope > [data-inventory-entry]'));
    items.sort((a, b) => {
      const byRarity = (rarityRank[b.dataset.itemRarity ?? ''] ?? -1) - (rarityRank[a.dataset.itemRarity ?? ''] ?? -1);
      const byLevel = Number(b.dataset.itemLevel ?? 0) - Number(a.dataset.itemLevel ?? 0);
      const byName = (a.dataset.itemName ?? '').localeCompare(b.dataset.itemName ?? '');
      return sort === 'name' ? byName : sort === 'level' ? byLevel || byRarity || byName : byRarity || byLevel || byName;
    });
    items.forEach(item => group.append(item));
  }
}

export function bindInventory(host: HTMLElement, onSelect: (tab: InventoryTab) => void, onToggle?: (state: InventorySections) => void, onFilter?: (state: InventoryFilters) => void): void {
  const inventory = host.querySelector<HTMLElement>('[data-inventory-root]');
  if (!inventory) return;
  const tabs = Array.from(host.querySelectorAll<HTMLButtonElement>('[data-inventory-tab]'));
  const select = (tab: InventoryTab, focus = false): void => {
    for (const button of tabs) {
      const active = button.dataset.inventoryTab === tab;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      if (active && focus) button.focus({ preventScroll: true });
    }
    host.querySelectorAll<HTMLElement>('[data-inventory-section]').forEach(panel => { panel.hidden = panel.dataset.inventorySection !== tab; });
    inventory.dataset.inventoryActiveTab = tab;
    onSelect(tab);
    onToggle?.(inventorySections(host));
  };
  const current = (): InventoryTab => {
    const tab = tabs.find(button => button.getAttribute('aria-selected') === 'true')?.dataset.inventoryTab;
    return isInventoryTab(tab) ? tab : 'materials';
  };
  const inspectionDialog = host.querySelector<HTMLDialogElement>('#inventory-item-inspection');
  if (!inspectionDialog) throw new Error('Inventory item inspection is missing.');
  const inspectionContent = inspectionDialog.querySelector<HTMLElement>('[data-inventory-inspection-content]');
  const inspectionTitle = inspectionDialog.querySelector<HTMLElement>('#inventory-inspection-heading');
  const inspectionCount = inspectionDialog.querySelector<HTMLElement>('[data-inventory-inspection-count]');
  const inspectionSteps = Array.from(inspectionDialog.querySelectorAll<HTMLButtonElement>('[data-inventory-inspection-step]'));
  if (!inspectionContent || !inspectionTitle || !inspectionCount || inspectionSteps.length !== 2) throw new Error('Inventory item inspection controls are missing.');
  let inspectionItems: HTMLElement[] = [];
  let inspectionIndex = -1;
  const showInspection = (index: number, open: boolean): void => {
    const item = inspectionItems[index];
    if (!item) throw new Error('Inventory item selection is unavailable.');
    const template = item.querySelector<HTMLTemplateElement>('template[data-inventory-inspection-template]');
    if (!template) throw new Error('Inventory item details are missing.');
    inspectionIndex = index;
    inspectionTitle.textContent = template.dataset.inspectionName ?? '';
    inspectionContent.replaceChildren(template.content.cloneNode(true));
    inspectionCount.textContent = `${index + 1} / ${inspectionItems.length}`;
    inspectionSteps.forEach(button => { button.disabled = inspectionItems.length < 2; });
    if (open && !inspectionDialog.open) {
      inspectionDialog.showModal();
      inspectionTitle.focus({ preventScroll: true });
    }
  };
  host.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest<HTMLButtonElement>('[data-inventory-inspect]');
    if (trigger) {
      const panel = trigger.closest<HTMLElement>('[data-inventory-section]');
      const selectedItem = trigger.closest<HTMLElement>('[data-inventory-entry]');
      if (!panel || !selectedItem) throw new Error('Inventory item location is missing.');
      inspectionItems = Array.from(panel.querySelectorAll<HTMLElement>('[data-inventory-entry]'))
        .filter(item => item.dataset.menuFiltered !== 'true' && item.querySelector('[data-inventory-inspect]'));
      const index = inspectionItems.indexOf(selectedItem);
      if (index < 0) throw new Error('Inventory item is not in the current results.');
      showInspection(index, true);
      return;
    }
    const step = event.target.closest<HTMLButtonElement>('[data-inventory-inspection-step]');
    if (!step || !inspectionDialog.open || inspectionItems.length < 2) return;
    const direction = Number(step.dataset.inventoryInspectionStep);
    if (direction !== -1 && direction !== 1) throw new Error('Invalid inventory inspection direction.');
    showInspection((inspectionIndex + direction + inspectionItems.length) % inspectionItems.length, false);
  });
  const update = (): void => {
    const state = inventoryFilters(host);
    const query = state.query.trim().toLowerCase();
    const active = Boolean(query || state.type || state.rarity || state.element);
    const items = Array.from(host.querySelectorAll<HTMLElement>('[data-inventory-entry]'));
    for (const item of items) {
      const data = item.dataset;
      const hidden = !(data.itemName?.toLowerCase().includes(query)
        && (!state.type || data.itemType === state.type || (state.type === 'conduits' && data.itemType === 'masters'))
        && (!state.rarity || (state.rarity === 'none' ? !data.itemRarity : data.itemRarity === state.rarity))
        && (!state.element || (state.element === 'none' ? !data.itemElements : data.itemElements?.split(' ').includes(state.element))));
      item.dataset.menuFiltered = String(hidden);
      item.hidden = hidden;
    }
    sortInventoryItems(host, state.sort);
    const visibleIn = (tab: InventoryTab): number => Array.from(host.querySelectorAll<HTMLElement>(`[data-inventory-section="${tab}"] [data-inventory-entry]`)).filter(item => !item.hidden).length;
    const wanted: InventoryTab | null = state.type === 'conduits' || state.type === 'masters' ? 'conduits' : state.type ? 'materials' : null;
    if (wanted && wanted !== current()) select(wanted);
    else if (active && !visibleIn(current())) {
      const other: InventoryTab = current() === 'materials' ? 'conduits' : 'materials';
      if (visibleIn(other)) select(other);
    }
    const count = items.filter(item => item.dataset.menuFiltered !== 'true').length;
    const result = host.querySelector<HTMLElement>('[data-inventory-results]');
    if (!result) throw new Error('Inventory results status is missing.');
    result.textContent = count ? `${count} of ${items.length} owned item types${active ? ' match' : ''}.`
      : active ? 'No owned items match. Change your search or filters.' : '';
    inventory.dataset.inventoryActiveTab = current();
    host.querySelectorAll<HTMLButtonElement>('[data-inventory-chip]').forEach(button => {
      const key = button.dataset.inventoryChip;
      if (key !== 'element' && key !== 'rarity') throw new Error('Unknown Inventory filter chip.');
      const value = state[key];
      button.setAttribute('aria-pressed', String(button.dataset.inventoryValue === value || (!value && !button.dataset.inventoryValue)));
    });
    // With nothing owned, the panel's own empty heading already says so; an unavailable save shows its alert instead.
    const unavailable = host.querySelector<HTMLInputElement>('[data-inventory-query]')?.disabled ?? false;
    result.hidden = unavailable || (!count && !active);
    onFilter?.(state);
  };
  host.querySelector('[data-inventory-query]')?.addEventListener('input', update);
  host.querySelectorAll('[data-inventory-filter]').forEach(control => control.addEventListener('change', update));
  host.querySelector('[data-inventory-sort]')?.addEventListener('change', update);
  host.querySelectorAll<HTMLButtonElement>('[data-inventory-chip]').forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.inventoryChip;
      if (key !== 'element' && key !== 'rarity') throw new Error('Unknown Inventory filter chip.');
      const control = host.querySelector<HTMLSelectElement>(`[data-inventory-filter="${key}"]`);
      if (!control) throw new Error('Inventory filter is missing.');
      control.value = button.dataset.inventoryValue ?? '';
      control.dispatchEvent(new Event('change'));
    });
  });
  host.querySelector('[data-inventory-clear]')?.addEventListener('click', () => {
    const query = host.querySelector<HTMLInputElement>('[data-inventory-query]')!;
    query.value = '';
    host.querySelectorAll<HTMLSelectElement>('[data-inventory-filter]').forEach(control => { control.value = ''; });
    const sort = host.querySelector<HTMLSelectElement>('[data-inventory-sort]');
    if (!sort) throw new Error('Inventory sort is missing.');
    sort.value = 'rarity';
    update();
    query.focus({ preventScroll: true });
  });
  update();
  tabs.forEach((button, index) => {
    button.addEventListener('click', () => {
      const tab = button.dataset.inventoryTab;
      if (!isInventoryTab(tab)) throw new Error('Unknown Inventory category.');
      if (tab !== current()) select(tab);
    });
    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const tab = tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].dataset.inventoryTab;
      if (isInventoryTab(tab)) select(tab, true);
    });
  });
}
