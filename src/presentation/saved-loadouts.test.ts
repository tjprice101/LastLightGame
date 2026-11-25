// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyAccount, type Account } from '../game/account';
import { releasedRadiantIds } from '../content/combat-kits';
import { getStarter } from '../content/starters';
import { starters } from '../content/starters';
import { characterReleased } from '../content/release-visibility';
import { getCreature } from '../content/creatures';
import { bindSquadLoadouts, conduitConfigurationsPanel, savedLoadoutOperation, selectSquadLoadout, squadLoadoutsPanel } from './saved-loadouts';
import { gameConfirm } from './game-dialog';
import { createCreatureCopy } from '../game/character-instances';
import { teamScreen as referenceTeam } from './team-screen';
import { characterArt } from '../content/character-art';
import { conduitLoadout, refreshConduitLoadout } from './conduit-loadout';

vi.mock('./game-dialog', async importOriginal => ({
  ...await importOriginal<typeof import('./game-dialog')>(), gameConfirm: vi.fn(),
}));
const id = '00000000-0000-4000-8000-000000000001';
const gear = { conduits: ['vigil-core', null, null, null, null, null, null, null] as const, master: null };
function account(): Account {
  return { ...emptyAccount(), characters: { ember: { level: 0, evolution: 1 } }, squad: ['ember'],
    conduits: { 'vigil-core': 1 }, conduitEquipment: { ember: [...gear.conduits] },
    squadLoadouts: [{ id, name: '<img src=x onerror=alert(1)>', members: [{ character: 'ember', name: 'Infernis', element: 'infernic', conduits: [...gear.conduits], master: null }] }],
    conduitConfigurations: { ember: [{ name: 'Burst', conduits: [...gear.conduits], master: null }, null, null] } };
}
function action(kind: string): HTMLButtonElement {
  const button = document.querySelector<HTMLButtonElement>(`[data-saved-loadout-action="${kind}"]`);
  if (!button) throw new Error('Test loadout action missing.');
  return button;
}
describe('saved loadout controls', () => {
  beforeEach(() => { document.body.innerHTML = ''; vi.mocked(gameConfirm).mockReset(); });
  it('renders a stored pre-D-471 six-member squad and loadout as their first three members', () => {
    const saved = account(), ids = releasedRadiantIds.slice(0, 6);
    for (const member of ids) saved.characters[member] = { level: 0, evolution: 1 };
    saved.squad = ids;
    saved.squadLoadouts![0].members = [...ids].reverse().map(character => ({
      character, name: getStarter(character).name, element: getStarter(character).elementId,
      conduits: Array<null>(8).fill(null), master: null,
    }));
    document.body.innerHTML = squadLoadoutsPanel(saved);
    expect(document.querySelector('.lk-loadout-member .compact-portrait img')?.getAttribute('src'))
      .toContain(`character-faces/${characterArt(ids[0], 1).art}.png`);
    for (const card of Array.from(document.querySelectorAll('[data-saved-entry]'))) {
      expect(card.querySelector('.lk-panel-head')?.textContent).toContain('3 / 3 members');
      expect(card.querySelectorAll('.lk-loadout-member')).toHaveLength(3);
    }
    expect(document.querySelectorAll('.lk-loadout-slots li')).toHaveLength(48);
    expect(document.body.textContent).toContain('Saved before squads held at most 3 members.');
    expect(saved.squad).toEqual(ids);
    expect(saved.squadLoadouts![0].members).toHaveLength(6);
  });
  it('omits empty member cards while retaining every ordinary slot for the shown member', () => {
    const saved = account();
    document.body.innerHTML = squadLoadoutsPanel(saved);
    const current = document.querySelector('[data-saved-id=""]')!;
    expect(current.querySelectorAll('.lk-loadout-member')).toHaveLength(1);
    expect(current.querySelectorAll('.lk-loadout-slots li')).toHaveLength(8);
    expect(current.querySelector('.lk-loadout-member[data-missing]')).toBeNull();
    expect(current.querySelector('.lk-panel-head')?.textContent).toContain('1 / 3 members');
  });
  it('provides a Team destination, named current squad, saved equipment and unlimited list semantics without HTML injection', () => {
    document.body.innerHTML = referenceTeam(account(), { view: 'loadouts', selected: 'ember', element: '', sort: 'name' });
    expect(document.querySelector('h1')?.textContent).toBe('Loadouts');
    expect(document.querySelector('.lk-crumbs [data-team-view="menu"]')?.textContent).toBe('Team');
    expect(document.querySelectorAll('[data-saved-entry]')).toHaveLength(2);
    expect(document.querySelector('img[onerror]')).toBeNull();
    expect(document.querySelector(`[data-saved-id="${id}"] .lk-panel-title`)?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(document.querySelector(`[data-loadout-select="${id}"]`)?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(document.querySelector('[data-saved-loadouts] [aria-label="Slot 1: Vigil Core"]')).not.toBeNull();
    expect(document.querySelector('[data-saved-name]')?.getAttribute('maxlength')).toBe('40');
    expect(document.querySelector('[data-saved-loadout-status]')?.getAttribute('role')).toBe('status');
  });
  it('renders exactly three named per-character configurations and recalculates matching equipment without replacing unchanged art', () => {
    const saved = account();
    document.body.innerHTML = conduitLoadout('ember', 'Infernis', 'infernic', saved);
    expect(document.querySelectorAll('[data-config-index]')).toHaveLength(3);
    expect(document.querySelector('[data-config-index="0"] .lk-chip[data-on]')?.textContent).toBe('Matches current');
    expect(document.querySelector<HTMLButtonElement>('[data-config-index="1"] [data-saved-loadout-action="equipConduitConfiguration"]')?.disabled).toBe(true);
    document.querySelector<HTMLDetailsElement>('[data-config-equipment]')!.open = true;
    const dialog = document.querySelector<HTMLDialogElement>('dialog[id^="conduit-configurations-"]')!;
    dialog.open = true;
    const rename = dialog.querySelector<HTMLInputElement>('[data-saved-name]')!;
    rename.value = 'Unsaved name';
    const art = document.querySelector('[data-loadout-slot="0"] img');
    saved.conduitEquipment!.ember = Array<null>(8).fill(null);
    expect(refreshConduitLoadout(document.body, 'ember', 'Infernis', 'infernic', saved)).toBe(true);
    expect(document.querySelector(`dialog#${dialog.id}`)).toBe(dialog);
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('[data-saved-name]')).toBe(rename);
    expect(rename.value).toBe('Unsaved name');
    expect(document.querySelector('[data-config-index="0"] .lk-chip[data-on]')).toBeNull();
    expect(saved.conduitConfigurations?.ember[0]?.conduits[0]).toBe('vigil-core');
    expect(document.querySelector<HTMLDetailsElement>('[data-config-equipment]')?.open).toBe(true);
    expect(art).toBeTruthy();
  });
  it('keeps save controls before the visual squad and places every entry in the one Team scroll body', () => {
    const saved = account(), before = JSON.stringify(saved);
    document.body.innerHTML = squadLoadoutsPanel(saved);
    const detail = document.querySelector('.lk-loadouts-detail')!;
    expect(document.querySelector('[data-saved-loadouts] .lk-scroll')).toBeNull();
    expect(detail.querySelectorAll('[data-saved-entry]')).toHaveLength(2);
    const current = detail.querySelector('[data-saved-id=""]')!;
    expect(current.querySelector('[data-saved-name]')!.compareDocumentPosition(current.querySelector('.lk-loadout-members')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(current.querySelectorAll('.lk-loadout-slots li')).toHaveLength(8);
    expect(current.querySelectorAll('.lk-loadout-slots [data-empty]')).toHaveLength(7);
    expect(current.querySelector('.lk-loadout-slot-art .conduit-icon')).not.toBeNull();
    expect(current.querySelector('.lk-loadout-slots li')?.getAttribute('aria-label')).toBe('Slot 1: Vigil Core');
    expect(current.querySelector('.lk-loadout-master')?.textContent).toContain('MasterNone equipped');
    expect(detail.querySelector(`[data-saved-id="${id}"] .lk-panel-head .lk-chip[data-on]`)?.textContent).toBe('Matches current');
    expect(JSON.stringify(saved)).toBe(before);
  });
  it('switches sidebar selections without replacing portraits, editing names or writing the account', () => {
    const saved = account(), before = structuredClone(saved);
    document.body.innerHTML = squadLoadoutsPanel(saved);
    bindSquadLoadouts(document.body);
    const selected = document.querySelector<HTMLElement>(`[data-saved-id="${id}"]`)!;
    const current = document.querySelector<HTMLElement>('[data-saved-id=""]')!;
    const art = selected.querySelector('img');
    expect(selected.hidden).toBe(false);
    expect(current.hidden).toBe(true);
    document.querySelector<HTMLButtonElement>('[data-loadout-select=""]')!.click();
    expect(current.hidden).toBe(false);
    expect(selected.hidden).toBe(true);
    const name = current.querySelector<HTMLInputElement>('[data-saved-name]')!;
    name.value = 'Unsaved name';
    selectSquadLoadout(document.body, id);
    expect(selected.hidden).toBe(false);
    expect(selected.querySelector('img')).toBe(art);
    selectSquadLoadout(document.body, '');
    expect(name.value).toBe('Unsaved name');
    expect(saved).toEqual(before);
    expect(() => selectSquadLoadout(document.body, 'missing')).toThrow('unavailable');
  });
  it('shows the saved Master and current upgrade art without claiming those upgrades are part of the preset', () => {
    const saved = account();
    saved.conduitUpgrades = { 'vigil-core': 3 };
    saved.squadLoadouts![0].members[0].master = 'master-ember-1';
    document.body.innerHTML = squadLoadoutsPanel(saved);
    const card = document.querySelector(`[data-saved-id="${id}"]`)!;
    expect(card.querySelector('[data-conduit-upgrade="3"]')).not.toBeNull();
    expect(card.querySelector('.lk-loadout-master img.master-art')).not.toBeNull();
    expect(card.querySelector('.lk-panel-head .lk-chip[data-on]')).toBeNull();
  });
  it('distinguishes empty configurations from saved snapshots and keeps the editor above inspectable equipment', () => {
    const saved = account(), before = JSON.stringify(saved);
    document.body.innerHTML = conduitConfigurationsPanel(saved, 'ember');
    expect(document.querySelector('[data-information^="conduit-configurations-"]')?.textContent).toContain('1 / 3');
    expect(Array.from(document.querySelectorAll('[data-config-saved="false"]'), entry => entry.textContent).every(text => text?.includes('Empty configuration'))).toBe(true);
    expect(document.querySelectorAll('[data-config-saved="false"]')).toHaveLength(2);
    const first = document.querySelector('[data-config-index="0"]')!;
    const details = first.querySelector('details')!;
    expect(details.open).toBe(false);
    expect(details.querySelector('summary')?.textContent).toContain('1 / 8 Conduits');
    expect(details.querySelectorAll('.lk-loadout-slots li')).toHaveLength(8);
    expect(first.querySelector('[data-saved-loadout-action]')!.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    details.open = true;
    expect(JSON.stringify(saved)).toBe(before);
  });
  it('disables a stale captured template explicitly without substituting a squad', () => {
    const saved = account(), copy = createCreatureCopy('infusion:treasury:0');
    saved.squadLoadouts![0].members.push({ character: copy.instanceId, name: 'Lost copy', element: 'tranquilitic', conduits: Array<null>(8).fill(null), master: null });
    document.body.innerHTML = squadLoadoutsPanel(saved);
    expect(action('equipSquadLoadout').disabled).toBe(true);
    expect(document.body.textContent).toContain('Member no longer owned');
    expect(document.body.textContent).toContain('Cannot equip');
    expect(saved.squad).toEqual(['ember']);
  });
  it('explains owned captured members and disables save, overwrite and equip until the squad is replaced', () => {
    const saved = account(), copy = createCreatureCopy('infusion:treasury:0'), creature = getCreature(copy.creatureId);
    saved.capturedCharacters = [copy];
    saved.squad = [copy.instanceId];
    saved.squadLoadouts![0].members.push({ character: copy.instanceId, name: creature.name,
      element: creature.element, conduits: Array<null>(8).fill(null), master: null });
    const before = JSON.stringify(saved);
    document.body.innerHTML = squadLoadoutsPanel(saved);
    expect(document.querySelector<HTMLButtonElement>('[data-saved-id=""] [data-saved-loadout-action="saveSquadLoadout"]')?.disabled).toBe(true);
    expect(action('equipSquadLoadout').disabled).toBe(true);
    expect(document.querySelector<HTMLButtonElement>(`[data-saved-id="${id}"] [data-saved-loadout-action="saveSquadLoadout"]`)?.disabled).toBe(true);
    expect(action('renameSquadLoadout').disabled).toBe(false);
    expect(action('deleteSquadLoadout').disabled).toBe(false);
    expect(document.body.textContent).toContain('Captured Elemental-Devourers cannot join the squad');
    expect(JSON.stringify(saved)).toBe(before);
  });
  it('disables an unreleased member without hiding or changing the saved entry', () => {
    const saved = account(), hidden = starters.find(starter => !characterReleased(starter.id))!;
    saved.characters[hidden.id] = { level: 0, evolution: 1 };
    saved.squadLoadouts![0].members.push({ character: hidden.id, name: hidden.name,
      element: hidden.elementId, conduits: Array<null>(8).fill(null), master: null });
    document.body.innerHTML = squadLoadoutsPanel(saved);
    expect(action('equipSquadLoadout').disabled).toBe(true);
    expect(document.body.textContent).toContain('not currently released for Radiant combat');
    expect(document.querySelector<HTMLButtonElement>(`[data-saved-id="${id}"] [data-saved-loadout-action="saveSquadLoadout"]`)?.disabled).toBe(false);
  });
  it('creates only an ID/name command and cancels destructive overwrites/deletion without a command', async () => {
    document.body.innerHTML = squadLoadoutsPanel(account());
    const input = document.querySelector<HTMLInputElement>('[data-saved-name]')!;
    input.value = 'New squad';
    const command = await savedLoadoutOperation(action('saveSquadLoadout'));
    expect(command).toEqual({ kind: 'saveSquadLoadout', id: expect.any(String), name: 'New squad' });
    expect(gameConfirm).not.toHaveBeenCalled();
    vi.mocked(gameConfirm).mockResolvedValue(false);
    expect(await savedLoadoutOperation(action('deleteSquadLoadout'))).toBeNull();
    const overwrite = document.querySelector<HTMLButtonElement>(`[data-saved-id="${id}"] [data-saved-loadout-action="saveSquadLoadout"]`)!;
    expect(await savedLoadoutOperation(overwrite)).toBeNull();
    vi.mocked(gameConfirm).mockResolvedValue(true);
    expect(await savedLoadoutOperation(overwrite)).toEqual({ kind: 'saveSquadLoadout', id, name: account().squadLoadouts![0].name });
  });
  it('names, saves and equips configurations through narrow commands and confirms only an existing-slot overwrite', async () => {
    document.body.innerHTML = conduitConfigurationsPanel(account(), 'ember');
    expect(await savedLoadoutOperation(action('equipConduitConfiguration'))).toEqual({ kind: 'equipConduitConfiguration', character: 'ember', index: 0 });
    expect(await savedLoadoutOperation(action('renameConduitConfiguration'))).toEqual({ kind: 'renameConduitConfiguration', character: 'ember', index: 0, name: 'Burst' });
    vi.mocked(gameConfirm).mockResolvedValue(false);
    expect(await savedLoadoutOperation(action('saveConduitConfiguration'))).toBeNull();
    const fresh = document.querySelector<HTMLButtonElement>('[data-config-index="1"] [data-saved-loadout-action="saveConduitConfiguration"]')!;
    vi.mocked(gameConfirm).mockClear();
    expect(await savedLoadoutOperation(fresh)).toEqual({ kind: 'saveConduitConfiguration', character: 'ember', index: 1, name: 'Configuration 2' });
    expect(gameConfirm).not.toHaveBeenCalled();
  });
});
