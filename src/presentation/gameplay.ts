import { elements, elementalDungeonRules, elementalEnemyLevel, infusionModes, infusionModeStageCount } from '../content/activities';
/** Enemy level at the first Heaven/Abyss stage showing the given form tier. */
function infusionFormLevel(tier: number): number {
  for (let stage = 1; stage <= infusionModeStageCount; stage++) { const encounter = infusionEncounter('heavens', stage); if (encounter.tier === tier) return encounter.level; }
  throw new Error('Missing Heaven form tier.');
}
import { ownedCharacters, type Account } from '../game/account';
import { treasuryPrismaticaText } from '../content/loot-random';
import { infusionEnemyElements, treasurySalePrices, sanctuarySalePrices, infusionEncounter } from '../content/infusions';
import { elementLabel } from './element-label';
import { informationTopics } from './information';
import { roseEventRules } from './rose-event';
import { machineRulesText } from '../content/machines';
import { warRulesText } from '../content/elemental-war';
import { storyRules, storyRulesText } from '../content/story';
import { chapterOneTitle } from '../content/story-codex';
const storyBossStages = Array.from({ length: storyRules.stages / storyRules.regionStages }, (_, index) => (index + 1) * storyRules.regionStages);
import { finalBossLootText } from '../content/final-boss-loot';
import { storyCampaign } from './story';
import { storyPurpose, warLore } from '../content/world-lore';
import { worldLore } from './world-lore';

export const activityCategories = [
  ['story', 'Story', `${chapterOneTitle} · ${storyRules.stages} stages`, 'story'],
  ['adventure', 'Training', 'Endless waves for Prismatica', 'gameplay'],
  ['dungeons', 'Elemental dungeons', 'Materials to level and evolve', 'inventory'],
  ['infusion', 'Evolution infusion', 'Evolution materials from Heaven and Abyss', 'evolution'],
  ['currency', 'Currency farms', 'Prismatica and Null-Prismatica', 'inventory'],
  ['machines', 'Awaken the Machines', 'Conduits and components', 'inventory'],
  ['oblivion', 'Gates of Oblivion', 'Calamity materials · Calamitic Element-Bearer required', 'gameplay'],
  ['war', 'Elemental War', 'Challenge Element-Bearers to recruit them', 'gameplay'],
  ['events', 'Events', 'Limited-time stages and rewards', 'events'],
] as const;

export function gameplayInformation(): string {
  return informationTopics('gameplay-information', [
    { id: 'final-loot', title: 'Final-boss loot', summary: 'Final-stage rewards', content: `<p>${finalBossLootText}</p><p>Story's six regional bosses are stages ${storyBossStages.slice(0, -1).join(', ')} and ${storyBossStages[storyBossStages.length - 1]}. Other staged activities use their final stage, with the dungeon and linear-material exceptions above.</p>` },
    { id: 'origins', title: 'Let and Rise', summary: 'Infinity, Nothingness and the search for the creators', content: worldLore() },
    { id: 'start', title: 'Entry requirements', summary: 'Locked activities', content: `<p>Locked activities show their entry requirements. Level requirements use your highest-level Element-Bearer, in the squad or not. Captures don't count.</p>` },
    { id: 'enemy-strength', title: 'Enemy strength', summary: 'Reading the stat comparison', content: '<p>Red stats are above a standard enemy of the same level; blue stats are below. Boss abilities can add difficulty beyond these numbers.</p>' },
    { id: 'story', title: 'Story', summary: `Six regions, ${storyRules.stages} stages`, content: `<p>${storyPurpose}</p><p>${storyRulesText}</p>` },
    { id: 'training', title: 'Training', summary: 'Endless battles for Prismatica', content: `<p>Endless waves with your saved squad, starting at wave 1. Enemies cap at Lv.120.</p>
      <p>Prismatica per kill: 5-10 at Lv.1 to 300-600 at Lv.120. No materials, captures or Null-Prismatica.</p>` },
    { id: 'dungeons', title: 'Elemental dungeons', summary: 'Upgrade materials by element', content: `<p>${elementalDungeonRules.stages} stages, Lv.${elementalDungeonRules.startingLevel}-${elementalEnemyLevel(elementalDungeonRules.maximumLevelStage)}. Every unlocked material rarity is guaranteed. Each material starts at 1 when unlocked and grows linearly to its final range. Prismatica grows linearly from 5-10 to 300-600. No final-boss reward multiplier. No captures or Null-Prismatica.</p>
      <p>Collections lists exact drop tables for defeated Elemental-Devourers.</p>` },
    { id: 'infusion', title: 'Evolution infusion', summary: 'Evolution materials from Heaven and Abyss', content: `<p>${infusionModeStageCount} stages, Lv.50-120. Form 3 from Lv.${infusionFormLevel(2)}, Form 4 from Lv.${infusionFormLevel(3)}, Form 5 from Lv.${infusionFormLevel(4)}.</p>
      <p>Both specialty materials drop from Stage 1. Evolution materials grow from 1 to 4 per enemy; leveling materials grow from 1 to 4-5. No weapon or elemental materials drop.</p>
      <p>Null-Prismatica from Lv.80: 8% for 1, 1.5% for 2, 0.5% for 3, rising to 10%, 10% and 5% at Lv.120. The stage ${infusionModeStageCount} boss gives 5, 10 or 15 at the same chances.</p>
      <p>50% capture chance per enemy. Captures keep their form and skills, up to Lv.60.</p>
      <ul>${infusionModes.map((mode) => `<li><strong>${mode.name}</strong>: ${elementLabel(infusionEnemyElements[mode.id])} enemies. Materials support: ${elements.filter((element) => element.infusion === mode.id).map((element) => element.name).join(', ')}.</li>`).join('')}</ul>` },
    { id: 'currency', title: 'Currency farms', summary: 'Crownfall Treasury & Rosethorn Sanctuary', content: `<p>25 stages, Lv.65-120, six fixed forms and a boss every fifth stage. Prismatica has no boss multiplier. No materials or clear bonus.</p>
      <p>50% capture chance per enemy. Captures keep their form and skills, up to Lv.60. Sell copies in Team; locked, squad and Conduit-equipped copies are protected.</p>
      <h4>Crownfall Treasury</h4><p>${treasuryPrismaticaText} No Null-Prismatica.
      Sales, Common to Omnic: ${treasurySalePrices.map((price) => price.toLocaleString('en-US')).join(' / ')} Prismatica.</p>
      <h4>Rosethorn Sanctuary</h4><p>Prismatica per enemy: 7-14 at Stage 1 to 300-600 at Stage 25.
      Null-Prismatica: guaranteed 1 per enemy at Stage 1 (Lv.65), rising to 5 at Lv.120; the final boss gives 25 guaranteed.
      Sales, Common to Omnic: ${sanctuarySalePrices.map((price) => `${price.fractalis.toLocaleString('en-US')} Prismatica + ${price.lycalis} Null-Prismatica`).join(' / ')}.</p>` },
    { id: 'roses', title: 'Passion of Crimson Roses', summary: 'Rosethorn materials', content: roseEventRules },
    { id: 'machines', title: 'Awaken the Machines', summary: 'Conduits, components and Masters', content: machineRulesText },
    { id: 'war', title: 'Elemental War', summary: 'Defeat challengers for a chance to recruit them', content: `<p>${warLore}</p><p>${warRulesText}</p>` },
    { id: 'continuing', title: 'Between battles', summary: 'What carries over', content: `<ul><li>Staged activities: Health restores; personal Luminosity carries over.</li><li>Training: Health, Shields, status effects, guard, personal Luminosity and defeated members carry over.</li><li>Settings keeps your run. Quitting ends it, but keeps earned rewards.</li></ul>` },
  ]);
}

/**
 * Story keeps its legacy markup inside a legacy embed until step N5b rebuilds the world map on the kit. Every
 * other Play category is a kit activity (`play-activities.ts`, `rose-event.ts`).
 */
export function legacyStoryGroup(account: Account | null): string {
  return `<section class="activity-group" data-play-group id="gameplay-story"><h2>Story</h2>
      ${storyCampaign(account, account ? ownedCharacters(account)[0] ?? 'ember' : 'ember', false)}
      </section>`;
}
