/**
 * Play activities on the interface kit (D-498 N5, D-499 copy rules). Every activity is one `ActivityView`: a card
 * in its category's list and one view with Enter. The screen shows one short line per fact; exact rules sit
 * behind an information button. Rendering never writes to the account, and every entry keeps its `data-*`
 * hook (`data-dungeon`, `data-infusion`, `data-war`, `data-oblivion` and their stage selects), so the battle
 * entry handlers in `main.ts` are unchanged.
 */
import { elements, elementalDungeonRules, getElement, infusionModes, currencyModes, materialRarities, type ElementId, type InfusionModeId } from '../content/activities';
import { calamityActivities, type CalamityActivityId } from '../content/calamity';
import { characterName } from '../content/character-art';
import { dungeonArt } from '../content/dungeon-art';
import { dungeonEncounter, isPlayableDungeon } from '../content/dungeons';
import { elementalWars, warEncounter, warRulesText } from '../content/elemental-war';
import { gatesOfOblivionRules, oblivionBannerArt, oblivionEncounter, oblivionMaterialIds } from '../content/gates-of-oblivion';
import { infusionEncounter, specialtyMaterials } from '../content/infusions';
import { machineDropRatesText, machineRules } from '../content/machines';
import { enemyCombatStats } from '../content/stat-growth';
import { devourerHabitats, elementEmotions, machineOrigin, trainingLore, warLore } from '../content/world-lore';
import { unlockedInfusionStage, unlockedOblivionStage, unlockedStage, unlockedWarStage, type Account } from '../game/account';
import { activityAccess } from '../game/activity-access';
import { button, info, stat, statRow, text, type Accent, type Html } from '../ui-kit/html';
import { activityDifficulty } from './calamity';
import { kitEnemyStrength } from './enemy-strength';
import { kitItemShowcase } from './item-showcase';
import { machineLootFocusDialog } from './machine-loot-focus';
import { assetUrl } from './portrait';

export interface Banner { path: string | null; alt: string; width: number; height: number }

export interface ActivityView {
  /** Stable id inside its category, used in the route (`#gameplay-dungeons/infernic`). */
  id: string;
  name: string;
  /** The activity's element: it tints the view and takes over the living scene. */
  element: ElementId;
  banner: Banner;
  /** Short identity line, e.g. `Infernic · Rage`. */
  eyebrow: string;
  /** One line of flavour. */
  lore: string;
  facts: readonly [{ label: string; value: string }, { label: string; value: string }, { label: string; value: string }];
  /** The list card's one stat line: where the player stands, or why it is locked. */
  status: { line: string; locked: boolean };
  /** Exact rules, behind the information button. */
  rules?: Html;
  loot: { label: string; items: readonly { id: string }[] };
  /** Secondary actions (Conduit Upgrade, Focus Loot, banners). */
  links?: Html;
  enter: Html;
  calamity?: CalamityActivityId;
}

const unavailable = { line: 'Unavailable: resolve the save error', locked: true } as const;

function stageField(attrs: string, label: string, unlocked: number, level: (stage: number) => number, noun = 'Stage'): Html {
  return `<label class="lk-play-field"><span class="lk-play-label">${noun}</span><select class="lk-select" ${attrs} aria-label="${text(label)} ${noun.toLowerCase()}">${Array.from({ length: unlocked }, (_, index) =>
    `<option value="${index + 1}"${index + 1 === unlocked ? ' selected' : ''}>${index + 1} · Lv.${level(index + 1)}</option>`).join('')}</select></label>`;
}

/** Why Enter is locked. Level gates read "Requires …"; an instruction (Oblivion's) stands alone. */
function lockedHint(requirement: string, level?: number): Html {
  return `<p class="lk-play-hint">${level === undefined ? text(requirement) : `Requires ${text(requirement)}. Your highest: Lv.${level}`}.</p>`;
}

/** The primary Enter. `data-lk-fx` lights it on press: entering saves nothing (D-498). */
function enterButton(label: string, unlocked: boolean, attrs: string): Html {
  return button({ label: unlocked ? text(label) : 'Locked', variant: 'primary', disabled: !unlocked, attrs: `${attrs}${unlocked ? ' data-lk-fx' : ''}` });
}

function stageStatus(unlocked: number, total: number, level: number, access: { unlocked: boolean; requirement: string }): ActivityView['status'] {
  return access.unlocked ? { line: `Stage ${unlocked} / ${total} · Lv.${level}`, locked: false } : { line: `Locked · ${access.requirement}`, locked: true };
}

/** Stage select, unlock reason, Enter and the selected stage's enemy strength for an infusion-style activity. */
export function infusionEnter(mode: { id: InfusionModeId; name: string }, account: Account | null, now = Date.now()): Html {
  if (!account) return button({ label: 'Cannot enter. Check the save error.', disabled: true });
  const unlocked = unlockedInfusionStage(account, mode.id);
  const access = activityAccess(account, { kind: 'infusion', mode: mode.id, stage: unlocked }, now);
  return `${stageField(`data-infusion-stage="${mode.id}"`, mode.name, unlocked, stage => infusionEncounter(mode.id, stage).level)}
    ${access.unlocked ? '' : lockedHint(access.requirement, access.level)}
    ${enterButton(`Enter ${mode.name}`, access.unlocked, `data-infusion="${mode.id}"`)}
    ${kitEnemyStrength(infusionEncounter(mode.id, unlocked))}`;
}

export function infusionStatus(mode: InfusionModeId, total: number, account: Account | null, now = Date.now()): ActivityView['status'] {
  if (!account) return unavailable;
  const unlocked = unlockedInfusionStage(account, mode);
  return stageStatus(unlocked, total, infusionEncounter(mode, unlocked).level, activityAccess(account, { kind: 'infusion', mode, stage: unlocked }, now));
}

function trainingView(): ActivityView {
  return {
    id: 'training', name: 'Training · Grassy Field', element: 'botanic',
    banner: { path: 'backgrounds/grassy-field.png', alt: '', width: 1456, height: 816 },
    eyebrow: 'Practice · Endless waves', lore: trainingLore,
    facts: [{ label: 'Waves', value: 'Endless' }, { label: 'Enemy levels', value: '1-120' }, { label: 'Drops', value: 'Prismatica' }],
    status: { line: 'Always open · Starts at wave 1', locked: false },
    rules: `<p>Each run starts at wave 1. Health, Shields, guard, status effects, defeated members and charge carry between waves.</p>
      <p>Your saved squad fights. Enemies cap at Lv.120.</p>
      <p>Prismatica per kill: 5-10 at Lv.1 to 300-600 at Lv.120. No materials, captures or Null-Prismatica.</p>
      <p>Leaving keeps earned rewards and ends the run.</p>`,
    loot: { label: 'Rewards', items: [{ id: 'fractalis' }] },
    enter: `${button({ label: 'Enter Training', variant: 'primary', attrs: 'data-page="battle" data-lk-fx' })}
      <p class="lk-play-label">First wave</p>
      ${kitEnemyStrength({ level: 1, boss: false, stats: enemyCombatStats(1, false) })}`,
  };
}

function dungeonViews(account: Account | null): ActivityView[] {
  return elements.map(element => {
    if (!isPlayableDungeon(element.id)) throw new Error('Unknown elemental dungeon.');
    const art = dungeonArt[element.id];
    const unlocked = account ? unlockedStage(account, element.id) : 1;
    const access = account ? activityAccess(account, { kind: 'dungeon', element: element.id, stage: unlocked }) : null;
    return {
      id: element.id, name: element.dungeon, element: element.id,
      banner: { path: art ? `banners/${art.slug}.png` : null, alt: `${element.dungeon} banner`, width: 1904, height: 640 },
      eyebrow: `${element.name} · ${elementEmotions[element.id]}`,
      lore: `Defeat ${element.name} enemies for materials used to level and evolve matching Element-Bearers.`,
      facts: [{ label: 'Stages', value: String(elementalDungeonRules.stages) }, { label: 'Enemy levels', value: `${elementalDungeonRules.startingLevel}-${elementalDungeonRules.maximumLevel}` }, { label: 'Drops', value: 'Prismatica · Materials' }],
      status: account && access ? stageStatus(unlocked, elementalDungeonRules.stages, dungeonEncounter(element.id, unlocked).level, access) : unavailable,
      rules: `<p>Every unlocked material rarity is guaranteed. Each material starts at 1 when unlocked and grows linearly to its final range.</p>
        <p>Prismatica grows linearly from 5-10 to 300-600. No final-boss multiplier, captures or Null-Prismatica.</p>`,
      loot: { label: 'Rewards across stages', items: [{ id: 'fractalis' }, ...materialRarities.map(rarity => ({ id: `${element.id}-${rarity.toLowerCase()}` }))] },
      enter: !account || !access ? button({ label: 'Dungeon unavailable: resolve the save error', disabled: true })
        : `${stageField(`data-dungeon-stage="${element.id}"`, element.dungeon, unlocked, stage => dungeonEncounter(element.id, stage).level)}
          ${access.unlocked ? '' : lockedHint(access.requirement, access.level)}
          ${enterButton('Enter dungeon', access.unlocked, `data-dungeon="${element.id}"`)}
          ${kitEnemyStrength(dungeonEncounter(element.id, unlocked))}`,
      calamity: element.id,
    };
  });
}

const calamityElement = (id: CalamityActivityId): ElementId => calamityActivities.find(entry => entry.id === id)!.element as ElementId;

function infusionViews(account: Account | null): ActivityView[] {
  return infusionModes.map(mode => ({
    id: mode.id, name: mode.name, element: calamityElement(mode.id),
    banner: { path: `banners/${mode.id}-banner.png`, alt: `${mode.name} banner`, width: 1904, height: 640 },
    eyebrow: `Evolution · ${mode.energy}`, lore: devourerHabitats[mode.id],
    facts: [{ label: 'Stages', value: String(mode.stages) }, { label: 'Enemy levels', value: `${mode.startingLevel}-120` }, { label: 'Drops', value: 'Materials · Currencies · Captures' }],
    status: infusionStatus(mode.id, mode.stages, account),
    rules: '<p>Evolution materials from Lv.75. Null-Prismatica from Lv.80. 50% capture chance per enemy.</p><p>Information on the Play screen lists the exact rates.</p>',
    loot: { label: 'Currencies and specialty materials', items: [{ id: 'fractalis' }, { id: 'lycalis' },
      ...specialtyMaterials.filter(item => item.id.startsWith(`${mode.id}-`) && !item.id.endsWith('-weapon')).map(item => ({ id: item.id }))] },
    enter: infusionEnter(mode, account),
    calamity: mode.id,
  }));
}

function currencyViews(account: Account | null): ActivityView[] {
  return currencyModes.map(mode => ({
    id: mode.id, name: mode.name, element: 'tranquilitic' as const,
    banner: { path: `banners/${mode.id}-banner.png`, alt: `${mode.name} banner`, width: 1904, height: 640 },
    eyebrow: `Tranquilitic · ${mode.id === 'treasury' ? 'Prismatica' : 'Null-Prismatica'}`, lore: devourerHabitats[mode.id],
    facts: [{ label: 'Stages', value: String(mode.stages) }, { label: 'Enemy levels', value: `${mode.startingLevel}-${mode.maximumLevel}` },
      { label: 'Drops', value: mode.id === 'treasury' ? 'Prismatica · Captures' : 'Currencies · Captures' }],
    status: infusionStatus(mode.id, mode.stages, account),
    rules: '<p>Six fixed forms and a boss every fifth stage. 50% capture chance per enemy. Sell copies in Team.</p><p>Information on the Play screen lists the exact rates and sale prices.</p>',
    loot: { label: 'Currency rewards', items: mode.id === 'treasury' ? [{ id: 'fractalis' }] : [{ id: 'fractalis' }, { id: 'lycalis' }] },
    enter: infusionEnter(mode, account),
    calamity: mode.id,
  }));
}

function machinesView(account: Account | null): ActivityView {
  return {
    id: 'machines', name: 'Awaken the Machines', element: calamityElement('machines'),
    banner: { path: 'banners/machines-banner.png', alt: 'Awaken the Machines: a destroyed prototype from Let and Rise\'s collaboration awakens in an element-scorched wasteland.', width: 1904, height: 640 },
    eyebrow: 'Conduits · Let and Rise\'s prototypes', lore: machineOrigin,
    facts: [{ label: 'Stages', value: String(machineRules.stages) }, { label: 'Enemy levels', value: '10-120' }, { label: 'Drops', value: 'Prismatica · Components · Conduits' }],
    status: infusionStatus('machines', machineRules.stages, account),
    rules: `<p>${machineDropRatesText}</p><p>Unowned Conduits only; a fully owned rarity drops nothing. Focus Loot chooses which Conduit drops without changing the odds. Information on the Play screen has the full rules.</p>`,
    loot: { label: 'Rewards', items: [{ id: 'fractalis' }, { id: 'mechanical-components' }] },
    links: `${button({ label: 'Conduit Upgrade', attrs: 'data-page="conduit-upgrade"' })}${button({ label: 'Focus Loot', attrs: 'data-information="machine-loot-focus" aria-haspopup="dialog"' })}${machineLootFocusDialog(account)}`,
    enter: infusionEnter({ id: 'machines', name: 'Awaken the Machines' }, account),
    calamity: 'machines',
  };
}

function oblivionView(account: Account | null): ActivityView {
  const stage = account ? unlockedOblivionStage(account) : 1;
  const access = account ? activityAccess(account, { kind: 'oblivion', stage }) : null;
  return {
    id: 'oblivion', name: gatesOfOblivionRules.name, element: 'chaotic',
    banner: { path: oblivionBannerArt, alt: 'Gates of Oblivion: shattered black-and-white gates split by crimson light.', width: 1904, height: 640 },
    eyebrow: 'Rise’s constructs', lore: `Rise’s constructs guard ${gatesOfOblivionRules.stages} floors.`,
    facts: [{ label: 'Floors', value: `${gatesOfOblivionRules.stages} · Boss every 5th` }, { label: 'Enemy levels', value: `${gatesOfOblivionRules.startingLevel}-${gatesOfOblivionRules.maximumLevel}` }, { label: 'Drops', value: 'Prismatica · Calamity materials' }],
    status: !account || !access ? unavailable : access.unlocked ? { line: `Floor ${stage} / ${gatesOfOblivionRules.stages} · Lv.${oblivionEncounter(stage).level}`, locked: false } : { line: `Locked · ${access.requirement}`, locked: true },
    rules: `<p>Requires any Calamitic Element-Bearer. Clear each floor to open the next.</p><p>Fragment of Rise: ${gatesOfOblivionRules.fragmentChance * 100}% from Floor ${gatesOfOblivionRules.fragmentUnlockStage}.</p>`,
    loot: { label: 'Gates of Oblivion rewards', items: [{ id: 'fractalis' }, ...oblivionMaterialIds.map(id => ({ id })), { id: 'fragment-of-rise' }] },
    enter: !account || !access ? button({ label: 'Gates of Oblivion unavailable: resolve the save error', disabled: true })
      : `${stageField('data-oblivion-stage', 'Gates of Oblivion', stage, floor => oblivionEncounter(floor).level, 'Floor')}
        ${access.unlocked ? '' : lockedHint(access.requirement)}
        ${enterButton('Enter floor', access.unlocked, 'data-oblivion')}
        ${kitEnemyStrength(oblivionEncounter(stage))}`,
  };
}

function warViews(account: Account | null): ActivityView[] {
  return elementalWars.map(mode => {
    const unlocked = account ? unlockedWarStage(account, mode.character) : 1;
    const access = account ? activityAccess(account, { kind: 'war', character: mode.character, stage: unlocked }) : null;
    const banner = warEncounter(mode.character, 1).banner;
    const name = characterName(mode.character);
    return {
      id: mode.character, name: mode.name, element: mode.element,
      banner: { path: banner ? `banners/${banner}` : null, alt: `${mode.name} activity banner`, width: 1904, height: 640 },
      eyebrow: `${name} · ${getElement(mode.element).name}`, lore: warLore,
      facts: [{ label: 'Stages', value: '10 · One boss each' }, { label: 'Enemy levels', value: '90-140' }, { label: 'Drops', value: 'Currencies · Recruitment' }],
      status: account && access ? stageStatus(unlocked, 10, warEncounter(mode.character, unlocked).level, access) : unavailable,
      rules: `<p>${warRulesText}</p>`,
      loot: { label: 'Currency rewards', items: [{ id: 'fractalis' }, { id: 'lycalis' }] },
      links: `<p class="lk-play-note">Final boss: 5% chance to recruit ${text(name)} (base form). Already owned: 100 Null-Prismatica.</p>`,
      enter: !account || !access ? button({ label: 'Elemental War unavailable: resolve the save error', disabled: true })
        : `${stageField(`data-war-stage="${mode.character}"`, mode.name, unlocked, stage => warEncounter(mode.character, stage).level)}
          ${access.unlocked ? '' : lockedHint(access.requirement, access.level)}
          ${enterButton('Enter trial · Free', access.unlocked, `data-war="${mode.character}"`)}
          ${kitEnemyStrength(warEncounter(mode.character, unlocked))}`,
    };
  });
}

export type KitCategory = 'adventure' | 'dungeons' | 'infusion' | 'currency' | 'machines' | 'oblivion' | 'war';

export function categoryViews(category: KitCategory, account: Account | null): ActivityView[] {
  if (category === 'adventure') return [trainingView()];
  if (category === 'dungeons') return dungeonViews(account);
  if (category === 'infusion') return infusionViews(account);
  if (category === 'currency') return currencyViews(account);
  if (category === 'machines') return [machinesView(account)];
  if (category === 'oblivion') return [oblivionView(account)];
  return warViews(account);
}

export function banner(o: Banner, name: string): Html {
  return o.path
    ? `<figure class="lk-play-banner"><img src="${assetUrl(o.path)}" alt="${text(o.alt)}" width="${o.width}" height="${o.height}" loading="lazy"></figure>`
    : `<figure class="lk-play-banner" data-pending aria-label="${text(name)} artwork pending"><span>Artwork pending</span></figure>`;
}

/** One activity: art, facts, rewards and Enter; Normal and Calamity tabs when it has a Calamity. */
export function activityDetail(view: ActivityView, account: Account | null): Html {
  const normal = `<div class="lk-play-detail">
    <article class="lk-panel lk-play-info">
      ${banner(view.banner, view.name)}
      <header class="lk-play-heading"><p class="lk-eyebrow">${text(view.eyebrow)}</p>${view.rules ? info({ label: `${view.name} rules`, body: view.rules }) : ''}</header>
      ${statRow(view.facts.map(fact => stat({ label: fact.label, value: text(fact.value) })), 'data-play-facts')}
      ${kitItemShowcase(view.loot.items, view.loot.label)}
      ${view.links ? `<div class="lk-play-links">${view.links}</div>` : ''}
    </article>
    <aside class="lk-panel lk-play-enter" aria-label="Enter ${text(view.name)}"><h2 class="lk-panel-title">Enter</h2>${view.enter}</aside>
  </div>`;
  return `<div class="lk-play-view" data-play-activity="${text(view.id)}" data-accent="${view.element satisfies Accent}">${view.calamity ? activityDifficulty(view.calamity, view.name, normal, account) : normal}</div>`;
}
