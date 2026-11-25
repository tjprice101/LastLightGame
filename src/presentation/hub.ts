import { rolePerkRow } from './intrinsic-perks';
import { squadMemberLimit } from '../content/squad-rules';
import { getStarter, isStarterId, starterVow, type Starter } from '../content/starters';
import { resolveFighter, formatStat, shatterGauge } from '../content/combat';
import { artifactSlots, characterGrowth, characterLevelCap, characterRarity, displayEvolution, evolutionRarity, upgradePaths, characterLevelCost, characterEvolutionCost, characterEvolutionRequirement, levelingMaterialTiers, type CharacterProgress } from '../content/progression';
import { characterRating } from './character-rating';
import { portrait, portraitAttributes, assetUrl, characterFacing, characterFacingAttributes } from './portrait';
import { ascensionEntry } from './calamitic-ascension';
import { elementalReveal } from './reveal';
import { ownedCompanion } from './owned-companion';
import { abilityIcon } from './ability-icon';
import { getElement, type ElementId } from '../content/activities';
import { uiIcon } from './ui-icon';
import { materialArt, materialName } from '../content/dungeon-art';
import { emptyAccount, ownedProgress, equippedSquad, ownedCharacters, evolutionFodderOptions, fodderSelectionStatus, type Account } from '../game/account';
import { characterArt, characterName } from '../content/character-art';
import { characterRole } from './character-role';
import { currencyIcon } from './currency-icon';
import { inventoryView, type InventoryTab, type InventorySections, type InventoryFilters } from './inventory';
import { conduits, conduitEquipReason, conduitSlotCount, conduitEffect, type ConduitSlots, type ConduitUpgrades } from '../content/conduits';
import { conduitIcon } from './conduit-store';
import { conduitElement } from './conduit-element';
import { capturedProgress, resolveCapturedFighter, type CapturedCharacter } from '../game/character-instances';
import { creatures } from '../content/creatures';
import { capturedRating } from './owned-companion';
import { information } from './information';
import { getSummonBanner } from '../content/summon-banners';
import { bannerShowcase } from './banner-showcase';
import { statChange, statDirection } from './stat-change';
import { characterRoster } from './roster';
import { storyEncounter, storyRules } from '../content/story';
import { unlockedStoryStage } from '../game/account';
import { abilityStatuses, kitResource } from './ability-status';
import { readableEffect } from './effect-copy';
import { masterEquipment } from './master-conduits';
import { applyConduitSearch, conduitLoadout, filledConduitSlots } from './conduit-loadout';
import { phaseZeroStatsReady, statDisplayUnit } from '../content/phase-zero-stats';
import { displayStatLabels, type DisplayStatKey } from './stat-preview';
import { radiantAttunementSection, radiantCharacterLoadout, radiantCharacterSheet, radiantConvergenceRankPanel, radiantFlareArticle, radiantKitSections, radiantLeaderArticle, radiantPassiveArticle,
  radiantStatPreview, radiantStatsPanel, radiantUnavailable, radiantCompactOverview, radiantAttunementName } from './character-combat';
import { setKitBar, teamHeroStats } from './team-hero';
import { escapeDialogText } from './game-dialog';
import { bindMenuPagination, menuPager } from './menu-pagination';
import { formatMenuWorkspace } from './menu-workspace';

const radiantTabLabels: Partial<Record<string, string>> = {
  'upgrade-3': 'Passive & Leader Skills', 'upgrade-4': 'Sparkling Convergent Light',
  'upgrade-5': 'Glimmering Convergent Light', 'upgrade-6': 'Ultimate Convergence of Light',
};

export const characterTabs = [
  { id: 'overview', label: 'Overview', symbol: '01' },
  ...upgradePaths.map((path, index) => ({ id: path.id, label: radiantTabLabels[path.id] ?? path.name, symbol: `0${index + 2}` })),
  { id: 'equipment', label: 'Conduits', symbol: '09' },
] as const;

export function isCharacterTab(value: string): boolean {
  return characterTabs.some((tab) => tab.id === value);
}

export function stats(unit: Starter | CapturedCharacter, progress?: CharacterProgress, grouped = false, equipment?: ConduitSlots, upgrades?: ConduitUpgrades,
  master?: import('../content/master-conduits').MasterConduitId): string {
  const values = 'instanceId' in unit ? resolveCapturedFighter(unit, equipment, upgrades).stats : resolveFighter(unit.id, progress, equipment, upgrades, master).stats;
  const base = 'instanceId' in unit ? resolveCapturedFighter(unit).stats : resolveFighter(unit.id, progress).stats;
  const changed = master || equipment?.some((id) => id !== null);
  const labels = { ...displayStatLabels, ...(phaseZeroStatsReady ? {} : {
    damage: 'Attack Damage', critMultiplier: 'Critical Damage Multiplier', shatterCapacity: 'Elemental Gauge capacity',
  }) };
  const groups: { label: string; entries: DisplayStatKey[] }[] = [
    { label: 'Survival', entries: ['health', 'defense'] },
    { label: 'Offense', entries: ['damage', 'crit', 'critMultiplier', ...(phaseZeroStatsReady ? [] : ['elementalDamage'] as const)] },
    ...(phaseZeroStatsReady ? [{ label: 'Skills', entries: ['skillPower', 'skillDuration', 'skillEfficiency'] as DisplayStatKey[] }] : []),
    { label: 'Resource', entries: ['shatterCapacity', ...(phaseZeroStatsReady ? ['gaugeGain'] as const : [])] },
  ];
  const render = (entries: readonly DisplayStatKey[]): string => entries.map(key => {
    const label = labels[key];
    const unit = statDisplayUnit(key);
    const value = unit === '%' ? values[key] * 100 : values[key];
    const direction = statDirection(base[key], values[key]);
    const modified = changed && direction !== 'unchanged';
    return `<div><small>${label}</small><strong${modified ? ` class="stat-change stat-change--${direction}"` : ''}>${formatStat(value)}${unit}</strong>${modified ? `<small>Before Conduits: ${formatStat(unit === '%' ? base[key] * 100 : base[key])}${unit}</small>` : ''}${key === 'crit' && values.crit > 1 ? `<small class="elemental-crit-chance">Elemental Crit chance: ${formatStat(Math.min(100, (values.crit - 1) * 100))}%</small>` : ''}</div>`;
  }).join('');
  return grouped ? `<div class="character-stat-groups" aria-label="Current combat stats">${groups.map((group) =>
    `<section class="character-category"><h3>${group.label}</h3><div class="hub-stats">${render(group.entries)}</div></section>`).join('')}</div>`
    : `<div class="hub-stats" aria-label="Current combat stats">${render([
      ...groups[groups.length - 1].entries, ...groups.slice(0, -1).flatMap(group => group.entries),
    ])}</div>`;
}

function tabButtons(starter: Starter, current: string, dock = false, ids?: readonly string[]): string {
  const tabIcons = { 'upgrade-3': 'passive', 'upgrade-4': 'skill1', 'upgrade-5': 'skill2', 'upgrade-6': 'ultimate' } as const;
  const iconFor = (id: string): string => {
    if (id === 'upgrade-3' || id === 'upgrade-4' || id === 'upgrade-5' || id === 'upgrade-6') {
      return abilityIcon(starter.id, tabIcons[id]);
    }
    if (id === 'overview') return uiIcon('overview');
    if (id === 'upgrade-0') return uiIcon('evolution');
    if (id === 'upgrade-1') return uiIcon('level');
    if (id === 'equipment') return uiIcon('inventory');
    return '';
  };
  return characterTabs.filter((tab) => !ids || ids.includes(tab.id)).map((tab) => `<button type="button" class="${dock ? 'hub-dock-button' : 'hub-rail-button'}"
    data-character-tab="${tab.id}" ${dock ? '' : `aria-pressed="${current === tab.id}"`}>
    <span class="hub-symbol" aria-hidden="true">${iconFor(tab.id) || tab.symbol}</span><span>${tab.label}</span></button>`).join('');
}

function characterSection(tab: string): string {
  return tab === 'equipment' ? 'equipment' : tab === 'upgrade-0' || tab === 'upgrade-1' ? 'growth' : 'details';
}

function characterNavigation(starter: Starter, current: string): string {
  const selected = characterSection(current);
  return `<div class="character-sections" aria-label="Character sections">${[
    { id: 'details', tab: 'overview', label: 'Details' },
    { id: 'growth', tab: 'upgrade-1', label: 'Growth' },
    { id: 'equipment', tab: 'equipment', label: 'Conduits' },
  ].map((section) => `<button type="button" data-character-section-tab="${section.tab}" aria-pressed="${section.id === selected}">${section.label}</button>`).join('')}</div>` + [
    { id: 'details', label: 'Combat', ids: ['overview', 'upgrade-3', 'upgrade-4', 'upgrade-5', 'upgrade-6'] },
    { id: 'growth', label: 'Growth', ids: ['upgrade-0', 'upgrade-1'] },
    { id: 'equipment', label: 'Character', ids: ['equipment'] },
  ].map((group) => `<section class="character-nav-group" aria-label="${group.label}" data-character-section="${group.id}" ${group.id === selected ? '' : 'hidden'}>
    ${group.id === 'details' ? '<details class="character-kit-navigation"><summary>Individual skill panels</summary>' : ''}
    <h3>${group.label}</h3><div>${tabButtons(starter, current, false, group.ids)}</div>${group.id === 'details' ? '</details>' : ''}</section>`).join('');
}

export function homeHub(starter: Starter, firstArrival: boolean, account: Account | null = emptyAccount()): string {
  const progress = account ? ownedProgress(account, starter.id) : undefined;
  const squad = account && ownedCharacters(account).length ? equippedSquad(account) : [starter.id];
  const capturedLeader = account && !firstArrival && !isStarterId(squad[0]) ? ownedCompanion(account, squad[0]) : null;
  const capturedCopy = capturedLeader ? account?.capturedCharacters?.find((copy) => copy.instanceId === squad[0]) : undefined;
  const displayName = capturedLeader?.name ?? characterName(starter.id, progress?.evolution, progress?.ascension?.stats === true);
  const identity = capturedLeader ? displayName : progress && progress.evolution > 1
    ? `<small class="form-prefix">${characterArt(starter.id, progress.evolution).title}</small><span>${starter.name}</span>${progress.ascension?.stats ? '<small class="form-prefix">Rise-blessed</small>' : ''}`
    : `${starter.name}${progress?.ascension?.stats ? '<small class="form-prefix">Rise-blessed</small>' : ''}`;
  const banner = getSummonBanner('standard');
  const specialBanner = getSummonBanner('roses');
  const completed = account?.storyCompleted ?? 0;
  const nextStory = storyEncounter(account ? unlockedStoryStage(account) : 1);
  const leaderStats = capturedCopy ? resolveCapturedFighter(capturedCopy, account?.conduitEquipment?.[capturedCopy.instanceId], account?.conduitUpgrades).stats
    : resolveFighter(starter.id, progress, account?.conduitEquipment?.[starter.id], account?.conduitUpgrades, account?.masterEquipment?.[starter.id] ?? undefined).stats;
  return `<div class="hub-heading"><p class="eyebrow">THE SANCTUARY</p><h1 tabindex="-1">Home</h1></div>
    <div class="home-hub" style="--element:${capturedLeader?.color ?? starter.color}">
      <button type="button" class="mono-story-launch" data-page="story"><span class="mono-panel-heading">Story · ${completed} / ${storyRules.stages}</span>
        <strong>${completed === storyRules.stages ? 'Story complete' : 'Continue story'}</strong><span>${nextStory.name} · Stage ${nextStory.regionStage} · Lv.${nextStory.level}</span><span class="mono-arrow" aria-hidden="true">&rarr;</span></button>
      <aside class="home-destinations" aria-label="Home shortcuts">
        <div class="home-banner-promotion"><button class="home-banner home-summon-banner" data-page="summon" ${banner.artwork.path ? `style="--banner-art:url('${assetUrl(banner.artwork.path)}')"` : ''}>
          <small>${banner.name}</small><strong>Summon</strong><span>${currencyIcon('lycalis')} Single draw · ${banner.cost} Null-Prismatica</span></button>
          ${bannerShowcase(banner.id)}</div>
        <div class="home-banner-promotion"><button class="home-banner home-summon-banner home-special-banner" data-page="summon" data-rose-banner ${specialBanner.artwork.path ? `style="--banner-art:url('${assetUrl(specialBanner.artwork.path)}')"` : ''}>
          <small>Limited</small><strong>${specialBanner.name}</strong><span>View rewards, rates and pity</span></button>
          ${bannerShowcase(specialBanner.id)}</div>
      </aside>
      <section class="hub-showcase ${firstArrival ? 'first-arrival' : ''}" aria-label="${capturedLeader ? 'Your captured Elemental-Devourer' : 'Your saved Element-Bearer'}">
        <div class="hub-portrait">${capturedLeader?.art ?? portrait(starter, progress?.evolution, progress?.ascension?.stats === true)}${firstArrival ? elementalReveal(starter) : ''}</div>
        <div class="sanctuary-identity-plate"><p class="element-pill">${capturedLeader ? `${capturedLeader.element} · Captured Elemental-Devourer` : `${starter.element} · ${starter.weapon}`}</p>
        <h2 aria-label="${displayName}">${identity} ${capturedLeader ? '' : characterRole(starter.id)}</h2>${capturedLeader?.rating ?? characterRating(starter.id, progress?.evolution, progress?.ascension?.stats === true)}
        ${capturedLeader ? '' : `<p class="home-vow">Level, evolve and equip Conduits in Team.</p>`}
        <p class="upgrade-progress">${capturedLeader?.progress ?? `Lv.${progress?.level ?? 0} · Evo.${displayEvolution(starter.id, progress?.evolution ?? 1)}`}</p>
        <div class="mono-leader-stats">${([['Health', leaderStats.health], [phaseZeroStatsReady ? 'Direct Attack' : 'Attack', leaderStats.damage], ['Defense', leaderStats.defense]] as const).map(([label, value]) => `<div><small>${label}</small><strong>${formatStat(value)}</strong></div>`).join('')}</div>
        <button type="button" class="text-button home-character-link" data-page="team" data-team-area="${capturedLeader ? 'creatures' : 'bearers'}" ${capturedLeader ? `data-team-capture="${squad[0]}"` : `data-team-character="${starter.id}"`}>View ${capturedLeader ? 'creature' : 'character'} &rarr;</button>
        ${firstArrival ? `<p class="bond-message">Your starter is ready. Open Story to begin.</p>` : ''}</div>
        ${information('home-information', 'Character information',
          stats(capturedCopy ?? starter, progress, false, account?.conduitEquipment?.[capturedCopy?.instanceId ?? starter.id], account?.conduitUpgrades) +
          (capturedLeader ? `<p>${capturedLeader.progress} · Level cap 60</p><p>Cannot evolve.</p>` :
            `<p>${starter.description}</p><p>${starter.lore.story}</p><blockquote>"${starterVow(starter)}"</blockquote>`))}
      </section>
      <aside class="home-squad" aria-label="Current squad">
        <div class="hub-info">
          <div class="team-heading"><h2>Squad</h2><span>${squad.length} / ${squadMemberLimit}</span></div>
          ${Array.from({ length: squadMemberLimit }, (_, index) => {
            const id = squad[index];
            if (!id) return `<button class="team-companion team-empty" data-page="squad"><span aria-hidden="true">+</span><strong>Add member</strong></button>`;
            if (!account || (isStarterId(id) && !account.characters[id])) return `<button class="team-companion" data-page="squad">${portrait(isStarterId(id) ? getStarter(id) : starter)}<span>${characterName(starter.id)} · Progress unavailable</span></button>`;
            const companion = ownedCompanion(account, id);
            return `<button class="team-companion" data-page="squad">${companion.compactArt}<span><strong>${companion.name}</strong><small>${index === 0 ? 'Leader · ' : ''}${companion.progress}</small></span></button>`;
          }).join('')}
        </div>
      </aside>
      <div class="mono-home-stores"><button type="button" data-page="stores"><span class="mono-panel-heading">Market</span><strong>Exchange · Cosmetics · Conduits</strong><small>Buy materials, profile frames and Conduits</small><span aria-hidden="true">&rarr;</span></button>
        <button type="button" data-page="inventory"><span class="mono-panel-heading">Inventory</span><strong>${account ? `${account.fractalis} Prismatica` : 'Balance unavailable'}</strong><small>${Object.values(account?.materials ?? {}).filter((amount) => amount > 0).length} materials · ${Object.values(account?.conduits ?? {}).filter((amount) => amount > 0).length} Conduits</small><span aria-hidden="true">&rarr;</span></button></div>
    </div>`;
}

export function referenceEquipment(id: string, name: string, element: ElementId, account: Account | null): string {
  return conduitLoadout(id, name, element, account);
}

function equipment(starter: Starter, account: Account | null, compact = false): string {
  if (compact) return referenceEquipment(starter.id, characterName(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false), starter.elementId, account);
  const slots = account?.conduitEquipment?.[starter.id] ?? Array<null>(conduitSlotCount).fill(null);
  const name = characterName(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false);
  return `<section class="equipment-panel" aria-label="${name} equipment" data-character-equipment="${starter.id}">
    <h3>${name}'s Conduits</h3>
    <button class="text-button" data-page="conduit-store">Visit Conduit Store &rarr;</button>
    <button class="text-button" data-page="conduit-upgrade">Conduit Upgrade &rarr;</button>
    <div class="character-equipment-grid"><section class="character-category">${masterEquipment(starter.id, account)}</section>
    <section class="character-category"><h3>Conduit slots</h3><div class="artifact-grid">${artifactSlots.map((slot, index) => {
      const selected = slots[index];
      const conduit = conduits.find((entry) => entry.id === selected);
      return `<div class="artifact-slot conduit-equipment-slot">${conduit ? conduitIcon(conduit.id, account?.conduitUpgrades?.[conduit.id]) + conduitElement(conduit.id) : ''}<label for="conduit-slot-${index}">Conduit ${slot}</label>
        <select id="conduit-slot-${index}" data-conduit-slot="${index}" ${!account ? 'disabled' : ''}><option value="">Empty</option>
        ${conduits.filter((entry) => (account?.conduits?.[entry.id] ?? 0) > 0).map((entry) => {
          const reason = conduitEquipReason(entry, starter.elementId, slots, index);
          return `<option value="${entry.id}" ${entry.id === selected ? 'selected' : ''} ${reason ? 'disabled' : ''}>${entry.name} · ${entry.rarity} · +${account?.conduitUpgrades?.[entry.id] ?? 0}${reason ? ` · ${reason}` : ''}</option>`;
        }).join('')}</select>
        <span>${conduit ? readableEffect(conduitEffect(conduit, account?.conduitUpgrades?.[conduit.id])) : 'No bonus'}</span></div>`;
    }).join('')}</div></section></div>
    ${!account ? '<p role="alert">Equipment unavailable. Resolve the save error.</p>' : ''}
    <p>Omnic Conduits must match this character's element; at most four may be equipped.</p>
    <p id="conduit-equipment-result" role="status"></p>${(() => {
      const radiant = radiantCharacterLoadout(account, starter.id);
      return radiant ? radiantStatsPanel(radiant.loadout) : radiantUnavailable();
    })()}</section>`;
}

function materialIcon(id: string): string {
  const art = materialArt(id);
  return art ? `<img draggable="false" src="${assetUrl(`materials/${art}.png`)}" alt="" width="48" height="48">` : '';
}

export function inventoryHub(account: Account | null = emptyAccount(), selected: InventoryTab = 'materials', sections?: Readonly<InventorySections>, filters?: Readonly<InventoryFilters>): string {
  return inventoryView(account, selected, sections, filters);
}

function upgradePanel(starter: Starter, evolve: boolean, account: Account | null, result = true, compact = false, organized = false): string {
  if (!account) return '<p>Upgrades unavailable. Check the save error.</p><button class="primary-button" disabled>Upgrade unavailable</button>';
  const current = ownedProgress(account, starter.id);
  const cap = characterLevelCap(current.evolution, starter.id, current.ascension?.stats === true);
  const finished = evolve ? current.evolution === characterGrowth.forms : current.level === cap;
  if (finished && organized) return `<section class="character-category upgrade-payment workspace-growth-complete"><div><h3>${evolve ? 'Required resources' : 'To level up'}</h3>
    <p>${evolve ? 'Final evolution reached. No further evolution materials are needed.' : current.evolution === characterGrowth.forms ? 'Maximum level reached. No leveling materials are needed.' : 'Level cap reached. Evolve to raise the cap.'}</p></div>
    ${evolve ? '<button class="primary-button" disabled>Final evolution</button>' : `<button class="text-button" type="button" data-max-level="${starter.id}" disabled>Max Level</button>`}
    ${result ? '<p id="upgrade-result" role="status"></p>' : ''}</section>`;
  if (finished) return `<p class="upgrade-progress">Lv.${current.level} / ${cap} &middot; Evo.${displayEvolution(starter.id, current.evolution)} / ${displayEvolution(starter.id, characterGrowth.forms)}</p>
    <p>${evolve ? 'Final evolution reached.' : current.evolution === characterGrowth.forms ? 'Maximum level reached.' : 'Level cap reached. Evolution required.'}</p>
    ${!evolve ? `<button class="text-button" type="button" data-max-level="${starter.id}">Max Level</button>` : ''}${result ? '<p id="upgrade-result" role="status"></p>' : ''}`;
  const element = getElement(starter.elementId);
  const cost = evolve ? characterEvolutionCost(starter.id, current) : characterLevelCost(starter.id, current);
  const next = evolve ? { ...current, evolution: current.evolution + 1 } : { ...current, level: current.level + 1 };
  const nextPortrait = evolve ? portraitAttributes(starter, next.evolution) : null;
  const before = radiantCharacterLoadout(account, starter.id)?.loadout;
  const after = radiantCharacterLoadout(account, starter.id, next)?.loadout;
  const preview = (row: 'span' | 'div'): string => before && after ? radiantStatPreview(before, after, row) : radiantUnavailable();
  const resources = [{ name: 'Prismatica', owned: account.fractalis, needed: cost.fractalis, icon: currencyIcon('fractalis') },
    ...Object.entries(cost.materials).map(([id, needed]) => {
      return { name: materialName(id), owned: account.materials[id] ?? 0, needed,
        icon: materialIcon(id) };
    })];
  const reason = evolve && current.level !== cap ? `Reach Lv.${cap} to evolve.` : resources.some((resource) => resource.owned < resource.needed) ? 'Insufficient resources.' : '';
  const requirement = evolve ? characterEvolutionRequirement(starter.id, current.evolution) : null;
  const options = requirement?.fodderValue ? evolutionFodderOptions(account, element.id, current.evolution, starter.id) : [];
  const count = requirement?.fodderValue ?? 0;
  const modeName = requirement?.infusion === 'roses' ? 'Passion of Crimson Roses' : element.infusion === 'heavens' ? 'Soar to Heaven' : 'Delve into the Abyss';
  const eligibleCount = options.filter((entry) => entry.eligible).length;
  const missing = count - options.reduce((sum, entry) => sum + (entry.eligible ? entry.value : 0), 0);
  const accepted = requirement?.infusion ? acceptedFodderValues(requirement.infusion) : '';
  const shown = options.filter((entry) => entry.creature.mode === requirement?.infusion);
  const selection = count ? `<fieldset class="evolution-fodder" data-selection-state="incomplete" style="--element:${starter.color}"><legend>Elemental-Devourers to consume · ${count} Evolution Value</legend>
    ${missing > 0 ? `<p class="evolution-fodder-empty">Need ${missing} more Evolution Value from [${modeName}].</p>` : `<p>Choose copies from [${modeName}]. Each copy contributes its form number.</p>`}
    ${information(`evolution-values-${starter.id}`, 'Evolution Values', `<p>Each captured Elemental-Devourer contributes its form number: ${accepted}.</p><p>Combine copies from [${modeName}] to reach exactly ${count} Evolution Value. Chosen copies are permanently consumed only after a confirmed evolution.</p><p>Locked, squad and Conduit-equipped Elemental-Devourers can't be used until they are unlocked, removed from your squad and have their Conduits unequipped.</p>`, 'View form values')}
    <div class="evolution-fodder-progress"><meter data-fodder-progress min="0" max="${count}" value="0" aria-label="Chosen Evolution Value"></meter>
    <p data-fodder-status data-eligible-count="${eligibleCount}" role="status">0 / ${count} value chosen · ${eligibleCount} available</p></div>
    <p class="evolution-fodder-warning">Selected copies are permanently consumed on confirmed evolution.</p>
    <div class="evolution-fodder-pages" data-menu-page-size="2"><div class="evolution-fodder-list" role="region" aria-label="Evolution Devourer copies" tabindex="0">${shown.length ? [...shown].sort((a, b) => Number(b.eligible) - Number(a.eligible)).map(({ copy, creature, reasons, eligible, value }) =>
      `<label class="evolution-fodder-copy" data-menu-page-item data-rarity="${evolutionRarity(value)}"><input type="checkbox" data-evolution-fodder="${copy.instanceId}" data-fodder-value="${value}" ${!eligible ? 'disabled' : ''}>
      ${creature.art ? `<img draggable="false" src="${assetUrl(`enemies/${creature.art}.png`)}" alt="${creature.name}" width="96" height="96">` : ''}
      <span class="evolution-fodder-info"><strong>${creature.name}</strong><small>Lv.${capturedProgress(copy).level} · Value ${value}</small>${capturedRating(creature.id)}<small class="evolution-fodder-reason">${eligible ? '' : reasons.join(' · ')}</small>
      <span class="evolution-fodder-state">${eligible ? '<span class="fodder-unselected">Choose</span><span class="fodder-selected">Chosen</span>' : 'Unavailable'}</span></span></label>`).join('') : `<p>No Elemental-Devourers from [${modeName}] captured yet.</p>`}</div>
    ${menuPager('Evolution materials')}</div></fieldset>` : '';
  if (compact) return `<p class="ref-growth-summary">${evolve ? `Evo.${displayEvolution(starter.id, current.evolution)} → ${displayEvolution(starter.id, next.evolution)} · Level cap ${characterLevelCap(next.evolution, starter.id, false)}` : `Lv.${current.level} → ${next.level} · Cap ${cap}`}</p>
    <p class="ref-growth-cost">${currencyIcon('fractalis')}${cost.fractalis} Prismatica</p>
    <ul class="ref-growth-materials">${resources.slice(1).map(resource => `<li class="${resource.owned < resource.needed ? 'resource-missing' : 'resource-sufficient'}">${resource.icon}<span>${resource.needed} ${resource.name}<small>Owned ${resource.owned}</small></span></li>`).join('')}</ul>
    <section class="ref-growth-preview"><h3 class="ref-growth-preview-heading">Stat changes</h3><div>${preview('div')}</div></section>
    ${selection}<button class="primary-button" data-upgrade="${evolve ? 'evolve' : 'level'}" data-fodder-value-required="${count}" data-upgrade-blocked="${!!reason}" ${reason || count ? 'disabled' : ''}>${evolve ? 'Evolve' : 'Level up'}</button>
    ${!evolve ? `<button class="ref-link" data-max-level="${starter.id}">Max Level</button>` : ''}<p class="quiet">${reason}</p>`;
  return `${organized ? '' : `<p class="upgrade-progress">Lv.${current.level} / ${cap} &middot; Evo.${displayEvolution(starter.id, current.evolution)} / ${displayEvolution(starter.id, characterGrowth.forms)}</p>`}
    <div class="character-upgrade-grid"><section class="character-category upgrade-benefits">${organized ? `<div class="ref-growth-preview"><h3 class="ref-growth-preview-heading">${evolve ? 'Stat &amp; form preview' : 'Level &amp; stat preview'}</h3>` : ''}${organized ? '' : `<h3>${evolve ? 'Evolution preview' : 'Level preview'}</h3>`}
    <div class="hub-comparison"><div><small>CURRENT</small><strong>${evolve ? `Evo.${displayEvolution(starter.id, current.evolution)}` : `Lv.${current.level}`}</strong></div>
    <div><small>NEXT</small>${nextPortrait ? `<div class="evolution-silhouette unreached-character-art"><span class="character-idle" data-character="${starter.id}"><img draggable="false" src="${nextPortrait.src}" alt="${characterName(starter.id, next.evolution, false)} next evolution silhouette" ${characterFacingAttributes(starter.id, next.evolution)} width="150" height="150"></span></div>` : ''}<strong>${evolve ? `Evo.${displayEvolution(starter.id, next.evolution)} · Cap ${characterLevelCap(next.evolution, starter.id)}` : `Lv.${next.level}`}</strong></div></div>
    <div class="upgrade-stat-preview">${preview('span')}</div>
    ${organized ? '</div>' : ''}</section><section class="character-category upgrade-payment"><h3>Required resources${organized ? ' <small class="resource-key">Owned / Required</small>' : ''}</h3>${organized ? '' : '<p class="resource-key">Owned / Required</p>'}
    <ul class="upgrade-resources">${resources.map((resource) => `<li class="${resource.owned < resource.needed ? 'resource-missing' : 'resource-sufficient'}">${resource.icon}<strong>${resource.name}</strong><span>${resource.owned} / ${resource.needed}</span></li>`).join('')}</ul>
    ${evolve && !account.firstFracture ? `<p class="currency-reward">${currencyIcon('lycalis')}<span>First Fracture reward: +10 Null-Prismatica.</span></p>` : ''}
    ${organized ? '' : selection}${organized ? `<div class="ref-growth-action${evolve ? ' ref-evolution-action' : ''}">` : ''}<button class="primary-button" data-upgrade="${evolve ? 'evolve' : 'level'}" data-fodder-value-required="${count}" data-upgrade-blocked="${!!reason}" ${reason || count ? 'disabled' : ''}>${evolve ? 'Evolve' : 'Level up'}</button>
    ${!evolve ? `<button class="text-button" type="button" data-max-level="${starter.id}">Max Level</button>` : ''}
    <p class="quiet">${reason}</p>${organized ? '</div>' : ''}
    ${result ? '<p id="upgrade-result" role="status"></p>' : ''}</section>${organized ? selection : ''}</div>`;
}

export function updateEvolutionSelection(host: HTMLElement): void {
  const button = host.querySelector<HTMLButtonElement>('[data-upgrade="evolve"]');
  const status = host.querySelector<HTMLElement>('[data-fodder-status]');
  const progress = host.querySelector<HTMLMeterElement>('[data-fodder-progress]');
  const fieldset = host.querySelector<HTMLElement>('.evolution-fodder');
  if (!button || !status || !progress || !fieldset) throw new Error('Evolution selection controls are missing.');
  const values = Array.from(fieldset.querySelectorAll<HTMLInputElement>('[data-evolution-fodder]:checked'), (input) => Number(input.dataset.fodderValue));
  const { total, required, surplus, ready } = fodderSelectionStatus(values, Number(button.dataset.fodderValueRequired));
  button.disabled = button.dataset.upgradeBlocked === 'true' || !ready;
  progress.value = Math.min(total, required);
  fieldset.dataset.selectionState = surplus ? 'excess' : ready ? 'complete' : 'incomplete';
  status.textContent = `${total} / ${required} value chosen · ${status.dataset.eligibleCount} available${surplus ? ' · Remove extra Elemental-Devourers' : ready ? ' · Ready to evolve' : ''}`;
}

function acceptedFodderValues(mode: string): string {
  return [1, 2, 3, 4, 5, 6].map((form) => {
    const name = creatures.find((creature) => creature.id === `infusion:${mode}:${form - 1}`)?.name;
    return name ? `[${name}] ${form}` : '';
  }).filter(Boolean).join(', ');
}

export function characterInformation(): string {
  return information('character-information', 'Character information', `<h3>Levels and evolution</h3>
    <p>Level caps by form: ordinary Element-Bearers ${Array.from({ length: characterGrowth.forms }, (_, index) => characterLevelCap(index + 1)).join(' / ')}; Calamitic Element-Bearers ${Array.from({ length: characterGrowth.forms }, (_, index) => characterLevelCap(index + 1, 'ozriel')).join(' / ')}. Evolving requires max level and keeps it.</p>
    <p>Each level costs Common materials plus one of each higher rarity unlocked at the destination level: ${levelingMaterialTiers.map(tier => `${tier.rarity} at ${tier.destination}+`).join(', ')}. Materials match the member's element (Rosethorn for Rosetta, Thornia, Crinso and Roselius); Calamitic Element-Bearers use the Calamity chain and Fragment of Rise for destinations Lv.91-110; late-form specialty costs are extra.</p>
    <p>Core growth: 1 + 0.15 &times; level + 1.5 &times; (evolution - 1). HP, Attack and Recovery use core growth; Defense uses core growth^0.7. Convergent Light's rank is separately raised from the Growth panel: Rank 1–5 is Sparkling, 6–10 is Glimmering (Evo.4+), and 11–20 is Ultimate (Evo.6+). Each rank needs five character levels and adds 1% effect magnitude above Rank 1.</p>
    <h3>Evolution fodder</h3><ul><li>Ordinary Element-Bearers: Evo.3 to 4 needs 3 Evolution Value, Evo.4 to 5 needs 8, and Evo.5 to 6 needs 15. Calamitic Element-Bearers: Evo.4 to 5 needs 3, Evo.5 to 6 needs 8, and Evo.6 to 7 needs 15.</li><li>Each Elemental-Devourer is worth its form number (1-6). Combine copies to meet the exact total.</li><li>Use copies from the matching infusion mode; Rosetta, Thornia and Crinso use Roselius. Selected copies are consumed permanently.</li></ul>
    <h3>Rose event growth</h3><p>Rosetta, Thornia and Crinso use Rosethorn materials instead of elemental and specialty materials: Seed for levels, plus Soul at Evo.5–6 and for late evolutions with Roselius. Roselius are capturable at Lv.120 or below, enter the collection at up to Lv.60 and sell for their form's material.</p>
    <h3>Captured Elemental-Devourers</h3><p>Copies retain their fixed form and cap at Lv.60; they cannot evolve or join Radiant squads. Their archived combat stats, skills and equipped Conduits do not affect live battles. Leveling does not change their sale or evolution value.</p>
    <h3>Protection and sales</h3><p>Locked, squad and Conduit-equipped copies can't be sold or consumed. Sales are permanent; prices depend on form, not level.</p>
    <h3>Conduits</h3><p>Unlock once, equip across your squad. No duplicate names on the same member.</p><ul><li>Eight ordinary slots; at most four matching Omnic and five Calamitic Conduits per member.</li><li>One Master slot, restricted to that Element-Bearer's Masters. Masters cannot be upgraded.</li><li>Equipment changes apply to the next run.</li></ul>`);
}



export function characterDetail(starter: Starter, selectedTab: string, account: Account | null = emptyAccount(), organized = false): string {
  const tab = characterTabs.find((entry) => entry.id === selectedTab);
  if (!tab) throw new Error('Unknown character upgrade area.');
  const progress = account ? ownedProgress(account, starter.id) : undefined;
  const radiant = radiantCharacterLoadout(account, starter.id);
  const issue = radiant?.issue ? `<p role="note" class="radiant-loadout-issue">${escapeDialogText(radiant.issue)}</p>` : '';
  const radiantOverview = radiant ? `${issue}${radiantCharacterSheet(radiant.loadout, false)}` : radiantUnavailable();
  let detail: string;
  if (selectedTab === 'overview' && organized) {
    detail = `<div class="ref-character-overview radiant-character-overview">${radiant ? `${issue}${radiantCompactOverview(radiant.loadout)}` : radiantUnavailable()}</div>`;
  } else if (selectedTab === 'overview') {
    detail = `<div class="mono-character-quad radiant-character-overview">${radiantOverview}
      <section class="character-category mono-character-growth"><h3>Growth</h3><div class="mono-growth-options"><article><h4>Level up</h4>${upgradePanel(starter, false, account, false, true)}</article><article><h4>Evolve</h4>${upgradePanel(starter, true, account, false, true)}</article></div><p id="upgrade-result" role="status"></p></section>
      <section class="character-category mono-character-conduits"><h3>Conduits</h3>${equipment(starter, account, true)}</section></div>`;
  } else if (selectedTab === 'equipment') {
    detail = organized ? `<div class="ref-equipment-workspace">${referenceEquipment(starter.id, characterName(starter.id, progress?.evolution, progress?.ascension?.stats === true), starter.elementId, account)}</div>` : equipment(starter, account);
  } else if (selectedTab === 'upgrade-0' || selectedTab === 'upgrade-1') {
    const evolve = selectedTab === 'upgrade-0';
    const upgrade = upgradePanel(starter, evolve, account, true, false, organized);
    const specialty = evolve ? ascensionEntry(starter, account, progress) :
      radiant && account ? radiantConvergenceRankPanel(radiant.loadout, account) : '';
    if (organized && progress) {
      const cap = characterLevelCap(progress.evolution, starter.id, progress.ascension?.stats === true);
      const value = evolve ? displayEvolution(starter.id, progress.evolution) : progress.level;
      const maximum = evolve ? displayEvolution(starter.id, characterGrowth.forms) : cap;
      const complete = value === maximum;
      detail = `<section class="workspace-growth-summary character-category"><header><div><h3>${evolve ? 'Evolution' : 'Level'}</h3><strong>${value}<small> / ${maximum}</small></strong></div>
        ${complete ? `<span class="workspace-complete-label">${evolve ? 'Final evolution reached' : 'Maximum level reached'}</span>` : ''}</header>
        ${evolve ? `<div class="workspace-evolution-steps" role="meter" aria-label="Evolution progress" aria-valuemin="${displayEvolution(starter.id, 1)}" aria-valuemax="${maximum}" aria-valuenow="${value}">${Array.from({ length: characterGrowth.forms }, (_, index) => `<span class="${index < progress.evolution ? 'is-filled' : ''}"><i></i>${displayEvolution(starter.id, index + 1)}</span>`).join('')}</div>` : `<meter class="workspace-growth-meter" min="0" max="${cap}" value="${progress.level}" aria-label="Level progress"></meter>${radiant ? radiantStatsPanel(radiant.loadout) : radiantUnavailable()}`}</section>
        ${specialty}${upgrade}`;
    } else detail = upgrade + specialty;
  } else {
    if (!upgradePaths.some((path) => path.id === selectedTab)) throw new Error('Unknown upgrade definition.');
    const specific = !radiant ? radiantUnavailable() : selectedTab === 'upgrade-3' ? radiantPassiveArticle(radiant.loadout) + radiantLeaderArticle(radiant.loadout)
      : radiantFlareArticle(radiant.loadout, selectedTab === 'upgrade-4' ? 'sparkling' : selectedTab === 'upgrade-5' ? 'glimmering' : 'ultimate');
    detail = `<section class="character-category"><h3>Current effect</h3>${specific}</section>`;
  }
  return `<h2 id="upgrade-heading" tabindex="-1">${tab.label}</h2><div class="character-detail-content${organized ? ' ref-organized-detail' : ''}${organized && (selectedTab === 'upgrade-0' || selectedTab === 'upgrade-1') ? ' ref-growth-detail' : ''}${organized && selectedTab === 'upgrade-0' ? ' ref-evolution-detail' : ''}">${detail}</div>`;
}

export function updateCharacterTab(host: HTMLElement, starter: Starter, selectedTab: string, account: Account | null = emptyAccount()): void {
  const referenceDetail = host.querySelector<HTMLElement>('[data-team-detail-view]');
  if (referenceDetail) referenceDetail.dataset.characterView = selectedTab;
  const conduitSearch = host.querySelector<HTMLInputElement>('[data-loadout-search]')?.value ?? '';
  const content = characterDetail(starter, selectedTab, account, !!host.querySelector('.ref-character-panels'));
  const panel = host.querySelector<HTMLElement>('.hub-detail');
  if (!panel) throw new Error('Character detail panel is missing.');
  panel.innerHTML = content;
  bindMenuPagination(panel);
  applyConduitSearch(host, conduitSearch);
  const image = host.querySelector<HTMLImageElement>('[data-team-portrait] img, .hub-showcase .hub-portrait img');
  if (image && account) {
    const attributes = portraitAttributes(starter, ownedProgress(account, starter.id).evolution);
    if (image.getAttribute('src') !== attributes.src) {
      image.src = attributes.src;
      image.alt = attributes.alt;
      const facing = characterFacing(starter.id, ownedProgress(account, starter.id).evolution);
      image.dataset.facing = facing.facing;
      image.dataset.mirrored = String(facing.mirrored);
    }
  }
  const progressLabel = host.querySelector('[data-owned-progress]');
  if (progressLabel) progressLabel.textContent = account ? `Lv.${ownedProgress(account, starter.id).level} · Evo.${displayEvolution(starter.id, ownedProgress(account, starter.id).evolution)}` : 'Progress unavailable';
  const formLabel = host.querySelector('[data-owned-title]');
  if (formLabel) formLabel.textContent = characterName(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false);
  if (account && referenceDetail) {
    const progress = ownedProgress(account, starter.id);
    const cap = characterLevelCap(progress.evolution, starter.id, progress.ascension?.stats === true);
    // The open Element-Bearer's name is the Team screen's title, and their form and weapon its flavour line.
    const prefix = host.querySelector('.lk-screen[data-menu-screen="team"] .lk-flavour');
    const name = host.querySelector('.lk-screen[data-menu-screen="team"] .lk-title');
    const rarity = host.querySelector('[data-reference-rarity]');
    const level = host.querySelector('[data-reference-level]');
    const evolution = host.querySelector('[data-reference-evolution]');
    if (prefix) prefix.textContent = `${characterArt(starter.id, progress.evolution).title} · ${starter.weapon}`;
    if (name) name.textContent = characterName(starter.id, progress.evolution, progress.ascension?.stats === true);
    if (rarity) rarity.textContent = characterRarity(starter.id, progress.evolution);
    if (level) level.textContent = `${progress.level} / ${cap}`;
    if (evolution) evolution.textContent = `Evolution ${displayEvolution(starter.id, progress.evolution)} / ${displayEvolution(starter.id, characterGrowth.forms)}`;
    setKitBar(host.querySelector('[data-reference-level-bar]'), progress.level, cap);
    const attunement = host.querySelector('[data-reference-attunement]');
    const radiant = radiantCharacterLoadout(account, starter.id);
    const portraitStats = host.querySelector('[data-portrait-stats]');
    if (portraitStats && radiant) portraitStats.innerHTML = teamHeroStats(radiant.loadout);
    if (attunement && radiant) attunement.textContent = radiantAttunementName(radiant.loadout);
    host.querySelectorAll('[data-reference-pips] i').forEach((pip, index) => pip.toggleAttribute('data-filled', index < progress.evolution));
    host.querySelectorAll<HTMLElement>(`[data-reference-member="${starter.id}"]`).forEach(member => {
      const label = member.querySelector('b');
      const image = member.querySelector('img');
      const attributes = portraitAttributes(starter, progress.evolution);
      const facing = characterFacing(starter.id, progress.evolution);
      if (label) label.textContent = characterName(starter.id, progress.evolution, progress.ascension?.stats === true);
      if (image) {
        if (image.getAttribute('src') !== attributes.src) image.src = attributes.src;
        image.alt = attributes.alt;
        image.dataset.facing = facing.facing;
        image.dataset.mirrored = String(facing.mirrored);
      }
    });
  }
  const conduitCount = host.querySelector('[data-conduit-count]');
  if (conduitCount) conduitCount.textContent = `${filledConduitSlots(starter.id, account)}/${conduitSlotCount}`;
  host.querySelectorAll<HTMLElement>(`[data-character-name="${starter.id}"]`).forEach((label) => {
    label.textContent = characterName(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false);
  });
  const rosterEntry = host.querySelector<HTMLButtonElement>(`[data-owned-character="${starter.id}"]`);
  if (rosterEntry && account) {
    const progress = ownedProgress(account, starter.id);
    const name = rosterEntry.querySelector('strong');
    const level = rosterEntry.querySelector('small');
    const thumbnail = rosterEntry.querySelector('img');
    if (name) name.textContent = characterName(starter.id, progress.evolution, progress.ascension?.stats === true);
    if (level) level.textContent = `Lv.${progress.level} · Evo.${displayEvolution(starter.id, progress.evolution)}`;
    if (thumbnail) {
      const attributes = portraitAttributes(starter, progress.evolution);
      const facing = characterFacing(starter.id, progress.evolution);
      if (thumbnail.getAttribute('src') !== attributes.src) thumbnail.src = attributes.src;
      thumbnail.alt = attributes.alt;
      thumbnail.dataset.facing = facing.facing;
      thumbnail.dataset.mirrored = String(facing.mirrored);
    }
  }
  host.querySelectorAll(`[data-character-rating="${starter.id}"]`).forEach((label) => {
    label.outerHTML = characterRating(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false);
  });
  host.querySelectorAll<HTMLButtonElement>('[data-character-tab]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.characterTab === selectedTab));
  });
  host.querySelectorAll<HTMLElement>('[data-character-section]').forEach((group) => {
    group.hidden = group.dataset.characterSection !== characterSection(selectedTab);
  });
  host.querySelectorAll<HTMLButtonElement>('[data-character-section-tab]').forEach((button) => {
    button.setAttribute('aria-pressed', String(characterSection(button.dataset.characterSectionTab ?? '') === characterSection(selectedTab)));
  });
  formatMenuWorkspace(host);
  panel.querySelector<HTMLElement>('#upgrade-heading')?.focus({ preventScroll: true });
}

export function characterHub(starter: Starter, selectedTab: string, account: Account | null = emptyAccount()): string {
  const detail = characterDetail(starter, selectedTab, account);
  return `<div class="hub-heading"><p class="eyebrow"><span data-character-name="${starter.id}">${characterName(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false)}</span> · PROGRESSION</p><h1 tabindex="-1">Character Upgrades</h1></div>
    <div class="character-hub" id="character-growth" style="--element:${starter.color}">
      <section class="hub-showcase"><div class="hub-portrait">${portrait(starter, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false)}</div>
        <p class="element-pill">${starter.element} · ${starter.weapon}</p><h2><span data-owned-title>${characterName(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false)}</span> ${characterRole(starter.id)}</h2>
        ${characterRating(starter.id, account ? ownedProgress(account, starter.id).evolution : 1, account ? ownedProgress(account, starter.id).ascension?.stats === true : false)}
        <p class="upgrade-progress" data-owned-progress>${account ? `Lv.${ownedProgress(account, starter.id).level} · Evo.${displayEvolution(starter.id, ownedProgress(account, starter.id).evolution)}` : 'Progress unavailable'}</p>
        <div class="character-roster-strip">${characterRoster(account, starter.id)}</div></section>
      <section class="character-control-panel" data-menu-scroll="character-details" aria-label="Character details and upgrades">
        <nav class="hub-rail" aria-label="Character upgrade areas">${characterNavigation(starter, selectedTab)}</nav>
        <section class="hub-detail" aria-labelledby="upgrade-heading">${detail}</section>
      </section>
    </div>`;
}
