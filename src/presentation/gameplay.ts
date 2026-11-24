import { elements, elementalDungeonRules, elementalEnemyLevel, infusionModes, eventModes, infusionModeStageCount } from '../content/activities';
/** Enemy level at the first Heaven/Abyss stage showing the given form tier. */
function infusionFormLevel(tier: number): number {
  for (let stage = 1; stage <= infusionModeStageCount; stage++) { const encounter = infusionEncounter('heavens', stage); if (encounter.tier === tier) return encounter.level; }
  throw new Error('Missing Heaven form tier.');
}
import { elementAccents } from '../content/dungeon-art';
import { unlockedWarStage, unlockedOblivionStage, ownedCharacters, type Account } from '../game/account';
import { treasuryPrismaticaText } from '../content/loot-random';
import { infusionEnemyElements, treasurySalePrices, sanctuarySalePrices, infusionEncounter } from '../content/infusions';
import { elementLabel } from './element-label';
import { informationTopics } from './information';
import { itemShowcase } from './item-showcase';
import { roseEvent, roseEventRules, moonEvent } from './rose-event';
import { machineRules, machineRulesText, machineDropRatesText } from '../content/machines';
import { machineLootFocus } from './machine-loot-focus';
import { activityBanner } from './activity-banner';
import { activityLayout } from './activity-layout';
import { infusionEntry } from './activity-entry';
import { elementalWars, warEncounter, warRulesText } from '../content/elemental-war';
import { getStarter } from '../content/starters';
import { storyRules, storyRulesText } from '../content/story';
import { chapterOneTitle } from '../content/story-codex';
const storyBossStages = Array.from({ length: storyRules.stages / storyRules.regionStages }, (_, index) => (index + 1) * storyRules.regionStages);
import { finalBossLootText } from '../content/final-boss-loot';
import { storyCampaign } from './story';
import { activityAccess } from '../game/activity-access';
import { machineOrigin, storyPurpose, warLore } from '../content/world-lore';
import { worldLore } from './world-lore';
import { activityDifficulty } from './calamity';
import { enemyStrength } from './enemy-strength';
import { gatesOfOblivionRules, oblivionBannerArt, oblivionEncounter, oblivionMaterialIds } from '../content/gates-of-oblivion';

function oblivionEntry(account: Account | null): string {
  if (!account) return '<button disabled>Gates of Oblivion unavailable: resolve the save error</button>';
  const stage = unlockedOblivionStage(account);
  const access = activityAccess(account, { kind: 'oblivion', stage });
  return `${enemyStrength(oblivionEncounter(stage))}<footer class="activity-entry"><label class="dungeon-stage-label">Floor
    <select data-oblivion-stage aria-label="Gates of Oblivion floor">${Array.from({ length: stage }, (_, index) => `<option value="${index + 1}" ${index + 1 === stage ? 'selected' : ''}>${index + 1}</option>`).join('')}</select></label>
    <button class="primary-button" data-oblivion ${access.unlocked ? '' : 'disabled'}>${access.unlocked ? 'Enter floor' : 'Locked'}</button>
    ${access.unlocked ? '' : `<p class="activity-unlock-hint">${access.requirement}.</p>`}</footer>`;
}

export const activityCategories = [
  ['story', 'Story · Chapter 1', `${chapterOneTitle} · ${storyRules.stages} stages · Lv.1-55`, 'story'],
  ['adventure', 'Training', 'Endless waves · Prismatica', 'gameplay'],
  ['dungeons', 'Elemental dungeons', 'Upgrade materials', 'inventory'],
  ['infusion', 'Evolution infusion', 'Heaven & Abyss', 'evolution'],
  ['currency', 'Currency farms', 'Currencies', 'inventory'],
  ['machines', 'Awaken the Machines', 'Conduits', 'inventory'],
  ['oblivion', 'Gates of Oblivion', 'Calamitic Element-Bearer required · Calamity materials', 'gameplay'],
  ['war', 'Elemental War', 'Rival challengers', 'gameplay'],
  ['events', 'Events', 'Crimson Roses · Moon', 'events'],
] as const;

const displayedEventModes = eventModes.filter((mode) => mode.id === 'roses' || mode.id === 'moon');

export const activitySections = [
  ['Story', ['story']],
  ['Practice', ['adventure']],
  ['Progression', ['dungeons', 'infusion', 'machines', 'oblivion', 'war']],
  ['Earn currency', ['currency']],
  ['Events', ['events']],
] as const;

function activityPicker(entries: readonly { name: string }[]): string {
  return `<nav class="activity-picker" aria-label="Choose activity">${entries.map((entry, index) =>
    `<button type="button" data-activity-choice="${index}" aria-pressed="${index === 0}"><span>${entry.name}</span></button>`).join('')}</nav>`;
}

function activityFacts(stages: string, levels: string, drops: string): string {
  return `<dl class="activity-facts"><div><dt>Stages</dt><dd>${stages}</dd></div><div><dt>Enemy levels</dt><dd>${levels}</dd></div><div><dt>Drops</dt><dd>${drops}</dd></div></dl>`;
}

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

export type LegacyPlayCategory = 'machines' | 'oblivion' | 'war' | 'story' | 'events';

/**
 * Play categories not yet rebuilt on the interface kit (D-497 steps G1c to G1e). `play-screen.ts` embeds
 * the one selected group inside a legacy host so its existing styles still apply.
 */
export function legacyPlayGroup(category: LegacyPlayCategory, account: Account | null, eventAccess?: import('../content/event-schedule').EventAccess): string {
  if (category === 'machines') return `<section class="activity-group" data-play-group id="gameplay-machines"><h2>Awaken the Machines</h2><article class="activity-card">
      ${activityDifficulty('machines', activityLayout(`
      ${activityBanner('Awaken the Machines', 'banners/machines-banner.png', 'Awaken the Machines: a destroyed prototype from Let and Rise\'s collaboration awakens in an element-scorched wasteland.')}
      <p>${machineOrigin}</p>
      ${activityFacts(`${machineRules.stages} stages`, '10-120', 'Prismatica · Broken Mechanical Components · Conduits')}
      <p>${machineDropRatesText}</p>
      <p>Unowned Conduits only. Fully owned rarities drop nothing.</p>`, `
      ${itemShowcase([{ id: 'mechanical-components' }], 'Conduit upgrade currency')}
      <button class="text-button" data-page="conduit-upgrade">Conduit Upgrade &rarr;</button>
      ${machineLootFocus(account)}
      ${infusionEntry({ id: 'machines', name: 'Awaken the Machines' }, account)}`), account)}
      </article></section>`;
  if (category === 'oblivion') return `<section class="activity-group" data-play-group id="gameplay-oblivion"><h2>Gates of Oblivion</h2><article class="activity-card">
      ${activityLayout(`${activityBanner('Gates of Oblivion', oblivionBannerArt, 'Gates of Oblivion: shattered black-and-white gates split by crimson light.', true)}
      <p class="eyebrow">Rise’s constructs</p>
      <p>Rise’s constructs guard 25 floors.</p>
      ${activityFacts(`${gatesOfOblivionRules.stages} floors · Boss every 5th`, `${gatesOfOblivionRules.startingLevel}-${gatesOfOblivionRules.maximumLevel}`, 'Prismatica · Calamity materials · Fragment of Rise')}`, `
      ${itemShowcase([{ id: 'fractalis' }, ...oblivionMaterialIds.map(id => ({ id })), { id: 'fragment-of-rise' }], 'Gates of Oblivion rewards')}
      ${oblivionEntry(account)}`)}
      </article></section>`;
  if (category === 'war') return `<section class="activity-group" data-play-group id="gameplay-war"><h2>Elemental War</h2>
      ${activityPicker(elementalWars)}
      ${elementalWars.map((mode) => {
        const unlocked = account ? unlockedWarStage(account, mode.character) : 1;
        const access = account ? activityAccess(account, { kind: 'war', character: mode.character, stage: unlocked }) : null;
        return `<article class="activity-card" style="--dungeon:${elementAccents[mode.element]}">${activityLayout(`
          ${activityBanner(mode.name, warEncounter(mode.character, 1).banner
            ? `banners/${warEncounter(mode.character, 1).banner}` : null, `${mode.name} activity banner`, true)}
          <p class="eyebrow">${getStarter(mode.character).name} · ${elementLabel(mode.element)}</p>
          <p>${getStarter(mode.character).description}</p><p>${warLore}</p>
          ${activityFacts('10 stages · One boss each', '90-140', 'Prismatica · Null-Prismatica · Final-boss recruitment')}`, `
          ${itemShowcase([{ id: 'fractalis' }, { id: 'lycalis' }], 'Currency rewards')}
          <p class="war-recruit-note">Final boss: 5% base-form recruitment chance. Already-owned successful recruitment: 100 Null-Prismatica.</p>
          ${account ? `${enemyStrength(warEncounter(mode.character, unlocked))}<footer class="activity-entry"><label class="dungeon-stage-label">Stage
            <select data-war-stage="${mode.character}" aria-label="${mode.name} stage" ${account ? '' : 'disabled'}>${Array.from({ length: unlocked }, (_, index) =>
              `<option value="${index + 1}" ${index + 1 === unlocked ? 'selected' : ''}>${index + 1} · Lv.${warEncounter(mode.character, index + 1).level}</option>`).join('')}</select></label>
            <button class="primary-button" data-war="${mode.character}" ${access?.unlocked ? '' : 'disabled'}>${access?.unlocked ? 'Enter trial · Free' : 'Locked'}</button>
            ${access?.unlocked ? '' : `<p class="activity-unlock-hint">Requires ${access?.requirement}. Your highest: Lv.${access?.level}.</p>`}</footer>`
              : '<button disabled>Elemental War unavailable: resolve the save error</button>'}`)}
        </article>`;
      }).join('')}</section>`;
  if (category === 'story') return `<section class="activity-group" data-play-group id="gameplay-story"><h2>Story</h2>
      ${storyCampaign(account, account ? ownedCharacters(account)[0] ?? 'ember' : 'ember', false)}
      </section>`;
  return `<section class="activity-group" data-play-group id="gameplay-events"><h2>Events</h2>
      ${activityPicker(displayedEventModes)}
      ${displayedEventModes.map((mode) => mode.id === 'roses'
        ? roseEvent(account, false, eventAccess) : moonEvent(account, eventAccess)).join('')}</section>`;
}
