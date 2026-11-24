import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { elements, infusionModeStageCount } from './activities';
import { infusionDrops, infusionEncounter, infusionEnemies, infusionLoot, infusionEnemyLevel, specialtyId, specialtyMaterials } from './infusions';
import { evolutionCost, levelCost, weaponCost } from './progression';
import { resolveFighter } from './combat';
import { ACCOUNT_KEY, emptyAccount, loadAccount, ownedProgress, saveAccount, saveAccountRewards, unlockedInfusionStage, upgradeCharacter } from '../game/account';
import { SAVE_KEY, type ProfileStorage } from '../game/profile';
import { act, createInfusionBattle, nextWave } from '../game/battle';
import { createSession, BattleView } from '../presentation/battle-view';
import { playScreenAllCategories } from '../presentation/play-screen';
import { characterDetail, inventoryHub } from '../presentation/hub';
import { starters } from './starters';
import { unitFacing } from '../presentation/unit-facing';
import { defaultBindings } from '../game/hotkeys';
import { creatureLoot, creatures } from './creatures';
import { materialLoot } from './dungeons';
import { stagedEncounterSize } from './encounter-size';
import { stageBossStats } from '../game/battle';

vi.mock('../presentation/activity-transition', () => ({
  activityTransitionPending: () => false,
  transitionActivity: async (render: () => unknown) => { await render(); },
}));

function storage(): ProfileStorage {
  const data = new Map([[SAVE_KEY, '{"version":1,"starterId":"ember"}']]);
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => { data.set(key, value); }, removeItem: (key) => { data.delete(key); } };
}
const stageCount = infusionModeStageCount;

function draws(values: number[]): () => number {
  return () => {
    const value = values.shift();
    if (value === undefined) throw new Error('Test exhausted its random draws.');
    return value;
  };
}

describe('playable Heaven and Abyss', () => {
  it.each(['heavens', 'abyss'] as const)('%s awards only its unique materials on every current/legacy floor and discovery table', mode => {
    for (let stage = 1; stage <= stageCount; stage++) {
      for (const schedule of ['caps', 'legacy'] as const) {
        expect(infusionLoot(mode, stage, schedule).bonuses).toEqual([]);
        for (const roll of [0, .5, .999999]) {
          expect(Object.keys(infusionDrops(mode, stage, () => roll, schedule))
            .every(id => [`${mode}-evolution`, `${mode}-level`].includes(id))).toBe(true);
        }
      }
      const creature = creatures.find(entry => entry.mode === mode && entry.stages.includes(stage))!;
      expect(creatureLoot(creature, stage).some(drop => elements.some(element => drop.id.startsWith(`${element.id}-`)))).toBe(false);
    }
    for (const element of elements) {
      expect(materialLoot(element.id, 35).some(drop => drop.id === `${element.id}-epic`)).toBe(true);
    }
  });

  it.each(['heavens', 'abyss'] as const)('%s rejects forged Crest rewards atomically while preserving previously owned Crests', mode => {
    for (const stage of [1, stageCount]) {
      const saved = storage();
      saveAccount(saved, { ...emptyAccount(), materials: { 'infernic-epic': 7 } });
      const state = createInfusionBattle(mode, stage, 1729, 'ember', { level: 105, evolution: 6 });
      state.enemies.forEach(enemy => { enemy.hp = 1; });
      state.allies[0].shatter = 100;
      const result = act(state, 'ember', 'ultimate', state.enemies[0].id);
      const before = saved.getItem(ACCOUNT_KEY);
      for (const rarity of ['common', 'uncommon', 'rare', 'epic', 'legendary', 'omnic']) {
        const forged = structuredClone(result);
        const reward = forged.events.find(event => event.kind === 'reward')!;
        reward.materials = { ...reward.materials, [`infernic-${rarity}`]: stage === stageCount ? 15 : 3 };
        expect(() => saveAccountRewards(saved, forged, `${mode}-forged-${stage}-${rarity}`)).toThrow('only drop their two used specialty materials');
        expect(saved.getItem(ACCOUNT_KEY)).toBe(before);
      }
      saveAccountRewards(saved, result, `${mode}-valid-${stage}`);
      expect(loadAccount(saved).materials['infernic-epic']).toBe(7);
    }
  });

  it.each(['heavens', 'abyss'] as const)('%s wires all stages, six forms, full artwork and bosses', (mode) => {
    for (let stage = 1; stage <= stageCount; stage++) {
      const encounter = infusionEncounter(mode, stage);
      expect(encounter.level).toBe(infusionEnemyLevel(stage));
      expect(encounter.boss).toBe(stage % 5 === 0);
      const earlySingle = (mode === 'heavens' || mode === 'abyss') && stage < 5;
      expect(encounter.enemyCount).toBe(earlySingle ? 1 :
        stagedEncounterSize(stage, stageCount, encounter.boss, encounter.rewardDrops));
      const tier = Math.floor((stage - 1) * 6 / stageCount);
      expect(encounter.enemy.name).toBe(infusionEnemies[mode][tier][0]);
      const session = createSession('ember', { level: 105, evolution: 6 }, { mode, stage });
      expect(session.entrancePending).toBe(true);
      expect(session.state.enemies).toHaveLength(encounter.enemyCount);
      expect(session.state.enemies[0].stats).toEqual(stageBossStats(encounter.stats, encounter.boss));
      expect(session.state.enemies[0].enemySkills?.[0].every).toBe(encounter.boss ? 2 : 3);
      expect(session.state.enemies[0].enemySkills).toHaveLength(encounter.level < 50 ? 1 : 2);
      expect(session.state.enemies[0].art).toBe(encounter.enemy.art);
      expect(existsSync(resolve('public', 'assets', 'enemies', `${encounter.enemy.art}.png`))).toBe(true);
      if (!encounter.enemy.art) throw new Error('Heaven/Abyss artwork is required.');
      expect(unitFacing(encounter.enemy.art, 'enemy').facing).toBe('right');
      const view = Object.create(BattleView.prototype);
      const menu = { addEventListener: vi.fn(), close: vi.fn() };
      Object.assign(view, { session, bindings: defaultBindings,
        host: { innerHTML: '', querySelectorAll: () => [], querySelector: (selector: string) => selector === '#battle-menu' ? menu : null }, bind: vi.fn() });
      Reflect.apply(Reflect.get(BattleView.prototype, 'render'), view, []);
      expect(view.host.innerHTML).toContain(`${mode}-arena.png`);
      expect(view.host.innerHTML).toContain(`Stage ${stage} / ${stageCount}`);
      session.state.phase = 'cleared';
      Reflect.apply(Reflect.get(BattleView.prototype, 'render'), view, []);
      expect(view.host.innerHTML).toContain(stage === stageCount ? `All ${stageCount} stages cleared` : 'Continue with full health');
      expect(() => nextWave(session.state)).toThrow('separate encounters');
    }
    for (const stage of [0, stageCount + 1, 1.5, NaN, Infinity]) expect(() => infusionEncounter(mode, stage)).toThrow();
    expect(existsSync(resolve('public', 'assets', 'banners', `${mode}-banner.png`))).toBe(true);
    expect(existsSync(resolve('public', 'assets', 'backgrounds', `${mode}-arena.png`))).toBe(true);
  });

  it.each(['treasury', 'sanctuary'] as const)('%s resolves all six keyed portraits and its supplied scenery', (mode) => {
    for (const [name, art] of infusionEnemies[mode]) {
      expect(name).toBeTruthy();
      expect(art).toBeTruthy();
      expect(existsSync(resolve('public', 'assets', 'enemies', `${art}.png`))).toBe(true);
    }
    const encounter = infusionEncounter(mode, 1);
    expect(encounter.background).toBe(`${mode}-arena.png`);
    if (!encounter.background) throw new Error('Supplied infusion arena is missing.');
    expect(existsSync(resolve('public', 'assets', 'backgrounds', encounter.background))).toBe(true);
    expect(playScreenAllCategories(emptyAccount())).toContain(`assets/banners/${mode}-banner.png`);
  });

  it('preserves exact specialty bands and quantities without bonus elemental rolls', () => {
    for (let stage = 1; stage <= stageCount; stage++) {
      const pool = infusionLoot('heavens', stage);
      expect(infusionDrops('heavens', stage, () => .999999)).toEqual(
        Object.fromEntries(pool.specialties.map((drop) => [drop.id, drop.maximum])));
    }
    for (const mode of ['heavens', 'abyss'] as const) {
      expect(infusionDrops(mode, stageCount, draws([0, 0, 0]))).toEqual({
        [`${mode}-evolution`]: 3, [`${mode}-level`]: 3,
      });
      expect(infusionDrops(mode, stageCount, draws([.999999, .999999, .999999]))).toEqual({
        [`${mode}-evolution`]: 3, [`${mode}-level`]: 3,
      });
    }
    for (const bad of [-1, 1, NaN, Infinity]) expect(() => infusionDrops('abyss', stageCount, () => bad)).toThrow('[0, 1)');
  });

  it.each(['heavens', 'abyss'] as const)('%s never awards opposite-mode elements at any floor or selection boundary', (mode) => {
    for (let stage = 1; stage <= stageCount; stage++) for (const selection of [0, .199999, .2, .399999, .4, .599999, .6, .799999, .8, .999999]) {
      const pool = infusionLoot(mode, stage);
      const sequence = [...pool.specialties.map(() => 0), ...pool.bonuses.flatMap(() => [0, 0, selection])];
      const drops = infusionDrops(mode, stage, draws(sequence));
      for (const element of elements) {
        for (const rarity of ['common', 'uncommon', 'rare', 'epic', 'legendary', 'omnic']) expect(drops[`${element.id}-${rarity}`]).toBeUndefined();
      }
    }
  });

  it.each(['heavens', 'abyss'] as const)('%s persists independent unlocks, exact drops, capped completion and deduplicated receipts', (mode) => {
    const saved = storage();
    const state = createInfusionBattle(mode, 1, 1729, 'ember', { level: 105, evolution: 6 });
    state.enemies.forEach((enemy) => { enemy.hp = 1; });
    state.allies[0].shatter = 100;
    const result = act(state, 'ember', 'ultimate', state.enemies[0].id);
    expect(result.state.phase).toBe('cleared');
    const first = saveAccountRewards(saved, result, mode);
    expect(first.materials[`${mode}-weapon`]).toBeUndefined();
    expect(first.materials[`${mode}-evolution`]).toBe(1);
    expect(first.materials[`${mode}-level`]).toBe(1);
    expect(unlockedInfusionStage(loadAccount(saved), mode)).toBe(2);
    expect(unlockedInfusionStage(first, mode === 'heavens' ? 'abyss' : 'heavens')).toBe(1);
    expect(saveAccountRewards(saved, result, mode)).toEqual(first);
    const final = createInfusionBattle(mode, stageCount, 1729, 'ember', { level: 105, evolution: 6 });
    expect(infusionEncounter(mode, stageCount).abilityMultiplier).toBeCloseTo(1.676);
    final.phase = 'cleared';
    final.enemies[0].hp = 0;
    saveAccountRewards(saved, { state: final, events: [] }, 'final');
    expect(unlockedInfusionStage(loadAccount(saved), mode)).toBe(stageCount);
    const before = saved.getItem(ACCOUNT_KEY);
    saved.setItem = () => { throw new Error('Write denied'); };
    expect(() => saveAccountRewards(saved, result, 'fresh-run')).toThrow('Write denied');
    expect(saved.getItem(ACCOUNT_KEY)).toBe(before);
  });

  it('loads legacy v2 without resetting balances and validates mode stages and rank', () => {
    const saved = storage();
    const { infusionStages, ...legacy } = emptyAccount();
    void infusionStages;
    legacy.fractalis = 57;
    saved.setItem(ACCOUNT_KEY, JSON.stringify(legacy));
    expect(loadAccount(saved).fractalis).toBe(57);
    expect(loadAccount(saved).infusionStages).toEqual({});
    for (const invalid of [
      { ...emptyAccount(), infusionStages: { heavens: 36 } },
      { ...emptyAccount(), infusionStages: { abyss: 0 } },
      { ...emptyAccount(), characters: { ember: { level: 0, evolution: 1, weaponRank: 11 } } },
    ]) expect(() => saveAccount(saved, invalid)).toThrow();
  });

  it.each(['heavens', 'abyss'] as const)('%s advances manually retaining Gauge and replays without passing the final stage or reusing reward receipts', async (mode) => {
    const session = createSession('ember', { level: 105, evolution: 6, weaponRank: 4 }, { mode, stage: stageCount - 1 });
    session.state.phase = 'cleared';
    session.state.allies[0].hp = 1;
    session.state.allies[0].shatter = 80;
    session.entrancePending = false;
    const view = Object.create(BattleView.prototype);
    Object.assign(view, { session, disposed: false, busy: false, dragging: false,
      commitRewards: vi.fn(), render: vi.fn(), enterEncounter: vi.fn(), error: vi.fn(),
      present: vi.fn((result) => { session.state = result.state; }),
    });
    Reflect.apply(Reflect.get(BattleView.prototype, 'command'), view, ['endTurn']);
    expect(session.state.infusion).toEqual({ mode, stage: stageCount, schedule: 'caps' });
    expect(session.state.allies[0].hp).toBe(session.state.allies[0].stats.health);
    expect(session.state.allies[0].shatter).toBe(80);
    expect(session.state.allies[0].kit?.stats.damage).toBe(resolveFighter('ember', session.progress).stats.damage);
    expect(view.present).toHaveBeenCalledWith(expect.anything(), true);
    session.state.phase = 'cleared';
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    Reflect.apply(Reflect.get(BattleView.prototype, 'command'), view, ['endTurn']);
    expect(view.error).toHaveBeenCalledWith(expect.stringContaining('complete'));
    expect(session.state.wave).toBe(stageCount);
    log.mockRestore();
    const listeners = new Map<string, () => Promise<void>>();
    Object.assign(view, { bindings: defaultBindings, host: { innerHTML: '',
      querySelectorAll: (selector: string) => selector === '[data-result-restart]'
        ? [{ addEventListener: (_: string, callback: () => Promise<void>) => listeners.set(selector, callback) }] : [],
      querySelector: (selector: string) => selector === '.result-victory' ? null
        : ({ addEventListener: (_: string, callback: () => Promise<void>) => listeners.set(selector, callback) }) } });
    Reflect.apply(Reflect.get(BattleView.prototype, 'render'), view, []);
    const replay = listeners.get('[data-result-restart]');
    if (!replay) throw new Error('Replay listener missing.');
    const oldRun = session.runId;
    vi.stubGlobal('confirm', () => true);
    try {
      await replay();
      expect(session.runId).not.toBe(oldRun);
      expect(session.state.infusion).toEqual({ mode, stage: stageCount, schedule: 'caps' });
      expect(session.state.phase).toBe('player');
      expect(session.stageEvents).toEqual([]);
      expect(session.entrancePending).toBe(true);
      expect(view.enterEncounter).toHaveBeenCalledOnce();
    } finally { vi.unstubAllGlobals(); }
  });

  it('rejects weapon spending and preserves legacy bonuses through leveling and evolution', () => {
    const saved = storage();
    const account = emptyAccount();
    account.fractalis = 10000;
    account.materials = { 'heavens-weapon': 275, 'abyss-weapon': 275, 'infernic-common': 100, 'infernic-rare': 75, 'infernic-epic': 30, 'heavens-evolution': 15 };
    for (let rank = 1; rank <= 10; rank++) {
      account.characters.ember = { level: 0, evolution: 1, weaponRank: rank };
      saveAccount(saved, account);
      const raw = saved.getItem(ACCOUNT_KEY);
      const progress = ownedProgress(loadAccount(saved), 'ember');
      expect(progress.weaponRank).toBe(rank);
      expect(resolveFighter('ember', progress).stats.damage).toBeCloseTo(resolveFighter('ember').stats.damage * (1 + .02 * rank));
      expect(() => upgradeCharacter(saved, 'ember', 'weapon', progress)).toThrow('unavailable');
      expect(saved.getItem(ACCOUNT_KEY)).toBe(raw);
    }
    const ranked = loadAccount(saved);
    expect(ranked.fractalis).toBe(10000);
    expect(ranked.materials['heavens-weapon']).toBe(275);
    expect(ranked.materials['abyss-weapon']).toBe(275);
    expect(() => upgradeCharacter(saved, 'ember', 'weapon', { level: 0, evolution: 1, weaponRank: 9 })).toThrow('unavailable');
    expect(() => upgradeCharacter(saved, 'ember', 'weapon', ownedProgress(ranked, 'ember'))).toThrow('unavailable');
    const leveled = upgradeCharacter(saved, 'ember', 'level', ownedProgress(ranked, 'ember'));
    expect(ownedProgress(leveled, 'ember').weaponRank).toBe(10);
    leveled.characters.ember = { level: 75, evolution: 4, weaponRank: 10 };
    leveled.capturedCharacters = [1, 2].map((index) => ({
      instanceId: `capture:00000000-0000-4000-8000-${String(index).padStart(12, '0')}`, creatureId: 'infusion:heavens:3', locked: false,
    }));
    saveAccount(saved, leveled);
    const evolved = upgradeCharacter(saved, 'ember', 'evolve', ownedProgress(leveled, 'ember'), leveled.capturedCharacters.map((copy) => copy.instanceId));
    expect(evolved.characters.ember).toEqual({ level: 75, evolution: 5, weaponRank: 10, convergenceRank: 1 });
    const missing = emptyAccount();
    missing.fractalis = 1000;
    missing.materials['abyss-weapon'] = 100;
    saveAccount(saved, missing);
    const raw = saved.getItem(ACCOUNT_KEY);
    expect(() => upgradeCharacter(saved, 'ember', 'weapon', { level: 0, evolution: 1 })).toThrow('unavailable');
    expect(saved.getItem(ACCOUNT_KEY)).toBe(raw);
  });

  it('maps spending by all ten affinities, including leveling below 80 throughout Evo5 / 6', () => {
    for (const element of elements) {
      expect(weaponCost(element.id, { level: 0, evolution: 1 }).materials).toEqual({ [specialtyId(element.id, 'weapon')]: 5 });
      expect(evolutionCost(element.id, { level: 75, evolution: 4 }).materials[specialtyId(element.id, 'evolution')]).toBe(15);
      expect(evolutionCost(element.id, { level: 90, evolution: 5 }).materials[specialtyId(element.id, 'evolution')]).toBe(30);
      for (const evolution of [5, 6]) expect(levelCost(element.id, { level: 75, evolution }).materials[specialtyId(element.id, 'level')]).toBe(3);
      expect(levelCost(element.id, { level: 74, evolution: 4 }).materials[specialtyId(element.id, 'level')]).toBeUndefined();
    }
  });

  it('renders mode stages, material icons, inventory and purchasable/capped weapons', () => {
    const account = emptyAccount();
    account.infusionStages = { heavens: stageCount, abyss: 13 };
    account.fractalis = 1000;
    account.materials = Object.fromEntries(specialtyMaterials.map((material) => [material.id, 100]));
    const menu = playScreenAllCategories(account);
    expect(menu).toContain('data-infusion-stage="heavens"');
    expect(menu).toContain(`value="${stageCount}" selected`);
    expect(menu).toContain('value="13" selected');
    expect(menu).not.toContain('value="36"');
    expect(playScreenAllCategories(null)).not.toContain('data-infusion="');
    for (const material of specialtyMaterials) {
      expect(inventoryHub(account)).toContain(material.name);
      expect(inventoryHub(account)).toContain(`${material.art}.png`);
      expect(existsSync(resolve('public', 'assets', 'materials', `${material.art}.png`))).toBe(true);
    }
    expect(() => characterDetail(starters[0], 'upgrade-2', account)).toThrow('Unknown character upgrade area');
    account.characters.ember = { level: 75, evolution: 4, weaponRank: 10 };
    expect(characterDetail(starters[0], 'upgrade-0', account)).toContain('heavens-crown-scarlet-oath.png');
    account.characters.ember = { level: 75, evolution: 5 };
    expect(characterDetail(starters[0], 'upgrade-1', account)).toContain('heavens-chalice-undying-dawn.png');
  });
});
