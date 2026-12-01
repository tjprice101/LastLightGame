// Battle session state and its constructor, kept free of presentation CSS so the live game (which runs Radiant,
// RadiantBattleView) can create sessions without loading the legacy BattleView stylesheets (D-498 step N10).
import type { ActionId } from '../content/combat';
import type { CleanseChoice } from '../game/native-kits';
import { isStarterId, type StarterId } from '../content/starters';
import { createBattle, createCalamityBattle, createDungeonBattle, createOblivionBattle, createInfusionBattle, createWarBattle, createStoryBattle, withMasterLoadouts, type BattleState, type BattleEvent, type BattleResult } from '../game/battle';
import { calamityEncounter, type CalamityActivityId, type CalamityTier } from '../content/calamity';
import type { MasterLoadouts } from '../content/master-conduits';
import type { CharacterProgress } from '../content/progression';
import type { PlayableDungeon } from '../content/dungeons';
import type { InfusionModeId } from '../content/activities';
import type { ConduitLoadouts, ConduitUpgrades } from '../content/conduits';
import type { CapturedCharacter } from '../game/character-instances';
import { machineDropRatesText, machineRules } from '../content/machines';
import { warRulesText, type WarCharacterId } from '../content/elemental-war';
import { storyRulesText } from '../content/story';

export interface BattleSession { state: BattleState; log: string[]; runId: string; progress: CharacterProgress; teamProgress?: Partial<Record<StarterId, CharacterProgress>>; stageEvents: BattleEvent[]; entrancePending?: boolean; resultsVisible?: boolean }
export interface BattleAuthorityResponse { session: BattleSession; result?: BattleResult }
export interface BattleAuthority {
  action(actorId: string, action: ActionId, targetId: string, cleanseChoice?: CleanseChoice): Promise<BattleAuthorityResponse>;
  endTurn(): Promise<BattleAuthorityResponse>;
  nextStage(): Promise<BattleAuthorityResponse>;
  nextWave(): Promise<BattleAuthorityResponse>;
  retry(): Promise<BattleAuthorityResponse>;
}
export function createSession(starterId: StarterId, progress: CharacterProgress = { level: 0, evolution: 1 }, dungeon?: { activity: CalamityActivityId; tier: CalamityTier } | { element: PlayableDungeon; stage: number } | { mode: InfusionModeId; stage: number } | { character: WarCharacterId; stage: number } | { storyStage: number } | { oblivionStage: number },
  team?: { ids: readonly string[]; progress: Partial<Record<StarterId, CharacterProgress>>; equipment?: ConduitLoadouts; captures?: readonly CapturedCharacter[]; upgrades?: ConduitUpgrades; masters?: MasterLoadouts }): BattleSession {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0] || 1;
  const ids = team?.ids ?? [starterId];
  const teamProgress = structuredClone(team?.progress ?? { [starterId]: progress });
  const equipment = structuredClone(team?.equipment ?? {});
  const upgrades = structuredClone(team?.upgrades ?? {});
  for (const id of ids) if (isStarterId(id) && !teamProgress[id]) throw new Error('Squad character progress is missing.');
  return {
    state: withMasterLoadouts(dungeon ? 'activity' in dungeon ? createCalamityBattle(dungeon.activity, dungeon.tier, seed, starterId, progress, ids, teamProgress, equipment, team?.captures, upgrades)
      : 'storyStage' in dungeon ? createStoryBattle(dungeon.storyStage, seed, starterId, progress, ids, teamProgress, equipment, team?.captures, upgrades)
      : 'character' in dungeon ? createWarBattle(dungeon.character, dungeon.stage, seed, starterId, progress, ids, teamProgress, equipment, team?.captures, upgrades)
      : 'mode' in dungeon ? createInfusionBattle(dungeon.mode, dungeon.stage, seed, starterId, progress, ids, teamProgress, equipment, team?.captures, upgrades)
      : 'oblivionStage' in dungeon ? createOblivionBattle(dungeon.oblivionStage, seed, starterId, progress, ids, teamProgress, equipment, team?.captures, upgrades)
      : createDungeonBattle(dungeon.element, dungeon.stage, seed, starterId, progress, ids, teamProgress, equipment, team?.captures, upgrades) : createBattle(seed, ids, teamProgress, equipment, team?.captures, upgrades), team?.masters),
    runId: crypto.randomUUID(), progress: { ...progress }, teamProgress, stageEvents: [], entrancePending: true,
    log: [dungeon && 'activity' in dungeon ? `Calamity EX+${dungeon.tier} ready. ${calamityEncounter(dungeon.activity, dungeon.tier).description} Victory grants one sealed chest; open it in Inventory.`
      : dungeon && 'mode' in dungeon && dungeon.mode === 'machines' ? `Awaken the Machines ready. ${machineRules.stages} stages. ${machineDropRatesText} One enemy can drop multiple Conduits. Later stages drop more Broken Mechanical Components. Prismatica; no captures, evolution materials or Null-Prismatica.`
      : dungeon && 'mode' in dungeon && dungeon.mode === 'treasury' ? 'Crownfall Treasury ready. Defeats grant Prismatica and roll 50% capture chance; no material or Null-Prismatica drops.'
      : dungeon && 'mode' in dungeon && dungeon.mode === 'sanctuary' ? 'Rosethorn Sanctuary ready. Defeats grant Prismatica and Null-Prismatica, with a 50% capture chance; no materials.'
      : dungeon && 'mode' in dungeon && dungeon.mode === 'roses' ? 'Passion of Crimson Roses ready. Rosethorn materials and Prismatica per kill; 50% captures only at enemy levels 120 or below. No Null-Prismatica or clear bonus.'
      : dungeon && 'character' in dungeon ? `Elemental War ready. ${warRulesText}`
      : dungeon && 'storyStage' in dungeon ? `Story ready. ${storyRulesText}`
      : dungeon && 'oblivionStage' in dungeon ? 'Gates of Oblivion ready. Defeat constructs for Calamity materials and Fragment of Rise; no captures or Null-Prismatica.'
      : dungeon ? 'Dungeon ready. Defeated enemies grant level-scaled Prismatica and materials.' : 'Squad Training ready at wave 1. Prismatica drops increase with enemy level.'],
  };
}
