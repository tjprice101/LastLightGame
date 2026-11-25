import { squadMemberLimit } from '../content/squad-rules';
import { isRadiantBearer, radiantAttunementName, radiantCharacterLoadout, radiantCharacterSheet } from './character-combat';
import { gameChoose } from './game-dialog';
import { readableEffect } from './effect-copy';
import { getStarter, isStarterId, type StarterId } from '../content/starters';
import { ownedCharacters, ownedProgress, creatureSaleOffer, isSellableCreatureMode, multiSummonCount, type Account } from '../game/account';
import { saleControls, saleLabel } from './creature-sale';
import { portrait } from './portrait';
import { characterRole } from './character-role';
import { characterRating, starBadge } from './character-rating';
import { currencyIcon } from './currency-icon';
import { formatStat } from '../content/combat';
import { phaseZeroStatsReady } from '../content/phase-zero-stats';
import './roster.css';
import { button as kitButton, iconButton, info } from '../ui-kit/html';
import { characterProtection } from '../game/account';
import { getCreature } from '../content/creatures';
import { elementLabel } from './element-label';
import { assetUrl } from './portrait';
import { ownedCompanion, capturedRating } from './owned-companion';
import { capturedProgress, capturedLevelCost, capturedLevelCap, resolveCapturedFighter } from '../game/character-instances';
import { conduits, getConduit, conduitEffect, conduitEquipReason, conduitSlotCount, type ConduitSlots } from '../content/conduits';
import { conduitIcon } from './conduit-store';
import { conduitElement } from './conduit-element';
import { itemShowcase } from './item-showcase';
import { bannerPercent, bannerPityLimits, validateBannerPity, type BannerOutcome } from '../content/standard-banner';
import { summonBanners as allBanners, getSummonBanner, type SummonBannerId } from '../content/summon-banners';
import { eventReleased } from '../content/release-visibility';
const summonBanners = allBanners.filter(banner => eventReleased(banner.id));
import { characterRarity, displayEvolution, evolutionRarity } from '../content/progression';
import { information } from './information';
import { characterName } from '../content/character-art';
import { materialName } from '../content/dungeon-art';
import { bannerMaterialTiers, bannerDuplicateMaterialAmount } from '../content/banner-materials';
import { roseEventActive, roseAccessMessage, type EventAccess } from '../content/event-schedule';
import { roseEventRules } from './rose-event';
import { isNewEventId, newEventAccessMessage, newEventWindowActive, moonSunshadePityLimit } from '../content/moon-sunshade-events';

function lockControl(account: Account, id: string): string {
  const protection = characterProtection(account, id);
  return `<button class="text-button" data-character-lock="${id}" data-lock-value="${!protection.locked}" aria-pressed="${protection.locked}">${protection.locked ? 'Unlock' : 'Lock'} ${isStarterId(id) ? 'Element-Bearer' : 'Elemental-Devourer'}</button>
    <small>${protection.locked ? 'Locked' : protection.inSquad ? 'In squad' : 'Unlocked'}</small>`;
}

export function characterCopyManagement(account: Account | null, category: 'all' | 'bearers' | 'creatures' = 'all', selectedCopy?: string, compact = false): string {
  if (!account) return '<p role="alert">Character copy management unavailable. Resolve the save error.</p>';
  const copies = account.capturedCharacters ?? [];
  const activeCopy = copies.some((copy) => copy.instanceId === selectedCopy) ? selectedCopy : copies[0]?.instanceId;
  return `<section class="character-copy-management${compact ? ' ref-copy-management' : ''}" id="character-copies">
    ${category !== 'creatures' ? `<h2>Element-Bearer locks</h2><div class="archive-grid">${ownedCharacters(account).map((id) => `<article class="archive-card"><h3 data-character-name="${id}">${characterName(id, ownedProgress(account, id).evolution, ownedProgress(account, id).ascension?.stats === true)}</h3>${lockControl(account, id)}</article>`).join('')}</div>` : ''}
    ${category !== 'bearers' ? `${compact ? '' : `<h2>Captured Elemental-Devourers · ${copies.length}</h2>
      <nav class="owned-roster" aria-label="Owned captured Elemental-Devourers">${copies.map((copy, index) => `<button class="roster-character" data-owned-capture="${copy.instanceId}" aria-pressed="${copy.instanceId === activeCopy}"><strong>${getCreature(copy.creatureId).name}</strong><span>Copy ${index + 1} · Lv.${capturedProgress(copy).level}</span></button>`).join('')}</nav>`}
      ${copies.length ? `<div class="archive-grid">${copies.filter((copy) => category === 'all' || copy.instanceId === activeCopy).map((copy) => {
      const index = copies.indexOf(copy);
      const creature = getCreature(copy.creatureId);
      const progress = capturedProgress(copy);
      const kit = resolveCapturedFighter(copy, account.conduitEquipment?.[copy.instanceId], account.conduitUpgrades);
      const cost = progress.level < capturedLevelCap ? capturedLevelCost(copy) : null;
      const sale = isSellableCreatureMode(creature.mode) ? creatureSaleOffer(account, copy.instanceId) : null;
      const slots: ConduitSlots = account.conduitEquipment?.[copy.instanceId] ?? Array.from({ length: conduitSlotCount }, () => null);
      return `<article class="archive-card" data-captured-copy="${copy.instanceId}"><div class="captured-stage"><div class="archive-portrait">${compact ? ownedCompanion(account, copy.instanceId).art : creature.art ? `<img src="${assetUrl(`enemies/${creature.art}.png`)}" alt="${creature.name}" width="960" height="960">` : '<span>Artwork pending</span>'}</div>
        <h3>${creature.name}</h3>${elementLabel(creature.element)}${capturedRating(creature.id)}<p>Copy ${index + 1} · Lv.${progress.level}</p></div><div class="captured-controls">${lockControl(account, copy.instanceId)}
        <p>HP ${formatStat(kit.stats.health)} · ${phaseZeroStatsReady ? 'Direct Attack' : 'Attack'} ${formatStat(kit.stats.damage)} · Defense ${formatStat(kit.stats.defense)}</p>
        <section class="captured-abilities"><h4>Retained abilities</h4>${progress.skills.map((skill) => `<p>${skill.name}: ${formatStat(skill.multiplier * 100)}% ${phaseZeroStatsReady ? 'Direct Attack' : 'Attack'} · ${skill.action === 'ultimate' ? `${kit.abilities.ultimate.cooldown}-turn cooldown` : 'No cooldown'} · ${skill.action}</p>`).join('')}</section>
        <button class="primary-button" data-level-capture="${copy.instanceId}" data-expected-level="${progress.level}" ${!cost || account.fractalis < cost.fractalis || Object.entries(cost.materials).some(([id, amount]) => (account.materials[id] ?? 0) < amount) ? 'disabled' : ''}>${cost ? `Level up · ${cost.fractalis} Prismatica` : `Maximum level ${capturedLevelCap}`}</button>
        <button class="text-button" type="button" data-max-level="${copy.instanceId}">Max Level</button>
        ${cost ? itemShowcase([{ id: 'fractalis', amount: cost.fractalis }, ...Object.entries(cost.materials).map(([id, amount]) => ({ id, amount }))], 'Level cost') : ''}
        ${sale ? saleControls(sale, copy.instanceId, `Sell copy · ${saleLabel(sale)}`) : ''}
        <section class="captured-equipment"><h4>Conduits</h4><button class="text-button" data-page="conduit-upgrade">Conduit Upgrade &rarr;</button><p>Omnic: matching combat element only; at most four equipped.</p>${slots.map((equipped, slot) => `<label>${equipped ? conduitIcon(equipped, account.conduitUpgrades?.[equipped]) + conduitElement(equipped) : ''}Slot ${slot + 1}<select data-capture-conduit="${copy.instanceId}" data-capture-slot="${slot}"><option value="">Empty</option>${conduits.filter((conduit) => (account.conduits?.[conduit.id] ?? 0) > 0).map((conduit) => {
          const reason = conduitEquipReason(conduit, creature.element, slots, slot);
          return `<option value="${conduit.id}" ${equipped === conduit.id ? 'selected' : ''} ${reason ? 'disabled' : ''}>${conduit.name} · ${conduit.rarity} · +${account.conduitUpgrades?.[conduit.id] ?? 0}${reason ? ` · ${reason}` : ''}</option>`;
        }).join('')}</select>${equipped ? `<span>${readableEffect(conduitEffect(getConduit(equipped), account.conduitUpgrades?.[equipped]))}</span>` : ''}</label>`).join('')}</section>
        <button class="text-button" data-page="squad">Equip in Squad &rarr;</button></div></article>`;
    }).join('')}</div>` : '<p>No captured Elemental-Devourers.</p>'}` : ''}
    <p id="character-lock-result" role="status"></p></section>`;
}

export function characterRoster(account: Account | null, selected: StarterId): string {
  if (!account) return '<p role="alert">Character roster unavailable. Resolve the save error.</p>';
  return `<nav class="owned-roster" data-menu-scroll="owned-bearers" aria-label="Owned Element-Bearers">${ownedCharacters(account).map((id) => {
    const character = getStarter(id);
    const progress = ownedProgress(account, id);
    return `<button class="roster-character" data-owned-character="${id}" aria-pressed="${selected === id}" style="--element:${character.color}">
      ${portrait(character, progress.evolution, progress.ascension?.stats === true)}<span><strong>${characterName(id, progress.evolution, progress.ascension?.stats === true)}</strong>${characterRole(id)}${characterRating(id, progress.evolution, progress.ascension?.stats === true)}<small>Lv.${progress.level} · Evo.${displayEvolution(id, progress.evolution)}</small></span></button>`;
  }).join('')}<button class="roster-summon" data-page="summon">Summon &rarr;</button></nav>`;
}

const squadSlotNames = Array.from({ length: squadMemberLimit }, (_, index) => index === 0 ? 'Leader' : `Squad member ${index + 1}`);
const squadProgress = (progress: string): string => progress.replace(/ · Copy \d+$/, '');

function squadMemberPreview(account: Account, id?: string, index = 0): string {
  const character = id ? ownedCompanion(account, id) : null;
  if (!character) return `<span class="lk-team-slot-art" aria-hidden="true"><span class="lk-team-member-plus">+</span></span>
    <span class="lk-team-slot-copy"><strong class="lk-team-slot-name">Empty slot</strong><span class="lk-team-slot-meta">${index ? 'Optional member' : 'Choose a leader'}</span></span>`;
  return `<span class="lk-team-slot-art" aria-hidden="true">${character.art}</span>
    <span class="lk-team-slot-copy"><strong class="lk-team-slot-name">${character.label}</strong><span class="lk-team-slot-meta">${character.element} · ${squadProgress(character.progress)}</span></span>`;
}

const slotAccent = (id: string | undefined): string => id && isStarterId(id) ? getStarter(id).elementId : '';

function squadPickCard(account: Account, id: string, squad: readonly (string | undefined)[]): string {
  const member = ownedCompanion(account, id);
  const slot = squad.indexOf(id);
  const radiant = radiantCharacterLoadout(account, id);
  return `<li class="lk-team-pick-entry" data-squad-pick-entry><button type="button" class="lk-team-pick lk-frame" data-squad-pick="${id}" data-squad-kind="bearers" data-squad-search="${member.label.toLowerCase()}" aria-pressed="false" data-accent="${slotAccent(id)}">
    <span class="lk-team-pick-art" aria-hidden="true">${member.compactArt}</span>
    <span class="lk-team-pick-copy"><strong class="lk-team-slot-name">${member.label}</strong><span class="lk-team-slot-meta">${member.element} · ${squadProgress(member.progress)}${radiant ? ` · ${radiantAttunementName(radiant.loadout)}` : ''}</span></span>
    <span class="lk-team-card-tag" data-squad-tag>${slot >= 0 ? squadSlotNames[slot] : ''}</span></button>${kitButton({ label: 'Kit details', variant: 'quiet', attrs: `data-squad-details="${id}" aria-haspopup="dialog" aria-label="Kit details for ${member.label}"` })}</li>`;
}

/** Owned, combat-released Element-Bearers; captured Elemental-Devourers stay holdings and never join the squad. */
export function squadEligibleMembers(account: Account): string[] {
  return ownedCharacters(account).filter(isRadiantBearer);
}

export function squadSelectionFromForm(form: Pick<FormData, 'get'>, account: Account): string[] {
  const eligible = new Set(squadEligibleMembers(account));
  const slots = squadSlotNames.map((_, index) => {
    const value = form.get(`slot-${index}`);
    if (typeof value !== 'string') throw new Error('Choose a valid squad member.');
    if (value && !eligible.has(value)) throw new Error('Choose an owned, combat-eligible Element-Bearer.');
    return value;
  });
  if (!slots[0]) throw new Error('A squad requires a leader.');
  const ids = slots.filter(Boolean);
  if (!ids.length) throw new Error('A squad requires a leader.');
  if (new Set(ids).size !== ids.length) throw new Error('Squad members must be distinct.');
  return ids;
}

/** The squad formation (D-498 step N6): Save and Cancel sit in the screen's action group, the three slots in its body. */
export function squadFormation(account: Account | null): { actions: string; body: string } {
  if (!account) return { actions: '', body: '<p role="alert">Squad unavailable. Resolve the save error.</p>' };
  const owned = squadEligibleMembers(account);
  const savedSquad = account.squad ?? [];
  const valid = savedSquad.filter((id) => owned.includes(id)).slice(0, squadMemberLimit);
  const squad = valid.length ? valid : owned.slice(0, 1);
  const eligible = savedSquad.filter((id) => owned.includes(id));
  // D-471: squads hold at most three; a longer saved squad shows its first three until saved.
  const overCap = eligible.length > squadMemberLimit;
  const replaced = !overCap && savedSquad.length !== valid.length;
  const matchesSaved = savedSquad.length === squad.length && savedSquad.every((id, index) => id === squad[index]);
  const actions = `<span class="lk-team-count" data-squad-count>${squad.length} / ${squadMemberLimit} slots filled</span>
    ${kitButton({ label: 'Cancel changes', variant: 'quiet', attrs: 'data-squad-cancel', disabled: matchesSaved })}
    ${kitButton({ label: 'Save squad', variant: 'primary', submit: true, attrs: 'form="squad-form" data-squad-save', disabled: !owned.length || matchesSaved })}
    ${info({ label: 'Squad', body: `<p>Pick one to ${squadMemberLimit} distinct acquired Element-Bearers; slot one leads and grants its Leader Skill while alive. Captured Elemental-Devourers stay in your holdings and cannot join the squad. Picking a member from another slot swaps them. Changes apply when you Save squad.</p>` })}`;
  const body = `${overCap ? `<p class="lk-team-note" role="note">Squads now hold up to ${squadMemberLimit} members. Your saved squad's first ${squadMemberLimit} are shown and play in battle; Save squad to confirm this lineup.</p>` : ''}${replaced ? '<p class="lk-team-note" role="note">Your saved squad included captured Elemental-Devourers or unavailable members. They were left out of this draft; Save squad to confirm the Element-Bearer lineup.</p>' : ''}
    <form id="squad-form" class="lk-team-formation"><ol class="lk-team-slots" aria-label="Squad slots">${squadSlotNames.map((_, index) => {
      const id = squad[index];
      return `<li class="lk-team-slot" data-squad-slot="${index}"${index === 0 ? ' data-leader' : ''} style="--lk-i:${index}">
        <p class="lk-eyebrow">${squadSlotNames[index]}</p>
        <button type="button" class="lk-team-slot-pick lk-frame" data-squad-assign="${index}" data-accent="${slotAccent(id)}"${index === 0 ? ' data-state="selected"' : ''} aria-haspopup="dialog" aria-label="${index === 0 ? 'Choose leader' : `Choose squad member ${index + 1}`}">${squadMemberPreview(account, id, index)}</button>
        <div class="lk-team-slot-actions">${kitButton({ label: id ? 'Change' : 'Choose', attrs: `data-squad-open="${index}" aria-haspopup="dialog"` })}
        ${index ? kitButton({ label: 'Remove', variant: 'quiet', attrs: `data-squad-remove="${index}"${id ? '' : ' hidden'}` }) : ''}</div>
        <select id="squad-${index}" name="slot-${index}" aria-label="${index === 0 ? 'Choose leader' : `Choose squad member ${index}`}" data-native-select hidden>${index ? `<option value="" ${!id ? 'selected' : ''}>Empty slot</option>` : ''}
          ${!index && !owned.length ? '<option value="" selected disabled>No owned squad members</option>' : ''}
          ${owned.map((option) => `<option value="${option}" ${id === option ? 'selected' : ''}>${ownedCompanion(account, option).label}</option>`).join('')}</select></li>`;
    }).join('')}</ol>
      <p id="squad-result" class="lk-muted" role="status">${matchesSaved ? 'Draft matches the saved squad.' : 'Unsaved squad draft. Save squad to apply it.'}</p></form>
    <dialog class="lk-dialog lk-team-picker" id="squad-picker" aria-labelledby="squad-picker-heading">
      <header class="lk-team-picker-head"><h2 id="squad-picker-heading" class="lk-heading">Choose leader</h2>${iconButton({ icon: '&times;', label: 'Close member picker', attrs: 'data-squad-close' })}</header>
      <input type="search" class="lk-input" data-squad-search-input placeholder="Search by name" aria-label="Search squad members">
      <p class="lk-muted">Only owned Element-Bearers released for combat can join.</p>
      <p class="lk-team-error" data-squad-picker-error role="alert"></p>
      <ul class="lk-team-picks" aria-label="Owned squad members · ${owned.length}">${owned.map((id) => squadPickCard(account, id, squad)).join('')}</ul>
      <p class="lk-muted" data-squad-picker-empty hidden>No squad members match.</p>
    </dialog>`;
  return { actions, body };
}

/** The whole formation as one string (actions, then body), for content checks. */
export function squadHub(account: Account | null): string {
  const { actions, body } = squadFormation(account);
  return `${actions}${body}`;
}

export function bindSquadPreview(host: HTMLElement, account: Account | null): void {
  const form = host.querySelector<HTMLFormElement>('#squad-form');
  const dialog = host.querySelector<HTMLDialogElement>('#squad-picker');
  if (!form || !dialog || !account) return;
  const owned = squadEligibleMembers(account);
  const controls = Array.from(form.querySelectorAll<HTMLSelectElement>('select[name^="slot-"]'));
  const cards = Array.from(dialog.querySelectorAll<HTMLButtonElement>('[data-squad-pick]'));
  const heading = dialog.querySelector<HTMLElement>('#squad-picker-heading');
  const error = dialog.querySelector<HTMLElement>('[data-squad-picker-error]');
  const empty = dialog.querySelector<HTMLElement>('[data-squad-picker-empty]');
  const search = dialog.querySelector<HTMLInputElement>('[data-squad-search-input]');
  const status = host.querySelector<HTMLElement>('#squad-result');
  const saveButton = host.querySelector<HTMLButtonElement>('[data-squad-save]');
  const cancelButton = host.querySelector<HTMLButtonElement>('[data-squad-cancel]');
  const savedSquad = account.squad ?? [];
  dialog.querySelectorAll<HTMLButtonElement>('[data-squad-details]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.squadDetails;
    if (!id || !owned.includes(id)) throw new Error('Choose an owned squad member.');
    const resolved = radiantCharacterLoadout(account, id);
    if (!resolved) throw new Error('The selected character has no combat loadout.');
    void gameChoose('', [{ value: 'close', label: 'Close' }], 'close', {
      title: ownedCompanion(account, id).label,
      messageHtml: radiantCharacterSheet(resolved.loadout),
    }).catch(failure => {
      if (error) error.textContent = failure instanceof Error ? failure.message : 'Kit details could not open.';
    });
  }));
  const initialSlots = controls.map((control) => control.value);
  let activeSlot = 0;
  let filter = 'all';
  let opener: HTMLElement | null = null;
  const updateDirtyState = (): void => {
    const ids = controls.map((control) => control.value).filter(Boolean);
    const matchesSaved = ids.length === savedSquad.length && ids.every((id, index) => id === savedSquad[index]);
    const valid = Boolean(controls[0]?.value) && new Set(ids).size === ids.length && ids.every((id) => owned.includes(id));
    if (saveButton) saveButton.disabled = matchesSaved || !valid;
    if (cancelButton) cancelButton.disabled = matchesSaved;
    if (status) status.textContent = matchesSaved ? 'Draft matches the saved squad.' : 'Unsaved squad draft. Save squad to apply it.';
  };
  const refresh = (): void => {
    controls.forEach((control, index) => {
      if (control.value && !owned.includes(control.value)) throw new Error('Squad preview member is not owned.');
      const slot = control.closest('[data-squad-slot]');
      const preview = slot?.querySelector<HTMLElement>('[data-squad-assign]');
      if (!preview) throw new Error('Squad preview is missing.');
      preview.innerHTML = squadMemberPreview(account, control.value || undefined, index);
      preview.dataset.accent = slotAccent(control.value || undefined);
      const change = slot?.querySelector<HTMLButtonElement>('[data-squad-open]');
      const changeLabel = change?.querySelector('span') ?? change;
      if (changeLabel) changeLabel.textContent = control.value ? 'Change' : 'Choose';
      const remove = slot?.querySelector<HTMLButtonElement>('[data-squad-remove]');
      if (remove) remove.hidden = !control.value;
    });
    const count = host.querySelector('[data-squad-count]');
    if (count) count.textContent = `${controls.filter((entry) => entry.value).length} / ${squadMemberLimit} slots filled`;
    cards.forEach((card) => {
      const slot = controls.findIndex((control) => control.value === card.dataset.squadPick);
      card.setAttribute('aria-pressed', String(slot === activeSlot));
      card.dataset.squadSlot = slot >= 0 ? String(slot) : '';
      const tag = card.querySelector('[data-squad-tag]');
      if (tag) tag.textContent = slot >= 0 ? squadSlotNames[slot] : '';
    });
    updateDirtyState();
  };
  const applyFilter = (): void => {
    const query = (search?.value ?? '').trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const show = (filter === 'all' || card.dataset.squadKind === filter) && (!query || (card.dataset.squadSearch ?? '').includes(query));
      card.hidden = !show;
      const entry = card.closest<HTMLElement>('[data-squad-pick-entry]');
      if (entry) entry.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible > 0;
    dialog.querySelectorAll<HTMLButtonElement>('[data-squad-filter]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.squadFilter === filter)));
  };
  const open = (index: number, trigger: HTMLElement): void => {
    if (!owned.length) return;
    activeSlot = index;
    opener = trigger;
    if (heading) heading.textContent = index === 0 ? 'Choose leader' : `Choose squad member ${index + 1}`;
    if (error) error.textContent = '';
    refresh();
    applyFilter();
    dialog.showModal();
    (cards.find((card) => !card.hidden && card.getAttribute('aria-pressed') === 'true') ?? search)?.focus({ preventScroll: true });
  };
  controls.forEach((control) => control.addEventListener('change', refresh));
  host.querySelectorAll<HTMLButtonElement>('[data-squad-assign], [data-squad-open]').forEach((button) => button.addEventListener('click', () =>
    open(Number(button.dataset.squadAssign ?? button.dataset.squadOpen), button)));
  dialog.querySelector('[data-squad-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    dialog.close();
  });
  dialog.addEventListener('close', () => { if (opener && host.contains(opener)) opener.focus({ preventScroll: true }); opener = null; });
  dialog.querySelectorAll<HTMLButtonElement>('[data-squad-filter]').forEach((button) => button.addEventListener('click', () => { filter = button.dataset.squadFilter ?? 'all'; applyFilter(); }));
  search?.addEventListener('input', applyFilter);
  const write = (slots: string[]): void => {
    controls.forEach((control, slot) => {
      control.value = slots[slot];
      control.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };
  cards.forEach((card) => card.addEventListener('click', () => {
    const picked = card.dataset.squadPick;
    if (!picked || !owned.includes(picked)) throw new Error('Choose an owned squad member.');
    try {
      write(assignSquadSlot(controls.map((control) => control.value), activeSlot, picked, owned));
      dialog.close();
    } catch (failure) {
      if (error) error.textContent = failure instanceof Error ? failure.message : 'Squad assignment failed.';
    }
  }));
  host.querySelectorAll<HTMLButtonElement>('[data-squad-remove]').forEach((button) => button.addEventListener('click', () => {
    write(assignSquadSlot(controls.map((control) => control.value), Number(button.dataset.squadRemove), '', owned));
  }));
  cancelButton?.addEventListener('click', () => {
    controls.forEach((control, index) => {
      control.value = initialSlots[index];
      control.dispatchEvent(new Event('change', { bubbles: true }));
    });
    refresh();
    if (status) status.textContent = 'Changes discarded. The saved squad was not changed.';
    host.querySelector<HTMLButtonElement>('[data-squad-assign="0"]')?.focus({ preventScroll: true });
  });
  refresh();
}

export function assignSquadSlot(slots: readonly string[], index: number, id: string, owned: readonly string[]): string[] {
  if (slots.length !== squadMemberLimit || !Number.isInteger(index) || index < 0 || index >= squadMemberLimit) throw new Error('Choose one of the three squad slots.');
  if (id && !owned.includes(id)) throw new Error('Choose an owned squad member.');
  if (!id && index === 0) throw new Error('A squad requires a leader.');
  const next = [...slots];
  const previous = next[index];
  const other = id ? next.indexOf(id) : -1;
  if (other >= 0 && other !== index) {
    if (other === 0 && !previous) throw new Error('Choose a replacement leader before moving the leader to an empty slot.');
    next[other] = previous;
  }
  next[index] = id;
  return next;
}

export function bannerCharacters(pool: readonly BannerOutcome[]): string {
  const characters = pool.filter((entry) => entry.kind === 'character' && (entry.stars === 5 || entry.stars === 6));
  if (!characters.length) return '';
  return `<section class="banner-characters" aria-label="Available 5–6-star Element-Bearers"><h3>Available Element-Bearers</h3>
    <ul>${characters.map((entry) => {
      if (!isStarterId(entry.id)) throw new Error('Banner character definition is missing.');
      const character = getStarter(entry.id);
      const rarity = characterRarity(entry.id, 1);
      return `<li data-banner-character="${entry.id}" style="--element:${character.color}">
        ${elementLabel(character.elementId)}<strong>${characterName(character.id)}</strong>
        <span class="banner-character-rating">${starBadge(entry.stars)}<span class="rarity-badge rarity-${rarity.toLowerCase()}" data-rarity="${rarity}">${rarity}</span></span>
      </li>`;
    }).join('')}</ul></section>`;
}

export function bannerNavigation(banners: readonly { id: string; name: string }[], selected: string): string {
  if (!banners.some((banner) => banner.id === selected)) throw new Error('Selected summon banner is missing.');
  return `<nav class="summon-banner-navigation" aria-label="Summon banners">${banners.map((banner) =>
    `<button type="button" data-summon-banner="${banner.id}" ${banner.id === selected ? 'aria-current="page"' : ''}>${banner.name}</button>`).join('')}</nav>`;
}

const selectedRateTiers = new Map<string, string>();

function bannerRates(banner: { id: string; name: string }, pool: readonly BannerOutcome[]): string {
  const tiers = [...new Set(pool.map((entry) => entry.stars))].sort((a, b) => b - a);
  const tierName = (stars: number): string => stars <= 3 ? `${bannerMaterialTiers[stars - 1].rarity} materials` : `${stars}-star`;
  return `<section class="summon-rates" aria-label="Banner drop rates" data-rate-banner="${banner.id}"><header><h3>Drop rates</h3><p class="quiet" id="banner-rate-note">Base rates exclude pity guarantees. Values are rounded to six decimal places.</p></header>
    <nav class="banner-rate-filters" aria-label="Filter rates by reward tier"><button type="button" data-rate-stars="all" aria-pressed="true">All</button>${tiers.map((stars) => `<button type="button" data-rate-stars="${stars}" aria-pressed="false">${tierName(stars)}</button>`).join('')}</nav>
    <div class="ref-rate-columns">${tiers.map(stars => `<section class="ref-rate-tier" data-rate-tier="${stars}"><h4>${tierName(stars)} · ${bannerPercent(pool.filter(entry => entry.stars === stars).reduce((sum, entry) => sum + entry.chance, 0))}</h4><div class="ref-scroll"><table class="summon-drop-table" aria-describedby="banner-rate-note"><caption>${banner.name} · ${tierName(stars)} outcomes</caption>
      <thead class="ref-sr-only"><tr><th scope="col">Name</th><th scope="col">Rarity · Stars</th><th scope="col">Rate</th></tr></thead>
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

function featuredCharacters(account: Account, pool: readonly BannerOutcome[]): string {
  const owned = new Set(ownedCharacters(account));
  const tiers = [...new Set(pool.filter(entry => entry.kind === 'character').map(entry => entry.stars))].sort((a, b) => b - a);
  if (!tiers.length) return '';
  return `<section class="ref-panel summon-featured" aria-label="Featured Element-Bearers">${tiers.map(stars => `<div class="summon-featured-tier" data-featured-tier="${stars}"><h3>${stars}<span aria-hidden="true">★</span><span class="ref-sr-only"> star</span></h3><ul>${pool.filter(entry => entry.kind === 'character' && entry.stars === stars).map(entry => {
    if (!isStarterId(entry.id)) throw new Error('Banner character definition is missing.');
    const starter = getStarter(entry.id);
    const isOwned = owned.has(entry.id);
    return `<li data-featured-character="${entry.id}" title="${characterName(entry.id)}${isOwned ? ' · Owned' : ''}"><span class="summon-featured-art">${portrait(starter)}</span><span class="summon-featured-name">${starter.name}</span>${isOwned ? '<span class="summon-featured-owned" aria-label="Owned">✓</span>' : ''}</li>`;
  }).join('')}</ul></div>`).join('')}</section>`;
}

export function summonHub(account: Account | null, selected: SummonBannerId = 'standard',
  access: EventAccess = { online: true, now: Date.now() }, archive = false): string {
  if (!account) return '<p role="alert">Summoning unavailable. Resolve the save error.</p>';
  if (!eventReleased(selected)) return '<p role="alert">This banner is not released.</p>';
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
  const eventRules = `<section class="summon-rules"><h3>Event banner rules</h3><ul>
    <li>1.1% total six-star rate, split equally among six featured Element-Bearers.</li>
    <li>Independent ${moonSunshadePityLimit}-pull pity; any event character resets this banner’s counter. Progress carries through explicitly scheduled reruns.</li>
    <li>Owned featured Element-Bearers convert to ${bannerDuplicateMaterialAmount} Rare ${banner.id === 'moon' ? 'Moonwake' : 'Dawnforge'} materials (Bloom).</li>
    <li>Other outcomes grant ${bannerMaterialTiers.map(tier => `${tier.amount} ${tier.rarity}`).join(' / ')} materials from this event family only. No bonus Conduit roll.</li>
    <li>Draws remain unavailable until this event has an explicitly published window.</li>
    </ul></section>`;
  return `<div class="ref-screen ref-summon" data-banner="${banner.id}" data-summon-view="${archive ? 'archive' : 'summon'}">
    <aside class="ref-summon-left"><section class="ref-panel"><h3>${archive ? 'Special Banner Archive' : 'Banners'}</h3>${archive ? `${bannerNavigation(summonBanners.filter(entry => entry.id !== 'standard'), selected)}<p>${active ? 'Current event record' : 'Archived event'} · Browse only. Reruns must be explicitly scheduled.</p>` : bannerNavigation(summonBanners, selected)}
    <button type="button" data-page="${archive ? 'summon' : 'special-banner-archive'}">${archive ? 'Back to Summon' : 'Special Banner Archive'}</button>
    ${timed && (available || archive) ? `<p class="summon-event-status" role="status">${eventMessage}</p>` : ''}</section>
      <section class="ref-panel banner-pity" aria-label="Banner pity"><h3>Pity guarantees</h3>
      <dl class="summon-pity-progress"><div><dt>Guaranteed Element-Bearer</dt><dd>${pity} / ${pityLimit}${pity + 1 >= pityLimit ? ' · Next draw guaranteed' : ''}</dd><meter min="0" max="${pityLimit}" value="${Math.min(pity, pityLimit)}" aria-label="${pityLimit}-pull pity progress"></meter></div></dl></section></aside>
    <div class="ref-summon-main"><section class="ref-panel ref-summon-hero"><div class="summon-visual">
    <div class="summon-banner-art ${banner.artwork.path ? '' : 'art-pending'}" aria-label="${banner.name} artwork">
      ${banner.artwork.path ? `<img src="${assetUrl(banner.artwork.path)}" alt="${banner.artwork.alt}" width="1456" height="816">`
        : `<div class="summon-banner-placeholder"><strong>${banner.name}</strong><span>Artwork pending</span></div>`}</div>
    <div class="ref-summon-overlay"><h2>${banner.name}</h2></div></div></section>${featuredCharacters(account, pool)}</div>
    <aside class="ref-panel ref-summon-draw" aria-label="${archive ? 'Archived banner information' : 'Summon'}">
    <div class="summon-command"><h3>${archive ? 'Preserved draw rules' : 'Summon'}</h3>
    <dl class="summon-wallet">
      <div><dt>Owned</dt><dd>${currencyIcon('lycalis')}<span><strong>${account.lycalis}</strong> Null-Prismatica</span></dd></div>
      <div><dt>Per draw</dt><dd><span><strong>${banner.cost}</strong> Null-Prismatica</span></dd></div>
    </dl>
    <meter class="summon-affordability" min="0" max="${banner.cost}" value="${Math.min(account.lycalis, banner.cost)}" aria-label="Null-Prismatica towards one draw"></meter>
    <p id="summon-result" role="status"></p>
    ${archive ? '<p>Archive browsing only. No draws or purchases here. Pity, ownership and event progress are retained.</p>' : `<button id="summon-character" class="primary-button" ${!available || account.lycalis < banner.cost ? 'disabled' : ''} aria-describedby="banner-cost-note" aria-label="Summon · ${banner.cost} Null-Prismatica"><span class="summon-action-label">Summon</span><span class="summon-action-cost">${banner.cost} Null-Prismatica</span></button>
    <button id="summon-ten" class="primary-button" ${!available || account.lycalis < banner.cost * multiSummonCount ? 'disabled' : ''} aria-describedby="banner-cost-note" aria-label="Summon 10-Pull · ${banner.cost * multiSummonCount} Null-Prismatica"><span class="summon-action-label">Summon 10-Pull</span><span class="summon-action-cost">${banner.cost * multiSummonCount} Null-Prismatica</span></button>`}
    <p id="banner-cost-note" class="quiet" ${available && account.lycalis >= banner.cost * multiSummonCount ? 'hidden' : ''}>${!available ? archive ? 'Archived information only.' : timed ? eventMessage : 'Banner unavailable.' : account.lycalis < banner.cost ? 'Not enough Null-Prismatica.' : account.lycalis < banner.cost * multiSummonCount ? `A 10-Pull needs ${banner.cost * multiSummonCount} Null-Prismatica.` : ''}</p>
    ${!archive && account.lycalis < banner.cost ? '<button class="text-button" type="button" data-page="gameplay">Earn more in Gameplay &rarr;</button>' : ''}</div>
    ${information('summon-information', 'Rates & Information', `${bannerRates(banner, pool)}${eventBanner ? eventRules : `<section class="summon-rules"><h3>Pity and reward rules</h3>
      <ul><li>Each banner has its own ${bannerPityLimits.pulls}-pull counter. A new 5-star or 6-star Element-Bearer resets only this banner's counter. Natural duplicates advance it instead.</li><li>The guarantee chooses an unowned 5-star or unowned 6-star with a 50 / 50 tier chance, then equally among eligible characters in that tier.</li><li>If one tier has no unowned characters, the other tier is guaranteed instead. If every character in this banner is owned, the guarantee awards a duplicate with the usual conversion and restarts this banner's pity cycle.</li><li>Only this banner's characters are eligible. A banner with only one character tier uses that tier. A full pity counter guarantees the next draw.</li></ul>
      <p>Bonus Legendary Conduit: 0.5% per pull, 0.1% each of five. Never auto-equipped.</p>
      <p>Non-character draws give ${bannerMaterialTiers.map(tier => `${tier.amount} ${tier.rarity}`).join(' / ')} materials ${banner.id === 'roses' ? '(Rosethorn materials)' : eventBanner ? `(${banner.id === 'moon' ? 'Moonwake' : 'Dawnforge'} materials)` : 'from one of the six elements, equally likely'}. Owned Element-Bearers convert to ${bannerDuplicateMaterialAmount} Rare ${banner.id === 'roses' ? 'Rosethorn materials' : eventBanner ? `${banner.id === 'moon' ? 'Moonwake' : 'Dawnforge'} materials` : 'materials of one random element'}.</p>
      <p>A 10-Pull uses the same rates and guarantees as ten single pulls. No extra bonus or discount.</p></section>`}`, 'Rates & Information')}
      ${archive ? information('archived-rose-event', 'Event rules and progression', roseEventRules) : ''}</aside></div>`;
}
