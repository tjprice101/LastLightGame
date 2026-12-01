// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getStarter } from '../content/starters';
import { characterName } from '../content/character-art';
import { radiantBearerKits } from '../content/combat-kits';
import { emptyAccount, ascendCharacter, saveAccount, type Account } from '../game/account';
import { SAVE_KEY, type ProfileStorage } from '../game/profile';
import { ascensionContents, openCalamiticAscension } from './calamitic-ascension';
import { celebrateAscension } from './upgrade-celebration';
import { actionFx } from '../ui-kit/fx';

vi.mock('./upgrade-celebration', () => ({ celebrateAscension: vi.fn(() => vi.fn()) }));
vi.mock('../ui-kit/fx', () => ({ actionFx: vi.fn(() => vi.fn()) }));
/** The Team panel's kit button (`team-panels.ts`), the only live entry. */
const entry = (): string => '<button type="button" class="lk-button" data-calamitic-ascension="ember" aria-haspopup="dialog">Calamitic Ascension</button>';
const starter = getStarter('ember');
let account: Account;
let storage: ProfileStorage;
let writes: number;
const click = (selector: string): void => { document.querySelector<HTMLButtonElement>(selector)!.click(); };
const settle = async (): Promise<void> => { await Promise.resolve(); await Promise.resolve(); };

beforeEach(() => {
  vi.clearAllMocks();
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); this.dispatchEvent(new Event('close')); };
  HTMLElement.prototype.scrollIntoView = vi.fn();
  account = emptyAccount();
  account.characters.ember = { level: 105, evolution: 6, convergenceRank: 1 };
  account.materials['shard-of-calamity'] = 100;
  const values = new Map([[SAVE_KEY, '{"version":1,"starterId":"ember"}']]);
  storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => { writes++; values.set(key, value); }, removeItem: key => { values.delete(key); } };
  saveAccount(storage, account);
  writes = 0;
  document.body.innerHTML = entry();
  document.querySelector<HTMLButtonElement>('[data-calamitic-ascension]')!.focus();
});
afterEach(() => {
  document.querySelector<HTMLButtonElement>('[data-ascension-close]')?.click();
  document.body.innerHTML = '';
});
function launch(transact = async (step: Parameters<typeof ascendCharacter>[2], expected: Parameters<typeof ascendCharacter>[3]) => {
  account = ascendCharacter(storage, 'ember', step, expected);
}, refresh: () => void = vi.fn()): void {
  document.querySelector('[data-calamitic-ascension]')!.addEventListener('click', () => openCalamiticAscension(starter, () => account, transact, refresh));
  click('[data-calamitic-ascension]');
}

describe('Calamitic Ascension presentation', () => {
  it('opens a kit modal in Calamity crimson with all four steps, Imbues locked until Ascend is saved', () => {
    launch();
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')!;
    expect(dialog.classList).toContain('lk-ascension');
    expect(dialog.style.getPropertyValue('--ui-accent')).not.toBe('');
    expect(dialog.querySelector('.lk-dialog-head [data-ascension-close]')).not.toBeNull();
    expect(dialog.querySelector('[data-ascension-portrait] img')).not.toBeNull();
    expect(document.querySelectorAll('[data-ascension-step]')).toHaveLength(4);
    expect(document.querySelector<HTMLButtonElement>('[data-ascension-select="stats"]')!.disabled).toBe(false);
    for (const step of ['skill1', 'skill2', 'lastFlare']) {
      const button = document.querySelector<HTMLButtonElement>(`[data-ascension-select="${step}"]`)!;
      expect(button.disabled).toBe(true);
      expect(button.textContent).toBe('Ascend first');
      expect(document.querySelector(`[data-ascension-step="${step}"]`)!.hasAttribute('data-locked')).toBe(true);
    }
    expect(dialog.querySelector('[data-button-surface]')).toBeNull();
    expect(writes).toBe(0);
  });
  it('describes the live Radiant passive, leader and Convergent Light imbues', () => {
    account.characters.ember!.ascension = { stats: true };
    const html = ascensionContents(starter, account);
    expect(html).toContain(radiantBearerKits.ember.passive.name);
    expect(html).toContain(radiantBearerKits.ember.leader);
    expect(html).toContain('Convergent Light');
    expect(html).toContain('50% of the evolution-enhanced Passive Skill bonus');
    expect(html).toContain('Increase native Leader Skill effects by 50%');
    expect(html).toContain('50% of evolution- and rank-enhanced Convergent Light effect magnitudes');
    expect(html).not.toContain('Cinder Cleave');
    expect(html).not.toContain('Skill Efficiency');
    expect(html).not.toContain('Ascend first');
    expect(html).toContain('1 / 4 steps');
  });
  it('describes the current squad-stat passive instead of retired cleanse effects', () => {
    account.characters.aurora = { level: 105, evolution: 6, ascension: { stats: true } };
    const html = ascensionContents(getStarter('aurora'), account);
    expect(html).toContain('50% of the evolution-enhanced Passive Skill bonus');
    expect(html).not.toContain('When this passive removes a Weaken');
  });
  it('shows insufficient funds without attempting a transaction', () => {
    account.materials['shard-of-calamity'] = 24;
    const transact = vi.fn();
    launch(transact);
    const ascend = document.querySelector<HTMLButtonElement>('[data-ascension-select="stats"]')!;
    expect(ascend.disabled).toBe(true);
    expect(ascend.textContent).toBe('Not enough Shards');
    click('[data-ascension-select="stats"]');
    expect(transact).not.toHaveBeenCalled();
  });
  it('confirms, atomically saves once, refreshes states in place, then celebrates', async () => {
    const refresh = vi.fn(() => { expect(writes).toBe(1); expect(celebrateAscension).not.toHaveBeenCalled(); expect(actionFx).not.toHaveBeenCalled(); });
    launch(undefined, refresh);
    const dialog = document.querySelector('dialog');
    click('[data-ascension-select="stats"]');
    expect(document.activeElement).toBe(document.querySelector('[data-ascension-cancel]'));
    expect(writes).toBe(0);
    click('[data-ascension-confirm]');
    click('[data-ascension-confirm]');
    await settle();
    expect(writes).toBe(1);
    expect(refresh).toHaveBeenCalledOnce();
    expect(document.querySelector('dialog')).toBe(dialog);
    expect(document.querySelectorAll('[data-ascension-step]')).toHaveLength(4);
    expect(document.querySelector('[data-ascension-step="stats"]')!.textContent).toContain('Done');
    expect(document.querySelector<HTMLButtonElement>('[data-ascension-select="skill1"]')!.disabled).toBe(false);
    expect(document.querySelector('[data-ascension-shards]')!.textContent).toBe('75');
    expect(document.querySelector('[data-ascension-name]')!.textContent).toBe(characterName('ember', 6, true));
    expect(document.querySelector('[data-ascension-result]')!.textContent).toBe('Ascended');
    expect(celebrateAscension).toHaveBeenCalledWith(dialog, starter, 'stats', account.characters.ember);
    expect(actionFx).toHaveBeenCalledWith(document.querySelector('[data-ascension-step="stats"]'), expect.objectContaining({ accent: '#a80f2d' }));
  });
  it('imbues the chosen skill and updates its Done state after saving', async () => {
    account.characters.ember!.ascension = { stats: true };
    saveAccount(storage, account); writes = 0;
    launch(); click('[data-ascension-select="skill1"]'); click('[data-ascension-confirm]'); await settle();
    expect(writes).toBe(1);
    expect(document.querySelector('[data-ascension-step="skill1"]')!.textContent).toContain('Done');
    expect(document.querySelector('[data-ascension-result]')!.textContent).toBe(`${radiantBearerKits.ember.passive.name} imbued`);
  });
  it('does not celebrate or unlock imbues when persistence fails', async () => {
    storage.setItem = () => { throw new Error('Storage unavailable'); };
    launch(); click('[data-ascension-select="stats"]'); click('[data-ascension-confirm]'); await settle();
    expect(celebrateAscension).not.toHaveBeenCalled();
    expect(actionFx).not.toHaveBeenCalled();
    expect(document.querySelector('[data-ascension-step="stats"]')!.hasAttribute('data-done')).toBe(false);
    expect(document.querySelector<HTMLButtonElement>('[data-ascension-select="skill1"]')!.disabled).toBe(true);
    expect(document.querySelector('[data-ascension-result]')!.textContent).not.toBe('');
    expect(document.querySelector('[data-ascension-shards]')!.textContent).toBe('100');
  });
  it('wraps Tab and Shift-Tab within visible enabled modal controls', () => {
    launch();
    const dialog = document.querySelector('dialog')!;
    const first = document.querySelector<HTMLButtonElement>('[data-ascension-close]')!;
    const last = document.querySelector<HTMLButtonElement>('[data-ascension-select="stats"]')!;
    last.focus();
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(first);
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(last);
  });
  it('cancels confirmation on Escape and restores focus on modal dismissal', () => {
    const opener = document.activeElement;
    launch(); click('[data-ascension-select="stats"]');
    document.querySelector('dialog')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.querySelector<HTMLElement>('[data-ascension-confirm-panel]')!.hidden).toBe(true);
    expect(document.querySelector('dialog[open]')).not.toBeNull();
    document.querySelector('dialog')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.querySelector('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(writes).toBe(0);
  });
  it('restores focus to the refreshed entry and disposes saved feedback on close', async () => {
    launch(undefined, () => {
      document.querySelector('[data-calamitic-ascension]')!.outerHTML = entry();
    });
    click('[data-ascension-select="stats"]'); click('[data-ascension-confirm]'); await settle();
    const cleanup = vi.mocked(celebrateAscension).mock.results[0].value;
    const clearFx = vi.mocked(actionFx).mock.results[0].value;
    click('[data-ascension-close]');
    expect(cleanup).toHaveBeenCalledOnce();
    expect(clearFx).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(document.querySelector('[data-calamitic-ascension]'));
  });
});
