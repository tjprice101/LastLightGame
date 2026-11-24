/**
 * Play (D-497, step G1b): three zones on the interface kit. The category rail on the left; the selected
 * activity in the middle (art, flavour, exact facts and rewards); the Enter panel on the right (stage with
 * its enemy level, the actual unlock reason, Enter, then the selected stage's enemy strength). Only the selected category renders.
 *
 * Training, Elemental dungeons, Evolution infusion and Currency farms are rebuilt here. Machines, Oblivion,
 * War, Story and Events keep their legacy markup inside a legacy embed until steps G1c to G1e, and so does
 * each activity's Calamity tab (G1e). Rendering never writes to the account; every entry keeps its
 * existing `data-*` hook, so the battle entry handlers in `main.ts` are unchanged.
 */
import { elements, elementalDungeonRules, infusionModes, currencyModes, materialRarities, type ElementId } from '../content/activities';
import { calamityActivities, type CalamityActivityId } from '../content/calamity';
import { dungeonArt } from '../content/dungeon-art';
import { dungeonEncounter, isPlayableDungeon } from '../content/dungeons';
import { infusionEncounter, specialtyMaterials } from '../content/infusions';
import { enemyCombatStats } from '../content/stat-growth';
import { devourerHabitats, elementEmotions, trainingLore } from '../content/world-lore';
import { emptyAccount, unlockedInfusionStage, unlockedStage, type Account } from '../game/account';
import { activityAccess } from '../game/activity-access';
import type { EventAccess } from '../content/event-schedule';
import { button, screen, segmented, stat, statRow, text, type Accent, type Html } from '../ui-kit/html';
import { calamitySection } from './calamity';
import { kitEnemyStrength } from './enemy-strength';
import { informationDialog } from './information';
import { kitItemShowcase } from './item-showcase';
import { assetUrl } from './portrait';
import { activityCategories, activitySections, gameplayInformation, legacyPlayGroup, type LegacyPlayCategory } from './gameplay';

export type PlayCategory = (typeof activityCategories)[number][0];
const kitCategories = ['adventure', 'dungeons', 'infusion', 'currency'] as const;
type KitCategory = (typeof kitCategories)[number];
const isKitCategory = (id: PlayCategory): id is KitCategory => (kitCategories as readonly string[]).includes(id);

/** The category a `#gameplay-<id>` hash asks for; Story when it names none. */
export function playCategoryFromHash(hash: string): PlayCategory {
  const id = hash.replace(/^#gameplay-/, '');
  return activityCategories.find(([entry]) => entry === id)?.[0] ?? 'story';
}

/** Activity chosen inside each category (picker index), kept for the session like the old hub. */
const selectedActivities = new Map<string, number>();
let shownCategory: PlayCategory | null = null;

interface Banner { path: string | null; alt: string; width: number; height: number }

interface ActivityView {
  name: string;
  accent: Accent;
  banner: Banner;
  eyebrow: string;
  lore: string;
  facts: readonly [string, string, string];
  notes?: readonly string[];
  loot: { label: string; items: readonly { id: string }[] };
  enter: Html;
  calamity?: CalamityActivityId;
}

const legacyEmbed = (inner: Html): Html =>
  `<div class="shell sanctuary-shell lk-legacy lk-legacy-embed"><div class="sanctuary-content">${inner}</div></div>`;

function rail(current: PlayCategory): Html {
  return `<nav class="lk-panel lk-play-rail" data-menu-scroll="activity-rail" aria-label="Activity types">${activitySections.map(([heading, ids]) =>
    `<div class="lk-play-rail-group"><h2 class="lk-play-rail-heading">${text(heading)}</h2>${ids.map(id => {
      const [, name, description] = activityCategories.find(([entry]) => entry === id)!;
      return `<a class="lk-play-link" href="#gameplay-${id}" data-play-category="${id}"${id === current ? ' aria-current="true"' : ''}><strong>${text(name)}</strong><small>${text(description)}</small></a>`;
    }).join('')}</div>`).join('')}</nav>`;
}

function banner(o: Banner, name: string): Html {
  return o.path
    ? `<figure class="lk-play-banner"><img src="${assetUrl(o.path)}" alt="${text(o.alt)}" width="${o.width}" height="${o.height}" loading="lazy"></figure>`
    : `<figure class="lk-play-banner" data-pending aria-label="${text(name)} artwork pending"><span>Artwork pending</span></figure>`;
}

function stageField(attrs: string, label: string, unlocked: number, level: (stage: number) => number): Html {
  return `<label class="lk-play-field"><span class="lk-play-label">Stage</span><select class="lk-select" ${attrs} aria-label="${text(label)} stage">${Array.from({ length: unlocked }, (_, index) =>
    `<option value="${index + 1}"${index + 1 === unlocked ? ' selected' : ''}>${index + 1} · Lv.${level(index + 1)}</option>`).join('')}</select></label>`;
}

function lockedHint(requirement: string, level: number): Html {
  return `<p class="lk-play-hint">Requires ${text(requirement)}. Your highest: Lv.${level}.</p>`;
}

function dungeonEnter(element: ElementId, name: string, account: Account | null): Html {
  if (!isPlayableDungeon(element)) throw new Error('Unknown elemental dungeon.');
  if (!account) return button({ label: 'Dungeon unavailable: resolve the save error', disabled: true });
  const unlocked = unlockedStage(account, element);
  const access = activityAccess(account, { kind: 'dungeon', element, stage: unlocked });
  return `${stageField(`data-dungeon-stage="${element}"`, name, unlocked, stage => dungeonEncounter(element, stage).level)}
    ${access.unlocked ? '' : lockedHint(access.requirement, access.level)}
    ${button({ label: access.unlocked ? 'Enter dungeon' : 'Locked', variant: 'primary', disabled: !access.unlocked, attrs: `data-dungeon="${element}"` })}
    ${kitEnemyStrength(dungeonEncounter(element, unlocked))}`;
}

function infusionEnter(mode: { id: (typeof infusionModes)[number]['id'] | (typeof currencyModes)[number]['id']; name: string }, account: Account | null): Html {
  if (!account) return button({ label: 'Cannot enter. Check the save error.', disabled: true });
  const unlocked = unlockedInfusionStage(account, mode.id);
  const access = activityAccess(account, { kind: 'infusion', mode: mode.id, stage: unlocked });
  return `${stageField(`data-infusion-stage="${mode.id}"`, mode.name, unlocked, stage => infusionEncounter(mode.id, stage).level)}
    ${access.unlocked ? '' : lockedHint(access.requirement, access.level)}
    ${button({ label: access.unlocked ? `Enter ${mode.name}` : 'Locked', variant: 'primary', disabled: !access.unlocked, attrs: `data-infusion="${mode.id}"` })}
    ${kitEnemyStrength(infusionEncounter(mode.id, unlocked))}`;
}

function trainingView(): ActivityView {
  return {
    name: 'Training · Grassy Field', accent: 'botanic',
    banner: { path: 'backgrounds/grassy-field.png', alt: '', width: 1456, height: 816 },
    eyebrow: 'Practice · Endless battles', lore: trainingLore,
    facts: ['Endless waves', '1-120', 'Prismatica'],
    notes: ['Each run starts at wave 1. Health, Shields, guard, status effects, defeated members and charge carry between waves.'],
    loot: { label: 'Rewards', items: [{ id: 'fractalis' }] },
    enter: `<p class="lk-play-note">Leaving keeps earned rewards and ends the run.</p>
      ${button({ label: 'Enter Training', variant: 'primary', attrs: 'data-page="battle"' })}
      <p class="lk-play-label">First wave</p>
      ${kitEnemyStrength({ level: 1, boss: false, stats: enemyCombatStats(1, false) })}`,
  };
}

function dungeonViews(account: Account | null): ActivityView[] {
  return elements.map(element => {
    const art = dungeonArt[element.id];
    return {
      name: element.dungeon, accent: element.id,
      banner: { path: art ? `banners/${art.slug}.png` : null, alt: `${element.dungeon} banner`, width: 1904, height: 640 },
      eyebrow: `${element.name} · ${elementEmotions[element.id]}`,
      lore: `Defeat ${element.name} enemies for materials used to level and evolve matching Element-Bearers.`,
      facts: [`${elementalDungeonRules.stages} stages`, `${elementalDungeonRules.startingLevel}-${elementalDungeonRules.maximumLevel}`, 'Prismatica · Materials'],
      loot: { label: 'Rewards across stages', items: [{ id: 'fractalis' }, ...materialRarities.map(rarity => ({ id: `${element.id}-${rarity.toLowerCase()}` }))] },
      enter: dungeonEnter(element.id, element.dungeon, account),
      calamity: element.id,
    };
  });
}

function infusionViews(account: Account | null): ActivityView[] {
  return infusionModes.map(mode => ({
    name: mode.name, accent: calamityActivities.find(entry => entry.id === mode.id)!.element as ElementId,
    banner: { path: `banners/${mode.id}-banner.png`, alt: `${mode.name} banner`, width: 1904, height: 640 },
    eyebrow: `Evolution · ${mode.energy}`, lore: devourerHabitats[mode.id],
    facts: [`${mode.stages} stages`, `${mode.startingLevel}-120`, 'Materials · Prismatica · Null-Prismatica · Captures'],
    notes: ['Evolution materials from Lv.75. Null-Prismatica from Lv.80.'],
    loot: { label: 'Currencies & specialty materials', items: [{ id: 'fractalis' }, { id: 'lycalis' },
      ...specialtyMaterials.filter(item => item.id.startsWith(`${mode.id}-`) && !item.id.endsWith('-weapon')).map(item => ({ id: item.id }))] },
    enter: infusionEnter(mode, account),
    calamity: mode.id,
  }));
}

function currencyViews(account: Account | null): ActivityView[] {
  return currencyModes.map(mode => ({
    name: mode.name, accent: 'tranquilitic',
    banner: { path: `banners/${mode.id}-banner.png`, alt: `${mode.name} banner`, width: 1904, height: 640 },
    eyebrow: `Tranquilitic · ${mode.id === 'treasury' ? 'Prismatica' : 'Null-Prismatica'}`, lore: devourerHabitats[mode.id],
    facts: [`${mode.stages} stages`, `${mode.startingLevel}-${mode.maximumLevel}`, mode.id === 'treasury' ? 'Prismatica · Captures' : 'Prismatica · Null-Prismatica · Captures'],
    loot: { label: 'Currency rewards', items: mode.id === 'treasury' ? [{ id: 'fractalis' }] : [{ id: 'fractalis' }, { id: 'lycalis' }] },
    enter: infusionEnter(mode, account),
    calamity: mode.id,
  }));
}

function detail(view: ActivityView): Html {
  return `<div class="lk-play-detail">
    <article class="lk-panel lk-play-info">
      ${banner(view.banner, view.name)}
      <header class="lk-play-heading"><p class="lk-play-eyebrow">${text(view.eyebrow)}</p><h3 class="lk-play-name">${text(view.name)}</h3></header>
      <p class="lk-play-lore">${text(view.lore)}</p>
      ${statRow([stat({ label: 'Stages', value: text(view.facts[0]) }), stat({ label: 'Enemy levels', value: text(view.facts[1]) }), stat({ label: 'Drops', value: text(view.facts[2]) })], 'data-play-facts')}
      ${(view.notes ?? []).map(note => `<p class="lk-play-note">${text(note)}</p>`).join('')}
      ${kitItemShowcase(view.loot.items, view.loot.label)}
    </article>
    <aside class="lk-panel lk-play-enter" aria-label="Enter ${text(view.name)}"><h3 class="lk-panel-title">Enter</h3>${view.enter}</aside>
  </div>`;
}

/** Normal and Calamity as kit tabs; `bindActivityDifficulties` (calamity.ts) drives them. */
function difficulty(activity: CalamityActivityId, name: string, normal: Html, account: Account | null): Html {
  const prefix = `difficulty-${activity}`;
  return `<div class="lk-play-difficulty" data-activity-difficulty="${activity}">
    <div class="lk-seg" role="tablist" aria-label="${text(name)} difficulty">${(['normal', 'calamity'] as const).map(level =>
      `<button type="button" role="tab" id="${prefix}-${level}-tab" data-difficulty="${level}" aria-selected="${level === 'normal'}" aria-controls="${prefix}-${level}" tabindex="${level === 'normal' ? 0 : -1}">${level === 'normal' ? 'Normal' : 'Calamity'}</button>`).join('')}</div>
    <div role="tabpanel" id="${prefix}-normal" aria-labelledby="${prefix}-normal-tab" data-difficulty-panel="normal">${normal}</div>
    <div role="tabpanel" id="${prefix}-calamity" aria-labelledby="${prefix}-calamity-tab" data-difficulty-panel="calamity" hidden>${legacyEmbed(calamitySection(activity, account))}</div>
  </div>`;
}

const groupTitles: Record<KitCategory, string> = {
  adventure: 'Training', dungeons: 'Elemental material dungeons', infusion: 'Evolution infusion', currency: 'Currency farms',
};

function kitGroup(category: KitCategory, account: Account | null): Html {
  const views = category === 'adventure' ? [trainingView()] : category === 'dungeons' ? dungeonViews(account)
    : category === 'infusion' ? infusionViews(account) : currencyViews(account);
  const id = `gameplay-${category}`;
  const chosen = Math.min(selectedActivities.get(id) ?? 0, views.length - 1);
  const picker = views.length > 1 ? segmented({
    label: 'Choose activity', attrs: 'data-play-picker',
    options: views.map((view, index) => ({ label: text(view.name), attrs: `data-activity-choice="${index}"`, selected: index === chosen })),
  }) : '';
  return `<section class="lk-play-group" id="${id}" data-play-group aria-labelledby="${id}-title">
    <header class="lk-play-group-head"><h2 class="lk-section-title" id="${id}-title" tabindex="-1">${text(groupTitles[category])}</h2>${picker}</header>
    ${views.map((view, index) => `<div class="lk-play-activity" data-play-activity data-accent="${view.accent}"${index === chosen ? '' : ' hidden'}>${view.calamity
      ? difficulty(view.calamity, view.name, detail(view), account) : detail(view)}</div>`).join('')}
  </section>`;
}

export interface PlayScreenOptions {
  category: PlayCategory;
  /** True when the player has just opened Play (not a category switch or a refresh). */
  arrive?: boolean;
  eventAccess?: EventAccess;
}

function categoryContent(category: PlayCategory, account: Account | null, eventAccess?: EventAccess): Html {
  return isKitCategory(category)
    ? kitGroup(category, account)
    : legacyEmbed(`<div class="gameplay-hub ref-screen ref-play">${legacyPlayGroup(category as LegacyPlayCategory, account, eventAccess)}</div>`);
}

function playFrame(current: PlayCategory, content: Html, arrive: boolean | undefined, switched: boolean): Html {
  return screen({
    page: 'gameplay', title: 'Play', flavour: 'Every path out of the dark begins here.', arrive,
    actions: `${button({ label: 'Information', variant: 'quiet', attrs: 'data-information="gameplay-information" aria-haspopup="dialog"' })}${informationDialog('gameplay-information', 'Gameplay information', gameplayInformation())}`,
    body: `<div class="lk-play">${rail(current)}<div class="lk-play-main" data-menu-scroll="play-main"${switched ? ' data-arrive' : ''}>${content}</div></div>`,
  });
}

export function playScreen(account: Account | null = emptyAccount(), o: PlayScreenOptions = { category: 'story' }): Html {
  const switched = shownCategory !== null && shownCategory !== o.category && !o.arrive;
  shownCategory = o.category;
  return playFrame(o.category, categoryContent(o.category, account, o.eventAccess), o.arrive, switched);
}

/** One Play screen holding every category, for content checks that must see all of Play at once. Not used by the game. */
export function playScreenAllCategories(account: Account | null = emptyAccount(), eventAccess?: EventAccess): Html {
  return playFrame('story', activityCategories.map(([category]) => categoryContent(category, account, eventAccess)).join(''), false, false);
}

/**
 * Rail links change the category (hash, then a re-render); pickers switch the activity in place.
 * `rerender` redraws the menu for the new hash and must be synchronous.
 */
export function bindPlayNavigation(host: HTMLElement, rerender: () => void): void {
  const play = host.querySelector<HTMLElement>('.lk-play');
  if (!play) return;
  for (const group of Array.from(play.querySelectorAll<HTMLElement>('[data-play-group]'))) {
    group.querySelector('h2')?.setAttribute('tabindex', '-1');
    const choices = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-activity-choice]'));
    const cards = Array.from(group.querySelectorAll<HTMLElement>('[data-play-activity], .activity-card'));
    if (!choices.length) continue;
    if (choices.length !== cards.length) throw new Error('Activity choices do not match the registered cards.');
    const choose = (index: number, reveal: boolean): void => {
      if (!cards[index]) throw new Error('Selected activity is not registered.');
      cards.forEach((card, current) => { card.hidden = current !== index; });
      choices.forEach((choice, current) => { choice.setAttribute('aria-pressed', String(current === index)); });
      selectedActivities.set(group.id, index);
      if (reveal) {
        cards[index].removeAttribute('data-reveal');
        void cards[index].offsetWidth;
        cards[index].setAttribute('data-reveal', '');
      }
    };
    choices.forEach((choice, index) => {
      const card = cards[index];
      card.id ||= `${group.id}-detail-${index}`;
      choice.setAttribute('aria-controls', card.id);
      choice.addEventListener('click', () => { choose(index, true); });
    });
    choose(Math.min(selectedActivities.get(group.id) ?? 0, cards.length - 1), false);
  }
  play.querySelectorAll<HTMLAnchorElement>('[data-play-category]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    if (link.getAttribute('aria-current') === 'true') return;
    history.replaceState(null, '', link.hash);
    rerender();
    // Focus the new category's heading; a legacy group may hide its heading, so fall back to its rail link.
    const heading = host.querySelector<HTMLElement>('.lk-play-main [data-play-group] h2');
    const target = heading?.getClientRects().length ? heading : host.querySelector<HTMLElement>(`[data-play-category="${link.dataset.playCategory}"]`);
    target?.focus({ preventScroll: true });
  }));
}
