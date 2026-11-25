/**
 * Story on the interface kit (D-498 N5b, D-499 copy rules). Two levels inside Play's one flow:
 *
 * - The map (`#gameplay-story`): the world map in a luminous frame with six beacons and lit roads, beside one
 *   panel with the chapter's progress, Continue and the six regions as a list.
 * - A region (`#gameplay-story/emberwake-march`): its arena art, facts, the stage path and the regional boss's
 *   first-clear bonus, beside a sticky Enter panel for the chosen stage.
 *
 * Every stage of the open region has its own Enter panel (only the chosen one is shown), so the
 * `[data-story-stage]` entry handler in `main.ts` binds once per render. Rendering never writes to the account.
 */
import { getElement } from '../content/activities';
import { materialName } from '../content/dungeon-art';
import { getStarter, starterVow } from '../content/starters';
import { storyBossBonus, storyCompletionReward, storyEncounter, storyLoot, storyRegions, storyReplayReward, storyRules, storyRulesText } from '../content/story';
import { storyRegionArt, storyWorldMap } from '../content/story-art';
import { chapterOneTitle } from '../content/story-codex';
import { storyPurpose } from '../content/world-lore';
import { highestBearerLevel } from '../game/activity-access';
import { ownedCharacters, unlockedStoryStage, type Account } from '../game/account';
import { bar, button, info, stat, statRow, text, type Accent, type Html } from '../ui-kit/html';
import { kitEnemyStrength } from './enemy-strength';
import { informationDialog } from './information';
import { kitItemShowcase } from './item-showcase';
import { banner } from './play-activities';
import { assetUrl } from './portrait';
import { worldLore } from './world-lore';

const R = storyRules.regionStages;
/** Beacon positions on the world map art, in percent of its width and height (one per region, in order). */
export const storyBeaconPositions = [[24, 33], [73, 33], [47, 20], [50, 73], [23, 65], [80, 66]] as const;

const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** The route id of each region (`emberwake-march`). */
export const storyRegionIds: readonly string[] = storyRegions.map(region => slug(region.name));
export const storyRegionIndex = (id: string | null): number | null => {
  const index = id === null ? -1 : storyRegionIds.indexOf(id);
  return index < 0 ? null : index;
};
export const storyRegionHash = (index: number): string => `#gameplay-story/${storyRegionIds[index]}`;

/** The region the player is on (the next stage's), or the last one when every beacon is restored. */
export const currentStoryRegion = (account: Account): number => storyEncounter(unlockedStoryStage(account)).regionIndex;

type RegionState = 'restored' | 'open' | 'locked';
const cleared = (index: number, completed: number): number => Math.min(R, Math.max(0, completed - index * R));
function regionState(index: number, completed: number, unlocked: number): RegionState {
  if (cleared(index, completed) === R) return 'restored';
  return index * R + 1 > unlocked ? 'locked' : 'open';
}
const levelRange = (index: number): string => `${storyEncounter(index * R + 1).level}-${storyEncounter(index * R + R).level}`;
const count = (value: number): string => value.toLocaleString('en-US');

function prologue(account: Account): Html {
  const starter = getStarter(ownedCharacters(account)[0] ?? 'ember');
  return `${button({ label: 'Prologue', variant: 'quiet', attrs: 'data-information="story-prologue-information" aria-haspopup="dialog"' })}
    ${informationDialog('story-prologue-information', 'Let and Rise · Opening prologue', `${worldLore()}<h3>${text(starter.title)}</h3><p>${starter.lore.story}</p><blockquote>${starterVow(starter)}</blockquote><p>${storyPurpose}</p>`, 'Prologue')}`;
}

const unavailable = '<p class="lk-play-hint" role="alert">Story is unavailable. Resolve the save error first.</p>';

/** The world map, its beacons and roads. The beacons are a pointer shortcut; the region list is the accessible index. */
function worldMap(completed: number, unlocked: number, current: number): Html {
  const roads = storyBeaconPositions.slice(1).map((to, index) => {
    const from = storyBeaconPositions[index];
    const state = cleared(index, completed) === R ? (index + 1 === current && completed < storyRules.stages ? 'open' : 'restored') : 'locked';
    return `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" data-state="${state}" vector-effect="non-scaling-stroke" />`;
  }).join('');
  const beacons = storyRegions.map((region, index) => {
    const state = regionState(index, completed, unlocked);
    const [x, y] = storyBeaconPositions[index];
    return `<a class="lk-story-beacon" href="${storyRegionHash(index)}" data-play-route="${storyRegionHash(index)}" data-story-map-region="${index}" data-accent="${region.element}" data-state="${state}"${index === current ? ' data-current' : ''} style="--lk-x:${x}%;--lk-y:${y}%" tabindex="-1" aria-hidden="true">
      <span class="lk-story-beacon-core">${state === 'restored' ? '&#10003;' : index + 1}</span><span class="lk-story-beacon-name">${text(region.name)}</span></a>`;
  }).join('');
  return `<figure class="lk-story-map lk-frame" data-live>
    <img src="${assetUrl(`backgrounds/${storyWorldMap}`)}" width="1456" height="816" alt="Story world map: ${storyRegions.map(region => text(region.name)).join(', ')}">
    <svg class="lk-story-roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${roads}</svg>
    ${beacons}
  </figure>`;
}

function regionRow(index: number, completed: number, unlocked: number, current: number): Html {
  const region = storyRegions[index];
  const state = regionState(index, completed, unlocked);
  const done = cleared(index, completed);
  const status = state === 'restored' ? 'Restored' : state === 'locked' ? 'Locked' : `${done} / ${R}`;
  return `<li><a class="lk-story-region lk-frame" href="${storyRegionHash(index)}" data-play-route="${storyRegionHash(index)}" data-story-region="${index}" data-accent="${region.element}" data-state="${state}"${index === current ? ' aria-current="step"' : ''}>
    <span class="lk-story-region-mark" aria-hidden="true">${state === 'restored' ? '&#10003;' : index + 1}</span>
    <span class="lk-story-region-copy"><strong>${text(region.name)}</strong><span>Lv.${levelRange(index)} · ${status}</span></span>
  </a></li>`;
}

/** Play › Story: the map and the chapter panel. */
export function storyMap(account: Account | null): Html {
  if (!account) return unavailable;
  const completed = account.storyCompleted ?? 0;
  const unlocked = unlockedStoryStage(account);
  const current = currentStoryRegion(account);
  const next = storyEncounter(unlocked);
  const done = completed === storyRules.stages;
  return `<div class="lk-story" data-story-map>
    ${worldMap(completed, unlocked, current)}
    <aside class="lk-panel lk-story-chapter" aria-label="Chapter progress">
      <header class="lk-play-heading"><h2 class="lk-heading">${text(chapterOneTitle)}</h2>${prologue(account)}</header>
      ${bar({ value: completed, max: storyRules.stages, ariaLabel: 'Story stages cleared', label: `<span>Stages cleared</span><span>${completed} / ${storyRules.stages}</span>` })}
      <p class="lk-play-note">${done ? 'All six beacons restored. Replay any stage.' : `Next: ${text(storyRegions[current].name)}, stage ${next.regionStage} · Lv.${next.level}${next.boss ? ' · Regional boss' : ''}`}</p>
      ${button({ label: done ? 'Open the last region' : 'Continue', variant: 'primary', attrs: `data-play-route="${storyRegionHash(current)}" data-story-continue` })}
      <ol class="lk-story-regions" aria-label="Regions">${storyRegions.map((_, index) => regionRow(index, completed, unlocked, current)).join('')}</ol>
    </aside>
  </div>`;
}

function stagePath(index: number, completed: number, unlocked: number, selected: number): Html {
  const region = storyRegions[index];
  return `<ol class="lk-story-path" aria-label="${text(region.name)} stages">${Array.from({ length: R }, (_, local) => {
    const stage = index * R + local + 1;
    const encounter = storyEncounter(stage);
    const state = stage <= completed ? 'cleared' : stage > unlocked ? 'locked' : 'next';
    const label = `Stage ${local + 1}, Lv.${encounter.level}${encounter.boss ? ', regional boss' : ''}, ${state === 'next' ? 'next stage' : state}`;
    return `<li${encounter.boss ? ' data-boss' : ''}><button type="button" class="lk-story-stage" data-story-select="${stage}" data-state="${state}" aria-pressed="${stage === selected}"${state === 'next' ? ' aria-current="step"' : ''}${state === 'locked' ? ' disabled' : ''} aria-label="${label}">
      <strong>${encounter.boss ? crown : local + 1}</strong><span>Lv.${encounter.level}</span></button></li>`;
  }).join('')}</ol>`;
}

/** The regional boss's stage mark (an icon; the stage's label names it). */
const crown = '<svg class="lk-story-crown" viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/></svg>';

const dropName = (id: string): string => id === 'fractalis' ? 'Prismatica' : materialName(id);

/** One stage's Enter panel: what it is, Enter, its rewards and the enemy's strength. */
function stageEnter(stage: number, completed: number, unlocked: number, highest: number, shown: boolean): Html {
  const encounter = storyEncounter(stage);
  const region = storyRegions[encounter.regionIndex];
  const open = stage <= unlocked;
  const replay = stage <= completed;
  const clear = replay
    ? `${count(storyReplayReward.fractalis)} Prismatica`
    : `${count(storyCompletionReward.fractalis)} Prismatica · ${storyCompletionReward.lycalis} Null-Prismatica`;
  const hint = open ? '' : `<p class="lk-play-hint">${encounter.regionStage === 1 ? 'Restore the previous beacon first.' : `Clear stage ${encounter.regionStage - 1} first.`}</p>`;
  return `<div class="lk-story-enter" data-story-detail="${stage}"${shown ? '' : ' hidden'}>
    <p class="lk-eyebrow">Stage ${encounter.regionStage} / ${R} · Lv.${encounter.level}</p>
    <p class="lk-story-foe">${encounter.boss ? `Regional boss · ${text(region.boss)}` : text(region.name)}</p>
    ${hint}
    ${button({ label: open ? `${replay ? 'Replay' : 'Enter'} stage ${encounter.regionStage}` : 'Locked', variant: 'primary', disabled: !open, attrs: `data-story-stage="${stage}"${open ? ' data-lk-fx' : ''}` })}
    <dl class="lk-story-rewards">
      <div><dt>${replay ? 'Replay clear' : 'First clear'}</dt><dd>${clear}</dd></div>
      <div><dt>Per defeat</dt><dd>${storyLoot(stage).map(drop => `${dropName(drop.id)} ${count(drop.minimum)}-${count(drop.maximum)}${drop.chance < 1 ? ` (${Math.round(drop.chance * 100)}%)` : ''}`).join(' · ')}</dd></div>
    </dl>
    ${button({ label: 'Detailed loot', variant: 'quiet', attrs: `data-stage-loot="story" data-stage-loot-stage="${stage}" aria-haspopup="dialog"` })}
    ${kitEnemyStrength(encounter)}
    <p class="lk-play-note">Free entry with your saved squad. Your highest Element-Bearer: Lv.${highest}.</p>
  </div>`;
}

/** The chosen stage of each region, kept while the player's progress is unchanged. */
let chosen: { stage: number; completed: number } | null = null;

function selectedStage(index: number, completed: number, unlocked: number): number {
  const first = index * R + 1;
  if (chosen && chosen.completed === completed && storyEncounter(chosen.stage).regionIndex === index && chosen.stage <= unlocked) return chosen.stage;
  return Math.min(Math.max(unlocked, first), first + R - 1);
}

export interface StoryRegionView { title: string; flavour: string; accent: Accent; body: Html }

/** Play › Story › region: the region's art, facts, stage path and boss bonus beside the chosen stage's Enter. */
export function storyRegionView(account: Account | null, index: number): StoryRegionView {
  const region = storyRegions[index];
  if (!region) throw new Error('Unknown Story region.');
  const base = { title: region.name, flavour: region.introduction, accent: region.element };
  if (!account) return { ...base, body: unavailable };
  const completed = account.storyCompleted ?? 0;
  const unlocked = unlockedStoryStage(account);
  const selected = selectedStage(index, completed, unlocked);
  const done = cleared(index, completed);
  const bonus = storyBossBonus(index * R + R);
  const art = storyRegionArt[region.element];
  const element = getElement(region.element).name;
  const highest = highestBearerLevel(account);
  const rules = `<p>${storyRulesText}</p><p>Free entry with your saved squad. Loot saves per defeat, even if you quit.</p>`;
  const body = `<div class="lk-play-view lk-story-region-view" data-play-activity="${storyRegionIds[index]}" data-story-region-view="${index}" data-accent="${region.element}">
    <div class="lk-play-detail">
      <article class="lk-panel lk-play-info">
        ${banner({ path: art ? `backgrounds/${art.background}` : null, alt: `${region.name} arena`, width: 1456, height: 816 }, region.name)}
        <header class="lk-play-heading"><p class="lk-eyebrow">Region ${index + 1} · ${element}</p>${info({ label: 'Story rules', body: rules })}</header>
        ${statRow([
          stat({ label: 'Cleared', value: `${done} / ${R}` }),
          stat({ label: 'Enemy levels', value: levelRange(index) }),
          stat({ label: 'Drops', value: `Prismatica · ${element} materials` }),
        ], 'data-play-facts')}
        <section class="lk-story-stages" aria-label="Stages"><h3 class="lk-loot-title">Stages</h3>${stagePath(index, completed, unlocked, selected)}</section>
        <section class="lk-story-boss" aria-label="Regional boss">
          <p class="lk-eyebrow">Regional boss · Stage ${R}</p>
          <p class="lk-story-foe">${text(region.boss)}</p>
          ${kitItemShowcase([{ id: 'fractalis', amount: bonus.fractalis }, { id: 'lycalis', amount: bonus.lycalis }], done === R ? 'First-clear bonus · already earned' : 'First-clear bonus · once')}
        </section>
      </article>
      <aside class="lk-panel lk-play-enter" aria-label="Enter a ${text(region.name)} stage"><h2 class="lk-panel-title">Enter</h2>
        ${Array.from({ length: R }, (_, local) => index * R + local + 1).map(stage => stageEnter(stage, completed, unlocked, highest, stage === selected)).join('')}
      </aside>
    </div>
  </div>`;
  return { ...base, body };
}

/** Every Story level on one page, for content checks that must see all of Story at once. Not used by the game. */
export function storyAll(account: Account | null): Html {
  return `${storyMap(account)}${storyRegions.map((_, index) => storyRegionView(account, index).body).join('')}`;
}

/** Choosing a stage shows its Enter panel; nothing is saved. */
export function bindStoryNavigation(host: HTMLElement, account: Account | null): void {
  host.querySelectorAll<HTMLElement>('[data-story-region-view]').forEach(view => {
    const stages = Array.from(view.querySelectorAll<HTMLButtonElement>('[data-story-select]'));
    const panels = Array.from(view.querySelectorAll<HTMLElement>('[data-story-detail]'));
    stages.forEach(stageButton => stageButton.addEventListener('click', () => {
      const stage = Number(stageButton.dataset.storySelect);
      const panel = panels.find(candidate => Number(candidate.dataset.storyDetail) === stage);
      if (!panel) throw new Error('Story stage detail is missing.');
      chosen = { stage, completed: account?.storyCompleted ?? 0 };
      stages.forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === stageButton)));
      panels.forEach(candidate => { candidate.hidden = candidate !== panel; });
    }));
  });
}
