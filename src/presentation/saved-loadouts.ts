import { equippedSquad, ownedCharacterInstances, squadEligibilityIssue, type Account } from '../game/account';
import { squadMemberLimit } from '../content/squad-rules';
import { currentEquipment, equipmentMatches, loadoutNameLimit, type SavedEquipment } from '../game/saved-loadouts';
import { getConduit } from '../content/conduits';
import { getMasterConduit } from '../content/master-conduits';
import { ownedCompanion } from './owned-companion';
import { conduitIcon } from './conduit-store';
import { masterConduitIcon } from './master-conduits';
import { escapeDialogText as escape, gameConfirm } from './game-dialog';
import type { GameOperation } from '../online/server-game';
import { informationDialog } from './information';
import { button as kitButton, chip, panel } from '../ui-kit/html';

export type SavedLoadoutOperation = Extract<GameOperation, { kind:
  'saveSquadLoadout' | 'renameSquadLoadout' | 'equipSquadLoadout' | 'deleteSquadLoadout' |
  'saveConduitConfiguration' | 'renameConduitConfiguration' | 'equipConduitConfiguration' }>;

function equipmentPreview(equipment: SavedEquipment, account: Account): string {
  const name = (id: SavedEquipment['conduits'][number]) => id ? escape(getConduit(id).name) : 'Empty';
  return `<div class="lk-loadout-gear"><ol class="lk-loadout-slots" aria-label="Ordinary Conduit slots">${equipment.conduits.map((id, index) =>
    `<li${id ? '' : ' data-empty'} aria-label="Slot ${index + 1}: ${name(id)}" title="Slot ${index + 1}: ${name(id)}"><span class="lk-loadout-slot-art" aria-hidden="true">${id ? conduitIcon(id, account.conduitUpgrades?.[id]) : ''}<span class="lk-loadout-slot-number">${index + 1}</span></span></li>`).join('')}</ol>
    <p class="lk-loadout-master"><span class="lk-loadout-slot-art" aria-hidden="true">${equipment.master ? masterConduitIcon(equipment.master) : ''}</span><span><small class="lk-eyebrow">Master</small><span class="lk-loadout-master-name">${equipment.master ? escape(getMasterConduit(equipment.master).name) : 'None equipped'}</span></span></p></div>`;
}
function nameInput(name: string, label: string, placeholder = ''): string {
  return `<label class="lk-loadout-name"><span class="lk-eyebrow">${escape(label)}</span><input class="lk-input" data-saved-name type="text" maxlength="${loadoutNameLimit}" value="${escape(name)}"${placeholder ? ` placeholder="${escape(placeholder)}"` : ''} required autocomplete="off"></label>`;
}
function action(kind: SavedLoadoutOperation['kind'], label: string, disabled = false, variant: 'primary' | 'secondary' | 'quiet' | 'danger' = 'secondary'): string {
  return kitButton({ label, variant, disabled, attrs: `data-saved-loadout-action="${kind}"` });
}
export function squadLoadoutsPanel(account: Account): string {
  const owned = new Set(ownedCharacterInstances(account));
  const current = equippedSquad(account);
  const currentIssue = squadEligibilityIssue(account, current);
  const memberPreview = (id: string, index: number, equipment: SavedEquipment): string => {
    const member = ownedCompanion(account, id);
    return `<article class="lk-loadout-member lk-frame"><span class="lk-loadout-face" aria-hidden="true">${member.compactArt}</span>
      <span class="lk-loadout-member-copy"><small class="lk-eyebrow">${index ? `Member ${index + 1}` : 'Leader'}</small><strong>${escape(member.name)}</strong><small>${escape(member.element)} · Lv.${member.level} · Conduits ${equipment.conduits.filter(Boolean).length} of 8</small></span>
      ${equipmentPreview(equipment, account)}</article>`;
  };
  // D-471 read-only view: a loadout saved with more than three members shows and equips its first three.
  const entries = (account.squadLoadouts ?? []).map(entry => ({ ...entry,
    members: entry.members.slice(0, squadMemberLimit), trimmed: entry.members.length > squadMemberLimit }));
  const matchesCurrent = (members: readonly { character: string; conduits: SavedEquipment['conduits']; master: SavedEquipment['master'] }[]) =>
    !squadEligibilityIssue(account, members.map(member => member.character)) &&
    current.join('|') === members.map(member => member.character).join('|') &&
    members.every(member => equipmentMatches(member, currentEquipment(account, member.character)));
  const selected = entries.find(entry => matchesCurrent(entry.members))?.id ?? '';
  const faces = (ids: readonly string[]) => `<span class="lk-loadout-faces" aria-hidden="true">${ids.map(id =>
    `<span class="lk-loadout-face">${owned.has(id) ? ownedCompanion(account, id).compactArt : ''}</span>`).join('')}</span>`;
  const choice = (id: string, title: string, line: string, ids: readonly string[], equipped: boolean, index: number) =>
    `<li class="lk-team-cell" style="--lk-i:${Math.min(index, 10)}"><button type="button" class="lk-loadout-choice lk-frame" data-loadout-select="${id}" aria-controls="${id ? `loadout-${id}` : 'loadout-current'}" aria-pressed="${selected === id}">
      <span class="lk-loadout-choice-head"><strong>${title}</strong>${equipped ? chip('Equipped', { on: true }) : ''}</span>${faces(ids)}<small>${line}</small></button></li>`;
  const library = `<ul class="lk-loadouts-library" aria-label="Squad loadouts">
      ${choice('', 'Current squad', `${current.length} / ${squadMemberLimit} members · Save as new`, current, false, 0)}
      ${entries.map((entry, index) => choice(entry.id, escape(entry.name), `${entry.members.length} members · ${entry.members.reduce((count, member) => count + member.conduits.filter(Boolean).length + Number(!!member.master), 0)} Conduits`,
        entry.members.map(member => member.character), matchesCurrent(entry.members), index + 1)).join('')}</ul>
    ${entries.length ? '' : '<p class="lk-muted lk-loadouts-empty">No saved loadouts yet. Name your current squad and press Save new loadout.</p>'}`;
  const currentCard = panel(`<div class="lk-loadout-editor">${nameInput('', 'New loadout name', 'Name this loadout (required)')}<div class="lk-team-actions">${action('saveSquadLoadout', 'Save new loadout', !!currentIssue, 'primary')}</div></div>
      ${currentIssue ? `<p role="note" class="lk-team-note">Cannot save: ${escape(currentIssue)} Update your current squad first.</p>` : ''}
      <div class="lk-loadout-members">${current.map((id, index) => memberPreview(id, index, currentEquipment(account, id))).join('')}</div>`,
  { title: 'Current squad', aside: chip(`${current.length} / ${squadMemberLimit} members`), attrs: `id="loadout-current" data-saved-entry data-saved-id="" aria-label="Save a new squad loadout"${selected === '' ? '' : ' hidden'}` });
  const saved = entries.map(entry => {
    const issue = squadEligibilityIssue(account, entry.members.map(member => member.character));
    const equipped = !issue && matchesCurrent(entry.members);
    return panel(`${entry.trimmed ? `<p role="note" class="lk-team-note">Saved before squads held at most ${squadMemberLimit} members. Its first ${squadMemberLimit} are shown and equipped; Update with current squad to resave it.</p>` : ''}
        ${equipped ? '<p class="lk-team-note" role="note">Equipped. Your squad and every member’s Conduits match this loadout.</p>' : ''}
        <div class="lk-loadout-members">${entry.members.map((member, index) => owned.has(member.character)
          ? memberPreview(member.character, index, member)
          : `<article class="lk-loadout-member lk-frame" data-missing><span class="lk-loadout-face" aria-hidden="true"></span><span class="lk-loadout-member-copy"><strong>${escape(member.name)}</strong><small>Member no longer owned</small></span>${equipmentPreview(member, account)}</article>`).join('')}</div>
        <div class="lk-loadout-editor">${nameInput(entry.name, 'Loadout name')}<div class="lk-team-actions">${action('equipSquadLoadout', equipped ? 'Equipped' : 'Equip', !!issue || equipped, 'primary')}
          ${action('saveSquadLoadout', 'Update with current squad', !!currentIssue)}${action('renameSquadLoadout', 'Rename')}${action('deleteSquadLoadout', 'Delete', false, 'danger')}</div></div>
        ${issue ? `<p role="note" class="lk-team-note">Cannot equip: ${escape(issue)} ${currentIssue ? 'Update your current squad before overwriting.' : 'Overwrite with your current squad, or delete it.'}</p>` : ''}`,
    { title: entry.name, aside: equipped ? chip('Matches current', { on: true }) : chip(`${entry.members.length} / ${squadMemberLimit} members`), attrs: `id="loadout-${entry.id}" data-saved-entry data-saved-id="${entry.id}"${selected === entry.id ? '' : ' hidden'}` });
  }).join('');
  return `<section class="lk-loadouts" data-saved-loadouts aria-labelledby="saved-loadouts-title"><h2 id="saved-loadouts-title" class="lk-team-sr">Loadouts · ${entries.length} saved</h2>
    <div class="lk-loadouts-side">${library}</div><div class="lk-loadouts-detail">${currentCard}${saved}</div>
    <p class="lk-team-result" data-saved-loadout-status role="status" aria-live="polite"></p></section>`;
}

export function selectSquadLoadout(root: ParentNode, id: string): void {
  const panel = Array.from(root.querySelectorAll<HTMLElement>('[data-saved-loadouts] [data-saved-id]'))
    .find(entry => entry.dataset.savedId === id);
  if (!panel) throw new Error('The selected squad loadout is unavailable.');
  root.querySelectorAll<HTMLElement>('[data-saved-loadouts] [data-saved-id]').forEach(entry => {
    entry.hidden = entry !== panel;
  });
  root.querySelectorAll<HTMLButtonElement>('[data-loadout-select]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.loadoutSelect === id));
  });
}

export function bindSquadLoadouts(root: ParentNode): void {
  root.querySelectorAll<HTMLButtonElement>('[data-loadout-select]').forEach(button => button.addEventListener('click', () => {
    selectSquadLoadout(root, button.dataset.loadoutSelect ?? '');
  }));
}
export function conduitConfigurationsPanel(account: Account, character: string): string {
  if (!ownedCharacterInstances(account).includes(character)) return '<p class="lk-muted">Conduit configurations are available for owned characters.</p>';
  const current = currentEquipment(account, character);
  const savedCount = account.conduitConfigurations?.[character]?.filter(Boolean).length ?? 0;
  const content = `<section class="lk-configs" data-saved-configurations aria-label="Three named Conduit configurations">
    <p>Save or equip a configuration. Equipment changes leave saved configurations unchanged.</p>
    <div class="lk-configs-grid">${[0, 1, 2].map(index => {
      const entry = account.conduitConfigurations?.[character]?.[index];
      const matches = !!entry && equipmentMatches(current, entry);
      return `<article class="lk-config lk-frame" data-saved-entry data-config-character="${escape(character)}" data-config-index="${index}" data-config-saved="${!!entry}">
        <header class="lk-config-head"><h3 class="lk-config-title"><span class="lk-config-number" aria-hidden="true">0${index + 1}</span>Configuration ${index + 1}</h3>${chip(matches ? 'Matches current' : entry ? 'Saved' : 'Empty slot', { on: matches })}</header>
        ${nameInput(entry?.name ?? `Configuration ${index + 1}`, `Configuration ${index + 1} name`)}
        <div class="lk-team-actions">${action('saveConduitConfiguration', entry ? 'Overwrite with current' : 'Save current', false, entry ? 'secondary' : 'primary')}${action('equipConduitConfiguration', 'Equip', !entry, 'primary')}${action('renameConduitConfiguration', 'Rename', !entry)}</div>
        ${entry ? `<details class="lk-config-gear" data-config-equipment><summary>Saved equipment · ${entry.conduits.filter(Boolean).length} / 8 Conduits${entry.master ? ' + Master' : ''}</summary>${equipmentPreview(entry, account)}</details>` : '<p class="lk-muted">Empty configuration</p>'}
      </article>`;
    }).join('')}</div><p class="lk-team-result" data-saved-loadout-status role="status" aria-live="polite"></p></section>`;
  const dialog = `conduit-configurations-${character}`;
  return `${kitButton({ label: `Configurations · ${savedCount} / 3`, attrs: `data-information="${dialog}"` })}${informationDialog(dialog, 'Conduit configurations', content, 'Conduit configurations')}`;
}
export async function savedLoadoutOperation(button: HTMLButtonElement): Promise<SavedLoadoutOperation | null> {
  const entry = button.closest<HTMLElement>('[data-saved-entry]');
  if (!entry) throw new Error('Loadout controls are unavailable.');
  const name = entry.querySelector<HTMLInputElement>('[data-saved-name]')?.value ?? '';
  const id = entry.dataset.savedId ?? '';
  const character = entry.dataset.configCharacter ?? '';
  const index = Number(entry.dataset.configIndex);
  switch (button.dataset.savedLoadoutAction) {
    case 'saveSquadLoadout':
      if (id && !await gameConfirm('Replace this saved squad and all its equipment with your current squad?', { title: 'Overwrite loadout', confirmLabel: 'Overwrite' })) return null;
      return { kind: 'saveSquadLoadout', id: id || crypto.randomUUID(), name };
    case 'renameSquadLoadout': return { kind: 'renameSquadLoadout', id, name };
    case 'equipSquadLoadout': return { kind: 'equipSquadLoadout', id };
    case 'deleteSquadLoadout':
      if (!await gameConfirm('Delete this saved loadout? Your equipped squad and equipment will not change.', { title: 'Delete loadout', confirmLabel: 'Delete', danger: true })) return null;
      return { kind: 'deleteSquadLoadout', id };
    case 'saveConduitConfiguration':
      if (entry.dataset.configSaved === 'true' && !await gameConfirm('Replace this configuration with the character’s currently equipped Conduits and Master?', { title: 'Overwrite configuration', confirmLabel: 'Overwrite' })) return null;
      return { kind: 'saveConduitConfiguration', character, index, name };
    case 'renameConduitConfiguration': return { kind: 'renameConduitConfiguration', character, index, name };
    case 'equipConduitConfiguration': return { kind: 'equipConduitConfiguration', character, index };
    default: throw new Error('Invalid loadout action.');
  }
}
