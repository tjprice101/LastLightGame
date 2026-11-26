/**
 * Team: an Element-Bearer's section panels on the interface kit (D-498 step N6b, D-499 frames). The plate above
 * the tabs already shows level, evolution and the four combat stats, so these panels never repeat them:
 * Kit is the abilities with their exact effects, Level is the next level and the Convergent Light rank, and
 * Evolve is the next form, its fodder and Calamitic Ascension. Every hook the handlers in `main.ts` use is kept
 * (`data-upgrade`, `data-max-level`, `data-evolution-fodder`, `data-fodder-*`, `#upgrade-result`,
 * `#upgrade-heading`, `data-calamitic-ascension`). Rendering never writes to the account.
 */
import { getElement } from '../content/activities';
import { characterName } from '../content/character-art';
import { formatStat } from '../content/combat';
import { radiantAttunement, radiantBearerKits, resolveRadiantStarterStats, type RadiantLoadout } from '../content/combat-kits';
import { materialArt, materialName } from '../content/dungeon-art';
import { characterEvolutionCost, characterEvolutionRequirement, characterGrowth, characterLevelCap, characterLevelCost, convergentLightRankCap,
  convergentLightRankCost, convergentLightTier, displayEvolution, evolutionRarity, type ConvergentLightTier, type UpgradeCost } from '../content/progression';
import { type Starter } from '../content/starters';
import { canAscendCharacter, convergentLightMaxPlan, evolutionFodderOptions, ownedProgress, type Account } from '../game/account';
import { capturedProgress } from '../game/character-instances';
import { bar, button, chip, info, panel, text, type Html } from '../ui-kit/html';
import { abilityIcon } from './ability-icon';
import { flareCost, radiantAttunementName, radiantAttunementProfile, radiantCharacterLoadout, radiantCharacterSheet, radiantFlareRequirement,
  radiantFlareTierNames, radiantFlareTierUnlocked, radiantLeaderText, radiantMasterLine, radiantRoleTrait, radiantSkillCostFor, radiantStatKeys } from './character-combat';
import { currencyIcon } from './currency-icon';
import { creatures } from '../content/creatures';
import { informationDialog } from './information';
import { radiantFlareText, radiantSkillName, radiantSkillText } from './kit-text';
import { assetUrl, portraitAttributes, characterFacingAttributes } from './portrait';
import { uiIcon } from './ui-icon';

/* ---------- Shared parts ---------- */

export interface CostLine { name: string; owned: number; needed: number; icon: Html }

const materialIcon = (id: string): Html => {
  const art = materialArt(id);
  return art ? `<img draggable="false" src="${assetUrl(`materials/${art}.png`)}" alt="" width="40" height="40">` : '';
};

/** Prismatica first, then each material, with the account's owned amount. */
export function costLines(cost: UpgradeCost, account: Account): CostLine[] {
  return [{ name: 'Prismatica', owned: account.fractalis, needed: cost.fractalis, icon: currencyIcon('fractalis') },
    ...Object.entries(cost.materials).map(([id, needed]) => ({ name: materialName(id), owned: account.materials[id] ?? 0, needed, icon: materialIcon(id) }))];
}

/** Owned / Required for each resource; green when enough, red when short (semantic colours only). */
export function costList(lines: readonly CostLine[], label = 'Cost'): Html {
  return `<div class="lk-team-cost"><p class="lk-eyebrow">${text(label)} <span class="lk-team-cost-key">Owned / Required</span></p>
    <ul class="lk-team-costs">${lines.map(line => `<li data-tone="${line.owned < line.needed ? 'loss' : 'gain'}" data-cost-row><span class="lk-team-cost-icon" aria-hidden="true">${line.icon}</span><strong class="lk-team-cost-name">${text(line.name)}</strong><span class="lk-team-cost-value">${line.owned} / ${line.needed}</span></li>`).join('')}</ul></div>`;
}

/** Health, Attack, Defense and Recovery before and after a change, exact. */
function statChanges(before: RadiantLoadout, after: RadiantLoadout): Html {
  const from = resolveRadiantStarterStats(before);
  const to = resolveRadiantStarterStats(after);
  return `<dl class="lk-team-changes" aria-label="Stat changes">${radiantStatKeys.map(key => {
    const tone = to[key] > from[key] ? 'gain' : to[key] < from[key] ? 'loss' : '';
    return `<div data-radiant-stat="${key}"><dt>${key === 'hp' ? 'Health' : key === 'attack' ? 'Attack' : key === 'defense' ? 'Defense' : 'Recovery'}</dt><dd><span>${formatStat(from[key])}</span><span aria-hidden="true">→</span><b${tone ? ` data-tone="${tone}"` : ''}>${formatStat(to[key])}</b></dd></div>`;
  }).join('')}</dl>`;
}

/** "Lv. 15 → 16" as two large values. */
function step(from: string, to: string, label: string): Html {
  return `<p class="lk-team-step" aria-label="${text(label)}"><span>${from}</span><span class="lk-team-step-arrow" aria-hidden="true">→</span><b>${to}</b></p>`;
}

const heading = (title: string): Html => `<h2 id="upgrade-heading" class="lk-team-sr" tabindex="-1">${text(title)}</h2>`;

/* ---------- Kit ---------- */

interface Ability { icon: Html; eyebrow: string; name: string; body: Html; cost?: string; attrs?: string; aside?: Html }

function ability(o: Ability, index: number): Html {
  return `<article class="lk-team-ability lk-frame" style="--lk-i:${index}"${o.attrs ? ` ${o.attrs}` : ''}>
    <span class="lk-team-ability-icon" aria-hidden="true">${o.icon}</span>
    <div class="lk-team-ability-copy"><p class="lk-eyebrow">${text(o.eyebrow)}</p><h3 class="lk-team-ability-name">${text(o.name)}</h3>${o.body}
      ${o.cost ? `<p class="lk-team-ability-cost">${text(o.cost)}</p>` : ''}${o.aside ? `<div class="lk-team-ability-aside">${o.aside}</div>` : ''}</div></article>`;
}

const tiers = ['sparkling', 'glimmering', 'ultimate'] as const;
const tierShort: Record<ConvergentLightTier, string> = { sparkling: 'Sparkling', glimmering: 'Glimmering', ultimate: 'Ultimate' };

function tierInfo(loadout: RadiantLoadout, tier: ConvergentLightTier): Html {
  const need = radiantFlareRequirement(tier);
  const unlocked = radiantFlareTierUnlocked(loadout, tier);
  return info({ label: radiantFlareTierNames[tier], body: `<p>${unlocked ? 'Unlocked' : 'Locked'} · Rank ${need.rank}+ and Evo.${displayEvolution(loadout.starter, need.form)}.</p>
    <p data-radiant-flare="${tier}">${text(radiantFlareText(loadout.starter, tier))}</p><p>Costs ${flareCost(loadout, tier)}.</p>` });
}

function kitPanel(starter: Starter, loadout: RadiantLoadout, issue: string): Html {
  const kit = radiantBearerKits[loadout.starter];
  const active = convergentLightTier(loadout.convergenceRank);
  const sheetId = `bearer-sheet-${loadout.starter}`;
  const cards: Ability[] = [
    { icon: abilityIcon(starter.id, 'skill1'), eyebrow: 'Skill 1', name: radiantSkillName(loadout.starter, 1), body: `<p class="lk-team-ability-text" data-radiant-kit-text="skill1">${text(radiantSkillText(loadout.starter, 1))}</p>`, cost: `Costs ${radiantSkillCostFor(loadout, 1)} Luminosity.`, attrs: 'data-radiant-skill-slot="1"' },
    { icon: abilityIcon(starter.id, 'skill2'), eyebrow: 'Skill 2', name: radiantSkillName(loadout.starter, 2), body: `<p class="lk-team-ability-text" data-radiant-kit-text="skill2">${text(radiantSkillText(loadout.starter, 2))}</p>`, cost: `Costs ${radiantSkillCostFor(loadout, 2)} Luminosity.`, attrs: 'data-radiant-skill-slot="2"' },
    { icon: abilityIcon(starter.id, 'ultimate'), eyebrow: `${radiantFlareTierNames[active]} · Rank ${loadout.convergenceRank} of 20`, name: radiantSkillName(loadout.starter, 'flare'),
      body: `<p class="lk-team-ability-text" data-radiant-kit-text="flare">${text(radiantFlareText(loadout.starter, active))}</p>`, cost: `Costs ${flareCost(loadout, active)}.`, attrs: `data-radiant-flare-active="${active}"`,
      aside: `<div class="lk-team-tiers" role="group" aria-label="Convergent Light tiers">${tiers.map(tier => `<span class="lk-team-tier"${tier === active ? ' data-on' : ''}${radiantFlareTierUnlocked(loadout, tier) ? '' : ' data-locked'}>${tierShort[tier]}${tierInfo(loadout, tier)}</span>`).join('')}</div>` },
    { icon: '<span class="lk-team-ability-star">★</span>', eyebrow: 'Leader Skill', name: kit.leader, body: `<p class="lk-team-ability-text">${text(radiantLeaderText(loadout))}</p>`, attrs: 'data-radiant-leader' },
    { icon: abilityIcon(starter.id, 'passive'), eyebrow: 'Passive Skill', name: kit.passive.name, body: `<p class="lk-team-ability-text">${text(kit.passive.description)}</p><p class="lk-team-ability-note" data-radiant-role-trait>${text(radiantRoleTrait(loadout.starter))}</p>`, attrs: 'data-radiant-passive' },
    { icon: uiIcon('weapon'), eyebrow: 'Attunement', name: radiantAttunementName(loadout), body: `<p class="lk-team-ability-text">${text(radiantAttunementProfile(loadout))}</p>${loadout.masterId === null ? '' : `<div class="lk-team-ability-note">${radiantMasterLine(loadout)}</div>`}`, attrs: `data-radiant-attunement="${radiantAttunement(loadout)}"` },
  ];
  return `${heading('Kit')}${issue ? `<p role="note" class="lk-team-note">${text(issue)}</p>` : ''}
    <div class="lk-team-kit" data-team-kit>${cards.map(ability).join('')}
      <div class="lk-team-kit-more">${button({ label: 'Full character information', attrs: `data-information="${sheetId}" aria-label="Full character information: skill stats, every tier, Conduit effects and the shared combat rules"` })}</div></div>
    ${informationDialog(sheetId, characterName(loadout.starter, loadout.form), `<div class="lk-sheet">${radiantCharacterSheet(loadout, false)}</div>`, 'Full character information')}`;
}

/* ---------- Level ---------- */

function convergencePanel(starter: Starter, loadout: RadiantLoadout, account: Account): Html {
  const rank = loadout.convergenceRank;
  const progress = { level: loadout.level, evolution: loadout.form, convergenceRank: rank, ascension: loadout.ascension };
  const cap = convergentLightRankCap(progress, loadout.starter);
  const maximum = convergentLightMaxPlan(account, loadout.starter, ownedProgress(account, loadout.starter));
  const cost = rank < 20 && rank < cap ? convergentLightRankCost(loadout.starter, progress) : null;
  const lines = cost ? costLines(cost, account) : [];
  const requiredEvolution = rank + 1 > 10 ? 6 : rank + 1 > 5 ? 4 : 1;
  const locked = `Reach Lv.${rank * 5} and Evo.${displayEvolution(loadout.starter, requiredEvolution)} to unlock Rank ${rank + 1}.`;
  const blocked = rank >= 20 ? 'Maximum Convergent Light rank reached.' : rank >= cap ? locked : lines.some(line => line.owned < line.needed) ? 'Insufficient resources.' : '';
  const canMax = !!maximum && maximum.targetRank > rank;
  const maximumBlocked = canMax ? '' : rank >= 20 ? 'Maximum Convergent Light rank reached.' : rank >= cap ? locked : 'Not enough resources to raise Convergent Light rank.';
  const band = (tier: ConvergentLightTier, from: number, to: number) => bar({ value: Math.max(0, Math.min(rank, to) - from + 1), max: to - from + 1, ariaLabel: `${tierShort[tier]} ranks`, label: `${tierShort[tier]} <b>${from}–${to}</b>` });
  return panel(`<div class="lk-team-convergence" data-convergent-rank="${rank}">
      <p class="lk-team-lead">Rank <b>${rank} / 20</b> · +${rank - 1}% effect. Each rank above 1 adds 1%; higher ranks unlock stronger tiers.</p>
      <div class="lk-team-bands">${band('sparkling', 1, 5)}${band('glimmering', 6, 10)}${band('ultimate', 11, 20)}</div>
      ${lines.length ? costList(lines, `Rank ${rank + 1}`) : ''}
      <div class="lk-team-actions">${button({ label: rank < 20 ? `Raise to Rank ${rank + 1}` : 'Maximum Rank', variant: 'primary', disabled: !!blocked, attrs: `data-upgrade="convergence" data-upgrade-blocked="${!!blocked}"` })}
        ${button({ label: canMax ? `Max Level · Rank ${maximum!.targetRank}` : 'Max Level', disabled: !!maximumBlocked, attrs: `data-upgrade="convergence-max" data-upgrade-blocked="${!!maximumBlocked}"` })}
        ${canMax ? info({ label: `Max Level · Rank ${maximum!.targetRank}`, body: `<p>Total cost from Rank ${rank} to ${maximum!.targetRank}.</p>${costList(costLines(maximum!.cost, account))}` }) : ''}</div>
      <p class="lk-team-reason">${text(maximumBlocked || blocked)}</p></div>`,
  { title: 'Convergent Light', glyph: abilityIcon(starter.id, 'ultimate') || uiIcon('level'), aside: chip(`Rank ${rank}`, { on: true }), attrs: 'data-team-convergence' });
}

function levelPanel(starter: Starter, account: Account, loadout: RadiantLoadout | undefined): Html {
  const current = ownedProgress(account, starter.id);
  const cap = characterLevelCap(current.evolution, starter.id, current.ascension?.stats === true);
  const status = '<p id="upgrade-result" class="lk-team-result" role="status"></p>';
  if (current.level >= cap) {
    const line = current.evolution === characterGrowth.forms ? 'Maximum level reached. No leveling materials are needed.' : 'Level cap reached. Evolve to raise the cap.';
    return panel(`<p class="lk-team-lead">${line}</p><div class="lk-team-actions">${button({ label: 'Max Level', disabled: true, attrs: `data-max-level="${starter.id}"` })}</div>${status}`,
      { title: 'Level up', glyph: uiIcon('level'), aside: chip(`Lv. ${current.level} / ${cap}`, { on: true }), attrs: 'data-team-growth="level"' });
  }
  const cost = characterLevelCost(starter.id, current);
  const lines = costLines(cost, account);
  const after = radiantCharacterLoadout(account, starter.id, { ...current, level: current.level + 1 })?.loadout;
  const reason = lines.some(line => line.owned < line.needed) ? 'Insufficient resources.' : '';
  return panel(`${step(`Lv. ${current.level}`, `Lv. ${current.level + 1}`, `Level ${current.level} to ${current.level + 1}`)}
    ${loadout && after ? statChanges(loadout, after) : ''}
    ${costList(lines)}
    <div class="lk-team-actions">${button({ label: 'Level up', variant: 'primary', disabled: !!reason, attrs: `data-upgrade="level" data-fodder-value-required="0" data-upgrade-blocked="${!!reason}"` })}
      ${button({ label: 'Max Level', attrs: `data-max-level="${starter.id}"` })}</div>
    <p class="lk-team-reason">${reason}</p>${status}`,
  { title: 'Level up', glyph: uiIcon('level'), aside: chip(`Lv. ${current.level} / ${cap}`, { on: true }), attrs: 'data-team-growth="level"' });
}

/* ---------- Evolve ---------- */

/** Each infusion form's Evolution Value, e.g. "[Ember Wisp] 1, [Ember Hound] 2". */
export function acceptedFodderValues(mode: string): string {
  return [1, 2, 3, 4, 5, 6].map(form => {
    const name = creatures.find(creature => creature.id === `infusion:${mode}:${form - 1}`)?.name;
    return name ? `[${name}] ${form}` : '';
  }).filter(Boolean).join(', ');
}

function fodder(starter: Starter, account: Account): Html {
  const current = ownedProgress(account, starter.id);
  const requirement = characterEvolutionRequirement(starter.id, current.evolution);
  const count = requirement?.fodderValue ?? 0;
  if (!count || !requirement?.infusion) return '';
  const element = getElement(starter.elementId);
  const options = evolutionFodderOptions(account, element.id, current.evolution, starter.id);
  const modeName = requirement.infusion === 'roses' ? 'Passion of Crimson Roses' : element.infusion === 'heavens' ? 'Soar to Heaven' : 'Delve into the Abyss';
  const eligible = options.filter(entry => entry.eligible).length;
  const missing = count - options.reduce((sum, entry) => sum + (entry.eligible ? entry.value : 0), 0);
  const shown = options.filter(entry => entry.creature.mode === requirement.infusion).sort((a, b) => Number(b.eligible) - Number(a.eligible));
  return `<fieldset class="lk-team-fodder" data-evolution-fodder-set data-selection-state="incomplete">
    <legend class="lk-eyebrow">Elemental-Devourers to consume · ${count} Evolution Value</legend>
    <div class="lk-team-fodder-head"><p class="lk-team-lead" data-fodder-need>${missing > 0 ? `Need ${missing} more Evolution Value from [${modeName}].` : `Choose copies from [${modeName}]. Each copy adds its form number.`}</p>
      ${info({ label: 'Evolution Values', body: `<p>Each captured Elemental-Devourer adds its form number: ${acceptedFodderValues(requirement.infusion)}.</p><p>Combine copies from [${modeName}] to reach exactly ${count} Evolution Value. Chosen copies are consumed only after a confirmed evolution.</p><p>Locked, squad and Conduit-equipped Elemental-Devourers can't be used until they are unlocked, removed from your squad and have their Conduits unequipped.</p>` })}</div>
    <div class="lk-team-fodder-progress"><meter data-fodder-progress min="0" max="${count}" value="0" aria-label="Chosen Evolution Value"></meter>
      <p data-fodder-status data-eligible-count="${eligible}" role="status">0 / ${count} value chosen · ${eligible} available</p></div>
    <p class="lk-team-note" data-tone="loss">Chosen copies are permanently consumed when the evolution is confirmed.</p>
    <div class="lk-team-fodder-list" role="group" aria-label="Evolution Devourer copies">${shown.length ? shown.map(({ copy, creature, reasons, eligible: usable, value }) =>
      `<label class="lk-team-fodder-copy lk-frame" data-fodder-copy data-rarity="${evolutionRarity(value)}"${usable ? '' : ' data-locked'}><input type="checkbox" data-evolution-fodder="${copy.instanceId}" data-fodder-value="${value}"${usable ? '' : ' disabled'}>
        <span class="lk-team-fodder-art" aria-hidden="true">${creature.art ? `<img draggable="false" src="${assetUrl(`enemies/${creature.art}.png`)}" alt="" width="96" height="96">` : ''}</span>
        <span class="lk-team-fodder-copy-text"><strong>${text(creature.name)}</strong><small>Lv.${capturedProgress(copy).level} · Value ${value}</small>${usable ? '' : `<small class="lk-team-fodder-reason">${text(reasons.join(' · '))}</small>`}
        <span class="lk-team-fodder-state">${usable ? '<span data-when="off">Choose</span><span data-when="on">Chosen</span>' : 'Unavailable'}</span></span></label>`).join('')
      : `<p class="lk-muted">No Elemental-Devourers from [${modeName}] captured yet.</p>`}</div></fieldset>`;
}

function ascension(starter: Starter, account: Account): Html {
  const progress = ownedProgress(account, starter.id);
  if (!radiantCharacterLoadout(account, starter.id) || (!progress.ascension?.stats && !canAscendCharacter(starter.id, progress, 'stats'))) return '';
  const done = (['stats', 'skill1', 'skill2', 'lastFlare'] as const).filter(key => progress.ascension?.[key]).length;
  return panel(`<p class="lk-team-lead">Spend Shards of Calamity to raise Health, Attack, Defense and Recovery ×1.5 and the level cap to 115, then imbue the Passive Skill, Leader Skill and Convergent Light.</p>
    <div class="lk-team-actions">${button({ label: done === 4 ? 'Ascended · View' : `Calamitic Ascension · ${done} / 4`, variant: done === 4 ? 'secondary' : 'primary', attrs: `data-calamitic-ascension="${starter.id}" aria-haspopup="dialog"` })}</div>`,
  { title: 'Calamitic Ascension', glyph: '<span aria-hidden="true">♛</span>', aside: chip(`${done} / 4`), attrs: 'data-team-ascension' });
}

function evolvePanel(starter: Starter, account: Account, loadout: RadiantLoadout | undefined): Html {
  const current = ownedProgress(account, starter.id);
  const cap = characterLevelCap(current.evolution, starter.id, current.ascension?.stats === true);
  const final = displayEvolution(starter.id, characterGrowth.forms);
  const status = '<p id="upgrade-result" class="lk-team-result" role="status"></p>';
  const chipText = `Evo. ${displayEvolution(starter.id, current.evolution)} / ${final}`;
  if (current.evolution === characterGrowth.forms) {
    return panel(`<p class="lk-team-lead">Final evolution reached. No further evolution materials are needed.</p><div class="lk-team-actions">${button({ label: 'Final evolution', disabled: true, attrs: 'data-upgrade="evolve" data-upgrade-blocked="true"' })}</div>${status}`,
      { title: 'Evolve', glyph: uiIcon('evolution'), aside: chip(chipText, { on: true }), attrs: 'data-team-growth="evolve"' });
  }
  const next = { ...current, evolution: current.evolution + 1 };
  const cost = characterEvolutionCost(starter.id, current);
  const lines = costLines(cost, account);
  const after = radiantCharacterLoadout(account, starter.id, next)?.loadout;
  const count = characterEvolutionRequirement(starter.id, current.evolution)?.fodderValue ?? 0;
  const reason = current.level !== cap ? `Reach Lv.${cap} to evolve.` : lines.some(line => line.owned < line.needed) ? 'Insufficient resources.' : '';
  const silhouette = portraitAttributes(starter, next.evolution);
  return panel(`<div class="lk-team-evolve">
      <div class="lk-team-next" aria-hidden="true"><span class="lk-team-next-figure"><img draggable="false" src="${silhouette.src}" alt="" ${characterFacingAttributes(starter.id, next.evolution)} width="150" height="150"></span></div>
      <div class="lk-team-evolve-copy">${step(`Evo. ${displayEvolution(starter.id, current.evolution)}`, `Evo. ${displayEvolution(starter.id, next.evolution)}`, `Evolution ${displayEvolution(starter.id, current.evolution)} to ${displayEvolution(starter.id, next.evolution)}`)}
        <p class="lk-team-lead">Next form: <b>${text(characterName(starter.id, next.evolution, false))}</b> · Level cap ${characterLevelCap(next.evolution, starter.id)}. Evolving keeps the current level.</p>
        ${loadout && after ? statChanges(loadout, after) : ''}</div></div>
    ${costList(lines)}
    ${!account.firstFracture ? `<p class="lk-team-bonus">${currencyIcon('lycalis')}<span>First Fracture reward: +10 Null-Prismatica.</span></p>` : ''}
    ${fodder(starter, account)}
    <div class="lk-team-actions">${button({ label: 'Evolve', variant: 'primary', disabled: !!reason || count > 0, attrs: `data-upgrade="evolve" data-fodder-value-required="${count}" data-upgrade-blocked="${!!reason}"` })}</div>
    <p class="lk-team-reason">${text(reason)}</p>${status}`,
  { title: 'Evolve', glyph: uiIcon('evolution'), aside: chip(chipText, { on: true }), attrs: 'data-team-growth="evolve"' });
}

/* ---------- Entry ---------- */

/** The open tab's panel. `tab` is a `characterTabs` id; anything other than Level or Evolve shows the kit. */
export function bearerPanel(starter: Starter, tab: string, account: Account): Html {
  const radiant = radiantCharacterLoadout(account, starter.id);
  if (tab === 'upgrade-1') {
    return `${heading('Level')}<div class="lk-team-panels">${levelPanel(starter, account, radiant?.loadout)}${radiant ? convergencePanel(starter, radiant.loadout, account) : ''}</div>`;
  }
  if (tab === 'upgrade-0') return `${heading('Evolve')}<div class="lk-team-panels">${evolvePanel(starter, account, radiant?.loadout)}${ascension(starter, account)}</div>`;
  if (!radiant) return `${heading('Kit')}<p role="note" class="lk-team-note">This Element-Bearer is not available for combat yet.</p>`;
  return kitPanel(starter, radiant.loadout, radiant.issue ?? '');
}
