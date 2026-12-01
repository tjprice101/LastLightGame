import { characterName } from '../content/character-art';
import { getStarter } from '../content/starters';
import { radiantAttunement } from '../content/combat-kits';
import { grantRadiantDrop, personalChargeMaximum, personalChargeUnit, radiantChargeRules, radiantFlareCost, radiantSkillCost,
  readySkill } from '../game/combat-gauge';
import { radiantActionEfficiency, radiantFlareReady, radiantHasBorrowedSkill, radiantPendingActors, type RadiantCombatState,
  type RadiantCritical } from '../game/combat-engine';
import { radiantKits, radiantSkillAcceptsTarget, radiantSkillCosts, type RadiantKitId, type RadiantSkillSlot } from '../content/radiant-kits';
import { abilityIcon } from './ability-icon';
import { radiantSkillName, radiantSkillText, radiantFlareText } from './kit-text';
import { radiantBonusTags, radiantSignatureChips, radiantSignatureTags, radiantSignatureView, type RadiantSignatureView } from './battle-signatures';
import { RadiantSession } from '../online/battle-session';
import { type RadiantPlayerAction, type RadiantRunResponse, type FrozenRadiantRun, type RadiantTurnAction } from '../online/battle-run';
import { lusterSheen } from './luster';
import { compactPortrait } from './compact-portrait';
import { currencyIcon } from './currency-icon';
import { escapeDialogText as escape, gameConfirm } from './game-dialog';
import { motionAllowed } from '../ui-kit/motion';
import { applyBattleSpeed, battleSpeed, battleSpeeds } from './battle-speed';
import { radiantImpactFrames, radiantReadout, type RadiantImpactFrame, type RadiantReadout } from './battle-impact-frames';
// Shared battle-field layout and art sizing (arena grid, side formations, `--battle-art-base`, HUD bars). Loaded
// here, ahead of the Radiant sheets, in the cascade order they had while main.ts pulled them in through battle-view.
import './battle-cinematic.css';
import './battle-results.css';
import './battle-cutin.css';
import './battle-ui.css';
import './battle-focus.css';
import './battle-mono.css';
import './battle-screen.css';
import '../ui-kit/screens/battle.css';
import { radiantArenaArt, radiantEnemyArt, radiantAllyArt } from './battle-art';
import { radiantStatusSnapshot, radiantStatusRows, radiantShieldRows } from './battle-timed-status';
import { radiantConduitCallouts, type RadiantConduitCallout } from './battle-conduit-contribution';
import { bindArtworkLoading } from './artwork-loading';
import { radiantResultsMarkup, radiantEncounterLabel, radiantActivityTitle, radiantOutcome, celebrateRadiantResults, radiantResultIntro } from './battle-outcome';
import { radiantLeaderReference, radiantFlareNeedsTarget } from './battle-reference';
import { bindRadiantPortraitGestures, radiantGestureActor, type RadiantFanSlot } from './portrait-gesture';
import { characterChoreography } from './battle-effects';
import { formatStat } from '../content/combat';
import { lootArt, lootItems } from './battle-loot';
import { radiantFormation, radiantFormationStyle } from './battle-formation';
import { radiantBearerSize, radiantEnemySize } from './battle-scale';
import { radiantEnemyCutin, radiantFlareCutin } from './battle-cutin';
import './battle-cutin.css';
import { radiantBearerKits, radiantFlareName, radiantKitSkill } from '../content/combat-kits';
import { elementDamageMultiplier } from '../content/element-matchups';
import { beatPlan, elementTint, enemyBeatPlan, enemyScreenTools, hitProgress, screenTools, spectacleTier, staticImpactMs, tintCss,
  type FlashKind, type ScreenTools, type SpectacleBeats } from '../vfx/spectacle-timing';
import { chargingSpecial, enemyActionCue, type EnemyActionCue } from '../vfx/enemy-cues';

export { radiantActivityTitle };

/** Screen tools the view asks the effect layer to draw (D-483 R2). */
export interface RadiantScreenCue {
  flash?: FlashKind;
  dim?: { alpha: number; inMs: number; holdMs: number; outMs: number };
  /** Hit-stop: freeze effect clocks for this many ms (speed 1). */
  freeze?: number;
}
export interface RadiantBattleEffects {
  /** Wind-up and travel beats; resolves when the travel beat ends. */
  windup(action: RadiantPlayerAction, state: RadiantCombatState, beats?: SpectacleBeats): Promise<void>;
  /** `action` is the presented player action, or null for enemy-phase frames (no caster).
   * Resolves after this hit's slot in the impact beat; lingering particles are awaited through `idle`. */
  impact(frame: RadiantImpactFrame, action?: RadiantPlayerAction | null, state?: RadiantCombatState,
    beats?: SpectacleBeats, finisher?: boolean, hitIndex?: number, enemy?: EnemyActionCue | null): Promise<void>;
  /** D-491: an enemy action's telegraph and travel toward the struck bearers; resolves when travel ends. */
  enemyWindup?(cue: EnemyActionCue, targetIds: readonly string[], beats: SpectacleBeats): Promise<void>;
  /** D-490: light gathers onto the targets for `beats.gather` just before a Convergent Light finisher. */
  gather?(action: RadiantPlayerAction, state: RadiantCombatState, targetIds: readonly string[], beats: SpectacleBeats): Promise<void>;
  screen?(cue: RadiantScreenCue): void;
  /** D-494: a Conduit, Master or Leader callout appeared at this screen point (viewport px). */
  calloutPulse?(at: { x: number; y: number }, elementId: string | null): void;
  /** Resolves once every lingering effect has finished (the aftermath beat). */
  idle?(): Promise<void>;
  pause?(paused: boolean): void;
  cancel(): void;
  dispose?(): void;
}
/** D-490 combo plate handle: one per Convergent Light presentation. */
interface ComboPlate { hit(amount: number, final: boolean): void; settle(holdMs: number): Promise<void> }
/** One action's presentation; player actions overlap (Battle Flurry, D-472). */
interface ActivePresentation {
  index: number;
  done: Promise<void>;
  cancel(): void;
}
interface QueuedRadiantAction {
  kind: 'normal' | 'flare' | 'skill';
  bearerId: string;
  slot?: RadiantSkillSlot;
}
const fanSlots: readonly RadiantFanSlot[] = [1, 2, 'flare'];

/** Compact card name: the evolution title truncates first so the bearer's own name always stays visible. */
function radiantCardName(full: string): string {
  const split = full.lastIndexOf(', ');
  const title = split > 0 ? `<span class="radiant-name-title">${escape(full.slice(0, split + 1))}</span> ` : '';
  return `<strong title="${escape(full)}">${title}<span class="radiant-name-own">${escape(split > 0 ? full.slice(split + 2) : full)}</span></strong>`;
}

function affectedEnemyTarget(response: RadiantRunResponse, target: string | null): string | null {
  return target && response.events.some(event => 'targetId' in event && event.targetId === target) ? target : null;
}
/** D-491: one enemy action in an enemy phase: its cue, beats, tools and hit frames (one telegraph per action). */
interface EnemyActionPlan { cue: EnemyActionCue; beats: SpectacleBeats; tools: ScreenTools; frames: number[]; targets: string[] }
/** The enemy whose direct authored packet this frame shows, if any. */
function enemyActor(frame: RadiantImpactFrame): string | null {
  for (const event of frame.events)
    if ((event.type === 'damage' && event.origin === 'direct' || event.type === 'heal' || event.type === 'shield') &&
      event.source.kind === 'enemy') return event.source.enemyId;
  return null;
}
/** First frame of the enemy phase in a round-completing response: it waits for the whole flurry. */
function enemyPhaseFrame(frame: RadiantImpactFrame): boolean {
  return frame.events.some(event => event.type === 'round' ||
    'source' in event && event.source.kind === 'enemy' ||
    event.type === 'damage' && event.origin === 'periodic' ||
    event.type === 'status' && event.clockOnly);
}
type ImpactPacket = Extract<RadiantImpactFrame['events'][number], { type: 'damage' | 'heal' | 'shield' | 'status' }>;
/** Packets that show an impact (the same set the effect layer draws). */
function impactPacket(event: RadiantImpactFrame['events'][number]): event is ImpactPacket {
  return event.type === 'damage' && event.healthLoss + event.absorbed > 0 ||
    event.type === 'heal' && event.effective > 0 ||
    event.type === 'shield' && event.amount > 0 ||
    event.type === 'status' && !event.clockOnly && event.remaining > 0 && event.status !== 'weaken-removed';
}
/** Exact presentation amount: whole numbers grouped, fractional values unrounded beyond 2 places. */
function amountText(value: number): string {
  return Number.isInteger(value) ? value.toLocaleString('en-US') : formatStat(value);
}
const tierNames = { sparkling: 'Sparkling Convergent Light', glimmering: 'Glimmering Convergent Light',
  ultimate: 'Ultimate Convergence of Light' };
function centre(element: Element, random?: () => number): { x: number; y: number } {
  const box = element.getBoundingClientRect();
  const jitter = (size: number) => random ? (random() - .5) * size * .35 : 0;
  return { x: box.left + box.width / 2 + jitter(box.width), y: box.top + box.height / 2 + jitter(box.height) };
}
/** Deterministic presentation scatter keyed by the saved revision; never gameplay RNG. */
function presentationRandom(key: string): () => number {
  let seed = 2166136261;
  for (let index = 0; index < key.length; index++) seed = Math.imul(seed ^ key.charCodeAt(index), 16777619);
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
/** Saved-session battle surface. The caller owns exit routing and supplies
 * authored effects; no local authority, account funding or feature activation. */
export class RadiantBattleView {
  private displayed: RadiantReadout;
  private target: string | null;
  private disposed = false;
  private presenting = false;
  /** D-491: enemy phases currently playing; the pre-turn charging markers hide meanwhile. */
  private enemyPhasePlaying = 0;
  private skipped = false;
  private animations = new Set<Animation>();
  private effectsCleanup = new Set<() => void>();
  private selectionCleanup: (() => void) | null = null;
  private presentationError: string | null = null;
  private activeReceipt: RadiantRunResponse | null = null;
  private impactTarget: string | null = null;
  private presentationGeneration = 0;
  private activePresentations = new Set<ActivePresentation>();
  private presentationIndex = 0;
  /** Newest (action, frame) readout shown; an older overlapping frame never rewinds it. */
  private appliedFrame: [number, number] = [0, Number.MAX_SAFE_INTEGER];
  /** Bumped whenever effects are cancelled, so late mote landings cannot change the Haul. */
  private effectsEpoch = 0;
  private numberStacks = new Map<string, number>();
  private shownCharge = new Map<string, number>();
  /** Saved settle response whose materials pour before the results celebrate. */
  private settleLoot: RadiantRunResponse | null = null;
  private lootPouring = false;
  private actionQueue: QueuedRadiantAction[] = [];
  private queuedActionActors = new Set<string>();
  private actionQueueRunning = false;
  private statuses: ReturnType<typeof radiantStatusSnapshot>;
  private artworkCleanup!: () => void;
  private statusMarkup = new Map<string, string>();
  private shieldMarkup = new Map<string, string>();
  private resultKey: string | null = null;
  private resultCelebration: (() => void) | null = null;
  private celebratedKey: string | null = null;
  private leaderMarkup: string | null = null;
  private gestures: ReturnType<typeof bindRadiantPortraitGestures>;
  /** Signature counters shown so far (synced with the status snapshot at presentation boundaries). */
  private signatures: RadiantSignatureView;
  /** D-493 B3b: bonus tags already shown per bearer, so only newly granted ones play their sheen. */
  private bonusesShown = new Map<string, Set<string>>();
  private signatureMarkup = new Map<string, string>();
  /** The card whose Skill 1 / Skill 2 / Flare fan is open (D-479). */
  private openFan: string | null = null;
  /** Haul shown so far: follows presented frames, never ahead of what the player has seen. */
  private shownHaul = 0;
  private haulSheen: (() => void) | null = null;
  private settling: Promise<void> | null = null;
  /** Haul submitted by the last settle, kept on screen with the saved result. */
  private finalHaul: number | null = null;
  /** Hit-stop end (performance.now ms); WAAPI animations stay paused until then. */
  private hitStopUntil = 0;
  private hitStopTimer: number | null = null;
  constructor(private readonly host: HTMLElement, private readonly session: RadiantSession,
    private readonly openSettings: () => void, private readonly effects?: RadiantBattleEffects,
    private readonly onExit?: () => void) {
    const run = session.view().run;
    if (!run) throw new Error('A saved Radiant encounter is required.');
    this.shownHaul = session.view().haul;
    this.displayed = radiantReadout(run.state);
    this.statuses = radiantStatusSnapshot(run.state);
    this.signatures = radiantSignatureView(run.state);
    this.target = run.state.enemies.find(unit => unit.hp > 0)?.id ?? null;
    this.mount(run);
    this.gestures = bindRadiantPortraitGestures(host, {
      ready: id => {
        const gauge = this.session.view().run?.state.gauge;
        const member = gauge?.members.find(member => member.id === id);
        const button = this.host.querySelector<HTMLButtonElement>(`[data-radiant-actor="${id}"]`);
        const state = this.session.view().run?.state;
        const tier = member?.living && button && !button.disabled && state && !state.acted.includes(id) ? radiantFlareReady(state, id) : null;
        return tier ? tierNames[tier] : null;
      },
      cast: (id, slot) => { this.castFanSlot(id, slot); },
      open: id => { this.showFan(id, false); },
      close: () => { this.closeFan(false); },
      notice: text => { this.element<HTMLElement>('[data-radiant-gesture-status]').textContent = text; },
    });
    host.addEventListener('click', this.click);
    host.addEventListener('contextmenu', this.contextMenu);
    host.addEventListener('keydown', this.keyDown);
    document.addEventListener('pointerdown', this.outsideFan, true);
    window.addEventListener('last-light-motion-change', this.motion);
    window.addEventListener('last-light-battle-speed-change', this.speed);
    this.render();
  }
  private mount(run: FrozenRadiantRun): void {
    const allies = radiantFormation(run.state.bearers.length);
    const enemies = radiantFormation(run.enemies.length);
    const heading = radiantActivityTitle(run.anchor.activity);
    const leaderElement = getStarter(run.state.bearers[0].loadout.starter).elementId;
    // N9 (D-498): the battle wears the kit; the HUD follows the leader's element, each card and enemy its own.
    this.host.innerHTML = `<section class="radiant-battle lk-battle" data-accent="${leaderElement}" aria-label=""${escape(heading.title)} battle">
      <div class="radiant-battle-layout">
      <section class="radiant-field" aria-label="Battlefield">
        <div class="radiant-arena">${radiantArenaArt(run.anchor.activity)}</div>
        <div class="radiant-hud">
          <div class="radiant-hud-title"><h2><small class="radiant-eyebrow">${escape(heading.eyebrow)}</small> ${escape(heading.title)}</h2>
            <span class="radiant-hud-progress"><span data-radiant-progress>${radiantEncounterLabel(run)}</span> · <span data-radiant-round></span></span>
            <span class="radiant-haul" data-radiant-haul title="Prismatica gathered this encounter. It is saved when the encounter ends; leaving early forfeits it.">
              <span class="radiant-haul-label">Haul</span> <span class="radiant-haul-icon" aria-hidden="true">${currencyIcon('fractalis')}</span><strong class="radiant-haul-amount" data-radiant-haul-amount>0</strong> <span>Prismatica</span>
              <span class="radiant-haul-state" data-radiant-haul-state></span></span></div>
          <div class="radiant-hud-tools"><button type="button" class="radiant-speed lk-battle-tool" data-radiant-speed title="Battle speed">1x</button>
          <button type="button" class="lk-battle-tool" data-radiant-skip aria-label="Skip presentation" title="Skip presentation" disabled><svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M4 5v14l11-7zM17 5h3v14h-3z"/></svg></button>
          <button type="button" class="lk-battle-tool" data-radiant-settings aria-label="Settings"><span aria-hidden="true">⚙</span></button>
          ${this.onExit ? '<button type="button" class="lk-battle-tool" data-radiant-leave aria-label="Exit battle, keeping saved rewards">Exit</button>' : ''}</div>
        </div>
        <div class="radiant-allies" aria-label="Allied field formation">${run.state.bearers.map((unit, index) =>
          `<div class="radiant-field-ally" data-radiant-field-unit="${escape(unit.loadout.id)}"
            style="${radiantFormationStyle(allies[index], index, true, radiantBearerSize(unit.loadout.form), allies.length)}">
            <div class="radiant-unit-motion" data-radiant-art="${escape(unit.loadout.id)}">
              <div class="radiant-unit-idle">${radiantAllyArt(unit.loadout)}</div>
            </div><span>${escape(getStarter(unit.loadout.starter).name)}</span>
          </div>`).join('')}</div>
      <div class="radiant-enemies" aria-label="Enemy targets">${run.enemies.map((enemy, index) =>
        `<button type="button" class="radiant-enemy" data-radiant-target="${escape(enemy.id)}"
          data-radiant-field-unit="${escape(enemy.id)}" aria-pressed="false"
          aria-label="Target ${escape(enemy.name)}, level ${enemy.level}"
          style="${radiantFormationStyle(enemies[index], index, false, radiantEnemySize(enemy.identity), enemies.length)}">
          <div class="radiant-unit-motion" data-radiant-art="${escape(enemy.id)}"><div class="radiant-unit-idle">${radiantEnemyArt(enemy)}</div></div>
          <span class="radiant-charging" data-radiant-charging="${escape(enemy.id)}" data-element="${escape(enemy.elementId)}" aria-hidden="true" hidden>
            <span class="radiant-charging-ring"></span><span class="radiant-charging-tag"></span></span>
        </button>`).join('')}</div>
      </section>
      <div class="lk-battle-dock">
      <div class="radiant-enemy-banner">
        <div class="radiant-target-strip" role="region" aria-label="Selected enemy">
          ${run.enemies.map(enemy => `<div class="radiant-target-detail" data-radiant-target-detail="${escape(enemy.id)}" data-accent="${escape(enemy.elementId)}" tabindex="0" hidden>
            <div class="radiant-target-name"><strong>${escape(enemy.name)}</strong><span>Lv.${enemy.level}</span></div>
            <p class="radiant-charging-detail" data-radiant-charging-detail="${escape(enemy.id)}" hidden></p>
            ${this.healthMarkup(enemy.id)}</div>`).join('')}
          <p data-radiant-no-target hidden>No enemy target remains.</p>
        </div>
      </div>
      <div class="radiant-squad" role="group" aria-label="Squad portrait controls" tabindex="0"
        style="--squad-size:${run.state.bearers.length};--squad-columns:${Math.min(3, run.state.bearers.length)};--squad-phone-columns:${Math.min(2, run.state.bearers.length)}">${run.state.bearers.map((unit, index) => {
        const member = unit.loadout, starter = getStarter(member.starter);
        return `<article class="radiant-member" data-radiant-card data-radiant-unit="${escape(member.id)}" data-element="${starter.elementId}" data-accent="${starter.elementId}">
          ${this.fanMarkup(member)}
          <span class="radiant-card-burst" aria-hidden="true"></span>
          <span class="radiant-card-hint" aria-hidden="true"></span>
          <button type="button" class="radiant-face" data-radiant-actor="${escape(member.id)}"
            aria-describedby="radiant-gesture-help" aria-label="${escape(characterName(member.starter, member.form))} · Normal Attack; hold, right click or press D for Skill 1, Skill 2 and Convergent Light">
            ${compactPortrait(starter, member.form)}<span class="radiant-visually-hidden">${index ? `Member ${index + 1}` : 'Leader'}</span></button>
          <div class="radiant-member-head">${radiantCardName(characterName(member.starter, member.form))}
            <span class="radiant-identity">Lv.${member.level} · ${escape(radiantAttunement(member).replace(/^./, letter => letter.toUpperCase()))}</span></div>
          ${this.healthMarkup(member.id, true)}
          <div class="radiant-member-charge">
          <div class="radiant-charge-layers" data-radiant-energy="${escape(member.id)}" aria-label="Personal charge">
            ${[1, ...(member.form >= 4 ? [2] : [])].map(layer =>
              `<meter class="radiant-visually-hidden" data-radiant-charge="${escape(member.id)}" data-layer="${layer}" min="0" max="${run.state.gauge.members[index].baseCost}" aria-label="Convergent Light Luminosity ${layer}"></meter>`).join('')}
            <span class="radiant-energy-track" aria-hidden="true">${[1, ...(member.form >= 4 ? [2] : [])].map(layer =>
              `<span class="radiant-energy-liquid" data-energy-layer="${layer}"></span>`).join('')}${([1, 2] as const).map(slot =>
              `<span class="radiant-energy-tick" data-energy-tick="${slot}" style="--tick:${radiantSkillCosts[slot] / run.state.gauge.members[index].baseCost * 100}%"></span>`).join('')}</span>
          </div>
          <span class="radiant-visually-hidden" data-radiant-charge-text="${escape(member.id)}"></span>
          </div>
          <div class="radiant-signature-chips" data-radiant-signatures="${escape(member.id)}" aria-label="Signature counters"></div>
          <div class="radiant-member-foot radiant-visually-hidden"><span data-radiant-readiness="${escape(member.id)}"></span>
          <dl class="radiant-frozen-stats" aria-label="Combat stats">${Object.entries(unit.stats).filter(([stat]) => stat !== 'hp').map(([stat, value]) =>
            `<div><dt><span aria-hidden="true">${escape(stat.slice(0, 3).toUpperCase())}</span><span class="radiant-visually-hidden">${escape(stat[0].toUpperCase() + stat.slice(1))}</span></dt><dd>${formatStat(value)}</dd></div>`).join('')}</dl></div>
        </article>`;
      }).join('')}</div>
      <div class="radiant-battle-footer">
      <p id="radiant-gesture-help">Tap a card to attack · Hold or right click for skills · Swipe up for Convergent Light.
        <span class="radiant-visually-hidden">Hold a card, then release on Skill 1, Skill 2 or Convergent Light; releasing in place keeps the choices open for a tap. Keyboard: Enter attacks, D or the context-menu key opens the skills (arrows move, Enter casts, Escape closes), F or Up Arrow releases ready Convergent Light.</span></p>
      <p class="radiant-visually-hidden" data-radiant-gesture-status role="status" aria-live="polite"></p>
      <div class="radiant-actions"><button type="button" class="radiant-end-turn lk-button" data-variant="primary" data-radiant-end-turn
        aria-keyshortcuts="E" title="End Turn: members who have not acted skip this round (E)">End Turn</button>
        <button type="button" class="lk-button" data-variant="secondary" data-radiant-retry hidden>Retry pending request</button>
        <button type="button" class="lk-button" data-variant="secondary" data-radiant-results-show hidden>View saved results</button></div>
      <p class="radiant-visually-hidden" data-radiant-status role="status" aria-live="polite"></p>
      <p data-radiant-error role="alert"></p>
      <details class="radiant-team-reference"><summary>Battle reference</summary><div class="lk-battle-reference">
        <div data-radiant-leader-reference></div>
        <div class="radiant-member-references">${run.state.bearers.map(unit => `<section data-radiant-member-reference="${escape(unit.loadout.id)}">
          <h3>${escape(characterName(unit.loadout.starter, unit.loadout.form))}</h3>
          <ul class="radiant-shield-layers" data-radiant-layers></ul><ul class="radiant-status-list" data-radiant-effects></ul>
          <p data-radiant-no-effects>No active effects.</p></section>`).join('')}</div>
        <p>Tap members in any order: each action resolves at once on this device. End Turn skips members who have not acted; the enemy phase follows once every living member has acted.
        Prismatica gathered during the encounter fills the Haul, which is saved with your rewards when the encounter ends (victory or defeat). Leaving mid-encounter forfeits that encounter’s unsaved Haul; rewards saved from earlier encounters are kept.</p>
        <p>Normal Attack and Defense each use this member’s action for the round. Hits can land critical hits (see Critical Hit in the glossary).
        A damaging Normal hit generates ${radiantChargeRules.normal} Luminosity for its attacker and a separate 1 for each other living same-element ally.
        Surviving each direct incoming hit on Health or Shields grants ${radiantChargeRules.incomingAttack} Luminosity to the recipient only.
        Personal capacity is 100, or 200 from form 4. Convergent Light, defeats, Defense, new rounds, generated and periodic damage grant no base personal Luminosity.</p>
        <p>Convergent Light uses 4 Sparkling, 8 Glimmering or 12 Ultimate hits, with at least 1 damage per hit.
        Rank 1–5 is Sparkling; rank 6–10 is Glimmering and requires Evo.4; rank 11–20 is Ultimate and requires Evo.6. Each rank after Rank 1 increases effect magnitudes by 1%. Infernic is weak to Oceanic, Oceanic to Botanic, Botanic to Atmospheric, and Atmospheric to Infernic.
        Advantage deals ×1.5 damage; disadvantage ×0.75. Tranquilitic and Chaotic deal ×1.5 to each other; other matchups are neutral.</p>
        <p>Normal Attack uses 100% effective Attack against one selected living enemy.
        Direct damage is rounded once: Attack × Attack/(Attack + effective enemy Defense) × action coefficient × output modifiers, minimum 1.
        Burn/periodic and generated packets follow their authored rules, not this guaranteed direct-damage formula.
        Defense halves direct enemy damage until the next round, with strongest reduction and gear enhancements; combined multiplier floor 20%.
        Shields absorb in creation order before HP.</p>
        <p>Defeated members are not replaced or promoted. Convergent Light ranks are individually saved for each Element-Bearer.</p>
      </div></details>
      </div></div></div>
      <div data-radiant-results hidden></div>
    </section>`;
    this.artworkCleanup = bindArtworkLoading(this.host);
  }
  private healthMarkup(id: string, compact = false): string {
    return `<div class="radiant-health" data-radiant-health="${escape(id)}"><meter class="radiant-visually-hidden" min="0" aria-label="HP"></meter>
      <span class="lk-battle-bar" aria-hidden="true"><i></i></span>
      <span data-hp></span><span data-shield></span>${compact ? '' : `<ul class="radiant-shield-layers" data-radiant-layers></ul>
      <ul class="radiant-status-list" data-radiant-effects></ul>`}</div>`;
  }
  private element<T extends Element>(selector: string): T {
    const result = this.host.querySelector<T>(selector);
    if (!result) throw new Error('Radiant battle surface is incomplete.');
    return result;
  }
  private click = (event: MouseEvent): void => {
    if (this.disposed || !(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button') ?? radiantGestureActor(event.target, this.host);
    if (!button || !this.host.contains(button) || button.disabled) return;
    if (button.hasAttribute('data-radiant-settings')) { this.session.setSettings(true); this.render(); this.openSettings(); return; }
    if (button.hasAttribute('data-radiant-skip')) { this.skip(); return; }
    if (button.hasAttribute('data-radiant-speed')) { this.cycleSpeed(); return; }
    if (button.hasAttribute('data-radiant-end-turn')) { this.endTurn(); return; }
    if (button.hasAttribute('data-radiant-leave')) { void this.confirmExit().catch(error => this.report(error)); return; }
    if (button.hasAttribute('data-radiant-result-dismiss') || button.hasAttribute('data-radiant-results-show')) {
      if (button.hasAttribute('data-radiant-result-dismiss')) { this.resultCelebration?.(); this.resultCelebration = null; }
      this.session.dismissResults(button.hasAttribute('data-radiant-result-dismiss')); this.render();
      if (button.hasAttribute('data-radiant-result-dismiss')) this.element<HTMLElement>('[data-radiant-results-show]').focus();
      else this.element<HTMLElement>('[data-radiant-result-heading]').focus();
      return;
    }
    const transition = button.dataset.radiantTransition;
    if (transition === 'continue' || transition === 'retry' || transition === 'exit') {
      void this.transition(transition).catch(error => this.report(error)); return;
    }
    if (button.dataset.radiantSkill && button.dataset.radiantSkillActor) {
      const slot = button.dataset.radiantSkill;
      this.castFanSlot(button.dataset.radiantSkillActor, slot === 'flare' ? 'flare' : slot === '2' ? 2 : 1); return;
    }
    if (button.dataset.radiantActor) {
      if (this.gestures.consumeClick(button)) return;
      const run = this.session.view().run;
      // D-493 B4 (G12): a bearer holding a borrowed skill can only use Skill 1 or Skill 2, so a tap opens its fan.
      if (run && radiantHasBorrowedSkill(run.state, button.dataset.radiantActor)) { this.showFan(button.dataset.radiantActor, true); return; }
      this.closeFan(false);
      this.enqueueAction('normal', button.dataset.radiantActor); return;
    }
    if (button.dataset.radiantTarget) {
      this.target = button.dataset.radiantTarget; this.render(); this.selection(button); return;
    }
    if (button.hasAttribute('data-radiant-retry')) {
      void this.retry().catch(error => this.report(error)); return;
    }
  };
  /** Right click (or the context-menu key) on an actionable card saves that member's Defense. */
  private contextMenu = (event: MouseEvent): void => {
    if (this.disposed || !(event.target instanceof Element)) return;
    const actor = radiantGestureActor(event.target, this.host);
    if (!actor) return;
    event.preventDefault();
    this.gestures?.cancel();
    if (actor.disabled || !actor.dataset.radiantActor) return;
    // D-473 removed Defend; right click opens the Skill 1 / Skill 2 / Flare fan (D-479).
    this.showFan(actor.dataset.radiantActor, true);
  };
  /** A press outside the open fan closes it (the press itself still acts normally). */
  private outsideFan = (event: PointerEvent): void => {
    if (!this.openFan || !(event.target instanceof Element)) return;
    const card = this.host.querySelector(`[data-radiant-card][data-radiant-unit="${this.openFan}"]`);
    if (card?.contains(event.target)) return;
    this.closeFan(false);
  };
  private fanMarkup(member: RadiantCombatState['bearers'][number]['loadout']): string {
    const id = escape(member.id), kit = member.starter as RadiantKitId;
    const choice = (slot: RadiantFanSlot) => {
      const name = radiantSkillName(member.starter, slot);
      const text = slot === 'flare' ? radiantFlareText(member.starter, 'ultimate') : radiantSkillText(member.starter, slot);
      const icon = abilityIcon(member.starter, slot === 'flare' ? 'ultimate' : slot === 1 ? 'skill1' : 'skill2');
      return `<button type="button" class="radiant-skill-choice" data-radiant-skill="${slot}" data-radiant-skill-actor="${id}"
        title="${escape(`${name}: ${text}`)}">${icon}<span class="radiant-skill-label"><small>${slot === 'flare' ? 'Convergent Light' : `Skill ${slot}`}</small><strong>${escape(name)}</strong></span>
        <span class="radiant-skill-cost" data-radiant-skill-cost></span><span class="radiant-visually-hidden" data-radiant-skill-text>${escape(text)}</span></button>`;
    };
    if (!Object.hasOwn(radiantKits, kit)) return '';
    return `<div class="radiant-skill-fan" data-radiant-fan="${id}" role="group" aria-label="${escape(characterName(member.starter, member.form))} skills" hidden>
      ${fanSlots.map(choice).join('')}</div>`;
  }
  /** Opens one card's fan (closing any other); focus moves into it for keyboard and right-click opens. */
  private showFan(id: string, focus: boolean): void {
    const run = this.session.view().run;
    const actor = this.host.querySelector<HTMLButtonElement>(`[data-radiant-actor="${id}"]`);
    if (!run || !actor || actor.disabled) return;
    if (this.openFan && this.openFan !== id) this.closeFan(false);
    const fan = this.host.querySelector<HTMLElement>(`[data-radiant-fan="${id}"]`);
    if (!fan) return;
    this.openFan = id;
    fan.hidden = false;
    fan.closest('.radiant-member')?.classList.add('has-fan');
    this.renderFan(run, id);
    if (motionAllowed() && fan.animate) {
      const track = (animation: Animation): void => {
        this.animations.add(animation);
        void animation.finished.catch(() => {}).finally(() => this.animations.delete(animation));
      };
      track(fan.animate([{ opacity: 0, transform: 'translateY(8px) scale(.94)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 160, easing: 'cubic-bezier(.2,.8,.2,1)' }));
      // Option bloom: each choice rises in turn, finite and pointer-transparent to timing.
      Array.from(fan.querySelectorAll<HTMLElement>('[data-radiant-skill]')).forEach((choice, index) => {
        if (choice.animate) track(choice.animate([{ opacity: 0, transform: 'translateY(10px) scale(.9)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 220, delay: 40 + index * 45, easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'backwards' }));
      });
    }
    if (focus) fan.querySelector<HTMLButtonElement>('[data-radiant-skill]:not([aria-disabled="true"])')?.focus()
      ?? fan.querySelector<HTMLButtonElement>('[data-radiant-skill]')?.focus();
  }
  private closeFan(returnFocus: boolean): void {
    const id = this.openFan;
    if (!id) return;
    this.openFan = null;
    const fan = this.host.querySelector<HTMLElement>(`[data-radiant-fan="${id}"]`);
    const hadFocus = !!fan?.contains(document.activeElement);
    if (fan) { fan.hidden = true; fan.closest('.radiant-member')?.classList.remove('has-fan'); }
    if (returnFocus || hadFocus) this.host.querySelector<HTMLButtonElement>(`[data-radiant-actor="${id}"]`)?.focus();
  }
  /** Cost, readiness and Flare tier for one card's fan, from the device-run state. */
  private renderFan(run: FrozenRadiantRun, id: string): void {
    const fan = this.host.querySelector<HTMLElement>(`[data-radiant-fan="${id}"]`);
    const member = run.state.gauge.members.find(entry => entry.id === id);
    if (!fan || !member) return;
    for (const choice of Array.from(fan.querySelectorAll<HTMLButtonElement>('[data-radiant-skill]'))) {
      const slot = choice.dataset.radiantSkill;
      let ready: boolean, cost: string;
      if (slot === 'flare' && run.state.acted.includes(id)) {
        // D-493 B4 (G12): a borrowed skill is Skill 1 or Skill 2 only.
        ready = false;
        cost = 'Skill 1 or 2 only';
      } else if (slot === 'flare') {
        const tier = radiantFlareReady(run.state, id);
        ready = tier !== null;
        cost = tier ? tierNames[tier] : `${radiantFlareCost(member, (member.flareEfficiency ?? 0) + radiantActionEfficiency(run.state, id, 'flare'))}`;
      } else {
        const skillSlot = slot === '2' ? 2 : 1, efficiency = radiantActionEfficiency(run.state, id, skillSlot);
        ready = readySkill(run.state.gauge, id, skillSlot, efficiency);
        cost = `${radiantSkillCost(skillSlot, efficiency)}`;
      }
      choice.setAttribute('aria-disabled', String(!ready));
      choice.classList.toggle('is-ready', ready);
      if (slot === 'flare') { const tier = ready ? radiantFlareReady(run.state, id) : null; if (tier) choice.dataset.readyTier = tier; else delete choice.dataset.readyTier; }
      choice.querySelector<HTMLElement>('[data-radiant-skill-cost]')!.textContent = cost;
    }
  }
  /** Casts a fan choice: unaffordable choices only explain the cost and never reach the engine. */
  private castFanSlot(id: string, slot: RadiantFanSlot): void {
    const run = this.session.view().run;
    const status = this.element<HTMLElement>('[data-radiant-gesture-status]');
    if (!run) return;
    if (slot === 'flare') {
      if (run.state.acted.includes(id)) { status.textContent = 'A borrowed skill is Skill 1 or Skill 2; no action spent.'; return; }
      if (!radiantFlareReady(run.state, id)) { status.textContent = 'Convergent Light is not ready; no action spent.'; return; }
      this.closeFan(false);
      this.enqueueAction('flare', id); return;
    }
    const efficiency = radiantActionEfficiency(run.state, id, slot);
    if (!readySkill(run.state.gauge, id, slot, efficiency)) {
      status.textContent = `Skill ${slot} needs ${radiantSkillCost(slot, efficiency)} Luminosity; no action spent.`; return;
    }
    this.closeFan(false);
    this.enqueueAction('skill', id, slot);
  }
  private keyDown = (event: KeyboardEvent): void => {
    if (this.disposed || event.altKey || event.ctrlKey || event.metaKey || !(event.target instanceof HTMLElement)) return;
    const results = this.element<HTMLElement>('[data-radiant-results]');
    if (!results.hidden) {
      const intro = results.querySelector<HTMLElement>('.radiant-result-intro');
      if (intro && (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault(); event.stopPropagation(); intro.click(); return;
      }
      if (event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation();
        this.element<HTMLButtonElement>('[data-radiant-result-dismiss]').click();
      } else if (event.key === 'Tab') {
        const controls = Array.from(results.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || !controls.some(control => control === document.activeElement))) {
          event.preventDefault(); last?.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !results.contains(document.activeElement))) {
          event.preventDefault(); first?.focus();
        }
      }
      return;
    }
    if (event.key.toLowerCase() === 'e' && !event.shiftKey && !(event.target instanceof HTMLInputElement)) {
      const end = this.host.querySelector<HTMLButtonElement>('[data-radiant-end-turn]');
      if (end && !end.disabled) { event.preventDefault(); this.endTurn(); }
      return;
    }
    const fan = event.target.closest<HTMLElement>('[data-radiant-fan]');
    if (fan) {
      const choices = Array.from(fan.querySelectorAll<HTMLButtonElement>('[data-radiant-skill]'));
      const at = choices.indexOf(event.target as HTMLButtonElement);
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this.closeFan(true); return; }
      const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
      if (step && at >= 0) { event.preventDefault(); choices[(at + step + choices.length) % choices.length].focus(); }
      return;
    }
    const id = event.target.dataset.radiantActor;
    if (!id || event.target.hasAttribute('disabled')) return;
    const key = event.key.toLowerCase();
    if (key === 'd' && !event.shiftKey) { event.preventDefault(); this.showFan(id, true); return; }
    const kind = key === 'f' || event.key === 'ArrowUp' ? 'flare' : null;
    if (!kind) return;
    event.preventDefault();
    this.closeFan(false);
    this.enqueueAction(kind, id);
  };
  private selection(button: HTMLElement): void {
    this.selectionCleanup?.(); this.selectionCleanup = null;
    const art = button.querySelector<HTMLElement>('.radiant-unit-idle');
    if (!motionAllowed() || !art?.animate) return;
    const animation = art.animate([
      { transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-6px) scale(1.04)', offset: .4 },
      { transform: 'translateY(0) scale(1)' },
    ], { duration: 260, easing: 'cubic-bezier(.3,.7,.3,1)' });
    this.selectionCleanup = () => animation.cancel();
  }
  private report(error: unknown): void {
    if (this.disposed) return;
    this.presentationError = error instanceof Error ? error.message : 'Battle presentation failed; the saved outcome is retained.';
    this.element<HTMLElement>('[data-radiant-error]').textContent = this.presentationError;
  }
  render(): void {
    if (this.disposed) return;
    const view = this.session.view(), run = view.run, saved = view.saved.run;
    if (!run || !saved) { this.host.setAttribute('aria-busy', 'false'); return; }
    this.syncTarget(run);
    const interactionBlocked = view.settingsOpen || view.entrancePending;
    // The next round opens only after the enemy phase has been presented.
    const roundPending = this.displayed.round !== run.state.round;
    const actionUnavailable = interactionBlocked || run.quit || run.state.phase !== 'player' || roundPending;
    const operationBlocked = view.busy || !!view.pending || !!view.preparationPending || !!view.presentation ||
      !!view.preparationPresentation;
    const blocked = actionUnavailable || operationBlocked && !this.actionQueueRunning;
    if (blocked) this.gestures?.cancel();
    this.host.setAttribute('aria-busy', String(view.busy || view.entrancePending));
    this.element<HTMLElement>('.radiant-battle').classList.toggle('is-settings-open', view.settingsOpen);
    const frozen = view.settingsOpen || this.hitStopUntil > performance.now();
    for (const animation of this.animations) {
      if (frozen) animation.pause();
      else if (animation.playState === 'paused') animation.play();
    }
    this.effects?.pause?.(view.settingsOpen);
    for (const unit of Array.from(this.host.querySelectorAll<HTMLElement>('[data-radiant-health]'))) {
      const value = this.displayed.units[unit.dataset.radiantHealth!];
      const meter = unit.querySelector<HTMLMeterElement>('meter')!;
      meter.max = value.maximum; meter.value = value.hp;
      // The drawn bar (N9) reads the same exact fraction; the band only picks its colour.
      const fraction = value.maximum > 0 ? Math.min(1, Math.max(0, value.hp / value.maximum)) : 0;
      unit.style.setProperty('--hp', String(fraction));
      unit.dataset.hpBand = fraction <= .25 ? 'low' : fraction <= .5 ? 'mid' : 'high';
      unit.querySelector<HTMLElement>('[data-hp]')!.textContent = `HP ${value.hp} / ${value.maximum}`;
      unit.querySelector<HTMLElement>('[data-shield]')!.textContent = `Shield ${value.shield}`;
      unit.querySelector<HTMLElement>('[data-shield]')!.hidden = value.shield === 0;
      const id = unit.dataset.radiantHealth!;
      const effectHost = this.host.querySelector<HTMLElement>(`[data-radiant-member-reference="${id}"]`) ?? unit;
      const layers = effectHost.querySelector<HTMLElement>('[data-radiant-layers]')!;
      const shieldMarkup = radiantShieldRows(value.hp > 0 ? value.layers : [], run);
      if (this.shieldMarkup.get(id) !== shieldMarkup) {
        layers.innerHTML = shieldMarkup; this.shieldMarkup.set(id, shieldMarkup);
      }
      const statuses = effectHost.querySelector<HTMLElement>('[data-radiant-effects]')!;
      const statusMarkup = radiantStatusRows(value.hp > 0 ? this.statuses[unit.dataset.radiantHealth!] : [], run) +
        (value.hp > 0 && run.enemies.some(enemy => enemy.id === id) ? radiantSignatureTags(this.signatures.holders[id] ?? []) : '');
      if (this.statusMarkup.get(id) !== statusMarkup) {
        statuses.innerHTML = statusMarkup; this.statusMarkup.set(id, statusMarkup);
      }
      const noEffects = effectHost.querySelector<HTMLElement>('[data-radiant-no-effects]');
      if (noEffects) noEffects.hidden = !!(shieldMarkup || statusMarkup);
    }
    for (const button of Array.from(this.host.querySelectorAll<HTMLButtonElement>('[data-radiant-actor]'))) {
      const id = button.dataset.radiantActor!;
      const savedMember = run.state.bearers.find(member => member.loadout.id === id);
      const borrowed = radiantHasBorrowedSkill(run.state, id), acted = run.state.acted.includes(id) && !borrowed;
      button.disabled = blocked || this.queuedActionActors.has(id) || !savedMember || savedMember.hp === 0 || acted;
      button.closest('.radiant-member')!.classList.toggle('is-defeated', !savedMember || savedMember.hp === 0);
      button.closest('.radiant-member')!.classList.toggle('has-acted', acted);
      button.closest('.radiant-member')!.classList.toggle('has-borrowed', borrowed);
      const tier = savedMember && savedMember.hp > 0 && !borrowed ? radiantFlareReady(run.state, id) : null;
      if (this.openFan === id) { if (button.disabled) this.closeFan(false); else this.renderFan(run, id); }
      const bonuses = this.signatures.bonuses[id] ?? [], seen = this.bonusesShown.get(id) ?? new Set<string>();
      const fresh = new Set(bonuses.filter(text => !seen.has(text)));
      this.bonusesShown.set(id, new Set(bonuses));
      const chips = this.displayed.units[id]?.hp > 0
        ? radiantSignatureChips(this.signatures.owners[id] ?? []) + radiantSignatureTags(this.signatures.holders[id] ?? []) +
          radiantBonusTags(bonuses, fresh) : '';
      if (this.signatureMarkup.get(id) !== chips) {
        const host = this.element<HTMLElement>(`[data-radiant-signatures="${id}"]`);
        host.innerHTML = chips; host.hidden = !chips; this.signatureMarkup.set(id, chips);
      }
      button.dataset.readyTier = !button.disabled && tier ? tier : '';
      button.closest<HTMLElement>('.radiant-member')!.dataset.readyTier = button.dataset.readyTier;
      this.element<HTMLElement>(`[data-radiant-readiness="${id}"]`).textContent =
        !savedMember || savedMember.hp === 0 ? 'Defeated' : borrowed
          ? radiantPendingActors(run.state).includes(id) ? 'Borrowed skill ready' : 'Borrowed skill · needs Luminosity'
          : acted ? 'Acted this round' : tier ? `${tierNames[tier]} ready` : 'Convergent Light charging';
    }
    for (const unit of Array.from(this.host.querySelectorAll<HTMLElement>('[data-radiant-field-unit]'))) {
      const id = unit.dataset.radiantFieldUnit!;
      unit.classList.toggle('is-defeated', this.displayed.units[id].hp === 0);
    }
    for (const button of Array.from(this.host.querySelectorAll<HTMLButtonElement>('[data-radiant-target]'))) {
      const id = button.dataset.radiantTarget!;
      button.disabled = blocked || !run.state.enemies.some(enemy => enemy.id === id && enemy.hp > 0);
      button.setAttribute('aria-pressed', String(id === this.target));
      this.renderCharging(run, button, id);
    }
    const impactTarget = this.presenting && this.impactTarget !== this.target ? this.impactTarget : null;
    const displayedTarget = impactTarget ?? this.target;
    for (const detail of Array.from(this.host.querySelectorAll<HTMLElement>('[data-radiant-target-detail]'))) {
      const id = detail.dataset.radiantTargetDetail;
      detail.hidden = id !== displayedTarget;
    }
    this.element<HTMLElement>('[data-radiant-no-target]').hidden = this.target !== null || impactTarget !== null;
    for (const member of this.displayed.gauge.members) {
      const energy = this.element<HTMLElement>(`[data-radiant-energy="${member.id}"]`);
      energy.classList.toggle('is-flowing', member.charge > 0 && this.displayed.units[member.id].hp > 0);
      energy.classList.toggle('has-second-layer', member.charge > member.baseCost);
      for (const meter of Array.from(energy.querySelectorAll<HTMLMeterElement>('[data-radiant-charge]'))) {
        meter.value = Math.min(member.baseCost, Math.max(0, member.charge - (Number(meter.dataset.layer) - 1) * member.baseCost));
        const liquid = energy.querySelector<HTMLElement>(`[data-energy-layer="${meter.dataset.layer}"]`)!;
        liquid.style.width = `${meter.value / member.baseCost * 100}%`;
        liquid.classList.toggle('has-charge', meter.value > 0);
      }
      this.element<HTMLElement>(`[data-radiant-charge-text="${member.id}"]`).textContent =
        `${member.charge} / ${personalChargeMaximum(member)} Luminosity`;
      const shown = this.shownCharge.get(member.id);
      if (shown !== undefined && member.charge > shown && this.displayed.units[member.id].hp > 0) this.surge(energy);
      this.shownCharge.set(member.id, member.charge);
    }
    this.element<HTMLElement>('[data-radiant-round]').textContent = `Round ${this.displayed.round}`;
    const endTurn = this.element<HTMLButtonElement>('[data-radiant-end-turn]');
    endTurn.disabled = blocked || this.actionQueue.length > 0;
    // D-493 B4 (G12): End Turn gives up unused borrowed skills.
    const forfeit = run.state.phase === 'player' && !!run.state.borrowed?.length;
    const endLabel = forfeit ? 'End Turn · forfeit borrowed skills' : 'End Turn';
    if (endTurn.textContent !== endLabel) endTurn.textContent = endLabel;
    endTurn.hidden = run.state.phase === 'victory' || run.state.phase === 'defeat' || run.quit;
    this.renderHaul(view.busy && view.settleDue, view.settleDue && !view.busy && !!view.pending);
    const leader = this.element<HTMLElement>('[data-radiant-leader-reference]');
    const leaderMarkup = radiantLeaderReference(run.state, this.displayed.units[run.state.bearers[0].loadout.id].hp > 0);
    if (this.leaderMarkup !== leaderMarkup) { leader.innerHTML = leaderMarkup; this.leaderMarkup = leaderMarkup; }
    this.element<HTMLButtonElement>('[data-radiant-retry]').hidden = !view.pending || view.busy;
    this.element<HTMLButtonElement>('[data-radiant-skip]').disabled = !(this.presenting || this.lootPouring) || view.settingsOpen;
    this.renderSpeed();
    const resultBlocked = operationBlocked || interactionBlocked || this.actionQueueRunning || this.presenting || this.lootPouring;
    // Results follow the saved (settled) run only: rewards are celebrated after the authority save.
    const terminal = saved.quit || saved.state.phase === 'victory' || saved.state.phase === 'defeat';
    const leave = this.host.querySelector<HTMLButtonElement>('[data-radiant-leave]');
    if (leave) { leave.disabled = resultBlocked && !view.settleDue || view.busy; leave.hidden = terminal; }
    const results = this.element<HTMLElement>('[data-radiant-results]');
    if (terminal && !resultBlocked) {
      const key = `${saved.id}:${saved.encounter}:${view.saved.revision}`;
      if (this.resultKey !== key) { results.innerHTML = radiantResultsMarkup(saved, !!this.onExit); this.resultKey = key; }
    }
    const wasHidden = results.hidden;
    results.hidden = !terminal || resultBlocked || view.resultsDismissed;
    this.element<HTMLElement>('.radiant-battle-layout').inert = !results.hidden;
    if (wasHidden && !results.hidden) this.element<HTMLElement>('[data-radiant-result-heading]').focus({ preventScroll: true });
    this.element<HTMLButtonElement>('[data-radiant-results-show]').hidden = !terminal || resultBlocked || !view.resultsDismissed;
    for (const button of Array.from(results.querySelectorAll<HTMLButtonElement>('button'))) button.disabled = resultBlocked;
    this.element<HTMLElement>('[data-radiant-error]').textContent = view.error?.message ?? this.presentationError ?? '';
    this.element<HTMLElement>('[data-radiant-status]').textContent = view.busy && view.settleDue ? 'Saving encounter…' :
      view.busy || this.presenting ? '' :
      saved.state.phase === 'victory' ? 'Victory · rewards saved.' :
      saved.state.phase === 'defeat' ? 'Defeat · Haul and earned rewards saved.' : '';
  }
  private targetHaul(): number {
    const view = this.session.view();
    return view.settleDue || view.run?.state.phase === 'player' ? view.haul : this.finalHaul ?? this.shownHaul;
  }
  /** Exact Haul count; a finite sheen marks each gain, static under Reduce motion. */
  private renderHaul(saving: boolean, unsaved: boolean): void {
    const amount = this.element<HTMLElement>('[data-radiant-haul-amount]');
    const text = this.shownHaul.toLocaleString('en-US');
    if (amount.textContent !== text) {
      const gained = Number(amount.textContent?.replace(/,/g, '') ?? 0) < this.shownHaul;
      amount.textContent = text;
      if (gained && motionAllowed()) { this.haulSheen?.(); this.haulSheen = lusterSheen(amount, 600); }
    }
    const saved = this.session.view().saved.run;
    const settled = !!saved && (saved.state.phase === 'victory' || saved.state.phase === 'defeat');
    this.element<HTMLElement>('[data-radiant-haul-state]').textContent =
      saving ? 'Saving…' : unsaved ? 'Not saved yet' : settled && this.shownHaul > 0 ? 'Saved' : '';
  }
  async finishEntrance(): Promise<void> {
    this.skipped = false;
    await this.animate(this.element('.radiant-squad'), [{ opacity: .3, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], 500);
    if (!this.disposed) {
      this.session.finishEntrance(); this.render();
      // A resumed log may already have finished the encounter on this device.
      if (this.session.view().settleDue) void this.settleEncounter();
    }
  }
  /** Saves the finished device-run encounter through one authority replay (D-471). */
  private settleEncounter(): Promise<void> {
    if (this.settling) return this.settling;
    this.settling = (async () => {
      try {
        this.finalHaul = this.session.view().haul;
        const response = await this.session.settle();
        this.finishSettle(response);
      } catch (error) {
        this.report(error);
        // A rejected replay saved nothing; the session restarted play from the saved start.
        const view = this.session.view();
        if (!view.pending && !view.settleDue && view.run && view.run.state.phase === 'player') await this.remount(view.run);
      } finally {
        this.settling = null;
        this.render();
      }
    })();
    return this.settling;
  }
  private finishSettle(response: RadiantRunResponse): void {
    if (this.disposed) return;
    const receipt = this.session.view().presentation;
    if (receipt?.response.revision === response.revision) this.session.finishPresentation(receipt.requestId);
    this.settleLoot = response;
    if (!this.presenting) {
      this.displayed = radiantReadout(response.run.state);
      this.statuses = radiantStatusSnapshot(response.run.state); this.signatures = radiantSignatureView(response.run.state);
      this.appliedFrame = [this.presentationIndex, Number.MAX_SAFE_INTEGER];
      this.render();
      void this.revealSavedResult();
    } else this.render();
  }
  private syncTarget(run: FrozenRadiantRun): void {
    if (!this.target || !run.state.enemies.some(enemy => enemy.id === this.target && enemy.hp > 0))
      this.target = run.state.enemies.find(enemy => enemy.hp > 0)?.id ?? null;
  }
  async act(kind: 'normal' | 'flare' | 'skill', bearerId?: string, slot: RadiantSkillSlot = 1): Promise<void> {
    this.presentationError = null;
    this.element<HTMLElement>('[data-radiant-gesture-status]').textContent = '';
    const before = this.session.view().run;
    if (!before) throw new Error('A saved encounter is required.');
    // Programmatic callers may omit the member; every card action passes its own.
    const actor = bearerId ?? radiantPendingActors(before.state)[0] ?? before.state.bearers[0].loadout.id;
    const member = before.state.bearers.find(unit => unit.loadout.id === actor)!;
    const tier = member.hp > 0 ? radiantFlareReady(before.state, actor) : null;
    const focusedTarget = this.target;
    const skill = radiantKitSkill(member.loadout, slot === 2 ? 2 : 1);
    const action: RadiantPlayerAction =
      kind === 'normal' ? { type: kind, bearerId: actor, targetId: focusedTarget ?? '' } :
      kind === 'skill' ? { type: kind, bearerId: actor, slot,
        ...(skill && radiantSkillAcceptsTarget(skill) && focusedTarget ? { targetId: focusedTarget } : {}) } :
      { type: kind, bearerId: actor, ...(tier && radiantFlareNeedsTarget(member.loadout, tier)
        ? { targetId: focusedTarget ?? '' } : {}) };
    try {
      // Resolved instantly on the device; presentation follows without waiting for the network.
      const turn = this.session.act(action);
      this.cardFeedback(action.bearerId, kind === 'flare' ? 'flare' : 'strike');
      const presentation = this.queuePresentation(turn.before, turn.response, action,
        affectedEnemyTarget(turn.response, focusedTarget), false);
      if (this.session.view().settleDue) void this.settleEncounter();
      if (this.actionQueueRunning) void presentation.catch(error => this.report(error));
      else await presentation;
    }
    finally { this.render(); }
  }
  /** End Turn: members who have not acted skip this round and the enemy phase plays. */
  endTurn(): void {
    if (this.disposed || this.actionQueue.length || this.actionQueueRunning) return;
    const button = this.host.querySelector<HTMLButtonElement>('[data-radiant-end-turn]');
    if (!button || button.disabled) return;
    this.presentationError = null;
    try {
      const turn = this.session.act({ type: 'end-turn' });
      void this.queuePresentation(turn.before, turn.response, { type: 'end-turn' }, null, false)
        .catch(error => this.report(error));
      if (this.session.view().settleDue) void this.settleEncounter();
    } catch (error) { this.report(error); }
    finally { this.render(); }
  }
  private enqueueAction(kind: QueuedRadiantAction['kind'], bearerId: string | undefined, slot?: RadiantSkillSlot): void {
    if (!bearerId || this.disposed || this.queuedActionActors.has(bearerId)) return;
    const view = this.session.view(), run = view.run;
    // Taps are accepted while earlier actions are still being presented (flurry); the next
    // round opens only once the enemy phase has been shown.
    if (!run || view.settingsOpen || view.entrancePending || run.quit || run.state.phase !== 'player' ||
      this.displayed.round !== run.state.round || view.preparationPending || view.preparationPresentation ||
      !this.actionQueueRunning && (view.busy || view.pending || view.presentation)) return;
    const member = run.state.bearers.find(unit => unit.loadout.id === bearerId);
    if (!member || member.hp <= 0 || run.state.acted.includes(bearerId) && !radiantHasBorrowedSkill(run.state, bearerId)) return;
    if (kind !== 'skill' && run.state.acted.includes(bearerId)) {
      this.element<HTMLElement>('[data-radiant-gesture-status]').textContent = 'A borrowed skill is Skill 1 or Skill 2; no action spent.';
      return;
    }
    if (kind === 'flare' && !radiantFlareReady(run.state, bearerId)) {
      this.element<HTMLElement>('[data-radiant-gesture-status]').textContent = 'Convergent Light is not ready.';
      return;
    }
    if (kind === 'skill' && (!slot || !readySkill(run.state.gauge, bearerId, slot, radiantActionEfficiency(run.state, bearerId, slot)))) {
      this.element<HTMLElement>('[data-radiant-gesture-status]').textContent = 'Not enough Luminosity for that skill; no action spent.';
      return;
    }
    if (!run.state.enemies.some(enemy => enemy.hp > 0)) return;
    this.queuedActionActors.add(bearerId);
    this.actionQueue.push({ kind, bearerId, slot });
    this.gestures.cancel();
    this.render();
    void this.drainActionQueue();
  }
  private async drainActionQueue(): Promise<void> {
    if (this.actionQueueRunning || this.disposed) return;
    this.actionQueueRunning = true;
    this.render();
    try {
      while (this.actionQueue.length && !this.disposed) {
        const queued = this.actionQueue.shift()!;
        const run = this.session.view().run;
        if (!run || run.quit || run.state.phase !== 'player' || this.session.view().settingsOpen) {
          this.actionQueue.length = 0;
          break;
        }
        const member = run.state.bearers.find(unit => unit.loadout.id === queued.bearerId);
        if (!member || member.hp <= 0 || run.state.acted.includes(queued.bearerId) &&
          !(queued.kind === 'skill' && radiantHasBorrowedSkill(run.state, queued.bearerId))) {
          this.report(new Error(`${member?.loadout.starter ?? 'Squad member'} could not take the queued action.`));
          this.queuedActionActors.delete(queued.bearerId);
          continue;
        }
        try {
          await this.act(queued.kind, queued.bearerId, queued.slot);
        } catch (error) {
          this.actionQueue.length = 0;
          this.report(error);
          break;
        } finally {
          this.queuedActionActors.delete(queued.bearerId);
          this.render();
        }
      }
    } finally {
      this.actionQueueRunning = false;
      this.queuedActionActors.clear();
      this.render();
    }
  }
  async retry(): Promise<void> {
    this.presentationError = null;
    const before = this.session.view().run, request = this.session.view().pending;
    if (!before || !request) throw new Error('An unresolved battle request is required.');
    if (request.operation.kind === 'settle') {
      this.settling = (async () => {
        try { this.finalHaul ??= this.session.view().haul; this.finishSettle(await this.session.retryPending()); }
        finally { this.settling = null; this.render(); }
      })();
      this.render();
      return this.settling;
    }
    const pending = this.session.retryPending(); this.render();
    try {
      const response = await pending;
      if (request.operation.kind === 'continue' || request.operation.kind === 'retry' || request.operation.kind === 'exit')
        await this.finishTransition(request.operation.kind, response);
      else throw new Error('Unsupported pending battle transition.');
    }
    finally { this.render(); }
  }
  async transition(kind: 'continue' | 'retry' | 'exit'): Promise<void> {
    if (kind === 'exit' && !this.onExit) throw new Error('Saved battle exit routing is unavailable.');
    const view = this.session.view(), run = view.saved.run;
    if (!run || this.presenting || view.settingsOpen || view.entrancePending ||
      kind !== 'exit' && !(run.quit || run.state.phase === 'victory' || run.state.phase === 'defeat'))
      throw new Error('Finish the saved battle presentation before leaving this encounter.');
    this.presentationError = null;
    const pending = this.session.perform({ kind }); this.render();
    try { await this.finishTransition(kind, await pending); }
    finally { this.render(); }
  }
  private queuePresentation(before: RadiantCombatState, response: RadiantRunResponse,
    action: RadiantTurnAction, focusedTarget: string | null, saved = true): Promise<void> {
    if (saved) {
      const receipt = this.session.view().presentation;
      if (!receipt || receipt.response.revision !== response.revision)
        throw new Error('Saved action presentation receipt is missing.');
      this.session.finishPresentation(receipt.requestId);
    }
    this.skipped = false;
    this.presenting = true;
    // Player actions start at once and overlap; an enemy phase waits for every earlier one.
    const index = ++this.presentationIndex;
    const earlier = [...this.activePresentations].map(entry => entry.done);
    const generation = this.presentationGeneration;
    let cancel!: () => void;
    const cancelled = new Promise<false>(resolve => { cancel = () => resolve(false); });
    const entry: ActivePresentation = { index, cancel, done: Promise.resolve() };
    this.activePresentations.add(entry);
    const run = (async () => {
      let failure: unknown = null, completed = false;
      try {
        completed = await Promise.race([this.present(structuredClone(before), structuredClone(response),
          structuredClone(action), focusedTarget, index, earlier).then(() => true), cancelled]);
      } catch (error) { failure = error ?? new Error('Battle presentation failed.'); }
      this.activePresentations.delete(entry);
      if (this.disposed) return;
      if (failure !== null || completed && generation === this.presentationGeneration) this.settle(response, index);
      else if (!this.activePresentations.size) { this.presenting = false; this.activeReceipt = null; this.render(); }
      if (failure !== null) { this.report(failure); throw failure; }
    })();
    entry.done = run.catch(() => {});
    this.render();
    return run;
  }
  private async confirmExit(): Promise<void> {
    this.session.setSettings(true); this.render();
    let confirmed: boolean;
    try {
      const haul = this.session.view().haul;
      confirmed = await gameConfirm(haul > 0
        ? `Leave this encounter? Its unsaved Haul of ${haul.toLocaleString('en-US')} Prismatica is forfeited. Rewards saved from earlier encounters are kept. The current run will end.`
        : 'Leave this encounter? Rewards saved from earlier encounters are kept. The current run will end.',
      { title: 'Exit battle', confirmLabel: haul > 0 ? 'Exit · Forfeit Haul' : 'Exit · Keep saved rewards' });
    } finally { if (!this.disposed) { this.session.setSettings(false); this.render(); } }
    if (confirmed && !this.disposed) await this.transition('exit');
  }
  private async finishTransition(kind: 'continue' | 'retry' | 'exit', response: RadiantRunResponse): Promise<void> {
    if (this.disposed) return;
    const receipt = this.session.view().presentation;
    if (!receipt) throw new Error('Saved transition receipt is missing.');
    this.session.finishPresentation(receipt.requestId);
    if (kind === 'exit') {
      this.dispose();
      try { this.onExit!(); }
      catch (error) {
        console.error('Saved Radiant exit routing failed.', error);
        const notice = this.host.ownerDocument.createElement('p'); notice.setAttribute('role', 'alert');
        notice.textContent = 'Encounter exited and rewards retained, but the destination could not open.';
        this.host.append(notice);
        throw error;
      }
      return;
    }
    await this.remount(response.run);
  }
  /** Rebuilds the battle surface for a new or restarted encounter attempt. */
  private async remount(run: FrozenRadiantRun): Promise<void> {
    this.gestures.cancel(); this.cancelEffects(); this.artworkCleanup(); this.resultCelebration?.(); this.resultCelebration = null;
    this.displayed = radiantReadout(run.state); this.statuses = radiantStatusSnapshot(run.state); this.signatures = radiantSignatureView(run.state);
    this.statusMarkup.clear(); this.shieldMarkup.clear(); this.signatureMarkup.clear(); this.openFan = null; this.resultKey = null; this.leaderMarkup = null;
    this.target = run.state.enemies.find(unit => unit.hp > 0)?.id ?? null;
    this.impactTarget = null; this.finalHaul = null; this.shownHaul = this.session.view().haul;
    this.shownCharge.clear(); this.settleLoot = null; this.lootPouring = false;
    this.appliedFrame = [this.presentationIndex, Number.MAX_SAFE_INTEGER];
    this.mount(run); this.render();
    await this.finishEntrance();
    const first = run.state.bearers.find(unit => unit.hp > 0)?.loadout.id ?? run.state.bearers[0].loadout.id;
    if (!this.disposed) this.element<HTMLElement>(`[data-radiant-actor="${first}"]`).focus();
  }
  private async present(before: RadiantCombatState, response: RadiantRunResponse, action: RadiantTurnAction,
    focusedTarget: string | null, index: number, earlier: Promise<void>[]): Promise<void> {
    if (this.disposed) return;
    const generation = this.presentationGeneration;
    const current = () => !this.disposed && !this.skipped && generation === this.presentationGeneration;
    const restoreScroll = this.revealBattlefield();
    this.presenting = true; this.skipped = false; this.activeReceipt = response; this.impactTarget = focusedTarget; this.render();
    const player = action.type === 'end-turn' ? null : action;
    let enemyPhaseCounted = false;
    try {
      const frames = radiantImpactFrames(before, response.run.state, response.events);
      if (restoreScroll) {
        await this.nextPresentationFrame();
        if (!current()) return;
      }
      // D-483 R2: four beats per player action, timed by tier; the impact beat is split across its hits.
      const enemyStart = frames.findIndex(enemyPhaseFrame);
      const hitFrames = frames.slice(0, enemyStart < 0 ? frames.length : enemyStart).flatMap((frame, frameIndex) =>
        frame.events.some(impactPacket) ? [frameIndex] : []);
      // The finisher is the last damaging hit (later frames may only add buffs or statuses).
      const strikeFrames = hitFrames.filter(frameIndex => frames[frameIndex].events.some(event =>
        event.type === 'damage' && event.healthLoss + event.absorbed > 0));
      const finisherFrame = strikeFrames.at(-1) ?? hitFrames.at(-1);
      const tier = player ? spectacleTier(player) : null;
      const flareTier = player?.type === 'flare' ? radiantFlareReady(before, player.bearerId) : null;
      const finisherAt = finisherFrame === undefined ? undefined : hitFrames.indexOf(finisherFrame);
      const beats = tier ? beatPlan(tier, flareTier, hitFrames.length, finisherAt) : null;
      const tools = tier ? screenTools(tier, flareTier) : null;
      // D-491: each enemy action in the enemy phase gets one telegraph, tiered beats and per-hit screen tools.
      const enemyPlans = this.enemyPlans(frames, enemyStart, before, response.run);
      const struckActions = new Set<EnemyActionPlan>();
      // D-490 combo: the Convergent Light's own damaging hits, counted and totalled as they land.
      const flareDamage = (frame: RadiantImpactFrame) => frame.events.reduce((sum, event) => sum +
        (player && event.type === 'damage' && event.source.kind === 'flare' && event.source.bearerId === player.bearerId
          ? event.healthLoss + event.absorbed : 0), 0);
      const comboFrames = tier === 'flare' ? strikeFrames.filter(frameIndex => flareDamage(frames[frameIndex]) > 0) : [];
      const comboShown = comboFrames.length >= 2;
      let combo: ComboPlate | null = null;
      const fx: Promise<void>[] = [], failures: unknown[] = [], played = new Set<number>();
      const track = (effect: Promise<void>) => { fx.push(effect.catch(error => { failures.push(error); })); };
      if (motionAllowed() && player && beats && tools) {
        if (tools.dim) {
          this.effects?.screen?.({ dim: { alpha: tools.dim, inMs: beats.windup * .5,
            holdMs: beats.windup * .5 + beats.travel + beats.impact, outMs: beats.aftermath } });
          track(this.zoomField(tools.zoom, beats));
        }
        track(this.skillCallout(player, before));
        track(this.lunge(player, before, beats));
        await Promise.all([
          this.effects ? this.effects.windup(player, structuredClone(before), beats) :
            this.animate(this.element(`[data-radiant-art="${player.bearerId}"]`),
              [{ filter: 'brightness(1)' }, { filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }], beats.windup + beats.travel),
          this.flareCutin(player, before, beats.windup + beats.travel),
        ]);
      }
      let shaken = false, enemyPhase = false;
      for (const [frameIndex, frame] of frames.entries()) {
        if (!current()) break;
        if (!enemyPhase && enemyPhaseFrame(frame)) {
          enemyPhase = true;
          // The enemy phase plays once the whole flurry and its drops have settled.
          await Promise.all([...earlier, ...fx]);
          if (!current()) break;
          this.enemyPhasePlaying++; enemyPhaseCounted = true; this.render(); // The charging markers clear as the phase starts.
        }
        const enemyHit = enemyPlans.get(frameIndex);
        if (enemyHit && enemyHit.hitIndex === 0 && motionAllowed()) {
          await this.enemyTelegraph(enemyHit.plan, track);
          if (!current()) break;
        }
        if (motionAllowed() && player && beats && beats.gather > 0 && tier === 'flare' && frameIndex === finisherFrame) {
          // D-490: light gathers onto the targets, then the finisher lands.
          const targets = [...new Set(frame.events.filter(impactPacket).map(event => event.targetId))];
          await (this.effects?.gather ? this.effects.gather(player, structuredClone(before), targets, beats) : this.pause(beats.gather));
          if (!current()) break;
        }
        const previous = frameIndex ? frames[frameIndex - 1].readout : radiantReadout(before);
        if (this.newer(index, frameIndex)) {
          this.displayed = structuredClone(frame.readout); this.statuses = structuredClone(frame.statuses);
        }
        // With motion, Prismatica reaches the Haul when its motes land.
        if (!motionAllowed()) this.shownHaul += frame.events.reduce((sum, event) => sum + (event.type === 'currency' ? event.amount : 0), 0);
        this.render();
        const random = presentationRandom(`${response.revision}:${index}:${frameIndex}`);
        if (!motionAllowed()) {
          // R6: one static element ring and the number per impact, 200 ms or less.
          if (enemyHit?.hitIndex === 0) this.staticEnemyCallout(enemyHit.plan.cue);
          this.staticImpact(frame, before, random);
          this.staticConduitCallouts(frame);
          if (comboShown && frameIndex === comboFrames.at(-1)) this.staticComboTotal(comboFrames.length,
            comboFrames.reduce((sum, index) => sum + flareDamage(frames[index]), 0));
          continue;
        }
        const hit = frame.events.some(event => event.type === 'damage' && event.healthLoss + event.absorbed > 0);
        const playerHit = !enemyPhase && !!beats && hitFrames.includes(frameIndex);
        const finisher = playerHit && tier === 'flare' && frameIndex === finisherFrame;
        const hitIndex = playerHit ? hitFrames.indexOf(frameIndex) : -1;
        if (playerHit && hit && tools) {
          // Screen tools land on the first hit; a Convergent Light saves its heaviest for the finisher.
          const first = frameIndex === strikeFrames[0];
          if (tier !== 'flare' ? first : finisher) {
            this.hitStop(tools.hitStop);
            if (tools.flash !== 'none') this.effects?.screen?.({ flash: tools.flash });
            track(this.shakeField(tools.shake));
          } else if (tier === 'flare' && beats) track(this.shakeField(1 + 2 * hitProgress(beats, hitIndex))); // D-490 shake ramp
        } else if (finisher && tools) this.effects?.screen?.({ flash: 'soft' }); // A support Convergent Light: soft, no hit-stop.
        if (comboShown && beats && comboFrames.includes(frameIndex)) {
          combo ??= this.comboPlate(comboFrames.length);
          const final = frameIndex === comboFrames.at(-1);
          combo.hit(flareDamage(frame), final);
          if (final) track(combo.settle(beats.aftermath));
        }
        track(this.chargeOrbs(frame, previous, random));
        track(this.haulMotes(frame, random));
        track(this.damageNumbers(frame, before, random, tier === 'flare' && playerHit));
        track(this.conduitCallouts(frame));
        track(this.rescueBursts(frame));
        for (const event of frame.events) if (event.type === 'defeated')
          track(this.lootDrops(response, played, event.targetId, random));
        if (playerHit && beats) {
          // The recoil and particles overlap the next hit; only this hit's slot is awaited.
          track(this.fieldImpact(frame));
          if (this.effects) await this.effects.impact(structuredClone(frame), player, structuredClone(before), beats, finisher, hitIndex);
          else { track(this.impact(frame)); await this.pause(beats.slots[hitIndex] ?? beats.hitInterval); }
          continue;
        }
        const defeat = frame.events.some(event => event.type === 'defeated');
        if (enemyHit) {
          // D-491: the action's first damaging hit carries its hit-stop, soft flash and full shake;
          // later hits of a volley shake at half strength. A defeat still lands a medium shake.
          const { plan, hitIndex } = enemyHit;
          if (hit && !struckActions.has(plan)) {
            struckActions.add(plan);
            this.hitStop(plan.tools.hitStop);
            if (plan.tools.flash !== 'none') this.effects?.screen?.({ flash: plan.tools.flash });
            track(this.shakeField(defeat ? Math.max(7, plan.tools.shake) : plan.tools.shake));
          } else if (hit) track(this.shakeField(defeat ? 7 : Math.max(1, plan.tools.shake / 2)));
          track(this.fieldImpact(frame));
          if (this.effects) await this.effects.impact(structuredClone(frame), null, structuredClone(before), plan.beats, false, hitIndex, plan.cue);
          else { track(this.impact(frame)); await this.pause(plan.beats.slots[hitIndex] ?? plan.beats.hitInterval); }
          if (hitIndex === plan.frames.length - 1 && current()) await this.pause(plan.beats.aftermath);
          continue;
        }
        if (!shaken && hit && defeat) { shaken = true; track(this.shakeField(7)); }
        await Promise.all([this.fieldImpact(frame), this.effects
          ? this.effects.impact(structuredClone(frame), enemyPhase ? null : player, structuredClone(before)) : this.impact(frame)]);
      }
      // Aftermath beat: lingering particles finish before the action counts as settled.
      if (motionAllowed() && current() && this.effects?.idle) track(this.effects.idle());
      if (motionAllowed() && current()) {
        track(this.lootDrops(response, played, null, presentationRandom(`${response.revision}:${index}:end`)));
        await Promise.all(fx);
        if (failures.length) throw failures[0];
      }
    } catch (error) {
      if (this.disposed || generation !== this.presentationGeneration) return;
      throw error;
    } finally {
      restoreScroll?.();
      if (enemyPhaseCounted) this.enemyPhasePlaying = Math.max(0, this.enemyPhasePlaying - 1);
    }
  }
  /** Marks the newest shown (action, frame); false if an overlapping newer frame is already shown. */
  private newer(index: number, frame: number): boolean {
    const [shownIndex, shownFrame] = this.appliedFrame;
    if (index < shownIndex || index === shownIndex && frame <= shownFrame) return false;
    this.appliedFrame = [index, frame];
    return true;
  }
  private settle(response: RadiantRunResponse, index = this.presentationIndex): void {
    const view = this.session.view();
    const idle = this.activePresentations.size === 0;
    if (idle) {
      // Once nothing else is presenting, show the live run (the saved run after a settle) exactly.
      const shown = view.run ?? response.run;
      this.displayed = radiantReadout(shown.state);
      this.statuses = radiantStatusSnapshot(shown.state); this.signatures = radiantSignatureView(shown.state);
      this.appliedFrame = [this.presentationIndex, Number.MAX_SAFE_INTEGER];
      this.shownHaul = this.targetHaul();
      this.activeReceipt = null; this.impactTarget = null;
    } else if (this.newer(index, Number.MAX_SAFE_INTEGER)) {
      this.displayed = radiantReadout(response.run.state);
      this.statuses = radiantStatusSnapshot(response.run.state); this.signatures = radiantSignatureView(response.run.state);
    }
    this.presenting = !idle;
    this.presentationError = null;
    const receipt = view.presentation;
    if (receipt?.response.revision === response.revision) this.session.finishPresentation(receipt.requestId);
    const latest = this.session.view().run;
    if (latest) this.syncTarget(latest);
    this.render();
    if (idle) void this.revealSavedResult();
  }
  /** After the authority save only: the saved materials pour from the defeated enemies,
   * then the results celebrate. Skippable; static (no pour) under Reduce motion. */
  private async revealSavedResult(): Promise<void> {
    const loot = this.settleLoot, saved = this.session.view().saved.run;
    const terminal = !!saved && (saved.quit || saved.state.phase === 'victory' || saved.state.phase === 'defeat');
    if (loot && terminal && !this.lootPouring && !this.disposed) {
      this.settleLoot = null;
      if (motionAllowed() && loot.rewards.some(reward => reward.kind === 'reward')) {
        this.lootPouring = true; this.skipped = false; this.render();
        try { await this.lootDrops(loot, new Set(), null, presentationRandom(`${loot.revision}:settle`)); }
        catch (error) { this.report(error); }
        finally { this.lootPouring = false; }
        if (this.disposed) return;
        this.render();
      }
    }
    if (!this.disposed) this.focusTerminalResult();
  }
  private focusTerminalResult(): void {
    const run = this.session.view().saved.run;
    const results = this.element<HTMLElement>('[data-radiant-results]');
    if (run && !results.hidden) {
      const heading = this.element<HTMLElement>('[data-radiant-result-heading]');
      heading.focus();
      // Once per saved result, and only after a live presentation settles: never on
      // dismiss/reopen, Settings close or a restored terminal checkpoint.
      const sheet = results.querySelector<HTMLElement>('.radiant-results');
      if (sheet && this.resultKey && this.celebratedKey !== this.resultKey) {
        this.celebratedKey = this.resultKey;
        this.resultCelebration?.();
        const outcome = radiantOutcome(run);
        let celebration: (() => void) | null = null;
        const stopIntro = radiantResultIntro(results, outcome, () => { celebration = celebrateRadiantResults(sheet, outcome); });
        this.resultCelebration = () => { stopIntro(); celebration?.(); };
      }
    }
  }
  skip(): void {
    if (this.lootPouring) { this.cancelEffects(); return; }
    if (!this.presenting) return;
    this.skipped = true; this.presentationGeneration++; this.cancelEffects();
    for (const entry of [...this.activePresentations]) entry.cancel();
    this.activePresentations.clear();
    const view = this.session.view(), latest = view.run;
    if (latest) {
      this.displayed = radiantReadout(latest.state);
      this.statuses = radiantStatusSnapshot(latest.state); this.signatures = radiantSignatureView(latest.state);
      this.appliedFrame = [this.presentationIndex, Number.MAX_SAFE_INTEGER];
      this.shownHaul = this.targetHaul();
      this.presenting = false; this.activeReceipt = null; this.impactTarget = null; this.presentationError = null;
      this.syncTarget(latest);
      // Skip goes straight to the saved results: no material pour.
      this.settleLoot = null;
      this.render();
      void this.revealSavedResult();
    }
  }
  private motion = (): void => { if (!motionAllowed()) this.skip(); };
  /** Immediate, finite card acknowledgement of an accepted input; the saved
   * action's field VFX follow separately. Static under Reduce motion. */
  private cardFeedback(id: string, kind: 'strike' | 'flare'): void {
    if (this.disposed || !motionAllowed()) return;
    const card = this.host.querySelector<HTMLElement>(`[data-radiant-card][data-radiant-unit="${id}"]`);
    const burst = card?.querySelector<HTMLElement>('.radiant-card-burst');
    if (!card?.animate || !burst) return;
    const run = (target: HTMLElement, frames: Keyframe[], duration: number) => {
      const animation = target.animate(frames, { duration, easing: 'cubic-bezier(.2,.8,.2,1)' });
      animation.playbackRate = battleSpeed(); this.animations.add(animation);
      void animation.finished.catch(() => {}).finally(() => this.animations.delete(animation));
    };
    if (kind === 'strike') {
      run(card, [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(2px) scale(.965)', offset: .3 },
        { transform: 'translateY(-4px) scale(1.015)', offset: .65 }, { transform: 'translateY(0) scale(1)' }], 360);
      run(burst, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: .75, transform: 'scale(1)', offset: .35 },
        { opacity: 0, transform: 'scale(1.25)' }], 420);
    } else {
      run(card, [{ transform: 'translateY(-18px) scale(1.02)', filter: 'brightness(1.6) saturate(1.3)' },
        { transform: 'translateY(-30px) scale(1.05)', filter: 'brightness(2) saturate(1.5)', offset: .25 },
        { transform: 'translateY(4px) scale(.99)', filter: 'brightness(1.15)', offset: .7 },
        { transform: 'translateY(0) scale(1)', filter: 'none' }], 760);
      run(burst, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.1)', offset: .25 },
        { opacity: 0, transform: 'scale(1.7) translateY(-30%)' }], 820);
    }
  }
  /** D-491 E4 pre-turn warning: an enemy whose Overdrive or boss special fires in this round's enemy phase
   * shows a charging marker (never a target). Hidden while an enemy phase plays and once the enemy falls. */
  private renderCharging(run: FrozenRadiantRun, button: HTMLElement, id: string): void {
    const marker = button.querySelector<HTMLElement>('[data-radiant-charging]');
    const detail = this.host.querySelector<HTMLElement>(`[data-radiant-charging-detail="${id}"]`);
    const enemy = run.enemies.find(entry => entry.id === id);
    const charging = enemy && run.state.phase === 'player' && !run.quit && !this.enemyPhasePlaying &&
      (this.displayed.units[id]?.hp ?? 0) > 0 ? chargingSpecial(enemy, this.displayed.round) : null;
    const base = enemy ? `Target ${enemy.name}, level ${enemy.level}` : button.getAttribute('aria-label') ?? '';
    const label = charging ? `${base}. ${charging.label}` : base;
    if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
    if (marker) {
      marker.hidden = !charging;
      marker.dataset.tier = charging?.tier ?? '';
      const tag = marker.querySelector<HTMLElement>('.radiant-charging-tag');
      if (tag && tag.textContent !== (charging?.tag ?? '')) tag.textContent = charging?.tag ?? '';
    }
    if (detail) {
      detail.hidden = !charging;
      const text = charging ? `${charging.label}.` : '';
      if (detail.textContent !== text) detail.textContent = text;
    }
  }
  /** D-491 enemy actions in this response's enemy phase, keyed by their hit frames. Each enemy acts at most
   * once per phase (`applyRadiantTurn`), so a new action starts whenever the acting enemy changes. */
  private enemyPlans(frames: RadiantImpactFrame[], enemyStart: number, before: RadiantCombatState,
    run: FrozenRadiantRun): Map<number, { plan: EnemyActionPlan; hitIndex: number }> {
    const plans: EnemyActionPlan[] = [];
    const byFrame = new Map<number, { plan: EnemyActionPlan; hitIndex: number }>();
    if (enemyStart < 0) return byFrame;
    let current: EnemyActionPlan | null = null;
    for (let index = enemyStart; index < frames.length; index++) {
      const actor = enemyActor(frames[index]);
      if (!actor) continue;
      if (!current || current.cue.enemyId !== actor) {
        const definition = run.enemies.find(enemy => enemy.id === actor);
        const cue: EnemyActionCue = definition ? enemyActionCue(definition, before.round)
          : { enemyId: actor, tier: 'attack', skillName: null, family: 'devourer', starter: null,
            elementId: before.enemies.find(enemy => enemy.id === actor)?.elementId ?? '' };
        current = { cue, beats: enemyBeatPlan(cue.tier, 1), tools: enemyScreenTools(cue.tier), frames: [], targets: [] };
        plans.push(current);
      }
      current.frames.push(index);
      for (const event of frames[index].events)
        if (event.type === 'damage' && event.source.kind === 'enemy' && event.source.enemyId === actor &&
          !current.targets.includes(event.targetId) && !run.enemies.some(enemy => enemy.id === event.targetId))
          current.targets.push(event.targetId);
    }
    for (const plan of plans) {
      plan.beats = enemyBeatPlan(plan.cue.tier, plan.frames.length);
      plan.frames.forEach((frame, hitIndex) => byFrame.set(frame, { plan, hitIndex }));
    }
    return byFrame;
  }
  /** D-491 telegraph, once per enemy action: a family pose, the GPU wind-up and travel, the skill name
   * (a pill for Strike and Overdrive, the callout band for a boss special), a warning ring on the struck
   * cards from Overdrive up, and the 30% field dim for a special. */
  private async enemyTelegraph(plan: EnemyActionPlan, track: (effect: Promise<void>) => void): Promise<void> {
    const { cue, beats, tools } = plan, lead = beats.windup + beats.travel;
    if (tools.dim) this.effects?.screen?.({ dim: { alpha: tools.dim, inMs: beats.windup * .5,
      holdMs: beats.windup * .5 + beats.travel + beats.impact, outMs: beats.aftermath } });
    track(this.enemyPose(plan));
    if (cue.tier === 'special') track(this.enemyCutin(cue, lead));
    else if (cue.skillName) track(this.enemyCallout(cue, lead + beats.impact));
    if (cue.tier === 'overdrive' || cue.tier === 'special') for (const id of plan.targets) track(this.targetWarning(id, lead));
    await (this.effects?.enemyWindup ? this.effects.enemyWindup(cue, plan.targets, beats) : this.pause(lead));
  }
  /** D-491 family poses across telegraph and travel, returning through the impact and aftermath:
   * Devourers crouch and pounce, Constructs brace and recoil, Calamity bosses rise, War forms follow their kit. */
  private enemyPose(plan: EnemyActionPlan): Promise<void> {
    const { cue, beats } = plan;
    const art = this.host.querySelector<HTMLElement>(`[data-radiant-art="${cue.enemyId}"]`);
    if (!art) return Promise.resolve();
    const motion = cue.starter ? characterChoreography[cue.starter as keyof typeof characterChoreography]?.motion : undefined;
    const ranged = cue.family === 'construct' || cue.family === 'calamity' ||
      cue.family === 'war' && (motion === 'cast' || motion === 'bow');
    const weight = cue.tier === 'attack' ? 1 : cue.tier === 'strike' ? 1.2 : cue.tier === 'overdrive' ? 1.4 : 1.7;
    const px = (value: number) => (value * weight).toFixed(1);
    const [poised, strike] = cue.family === 'calamity'
      ? [`translateY(${px(-6)}px) scale(${(1 + .025 * weight).toFixed(3)})`, `translate(${px(-8)}px, ${px(-4)}px) scale(${(1 + .03 * weight).toFixed(3)})`]
      : ranged ? [`translateX(${px(6)}px) scale(.98)`, `translateX(${px(9)}px)`]
        : [`translateX(${px(10)}px) scale(1.04, .94)`, `translateX(${px(-24)}px) scale(1.05)`];
    const glow = 1.25 + .15 * weight;
    const lead = beats.windup + beats.travel, total = lead + Math.min(beats.impact, 300) + beats.aftermath;
    const at = (ms: number) => Math.min(1, ms / total);
    return this.animate(art, [
      { offset: 0, transform: 'none', filter: 'brightness(1)', easing: 'cubic-bezier(.3,0,.4,1)' },
      { offset: at(beats.windup * .85), transform: poised, filter: `brightness(${glow.toFixed(2)})`, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { offset: at(lead), transform: strike, filter: `brightness(${(glow + .2).toFixed(2)})`, easing: 'linear' },
      { offset: at(lead + Math.min(beats.impact, 300) * .6), transform: strike, filter: 'brightness(1.1)', easing: 'cubic-bezier(.3,.7,.4,1)' },
      { offset: 1, transform: 'none', filter: 'brightness(1)' },
    ], total, { easing: 'linear' });
  }
  /** D-491 skill name pill over the enemy for Strike and Overdrive (finite, pointer-transparent, aria-hidden). */
  private async enemyCallout(cue: EnemyActionCue, duration: number): Promise<void> {
    const anchor = this.host.querySelector(`[data-radiant-art="${cue.enemyId}"]`);
    if (!anchor || !cue.skillName || this.disposed) return;
    const box = anchor.getBoundingClientRect();
    const node = this.spawn('radiant-enemy-callout', box.left + box.width / 2, box.top + 4);
    node.dataset.tier = cue.tier; node.dataset.element = cue.elementId;
    node.textContent = cue.skillName;
    try {
      await this.animate(node, [
        { opacity: 0, transform: 'translate(-50%, 6px) scale(.9)' },
        { opacity: 1, transform: 'translate(-50%, -4px) scale(1)', offset: .18 },
        { opacity: 1, transform: 'translate(-50%, -10px) scale(1)', offset: .78 },
        { opacity: 0, transform: 'translate(-50%, -16px) scale(1.02)' },
      ], Math.max(480, duration));
    } finally { node.dispatchEvent(new Event('radiant-fx-done')); }
  }
  /** D-491 boss special callout band: the enemy art, "Boss Special" and the special's name, for the telegraph. */
  private async enemyCutin(cue: EnemyActionCue, duration: number): Promise<void> {
    const enemy = this.session.view().run?.enemies.find(entry => entry.id === cue.enemyId);
    if (!enemy || !cue.skillName || this.disposed) return;
    const panel = radiantEnemyCutin({ name: enemy.name, special: cue.skillName, art: radiantEnemyArt(enemy),
      color: tintCss(elementTint(cue.elementId)), calamity: cue.family === 'calamity' });
    this.fxLayer().append(panel);
    const cleanup = () => panel.remove();
    this.effectsCleanup.add(cleanup);
    const part = (selector: string) => panel.querySelector(selector) ?? panel;
    const linear = { easing: 'linear' };
    try {
      await Promise.all([
        this.animate(panel, [
          { opacity: 0, transform: 'translateX(14%) skewX(8deg)', easing: 'cubic-bezier(.2,.8,.2,1)' },
          { opacity: 1, transform: 'translateX(0) skewX(0deg)', offset: .18, easing: 'linear' },
          { opacity: 1, transform: 'translateX(-2%) skewX(0deg)', offset: .82, easing: 'cubic-bezier(.6,0,.9,.4)' },
          { opacity: 0, transform: 'translateX(-12%) skewX(-6deg)' },
        ], duration, linear),
        this.animate(part('.cutin-portrait'), [{ translate: '5% 0', scale: '.96' }, { translate: '0 0', scale: '1.05' }], duration,
          { easing: 'cubic-bezier(.2,.7,.3,1)' }),
        this.animate(part('.cutin-sigil'), [{ rotate: '0deg' }, { rotate: '-70deg' }], duration, linear),
        this.animate(part('.cutin-glint'), [{ translate: '110vw 0', opacity: 0 }, { translate: '110vw 0', opacity: 0, offset: .12 },
          { opacity: 1, offset: .3 }, { translate: '-30vw 0', opacity: 0, offset: .72 }, { translate: '-30vw 0', opacity: 0 }], duration, linear),
      ]);
    } finally { cleanup(); this.effectsCleanup.delete(cleanup); }
  }
  /** D-491 warning ring on a struck bearer's card through an Overdrive or special telegraph. */
  private async targetWarning(id: string, duration: number): Promise<void> {
    const card = this.host.querySelector<HTMLElement>(`[data-radiant-card][data-radiant-unit="${id}"]`);
    if (!card || this.disposed) return;
    const ring = document.createElement('span');
    ring.className = 'radiant-target-warning'; ring.setAttribute('aria-hidden', 'true');
    card.append(ring);
    const cleanup = () => ring.remove();
    this.effectsCleanup.add(cleanup);
    try {
      await this.animate(ring, [{ opacity: 0, scale: '1.12' }, { opacity: 1, scale: '1', offset: .3 },
        { opacity: .75, scale: '1.02', offset: .65 }, { opacity: 1, scale: '1', offset: .9 }, { opacity: 0, scale: '.98' }], duration);
    } finally { cleanup(); this.effectsCleanup.delete(cleanup); }
  }
  /** D-492: name each Conduit, Master or Leader effect that acted in this frame above its bearer. */
  private conduitCallouts(frame: RadiantImpactFrame): Promise<void> {
    const run = this.session.view().run;
    if (!run || this.disposed) return Promise.resolve();
    return Promise.all(this.placeConduitCallouts(radiantConduitCallouts(frame.events, run)).map(async ({ callout, x, y }) => {
      const node = this.spawn('radiant-conduit-callout', x, y);
      this.fillConduitCallout(node, callout);
      this.effects?.calloutPulse?.({ x, y }, callout.elementId);
      try {
        await this.animate(node, [
          { opacity: 0, transform: 'translate(-50%, 8px) scale(.92)' },
          { opacity: 1, transform: 'translate(-50%, -2px) scale(1)', offset: .16 },
          { opacity: 1, transform: 'translate(-50%, -8px) scale(1)', offset: .8 },
          { opacity: 0, transform: 'translate(-50%, -14px) scale(1)' },
        ], 1100);
      } finally { node.dispatchEvent(new Event('radiant-fx-done')); }
    })).then(() => undefined);
  }
  /** D-492 under Reduce motion: the same callouts, static, for a short moment. */
  private staticConduitCallouts(frame: RadiantImpactFrame): void {
    const run = this.session.view().run;
    if (!run || this.disposed) return;
    for (const { callout, x, y } of this.placeConduitCallouts(radiantConduitCallouts(frame.events, run))) {
      const node = document.createElement('span');
      node.className = 'radiant-conduit-callout is-static';
      node.style.left = `${x}px`; node.style.top = `${y}px`;
      this.fillConduitCallout(node, callout);
      this.fxLayer().append(node);
      this.staticCue(node, 900);
    }
  }
  /** Above the owning bearer's field slot (not its art, which may be mid-lunge); a second callout stacks above the first. */
  private placeConduitCallouts(callouts: RadiantConduitCallout[]): { callout: RadiantConduitCallout; x: number; y: number }[] {
    const stacked = new Map<string, number>();
    // Keep the pill (max min(240px, 46vw) wide, centered) inside the battlefield on narrow screens.
    const field = this.host.querySelector('.radiant-field')?.getBoundingClientRect();
    const half = Math.min(120, window.innerWidth * .23) + 4;
    return callouts.flatMap(callout => {
      const anchor = this.host.querySelector(`.radiant-field-ally[data-radiant-field-unit="${callout.bearerId}"]`);
      if (!anchor) return [];
      const box = anchor.getBoundingClientRect(), slot = stacked.get(callout.bearerId) ?? 0;
      stacked.set(callout.bearerId, slot + 1);
      let x = box.left + box.width / 2;
      if (field && field.width > half * 2) x = Math.min(field.right - half, Math.max(field.left + half, x));
      return [{ callout, x, y: box.top + box.height * .35 - slot * 30 }];
    });
  }
  private fillConduitCallout(node: HTMLElement, callout: RadiantConduitCallout): void {
    node.dataset.element = callout.elementId;
    const name = document.createElement('b'); name.textContent = callout.name;
    const text = document.createElement('span'); text.textContent = callout.text;
    node.replaceChildren(name, text);
  }
  /** D-491 under Reduce motion: an Overdrive or boss special still names itself, statically, over the enemy. */
  private staticEnemyCallout(cue: EnemyActionCue): void {
    if (!cue.skillName || (cue.tier !== 'overdrive' && cue.tier !== 'special')) return;
    const anchor = this.host.querySelector(`[data-radiant-art="${cue.enemyId}"]`);
    if (!anchor) return;
    const box = anchor.getBoundingClientRect();
    const node = document.createElement('span');
    node.className = 'radiant-enemy-callout is-static';
    node.dataset.tier = cue.tier; node.dataset.element = cue.elementId;
    node.style.left = `${box.left + box.width / 2}px`; node.style.top = `${box.top + 4}px`;
    node.textContent = cue.skillName;
    this.fxLayer().append(node);
    this.staticCue(node, 640);
  }
  private pause(duration: number): Promise<void> {
    return this.animate(this.element('.radiant-field'), [], duration);
  }
  private speed = (): void => {
    for (const animation of this.animations) animation.playbackRate = battleSpeed();
    this.renderSpeed();
  };
  /** Cycles 1x → 2x → 3x. The Settings control owns persistence when it is mounted (main.ts). */
  private cycleSpeed(): void {
    const next = battleSpeeds[(battleSpeeds.indexOf(battleSpeed()) + 1) % battleSpeeds.length];
    const control = this.host.ownerDocument.querySelector<HTMLSelectElement>('#battle-speed');
    if (control) { control.value = String(next); control.dispatchEvent(new Event('change', { bubbles: true })); }
    else applyBattleSpeed(next);
    this.renderSpeed();
  }
  private renderSpeed(): void {
    const button = this.host.querySelector<HTMLButtonElement>('[data-radiant-speed]');
    if (!button) return;
    const speed = battleSpeed(), next = battleSpeeds[(battleSpeeds.indexOf(speed) + 1) % battleSpeeds.length];
    const label = `${speed}x`;
    if (button.textContent !== label) button.textContent = label;
    button.setAttribute('aria-label', `Battle speed ${speed}x. Activate for ${next}x.`);
  }
  /** Finite electrified crackle on a gauge that just gained Luminosity; static under Reduce motion. */
  private surge(energy: HTMLElement): void {
    if (!motionAllowed()) return;
    energy.classList.remove('is-surging');
    void energy.offsetWidth;
    energy.classList.add('is-surging');
    const end = (event: AnimationEvent) => {
      if (event.target !== energy || event.animationName !== 'radiant-gauge-surge') return;
      energy.classList.remove('is-surging'); energy.removeEventListener('animationend', end);
    };
    energy.addEventListener('animationend', end);
  }
  private cancelEffects(): void {
    this.effectsEpoch++;
    this.releaseHitStop();
    this.numberStacks.clear();
    this.effects?.cancel();
    this.selectionCleanup?.(); this.selectionCleanup = null;
    for (const animation of this.animations) animation.cancel();
    for (const cleanup of this.effectsCleanup) cleanup();
    this.effectsCleanup.clear();
  }
  private nextPresentationFrame(): Promise<void> {
    return new Promise(resolve => {
      let frame = 0, finished = false;
      const finish = () => {
        if (finished) return;
        finished = true; window.cancelAnimationFrame(frame);
        this.effectsCleanup.delete(finish); resolve();
      };
      this.effectsCleanup.add(finish);
      frame = window.requestAnimationFrame(finish);
    });
  }
  private async animate(target: Element, frames: Keyframe[], duration: number,
    options: { easing?: string; delay?: number } = {}): Promise<void> {
    if (this.disposed || this.skipped || !motionAllowed() || !target.animate) return;
    const animation = target.animate(frames, { duration, easing: options.easing ?? 'ease-out', delay: options.delay ?? 0, fill: 'both' });
    animation.playbackRate = battleSpeed(); this.animations.add(animation);
    if (this.session.view().settingsOpen) animation.pause();
    try { await animation.finished; }
    catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) throw error; }
    finally { this.animations.delete(animation); animation.cancel(); }
  }
  private revealBattlefield(): (() => void) | null {
    if (!motionAllowed()) return null;
    const field = this.element<HTMLElement>('.radiant-field');
    const bounds = field.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    if (bounds.top >= 0 && bounds.bottom <= viewportHeight) return null;
    const scrollers: HTMLElement[] = [];
    for (let parent = field.parentElement; parent; parent = parent.parentElement) {
      const overflow = field.ownerDocument.defaultView!.getComputedStyle(parent).overflowY;
      if (/(auto|scroll|overlay)/.test(overflow) && parent.scrollHeight > parent.clientHeight) scrollers.push(parent);
    }
    const rootScroller = field.ownerDocument.scrollingElement;
    if (rootScroller instanceof HTMLElement && !scrollers.includes(rootScroller)) scrollers.push(rootScroller);
    const previous = scrollers.map(element => ({ element, scrollTop: element.scrollTop }));
    field.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const revealed = previous.map(({ element }) => ({ element, scrollTop: element.scrollTop }));
    if (previous.every((entry, index) => entry.scrollTop === revealed[index].scrollTop)) return null;
    return () => {
      if (!this.disposed && revealed.every(entry => entry.element.scrollTop === entry.scrollTop))
        for (const entry of previous) entry.element.scrollTop = entry.scrollTop;
    };
  }
  /** D-493 B3c: a finite, pointer-transparent burst on a rescued bearer: rising embers for Phoenix Reactor's revival, a soft
   * light bloom for an Accord save. D-493 B4: a gold thread of light rising through each ally granted a borrowed skill by
   * Throne of Borrowed Tomorrows. Skipped under Reduce motion (numbers, callouts and the gold tag still show, static). */
  private async rescueBursts(frame: RadiantImpactFrame): Promise<void> {
    if (!motionAllowed() || this.disposed) return;
    const rescues = frame.events.flatMap(event => event.type === 'revive' ? [{ id: event.targetId, kind: 'revive' }]
      : event.type === 'signature' && event.op === 'accord-save' && event.holderId ? [{ id: event.holderId, kind: 'accord' }]
        : event.type === 'signature' && event.op === 'borrowed' && event.holderId ? [{ id: event.holderId, kind: 'borrowed' }] : []);
    await Promise.all(rescues.map(async ({ id, kind }) => {
      const target = this.host.querySelector<HTMLElement>(`[data-radiant-target="${id}"] .radiant-unit-motion`);
      if (!target) return;
      const burst = document.createElement('span');
      burst.className = `radiant-rescue-burst is-${kind}`; burst.setAttribute('aria-hidden', 'true');
      const count = kind === 'revive' ? 7 : kind === 'borrowed' ? 3 : 0;
      for (let index = 0; index < count; index++) {
        const ember = document.createElement('i');
        ember.style.setProperty('--x', `${(index - (count - 1) / 2) * (kind === 'borrowed' ? 14 : 9)}px`); ember.style.setProperty('--d', `${index * 45}ms`);
        burst.append(ember);
      }
      target.append(burst);
      const cleanup = () => burst.remove(); this.effectsCleanup.add(cleanup);
      try {
        await this.animate(burst, [{ opacity: 0, transform: 'translateY(10px) scale(.6)' },
          { opacity: 1, transform: 'translateY(0) scale(1)', offset: .25 },
          { opacity: 0, transform: `translateY(${kind === 'revive' ? -28 : kind === 'borrowed' ? -18 : -8}px) scale(1.25)` }],
          kind === 'revive' ? 1000 : kind === 'borrowed' ? 900 : 760);
      } finally { cleanup(); this.effectsCleanup.delete(cleanup); }
    }));
  }
  private async impact(frame: RadiantImpactFrame): Promise<void> {
    const targets = new Set(frame.events.filter(event => event.type === 'damage' || event.type === 'heal' || event.type === 'shield')
      .map(event => event.targetId));
    await Promise.all([...targets].map(async id => {
      const target = this.host.querySelector<HTMLElement>(`[data-radiant-target="${id}"] .radiant-unit-motion`) ??
        this.element<HTMLElement>(`[data-radiant-health="${id}"]`);
      const ring = document.createElement('span'); ring.className = 'radiant-impact-ring'; ring.setAttribute('aria-hidden', 'true');
      target.append(ring);
      const cleanup = () => ring.remove(); this.effectsCleanup.add(cleanup);
      try { await this.animate(ring, [{ opacity: .85, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.8)' }], 430); }
      finally { cleanup(); this.effectsCleanup.delete(cleanup); }
    }));
  }
  private fxLayer(): HTMLElement {
    let layer = this.host.querySelector<HTMLElement>(':scope > .radiant-fx-layer');
    if (!layer) {
      layer = document.createElement('div'); layer.className = 'radiant-fx-layer'; layer.setAttribute('aria-hidden', 'true');
      this.host.append(layer);
    }
    return layer;
  }
  private spawn(className: string, x: number, y: number): HTMLElement {
    const node = document.createElement('span'); node.className = className;
    node.style.left = `${x}px`; node.style.top = `${y}px`;
    this.fxLayer().append(node);
    const cleanup = () => node.remove(); this.effectsCleanup.add(cleanup);
    node.addEventListener('radiant-fx-done', () => { cleanup(); this.effectsCleanup.delete(cleanup); }, { once: true });
    return node;
  }
  /** A finite mote that pops from `start`, then arcs into `end` (screen coordinates). */
  private arcFlight(className: string, start: { x: number; y: number }, end: { x: number; y: number },
    color: string, duration: number, delay: number, random: () => number): Promise<void> {
    const orb = this.spawn(className, start.x, start.y);
    orb.style.setProperty('--orb', color);
    const pop = { x: (random() - .5) * 120, y: -40 - random() * 70 };
    const dx = end.x - start.x, dy = end.y - start.y;
    const lift = Math.min(-80, dy * .25 - 110 - random() * 60);
    const at = (t: number) => {
      const cx = (pop.x + dx) / 2, cy = lift, u = 1 - t;
      return { x: u * u * pop.x + 2 * u * t * cx + t * t * dx, y: u * u * pop.y + 2 * u * t * cy + t * t * dy };
    };
    const point = (t: number, scale: number) => { const p = at(t); return `translate(${p.x}px, ${p.y}px) scale(${scale})`; };
    return this.animate(orb, [
      { offset: 0, opacity: 0, transform: 'translate(0, 0) scale(.2)', easing: 'cubic-bezier(.2,.9,.3,1)' },
      { offset: .2, opacity: 1, transform: `translate(${pop.x}px, ${pop.y}px) scale(1.2)`, easing: 'ease-in-out' },
      { offset: .3, opacity: 1, transform: `translate(${pop.x}px, ${pop.y + 6}px) scale(1)`, easing: 'cubic-bezier(.55,0,.85,.4)' },
      { offset: .6, opacity: 1, transform: point(.35, .95), easing: 'linear' },
      { offset: .8, opacity: 1, transform: point(.72, .8), easing: 'linear' },
      { offset: 1, opacity: .2, transform: point(1, .45) },
    ], duration, { easing: 'linear', delay }).finally(() => orb.dispatchEvent(new Event('radiant-fx-done')));
  }
  /** Presentation-only orbs follow the saved enemy drop and charge deltas. */
  private async chargeOrbs(frame: RadiantImpactFrame, previous: RadiantReadout, random: () => number): Promise<void> {
    const run = this.session.view().run!;
    const enemies = new Set(run.state.enemies.map(unit => unit.id));
    const sources = [...new Set(frame.events.flatMap(event =>
      event.type === 'damage' && enemies.has(event.targetId) && event.healthLoss + event.absorbed > 0 ? [event.targetId] : []))];
    const flights: Promise<void>[] = [];
    const flight = 720, step = 50;
    const fly = (from: Element, to: Element, color: string, count: number, pulse: Element) => {
      const end = centre(to);
      for (let index = 0; index < count; index++)
        flights.push(this.arcFlight('radiant-orb', centre(from, random), end, color, flight, index * step + random() * 40, random));
      flights.push(this.animate(pulse, [{ filter: 'brightness(1)' }, { filter: 'brightness(2.1) saturate(1.4)', offset: .3 }, { filter: 'brightness(1)' }],
        420, { delay: flight * .85 + count * step }));
    };
    const flyToMember = (id: string, units: number, source: Element) => {
      if (units <= 0) return;
      const card = this.host.querySelector(`[data-radiant-unit="${id}"]`);
      const meter = card?.querySelector('.radiant-charge-layers'), face = card?.querySelector('.radiant-face');
      if (!card || !meter || !face) throw new Error('Saved Gauge-drop recipient is missing from the battle view.');
      fly(source, face, getComputedStyle(card).getPropertyValue('--accent').trim() || '#ffffff',
        Math.min(6, Math.max(1, Math.ceil(units / (6 * personalChargeUnit)))), meter);
    };
    const dropUnits = new Map<string, number>();
    let simulated = structuredClone(previous.gauge);
    for (const event of frame.events) {
      if (event.type !== 'gauge-drop') continue;
      const after = grantRadiantDrop(simulated, event.bearerId, event.amount);
      const source = this.host.querySelector(`[data-radiant-art="${event.enemyId}"]`);
      if (!source) throw new Error('Saved Gauge-drop enemy is missing from the battle view.');
      for (const member of after.members) {
        const before = simulated.members.find(entry => entry.id === member.id)!;
        const units = Math.round(member.charge * personalChargeUnit) - Math.round(before.charge * personalChargeUnit);
        dropUnits.set(member.id, (dropUnits.get(member.id) ?? 0) + units);
        flyToMember(member.id, units, source);
      }
      simulated = after;
    }
    for (const member of frame.readout.gauge.members) {
      const before = previous.gauge.members.find(entry => entry.id === member.id)?.charge ?? member.charge;
      const units = Math.round(member.charge * personalChargeUnit) - Math.round(before * personalChargeUnit) -
        (dropUnits.get(member.id) ?? 0);
      if (units <= 0) continue;
      const card = this.host.querySelector(`[data-radiant-unit="${member.id}"]`);
      const own = this.host.querySelector(`[data-radiant-art="${member.id}"]`);
      const source = sources.length ? this.host.querySelector(`[data-radiant-art="${sources[Math.floor(random() * sources.length)]}"]`) : own;
      if (!card || !source) throw new Error('Saved charge source is missing from the battle view.');
      flyToMember(member.id, units, source);
    }
    await Promise.all(flights);
  }
  /** Saved kill rewards only; presentation follows the committed response. */
  private async lootDrops(response: RadiantRunResponse, played: Set<number>, enemyId: string | null, random: () => number): Promise<void> {
    const drops: Promise<void>[] = [];
    response.rewards.forEach((reward, index) => {
      if (played.has(index) || reward.kind !== 'reward' || (enemyId !== null && reward.source !== enemyId)) return;
      played.add(index);
      const origin = this.host.querySelector(`[data-radiant-art="${reward.source}"]`) ?? this.host.querySelector('.radiant-enemies');
      if (!origin) return;
      const bounds = origin.getBoundingClientRect();
      lootItems(reward).slice(0, 6).forEach((item, slot, items) => {
        const start = centre(origin);
        const node = this.spawn('radiant-loot', start.x, start.y);
        if (item.rarity) node.dataset.rarity = item.rarity;
        node.style.setProperty('--loot', item.color);
        const art = lootArt(item);
        node.innerHTML = `${art ? `<img src="${escape(art)}" alt="" decoding="async">` : '<i></i>'}<b>×${formatStat(item.amount)}</b>`;
        const spread = items.length > 1 ? (slot / (items.length - 1) - .5) * Math.min(220, items.length * 60) : 0;
        const dx = spread + (random() - .5) * 26, dy = bounds.height * .42 - 12 + (random() - .5) * 18;
        const peak = -60 - random() * 50;
        drops.push(this.animate(node, [
          { offset: 0, opacity: 0, transform: 'translate(0, 0) scale(.3)', easing: 'cubic-bezier(.15,.7,.4,1)' },
          { offset: .16, opacity: 1, transform: `translate(${dx * .55}px, ${peak}px) scale(1.12)`, easing: 'cubic-bezier(.6,0,.9,.5)' },
          { offset: .32, opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(1)`, easing: 'ease-out' },
          { offset: .4, opacity: 1, transform: `translate(${dx}px, ${dy - 14}px) scale(1.04)`, easing: 'ease-in' },
          { offset: .48, opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(1)`, easing: 'linear' },
          { offset: .8, opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(1)`, easing: 'cubic-bezier(.5,0,.75,0)' },
          { offset: 1, opacity: 0, transform: `translate(${dx}px, ${dy - 90}px) scale(.55)` },
        ], 1600, { easing: 'linear', delay: slot * 90 }).finally(() => node.dispatchEvent(new Event('radiant-fx-done'))));
      });
    });
    await Promise.all(drops);
  }
  /** Prismatica motes arc from the struck enemy into the Haul; each landing adds its exact share. */
  private haulMotes(frame: RadiantImpactFrame, random: () => number): Promise<void> {
    const target = this.host.querySelector('[data-radiant-haul-amount]');
    const flights: Promise<void>[] = [], epoch = this.effectsEpoch;
    for (const event of frame.events) {
      if (event.type !== 'currency' || event.amount <= 0) continue;
      const source = this.host.querySelector(`[data-radiant-art="${event.enemyId}"]`);
      if (!target || !source) { this.shownHaul += event.amount; continue; }
      const count = Math.min(6, Math.max(2, Math.ceil(Math.log10(event.amount + 1) * 2)));
      const share = Math.floor(event.amount / count), end = centre(target);
      for (let mote = 0; mote < count; mote++) {
        const part = mote === count - 1 ? event.amount - share * (count - 1) : share;
        flights.push(this.arcFlight('radiant-orb radiant-prism-mote', centre(source, random), end, '#ffffff', 760,
          mote * 45 + random() * 40, random).finally(() => {
          if (this.disposed || epoch !== this.effectsEpoch) return;
          this.shownHaul += part; this.render();
        }));
      }
    }
    return Promise.all(flights).then(() => {});
  }
  /** Stacking damage/heal/Shield numbers with Weakness flair; exact values, finite, aria-hidden. */
  /** `compact` (D-490): a Convergent Light's run of hits uses smaller numbers; the combo plate carries the total. */
  private damageNumbers(frame: RadiantImpactFrame, state: RadiantCombatState, random: () => number, compact = false): Promise<void> {
    const floats: Promise<void>[] = [];
    const bearerElement = (id: string) => {
      const unit = state.bearers.find(member => member.loadout.id === id);
      return unit ? radiantBearerKits[unit.loadout.starter].elementId : null;
    };
    const enemyElement = (id: string) => state.enemies.find(enemy => enemy.id === id)?.elementId ?? null;
    const enemies = new Set(state.enemies.map(enemy => enemy.id));
    // D-493 crit step: critical hits get a larger, gold-rimmed number, a sharper pop and a 'Critical' tag.
    const show = (targetId: string, text: string, kind: string, tag?: string, crit?: RadiantCritical) => {
      const anchor = this.host.querySelector(`[data-radiant-art="${targetId}"]`);
      if (!anchor) return;
      const box = anchor.getBoundingClientRect();
      const stack = this.numberStacks.get(targetId) ?? 0;
      this.numberStacks.set(targetId, stack + 1);
      const critClass = crit === 'elemental' ? ' is-crit is-elemental-crit' : crit ? ' is-crit' : '';
      const node = this.spawn(`radiant-number is-${kind}${critClass}${compact ? ' is-compact' : ''}`,
        box.left + box.width / 2 + (random() - .5) * box.width * .3, box.top + box.height * .32 - (stack % 5) * (compact ? 16 : 22));
      node.innerHTML = `${tag ? `<small>${escape(tag)}</small>` : ''}<b>${escape(text)}</b>`;
      const release = () => {
        const left = (this.numberStacks.get(targetId) ?? 1) - 1;
        if (left > 0) this.numberStacks.set(targetId, left); else this.numberStacks.delete(targetId);
      };
      if (!motionAllowed()) { node.classList.add('is-static'); this.staticCue(node, staticImpactMs, release); return; }
      floats.push(this.animate(node, [
        { opacity: 0, transform: `translate(-50%, 8px) scale(${crit ? .4 : .6})`, easing: 'cubic-bezier(.2,.9,.3,1.3)' },
        { opacity: 1, transform: `translate(-50%, -10px) scale(${crit === 'elemental' ? 1.55 : crit ? 1.4 : 1.2})`, offset: .14, easing: 'ease-out' },
        { opacity: 1, transform: 'translate(-50%, -16px) scale(1)', offset: .3, easing: 'linear' },
        { opacity: 1, transform: 'translate(-50%, -30px) scale(1)', offset: .78, easing: 'ease-in' },
        { opacity: 0, transform: 'translate(-50%, -44px) scale(.92)' },
      ], crit ? 1150 : kind === 'weak' ? 1000 : 860, { easing: 'linear' }).finally(() => {
        release();
        node.dispatchEvent(new Event('radiant-fx-done'));
      }));
    };
    for (const event of frame.events) {
      if (event.type === 'damage') {
        const attacker = event.source.kind === 'enemy' ? enemyElement(event.source.enemyId) : bearerElement(event.source.bearerId);
        const defender = enemies.has(event.targetId) ? enemyElement(event.targetId) : bearerElement(event.targetId);
        const weak = event.origin === 'direct' && elementDamageMultiplier(attacker, defender) > 1;
        const critTag = event.critical === 'elemental' ? 'Elemental Crit' : event.critical ? 'Critical' : undefined;
        const tag = [critTag, weak ? 'Weakness' : undefined].filter(Boolean).join(' · ') || undefined;
        if (event.healthLoss > 0) show(event.targetId, amountText(event.healthLoss),
          !enemies.has(event.targetId) ? 'hurt' : event.origin === 'periodic' ? 'periodic' : weak ? 'weak' : 'damage',
          tag, event.critical);
        else if (event.critical && event.absorbed > 0) show(event.targetId, `Shield −${amountText(event.absorbed)}`, 'absorb', critTag, event.critical);
        if (event.absorbed > 0 && !(event.critical && event.healthLoss === 0)) show(event.targetId, `Shield −${amountText(event.absorbed)}`, 'absorb');
      } else if (event.type === 'heal' && event.effective > 0) show(event.targetId, `+${amountText(event.effective)}`, 'heal');
      else if (event.type === 'shield' && event.amount > 0) show(event.targetId, `Shield +${amountText(event.amount)}`, 'shield');
      else if (event.type === 'revive') show(event.targetId, `Revived +${amountText(event.amount)}`, 'heal');
    }
    return Promise.all(floats).then(() => {});
  }
  /** Flare cut-in during the windup: the bearer's portrait, tier and Flare name. */
  private async flareCutin(action: RadiantPlayerAction, before: RadiantCombatState, duration: number): Promise<void> {
    if (action.type !== 'flare' || !motionAllowed() || this.disposed) return;
    const tier = radiantFlareReady(before, action.bearerId);
    const member = before.bearers.find(unit => unit.loadout.id === action.bearerId);
    if (!tier || !member) return;
    const card = this.host.querySelector<HTMLElement>(`[data-radiant-unit="${action.bearerId}"]`);
    const color = (card && getComputedStyle(card).getPropertyValue('--accent').trim()) || '#ffffff';
    const panel = radiantFlareCutin({ name: characterName(member.loadout.starter, member.loadout.form),
      flare: radiantFlareName(member.loadout.starter), tier, tierLabel: tierNames[tier],
      art: radiantAllyArt(member.loadout), color });
    this.fxLayer().append(panel);
    let sheen: (() => void) | null = null;
    const cleanup = () => { sheen?.(); panel.remove(); };
    this.effectsCleanup.add(cleanup);
    const part = (selector: string) => panel.querySelector(selector) ?? panel;
    const linear = { easing: 'linear' };
    try {
      if (tier === 'ultimate') {
        // D-490 Ultimate takeover: bars close, the art pushes in over speed lines, the name stamps in, a wipe opens the field.
        const stamp = (at: number): Keyframe[] => [
          { opacity: 0, scale: '1.6', filter: 'brightness(2.4)' },
          { opacity: 0, scale: '1.6', filter: 'brightness(2.4)', offset: at, easing: 'cubic-bezier(.2,.9,.3,1.2)' },
          { opacity: 1, scale: '1', filter: 'brightness(1)', offset: Math.min(1, at + .1) },
          { opacity: 1, scale: '1', filter: 'brightness(1)' },
        ];
        await Promise.all([
          this.animate(panel, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .86 }, { opacity: 0 }], duration, linear),
          ...['.cutin-bar-top', '.cutin-bar-bottom'].map(selector => this.animate(part(selector), [
            { scale: '1 0', easing: 'cubic-bezier(.2,.8,.2,1)' }, { scale: '1 1', offset: .14 },
            { scale: '1 1', offset: .82, easing: 'cubic-bezier(.6,0,.8,.4)' }, { scale: '1 0' },
          ], duration, linear)),
          this.animate(part('.cutin-speedlines'), [{ opacity: 0, rotate: '0deg', scale: '1.3' },
            { opacity: .9, offset: .16 }, { opacity: .6, rotate: '14deg', scale: '1' }], duration, linear),
          this.animate(part('.cutin-halo'), [{ opacity: 0, scale: '.5' }, { opacity: 1, scale: '1', offset: .3 },
            { opacity: .75, scale: '1.12' }], duration, linear),
          this.animate(part('.cutin-sigil'), [{ opacity: 0, rotate: '0deg', scale: '.7' }, { opacity: .7, offset: .22 },
            { opacity: .55, rotate: '90deg', scale: '1.05' }], duration, linear),
          this.animate(part('.cutin-portrait'), [{ opacity: 0, translate: '-6% 0', scale: '1' },
            { opacity: 1, offset: .14 }, { opacity: 1, translate: '1% 0', scale: '1.08' }], duration, linear),
          this.animate(part('.cutin-copy small'), stamp(.16), duration, linear),
          this.animate(part('.cutin-copy strong'), stamp(.24), duration, linear),
          this.animate(part('.cutin-copy > span'), stamp(.32), duration, linear),
          this.animate(part('.cutin-name-sheen'), [{ translate: '-120% 0', opacity: 0 }, { translate: '-120% 0', opacity: 1, offset: .44 },
            { translate: '120% 0', opacity: 1, offset: .72 }, { translate: '120% 0', opacity: 0 }], duration, linear),
          this.animate(part('.cutin-wipe'), [{ translate: '-60vw 0', opacity: 0 }, { translate: '-60vw 0', opacity: 0, offset: .74 },
            { opacity: 1, offset: .82 }, { translate: '110vw 0', opacity: 0 }], duration, linear),
        ]);
      } else {
        // Sparkling and Glimmering band: the art pushes in, the sigil turns and a glint sweeps; Glimmering adds gold.
        if (tier === 'glimmering') {
          const name = panel.querySelector<HTMLElement>('.cutin-copy > span');
          if (name) sheen = lusterSheen(name, duration * .8 / battleSpeed());
        }
        await Promise.all([
          this.animate(panel, [
            // Linear overall timing; each segment eases itself so the hold stays fully opaque.
            { opacity: 0, transform: 'translateX(-14%) skewX(-8deg)', easing: 'cubic-bezier(.2,.8,.2,1)' },
            { opacity: 1, transform: 'translateX(0) skewX(0deg)', offset: .16, easing: 'linear' },
            { opacity: 1, transform: 'translateX(2%) skewX(0deg)', offset: .82, easing: 'cubic-bezier(.6,0,.9,.4)' },
            { opacity: 0, transform: 'translateX(12%) skewX(6deg)' },
          ], duration, linear),
          this.animate(part('.cutin-portrait'), [{ translate: '-5% 0', scale: '.96' }, { translate: '0 0', scale: '1.04' }], duration,
            { easing: 'cubic-bezier(.2,.7,.3,1)' }),
          this.animate(part('.cutin-sigil'), [{ rotate: '0deg' }, { rotate: tier === 'glimmering' ? '90deg' : '60deg' }], duration, linear),
          this.animate(part('.cutin-glint'), [{ translate: '-30vw 0', opacity: 0 }, { translate: '-30vw 0', opacity: 0, offset: .12 },
            { opacity: 1, offset: .3 }, { translate: '110vw 0', opacity: 0, offset: .72 }, { translate: '110vw 0', opacity: 0 }], duration, linear),
          ...(tier === 'glimmering' ? [this.animate(part('.cutin-shards'), [{ opacity: 0, translate: '-4% 2%' },
            { opacity: 1, offset: .22 }, { opacity: 1, offset: .7 }, { opacity: 0, translate: '6% -8%' }], duration, linear)] : []),
        ]);
      }
    } finally { cleanup(); this.effectsCleanup.delete(cleanup); }
  }
  /** D-490 combo plate anchor: the upper centre of the field, the open space between the two sides, so the
   * plate never covers the hit numbers stacking over the targets. */
  private comboAnchor(): { x: number; top: number } {
    const field = this.host.querySelector('.radiant-field')?.getBoundingClientRect();
    if (!field || field.width <= 0) return { x: window.innerWidth / 2, top: window.innerHeight * .2 };
    return { x: field.left + field.width / 2, top: Math.max(72, field.top + field.height * .1) };
  }
  /** D-490 combo plate over the field: hit count and the running Convergent Light total (exact), stepping up
   * with each hit; the final hit turns it into the gilded total. Finite, aria-hidden (inside the effects layer). */
  private comboPlate(hits: number): ComboPlate {
    const place = this.comboAnchor();
    const node = this.spawn('radiant-combo', place.x, place.top);
    node.innerHTML = '<b class="radiant-combo-count"></b><small>Hits</small><span class="radiant-combo-total"></span>';
    const count = node.querySelector('b')!, label = node.querySelector('small')!, total = node.querySelector('span')!;
    let landed = 0, sum = 0, sheen: (() => void) | null = null;
    const release = () => { sheen?.(); this.effectsCleanup.delete(release); };
    this.effectsCleanup.add(release);
    return {
      hit: (amount, final) => {
        landed++; sum += amount;
        count.textContent = String(landed);
        label.textContent = landed === 1 ? 'Hit' : 'Hits';
        total.textContent = amountText(sum);
        node.style.setProperty('--combo-step', String(Math.min(1, landed / hits)));
        if (final) {
          node.classList.add('is-final');
          sheen = lusterSheen(node, 700 / battleSpeed());
        }
        void this.animate(node, final
          ? [{ opacity: 1, scale: '1.5' }, { opacity: 1, scale: '.94', offset: .45 }, { opacity: 1, scale: '1' }]
          : [{ opacity: 1, scale: '1.18' }, { opacity: 1, scale: '1' }], final ? 260 : 120, { easing: 'cubic-bezier(.2,.8,.3,1)' })
          .catch(() => {});
      },
      settle: holdMs => this.animate(node, [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, translate: '0 -10px' }],
        holdMs + 300, { easing: 'ease-in' }).finally(() => { release(); node.dispatchEvent(new Event('radiant-fx-done')); }),
    };
  }
  /** D-490 under Reduce motion: one static combo total on the last Convergent Light hit, 200 ms or less. */
  private staticComboTotal(hits: number, sum: number): void {
    const place = this.comboAnchor();
    const node = document.createElement('span');
    node.className = 'radiant-combo is-final is-static';
    node.style.left = `${place.x}px`; node.style.top = `${place.top}px`;
    node.innerHTML = '<b class="radiant-combo-count"></b><small>Hits</small><span class="radiant-combo-total"></span>';
    node.querySelector('b')!.textContent = String(hits);
    node.querySelector('span')!.textContent = amountText(sum);
    this.fxLayer().append(node);
    this.staticCue(node, staticImpactMs);
  }
  /** Skill name callout over the caster's card during the windup (finite, pointer-transparent; none under Reduce motion). */
  private async skillCallout(action: RadiantPlayerAction, before: RadiantCombatState): Promise<void> {
    if (action.type !== 'skill' || !motionAllowed() || this.disposed) return;
    const member = before.bearers.find(unit => unit.loadout.id === action.bearerId);
    const card = this.host.querySelector<HTMLElement>(`[data-radiant-card][data-radiant-unit="${action.bearerId}"]`);
    if (!member || !card) return;
    const callout = document.createElement('span');
    callout.className = 'radiant-skill-callout'; callout.setAttribute('aria-hidden', 'true');
    callout.dataset.slot = String(action.slot);
    callout.textContent = radiantSkillName(member.loadout.starter, action.slot);
    card.append(callout);
    const cleanup = () => callout.remove();
    this.effectsCleanup.add(cleanup);
    try {
      await this.animate(callout, [
        { opacity: 0, transform: 'translate(-50%, 6px) scale(.9)' },
        { opacity: 1, transform: 'translate(-50%, -4px) scale(1)', offset: .2 },
        { opacity: 1, transform: 'translate(-50%, -10px) scale(1)', offset: .75 },
        { opacity: 0, transform: 'translate(-50%, -18px) scale(1.02)' },
      ], 640);
    } finally { cleanup(); this.effectsCleanup.delete(cleanup); }
  }
  /** R1 caster motion across wind-up and travel: melee kits dash toward the target, ranged kits
   * brace and recoil, support kits rise. Returns during the impact and aftermath beats. */
  private lunge(action: RadiantPlayerAction, before: RadiantCombatState, beats: SpectacleBeats): Promise<void> {
    const art = this.host.querySelector<HTMLElement>(`[data-radiant-art="${action.bearerId}"]`);
    const member = before.bearers.find(unit => unit.loadout.id === action.bearerId);
    if (!art || !member) return Promise.resolve();
    const motion = characterChoreography[member.loadout.starter].motion;
    const reach = action.type === 'normal' ? 'one-enemy'
      : radiantKitSkill(member.loadout, action.type === 'skill' ? (action.slot === 2 ? 2 : 1) : 'flare').target;
    const poised = motion === 'cast' ? 'translateY(-4px)' : motion === 'bow' ? 'translateX(5px)' :
      motion === 'hammer' ? 'translate(-5px, -4px) rotate(3deg)' : motion === 'guard' ? 'translateX(-3px)' :
        motion === 'twin' ? 'translateX(-8px) rotate(-2deg)' : 'translateX(-12px)';
    const lead = beats.windup + beats.travel, total = lead + Math.min(beats.impact, 300) + beats.aftermath;
    const at = (ms: number) => Math.min(1, ms / total);
    let strike: string;
    if (reach === 'none') strike = 'translateY(-10px) scale(1.03)';
    else if (motion === 'cast' || motion === 'bow') strike = motion === 'bow' ? 'translateX(9px)' : 'translateY(-6px) scale(1.02)';
    else {
      // Dash about a third of the way to the target, kept on the field.
      const enemies = before.enemies.filter(enemy => enemy.hp > 0);
      const targetId = 'targetId' in action && action.targetId ? action.targetId : enemies[0]?.id;
      const target = targetId ? this.host.querySelector(`[data-radiant-art="${targetId}"]`) : null;
      const from = centre(art), to = target ? centre(target) : from;
      const dx = Math.max(-140, Math.min(140, (to.x - from.x) * .3)), dy = Math.max(-40, Math.min(40, (to.y - from.y) * .2));
      strike = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.04)`;
    }
    return this.animate(art, [
      { offset: 0, transform: 'none', filter: 'brightness(1)', easing: 'cubic-bezier(.3,0,.4,1)' },
      { offset: at(beats.windup * .85), transform: poised, filter: 'brightness(1.35)', easing: 'cubic-bezier(.5,0,.9,.6)' },
      { offset: at(lead), transform: strike, filter: 'brightness(1.6)', easing: 'linear' },
      { offset: at(lead + Math.min(beats.impact, 300) * .6), transform: strike, filter: 'brightness(1.15)', easing: 'cubic-bezier(.3,.7,.4,1)' },
      { offset: 1, transform: 'none', filter: 'brightness(1)' },
    ], total, { easing: 'linear' });
  }
  /** R2 Convergent Light camera push: the field scales in through the wind-up and settles in the aftermath. */
  private zoomField(zoom: number, beats: SpectacleBeats): Promise<void> {
    if (zoom === 1) return Promise.resolve();
    const total = beats.total, settle = (total - beats.aftermath) / total;
    return this.animate(this.element('.radiant-field'), [
      { offset: 0, scale: '1', easing: 'cubic-bezier(.3,0,.2,1)' },
      { offset: Math.min(settle, (beats.windup + beats.travel) / total), scale: String(zoom), easing: 'linear' },
      { offset: settle, scale: String(zoom), easing: 'cubic-bezier(.4,0,.2,1)' },
      { offset: 1, scale: '1' },
    ], total, { easing: 'linear' });
  }
  /** R2 hit-stop: freezes every running animation and the GPU clocks; overlapping requests take the longest. */
  private hitStop(ms: number): void {
    if (ms <= 0 || !motionAllowed() || this.disposed) return;
    this.effects?.screen?.({ freeze: ms });
    const until = performance.now() + ms / battleSpeed();
    if (until <= this.hitStopUntil) return;
    this.hitStopUntil = until;
    for (const animation of this.animations) if (animation.playState === 'running') animation.pause();
    if (this.hitStopTimer !== null) window.clearTimeout(this.hitStopTimer);
    this.hitStopTimer = window.setTimeout(() => this.releaseHitStop(), ms / battleSpeed());
  }
  private releaseHitStop(): void {
    if (this.hitStopTimer !== null) window.clearTimeout(this.hitStopTimer);
    this.hitStopTimer = null; this.hitStopUntil = 0;
    if (this.disposed || this.session.view().settingsOpen) return;
    for (const animation of this.animations) if (animation.playState === 'paused') animation.play();
  }
  /** Removes a static Reduce motion cue after `ms` (speed-scaled); Skip and Exit remove it at once. */
  private staticCue(node: HTMLElement, ms: number, after?: () => void): void {
    let timer = 0;
    const cleanup = () => { window.clearTimeout(timer); node.remove(); this.effectsCleanup.delete(cleanup); after?.(); };
    timer = window.setTimeout(cleanup, ms / battleSpeed());
    this.effectsCleanup.add(cleanup);
  }
  /** R6 Reduce motion: one static element ring per impacted unit plus its number; no motion. */
  private staticImpact(frame: RadiantImpactFrame, before: RadiantCombatState, random: () => number): void {
    const seen = new Set<string>();
    for (const event of frame.events) {
      if (!impactPacket(event) || event.type === 'status' || seen.has(event.targetId)) continue;
      seen.add(event.targetId);
      const anchor = this.host.querySelector(`[data-radiant-art="${event.targetId}"]`);
      if (!anchor) continue;
      const point = centre(anchor);
      const element = event.source.kind === 'enemy'
        ? before.enemies.find(enemy => enemy.id === (event.source as { enemyId: string }).enemyId)?.elementId
        : before.bearers.find(unit => unit.loadout.id === (event.source as { bearerId: string }).bearerId)?.loadout.starter;
      const tint = event.source.kind === 'enemy' ? elementTint(element)
        : elementTint(element ? radiantBearerKits[element as keyof typeof radiantBearerKits]?.elementId : null);
      const ring = this.spawn('radiant-static-ring', point.x, point.y);
      ring.style.setProperty('--ring', tintCss(tint));
      this.staticCue(ring, staticImpactMs);
    }
    void this.damageNumbers(frame, before, random);
  }
  private shakeField(amplitude: number): Promise<void> {
    const a = amplitude;
    return this.animate(this.element('.radiant-field'), [
      { transform: 'translate(0, 0)' }, { transform: `translate(${-a}px, ${a * .5}px)` }, { transform: `translate(${a * .8}px, ${-a * .4}px)` },
      { transform: `translate(${-a * .5}px, ${a * .3}px)` }, { transform: `translate(${a * .25}px, 0)` }, { transform: 'translate(0, 0)' },
    ], 420, { easing: 'cubic-bezier(.3,.7,.4,1)' });
  }
  private async fieldImpact(frame: RadiantImpactFrame): Promise<void> {
    const hits = new Map<string, { enemy: boolean; defeated: boolean }>();
    const run = this.session.view().run!;
    for (const event of frame.events) {
      if (event.type !== 'damage' || event.healthLoss + event.absorbed <= 0) continue;
      hits.set(event.targetId, { enemy: run.state.enemies.some(unit => unit.id === event.targetId),
        defeated: frame.readout.units[event.targetId].hp === 0 });
    }
    await Promise.all([...hits].map(([id, hit]) => {
      const recoil = hit.enemy ? -14 : 14;
      return this.animate(this.element(`[data-radiant-art="${id}"]`), hit.defeated ? [
        { transform: 'translate(0, 0)', filter: 'brightness(1)', opacity: 1, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { offset: .14, transform: `translate(${recoil}px, -4px)`, filter: 'brightness(2.4) saturate(.6)', opacity: 1, easing: 'ease-out' },
        { offset: .4, transform: `translate(${recoil * .6}px, 0)`, filter: 'brightness(1.2) grayscale(.4)', opacity: .9, easing: 'cubic-bezier(.4,0,.6,1)' },
        { transform: `translate(${recoil * .4}px, 14px) scale(.96)`, filter: 'brightness(.7) grayscale(1)', opacity: .2 },
      ] : [
        { transform: 'translate(0, 0)', filter: 'brightness(1)', easing: 'cubic-bezier(.2,.8,.3,1)' },
        { offset: .2, transform: `translate(${recoil}px, -3px)`, filter: 'brightness(2.2) saturate(.7)', easing: 'cubic-bezier(.3,0,.3,1)' },
        { offset: .55, transform: `translate(${recoil * -.15}px, 0)`, filter: 'brightness(1.05)', easing: 'ease-in-out' },
        { transform: 'translate(0, 0)', filter: 'brightness(1)' },
      ], hit.defeated ? 640 : 380, { easing: 'linear' });
    }));
  }
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true; this.actionQueue.length = 0; this.queuedActionActors.clear(); this.cancelEffects();
    for (const entry of [...this.activePresentations]) entry.cancel();
    this.activePresentations.clear();
    this.effects?.dispose?.();
    this.gestures.dispose();
    this.resultCelebration?.(); this.resultCelebration = null;
    this.artworkCleanup();
    this.host.removeEventListener('click', this.click);
    this.host.removeEventListener('contextmenu', this.contextMenu);
    this.host.removeEventListener('keydown', this.keyDown);
    document.removeEventListener('pointerdown', this.outsideFan, true);
    window.removeEventListener('last-light-motion-change', this.motion);
    window.removeEventListener('last-light-battle-speed-change', this.speed);
    this.host.replaceChildren();
  }
}
