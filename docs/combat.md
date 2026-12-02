# Combat specification

## Skill UI and kit text (D-479, Battle Flurry Phase 3 Step 3)

**Status:** implemented on branch `battle-flurry-phase3`, not released (ships
with the rest of Phase 3). Client presentation only; the engine rules are
unchanged. The server bundle changed only because `radiantSkillStats` was split
into a shared loadout helper (`radiantLoadoutSkillStats`) with identical results.

**Kit text.**
- `src/content/radiant-kit-text.ts` holds the approved Skill 1, Skill 2, Flare
  (Ultimate) and Leader text for all 32 bearers. Passives keep their
  `radiantKits` description.
- Text shows base values (form 1, rank 1, no Master or Conduits). Skill Power,
  Imbues and Flare power appear in the Skill stats panel and the Flare price
  line, not inside the text (owner choice).
- Each number that scales is a token with the engine's scaling class:
  - `{h}`: tier hits.
  - `{d:…}` and `{m:…}`: damage-scaled.
  - `{e:…}` and `{f:…}`: effect-scaled; fills round like the engine.
  - `{l:…}` and `{ln:…}`: Leader amounts (form and Leader equipment).

  Durations, charges, counts, thresholds, ignore-Defense and Opening bonuses
  are literal.
- `src/presentation/kit-text.ts` renders the text:
  - `radiantSkillText` for Skill 1 and Skill 2.
  - `radiantFlareText` at each tier (N3 scaling).
  - `radiantLeaderSkillText`, scaled by `radiantLeaderBonus / 0.2`.
- `kit-text.test.ts` compares every bearer's rendered text word for word with
  phase3-kit-drafts.md, and checks that every number in the kit data appears
  in the text.

**Character sheet** (`character-combat.ts`; Team, Home, Archives, roster and the
battle reference):
- Sections, in order: Stats, Skill stats, Leader Skill, Skills (Skill 1 and
  Skill 2 with their effective costs), Convergent Light (three tiers with tier
  text and the Ultimate icon), Passive (plus the role trait line), Personal
  Master / Conduits.
- Skill stats: per-slot Skill Power, Skill Efficiency and cost; Skill Duration
  (max 6 turns); Gauge Gain.
- The Defense article is removed. Normal Attack text: +15 Luminosity, with 10%
  shared to each other living ally of the same element.
- "Shared combat rules" holds the glossary, written once: turns, categories and
  caps, Burn, Weaken, Expose, Shield, targets, Luminosity and Health motes.
- The legacy `radiantFlareDescription` is removed. Flare targeting and the
  cut-in name read `radiantKits`.

**Skill fan** (`portrait-gesture.ts`, `battle-screen.ts`):
- Each squad card has a hidden fan of three text buttons: Skill 1, Skill 2 and
  Flare. Each shows its icon, name, live cost and readiness, with the kit text
  as hover text and screen-reader text.
- **Hold** (120 ms) opens the fan:
  - Releasing on a choice casts it.
  - Releasing in place leaves the fan open for a tap.
  - A quick upward swipe still casts a ready Flare.
  - Any other release, Escape, blur or a press outside the card closes it
    without spending an action.
- **Right click**, the context-menu key and **D** on a focused card open the fan
  with focus on Skill 1. Arrows move between choices, Enter casts, and Escape
  closes it and returns focus to the card. Tap/Enter (Normal), F/Up Arrow
  (Flare) and E (End Turn) are unchanged.
- Skill actions send `{ type: 'skill', bearerId, slot }`, plus the current
  target when `radiantSkillAcceptsTarget` allows one. An unaffordable choice
  shows "Skill N needs X Luminosity; no action spent." and is never sent.
- Presentation:
  - A skill-name callout over the card during the windup.
  - Per-character Skill 1 / Skill 2 canvas visuals; skill hits use the authored
    impact choreography.
  - Tick marks at 25 and 40 on each energy track.
  - Under Reduce motion: no callout or sheen, static highlights.

**Signature counters** (`battle-signatures.ts`):
- **Owner chips** on the card, for example: Combo 4/5, Wounds 240, Gusts 3/5,
  Cyclone release clock, Shuriken held, Quarry, Thorn Traps, Marks, Incisions,
  Survey, Foundation durability, Season, Beat, Tempo (Opening/Closing),
  Unreturned, Signals, Promise and path, counters with caps, and Burn boosts.
- **Holder tags** on the unit holding a mark:
  - On enemies, in the target's status list: Thorn Trap, Fate-seared Mark,
    Incision, Survey, Quarry, lodged Shuriken.
  - On the ally's card: Seed, Cover, Signal, Refusal used.
- Chips and tags sync with the status snapshot at presentation boundaries, so
  they never run ahead of the animation. Numbers are exact.

**Validation:**
- `kit-text.test.ts`: fidelity to the drafts, data numbers, tier and form
  scaling.
- `battle-signatures.test.ts`: every bearer's starting chip, caps, holder tags.
- `portrait-gesture.test.ts`: fan open/stay/cast/cancel, Escape, presses on a
  choice.
- `battle-screen.test.ts`: right click, D, a target sent only when accepted, an
  unaffordable skill never sent, counters after a cast.
- In-game check: debug profile, local battle, hold, right click, D, phone width
  and Reduce motion.

**Draft inconsistency:** the drafts give Aurora's Flare 8 hits, but every
Ultimate Flare resolves 12 hits (N3), so the tooltip shows 12.

## Signature mechanics, batch 4 (D-478, Battle Flurry Phase 3 Step 2b)

**Status:** implemented on branch `battle-flurry-phase3`, not released (ships
with the rest of Phase 3). Kit text: [phase3-kit-drafts.md](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md#batch-4-moon-6-owner-approved-2026-11-16).
Batch 1-3 shared rules apply (conditions and signature stacks read once before
the cast; signature clauses right after the cast's damage; a Passive works only
while its bearer lives).

**Scope.** `radiantSignatureBearers` now lists all 32 kit bearers: batch 4 adds
Maerion, Caevren, Vespera, Ilyss, Asteriel and Serapha. Their Leaders already
ran as Conduit pairs (D-456) and are unchanged. Moon banners and events stay
inactive until launch approval.

**State (schema stays 8; unreleased).**
- **Shared Burn boost.** Each bearer has `burnUp`: `null` or `{ value,
  remaining }`, next to `seed` and `cover`. Only Caldrex and Vespera may hold
  one (their Flares create it). Caldrex's `heat` is now a plain counter. Every
  active boost adds to each Burn tick from an ally, so Caldrex's and Vespera's
  boosts add together; each caster keeps one boost (the stronger value, the
  longer clock). A boost lasts its turns even if its caster falls.
- **Cover casters** are Bruno and Caevren. Only Bruno's Faultbound Resolve
  reduces the share he takes.
- New `signature` kinds, each validated:
  - Counters `{ kind, count, latch }`: `load` (Caevren, 0-3), `severance`
    (Ilyss, 0-3), `interval` (Serapha, 0-3). Latches reopen at the start of the
    player turn.
  - `unreturned` (Maerion): `stored`, whole Health, at most `round(45%)` of her
    max Health.
  - `signal` (Vespera): `signals`, at most one `{ holderId, value, remaining }`
    per other ally; `remaining` is 1-2.
  - `path` (Asteriel): `path` (`null`, `shelter` or `flourish`) and Promise
    `count` 0-3; `count` is 0 while `path` is `null`.
- New `signature` event ops: `unreturned`, `load`, `signal`, `severance`,
  `path` (amount 1 Shelter, 2 Flourish), `promise`, `interval`.

**Per bearer.**
- **Maerion.** While she lives, Health an ally (Maerion included) loses to a
  direct enemy hit is added to Unreturned, up to its cap. The share Cover
  redirects adds none; the rest of that hit counts. A Place on the Ferry adds
  all Unreturned to its heal on the ally with the lowest Health; Bring Every
  Name Home splits it evenly across its heal on all living allies. Both spend
  all Unreturned. The added Health is not scaled by Skill Power or Flare tier
  (Conduit healing boosts still apply to the whole heal).
- **Caevren.** The first enemy hit each enemy phase that damages his Health or
  Shield adds 1 Load (max 3); hits Cover redirects to him count. Counterweight
  Covenant and his Flare place Cover on the other allies (he takes 30%, 2
  turns). The Flare's Shield on him adds +12% of max Health per Load, then
  spends all.
- **Vespera.** Keep the Last Beacon gives Signal to each other living ally
  (+35% x Skill Power); her Flare gives an Empowered Signal (+50% x Skill Power
  x tier effect scale) and a Burn boost (+20% x Skill Power x tier effect
  scale, 2 turns). Reapplying keeps the stronger value and refreshes the clock.
  The holder's next skill or Flare that deals damage spends the Signal, which
  adds its value to that cast's damage bonus. A Signal lasts through the end of
  the next player turn (2 ticks; Skill Duration does not extend it) and stays
  if Vespera falls.
- **Ilyss.** When her skill or Flare removes a Weaken from at least one ally, she
  gains 1 Severance (max 3), once per player turn. Her Flare adds +10% heal
  per Severance and spends all before it cleanses, so its own cleanse can earn
  1 back. Nothing applies Weaken to bearers yet, so this cannot happen in
  ordinary play until enemies do.
- **Asteriel.** Skill 1 enters Shelter and Skill 2 enters Flourish. Changing
  from one path to the other adds 1 Promise (max 3); the first skill and a
  repeated skill add none. Her Flare grants Shields (45%, +8% per Promise) in
  Shelter or with no path, or Attack Up (+50%, +10% per Promise, 2 turns) in
  Flourish, then spends all Promise and keeps the path.
- **Serapha.** While she lives, an enemy that attacks while carrying a Weaken
  from Serapha gives her 1 Interval (max 3), once per enemy phase. A Weaken
  from another ally does not count (the strongest Weaken replaces a weaker
  one). Her Flare adds +5% Damage Reduction per Interval and spends all.

## Signature mechanics, batch 3 (D-477, Battle Flurry Phase 3 Step 2b)

**Status:** implemented on branch `battle-flurry-phase3`, not released (ships
with the rest of Phase 3). Kit text: [phase3-kit-drafts.md](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md#batch-3-elemental-war-10-owner-approved-2026-11-16).
Batch 1 and 2 shared rules apply (conditions read once before the cast;
signature clauses right after the cast's damage; a Passive works only while
its bearer lives; signature strikes use normal mitigation unless stated).

**Scope.** `radiantSignatureBearers` now also lists Nerithe, Orvella, Vaelor,
Caldrex, Solenne, Myrthen, Neralis, Varkhel, Seravelle and Velmira. Batch 4
signature data was inert until D-478. Batch 3 Leaders already ran as Conduit pairs
(D-456) and are unchanged.

**State (schema stays 8; unreleased).** New `signature` kinds, each validated:
- Counters `{ kind, count, latch }`: `stillness` (Solenne, 0-4), `season`
  (Myrthen: 0 Sprout, 1 Bloom, 2 Harvest), `current` (Neralis, 0-3),
  `tension` (Varkhel, 0-4), `cadence` (Seravelle, 0-3), `crosscut` (Velmira,
  0-3). `latch` records a once-per-enemy-phase (Tension) or once-per-turn
  (Cadence) gain; every latch reopens at the start of the player turn.
- `heat` (Caldrex): a counter (0-3). His Burn boost moved to the shared
  `burnUp` field in D-478.
- `survey` (Nerithe): `targetId` (a living enemy or `null`) and `count` 0-3;
  `count` is 0 exactly when `targetId` is `null`.
- `foundation` (Orvella): `null` or `durability`, `max` (the created
  durability, whole numbers) and `remaining` (turns, max 6).
- Vaelor has no state: his Beat is derived from the round
  (`radiantBeat(round)`: round 1 Tune, 2 Rise, 3 Crescendo, 4 Tune...).
- New `signature` event ops: `survey`, `foundation`, `foundation-absorb`,
  `beat`, `heat`, `burn-up`, `stillness`, `season`, `current`, `tension`,
  `cadence`, `crosscut`.
- A defeated enemy clears Nerithe's Survey on it.

**Shared kit rules.**
- **Signature stacks** are read once before the cast. They add to the skill's
  `perStack` power and to `perStack` effect values (Shields, heals, Attack Up),
  then `spend` clauses set the counter to 0.
- **Fold the Sea** is the only all-enemies skill that accepts a `targetId` (the
  current target); every other all-enemies or ally skill still rejects one.
  `radiantSkillAcceptsTarget` (in `radiant-kits.ts`) decides this for the
  engine and the pressure lab.

**Per bearer.**
- **Nerithe.** Her Normal hit fills 5 extra Luminosity (x Gauge Gain) and adds
  1 Survey to its target if it survives (max 3); a different enemy restarts at
  1 and the old enemy loses its Survey. Meridian Break and Ocean Beyond the Map
  strike the Surveyed enemy instead of the selected target. Meridian Break
  spends 1 Survey to ignore 25% of its Defense; the Flare ignores 20% per
  Survey and spends all of it (total ignore still capped at 80%; not scaled by
  tier). Fold the Sea moves all Survey to its selected living target; without
  a target, Survey stays.
- **Orvella.** Raise the Faultline creates a Foundation with durability 35% of
  Orvella's max Health (x Skill Power) for 3 turns; Worldweight Citadel creates
  one at 50% (x tier effect scale). A new Foundation replaces the old one.
  While Orvella lives, each enemy hit on an ally (Orvella included) loses
  `round(20%)` of its amount to the Foundation, up to its durability, before
  Cover and Shields; the Foundation is removed at 0 durability, at the end of
  its clock, or when Orvella falls. Keystone Reversal deals 270% with no
  Foundation; with one, 210% and it repairs 8% of her max Health (x Skill
  Power), up to the created durability. Worldweight Citadel first spends the
  Foundation for an exact strike on each enemy of 3 x its remaining durability
  (x tier damage scale), then creates the new one.
- **Vaelor.** Forked Cadence deals +30% on Tune; Resonance Cascade gives Vaelor
  Attack Up (+25% x Skill Power, 2 turns) on Rise; Last Chord of the Sky uses
  1500% on Crescendo. A living Vaelor announces each new step (`beat`) at the
  start of the player turn.
- **Caldrex.** The first enemy hit each enemy phase that damages his Health or
  Shield adds 1 Heat (max 3). Cinder Discharge adds +25% power per Heat; the
  Flare's Shields add +5% of max Health per Heat; both spend all Heat. The
  Flare's Burn boost (+25% x Skill Power x tier effect scale, 2 turns) makes
  every Burn tick from an ally deal that much more, even if Caldrex falls; a
  recast keeps the stronger value and longer clock. Detonations are not
  boosted.
- **Solenne.** Starts at 0 Stillness. Circle of Repose adds 2 (max 4). Each
  enemy hit on her spends 1 Stillness and loses `round(20%)` of its amount
  before Shields. The Flare adds +45% power and +5% Shield per Stillness, then
  spends all.
- **Myrthen.** Skill 1 or 2 advances the Season (Sprout, Bloom, Harvest). A
  skill or Flare cast in Harvest deals +35% and ignores 20% Defense, then the
  Season returns to Sprout. A Flare outside Harvest leaves the Season as is.
- **Neralis.** Gains 1 Current (max 3) when his Normal lands a hit, or when a
  heal from his skill or Flare restores Health (once per action; the Support
  squad heal, Health motes and Conduits do not count). Carry Them Back (+6%)
  and the Flare (+5%) add heal per Current, spend all, and their own heal can
  then earn 1 back.
- **Varkhel.** Gains 1 Tension (max 4) when his Normal lands a hit, and from the
  first enemy hit each enemy phase that damages his Health or Shield. Return
  the Strain (+45%) and the Flare (+55%) add power per Tension and spend all.
- **Seravelle.** While she lives, the first Normal hit by any ally each turn
  (hers included) adds 1 Cadence (max 3). Move as One adds +10% Attack Up per
  Cadence (x Skill Power) and spends all.
- **Velmira.** A Skill 1 or 2 that lands a hit on at least one enemy that was
  Weakened before the hit adds 1 Crosscut (max 3; once per skill), so Open the
  Seam's own Weaken does not count for that cast. Turn the Other Edge ignores
  20% Defense at 2+ Crosscut and keeps it. The Flare adds +90% power per
  Crosscut, ignores 30% Defense and spends all.

## Signature mechanics, batch 2 (D-476, Battle Flurry Phase 3 Step 2b)

**Status:** implemented on branch `battle-flurry-phase3`, not released (ships
with the rest of Phase 3). Kit text: [phase3-kit-drafts.md](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md#batch-2-rose-and-calamitic-6-owner-approved-2026-11-16).
Batch 1 shared rules apply (conditions read once before the cast; signature
clauses right after the cast's damage; a Passive works only while its bearer
lives; signature strikes use normal mitigation and damage multipliers).

**Scope.** `radiantSignatureBearers` now also lists Rosetta, Thornia, Crinso,
Ozriel, Ilvaris and Kaelith. Batch 3-4 signature data stays inert. Batch 2
Leaders already ran as Conduit pairs (D-456) and are unchanged.

**State (schema stays 8; unreleased).** New `signature` kinds, each validated
(enemy references must be distinct living enemies; counts and clocks capped):
- `quarry` (Rosetta): `targetId` (living enemy or `null`), `contributors`.
- `thorns` (Thornia): `traps`, one per enemy: `enemyId`, `charges`,
  `remaining`, `value` (strike coefficient, already x Skill Power and tier).
- `combo` (Crinso): `combo` 0-5 and `last` skill slot (`1`, `2` or `null`).
- `refusal` (Ozriel): `spent`, the allies whose save is used.
- `marks` (Ilvaris): `enemyId`, `stacks` 1-5, `remaining`.
- `incisions` (Kaelith): `enemyId`, `stacks` 1-3.
- New `signature` event ops: `quarry`, `contributor`, `trap`, `trap-strike`,
  `combo`, `refusal`, `mark`, `incision`.
- A defeated enemy leaves every ledger (Quarry clears; traps, Marks and
  Incisions on it vanish), alongside the batch 1 Shuriken return.

**Damage taken.** Fate-seared Marks (+10% per stack) and Incisions (+10% per
Incision) add to Expose in the same direct-damage factor (Normal, skills,
Flares, signature strikes), while their owner lives. Like Expose, they do not
affect Burn, generated damage or exact strikes (Wounds).

**Per bearer.**
- **Rosetta.** Golden Thorn Volley marks its surviving target as the Quarry
  (kept until replaced or defeated). Another living ally whose Normal, skill
  or Flare lands a hit on the Quarry becomes a contributor; contributors reset
  at the start of each player turn. Crimson Skyfall and Rose Beyond the Sun
  strike the living Quarry instead of the selected target; Skyfall adds +40%
  power per contributor. The Flare's Expose lands on the Quarry, and it heals
  each living contributor 20% of max Health (N7 basis, x tier effect scale).
- **Thornia.** A Thorn Trap (3 charges, 3 turns) strikes for 60% (Skill 1) or
  200% (Flare, x tier damage scale), both x Skill Power. A new trap on the same
  enemy keeps the stronger strike, more charges and the longer clock. When the
  trapped enemy's attack lands any hit on an ally (redirected and refused hits
  count), the trap spends 1 charge and strikes once, after the attack, while
  Thornia lives (source: her Passive). Shadow Rose Cleave spends 1 charge of
  its target's trap for a 100% strike. Trap clocks tick at the end of the
  enemy phase; an empty trap is removed.
- **Crinso.** After each Skill 1 or 2: a different slot than the last adds 1
  Combo (max 5); the same slot resets it to 0; the first skill only records
  the slot. Golden Edge ignores 20% Defense when the last skill was Crimson
  Rupture; Crimson Rupture uses 370% when the last was Golden Edge. Blossoming
  Cataclysm adds +200% power per Combo, ignores 45% Defense at 3+ Combo, then
  sets Combo to 0 (the last slot is kept). Normal Attack changes nothing.
- **Ozriel.** While Ozriel lives, the first enemy hit per encounter that would
  defeat an ally (Ozriel included) leaves them at 1 Health instead. A later
  lethal hit, even in the same attack, defeats them.
- **Ilvaris.** Unwritten Verse adds 1 Mark to its target; Tomorrow, Unwritten
  adds 2 to each enemy (not scaled by tier). Max 5 stacks; each new stack
  sets the clock to 2 turns (+ Skill Duration). Clocks tick at the end of the
  enemy phase.
- **Kaelith.** Each skill or Flare adds 1 Incision (max 3) to every enemy it
  landed a hit on and that survived, right after its damage. Glass Meridian
  reads the target's Incisions before the cast (+20% power each), then removes
  all of them from the target. Incisions have no clock.

## Signature mechanics, batch 1 (D-475, Battle Flurry Phase 3 Step 2b)

**Status:** implemented on branch `battle-flurry-phase3`, not released (ships
with the rest of Phase 3). Kit text: [phase3-kit-drafts.md](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md#batch-1-opening-and-flagships-10).

**Scope.** `radiantSignatureBearers` lists the bearers whose signature clauses,
`when` conditions, `alt` powers and Passive rules run: Infernis, Tizu, Flora,
Atmoso, Aurora, Bliss, Bruno, Disciple, Elise and Razor. Every other bearer's
signature data stays inert until its batch. Batch 1 Leaders already ran as
Conduit pairs (D-456), so they are unchanged.

**State (schema stays 8; unreleased).** Each bearer gains three fields:
- `seed`: Flora's Seed on that holder (`casterId`, `value` as a fraction of
  max Health, already scaled by Skill Power and Flare tier), or `null`.
- `cover`: Bruno's Cover on that holder (`casterId`, `share`, `remaining`), or
  `null`.
- `signature`: the bearer's own counters: Atmoso `cyclone` (Gusts 0-5 and the
  Cyclone), Elise `shuriken` (held + lodged = 2), Razor `wounds`; `null` for
  everyone else. Validation enforces each shape.
- New `signature` event (`op`, `bearerId`, optional `holderId`, `amount`) for
  presentation; damage events moved by Cover carry `redirected: true`.

**Shared rules.**
- Conditions are read once, before the cast changes anything.
- Signature clauses resolve right after the cast's damage, before enemy
  debuffs, heals, buffs and fills.
- A Passive works only while its bearer lives, unless its text says otherwise.
- Signature damage in a Flare scales with the tier damage scale (N3).
- Signature strikes (Cyclone, Shuriken) use the normal mitigation and damage
  multipliers (Expose, conditional Conduits, element).

**Per bearer.**
- **Infernis.** Unbroken Ember: Burn from any ally's skill or Flare is +30%,
  snapshot when applied, while Infernis lives (Conduit Burn keeps its basis).
  Flame Arc detonation: each target whose Burn came from Infernis takes
  `min(2, remaining)` ticks at once as Burn damage (no mitigation; a defeat
  sends the Health mote to Infernis), and those turns are removed.
- **Tizu.** Stillwater Guard: an enemy hit fully absorbed by Shields, at least
  one of them from Tizu's skill or Flare, gives its holder 8 Luminosity
  (x Gauge Gain), while Tizu lives. Redirected hits count.
- **Flora.** Root of Hope: Seeds (one per ally; a stronger Seed replaces a
  weaker one) heal their holder `value` x max Health at the start of the next
  player turn, after the round event. If Flora or the holder has fallen, the
  Seed withers. The heal's source is Flora's Passive, so her `healing`
  Conduits and Leader apply.
- **Atmoso.** Gale Cadence: while a Cyclone exists, each other living ally's
  Normal Attack adds 1 Gust (max 5). Cyclone Weave releases any old Cyclone,
  then creates one (2 turns, 60% + 20% per Gust, both x the Skill 2's Skill
  Power). At 0 turns, at the end of the enemy phase after Burn, it releases on
  all enemies. Razor Gale releases it now (x1); Sky Without End releases it at
  x3 (x tier damage scale). A release clears Gusts. A Cyclone whose Atmoso has
  fallen dissipates without damage.
- **Aurora.** Lens of Diminishment: every ally-applied Weaken (kit or
  Conduit) lasts 1 more turn while Aurora lives (6-turn maximum).
- **Bliss.** Tempo: Opening when no other living ally has acted this turn;
  Closing when every other living ally has acted. Alone, only Opening applies.
- **Bruno.** Cover: one Cover per ally; the same caster keeps the larger share
  and the longer clock. Each enemy hit on a covered ally moves
  `round(hit x share)` to Bruno while he lives. Faultbound Resolve reduces the
  moved part by 25%; Bruno's Defense and reductions do not apply to it, his
  Shields do. The moved part gives Bruno no incoming Luminosity. The share is
  fixed (not scaled by Skill Power or Flare tier). Cover clocks tick at the
  end of the enemy phase.
- **Disciple.** Shared Mindflame: each ally (Disciple included) that her
  skill or Flare Attack Up reaches gains 5 Luminosity (x Gauge Gain).
- **Elise.** Stormwheel Rhythm: Voltstar Cut lodges a held Shuriken in the
  target if it survives the hits; with none held it hits for 280%. A lodged
  Shuriken returns, without damage, when its enemy is defeated. A recall
  strikes each lodged Shuriken's enemy for `value` x Attack x Skill Power, then
  both return.
- **Razor.** Unbroken Night: Health lost to enemy hits (not Shield-absorbed,
  not redirected, not Burn) adds Wounds; healing does not remove them. A spend
  strikes the target for exactly Wounds x value (x tier damage scale for the
  Flare), with no mitigation, then Wounds reset. With no living target, Wounds
  are kept.

## Skill 1 / Skill 2 engine framework (D-474, Battle Flurry Phase 3 Step 2a)

**Status:** implemented on branch `battle-flurry-phase3`. Not released: the
UI grid (Step 3), the signature mechanics (Step 2b) and the 3-member retune
(Step 4) ship with it in one release and one authority deploy. Approved rules:
D-473 and [phase3-kit-drafts.md](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md).

**Kit data.** `src/content/radiant-kits.ts` holds Skill 1, Skill 2, Flare
(Ultimate values) and the Passive for all 32 released bearers. Generic clauses
already run in the engine: damage, Burn, Weaken, Expose, Attack Up, Defense Up,
Damage Reduction, Luminosity Gain Up, Health Over Time, heals, Shields, fills,
cleanse, ignore-Defense and damage bonuses. Bearer-specific clauses have no
effect until their Step 2b batch: `signature` effects, `when` conditions,
`perStack` adds and `alt` powers. The old generic Flares and squad-stat Passives
are removed.

**Skill action.** `{ type: 'skill', bearerId, slot: 1 | 2, targetId? }`:
- Costs 25 and 40 Luminosity (N2). Skill Efficiency discounts are capped at
  50%, with cost floors of 1 for skills and 70 for Flares. A floor only limits
  a discount; it never raises a cost above its base.
- A target is required exactly when the skill has a one-enemy part.
- Skills and Flares drop no Gauge orbs (N1).
- The `skill` event records the slot, name and cost paid.
- The bearer is added to the turn's `skilled` ledger.

**Resolution order** (skills and Flares share one resolver):
1. Spend the cost.
2. Damage: one total per target split across the hits, last hit takes the
   remainder (N8).
3. Enemy debuffs.
4. Heals and Shields.
5. Ally buffs and cleanse.
6. Fills.
7. Support squad heal.
8. Conduit processing.

Heals and Shields resolve before buffs so that a recipient's heal and its
statuses present as one impact. No rule depends on that order.

**Damage.** `power x Skill Power x (1 + Flare Conduit (Flares only) +
cooperation + kit damage bonus)`, times `(1 + Expose) x conditional damage
Conduits/Leaders x element`. Defense is multiplied by
`1 - min(80%, pierce + kit ignore)`. D-473 O2: the conditional Conduits now
boost skills too.

**Skill stats (N4).**
- Skill Power = 1 + role (Attacker +0.5, Support +0.25) + the slot's
  ascension Imbue (+0.5, O3).
- Skill Power scales skill and Flare damage, Burn, heals, Shields and
  buff/debuff strength. It does not scale Normal Attack, fills or
  Conduit-generated effects.
- Skill Efficiency = the slot's Imbue (+5%).
- Skill Duration = 0, with a 6-turn maximum.
- Gauge Gain = 1 + Luminosity Gain Up. It multiplies every Luminosity gain,
  rounded once: Normal drop, incoming hit, fills and Conduit grants.
- Flares keep their form, rank (+1%) and `lastFlare` power, plus tier scaling:
  Glimmering 75% damage, 85% effects, 8 hits; Sparkling 50%, 70%, 4 hits.

**Heals and Shields (N7).** Kit heals and Shields are a % of the
**recipient's** max Health x the caster's Skill Power, then the existing
`healing`/`shielding` Conduit bonuses apply. Conduit heals and Shields keep
their Recovery/Defense basis until Phase 4.

**Categories (N6).**
- Bearers hold Attack Up, Defense Up, Damage Reduction, Luminosity Gain Up,
  Health Over Time and Weaken. Enemies hold Weaken, Expose and Burn.
- Each holder has at most one entry per category. The stronger effect replaces
  the magnitude and the source; the duration becomes the longer of the two.
- Caps are applied when an effect lands and enforced by state validation:
  Attack Up and Defense Up +100%, Reduction 75%, Gain Up +100%, HoT 30% of max
  Health, Weaken 50%, Expose +80%. Burn has no cap.
- Conduit-generated statuses use the same categories and caps.
- Clocks tick at the end of the enemy phase: Burn deals damage first, then
  every category ticks, and HoT heals before it ticks.
- The status presenter shows one row per category with a turn clock.

**Role traits (O5).**
- Tank: +50% Defense. Support: +50% Health. Both are baked into the frozen
  stats.
- Each Support skill and Flare heals all allies 4% of max Health (source
  `role`). This heal is not scaled by Skill Power or Conduit bonuses and never
  comes from a Normal Attack.
- Enemy single-target picks weight Tanks 1.25 against 1 on the same single
  `targetSeed` roll. There is no extra draw and no new stream. Scripted
  lowest/highest patterns still override the weighting.
- Resonance remains unapplied in Radiant (D-473: unchanged until the retune).

**Health motes (N5).** An enemy defeat drops one Health mote. It heals the
bearer whose damage defeated the enemy 10% of max Health; for a Burn defeat,
that is the Burn's caster. No mote drops if that bearer is defeated, so motes
never revive. The `health-mote` event follows `defeated`. It is not a `heal`
event, so it triggers no Conduits. The mote is deterministic and uses no RNG.

**Defend removed (O1 interim).**
- The `defense` action, `guarding` and the `guard` event are gone. Settle logs
  that contain `defense` are rejected.
- `guard-charge`, `guard-shield`, `guard-heal` and `guard-team-shield` fire on
  the bearer's own skill.
- `guard` reduces incoming damage while the bearer is in `skilled` (its own
  amount only, with no 50% base).
- Right-click and D open the skill fan (D-479). F and Up Arrow still cast the
  Flare.

**Versions.**
- Combat-state and frozen-run schemas are **9** (D-493 release). Versions 3-8
  retire read-only with the standard notice.
- The media type is `radiant-continuation-v5`.
- Saved Normal drops accept any positive whole amount, because Gauge Gain
  varies it.

**Pressure lab.**
- `balanced` plays a ready useful Flare first, then Skill 2, then Skill 1,
  then a Normal. An endangered bearer prefers a non-damaging skill.
- `support-only` uses only non-damaging skills and otherwise ends the turn.
- The `defenses` metric is now `skills`.

**Open items.**
- Nothing applies Weaken to bearers yet, so Ilyss's cleanse and the "reduces
  Weaken on allies" Leaders have no effect until enemies gain debuffs.
- Kit text, Skill stats and the skill fan: implemented in D-479.

## Battle Spectacle: GPU effect layer and beats (D-484, Spectacle step 2)

Presentation only, so no server deploy. It implements the approved visual
rules R1 to R7
([D-483](Future%20Plans/battle-flurry-overhaul.md#step-1-proposal-visual-rules-approved-d-483))
and replaces the Phase 2 canvas effects (`RadiantCanvasEffects` and its
per-bearer glyphs are retired).

- **One GPU layer.** `GpuBattleEffects` (`src/vfx/gpu-effects.ts`) starts one
  transparent Phaser WebGL game on the first battle and keeps it for the
  page. `SpectacleScene` (`src/vfx/spectacle-scene.ts`) is fixed full screen,
  pointer-transparent, at z-index 4, between the field and the DOM effects.
  Its world origin is the top-left of `.radiant-field`, so effects follow
  scroll and shake. The game loop sleeps when no effect is live. The menu
  backdrop sleeps during battle.
- **Textures.** 20 grayscale textures from the VFX library
  (`src/vfx/vfx-textures.ts`: AVIF with one PNG retry). At boot each texture
  is rebuilt as white with alpha equal to its brightness, and a custom "glow"
  blend adds color while alpha composites normally. Light therefore
  brightens the page; it never paints black squares. Each texture is drawn
  once at boot so first-use GPU uploads do not land on the first hit.
- **Interim look (owner, 2026-11-18).** One effect per tier, tinted by the
  caster's element (the same tints as the HUD accents). Per-bearer layers
  come in Step 4.
  - Wind-up: light and motes gather into the caster.
  - Travel depends on the kit:
    - melee kits (motions slash, thrust, hammer, twin, guard): one cut
      across the target, two crossing cuts from Skill 2 up;
    - ranged kits (bow, cast): an orb with a spark trail;
    - support kits (target `none`): a pulse from the caster to every ally.
  - Impact: a white-hot core, tinted rings, streaks and a particle burst.
    The burst grows from Normal to Skill 1, Skill 2 and a Convergent Light
    hit, with a larger finisher on the last damaging hit.
  - Enemy hits use a neutral burst tinted by the enemy's element.
- **Beats (R2).** `beatPlan` (`src/vfx/spectacle-timing.ts`) gives wind-up,
  travel, impact and aftermath per tier:
  - Normal 0.45 s;
  - Skill 1 0.85 s;
  - Skill 2 1.2 s;
  - Convergent Light 1.5, 1.9 or 2.4 s (Sparkling, Glimmering, Ultimate).

  The impact beat is split across the action's hit frames, and
  `effects.impact` resolves after its slot. Recoil and particles overlap the
  next hit, and the enemy phase waits on `effects.idle()`. Damage numbers
  spawn on their impact frame. The caster dashes about a third of the way to
  the target (melee), braces (ranged) or rises (support) through wind-up and
  travel, then returns. The Convergent Light cut-in lasts its wind-up and
  travel time.
- **Screen tools (R2).** These land on the first damaging hit. A Convergent
  Light instead saves them for its finisher and adds a light shake on its
  first hit.

  | Tier | Shake | Hit-stop | Flash | Other |
  |---|---|---|---|---|
  | Normal | 2 px | none | none | |
  | Skill 1 | 3 px | 40 ms | none | |
  | Skill 2 | 5 px | 60 ms | soft | |
  | Convergent Light | 8 px | 90 ms | full, on the finisher | 30%, 42% or 55% field dim through the action; 1.06 field zoom |

  - Hit-stop pauses every WAAPI animation and the GPU clocks together.
    Overlapping requests take the longest, never the sum. It never changes
    outcomes, RNG or receipts.
  - `FlashGovernor` allows at most three full flashes in any second
    (WCAG 2.3.1) and softens extra ones.
  - Flash and dim cover the field only, not the HUD.
  - Enemy hits use their D-491 tier tools (Spectacle step 6, below).
- **Speed, Settings, Skip.** GPU time scale follows 1x, 2x and 3x, freezes
  while Settings is open and has no delta smoothing, so it stays in step with
  DOM animations after a frame stall. Skip, Exit, Retry and Continue cancel
  every GPU effect, wait, dim and hit-stop at once.
- **Reduce motion (R6).** No lunge, shake, zoom, flash, dim or particles.
  Each impact shows one static ring in the attacker's element color plus its
  number, for 200 ms (speed-scaled). The DOM effects layer stays visible only
  for these static cues.
- **No WebGL (owner, 2026-11-18).** If the GPU layer cannot start, or before
  its textures load, each impact shows the same static element ring. DOM
  motion (numbers, drops, lunge, shake) still plays.
- **Performance (R7).** The live particle cap is 700 at high quality and 300
  at low. Quality starts low on devices with 4 or fewer cores, or 4 GB or
  less memory. It steps down for the session after one second averaging over
  22 ms per frame. Lower quality only scales counts. Development builds and
  `?spectacle-stats` expose `window.lastLightSpectacleStats` (quality, peak
  particles, frame times).
- **Review captures.** These come from the dev preview (`battle-preview.html`)
  with `node tools/capture_frames.mjs --battle <tier> --stream`:
  - `--stream` uses the browser screencast, so capture does not stall
    GPU-timed effects;
  - the preview's Convergent Light tier picker with `--flare-tier` reaches
    Glimmering and Ultimate;
  - `--battle enemy` captures an enemy phase;
  - `--speed` and `--reduced` set battle speed and Reduce motion.

## Battle Spectacle: element base sets (D-485, Spectacle step 3)

Presentation only, so no server deploy. It implements rule R3 on the D-484
layer. `src/vfx/element-styles.ts` holds one style per element plus
`neutral` (no element; the unchanged D-484 look). Each style has:
- **Palette.** Three tones (owner choice): a white-hot core, the HUD color
  (`elementTints`) and a deeper edge. Particles fade core to main to edge
  over their life. Core-toned layers stay white-hot.
- **Shapes and motion.** All shapes are grayscale VFX library textures:

| Element | Ranged travel | Impact ring / burst / heavy | Particles | Melee overlay |
|---|---|---|---|---|
| Infernic | spinning flame orb, ember trail | ring-solar / radial-spikes / flare-burst | embers and flame tongues rise | plasma-core flame tongue |
| Oceanic | tide beam that sweeps across | ring-dripping / ripples / ground splash | droplets and mist fall | standing wave |
| Atmospheric | instant flickering storm bolt | ring-sparkle / x-cross / radial streaks | fast, short streaks | storm bolt |
| Botanic | spinning bloom, petal trail | ring-thorned / petal bursts | petals tumble, thorns fall | petal spray |
| Tranquilitic | turning runic ring orb | ring-runic / sigil-circle / ring-cosmic | slow motes and crescents float; layers linger | glyph stream |
| Chaotic | fissure lance | shatter-web / crack-burst / shatter-burst, smoke on Skill 2+ | rock and crystal shards fall | fissure |

- **Tier escalation.** It is shared by every element (a test enforces it):
  - from Normal through Skill 1 and Skill 2 to the finisher, the particle
    count never drops and the largest layer grows;
  - each Convergent Light hit is at least as large as a Skill 2 hit;
  - the finisher has the most layers.
- **Wind-up.** Element motes gather in. Skills also turn the element's sigil
  under the caster.
- **Support.** The pulse uses the element's ring. Support and status
  particles always rise.
- **Enemies (owner choice).** Enemy hits use the attacker's element set at
  the enemy size, which is smaller than a player Skill 1. D-491 (step 6) adds
  telegraphs and tiers; only the boss special reaches Skill 2 size.
- **Unchanged.** Timing, screen tools, the flash governor, Reduce motion and
  the no-WebGL static rings (they use the HUD color), the particle caps and
  Skip are all as in D-484.
- **Textures.** The GPU layer loads 46 textures (budget 50): 28 were added;
  two that were never drawn (`glow/glow-orb`, `impacts/impact-ellipse`) were
  removed. Burst emitters are created per element and tier on first use.
  The color textures `ring-fire`, `arc-flame`, `ember-drop`, `bloom-flower`
  and `ring-eclipse` are not used, because only grayscale textures are
  allowed. `beams/lightning` is not used either: its gray background would
  draw a visible box.

## Flurry presentation (D-472, Battle Flurry Phase 2)

Presentation only: combat rules, events, rewards, receipts, the `settle`
replay and the authority are unchanged, so no server deploy.

- **Overlapping actions.** Each tap starts its presentation at once
  (`RadiantBattleView.queuePresentation`), so the members of a squad attack
  together. When a tap completes the round, its response also carries the
  enemy phase. That enemy phase starts only after every earlier presentation
  and this action's own drops have finished. The first enemy-phase frame is
  any frame with an enemy-sourced event, periodic damage, a clock tick or the
  round event.
- **Readout never rewinds.** Each frame has a key (action order, frame order).
  HP, Shields, statuses and Luminosity update only from a newer key, so an
  older action that finishes late cannot show stale values. When nothing is
  playing, the screen shows the live run exactly.
- **Effects.** Superseded by the GPU layer (D-484, above).
  `impact(frame, action, state, beats, finisher)` takes the presented action,
  or `null` for enemy frames, so effects that overlap never share context.
- **Damage numbers.** One floater per damage (Health lost; Shield absorption
  shown as "Shield −N"), heal ("+N") and Shield ("Shield +N") event, with
  exact values. Numbers on the same target stack upward. An elemental
  advantage hit (`elementDamageMultiplier` > 1, direct only) is larger and
  tagged "Weakness". Radiant has no critical hits, so there is no critical
  flair.
- **Drop pour.** Prismatica motes fly from the struck enemy into the Haul,
  and each landing adds its exact share, so the Haul counts up as motes
  arrive. Gauge orbs fly to the bearer's card in about 0.72 s. Materials
  are known only after the save, so once `settle` is acknowledged they pour
  from the defeated enemies. Then the results open (save before celebration
  still holds). Skip goes straight to the saved results.
- **Electrified gauges.** A gain in Luminosity plays a short crackle on that
  bearer's gauge (`is-surging`). A ready Flare adds a looping arc on the card
  frame that gets faster and brighter by tier.
- **Flare cut-in.** `radiantFlareCutin` (`battle-cutin.ts`) reuses the shared
  portrait panel: bearer portrait, tier, display name and Flare name. It
  lasts the Convergent Light wind-up and travel beats (D-484).
- **Shake.** Player actions follow the D-484 tier shakes. In the enemy
  phase, at most one shake per action: medium on a defeat, light on an enemy
  hit.
- **Speed.** A HUD text button cycles through 1x, 2x and 3x. When the
  Settings control is mounted it saves the choice (`last-light.battle-speed`).
  Every DOM animation, GPU clock and CSS crackle scales with it.
- **Reduce motion and Skip.** Under Reduce motion there are no motes,
  cut-in, crackle or pour, and the saved values show immediately; each impact
  shows a static element ring and its number (D-484). Skip
  cancels every active presentation and shows the live run and Haul.
- **Measured** (headless Chrome, development preview, three-member squad,
  1x): the three-tap flurry with its Prismatica and Gauge pour finished in
  about 1.8 s. That is under the 3 s target, and the material pour adds
  about 1.7 s after a victory save.

## Device-run encounters, settle replay and squad cap 3 (D-471, Battle Flurry Phase 1)

**Encounter flow.** `start`, `continue` and `retry` still go to the authority,
which freezes the run and its seeds as before. Inside an encounter every input
resolves **instantly on the device** with `applyRadiantTurn`
(`src/online/battle-run.ts`), the same pure step the authority uses: one player
action and, when it completes the player phase, the whole enemy phase on the
run's `targetSeed` stream. No network request is made per tap. When the
encounter ends (victory or defeat), the client sends one `settle` operation with
the ordered action log (at most 1,000 inputs). The authority replays the log
on its stored encounter start and rejects any illegal input, any input after
the encounter ended, or a log that does not finish the encounter. It then saves
the outcome, the Haul and the loot with one revision bump and one receipt
(`radiant-study:v2:{run}:{encounter}:{request}`). The reward celebration plays
only after that acknowledgement. Retries reuse the request ID. If the saved
result differs from the device's playback, the saved result is shown. If the
replay is rejected, nothing is saved and the encounter restarts from its saved
start.

**Turn order.** Members act once per round in any order (tap order is the
replay order). **End Turn** (`end-turn`, key E) marks living members who have
not acted as done, without acting; the enemy phase follows. Taps are accepted
while earlier actions are still animating; the next round opens once the
enemy phase has been shown.

**Haul.** Prismatica paid by hits (the same per-enemy damage ledgers as before)
fills a visible Haul counter during the encounter. Nothing is saved until the
settle: defeat saves the Haul earned so far, and quitting or exiting
mid-encounter forfeits that encounter's unsaved Haul. Rewards already saved by
earlier encounters are never removed. Retry after a settled defeat keeps the
paid ledgers, so the same Health loss never pays twice. Operations other than
settle that pay nothing no longer add an empty receipt.

**Resume.** A combat-only log (`last-light.radiant-log`: run, encounter,
revision, actions) lets a reload replay the encounter on the device. It never
grants anything; it is discarded when it no longer matches the saved run.

**Squads.** Squads, saved loadouts, Team/Home UI, battle entry and every
authority check allow **one to three** members. Stored squads and loadouts
saved earlier with four to six members load unchanged. They display, enter
battle and equip as their first three, and are physically trimmed only when the
player next saves that squad or loadout (rename keeps members). In-squad
protection still covers every stored member until that save. Enemy formations
are not yet retuned for three-member squads; Calamity, tuned for six-member
teams, is harder until the Phase 3 retune (owner choice).

**Versions.** Combat-state and frozen-run schemas are **7**; versions 3–6
retire read-only with the standard notice (rewards already saved are kept).
The continuation media type is `radiant-continuation-v3`. Older clients are
told to refresh, and the per-action `action` operation is rejected. A `settle`
body may be up to 128 KB; other Radiant bodies keep the 8 KB cap.

**Flare recovery.** Radiant has no Flare next-turn recovery; the Luminosity
cost alone gates Convergent Light (D-470). Legacy recovery text applies only
to the retired legacy engine.

## Distinct Leader and equipment mechanics (D-456; local-only)

The current working tree replaces the generic Leader damage bonus and repeated
Master templates with 32 authored Leader effect pairs and 195 distinct
ordinary/Master combinations. Shared definitions and complete descriptions
live in `src/content/combat-kits.ts` and `src/content/conduit-effects.ts`.
This changes the actual local/online engine, not just the displayed text.

Only the fixed first member supplies a Leader Skill while alive. Its effects
are granted to living matching-element recipients; an explicitly described
ally-support effect may then benefit other elements too. Evolution, Leader
Imbue and Leader-enhancing equipment scale authored magnitudes. Examples:
Infernis improves Normals and native Burn, Tizu improves Defense and defending
Shields, Flora improves healing and heals the most wounded ally each round,
and Elise improves the first allied action and Defense piercing.

Conditional direct-damage bonuses never amplify generated or periodic packets.
Native Burn separately snapshots its Burn-power bonus and elemental matchup.
Native healing/Shield amplification does not amplify equipment-generated
healing/Shields. Total incoming reduction retains its existing 20% damage-taken
floor. Shields still last until broken.

The processor uses one native-event ledger and distinct gear/Master/Leader
provenance. Generated output cannot trigger another equipment effect. Incoming
triggers are once per round per owner and effect bundle, not per hit. Positive
effective native healing is required for healing triggers. Generated splash
cannot grant a second damage-reward drop or become a native direct-kill
trigger. Shield-break detection precedes generated replacement Shields, so
slot order cannot hide a break. No trigger revives defeated members.

The baseline Luminosity sources below are unchanged. Authored entry, Defense,
Flare, healing, direct-kill, incoming-damage and round grants are explicit
bonuses, with the same personal capacity limits. They are not new baseline
charge for all characters.

Combat-state and frozen-run schemas were **6** here (now 7 under D-471). Versions 3/4/5 retire
without load-time writes, preserving account data, revision and saved rewards.
New battles freeze current equipment; reload/Continue retain it, and changing
menu equipment never modifies an existing run. The matching authority bundle
is generated locally; these changes have not been published or deployed.

## Convergent Light ranks and personal Luminosity (2026-11-12; Max Level follow-up deployed)

The live replacement supersedes earlier shared Shattering Light charging.
Each Element-Bearer has a saved **Convergent Light** rank from 1 to 20; missing
legacy ranks read as Rank 1 without a load-time write. A rank requires five
character levels. Ranks 1–5 are Sparkling, 6–10 are Glimmering (Evo.4+), and
11–20 are Ultimate (Evo.6+). The level/evolution cap is enforced by local and
online transactions. Rank-ups use the existing level-cost schedule at that
rank's level milestone and save the rank and payment atomically. Character
growth also offers Max Level: it previews the total cost for the highest
consecutive affordable ranks within the character's rank and evolution caps,
then applies that plan in one validated transaction. Each rank above Rank 1
increases Convergent Light effect magnitudes by 1%.

Luminosity is personal. A bearer holds up to its kit's 100 Luminosity capacity,
doubled to 200 from form 4. A damaging Normal hit grants 10 to its living
attacker and a separate 1 to each other living same-element ally. Each
surviving direct incoming hit, including one fully absorbed by a Shield, grants
10 to its recipient. Flares, defeats, Defense, round starts, Conduit-generated
damage and periodic damage grant no baseline Luminosity; explicitly authored
Leader/equipment grants are exceptions under D-456. Sparkling activations cost 100;
Glimmering and Ultimate activations cost 200. The active tier is determined by
the bearer's saved rank; no shared Shattering Light meter remains.

Each Element-Bearer keeps its named evolution-enhanced Flare and Prism-base
(Equinox/Corona/Aegis/Solstice/Prism), simple **Passive Skill**, and fixed-first
**Leader Skill**. Preserve Health, Attack, Defense, Recovery, levels,
evolutions, holdings and equipment.

Sparkle/Shimmer/Lustrous attacks use 4/8/12 real hits. One authored total is
split across those hits rather than repeated per hit, with a minimum of one
damage per hit and no post-defeat hits. Enhancement is automatic with
evolution, without new spending. Existing saved investments remain applied.

Living squad passives add rather than multiply. The fixed first member's
authored Leader effects apply to matching-element recipients only while that
leader lives; another member is never promoted after defeat.

Infernic is weak to Oceanic, Oceanic to Botanic, Botanic to Atmospheric,
and Atmospheric to Infernic. Advantage is x1.5, reverse disadvantage x0.75,
other pairings x1. Tranquilitic and Chaotic deal x1.5 to each other.
Burn snapshots that matchup and applicable native Burn-power bonuses when applied,
without Defense mitigation or personal charge. Later leader defeats do not
alter an existing Burn snapshot.
Ordinary Conduits retain their IDs/ranks/eligibility and use one/two simple
bonuses; personal Masters retain their existing Prism-base profiles.

## Live Radiant encounters and continuity (2026-11-10)

Radiant combat is used by normal online and local encounters throughout the
game. Its actual enemy statistics use the live calibration (`radiant-trio-v2`
since the D-493 retune; `radiant-trio-v1` from D-481 and `authored-control`
before that, and encounters already underway on either may finish); activity strength panels display those calibrated Health,
Attack and Defense values. Earlier legacy-combat and preview-only sections below are historical
where they conflict with the current
[Radiant specification](Future%20Plans/combat-system-specification.md).

On Continue, each member's personal Luminosity and the frozen squad/loadout persist.
Staged encounters restore squad Health, revive defeated members and clear
encounter effects. Training instead carries forward Health, defeated members,
Shields, statuses, guard and Shield ordering. Retry restores the encounter's
frozen initial state without paying an already-rewarded kill or damage prefix
again. Quitting or exiting never removes saved rewards. Under D-456, older
version-3/4/5 runs retire read-only rather than continuing under changed
equipment rules; incompatible clients must refresh.

## Encounter rules 19 and Radiant presentation proposal (2026-11-09)

On the current Radiant branch, ordinary staged formations grow from two to six
enemies; Training grows from three to six, while Story ordinary encounters
remain capped at two for single-starter progression. Heaven/Abyss stages1-4
also retain solo encounters on the current caps schedule, with historical
schedules/layouts differing. Stage bosses remain solo and receive 10% more
Health without an Attack increase; the separately calibrated Calamity bosses
remain unchanged. Existing reward-roll totals are
preserved through fixed carriers, and all defeated authored enemies still
count for discovery. The current encounter-rules version is 19.

The [battlefield comparison and proposed staging](../Art/ui/Combat%20Overhaul.md#screenshot-comparison-and-corrected-battle-composition-target)
are presentation design, not an implemented combat-rule change. Prior rules17
and other dated entries below remain historical.

## Moon authored-rule corrections: rules17 (2026-11-07)

Maerion's first Master now counts direct Shield absorption in [Unreturned],
excluding redirected damage from that added receipt and retaining its85% cap.
Vespera gains at most one [Beacon] per player turn when allies spend [Signal].
Asteriel's first Master raises [Promise] capacity to4, matching its authored
specification; the base capacity stays3. No combat coefficients, action costs
or recovery values change in this measured tuning pass.

Combat rules17 supersedes16 and uses the existing historical-encounter restart
path. Frozen squad/progress/equipment/investments remain; saved rewards and
holdings are retained. Stale action input is not executed on the restarted
encounter. Both client and authority must ship matching rules17.

## Shared status wording and Master scaling (2026-11-03)

Burn and Weaken use shared status semantics, not per-character status variants.
Concise ability descriptions name these effects and retain authored differing
potency/duration; general behavior lives in the glossary. Description cleanup
alone does not change existing combat math or source ownership.

Generated Conduit effects do not receive Skill Power implicitly. Equipment
stats and native ability enhancements still affect the authored ability.
Owner explicitly accepts existing Master-specific scaling, including
Vaelor's Thunder Choir attack buff. New effects must state their intended
scaling rather than assume it. See the [tooltip standard](menus-and-inventory.md#in-game-description-standard-2026-11-03).

Caldrex's Counterstroke Recoil Foundry retaliation explicitly can critically
hit under its approved tooltip. This is a named Master exception, not global
critical eligibility for generated Conduit damage. Seedtrace's survivable
Health substitution retains normal Last Flare Gauge eligibility and recovery.

## All character-kit damage can crit (D-415)

Owner explicitly includes ongoing and triggered native damage, not just direct
ability impacts. Burn ticks, Burn detonations, Cyclone releases, recalled
Shuriken/convergence, Wounds strikes, Thorn Trap retaliation/charge spends and
Foundation demolition now roll Critical Rate and apply Critical Damage
Multiplier, including existing Elemental Crit overflow. Captured-kit Burn uses
the same critical eligibility. Direct attacks keep their existing resolution.

Every damage packet rolls its own outcome on the combat RNG; a critical
application does not pre-multiply stored Burn or other delayed potency.
Delayed packets use their living owner's critical stats when they resolve.
Immediate follow-ups share their activation's applicable bonuses through the
same critical-hit helper as direct impacts. Stored Skill Power/potency still
scales once; Defense, bypass, Shields, actual Health damage and rounding
remain in their existing order. Skill/action-specific equipment conditions
remain scoped to those actions.

These packets do not become extra Attack Actions or earn extra Gauge,
Instructions or recursive Conduit procs. Conduit-generated damage remains
under its existing non-critical rules unless an effect explicitly permits
criticals (such as Counterstroke Recoil Foundry). Native resource gains, costs,
cooldowns, recovery, rewards and independent reward RNG are unchanged.
The added combat critical rolls intentionally change subsequent seeded combat
outcomes. Rules13 restarts historical frozen encounters through the existing
compatibility path, preserving frozen investments and saved rewards.

Thorn Trap type is the authored `empowered` flag, not a damage threshold.
Skill Power cannot turn Gilded Thorn Guard's ordinary trap into an empowered
one. Refreshing an existing empowered trap preserves its type and damage.
The [description audit](conduits.md#complete-description-and-keyword-audit-d-415)
also fixes owner-confirmed Cinder Testament and Rosegarden implementation
mismatches; no hostile stat curves are changed.

## Non-Calamitic global calibration (D-404)

The [canonical capability audit](roster-capability-audit.md) excludes Calamitic
Conduits but retains personal Masters. Its
[global usage declaration and native-encounter calibration](enemy-benchmark-calibration.md)
own modeled progression bands, acquisition limitations, exact185-level stats,
paired before/after results and repeatable EX+3 solutions. Zero-Defense paper
DPR is not an enemy-clear estimate; there is no telemetry establishing an
actual average account.

Keep levels1-80 unchanged. Later hostile stats use smoothstep-interpolated
Health/Attack/Defense factors on the unrounded D-385 curve before its single
rounding step. Anchors:80=1/1/1;100=1.2/.95/1;120=1.4/.9/.95;
140=1.5/.82/.9;145=1.5/.8/.9;160=1.5/.7/.875;
170-185=1.5/.6/.85. This lengthens late fights while lowering burst and
Defense requirements. Absolute stats remain monotonic; post80 step growth
stays below9%, with bounded smooth approach changes.
Playable/captured growth, abilities, gear effects, authored encounter levels,
gates and rewards are unchanged. Calamity tier multipliers remain1.03/.98/1.
Combat rules11 uses the existing client/server historical-run restart path;
frozen squad/equipment and already-saved rewards remain intact.

The D-398/D-385 exact stats and pre-D-404 measurements below are historical.
D-404 performance tables also predate D-415 critical eligibility; see the
[current measurement boundary](enemy-benchmark-calibration.md#rules13-critical-damage-remeasurement-d-415).

## Calamity tier adjustments (D-398)

All12 activities now use level145/160/170 for EX+1/2/3. After the shared boss
curve, multiply Health/Attack/Defense by1.03/0.98/1 respectively and round.
The shared growth curve, critical profile and all non-Calamity enemies remain
unchanged. Earlier145/160/185 tables below describe their historical shared
curve, not current adjusted Calamity encounters.
[Current exact stats and simulation evidence](calamity-mode.md#isolated-stats-and-measured-difficulty)
cover20,736 baseline/candidate/actual fights, unchanged legal Conduit builds,
all12 EX3 boss clears, and the retained difficulty ordering.

## Shared battle presentation (D-392)

The [shared HUD contract](menus-and-inventory.md#shared-battle-hud-d-392)
applies to Story, Training, elemental dungeons, infusions, currency farms,
Machines, Roses, Elemental War and Calamity. Allied HP/Gauge and bounded
status readouts now belong to bottom selection cards, superseding D-390's
allied field-card placement. Enemy HP remains on the field; selected enemy
modifiers remain visible above it. Damage/healing/Shield event snapshots
patch the cards at impact without moving floating numbers or VFX off sprites.
The current [D-396 slim stats bar](menus-and-inventory.md#slim-battle-stats-bar-d-396)
supersedes visible allied cards: inspection dialogs own HP/Gauge, full statuses,
Conduit text and attributed enemy marks. Internal impact readout nodes remain
hidden, preserving event-order presentation; floating numbers stay on sprites.
Stats inspection is read-only and does not select an acting member.

Only the four existing actions are shown. Combat rules10, action costs,
cooldowns, Gauge, RNG, authority/persistence, enemy balance, results and
cut-ins are unchanged. Existing artwork scale metadata and sizing limits are
retained; the new dock does not shrink sprites to its reduced field height.
[D-393 spacing/control polish](menus-and-inventory.md#battle-spacing-and-shared-control-polish-d-393)
fixes formation anchors, reserves status height, separates the target heading,
and aligns the dock's styling/tab order with the rest of the game. Sprite
padding no longer steals adjacent hit targets. No combat rules change.

## Glassroot, Stasis and bounded field status cards (D-390)

Glassroot Gimbal grants +5% [Skill Power] per complete **450** maximum
[Health], including equipment and live Health auras. The coefficient still
upgrades to +7.5% at +5; the threshold stays450 and conversion remains uncapped.
Recomputing an aura must not compound Skill Power or heal existing HP.

Stasis Reliquary rolls only when an enemy direct hit breaks a positive
[Shield] **and has spillover into Health**. Its chance at +0..+5 is
**10/12/14/16/18/20%**, using the existing seeded combat stream. A success
blocks only that hit's remaining Health damage, including intercepted native
Cover hits. Later hits are not protected. Only a success schedules the
following Enemy Turn's fixed +25% enemy attack damage penalty and protection
cooldown. Failed rolls, unshielded hits and exact Shield coverage never schedule
the penalty; ineligible hits do not consume a Stasis RNG draw.

Combat rules10 supersede rules9. Existing mismatched encounter snapshots use
the normal safe restart with frozen equipment/investments and saved rewards.
There is no account migration, refund, equipment removal or load-time write.

Field cards keep HP and Gauge outside a bounded40px status tray (23-40px,
based on the available row height on desktop). Stasis has
short field badges; native descriptions and forecasts appear only in the
Battle menu. Long status/value lines truncate visually rather than expanding
the formation; long names use one ellipsized line without reducing font size.
A field hint points to the full Battle menu reference, which
retains all live values, prose and clocks without this height limit. Existing
impact snapshots and update hooks remain intact. Crit sizing is unchanged.

Validate numerical thresholds, every upgrade's proc boundary, success/failure,
later hits, next-turn clocks, exact Shield absorption, Cover/Pale interactions,
serialization and rules restart. Validate three-member field layouts with long
Quarry/Stasis/status text at mobile and short desktop heights.

## Critical popup size revision (D-388)

Owner finds D-386 too small. Critical/Elemental Crit numbers now use28-40px,
with separate20-24px white labels, both responsive. The owner's follow-up
increases only the labels from16-20px; damage numbers remain unchanged.
Keep static rainbow
Elemental Crit numbers, the1.05 peak scale, exact values/accessibility names,
normal popups, impact clocks and reduced-motion behavior unchanged.
This supersedes D-386's22-34px numbers/12px labels, not its clustered loot.

## Stasis status readability (D-387)

Historical wording before D-390: Stasis Reliquary's active protection explicitly prevents further damage this
[Enemy Turn]. Its penalty says the wearer takes25% more damage from enemy
[Attack Actions] this [Enemy Turn], with [Shield] break protection on cooldown.
This describes existing mechanics; damage, clocks and authority stay unchanged.
Field Conduit statuses span the entire readout grid row rather than occupying
the auto-sized second column and squeezing HP into a vertical stack. Empty
Conduit status containers are hidden. Validate Conduit/readout tests and actual
production CSS at mobile/desktop widths with long HP values and active Stasis.

## Readable critical popups and clustered loot (D-386)

Presentation only: Critical and Elemental Crit damage numbers use22-34px
responsive text, with a separate white12px Crit/Elemental Crit label below.
The exact signed number stays intact; accessible names include both amount
and critical type. Elemental Crit retains a static rainbow number, not the
previous animated gradient; neither critical popup uses the oversized1.18
peak scale (now1.05). Ordinary damage/healing/Shield popups, impact timing,
850ms lifetime, speed and reduced-motion behavior are unchanged.

Enemy loot uses a compact near-square viewport-bounded layout, with staggered
vertical offsets and the existing cosmetic scatter instead of a single long
line. Rows are capped at100px spacing; larger receipts still wrap. Preserve
actual saved items/quantities, artwork, beam colors, Conduit upgrade markers,
1.5x drop size, independent pickup durations, accessible receipt, disposal
and reduced-motion static presentation. No combat/reward RNG or saves change.

Validate `battle-loot.test.ts`, `battle-impact.test.ts`, health/speed suites
and production build. Browser checks at320/390/1280 confirm22/22/34px critical
numbers,12px labels, no gradient animation and bounded staggered clusters.

## Smooth approach to accepted Calamity EX+1 (D-385)

Owner accepts EX+1 difficulty and requests stronger preceding levels with
gradual growth from80 to EX+1. Preserve every shared stat at1-80 and145-185,
including all three Calamity tiers. Strengthen only81-144, without player/
Conduit nerfs, added mechanics, reward changes or altered stage/level schedules.

For actual hostile level L strictly between80 and145, set `t=(L-80)/65` and
evaluate the existing D-384 stat formula at
`E=L+10*16*t*t*(1-t)*(1-t)`. Otherwise E=L. Apply both the underlying shifted
exponential and its existing resistance factor at E, rounding only the final
stat once. This front-loads at most ten levels of stat growth near112.5, then
smoothly meets the accepted145 anchor. Effective level is strictly increasing,
never reaches145 early, and its advance and advance slope are zero at both
anchors. Actual enemy levels, rewards, skill schedules and capture eligibility
continue using L, **not E**. This is stat tuning, not artificial enemy leveling.
The original D-384 onset at80 remains; the new shaping adds no boundary cliff.

All ordinary/boss Health, Attack and Defense values increase monotonically.
No post80 one-level stat increase reaches7.2%, and adjacent log-growth rates
change by less than0.007 throughout the approach. At145 the stat curve rejoins
the original D-384 slope; EX+1/2/3 combat behavior is unchanged.

|Actual level|Ordinary Health|Ordinary Attack|Ordinary Defense|Boss Health|Boss Attack|Boss Defense|
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
|80|10,343|1,385|247|25,856|1,731|329|
|90|18,868|2,132|389|47,170|2,665|518|
|100|37,026|3,444|642|92,565|4,306|856|
|110|65,919|5,179|983|164,798|6,474|1,311|
|120|99,503|6,922|1,330|248,758|8,652|1,774|
|130|130,927|8,394|1,626|327,316|10,493|2,168|
|140|169,730|10,071|1,965|424,325|12,589|2,620|
|144|196,249|11,150|2,184|490,622|13,938|2,912|
|145:EX+1|204,925|11,494|2,253|512,313|14,367|3,005|
|160:EX+2|401,270|18,394|3,669|1,003,175|22,992|4,892|
|185:EX+3|1,223,765|40,047|8,204|3,059,413|50,059|10,938|

Shared spawners/catalogs/previews and the generated authority all consume the
same curve. Playable captured stats remain independent and unchanged. Rules9
uses the established frozen-investment/saved-reward-safe restart for rules8
and earlier encounters. No account migration, grants or load-time wallet writes.
Exact per-level numerical/monotonic/join/anchor and online/offline compatibility
regressions cover this change. [Matched battle results](enemy-resistance-2026-10-23.md)
distinguish current approach measurements from the historical D-384 first pass.

## Progressive late-enemy resistance (D-384)

Historical first-pass table below; D-385 above strengthens81-144 only and owns
the current pre-EX+1 values. The145+ values and underlying formula stay unchanged.

Owner requests substantial resistance gains from enemy80 through140, explicitly
chooses stronger Health, Defense **and Attack**, and asks for a harder first pass
that can be tuned again after measurement. No characters or Conduits are nerfed.
This supersedes the earlier measurement-only/no-approved-enemy-buff status,
not the historical surveys or their recorded outcomes.

Keep the previous shifted exponential and1.05 strength factor, then multiply
each unrounded hostile stat by `target ** (max(0, level - 80) / 60)`:
Health target3, Direct Attack target1.5, Defense target2. Round once at the
existing final stat boundary. Levels1-80 remain byte-for-byte numerically
unchanged;80 anchors the continuous ramp, not an immediate difficulty spike.
At140 the extra factors are3x Health,1.5x Attack and2x Defense relative to the
previous curve. Continue the same compounding through185, without a140 plateau
or a drop at Calamity entry. All affected stats remain monotonically increasing;
every post80 adjacent-level increase is below5%.

Shared `enemyCombatStats` supplies Training, material dungeons, infusions,
Machines, Roses, War and Calamity, including their previews/catalogs and the
generated online authority. Existing boss ratios, level schedules, primary/
ultimate attack multipliers, drops, rewards, captures and level caps stay fixed.
Attack is a base stat, **not the final damage of a hit**; Defense, skills,
critical hits, Shields and mitigation still apply. Captured playable
Elemental-Devourers keep their separate unchanged player-growth curve.

### Exact base stats

|Enemy level|Ordinary Health|Ordinary Attack|Ordinary Defense|Boss Health|Boss Attack|Boss Defense|
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
|80|10,343|1,385|247|25,856|1,731|329|
|90|16,616|1,947|353|41,539|2,433|471|
|100|26,488|2,715|501|66,220|3,394|668|
|110|41,987|3,765|705|104,967|4,707|940|
|120|66,274|5,199|987|165,684|6,498|1,316|
|130|104,278|7,154|1,377|260,694|8,942|1,836|
|140|163,682|9,818|1,913|409,204|12,273|2,551|
|145:EX+1|204,925|11,494|2,253|512,313|14,367|3,005|
|150|256,460|13,449|2,652|641,150|16,811|3,537|
|160:EX+2|401,270|18,394|3,669|1,003,175|22,992|4,892|
|170|627,183|25,126|5,067|1,567,959|31,407|6,756|
|180|979,491|34,290|6,988|2,448,728|42,863|9,318|
|185:EX+3|1,223,765|40,047|8,204|3,059,413|50,059|10,938|

These are shared numerical probes; not every level/type is a playable stage.
Historically, Calamity used only the boss columns at145/160/185. D-398 now
uses145/160/170 with explicit tier adjustments. Boss patterns/Conduits can
apply their authored battle modifiers after these base stats.

Rules8 uses the existing encounter compatibility restart for older snapshots,
retaining frozen squad investments and all previously saved rewards. No wallet
migration, grants or load-time account writes are introduced.

Validation: exact numerical/monotonic/opening/captured regressions in
`stat-growth.test.ts`, native encounter and Defense suites, rules7-to8 online
and offline restart tests, complete regression/build and generated-authority
checks. Repeat the full `levels` survey against the historical112,640-fixture
baseline; keep failures and timeouts explicit. Hosted `--native-calamity`
verifies newly spawned exact145 stats as well as rewards/idempotency.
[Completed first-pass results](enemy-resistance-2026-10-23.md):112,640 matched
fixtures; developed default-Master140 wins94.0% with median five winning rounds,
EX+2 wins37.5%, EX+3 wins0% in the representative-squad matrix. This is a severe
upper-end first pass, not final balance; supported-character EX+3 trials still
have six wins out of640. There are50 unresolved fixed-horizon timeouts.

## Omnic and Master refresh (D-383)

The [catalog](conduit-catalog.txt) and [147-entry compatibility matrix](character-conduit-compatibility.md)
own all exact abilities. D-383 refreshes45 ordinary Omnics and48 Masters:
the owner's55 designs are preserved as the baseline;38 completions retain
their distinct native/elemental triggers with individually tailored stat packages.
The previous45 D-382 replacements, enemy curves and ordinary character kits
are not rebalanced in this batch.

- Unconditional Direct Damage wording in this batch is the Direct Attack stat.
  Action-specific bonuses still modify only that action's damage.
  Passive `+X% Elemental Gauge` means maximum capacity; Crosswind45 means45%.
- Omnic/Master squad auras add per living wearer, including duplicate names.
  Existing native strongest-only protections and refresh-only next-action tokens
  retain their limits. Ordinary/Master stats share one raw-base additive pool.
  Efficiency remains capped at50%, with1/70 Gauge floors. Frozen equipment,
  upgrades and baseline stats survive Settings/Training/Continue/authority saves.
- Losing an aura source removes its bonus. Maximum Health changes clamp current
  Health but never heal or revive; explicit initial/full-stage resets remain.
  Glassroot counts complete450 final maximum Health without repeated growth (D-390).
  Menus show personal permanent stats, including Master bonuses; live squad
  auras and conditional modifiers are battle-only.
- Clearwater counts every other frozen Oceanic Squad Member, including defeated
  members and captured Elemental-Devourers. Ruinselect adds55% Power/20% Defense
  per defeated member and removes that contribution on revival.
- Phoenix Lifeforge heals each living member8% maximum Health per actual
  character-ability Burn tick per enemy, once per living wearer; copied/generated
  ticks and detonations cannot trigger it. Its150% Attack aura needs a living
  burning enemy. Eternal Furnace transfers the full remaining Burn on death.
- Cinderstar focuses Infernis Last Flare direct hits and Burn on the selected
  enemy, adding125% action-specific damage; the old consumed-Burn Gauge is gone.
  Tizu's first Master is only its listed personal stats, not old Shield immunity.
  Dawn adds200% damage to the complete next Attack Action, consumed once.
- Griffin gives other allies10% own capacity after a Normal, independent of
  its damage. Kirin heals from Defense with a fixed50%-recipient-Health cap.
  Ward Loom's30% support Power applies to any Shielded ally, not only its owner.
  Horizon Cyclone's30%-actual-damage Shield no longer has its old15% Health cap;
  Razor's shared Shield cap is45% recipient Health.
- Rosetta's first Master grants all living allies12% capacity every two actual
  effective Quarry impacts, including multi-impact actions. A new Quarry resets
  the unfinished pair; unrelated native contributor rules are unchanged.
- Mature Seeds settle in frozen squad order, not the key order of their stored
  JSON records. Database JSON key reordering therefore cannot change the order
  of effective heals and generated Shields after an authority save/reload.

This equipment refresh shipped as rules7; D-384 now uses rules8 with unchanged
equipment behavior. Shared compatibility restarts older encounter snapshots through the existing
compatibility path, retaining frozen investment and already-saved rewards.
Validate `omnic-refresh.test.ts`, the Phase0 Master/ordinary/interaction suites,
presentation and authority parity, plus the complete regression and exact seeded
Calamity benchmarks. Hosted smoke uses disposable accounts only.

## Linear allied damage-over-time scaling (D-381)

New allied DoT applications receive an additional `1 + sourceLevel / 30`
multiplier: Lv.0 x1,30 x2,60 x3,90 x4 and105 x4.5. This supplements existing
Attack/Skill Power growth, not a replacement curve. Scale the unrounded
application and round once at the existing damage snapshot boundary.
The no-progress base fighter (`level: null`) remains equivalent to Lv.0.
Invalid numeric levels are rejected explicitly.

Burn is currently the game's periodic damage status. Its shared application
path covers native/general allied applications and Conduit-enhanced Burn;
Cinder Testament's additive growth stores the same level-adjusted base.
Enemy-origin DoTs, traps and delayed direct packets are unchanged. Tick,
detonation, copied spillover and actual-damage-derived Master healing use
their existing stored/actual damage without another level multiplier.
There are no independently authored current-production Conduit DoTs outside
that shared Burn path; copied historical Conduit Burn remains a stored copy.

Keep existing pending snapshots, source ownership, strongest-only refreshes,
durations, costs, recovery, RNG and saves. The stronger Burn intentionally
changes the seeded late-boss benchmark: the equipped starter squad at seed1729
now clears Roses and all three War finals; seeds1/12345 still lose those
encounters, and unequipped final activity attempts still fail. Do not retune
enemies to cancel this approved buff.

Validate `damage-over-time-scaling.test.ts`, `battle.test.ts` and
`enemy-progression.test.ts`, plus the full equipment/native/authority suite.
Hosted disposable-account check:
`node tools/smoke_server_game.mjs --dot-scaling`.

## Last Flare potency (D-378)

All16 Element-Bearers receive3x their previously live Last Flare damage and
1.5x non-damage potency. This includes delayed/stored native damage, healing,
shielding, bonuses, mitigation and Defense ignore, not ordinary skills or
independent Conduit-generated effects. Gauge costs, recovery, durations,
resource counts, target eligibility and snapshots are preserved.
[Exact roster values and scope](character-identity-redesign.md#current-tuning-and-implementation).
Validate `last-flare-balance.test.ts`, native kit/content/presentation suites
and `native-identities-server.test.ts`; hosted release check:
`node tools/smoke_server_game.mjs --last-flare`. specification

## Phase 0 activated release (D-368/D-370)

The [owner-edited catalog](conduit-catalog.txt) is the approved target for the
ten-stat overhaul and all138 equipment effects. It supersedes earlier effect
designs under current rules8, including the45 D-382 replacements and93 D-383 refreshes. The shared client/authority gate is enabled for the
owner-authorized coordinated release. Historical conflicting rules below are
superseded, not additive; hosted release status is in the handoff.

Preserve existing Health, Defense, Direct Attack, Critical Rate, Critical
Damage Multiplier and Elemental Gauge Capacity growth. New base stats have no
level growth: Skill Power100%, Skill Duration0 additional turns, Skill
Efficiency0% and Elemental Gauge Gain100%. Skill Power replaces separate
Elemental Damage scaling for skills, not Normal Attack, critical probability,
Gauge receipts or generated equipment effects. Add bonuses before one
application; stored, converted and released damage must not scale twice.

Skill Duration adds whole turns to timed skill effects without a global
equipment cap (D-382); individual status safety limits still apply.
It does not alter cooldowns, recovery, delayed payout timing,
action grants or instant effects. Skill Efficiency discounts the original
skill cost additively, capped at50%, rounding the final cost upward once;
Skill1/2 cost at least1 and Last Flare at least70 unless an explicit named
override applies. All positive Gauge sources use the recipient's Gauge Gain
once, rounding once. Conduit grants expressed as percentages use that
recipient's maximum capacity before Gain. Capacity increases never fill Gauge.

D-382 clarifications for the replacement equipment:
- Glassroot uses complete450 maximum Health steps after equipment bonuses (D-390),
  with no conversion cap. Heartcase's conditional Health adds against the
  pre-equipment base; Gauge/cooldown/recovery alone determine personal Last
  Flare availability, not spent/turn restrictions. Funeral bypasses its
  cooldown/recovery predicates. Changing maximum Health clamps existing HP
  but never heals it; fresh stage entry retains its ordinary full-heal rule.
- Nullsong rolls once per valid Skill cast on the existing combat stream,
  shared across targets/impacts:50/50 +75% or-75% additive Skill Power.
  Only its positive bonus upgrades. Rejected actions/Normals do not roll.
- Pale protects only the Shield-covered part of incoming damage, including
  redirected enemy damage; unshielded spillover is normal damage. Stasis
  rolls10%-20% to block only the breaking hit's spillover, including routed
  hits (D-390). After success, the following Enemy Turn takes25% more enemy
  attack damage and cannot trigger protection; the next turn may roll again.
  It never prevents a player's action. Copied runtime badges show both clocks.
- World-Eater's125% bonus is debuff potency only, including Burn, Weaken and
  Aurora seals, never direct damage, healing or Shields. Existing Weaken50%/
  six-turn and seal100% safety caps remain. Its+3 duration is fixed.
- Funeral removes both Last Flare cooldown and recovery, not action spending
  or Gauge requirements. Starvein checks all frozen Squad Members, including
  defeated members; its recipient Gauge Gain is applied once.

The45 replacements change equipped benchmark outcomes, not enemy Health or
damage curves. Exact seeded Calamity and late-boss expectations are recorded
in the existing regression suites; no cancelled enemy rebalance is included.

The catalog header also owns proc provenance, strongest-only duplicate auras,
expiry, shared extra-action/rescue limits and mitigation caps. Verifying
catalog text or an isolated stat calculator is not runtime-effect verification.
Activation requires per-entry behavior tests, native/captured compatibility,
frozen-run handling and matching client/authority validation.

Implemented in the activated release:

- Cost previews are read-only and use the selected target. Menus, gestures,
  action payment and authority prevalidation share that target-aware cost.
  Actor selection and automatic turn advancement consider any legal action,
  including Throne's paid Skill1/2 when Normal Attack is unavailable.
- Next-action/next-skill Conduit tokens use a two-player-turn expiry and
  refresh rather than accumulating across casts. Consuming an eligible token
  does not consume unrelated Normal-only, damaging-skill or Last Flare tokens.
- Native timed support snapshots include applicable Power/Duration; they do
  not extend Seed maturity or Razor's delayed Shield payout clock. Instruction
  support potency applies additively only to healing/Shield packets, not the
  damage portion of a mixed skill. Generated healing respects received-healing
  bonuses before its final per-recipient cap.
- Non-Defense reductions multiply before enforcing the20% damage floor.
  Generated proc Shields have finite clocks, independent of native duration.

The [147-entry behavior matrix](conduit-behavior-matrix.md) records789 executed
numerical scenarios: each of99 ordinary entries absent and at+0..+5, and each
of48 named Masters equipped and absent. Separate integration tests verify
generated Master Shield isolation, manual-packet modifiers, stored Power,
strongest-only duplicate auras, additive pre-equipment stat pools and Defense
caps. Atlas/Leviathan count one enemy attack rather than each impact; rounded
Gauge receipts respect their per-turn caps. All147 default descriptions and
99 ordinary upgrade descriptions are checked independently of behavior.
This is local implementation evidence, not deployment or universal balance
certification. See the current [handoff](handoff.md) for exact validation.

## Phase3 hostile strength and visible scaling (D-326)

Owner selects a5% increase to hostile HP, Attack and Defense, not a5%
increase to exponential rates. `enemyStrengthMultiplier=1.05` multiplies the
unrounded shared shifted-exponential result before its one final rounding.
Rates, level ranges, ordinary/boss base ratios, skill patterns, critical stats,
shields, healing, rewards and RNG are unchanged. At very low Defense, integer
rounding may leave a displayed stat unchanged or make its rounded increase
larger than5%; do not apply another multiplier in individual activity spawns.
Training, Story, all material/infusion/currency/Machines/Rose activities,
Elemental War and every Calamity tier share this curve. Playable characters,
captured copies and their growth/equipment are not strengthened or rebalanced.

The standard for every enemy identity is the shared ordinary enemy at its
actual level. Boss rank is an explicit modifier, not a hidden activity bonus.
There are currently no additional per-species or per-activity stat multipliers.
Activity previews and compact/full battle readouts compare actual immutable
spawn stats with that baseline. Above-baseline HP/Attack/Defense show signed
red percentages; below-baseline stats show signed blue percentages. Each stat
is colored separately; unchanged stats are omitted and an unchanged enemy
shows "Standard Lv.N stats." The comparison labels boss scaling explicitly.
Current HP loss, shield size, Burn, Weaken and other temporary effects do not
alter the spawn-stat comparison; existing effect readouts remain separate.
Small nonzero changes below0.05% show signed `<0.1%`, never a misleading zero.

Existing frozen encounters are preserved through Settings/resume without
load-time rewrites or a rules-version restart. Fresh encounters use the new
curve. A historical snapshot's actual stats can therefore show below-current-
baseline scaling. Client and generated authority must deploy together for
new-spawn parity; no wallet migration or retrospective reward changes.

The former Rosetta/Thornia/Flora four-Omnic+5 benchmark now loses all36 EX+1
activity/seed cases after this intentional increase. Preserve that difficulty
wall rather than buffing characters or weakening enemies to restore old wins.
The Lv13-vs-unequipped-Lv0 regression retains its9% minimum-hit check; its
former50% upper bound becomes55% to allow the selected stronger Attack.

Validate exact1.05 pre-round output at every level1-185 and both ranks with
`src/content/stat-growth.test.ts`; activity/field/menu comparisons and mixed
red/blue signs with `src/presentation/enemy-strength.test.ts`; full progression,
Calamity and authority tests plus narrow-screen battlefield layout.

## Visible level baseline (D-322)

Level and rank set the same hostile base stats across activities; the existing
overlapping level ranges are intentional, not hidden activity multipliers.
Stage-entry previews show actual HP/Attack/Defense and any difference from a
standard same-level enemy. Boss shields, healing, targeting and skill patterns
remain separate mechanics, not promised damage values.
See [activity previews and validation](menus-and-inventory.md#visible-enemy-strength-d-322).

## Distinct native identities and ally targeting (D-316)

All16 Element-Bearers use the approved
[native identity contract and current tuning](character-identity-redesign.md),
replacing rather than stacking old native passives/charges. Captured members
retain their source kits, missing-slot rules and level60 ceiling. Normal Attack,
Defense, base stats, critical fundamentals, Gauge costs and recovery remain.

Tizu Skill2, Bruno Skill2 and Disciple Skill1/2 require an explicit living-ally
selection from either hold-grid or Battle menu. Opening/cancelling that picker
spends nothing and submits no authority command. Bruno excludes himself when
another living ally exists; solo Cover explicitly offers self. The selected
enemy is independent and unchanged. Confirmed recipients are revalidated before
any action state mutates; disposal closes the picker and restores focus safely.

Native primary direct impacts aggregate equipment triggers once. Native
follow-ups can critically hit under D-415, but cannot earn Gauge, consume another
Instruction or recursively activate equipment actions. Cover routes its share
once with25% reduction, without a second Defense/redirect/Foundation/Wounds
pass. Finite Foundation absorbs20% of remaining direct damage before personal
shields. Shared temporary damage reductions cap at60%; Burn bypass, precise
Weaken, ordinary critical RNG, shields and existing lethal safeguards remain.

Readouts show actual state/owners/targets/clocks, including Bliss posture,
Tizu timed shields, Aurora's next scheduled special, blade locations, Seeds,
Combo, Quarry and finite durability. Mechanic VFX reuse the impact ledger,
speed/reduced-motion controls and disposal rather than simulate extra actions.
Rules version3 restarts only historical current encounters with frozen teams
and saved rewards retained; current runs survive Settings/resume unchanged.
See [equipment compatibility](character-conduit-compatibility.md) and the
[handoff](handoff.md) for validation and separate publication requirements.

## Nonblocking battle errors (D-314)

Rejected actions and battle operation failures use a pointer-transparent alert
overlay just above the footer. The message never contributes to footer height
or shifts the battlefield, steals focus, or introduces an action lock. Existing
operation/presentation busy states remain unchanged. Keep accessible alert
announcements and the existing error logging.

Messages remain visible for three seconds, fade over250ms, then clear. A new
error replaces the previous message and restarts its lifetime, even during the
fade. Reduced motion removes the opacity transition. A battle render dismisses
the current message; rendering and disposal cancel its pending timers.
Validate timing, replacement, cleanup and retained controls with
`src/presentation/battle-toolbar.test.ts`; check unchanged arena/footer geometry,
viewport bounds and pointer pass-through in desktop/mobile browser fixtures.

## Per-member hold/drag attack grid (D-307)

Press and hold any available allied battlefield member to show that member's
Normal Attack, Skill1, Skill2 and Last Flare directions, icons, Gauge costs and
availability. All three squad positions use the same interaction, including
captured Elemental-Devourers. Releasing a direction commands the pressed member,
not the leader, in offline and authoritative online play. Existing action,
Gauge, missing-slot, recovery and Last Flare restrictions remain unchanged.

The fixed-position guide is attached directly to the battle root, not inside
the member button: staggered/transformed units otherwise create a containing
block and push the viewport-positioned grid off-screen. Preserve the member's
element accent and clamp the guide near their artwork within the viewport.
Center release, pointer cancellation, lost capture and disposal remove it;
concurrent pointers cannot replace an active guide or cause duplicate actions.

Validate with `src/presentation/battle-squad-gestures.test.ts`, existing
gesture/shortcut tests, and three-member desktop/mobile browser fixtures.

## Successive-turn squad abilities (D-300)

Skill1 and Skill2 have no cooldown for all16 Element-Bearers and all captured
Elemental-Devourers. They can repeat on consecutive player turns, provided the
caster is alive, has not acted this turn and can pay the unchanged25/40 Gauge
cost. This does not grant extra same-turn actions or refill Gauge.
Existing run snapshots' old skill readiness dates do not block ordinary skills;
their frozen stats, potency, equipment and resources remain unchanged.

Last Flare retains its100 Gauge cost and mandatory full next-turn recovery.
Captured Last Flare also retains its original enemy-interval cooldown.
Missing captured slots remain unavailable. Hostile skill schedules and saved
capture interval metadata are unchanged; ordinary retained intervals no longer
create playable cooldowns. Existing cooldown-reduction Conduit rules are not
rebalanced or replaced and cannot grant additional actions.
This supersedes earlier ordinary-skill cooldown requirements.

## Artwork-led battlefield sizes

Battlefield size follows the design, not a solo/squad bonus or the encounter's
boss flag. All16 Element-Bearers share the same body baseline, with bounded
ensemble scales1/1.08/1.16/1.3/1.5/1.65 across their six forms. War opponents
use the identical character-form scale. This replaces the previous up-to2.7x
form inflation and separate solo ally/solo enemy sizing.

All151 installed enemy designs have reviewed artwork-keyed size bands
(.65/.85/1/1.25/1.5/1.75). Small wisps, insects and minor creatures stay small;
stags, large beasts and armored bodies are substantial; leviathans and colossi
have imposing complete silhouettes. Story is explicitly covered, rather than
falling through to the smallest generic scale. Briarback Stag is1.25 compared
with Evo3 characters1.16; Mossplate Beetle is.65 and Heartwood Colossus1.75.
No name-based guessing, level multiplier or additional boss inflation.
Captured copies keep the same artwork scale in any activity; merged dungeon
families use the actual rendered artwork rather than the first family's tier.
Named artwork-pending tokens stay neutral; unreviewed image IDs report an error.

Both sides use equal-width arena columns and one responsive base constrained
by arena height, width and the larger roster count. Phones retain the same
artwork ratios, instead of discarding the scale variable. This supersedes
D-227's side-specific squad caps/negative overlap margins, not facing,
silhouettes, gestures, cut-ins or artwork exports. Exact character/enemy
stats, RNG, rewards and saved snapshots are unchanged.
Cramped landscape arenas retain vertical scrolling when full readouts cannot
fit, keeping cards reachable without painting over the footer.

### Battlefield silhouette contrast

Every battlefield sprite has a static alpha-following dark edge, narrow pale
rim and soft dark shadow. This separates green/brown enemies from matching
scenery and retains contrast against both light and dark backgrounds, even
when unselected. The filter is confined to sprite images, not rectangular art
slots, readouts or VFX. Selected/ultimate glows and fallen grayscale/opacity
remain on their existing outer wrappers. No recoloring, artwork changes,
additional animation, sizing or facing changes; captured allies share the
same treatment. Menus and cut-ins are unaffected.

## Allied effect presentation (D-211)

The shared HP readout displays actual remaining Shield, timed outgoing Damage
buffs, Defense, one-hit protection and recovery. Optional typed BattleEvent
buff snapshots preserve event-time values for character and equipment sources;
presentation tracks pre-action snapshots and applies them at impact without
reading future final state. Legacy shield events remain supported. This changes
presentation metadata only, not combat math, effects, clocks or RNG.
[Full UI/copy contract](menus-and-inventory.md#active-allied-effects-and-clear-ability-copy-d-211).

## Progressive build reliance (D-288)

The owner requests approximately linear playable growth against accelerating
enemies, with Conduits and a reliable team increasingly necessary. This
supersedes D-052/D-192's cubic character growth and former hostile endpoints,
not level caps, acquisition, costs, RNG, rewards or activity access.
All16 Element-Bearers use
`G = 1 + .15*level + 1.5*(evolution-1)`: each level adds15% of base core
stats and evolution adds150% of base, rather than compounding previous gains.
HP/Attack/Elemental Damage, flat ability healing and shields use G; Defense
retains G^0.7. Separate bounded percentage/Gauge/skill potency is unchanged.

### Consistent level-and-rank difficulty (D-289)

The owner reports the six Story regions remain too easy and requests stronger,
consistent enemies across all activities, with above-player-level enemies taking
meaningful effort. All hostile spawns share the complete `enemyCombatStats`
result: Story, Training, material dungeons, infusions, currency missions,
Machines, Roses and War. Species retain names, elements, artwork and skill
names, not different opening stats or critical rates. No Story discounts.
Equal level and rank mean equal stats and scheduled skill strength; bosses
remain stronger than ordinary enemies. Enemy count and player squad/build still
affect total encounter difficulty. There is no hidden player-level modifier.

### Smooth exponential pursuit and intentional walls (D-319)

Historical base curve and table, before the later1.05 factor and D-384
post80 resistance ramp. Use the current D-384 formula/table above for live stats.

Owner explicitly requests game-wide exponential hostile growth, not character
buffs to keep pace. This supersedes the old D-289 endpoints, quadratic event
extension and easy-clear/upper-hits-to-kill targets. Difficulty walls are
intentional. No hidden player-level adjustment or encounter-specific stat
discount; Story, Training, dungeons, infusions, events, War and Calamity all use
one level/rank curve. Activity level schedules and Training's level120 cap stay.

For level L from1 through185, opening B, initial slope S and exponent R:
`round(B * (1 + S * expm1(R * (L - 1)) / R))`.
HP uses S=.45/R=.026, Attack .25/.024, Defense .30/.020. Ordinary openings are
83/22/4 and boss openings207.5/27.5/(16/3), rounded only at the final boundary.
The shifted exponential retains opening values and readable early steps;
increments compound continuously, with no knots/plateaus at25,120 or140.
Calamity originally used actual145/160/185 levels, not multipliers on140.
D-398 supersedes those tiers with145/160/170 and explicit stat adjustments.

| Level | Ordinary HP / Attack / Defense | Boss HP / Attack / Defense |
| --- | --- | --- |
|1|83 /22 /4|208 /28 /5|
|38|2,406 /350 /70|6,014 /437 /93|
|60|5,307 /737 /139|13,268 /921 /186|
|105|20,107 /2,574 /424|50,269 /3,217 /566|
|120|30,344 /3,778 /592|75,860 /4,723 /790|
|140|51,962 /6,234 /911|129,906 /7,792 /1,215|
|145|59,364 /7,055 /1,013|148,411 /8,819 /1,350|
|160|88,325 /10,202 /1,387|220,814 /12,753 /1,849|
|185|170,430 /18,760 /2,323|426,076 /23,450 /3,097|

Shared Crit12%, critical multiplier1.5, Gauge capacity100 and Elemental
Damage0 remain; Calamity now shares that same critical profile rather than
its former8% override. Authored skills, boss patterns, targets and intervals
are unchanged. Character stats/kits, captured playable stats/retained skills,
equipment effects/+5 cap, acquisition, costs, rewards and unlocks are unchanged.
Eight ordinary slots retain the four matching-element Omnic maximum and
separate Master. Calamity's build target is a complementary fully developed
team with eight +5 pieces/member, including four relevant Omnic and a suitable
Master. Owner explicitly selects difficulty-only, not an equipment entry gate:
any legal team may attempt it, and clever lower-rarity builds may win.

Early Story entry and regional/Common-team checks remain, but solo material
entry and Common-only fodder access are no longer guaranteed. The old mixed
starter build loses all tested final Roses/War encounters, while final material
bosses and non-Rose staged bosses still have tested built routes. Common-only
fodder measurements include both wins and defeats. No character adjustment is
made to turn these losses into victories.

The [Calamity report](calamity-mode.md#isolated-stats-and-measured-difficulty)
measures648 seeded fights across two squads, three gear variants, twelve bosses
and three tiers. Four-Omnic +5 is a target, not proof of synergy or guaranteed
victory. All tested EX2/EX3 builds currently lose; do not describe those tiers
as proven clearable or lower the enemy curve to satisfy the retired clear floors.

Captured creatures also use **linear playable growth**, not the hostile curve:
base220 HP/38 Attack/16 Defense, factor `1+.15*level`, with Defense exponent.7
and unchanged fixed-form multiplier `.65+.35*tier/5`.
Their final-form Lv.120 reference is4,180 HP/722 Attack, not the former
200,000 HP; otherwise captures would bypass the entire balance.
Saved levels, retained skills, UUIDs, locks and holdings remain untouched.
Captured-kit validation accepts either an exact complete current or historical
authored skill set, not a mixed/forged set. Existing saved coefficients remain
unchanged; metadata-free historical copies resolve historical skills. New
captures retain the defeated enemy's current level-based skills. No load write.
New Heaven/Abyss runs use the
[cap-aligned schedule](gameplay-and-elements.md#two-infusion-modes).
Existing runs without a schedule marker retain the old levels and loot across
Continue/Retry; new entry locks never invalidate a frozen active run.
Combat rules version4 uses the existing compatibility restart: a historical
current encounter restarts once at its current stage/wave with the frozen
squad/progress/gear/upgrades/Masters and a fresh receipt/run ID. Retain all saved
rewards/holdings, reject stale actions and show the restart notice. Current
version4 sessions stay untouched by Settings. No load-time account rewrite.

Validation: `npm test -- src\game\enemy-progression.test.ts
src\game\activity-access.test.ts src\game\defense-balance.test.ts
src\content\stat-growth.test.ts src\game\crimson-roses.test.ts
src\game\captures.test.ts src\online\server-game.test.ts --maxWorkers=2`.
Run the full suite and regenerate the server bundle whenever these rules change.
Signed-in battles execute the deployed Edge Function, not localhost combat code;
deploy the regenerated server bundle for tuning to reach online players.

## Enemy progression rebalance (D-192)

Historical hostile numeric tuning is superseded by D-288 above. D-192's
highest-owned-Element-Bearer activity gates, cap-aligned infusion schedule,
preserved legacy-run schedule/loot and absence of hidden level-gap penalties
remain current.

## Progressive character choreography (D-191)

All battle activities and authoritative responses use the same BattleView
entrance, cast, impact, portrait-banner and readiness-glow paths. Full animation
is still default; only explicit in-game Reduce motion disables it. Normal
attacks, both skills and Last Flare keep their actual names, effects and timing
of HP updates at impact. Combat, Gauge/costs/cooldowns, RNG and rewards are not
changed. Presentation-only speed remains 1x/2x/3x.

Each of the 16 Element-Bearers has a typed visual signature and weapon/caster
pose, rather than most of the roster falling back to generic force rings:

| Character | Signature / choreography |
| --- | --- |
| Infernis | Flame greatsword cleave / sweeping slash |
| Tizu | Three-pronged current / forward thrust |
| Flora | Unfolding petals / bow draw |
| Atmoso | Cyclone spirals / elevated staff cast |
| Aurora | Intersecting prism lenses / stationary cast |
| Bliss | Paired feather fans / twin sweep |
| Bruno | Faultline ridges / hammer windup |
| Disciple | Linked mindcrown / elevated psychic cast |
| Elise | Four-point star lattice / twin sweep |
| Razor | Eclipse bastion / braced guard strike |
| Rosetta | Rose mandala / bow draw |
| Thornia | Thorn battlements / braced guard strike |
| Crinso | Opposing connected blade geometry / twin sweep |
| Nerithe | Meridian current grid / trident thrust |
| Orvella | Citadel foundations / mace windup |
| Vaelor | Branching resonance / blade slash |

Independent bounded level and evolution factors prevent level 140 from
flattening all evolution tiers to the same intensity. Each successive evolution
increases power, scale and windup; ornament counts increase in discrete tiers.
Omnic Last Flare has up to six signature layers, eight sweeping arcs, five
shock rings, twelve rays and 32 sparks. Cast geometry appears around the source
before the impact ensemble; portrait banners retain their 3500ms base duration
and stationary 12%-90% reading hold, adding the same signature architecture.
Animate sprite wrappers, never portrait-facing images. Authored unit colors
drive highlights; no source artwork is changed or requested.

Captured creatures/enemies retain their real progression and use
element/family-derived geometry, without borrowing an Element-Bearer's personal
signature. Support casts remain at their caster rather than lunging at allies.

Development preview: [animation-preview.html](../animation-preview.html), served
at `/LastLightGame/animation-preview.html` by the existing Vite dev server.
Choose any of the 16 characters, six evolutions, actions, speed and activity;
Play animation resets its in-memory fixture; Replay entrance shows the real
slide-in. Real BattleView and pure combat resolution are used, but there is no
storage, account, server or reward persistence. Both preview HTML pages are
bundled build entries, but the battle studio retains its development-only guard.
Hidden-browser timing fixtures advance finite timelines explicitly;
those checks are not claims of natural wall-clock playback or owner approval.

### Canvas ability previews and rendering validation

The optical studio at `/LastLightGame/vfx-preview.html` exposes the16 character
profiles and four action tiers (64 presets). Seven procedural archetypes render
their geometry and optical passes; Last Flare includes character-specific
geometry. Shared archetypes are not proof that every ordinary skill has a
wholly distinct design. Owner visual approval remains separate from rendering
validation.

BattleView mounts the pointer-transparent canvas inside the positioned arena.
The runner uses its actual CSS dimensions and DPR-scaled backing buffer, with
caster/target centers relative to the canvas. Invalid/invisible anchors report
errors instead of substituting guessed positions. Frames clear the physical
buffer and isolate drawing state; cancellation settles pending playback and
frame failures reject into the existing battle error path rather than hanging
input. HP/shield/healing presentation runs at the authored charge/impact point;
already-resolved combat, costs, cooldowns, RNG and rewards are unchanged.
Reduced motion still bypasses animated effects.

**Attack wait recovery (D-286):** canvas playback uses actual elapsed time,
not a100ms-per-frame progress cap. Sparse frames therefore do not stretch the
input lock; reaching the duration skips expired simulation/bloom work while
still dispatching impact exactly once. Particle updates retain1/120-second
maximum steps. In-flight VFX read the current battle speed, matching sprite
animations. Cancellation remains available while waiting for impact numbers
after the effect ends; enabling Reduce motion cancels both canvas and WAAPI
playback. Resolved combat and rewards are never recalculated.

Online battle actions display a server-confirmation message before effects
start. Gameplay function requests abort after30 seconds if transport stalls,
then use the existing error/unlock path. A timeout does not prove the server
rolled back: retain the same request ID, revision and operation for an explicit
retry, never issue an automatic replacement attack. The owner's transient
crossed-out cursor report was not reproduced as a permanent freeze; disabled
controls alone do not identify whether the delay is network or animation.

**Bloom and fluid motion (D-284):** the studio and battle runner share a
transparent emission surface, two cached downsampled blur passes and crisp
foreground compositing. Only effect light enters bloom, never portraits,
scenery or arena dimming. The optical studio's Bloom switch now controls this
actual pass; Camera Shake also controls its softened continuous motion.
Particles advance in steps no larger than1/120 second using elapsed animation
time. Studio scrubbing reconstructs a fresh simulation rather than retaining
stale particles or impact state.

All seven archetypes have eased buildup/release and bounded completion fades.
Projectile trails use analytic time samples, damping is elapsed-time based,
volley hit light decays, and Last Flare replaces the broad white wash with
localized radiance. Character-specific Last Flare geometry includes curved
flames, wind ribbons, branches/leaves, psychic lenses, growing lightning and
arched bastions. Ordinary skills still share archetypes; this polish is not a
claim of64 wholly different systems or guaranteed frame rates.

**Last Flare banners (D-283):** portrait cut-ins occur only for `ultimate`
actions (Last Flare and eligible enemy ultimates). Skill1/Skill2, including
support skills, play battlefield effects without the banner. Last Flare
duration, speed scaling, reduced-motion skips and cleanup remain unchanged.

**Affected-unit visuals (D-282):** each activation runs independent VFX
instances for every actual damage/heal/shield/buff recipient on one shared
canvas timeline. Team support also includes full-health living allies and the
caster; fallen allies are excluded. Use pre-impact displayed HP so lethal
hits still animate on their targets. Mixed Last Flares cover enemies and
supported allies together. Support effects originate on each recipient,
offensive effects retain the caster origin, and each target is deduplicated.
Impact presentation runs once per activation; arena dimming runs once rather
than multiplying with the number of recipients.

Field attacks no longer instantiate the legacy CSS impact bloom, signature
star/pentagram or trail overlays. Canvas effects replace those layers;
portrait cut-ins, sprite choreography, damage numbers and genuine status
readouts remain. This changes presentation only, not ability targeting/math.

Preview stages fill the viewport space remaining below their controls, not a
second full viewport. Sprites use arena-relative dimensions. Compact battle
previews keep enemy and ally columns separated. The optical transport remains
visible; its sidebar scrolls within a bounded panel.
The battle studio's Formation selector supports Solo or Three allies using
in-memory units only. Three-allies previews start partially injured to make
healing visible; Training supplies three enemies for area-attack inspection.
No account ownership, progress, resources or rewards are written.
Phone squad previews use compact full-value readouts with portraits in their
nameplate headers, retaining HP, Gauge, resources, real statuses and44px
controls. Both artwork anchors and complete readouts must fit the arena,
including support buffs and enemy debuffs after an action.

Validation: run `npx vitest run src\vfx\vfx-systems.test.ts
src\vfx\preview-dom.test.ts src\presentation\battle-animations.test.ts
src\presentation\battle-authority.test.ts src\presentation\battle-impact.test.ts
src\presentation\battle-health.test.ts
src\presentation\battle-speed.test.ts src\presentation\battle-squad-art.test.ts
--maxWorkers=2`, then `npm run build`. Mock canvas tests establish lifecycle
behavior, not visible rendering. Browser validation must additionally measure
nontransparent lit effect pixels, complete action playback, actual HP/effect
updates, canvas/arena alignment and viewport containment.
For bloom/motion regression coverage, include
`src\presentation\battle-cutin.test.ts` and `src\game\battle.test.ts`.
Real Chrome on/off comparisons verified added glow for all64 studio presets;
all64 BattleView actions were also checked on desktop and at390x844/DPR2 for
lit recipient pixels, Last Flare-only banners, settled input locks, absent
legacy overlays and unchanged localStorage. The phone sweep additionally
verified complete readout containment. Pixel checks do not replace owner
visual approval or establish smoothness on every device.

**Battle presentation (D-187):** all battle animations play by default regardless
of device motion preferences; only the in-game Reduce motion selection disables
them. Entrances, attack movement/effects, skill banners and Last Flare shine are
preserved. [Motion and captured-skill contract](menus-and-inventory.md#explicit-motion-preference-d-187).
Ordinary Votive Roselius retains Skill 1/2 at 25/40 Gauge, not a Last Flare;
its saved kit, cooldowns and Gauge requirements are unchanged.

**Current D-173 direction:** owner approves shared elemental families/fewer
personal counters and precise Rose signatures. [Current contract](character-kit-rework.md#current-consolidation-contract-d-173)
supersedes the all16 bespoke-resource goal below. Preserve essential healing,
Shield, Weaken, crit/attack buffs, Gauge, cooldowns/recovery and owned equipment;
family labels do not replace actual status predicates or combat elements.

**Status:** [Adventure](free-battle.md) is implemented with prototype formulas,
starter kits, waves, and hotkeys. This page retains broader production questions.

## Resumed intrinsic kits (D-170 / D-172)

The seven Standard flagships and remaining Rose/War batches receive typed capped setup/payoff choices using
existing attack/shield/buff/event clocks. No equipment prerequisite or new RNG,
reward/save writes or recovery bypass. [Exact loops and rollout](character-kit-rework.md)
own the current contract; [status icon prompts](../Art/ui/Battle%20Status%20Icons.md)
remain generation-only with text indicators until reviewed delivery.

## Defense mitigation foundation (D-165; hostile tuning superseded by D-192)

All direct allied/enemy attacks use attack-relative diminishing Defense, not
flat subtraction. See [exact formula and modifier order](free-battle.md#stats-and-formulas).
The owner approves this correction afterLv13 enemies hit unequippedLv0 starters
for1. The original correction gave Story16/24 opening Attack and .12 early growth at half
the staged curve; Machines/material/infusion/currency modes use32/48 atLv10.
Existing HP/Defense curves, level120 endpoints and Rose level140 endpoints,
rewards/RNG/saves/ability schedules are unchanged. Existing runs retain snapshots;
start a new encounter to receive the new enemy stats.

Validate `npm test -- src\game\defense-balance.test.ts src\game\battle.test.ts
src\game\defense.test.ts src\game\story.test.ts src\content\stat-growth.test.ts
src\game\crimson-roses.test.ts --maxWorkers=2`.
Acceptance includes real noncriticalLv13 Story/Machines hits of at least9% of
every unequippedLv0 starter's maximumHP, diminishing returns, precision,
critical/skill multipliers, guarded/shielded hits, monotonic growth and unchanged
late endpoints for that historical tuning. D-192 now owns enemy stats. Stronger progression reduces relative incoming damage; there
is no forced level-gap multiplier or Conduit requirement.

## Open rules

The battle starts with only the saved starter and player/enemy turns. Each ally acts at
most once, building an individual Elemental Gauge from normal attacks and
incoming hits to pay for abilities. Only Last Flare forces full next-turn recovery.
Directional drags execute on release; right-click an ally performs Normal Attack
against the selected enemy, equivalent to dragging down (D-287). Defense remains
in Battle menu, uses the action and reduces incoming damage by10% until next
player turn. Heavy Attack is removed.
Whenever no living teammate has a legal action, enemy phases resolve until
someone can act or combat ends. Support/Defense count; Last Flare recovery still
incurs a real enemy phase, automatically. Manual passing remains inside Battle
menu for voluntarily forfeiting actions. Clear/defeat and manual stage
advancement remain distinct; D-057 supersedes the one-phase rule in D-038.
See [current rules](free-battle.md) for exact costs, targeting, order, and effects.
Production squad size, advanced timing controls, and elemental relationships are open.
Fire, water, and grass exist as art themes; no damage advantage chart is confirmed.
Do not assume Brave Frontier's exact formulas or skill names.

## Proposed battle state

- Encounter ID, content version, battle phase, and deterministic random state.
- Ally and enemy combatants with instance IDs, current/max HP, stats, and effects.
- Pending actions, skill resources, turn/round counters, and outcome.
- Ordered events for presentation and debugging.

Battle state is separate from persistent owned-unit data. Temporary HP and effects
must not accidentally overwrite roster progression.

## Proposed flow

1. Validate encounter, squad, skills, and referenced content.
2. Initialize derived stats and combat resources.
3. Accept only legal actions for the current phase.
4. Resolve actions in the approved ordering.
5. Apply damage, healing, resource changes, and effects in a defined order.
6. Check defeat/victory and transition or start the next phase.
7. Produce one reward request for a completed encounter.

Presentation consumes battle events; animation completion should not determine
damage outcomes. Reward application belongs to the
[economy boundary](summoning-and-economy.md#transaction-requirements).

## Formula specification checklist

Before coding damage, document:

- Base stat inputs and skill coefficients.
- Defense handling, elemental modifiers, critical hits, and random variance.
- Modifier order, rounding points, minimum/maximum values, and overflow behavior.
- Shield/HP interaction, healing caps, and whether zero-damage hits trigger effects.

The owner authorized a prototype balance set. Current formulas and worked tests
are linked in [Adventure](free-battle.md#stats-and-formulas); production tuning
is still open.

## Skill and effect rules

Every skill needs target rules, cost, trigger, effect sequence, and failure behavior.
Every timed effect needs duration units, tick timing, stacking/refresh behavior,
removal conditions, and immunity rules.

Explicitly define simultaneous knockouts, dead-target retargeting, revival,
summoned combatants if supported, and when an action consumes its cost.

## Validation cases

- Illegal targets and insufficient resources cannot resolve actions.
- Same initial state, action sequence, content version, and seed give the same outcome.
- HP, resources, and turn transitions obey their bounds.
- Effect expiration and stacking match exact documented examples.
- A final action causing simultaneous knockouts follows the selected outcome rule.
- Pausing, skipping animations, or changing display speed does not change results.
- Victory grants rewards once; defeat follows an explicit reward policy.

## Implementation references

Implemented: [engine](../src/game/battle.ts), [kit definitions](../src/content/combat.ts),
[exact tests](../src/game/battle.test.ts), and [event presentation](../src/presentation/battle-view.ts).
Practice battle state is isolated from roster saves, upgrades, and economy.

## Elemental Crits (D-223)

Critical Rate is no longer capped at 100% by Conduit bonuses. For each direct
hit, the chance is Critical Rate plus that hit's bonuses. At or below 100% the
original single roll decides a normal crit. Above 100% the hit always crits and
one extra seeded roll with chance (rate - 100%), capped at 100%, upgrades it to
an Elemental Crit: the critical multiplier is multiplied by 1.5. Elemental Crits
show a rainbow ELEMENTAL CRIT damage number. Enemy crits are unchanged.

## Shields last until broken (D-434)

Current contract; supersedes every earlier Shield clock, expiry, refresh-only
and "does not stack" statement in this and other documents.

- Every Shield (Skill, Last Flare, native passive, Conduit-generated) lasts
  until damage breaks it. No Shield expires at the end of a phase or turn.
- Skill and Last Flare Shields stack: each cast adds a new layer on top of
  whatever the recipient already holds (`nativeShield(..., { stack: true })`
  and authored `strength.shield` via `shieldTeam`). There is no cap.
- Conduit and passive Shields keep their existing amount, cap and
  refresh/replace rules; they simply never expire. Enemy barrier refreshes
  (`shieldEvery`) are unchanged.
- `expireNativeShields` only deletes `expiresAfterPhase` from older run
  snapshots; it never removes Shield amount.
- Ward Stitch Spool keeps its Skill Power bonus; its former +1 Enemy Turn
  duration clause no longer exists.
- Unchanged: absorption order (plates last), Burn bypass, pierce, guard,
  first-hit reduction (still one non-stacking reduction per owner), Tizu's
  absorption Gauge, Razor Wounds, RNG, rewards, saves.
- Benchmark impact (`calamity.test.ts`): starter squads win more EX+2/EX+3
  runs, and some runs now stall: the squad cannot be killed but cannot
  out-damage the boss's healing/barriers. Owner accepted this explicitly.
  The snapshot table records wins and stalls separately.

## Intrinsic role perks and Element Resonance (D-437)

All Element-Bearers, including Calamitic characters, use their authored role:

- Tank: +50% Defense, 1.25 enemy single-target weight versus 1 for other members.
  The existing single target roll is reused; Calamity patterns and taunts still override.
- Attacker: +100% Direct Damage (the Direct Attack stat bucket), +50% Skill Power.
- Support (including Flora's Healer & Support): +50% Health, +25% Skill Power.
  Each successful Skill 1/2 or Last Flare additionally heals every living squad
  member for 4% of that member's max Health, after the action resolves. This
  fixed packet is capped by missing Health, does not scale with Skill Power or
  feed personal/Conduit ability loops, and never revives or triggers on Normal Attack.

Health/Defense/Direct Attack percentages add to the same pre-equipment-base
pool as Conduits; Skill Power adds to the existing multiplier. Frozen battle
stats and shared menu effective stats include these perks. Captured
Elemental-Devourers receive none of the role perks.

At battle creation (D-443), two same-element Element-Bearers grant the entire
frozen squad +15% max Health; three grant +25% max Health and +5 percentage
points Skill Power. Health starts full at the raised maximum. Captured copies do
not count but receive the bonus. The full frozen roster is counted, not just
currently living members; deaths and Settings do not recalculate it. Team/Squad
and Battle status label active Element Resonance with its element accent.
Combat rules16 (D-443; previously15) uses the existing historical-run restart path with frozen
investments and saved rewards retained, so pre-perk stat snapshots cannot mix
with the new rules. No RNG stream, account field, acquisition rule, reward,
load-time write or hostile tuning changed. Bounded before/after evidence and limitations are in
[Section 1 of the Phase 1 plan](phase-1-war-characters.md#section-1-implementation-and-balance-evidence-d-437).

## Battle Spectacle: bearer signature layers (D-486, Spectacle step 4)

Presentation only, so no server deploy. `src/vfx/bearer-signatures.ts` holds
one signature per Element-Bearer; `bearerElementStyle(starter, element)` puts
it on top of the element base (D-485) and caches the result.
- **What a signature may do.** Swap the melee cut, ranged travel, wind-up
  sigil, support pulse or motes, and append layers and particles for Skill 1,
  Skill 2, Convergent Light, the finisher and support. It never removes the
  element's layers and never changes the palette.
- **Normal Attack, enemy hits and status cues keep the element base** (a test
  enforces it), so Normal Attack stays brisk. Exception (D-491): a War form's
  Strike, Overdrive and boss special use its corrupted bearer's signature.
- **Escalation.** Signature layers appear from Skill 1; Skill 2 and the
  finisher add at least as many as Skill 1. Added particles stay within 25% of
  the element base's count for the same kind.
- **Textures.** Signatures reuse the 46 loaded textures; no texture was added.
- **Fallback.** A bearer with no entry plays its element base.

| Bearer | Signature |
|---|---|
| Infernis | greatsword cleave: bright crescent arcs, rising embers |
| Tizu | trident: a ripple per prong, ground ripple on the finisher |
| Flora | petal-fletched arrow, petal blooms on hits and support |
| Atmoso | cyclone: counter-turning streak wheels |
| Rosetta | turning rose orb, double petal wheels |
| Disciple | mind-fracture crown: spikes over a turning sigil, shards rise |
| Bliss | twin feathers: wisps fan in opposite turns, down drifts |
| Bruno | hammer slam: ground ring, crack burst, thrown rock |
| Aurora | empty-hand lens: focusing sigil and bright ring, rising stars (batch 2) |
| Elise | twin shuriken: counter-turning crossing blades, thin star points |
| Razor | night sword guard: eclipse ring and a dark crescent, shadow wisps |
| Thornia | garden gate: thorned ring, spikes, thrown thorns |
| Crinso | dual-edged sword: bright and deep crescents cross opposed |
| Ozriel | cathedral shield: runic citadel ring, glass web, falling shards |
| Ilvaris | halo-lyre: successive resonance rings, thin star points |
| Kaelith | shatterglass scythe: wide arc, fault-line crack, glass web on the finisher |
| Nerithe | surveyor trident: crossing chart marks, survey rings, tide overlay (batch 3) |
| Neralis | crescent polearm: wide tide crescent, rolling rings, ripple on the finisher |
| Orvella | crystal mace: thorned guard ring, landing crack, thrown crystal |
| Myrthen | chained sickles: opposed crescent pair, thorns and petals shaken loose |
| Vaelor | resonance blade: repeating rings with turning wind streaks, thin star points |
| Caldrex | forge gauntlets: anvil ring, landing crack, rising embers |
| Varkhel | chained counterweight: swung streak wheel, dropped solar ring and crack, thrown rock |
| Solenne | temple bell shield: tolling runic ring, answering sigil, chime sparkle on support |
| Maerion | ferry lantern: successive dripping rings, mist trailing the cast (batch 4) |
| Caevren | watch counterweight: dropped heavy ring, crack, runic ring on the finisher, thrown rock |
| Vespera | beacon flame: solar ring with a kindling sigil, rising embers |
| Ilyss | twin severing blades: crossing cut, opposed crescent, fault line, shadow wisps |
| Asteriel | orbit staff: petal ring with a counter-turning thorned ring, drifting petals |
| Serapha | interval shield: runic ring answered by delayed sparkle rings, chimes |
| Seravelle | convoy lance: narrow thrust beam, one solar ring per cadence beat, back-kicked embers |
| Velmira | unfastened court blades: opposed core/edge crescents, shatter line, shadow wisps |

## Battle Spectacle: Convergent Light cinematics (D-490, Spectacle step 5)

Presentation only, so no server deploy. It builds on D-484 to D-489 and
escalates each Convergent Light tier in three parts. Each action still plays
the receipt's frames in order; only the wait between frames changes, never an
outcome, RNG or receipt.

- **Timing** (`src/vfx/spectacle-timing.ts`). Totals at battle speed 1:

  | Tier | Wind-up / travel (cut-in) | Impact | Aftermath | Total |
  |---|---|---|---|---|
  | Sparkling | 450 / 150 ms | 600 ms | 300 ms | 1.5 s |
  | Glimmering | 550 / 200 ms | 850 ms | 300 ms | 1.9 s |
  | Ultimate | 1000 / 300 ms | 1400 ms | 300 ms | 3.0 s (was 2.4 s) |

  Speed 2x/3x divides every value, and Skip ends the action at once.
- **Cut-in** (`radiantFlareCutin`, `battle-cutin.css`). It lasts the wind-up
  and travel. Its art is the bearer's existing cutout (`radiantAllyArt`);
  bearers whose art is pending keep the neutral tile.
  - Sparkling: the diagonal band. The art pushes in, the sigil turns and a
    glint sweeps across.
  - Glimmering: as Sparkling, plus gold edges and divider, a brighter rim,
    a gold sheen across the name (`lusterSheen`) and prismatic shards.
  - Ultimate: a full-screen takeover. Letterbox bars close in, and the art
    pushes in over element speed lines, a halo and a turning sigil. The tier
    label, name and Convergent Light name stamp in one after another, a gold
    sheen crosses the name, and a light wipe opens the bars back onto the
    field. Layouts exist for desktop, portrait (700 px wide or less) and short
    landscape (500 px tall or less).
- **Hit run.** `beatPlan(tier, flare, hits, finisherAt)` returns one slot per
  hit and a `gather`. The slots plus the gather add up exactly to the impact
  beat.
  - **Cadence:** the hits accelerate, and the first gap is 1.6 times the last.
    The finisher holds longest (weight 2), and frames after the finisher, such
    as closing statuses, pass quickly (weight 0.6). Normal Attack and the Skill
    tiers keep an even split.
  - **Growth:** each hit's burst grows from 1x to 1.25x across the run
    (`hitProgress`) and lands slightly off the last spot. The finisher burst
    is 1.15x, 1.25x or 1.35x by tier.
  - **Shake ramp:** each hit adds a shake that grows from 1 px to 3 px. The
    heavy shake waits for the finisher.
  - **Combo plate:** a plate at the upper centre of the field shows "N Hits"
    and the running total (exact; health loss plus Shield absorbed by this
    Convergent Light). It steps up in size with each hit. It appears only when
    there are at least two damaging hits. During the run, hit numbers use a
    compact size.
- **Gather.** Just before the finisher, light pulls onto each target for 80,
  110 or 180 ms by tier: a reversed vortex, the wind-up aura and an extra
  0.08 field dim. There is no gather when the first hit is the finisher.
- **Finisher.**
  - Screen tools: a full flash through the governor, hit-stop of 70, 90 or
    120 ms and shake of 6, 8 or 10 px.
  - On each target: a light pillar built from stretched soft glows with a
    ground flare, plus a lens flare.
  - Across the field: one shockwave.
  - The combo plate turns into the gilded total, holds through the aftermath
    and fades.
- **Support Convergent Lights** (no damage). The finisher is the last heal or
  Shield frame: a pillar on each ally and a half-size shockwave, with a soft
  flash, no hit-stop and no combo plate.
- **Reduce motion (R6).** No cut-in, motion, flash or dim. Impacts keep the
  static ring and number. One static combo total shows on the last damaging
  hit for 200 ms or less.
- **Safety.** There is still one full flash per action, so the three-per-second
  limit holds. Every DOM effect is `aria-hidden`, pointer-transparent and
  registered for Skip, Exit and Retry cleanup.
- **Textures:** 50 of the 50-texture budget. The four new grayscale ones are
  `glow/lens-flare`, `glow/star-flare`, `impacts/vortex-rings` and
  `impacts/impact-ellipse`.
- **Review captures:** `node tools/capture_frames.mjs --battle flare
  --flare-tier ultimate --encounter nerithe-10 --stream`. The Story bosses die
  in one or two hits, so use the Nerithe final boss to see a full hit run.

## Battle Spectacle: enemy attacks (D-491, Spectacle step 6)

Presentation only, so no server deploy. Rule R5 (D-483) is now implemented: enemy
actions telegraph, escalate by tier and look different per enemy family. Each
enemy action still plays the receipt's frames in order. Only the waits change,
never an outcome, RNG or receipt.

- **Tier** (`src/vfx/enemy-cues.ts` `enemyActionCue`). The tier comes from the
  enemy's scheduled skill for the round, using `scheduledEnemySkill(skills,
  round)`, the same call the engine uses for the coefficient (a test cross-checks
  them). The round is fixed from the player phase through the enemy phase.

  | Tier | Scheduled skill | Telegraph / travel / impact / aftermath | Total | Screen tools |
  |---|---|---|---|---|
  | Attack | none | 250 / 100 / 200 / 100 ms | 0.65 s | 2 px shake |
  | Strike | `skill1` (a Strike, or a Calamity strike) | 300 / 150 / 250 / 150 ms | 0.85 s | 3 px, 30 ms hit-stop |
  | Overdrive | `skill2` (Lv.50 and up) | 400 / 150 / 350 / 200 ms | 1.1 s | 4 px, 50 ms hit-stop, soft flash |
  | Boss special | `ultimate` (Last Ruin or a Calamity ruin) | 550 / 200 / 550 / 300 ms | 1.6 s | 6 px, 70 ms hit-stop, soft flash, 30% field dim |

  - Speed 2x and 3x divide every value, and Skip ends the action at once.
  - The impact beat is split evenly across the action's hit frames.
  - Enemy flashes are soft only and pass through the `FlashGovernor`.
  - The special stays below Convergent Light by weight, not length: a soft
    flash, and no heavier shake or hit-stop than a Sparkling finisher (owner
    choice: about 1.6 s at Skill 2 weight).
- **One telegraph per action.** `RadiantBattleView.enemyPlans` groups an enemy
  phase's frames by acting enemy. Each enemy acts at most once per phase, so
  multi-hit volleys play one telegraph and then one impact slot per hit. The
  old 320 ms lead-in and the 420 ms lunge on every frame are gone.
- **The telegraph:**
  - a family pose;
  - the GPU wind-up: element motes gather into the enemy, with a sigil from
    Strike up;
  - travel to each struck bearer;
  - the skill name: a pill over the enemy for Strike and Overdrive, and for a
    special the callout band (`radiantEnemyCutin`, the mirrored enemy band
    with gold edges, "Boss Special", the enemy's art and the special's name);
  - from Overdrive up, a warning ring on each struck bearer's card.
- **Families** (`enemyFamily`, from the identity; unknown identities fall back to
  Devourer):

  | Family | Identities | Pose | Travel |
  |---|---|---|---|
  | Devourer | Story, Training, Dungeon and event or infusion creatures | crouch, then pounce | claw cut (element overlay) |
  | Construct | `oblivion:*`, `infusion:machines:*` | brace and recoil | element orb or beam |
  | War form | `war:<bearer>:<form>` | its kit motion (lunge or brace) | from Strike up, the bearer's signature travel and layers (D-486 exception); a plain Attack keeps the element base |
  | Calamity | `calamity:*` | heavy rise | element orb or beam; volleys follow `pattern.hits` |

  A Calamity boss's heal or Shield refresh before its attack pulses from the boss.
- **Bursts** (`enemyBursts`):
  - Attack: the D-485 `enemy` burst.
  - Strike: player Skill 1 layers at 0.8x.
  - Overdrive: player Skill 1 layers at 0.92x.
  - Boss special: player Skill 2 layers at 1x.

  A test enforces that Attack, Strike and Overdrive stay smaller than a player
  Skill 1, and that the special is no larger than Skill 2, for every element and
  for War signatures.
- **Screen tools per hit.** The action's first damaging hit lands the hit-stop,
  soft flash and full shake. Later hits of a volley shake at half strength. A
  defeat shakes at least 7 px. Frames with no acting enemy (periodic damage,
  clock ticks, Thorn Traps) keep the 300 ms pacing and a 7 px shake on a defeat.
- **Pre-turn warning (owner choice: specials only).** During the player phase,
  an enemy whose Overdrive or boss special fires in the coming enemy phase shows
  a charging marker:
  - a slow pulsing element ring with a gold outline;
  - a short tag: "Overdrive", "Last Ruin" or the Calamity ruin's name.

  The marker's text is mirrored in two places: the enemy button's accessible label
  ("Charging … this turn") and the selected-enemy detail. It never names a
  target, because targets are rolled in the enemy phase. It hides while an enemy
  phase plays and when the enemy falls. Plain Attacks and Strikes get no marker.
- **Reduce motion (R6).** No pose, wind-up, travel, dim, flash or shake. Each
  impact keeps the static ring and number (200 ms or less). An Overdrive or
  special still shows its name as a static pill for 640 ms (speed-scaled). The
  charging ring stops pulsing.
- **Safety.** Every effect is finite, pointer-transparent and registered for
  Skip, Exit and Retry cleanup. The callout band, pills and warning rings are
  `aria-hidden`; the charging warning is in the enemy's accessible label. No
  texture was added (still 50 of 50).
- **Review captures.** Use the preview's "Enemy-phase round" picker and the new
  `story-120` fixture (a Lv.55 regional boss, Last Ruin every 6 rounds):
  - `node tools/capture_frames.mjs --battle enemy --encounter story-120 --round 6 --stream`
    for the boss special;
  - `--round 2` for a Strike;
  - `--encounter nerithe-10 --round 6` for a War form's signature special.

  Overdrive needs an ordinary enemy of Lv.50 or higher, such as late Story
  stages; no preview fixture reaches it yet.


## Battle Spectacle: shader kit (D-494, overhaul Phase 1)

Status: **steps 2 to 4 implemented 2026-11-23 on branch `ui-vfx-shader-kit`,
not released.** Bloom is on, and the battle beats call the overlays (step 3,
below). Step 4 tuned the finisher peak (see
[step 4 tuning](#step-4-tuning-readable-finisher-peak)).

The GPU layer's camera runs one post pass (`src/vfx/shaders/`):
threshold, a separable blur at half size, then a composite of scene + bloom +
light overlays. All shaders are original GLSL (WebGL 1 compatible) and use no
textures beyond the scene and its bloom.

| Effect | Scene method | What it draws | Slots |
|---|---|---|---|
| Bloom | always on | A soft glow around every bright sprite, beam and particle the layer draws | - |
| Edge bloom | `edgeBloom` | Light pouring in from the edges of the field (or the whole screen), in streaked fingers. `soft` or `full` | 2 |
| God rays | `godRays` | Two counter-turning layers of light shafts around a white core | 1 |
| Critical ring | `critFlash` | A fast shock ring whose red, green and blue bands separate as it expands | 3 |
| Element veil | `veil` | The element's light language in a soft disc (below) | 4 |
| Arena pulse (R4, D-504) | `arenaPulse` | A wave of light across the arena floor from a hit: a ragged bright front, a dappled fill and, on big tiers, a white-hot centre; squashed vertically to lie on the ground, clipped to the field, faded out over the field's top fifth | 2 |

Element veils: Infernic heat shimmer (rising tongues), Oceanic ripples with
caustic glints, Atmospheric re-striking arcs, Botanic drifting motes in a
green swirl, Tranquilitic rings of dashes and ticks, Chaotic cracks that
spread through churning smoke. Palettes come from `element-styles.ts`.

Rules:
- **Light only.** The cutouts and HUD are DOM under the canvas. Overlays add
  light (with partial cover so a color holds its hue on bright backgrounds);
  they never warp the art.
- **Finite and disposable.** Every overlay has a fixed life on the scene's
  scaled clock (battle speed, hit-stop, Settings pause), keeps the scene awake
  only while it lives, and ends at once on Skip, Exit or Retry. A full slot
  list displaces the overlay nearest its end.
- **Flash budget (R6).** A `full` edge bloom counts as a full flash and shares
  one `FlashGovernor` with the flat flashes: a fourth within a second plays as
  `soft`.
- **Reduce motion and no WebGL:** unchanged. The view never calls GPU effects
  under Reduce motion; without WebGL the static rings show.
- **Performance (R7).** Low quality uses one blur pair and two noise octaves:
  cheaper, same look. The kit is not attached on software WebGL
  (SwiftShader, llvmpipe, Microsoft Basic Render Driver), and 12 net frames
  over 50 ms with the kit on turn it off for the session; the battle then
  looks as it did before D-494. `?spectacle-stats` reports `shaderKit`.
- **Wake frame.** The first frame after the layer wakes reports the whole
  sleep as its delta; overlays treat it as one normal frame.

Measured 2026-11-23 at 1280 by 720 (dev preview, `nerithe-10`): 60 frames a
second on the owner's AMD Radeon integrated GPU with bloom, an edge bloom,
god rays and four veils at once; about 3 on software WebGL (kit now disabled
there).

### Arena pulse by tier (R4, D-504, 2026-12-02)

The painted arena is clean at rest (owner, N10): no haze, no shade, nothing
drawn between hits. Each landed hit that deals damage sends **one** arena
pulse in the **attacker's** element (the acting Element-Bearer's signature
style, or the acting enemy's), centred on the damaged targets. Heals, Shields
and statuses never pulse. Values live in `beatLight.arena`; size is a
fraction of the battlefield's smaller side, times are at battle speed 1.

| Beat | Reach | Peak | Life |
|---|---|---|---|
| Normal Attack | 0.35 | 0.16 | 260 ms |
| Skill 1 | 0.55 | 0.28 | 380 ms |
| Skill 2 | 0.75 | 0.40 (small white centre) | 480 ms |
| Convergent Light hit | 0.50, growing to 0.65 through the run | 0.30 | 360 ms |
| Convergent Light finisher: Sparkling / Glimmering / Ultimate | 0.9 / 1.1 / 1.4 | 0.45 / 0.55 / 0.70 (white centre) | 650 / 750 / 900 ms |
| Enemy: attack / Strike / Overdrive / special | 0.3 / 0.45 / 0.6 / 0.9 | 0.14 / 0.24 / 0.34 / 0.48 | 260 / 340 / 420 / 600 ms |
| Critical / Elemental Crit (multiplier) | x1.1 | x1.25 / x1.45 | +60 ms |

- Peak intensity is capped at 0.8 (`arenaPulseMax`), below a full flash, so
  the pulse never draws on the flash budget (R6). Its page cover is 0.12
  (`arenaBody`), the lowest of any overlay: it brightens the arena art
  instead of hazing it.
- Two slots: rapid multi-hits displace the oldest pulse.
- Same guards as every overlay: finite, off under Reduce motion (the view
  never calls effects), absent when the kit is off, cheaper (two octaves)
  on low quality. The GPU layer still sleeps between hits.
- Checked 2026-12-02 on the real GPU (`capture_frames.mjs --gpu --stream`,
  Story 25): with the pulse, Skill 2's field brightness returns to its
  resting value within about 0.8 s, the same as without it.

### Overlays per battle beat (step 3)

`GpuBattleEffects` (`src/vfx/gpu-effects.ts`) calls the overlays. Every value
lives in one table, `beatLight`, so step 4 can tune them in one place. Sizes
are fractions of the struck unit's smaller side. Times are at battle speed 1.

| Beat | Light | When |
|---|---|---|
| Skill 1 | Caster's element veil on each target, 0.9x, 520 ms | First hit only |
| Skill 2 | Element veil 1.15x, 640 ms, plus a soft field edge bloom in the caster's element | First hit only |
| Convergent Light, Sparkling | God rays 1.5x; soft field edge bloom | Rays rise through the gather; edge bloom on the finisher |
| Convergent Light, Glimmering | God rays 1.9x; full field edge bloom | As above |
| Convergent Light, Ultimate | God rays 2.6x at 0.9, denser and faster; full screen edge bloom at 0.85, reach 0.26, 60 ms hold, 650 ms decay | As above |
| Support Convergent Light | Soft field edge bloom at 0.6 | Finisher |
| Critical hit | Chromatic ring in the attacker's element, 0.75x, 300 ms (Elemental Crit 1.05x, 380 ms, brighter) | Each critical packet, alongside the D-493 pulse |
| Boss special | Soft field edge bloom in the boss's element | The special's first hit |
| Conduit, Master or Leader callout | Small element ring pulse at the pill | Each callout |

- **God rays** sit at the centre of the targets. When the first hit is the
  finisher (no gather), they rise with the finisher in 90 ms.
- **Veils** draw only for a real element (none for neutral). At most four
  per hit, one per slot.
- **Cap.** Point overlays stop at a fraction of the battlefield's smaller
  side: veil 0.45, critical ring 0.4, god rays 0.7, 0.85 or 1.1 by tier. A
  Story or War boss has a large art box, and without the cap a Skill 2 veil
  spilled light over the page above and below the field.
- **Step 4 tuning: readable finisher peak.** <a id="step-4-tuning-readable-finisher-peak"></a>
  Real GPU captures showed the finisher peak washing the whole field
  milky white for about 200 ms, hiding the hit numbers by the burst. Two
  layers stacked: the D-490 flat full flash (55%, then bloomed by the kit)
  and the new edge bloom. With the shader kit on, the full flash now draws at
  30% (soft stays 20%); without the kit it keeps 55%. The Ultimate edge bloom
  and god rays were also lowered (table above). The combo total stays
  readable through every tier's peak in landscape, phone portrait and low
  quality.
- **Cut-in glint sweep fix.** The D-490 `.cutin-wipe` used `skew:`, which
  is not a CSS property, and a 100° gradient whose edges were not
  transparent, so it showed as a hard-edged box. It now uses
  `transform: skewX(-12deg)` and horizontal stops that fade fully at both
  edges.
- **Flash budget.** A full edge bloom on a Glimmering or Ultimate finisher
  follows the finisher's full flash. That is two of the three full flashes
  allowed per second; overlapping actions fall back to soft. The boss special
  and Skill 2 stay soft.
- **Conduit pulse.** The callout pulse is the existing sprite ring, which the
  kit blooms, so it does not take veil slots from Skills. It goes through the
  optional `RadiantBattleEffects.calloutPulse`.
- **Reduce motion:** unchanged. The view never calls these methods then.

Capture: `node tools/capture_frames.mjs --battle <tier> --stream --gpu`.
Without `--gpu` the capture browser renders in software and shows the battle
without the kit.

## Conduit callouts and contribution (D-492, Battle Flurry Phase 4a)

Problem (D-470): Conduits worked in the engine but nothing on screen showed it.
Phase 4a names every Conduit, Master and Leader effect as it acts and totals
what each one did once the encounter is saved. No combat number, order, RNG
stream, reward or save changes.

- **Engine attribution** (`src/game/combat-engine.ts`). Event-producing
  Conduits were already attributed (`source: { kind: 'gear' | 'master' |
  'leader' }`, `charge.gearSource`). New optional bookkeeping fields:
  - `boosts: { source, amount }[]` on `damage`, `heal` and `shield` events,
    for Conduits that only change numbers (stat sticks, conditional and
    Normal/Convergent Light damage bonuses, pierce, healing and shielding
    bonuses, Leader stat effects);
  - on enemy hits, `boosts` is the damage the struck bearer's Defense, guard,
    shelter and brace Conduits **prevented**;
  - `charge.gained`: the Luminosity a Conduit actually added after the gauge
    cap.
  - Method: `attribute()` recomputes the same pure formula with all of the
    holder's Conduits removed and then with each one removed alone; the total
    difference is split in proportion to each source's marginal effect and
    rounded so the shares sum exactly. Multi-hit totals split per hit like the
    damage itself (`hitBoosts`). Recomputes never write state or read RNG; a
    failed recompute only drops the bookkeeping.
  - Not itemized: Burn strength from `burn-power` (stored when the Burn is
    applied), `shield-break`, Health and Recovery sticks per event, and
    `start-charge` (no event exists at encounter creation). Max Health and
    starting Luminosity show as always-on lines in the summary instead.
  - `validEvent` (`src/online/battle-run.ts`) accepts the new fields only when
    well formed; older journals without them stay valid. The authority bundle
    must be rebuilt and deployed for online journals to carry them.
- **On-field callouts** (`radiantConduitCallouts` in
  `src/presentation/battle-conduit-contribution.ts`, drawn by
  `RadiantBattleView.conduitCallouts`):
  - one pill per acting source per impact frame: the Conduit, Master or
    "Leader Skill" name over up to two facts (`+202 damage`, `Shield +300`,
    `Heal +180`, `+12 Luminosity`, `84 damage prevented`, a status name);
  - boost shares below 10% of their hit are folded away; at most 2 pills per
    bearer and 4 per frame;
  - anchored above the owning bearer's field slot (not the art, which may be
    mid-lunge), stacked 30 px apart, clamped inside the battlefield;
  - element accent, gold rim, Lora body, Cinzel name; 1.1 s at speed 1,
    follows battle speed; finite, pointer-transparent, aria-hidden and cleared
    by Skip, Exit and Retry;
  - Reduce motion: the same pill, static, for 900 ms (speed-scaled).
- **Contribution summary** (`radiantConduitContributionMarkup`, inside
  `radiantResultsMarkup` after "Battle summary"). A collapsed "Conduit
  contribution" section, shown only on the saved result:
  - grouped by bearer, one row per equipped Conduit (icon at its rank),
    Master and the Leader Skill (only when it did something);
  - exact totals: damage, damage prevented, healing (effective), Shield,
    Luminosity, effects applied, plus always-on max Health and starting
    Luminosity; idle Conduits read "No trigger this battle";
  - totals cover the saved journal, so they include earlier retries of the
    encounter, like the rewards;
  - first open staggers the rows in and counts each total up (`luster.ts`);
    static under Reduce motion.

Validation: `src/game/conduit-effects.test.ts` (attribution shares, prevented
damage, pure bookkeeping), `src/presentation/battle-conduit-contribution.test.ts`
(tally, markup, callout merge/threshold/cap) and the D-492 cases in
`src/presentation/battle-screen.test.ts` (animated and Reduce motion callouts).
Motion review: `node tools/capture_frames.mjs --battle attack --member 0
--encounter nerithe-10 --stream` (Infernis's Normal Attack shows "Leader Skill
+N damage"), desktop and `--width 390 --height 844`.

## Conduit restoration B1: Common + Rare (D-493, Battle Flurry Phase 4c)

The 25 Common and Rare Conduits now carry their pre-Radiant effects in today's
terms, per the approved
[restoration proposal](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md)
(B1 table; number sheet C1-C18). Legendary, Omnic, Calamitic and Master rows
(B2-B5) keep their Radiant-era designs until their batch ships. Stable IDs,
ranks, upgrade costs, ownership and loadouts are unchanged.

- **New primitive kinds** (`src/content/conduit-effects.ts`, tooltips in
  `conduit-effect-text.ts`):
  - `skill-power` (Skill 1, Skill 2, Convergent Light), `skill1-power`,
    `debuff-power` (skills whose kit definition applies Weaken, Expose or Burn),
    `restore-power` (skills whose kit definition heals or grants Shields) and
    `health-skill-power` (per full 450 of the bearer's maximum Health; the step
    is fixed). Signature clauses do not count as traits (C13).
  - `skill-efficiency`: adds to the slot Imbue; the 50% cap and the 1/70 floors
    (`radiantCostRules`) are unchanged. It now also discounts Convergent Light.
  - `skill-duration` and `debuff-duration`: whole turns on timed effects from
    kit effects (Burn, Weaken, Expose, ally categories), total at most 6. They
    never extend Shields, instant effects or signature resources (Cover, Thorn
    Traps, Marks, Burn boost): signature clauses receive Skill Duration 0 (C5).
  - `gauge-gain`: Gauge Gain = 1 + Conduit/Master Gauge Gain + Luminosity Gain
    Up, rounded once per gain (C6).
  - `capacity`: Luminosity capacity = floor(cost layers x (1 + bonus)); the
    bonus is summed and capped at +100% (C8). Convergent Light cost and
    readiness are unchanged; capacity never fills Luminosity.
  - `direct`: Normal Attacks, skills and Convergent Light deal more direct
    damage; it joins the existing additive layer (C9, C11).
  - `skill-pierce` (skills and Convergent Light only) and `enemy-defense`
    (all enemies, for every squad member, for the encounter; copies do not
    stack, the strongest squad member's amount applies). Both share the 80%
    cap with `pierce` and kit Defense ignore (C14).
  - `drain` (heal from direct damage to enemy Health and Shields after each
    damaging action), `ally-heal-self` (once per skill or Convergent Light
    that restores another ally's Health) and `twin-charge` (each landed Normal
    Attack fills the bearer and the other living ally with the lowest
    Luminosity percentage; ties go to squad order).
- **Fixed primitives** (`fixedEffect`, `fixed: true`) keep their amount at every
  rank: Wardglass Transformer's Defense −7%, Opal Indexer's and Resonance
  Crucible's +1 turn (C12). Negative stat amounts read "decreases by".
- **Gauge state.** `RadiantGaugeMember` gains optional `capacity` and
  `flareEfficiency`, stored only when positive and validated against the
  frozen loadout; older states without them stay valid.
- **Removed:** the D-480 `shield-break` kind (only Fieldbrace Coupler carried
  it).
- **Attribution (D-492).** Skill Power, direct damage, skill pierce and enemy
  Defense recompute with the source removed, so callouts and the summary
  credit them; another member's Breach Pendulum is credited on the hits it
  helped. Not itemized: Gauge Gain and capacity.
- **UI.** The character Skill stats panel shows per-slot Skill Power and
  Efficiency, per-slot Skill Duration when slots differ, and Luminosity
  capacity; Convergent Light costs include Skill Efficiency.

Validation: `src/game/conduit-restoration-b1.test.ts` (every B1 row at +0,
rank rules, tooltips, Skill stats and traits, Skill Duration on a real Burn,
cost discounts, capacity and its cap, Gauge Gain rounding, Twinpulse,
direct damage, skill-only pierce, Breach non-stacking and attribution,
Wardglass penalty, Lifeline and Duplex sustain); `conduit-effects.test.ts`
and `combat-consolidation.test.ts` (O6: up to 6 primitives, unique kind and
amount lists).

## Conduit restoration B2: Legendary (D-493, Battle Flurry Phase 4c)

The 15 Legendary Conduits carry their approved B2 restore text. Unreleased
with B1 (single release after B5 and one enemy retune).

- **Skill stats:** `skill2-power`, `skill2-efficiency` (Execution Orrery),
  `flare-power` (Worldbreaker Drive), `aoe-power` (skills whose kit definition
  hits all enemies with damage; Siege Cantilever), `support-power` (kit heals,
  Shields or ally categories; Judgment Lens), `skill-direct` (damage from Skill
  1, Skill 2 and Convergent Light only).
- **Starvein Conductor:** `prism-efficiency` and `prism-gain` apply when every
  squad member has a different element (defeated members count; a solo squad
  qualifies). Menus outside a squad show stats without them.
- **Conditional Defense Up (C2):** Citadel Spine's `ally-guard` (other living
  allies below 75% of their current maximum Health while a wearer lives;
  copies do not stack) and Horizon Heartcase's `reserve-defense` (Luminosity
  below the Convergent Light cost) join the Defense Up category: the strongest
  applies, cap 100%.
- **Horizon Heartcase maximum Health:** `reserve-health` raises maximum Health
  while Luminosity is below the Convergent Light cost (`radiantMaximumHealth`).
  Bearers start at the raised maximum. At or above the cost, healing cannot
  raise Health above the normal maximum; Health already above it stays until
  lost to damage (no event-less Health loss, so the impact replay stays exact).
  Validation and the battle readout use the raised bound
  (`radiantHealthBound`). Heal caps, the most-wounded choice, `wounded`,
  `shelter` and `brace` thresholds read the current maximum; percentage bases
  for heals and Shields still use the frozen maximum Health.
- **Granite Hourglass:** wearers record Health lost to direct enemy damage in
  the enemy phase (`phaseLoss`, wearers only); the round start grants a Shield
  of 30% of it, then the ledger clears.
- **Pale Bulwark Diadem (C15):** enemy hits remove less of the wearer's Shield
  per point of damage (`keep = 1 - min(80%, amount)`); damage left after a
  Shield breaks hits Health. `absorbed` stays the Shield removed.
- **Conduit RNG stream (O11).** `state.conduitSeed` (xorshift32, seeded from
  the charge seed) exists only when a random Conduit is equipped; the charge
  stream is untouched.
  - **Nullsong Transmission:** one roll per Skill 1, Skill 2 or Convergent
    Light: 50% for +75% Skill Power (scales with rank), otherwise −75%.
  - **Stasis Reliquary:** when an enemy hit breaks the wearer's last Shield,
    a roll at 10% + 2% per rank blocks the rest of that hit. Then `stasis` is
    `current` (no further block that phase), `next` for the following enemy
    phase (+25% damage taken from enemy attacks, no block), then clears.
- **Meridian Inverter** (`restore-charge`) fills each ally a skill or
  Convergent Light restored, once per cast; **Verdict Caliper**
  (`exposed-heal`) heals 25% of maximum Health once per action when a
  damaging action hits an enemy with Exposure (Exposure applied by the same
  action counts).
- **Removed:** the D-480 `skill-leech` kind (only Starvein Conductor and
  Duplex Heart carried it).
- **Attribution:** another member's Citadel Spine is credited on the hits it
  reduced. Not itemized: Nullsong's swing, Stasis blocks, Pale Bulwark's
  saved Shield.

Validation: `src/game/conduit-restoration-b2.test.ts` (rows, Stasis rank step,
tooltips, slot/area/support traits, Starvein condition, Citadel aura and
non-stacking, Heartcase maximum Health and Defense, Granite ledger, Pale
Bulwark, Stasis block and vulnerability, Nullsong stream isolation and both
outcomes, Meridian, Verdict, direct damage).

## Conduit restoration B3a: Omnic without new systems (D-493, Battle Flurry Phase 4c)

29 of the 45 Omnic Conduits carry their approved B3 restore text. Unreleased
with B1 and B2. The other 16 Omnics keep their Radiant-era designs until B3b
(next-action tokens) and B3c (rescue, revive, Accord, taunt).

- **Squad auras (per living wearer).** `squad-hp` (Ouroboros Core, Seraph
  Mirror, Fractured Mercy Governor), `squad-attack` (Nightglass Archive),
  `squad-gain` and `squad-defense` (Firstlight Concordance) sum over living
  wearers and multiply separately from the gear pool, like Leader effects.
  Frozen stats are unchanged. Maximum Health reads them in
  `radiantMaximumHealth`; when a wearer falls, Health above the lowered
  maximum stays until lost to damage (Heartcase rule). `radiantHealthBound`
  now takes the state and includes every possible raise.
- **Faultkeeper Loom** (`ally-defense-share`): other living allies add 25% of
  the wearer's current Defense, read without flat shares (no recursion).
- **Combat-only Skill Power** (menus show the loadout value without it):
  Clearwater (`oceanic-power` × other Oceanic members, defeated included),
  Pyre Census (`census-power` × distinct elements among living members),
  Ruinselect (`ruin-power` and `ruin-defense` × currently defeated members),
  Leviathan Ward Loom (`shielded-restore-power` on heal or Shield slots while
  the holder has a Shield). Ember Iris's `burn-skill-power` is a slot trait
  and shows in menus.
- **Per-target hooks in a cast.** Eclipse Mantle: Weakened targets (Weaken read
  before the hit) lose 35% Defense inside the C14 80% cap and give +20% Skill
  Power when another ally applied the Weaken. Worldroot Graft: kit heals on
  allies below 40% of current maximum Health gain +50% Skill Power; an ally
  lifted to 40% or more gains Defense Up +30% (1 turn, gear source).
  Ember Iris and Undertide Chronometer add 1 turn to the wearer's skill Burn
  or Weaken (fixed, cap 6).
- **Ally direct damage** (superseded by the crit step below: these three now
  grant Critical Rate or Critical Damage) (C11 additive layer): Ember Iris +10% for other allies
  on enemies carrying the wearer's Burn; Nightglass +12.5% for other allies'
  Normal Attacks on a marked enemy; Aegis Covenant Crown +10% for holders of the
  wearer's skill or Convergent Light Shield, plus 30% less damage from enemy
  hits above 20% of maximum Health (joins `brace`, 80% combined). All need the
  wearer alive.
- **Nightglass marks** (`RadiantEnemy.marks`, one per wearer): damaging skills
  and Convergent Light mark surviving enemies hit for 2 turns; clocks tick at
  the end of the enemy phase. Shown as an enemy tag.
- **Cinder Testament** (`amp` on the Burn entry, Burn only): +20% per other
  ally's skill or Convergent Light that damages an enemy carrying the wearer's
  Burn, cap +60% (fixed). Kept when the same caster refreshes; cleared when a
  stronger Burn from another caster replaces it. Tick =
  magnitude × (1 + Burn boost + amp). Shown as an enemy tag.
- **Eternal Cinder** (`burn-transfer`): when an enemy carrying Burn is defeated,
  tick × remaining turns strikes the living enemy with the highest Health
  percentage (generated). A Burn tick that defeats its holder transfers the
  turns left after that tick.
- **Worldtree Heart** (`overheal-shield`): 60% of overhealing from the wearer's
  skills becomes a Shield, cap 20% of that ally's maximum Health.
  Implementation choice: a later Shield raises the existing one to the new
  amount instead of replacing it (the impact replay needs every Shield change
  as an event, and an event can only add).
- **Triggers:** Kirin Cradle (heal for 100% current Defense, cap 50% maximum
  Health; all full: 8 Luminosity), Leviathan Pump (any Shield absorbing an
  enemy attack fills its holder once per attack), Seraph Mirror, Sky Sovereign
  Escapement and Tempest Shelter Sovereign (once per turn via the gear trigger
  ledger), Stillhour Carillon (`state.flared` holds wearers who used
  Convergent Light this turn; the next turn start heals and fills, then it
  clears), Fractured Mercy (once per Weaken-applying cast), Shared Tide
  (adapted in B3b, see that section), Sap Cathedral (15% of enemy
  Health removed, cap 10% per cast), Phoenix Lifeforge (squad Attack Up +100%
  joins the category while any enemy burns; each ability Burn tick that
  damages Health heals the squad 8%), Mercy Reflector (`reflected` ledger per
  enemy phase, cap 150% of current Attack), Undertide (other allies' damaging
  Skill 1/2 aimed at an enemy carrying the wearer's Weaken: +15% Skill
  Efficiency, applied in `skillAction`), Solace Monolith (acting first gives
  other living allies Attack Up +20% for the turn).
- **Undertide on Convergent Light:** added in B3b (see that section). The
  battle fan shows the cost before a target is chosen, so a skill affordable
  only with Undertide's discount appears unaffordable there.
- **Bases:** "% of maximum Health" heal and Shield bases use the frozen maximum
  Health, as kit heals do; caps and thresholds read the current maximum.
- **Attribution:** other members' aura, Burn, mark, Shield-holder, Lifeforge
  and Undertide Conduits join `gearSources` for D-492 callouts.
- **Fixtures updated:** no Conduit carries Recovery any more (the always-on
  stat test covers Health, Attack and Defense); the triage healing test drops
  Worldroot Graft; Cinder Testament's search keyword is now "burn".

Validation: `src/game/conduit-restoration-b3a.test.ts` (rows, fixed rules,
tooltips, auras and fallen wearers, Faultkeeper, combat-only Skill Power,
Ward Loom, Lifeforge, Eclipse, Ember Iris, Aegis Crown, Undertide, Graft, every
trigger, marks and Burn bonus tags, validation of the new fields, replay).

## Critical hits and Critical Up (D-493 crit step, Battle Flurry Phase 4c)

Owner decision 2026-11-20 (reverses D-473 O4 and replaces the C9/C10
deterministic conversion). Unreleased with B1-B3a.

- **Base values** (`radiantCriticalStats`, `src/content/combat-kits.ts`): the
  pre-Radiant Critical Rate and Critical Damage per bearer (rate 8-25%,
  damage 1.5x-1.7x). Fixed: level, form and rank do not change them
  (implementation choice; the old potency scaling is not restored). Every enemy:
  10%, 1.5x (`radiantEnemyCritical`).
- **Which hits roll:** Normal Attacks, Skill 1/2 and Convergent Light (one roll
  per target per cast, before the hit split, so every hit on that target shares
  the outcome), kit signature strikes (Cyclone, Shuriken recall, Thorn Trap,
  Flame Arc detonation, Foundation and Wounds spends) and kit Burn ticks (with
  the caster's stats; Defense still ignored). Enemy attacks roll once per target
  per action. Conduit-generated packets (reflect, splash, Burn transfer) never
  crit.
- **Formula:** chance = base + `crit-rate` Conduits (+ `flare-crit-rate` on
  Convergent Light) + 2 × the target's Critical Up + ally Critical Rate (Ember
  Coronation Iris on the wearer's Burn, Aegis Covenant Crown for its Shield
  holders). One roll against min(1, chance); above 100%, a second roll against
  the excess makes an Elemental Crit. Critical multiplier = base Critical
  Damage × (1 + `crit-damage` + `skill-crit-damage` on skills and Convergent
  Light + `flare-crit-damage` on Convergent Light + Nightglass mark bonus on
  other allies' Normal Attacks) × 1.5 for an Elemental Crit. It joins the
  output multiplier before the single rounding (floor 1, mitigation, pierce,
  guard and Shields unchanged). Enemy crits: 1.5x, applied before guard,
  reduction and protection; Aegis Crown's 30% reduction applies to enemy
  critical hits only (the 20% heavy-hit stand-in is removed).
- **RNG:** a separate `critSeed` stream (Xorshift32, seeded from the charge
  seed with its own constant). Charge, Conduit, target, encounter and reward
  streams never move (tests compare against a crit-free run). Rolls happen
  outside the D-492 `attribute()` recomputes; the multiplier is pure, so
  Critical Damage Conduits are credited in `boosts`.
- **Critical Up** (internal category `expose`, unchanged for saves): hits on
  the enemy gain 2 points of Critical Rate per stored point (cap 0.8 stored =
  +160 points); it no longer raises damage taken. Kit values: Golden Thorn
  Volley +30, Rose Beyond the Sun +60, Denial of Fate +50 (all enemies),
  Reaper's Claim +24 (before Skill Power and tier scaling). Leader and Master
  `normal-expose` amounts show doubled; `exposed` conditions read Critical Up.
- **Restored crit rows** (pre-Radiant values): Precision Escapement (+10%
  Critical Damage), Fieldbrace Coupler (+25 points), Falcon Sight (+25),
  Wardglass Transformer (+35%), Hammerbalance Link (+15%), Coilfeed Ratchet
  (+8), Astral Prism (+30, +25%), Judgment Lens (damaging skills +50%), Horizon
  Heartcase (Convergent Light +35%, +10), Verdict Caliper (heal after a
  critical hit), Leviathan Pump (+25), Seraph Mirror (first critical action
  each turn), Nightglass Archive (+50% Critical Damage on marks), Aegis Covenant
  Crown (+40%; holders +20 points and 30% less from enemy crits), Ember
  Coronation Iris (others +20 points on its Burn), Sky Sovereign Escapement
  (+40; first critical Skill 1/2), Solace Witness Monolith (+35%), Tempest
  Shelter Sovereign (+30; first critical skill). Worldbreaker Drive's verbatim
  direct-damage bonus is unchanged.
- **Saves:** encounters saved before this step have no `critSeed`; they
  rebuild, replay and settle without critical hits and with the old Exposure
  rule (`createRadiantCombat(..., criticalHits=false)`,
  `validateFrozenRadiantRun` passes `run.initial.critSeed !== undefined`). A run
  whose state and initial disagree on the stream is rejected. Damage events may
  carry `critical: 'critical' | 'elemental'` (allowlisted on damage only).
- **Presentation:** a larger, gold-rimmed number with a "Critical" or
  "Elemental Crit" tag (joined with "Weakness" when both apply) and a GPU pulse
  on the target; static tag under Reduce motion. No extra hit-stop (R2 keeps
  hit-stop by tier). Status rows show "Critical Up · +N% Critical Rate".
  Character stats show Critical Rate and Critical Damage (always-on Conduit
  parts, with "Before Conduits"). The glossary defines Critical Hit and
  Critical Up once. `radiantCriticalRate(state, bearer, enemy, slot)` reads a
  hit's chance.

Validation: `src/game/critical-hits.test.ts` (base values, stream isolation,
observed rate, single rounding, Elemental Crit, per-target roll, Burn ticks,
generated packets, enemy crits, Critical Up, crit Conduits and attribution,
pre-crit save load/settle/reload, tampered flag and stripped stream); updated
B1/B2/B3a restoration tests, kit text (drafts updated to Critical Up), hub and
information layout stat rows.

## Conduit restoration B3b: next-action bonuses (D-493, Battle Flurry Phase 4c)

**Status:** implemented on `battle-flurry-phase3`, not released (single
release after B5 with one enemy retune). Plan rows:
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md).

Owner answers (2026-11-20): Shared Tide is adapted for Tide; Tempest Return's
bonus is kept until used.

- **Next-action bonuses (C17):** `RadiantBearer.tokens?` holds
  `{ kind, giverId, conduitId, value, until, targetId?, relayId? }`; the
  primitive kind is the bonus kind (`radiantTokenRules`: stat, scope, life).
  One per Conduit effect per holder: a new one replaces the old (no
  stacking). The holder's next action whose scope matches spends it: any
  damaging action, a skill or Convergent Light, Skill 1/2 only, a damaging
  skill or Convergent Light, Convergent Light only, or a skill or Convergent
  Light that heals or Shields. Unspent bonuses end with the turn after the one
  that granted them (`until` = that round; bonuses granted as a turn begins
  last that turn). Lives: `timed` (Paradox Spindle: not spent, lasts through
  the next turn), `action` (Triage, Sootwake: also lost after the holder's
  next action), `spent` (Tempest Return: `until: null`). Shared bonuses
  (Stormstep, Covercharge) go to every other living ally; the first to spend
  one removes every copy. Target-bound bonuses (Secondbeat, Sootwake) apply
  only to that enemy's hit and end when it is defeated.
- **How bonuses apply:** Skill Power joins the cast's Skill Power (a
  target-bound one only that target's damage); Attack multiplies the
  attacker's Attack for direct damage; direct damage joins the
  `(1 + flare + direct + ...)` layer; Critical Rate and Critical Damage join
  the hit's crit stats (not signature strikes or Burn ticks); Skill Efficiency
  adds to the cast's discount (50% cap and floors unchanged); restore Skill
  Power raises the cast's heals and Shields. Spent bonuses sit in a
  module-level `casting` context while the action resolves so D-492 credit
  recomputes read them; the giver's Conduit is credited.
- **Rows** (+0; every percentage scales with rank; counts and lifetimes are
  fixed):
  - Dawn Witness Array: a damaging action with no critical hit gives others
    +15 Critical Rate and itself +30% Critical Damage and +200% direct damage
    on the next damaging action; inert on encounters without crit rolls.
  - Paradox Spindle: Defense +7%, Skill Efficiency +20%; after its Convergent
    Light, others +40% Skill Power and +20% Skill Efficiency through the next
    turn.
  - Skythread Rudder: capacity +60%, Gauge Gain +35%; each Normal Attack gives
    the other ally with the lowest Luminosity percentage +25% Skill Efficiency
    on Skill 1/2.
  - Stormstep Dynamo: Attack +14%, Skill Efficiency +25%; alternating Skill 1/2
    +30% Skill Power (`stormstep?` keeps the last slot); then the next other
    ally's skill +15% Skill Efficiency.
  - Thunderbird Coil: Attack +19%, Critical Damage +45%; a critical skill or
    Convergent Light strikes the other enemy with the highest Health
    percentage for 40% of the first target's Health damage (Conduit-generated);
    with none left, others +20 Critical Rate.
  - Verdant Covenant: Health +19%, Gauge Gain +25%; allies its skills heal gain
    +30% Skill Power on their next damaging skill.
  - Phoenix Temper Dominion: Attack +20%, Critical Rate +10; healed by another
    ally's skill: +40% Attack on its next damaging action, then that healer
    +20% Skill Efficiency.
  - Rosefault Precision Sovereign: Health +11%, Convergent Light +70%; while
    Shielded +50% Critical Damage; the first critical action each turn gives
    the provider of its oldest Shield +20% Skill Power on their next skill.
  - Secondbeat Rupture Throne: Health +7%, Critical Rate +15; after another ally
    damages an enemy, its next damaging skill on that enemy gains +35% Skill
    Power and grants that ally 8 Luminosity.
  - Sootwake Phoenix Mirror: Skill Power +75%, Critical Damage +25%; its Burn
    tick on an enemy gives others +30% Skill Power on that enemy until their
    next action.
  - Tempest Return Chronarch: Critical Rate +35, capacity +75%; every third
    critical action (`critCount?`) gives every living ally +25% Skill
    Efficiency on their next Convergent Light, kept until used.
  - Worldgrove Covercharge Heart: Skill Power +60%, capacity +50%; after its
    skill, the next other ally's skill gains +20% Skill Power if it damaged and
    +15% Skill Efficiency if it healed or Shielded.
  - Worldroot Triage Sanctuary: Health +14%, Defense +12%; at turn start the
    ally with the lowest Health percentage gains +25% Skill Efficiency and +35%
    Skill Power on heals and Shields until its next action ends.
- **Shared Tide Lifesea Engine (owner adaptation):** when the wearer's skill or
  Convergent Light Shields one or more allies, the most-wounded recipient gains
  an extra Conduit-generated Shield worth 50% of the Shield it received. It now
  fires for Tide's Tidal Shelter and Ocean Memory.
- **Undertide Chronometer on Convergent Light:** its +15% Skill Efficiency
  applies to another ally's damaging Convergent Light aimed at an enemy
  carrying the wearer's Weaken. The flare event now carries `cost`
  (`spendReadyFlare(gauge, id, extra)` adds the per-cast discount on top of the
  stored `flareEfficiency`, which stays fixed so saves validate). Impact replay
  spends the carried cost; journals without it spend the stored cost.
- **Readiness and the fan:** costs and readiness include held bonuses
  (`radiantActionEfficiency`, `radiantFlareReady`), not target discounts
  (Undertide lowers the amount spent once a target is chosen). The pressure
  policy uses the same readiness and reads spent Luminosity from events.
- **Presentation:** each held bonus shows as a gold-framed tag on the holder's
  card ("Conduit · Next skill +30% Skill Power"); a target-bound one also tags
  its enemy. A newly granted tag plays one luster sweep (static under Reduce
  motion). The glossary defines "Next-action bonus" once.
- **Saves:** new fields are optional and absent on older saves; flare `cost`
  is optional in the saved-event allowlist (a safe integer of at least 1).
  Training continuation clears bonuses, Stormstep's slot and Tempest's count.
  Validation rejects bonuses from Conduits the giver does not wear,
  out-of-range clocks or values, duplicates, and leftover Stormstep or Tempest
  state.
- **Implementation choices (owner may reverse):** readiness ignores target
  discounts; Dawn Witness is inert without crit rolls; Thunderbird's "critical
  skill" includes Convergent Light (Tempest Shelter precedent); a newer
  Secondbeat or Sootwake target replaces the earlier one; Triage's discount
  applies to a skill that heals or Shields; Rosefault's once-per-turn trigger is
  used by the first critical action even without a Shield.

Validation: `src/game/conduit-restoration-b3b.test.ts` (rows, tooltips, rank
scaling, every trigger, refresh and expiry, shared and target-bound bonuses,
Tempest persistence, Undertide flare cost and impact replay, validation,
pre-B3b journal and mid-run save load/settle/reload, tampered cost and forged
bonus); updated Shared Tide, Verdant fixture and crit splash fixture tests.

## Conduit restoration B3c: rescue limit, revive, Accord, taunt (D-493, Battle Flurry Phase 4c)

**Status:** implemented on `battle-flurry-phase3`, not released (single
release after B5 with one enemy retune). Plan rows:
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md)
(C18, G10, G11, G13). The last three Omnic rows: all 45 Omnics now carry their
restored effects.

Owner answers (2026-11-20): Atlas Bastion's taunt overrides Calamity boss
targeting too (the boss text already says "unless taunted"); the
`master-sprout-3` Worldseed revive waits for B5 and will use the same ledger.

- **Shared rescue limit (C18):** `RadiantCombatState.rescued?` lists the
  bearers whose one Conduit rescue is used this encounter (omitted when none).
  Phoenix Reactor and Accord use it; Ozriel's Refusal keeps its own ledger,
  runs first and never uses this one (O12). Order on a lethal enemy hit:
  Refusal, then Accord, then (on an actual defeat) Phoenix Reactor.
- **Phoenix Reactor** (`squad-hp` .11, `revive` .35, `revive-shield` .15):
  in `packet()`, after the `defeated` event and before `sync()`, a defeated
  wearer whose rescue is unused returns with 35% of its frozen maximum Health
  (rounded, at least 1). It loses timed effects, Cover, Seed, held bonuses,
  Stormstep's slot and Tempest's count. Its Luminosity becomes 0 (a `charge`
  event), it leaves the rest of that enemy attack (no further hits and no
  hit Luminosity), and each other living ally gains a Conduit-generated Shield
  worth 15% of their own maximum Health. A last-bearer revival never ends the
  encounter. New event `{ type: 'revive', targetId, source, amount }` (gear
  source); impact replay accepts it only for a defeated bearer and clears that
  bearer's status rows.
- **Accord Seraph Sanctuary** (`hp` .17, `skill-efficiency` .2,
  `accord-efficiency` .25): when the wearer's own heal or Shield (kit skills,
  Convergent Light, passives; not Conduit-generated) reaches another living
  ally, that ally gains Accord (`RadiantBearer.accord?` = giver id), one at a
  time and never after its rescue is used. A fatal direct enemy hit on the
  holder while the giver lives leaves it at 1 Health, spends Accord, uses the
  rescue and grants the next-action bonus `accord-efficiency` (+25% Skill
  Efficiency on the next skill or Convergent Light, through the next turn).
  Signature ops `accord` (granted) and `accord-save` record it.
- **Atlas Bastion** (`taunt` fixed, `taunt-charge` 4): each Normal Attack by
  the wearer sets `RadiantCombatState.taunt?` (latest wins; signature op
  `taunt`). `radiantPressureEnemyAction` still draws the target roll, then aims
  at a living taunter, overriding the weighted roll and Calamity `targeting`
  (device, server replay and the pressure study share it). Each enemy attack
  aimed at the taunting wearer grants each other living ally 4 Luminosity
  (Gauge Gain, rounded once, capacity), counted even when Cover redirects or a
  Shield absorbs it. The taunt ends in `finishRound` or when the taunter is
  defeated without a revival.
- **Presentation:** Accord shows as a gold bonus tag on its holder; "Conduit
  rescue used" tags a rescued ally; the taunter's card shows "Atlas Bastion ·
  taunting all enemies" and every enemy "Taunted · attacks …". Callouts lead
  with "Revived · N Health", "… kept at 1 Health" and "Taunt · all enemies";
  the number "Revived +N" floats on the bearer. A revival plays rising embers
  and an Accord save a soft light bloom (finite, pointer-transparent; none
  under Reduce motion, where the number and callout show statically). Glossary
  entries "Taunt" and "Rescue limit".
- **Saves:** every new field and event is optional; there is no version bump.
  Training continuation clears Accord; the rescue ledger and taunt start fresh
  with each encounter. Validation rejects Accord from a non-wearer, on the
  giver itself or on an already-rescued ally; an empty, duplicate or unknown
  rescue ledger, or one in a squad with no rescue Conduit; a taunt by a
  non-wearer or a defeated bearer; a revive event without a gear source or with
  an amount below 1.
- **Implementation choices (owner may reverse):** an Accord save uses a
  Phoenix Reactor wearer's rescue, so its revival no longer fires (legacy
  order); Accord goes only to other allies, only from the wearer's own heals
  and Shields, and needs the giver alive at the save; a revival clears timed
  effects and held bonuses, uses the frozen maximum Health and ends that
  attack's remaining hits on the bearer; no Atlas Luminosity from an attack
  that defeats the taunter.

Validation: `src/game/conduit-restoration-b3c.test.ts` (rows, tooltips, rank
scaling, revive amount/Luminosity/Shields, last-bearer revival, multi-hit
exit, Accord grant and save, Refusal independence, giver alive, shared limit
with Phoenix, taunt overriding the roll and Calamity targeting with the roll
still drawn, aimed-attack Luminosity, latest taunt and defeated taunter, tags,
callouts, glossary, validation, impact replay, pre-B3c journal and mid-run
save load/settle, revive event allowlist, forged rescue ledger and taunt);
`conduit-effects.test.ts` Shield-order fixture now uses Calamitic Conduits
(Phoenix Reactor no longer carries `break-heal`).

## Conduit restoration B4: Calamitic and the borrowed skill (D-493, Battle Flurry Phase 4c)

**Status:** implemented on `battle-flurry-phase3`, not released (single
release after B5 with one enemy retune). Plan rows:
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md)
(B4, G12; C1 ×0.2 on always-on Health and Defense; real crits on Cathedral).

Owner answers (Plan mode, 2026-11-21): while any living ally holds an unused
borrowed skill it can pay for, the player turn stays open (End Turn gives it
up; when no holder can pay, the turn ends as before); an ally who used
Convergent Light earlier in the same turn is still eligible (O10 text).

| Conduit | Primitives at +0 | Effect |
|---|---|---|
| Aegis-Engine of Severed Fate | `skill-power` .5, `shield-guard` .367 | Skill Power +50%; enemy hits remove 36.7% less Shield (C15 cap 80%). |
| Bulwark of the Last Horizon | `hp` .4, `defense` .4, `shield-guard` .167 | Maximum Health +40%, Defense +40%, 16.7% less Shield lost. |
| Cathedral of the Final Equation | `skill-efficiency` .65, `crit-rate` 2.5, `crit-damage` 1.2 | Skill Efficiency +65% (discount cap 50%); +250 points Critical Rate and +120% Critical Damage (crit-step scope). |
| Causality Funeral Engine | `skill-efficiency` .5 (+.02 per rank, stepped), `flare` 1.25 | Skill Efficiency 50% + 2% per rank (cap 50%, Convergent Light floor 70); Convergent Light deals 125% more damage. |
| Choir-Array of Branded Stars | `hp` .093, `defense` .093, `mark-team-power` .333, `mark-team-charge` 6.7 | See below. |
| Heartforge of the Sunless Dawn | `hp` .667, `skill-power` .167 | Maximum Health +66.7%, Skill Power +16.7%. |
| Horizon-Cleaving Godpress | `defense` .15, `skill-pierce` .55 | Defense +15%; skills (C13: Skill 1, Skill 2, Convergent Light) ignore 55% of Defense (C14 cap 80%). |
| Monolith of the Unmoved Star | `defense` .667, `skill-efficiency` .1 | Defense +66.7%, Skill Efficiency +10%. |
| Reliquary of Unending Mercy | `restore-power` .833, `restore-efficiency` .233 | Heal/Shield skills +83.3% Skill Power and +23.3% Skill Efficiency. |
| Ruinmark Censer | `defense` .1, `skill-power` .4, `weaken-vulnerability` .1 | See below. |
| Throne of Borrowed Tomorrows | `hp` .09, `defense` .09, `flare-extra-skill` (fixed) | See below. |
| Throne of the Lone Apostate | `lone-defense` .333, `lone-hp` .333, `lone-power` .833 | Only squad member: Defense +33.3%, maximum Health +33.3%, Skill Power +83.3% (combat only; menus show the tooltip). |
| World-Eater's Orrery | `skill-duration` 3 (fixed), `debuff-power` 1.25 | Skill Duration +3 turns (max 6); Weaken, Critical Up and Burn skills +125% Skill Power. |
| Worldbreaker Cannonade | `aoe-power` 1.667 | Skills that damage all enemies +166.7% Skill Power. |

Rank scaling (C12): every beneficial value ×(1 + 0.1·rank) except Causality's
stepped Skill Efficiency, World-Eater's Skill Duration and the Throne's extra
skill. Fixed rule: `radiantCalamiticRules.markTriggers` = 4.

- **Throne of Borrowed Tomorrows (G12):** after the wearer's Convergent
  Light, each other living ally already in `acted` that has not held or used a
  borrowed skill this turn joins `RadiantCombatState.borrowed?` (signature op
  `borrowed`, holder = ally). A holder may use one Skill 1 or Skill 2 at its
  normal cost; Normal Attack and Convergent Light stay rejected. Using it moves
  the ally to `borrowedSpent?` (once per ally per turn) and does not add a
  second `acted` entry, so it is never a "first action" and Bliss reads it as
  Closing. The enemy phase starts when every living bearer has acted **and**
  no living holder can pay for Skill 1 or 2 (`radiantPendingActors`, using
  held discounts but not target discounts, as the fan does). End Turn, a
  holder's defeat, the start of the enemy phase and a finished encounter clear
  `borrowed`; `finishRound` clears `borrowedSpent`. Every ordinary trigger
  (Luminosity, Conduits, next-action bonuses) applies to the borrowed skill.
- **Choir-Array of Branded Stars:** after an action in which the living wearer
  placed a mark (Quarry; Survey added or moved, not spent; Fate-seared Mark;
  Incision added; Thorn Trap; Nightglass mark), each living squad member gains
  +33.3% Skill Power until the end of the player turn
  (`RadiantBearer.choirPower?`, summed per trigger, read with squad Skill
  Power) and 6.7 Luminosity (Gauge Gain, rounded once). One trigger per action;
  at most 4 per encounter per wearer (`RadiantBearer.choirUsed?`). Signature op
  `choir` (amount = triggers used). `choirPower` ends when the enemy phase
  starts or the encounter ends.
- **Ruinmark Censer:** an enemy whose Weaken came from a living wearer takes
  ×1.1 damage from every ally source: direct hits through `vulnerability()`,
  Burn ticks, Burn detonation and Conduit-generated strikes in `packet()` (non-
  direct packets from allies, rounded once, at least 1). One Weaken has one
  source, so copies never stack. D-492 credits the share to Ruinmark on direct
  hits.
- **Presentation:** a gold "Throne of Borrowed Tomorrows · one extra Skill 1 or
  Skill 2 this turn" bonus tag and a gold card frame on each holder; a tap on
  that card opens the fan, where Convergent Light reads "Skill 1 or 2 only";
  readiness "Borrowed skill ready" (or "· needs Luminosity"); End Turn reads
  "End Turn · forfeit borrowed skills" while any remain. Grants play three gold
  threads of light rising through each holder (finite, pointer-transparent;
  none under Reduce motion, where the tag and callout stay). Callouts:
  "Borrowed Tomorrows · <ally> may use one more skill" and "Squad +33.3% Skill
  Power this turn (n/4)"; a Choir bonus tag on each squad member; enemies show
  "Ruinmark Censer · +10% damage taken". Glossary entries "Borrowed skill" and
  "Mark".
- **AI and tools:** `chooseRadiantPressureAction` gives a holder Skill 2, else
  Skill 1; `runRadiantPressure`, `tools/pressure-study.ts` and
  `tools/economy-study.ts` iterate `radiantPendingActors`. Study builds do not
  equip the Throne (as with Atlas Bastion; the retune decides).
- **Saves:** every new field and op is optional; no version bump. Validation
  rejects a borrowed ledger without a Throne wearer in the squad, an empty,
  duplicate or overlapping list, holders outside `acted`, defeated holders or
  holders outside the player phase; Choir Skill Power outside the player phase
  or without a Choir-Array wearer; a trigger count above 4 or on a non-wearer.
- **Implementation choices (owner may reverse):** Ruinmark and Choir need
  their wearer alive (B3a rule); one Choir trigger per action however many
  marks land; Choir Skill Power ends with the player turn, not the round;
  readiness and the turn hold ignore target-bound discounts.

Validation: `src/game/conduit-restoration-b4.test.ts` (rows, tooltips, rank
rules, Causality cost, Lone Apostate on/off, Reliquary slots, Ruinmark direct
and Burn and fallen wearer, Choir stacking/Luminosity/turn end/4 cap/Survey
spend/other allies' marks, Throne grant/turn hold/Skill-only/normal cost/once
per turn/auto end/End Turn/Convergent Light users/policy, forged ledgers,
glossary, pre-B4 journal and mid-run save load/settle, a settled replay that
includes borrowed skills). Fixtures moved off replaced Calamitic designs in
`combat-skills.test.ts`, `conduit-effects.test.ts` and `critical-hits.test.ts`
(`break-heal`, `normal-splash` and `leader` remain only on Masters or not at
all).

## Conduit restoration B5a: Master stat packages (D-493, Battle Flurry Phase 4c)

**Status:** implemented on `battle-flurry-phase3`, not released (single
release after B5 with one enemy retune). Plan rows:
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md)
(B5; C1 ×0.2 on always-on Health, Defense and Attack; real crits on the Adapt
(O1) rows).

Owner answer (Plan mode, 2026-11-21): B5 is split into four parts by engine
seam. **B5a** (this section): the always-on stat package of every live Master
and the shared plumbing. **B5b**: 37 kit-modifier rows (signature caps,
coefficients, skill target or value changes, signature-driven Defense
reduction). **B5c**: 39 player-turn trigger and next-action rows. **B5d**: 19
enemy-phase and special rows, including the `master-sprout-3` revive on the
C18 ledger and the `master-myrthen-2` chance rolls on the `conduit` stream.
The row lists are in the B5a handoff entry.

**What B5a changes:**
- `masterDesigns` (`src/content/combat-kits.ts`) now holds primitive lists.
  93 Masters carry their restored stat package; the Radiant-era pairs are
  gone (O14). Masters have no ranks (C12) and keep their attunement (O13).
- `master-sprout-2`, `master-disciple-2` and `master-nerithe-3` have no stat
  package (their restored effect is only a kit clause), so they keep their
  Radiant-era pair until B5b/B5c replaces it.
- Kit clauses (named skills, signatures, triggers) are not active yet. A Master
  whose clause belongs to B5b-d is only its stat package until that part ships.
- Package rules:
  - Always-on Health, Defense and Attack use `hp`, `defense`, `attack` at
    ×0.2 of the old value.
  - Skill Power, Skill Efficiency, Gauge Gain and capacity (`capacity`, C8)
    are verbatim.
  - Crit stats are verbatim (`crit-rate` / `crit-damage`): Stillplume
    Planetary Ballet +25 points, Sovereign Will Amplifier +45%, Storm Empress
    Execution Clock +65%, Twin-Rose Singularity Drive +75%, Broken Sky
    Imperial Metronome +30 points, Seedtrace Pursuit Distributor +25 points,
    Goldseam Precision Fracturer +25 points, Thousand-Fault Rupture
    Accelerator +30 points.
  - "While <bearer> lives, every squad member" packages are squad auras
    (`squad-hp`, `squad-defense`; each living wearer adds its own; they multiply
    separately, B3a rule).
- New aura kinds:
  - `squad-skill-power` (Deep Foundation Planetpress +35%) adds to every
    living squad member's Skill Power in combat.
  - `squad-skill-efficiency` (Eclipse Planet Watchtower +35%) adds to skill
    Skill Efficiency and joins Convergent Light on top of the stored loadout
    value (readiness and spend). Existing caps apply: 50% discount, floors 1
    and 70.
  - Both need the wearer alive. Menus show loadout values without them
    (combat only, like the other squad conditionals).
- **D-492 attribution:** another squad member's Master with a squad-aura kind
  is now a boost source for this bearer (previously only gear was scanned).
- **Plumbing for B5d:**
  - Phoenix-style revive amounts read their own gear or Master source
    (`sourceAmount`).
  - The `revive` event source may be `gear` or `master` (saved-event
    allowlist updated; `leader` stays rejected).

**Distinct-design test (O6, adjusted):** Conduits stay globally unique by
(kind, amount) list. A Master must differ from every Conduit and from its own
bearer's other two Masters; Masters of different bearers may share a stat
package because Masters are locked to their bearer and their kit clauses differ.

**Fixtures moved to Leaders:**
- No Conduit or Master keeps `break-heal` or `normal-splash` any more. Tests of
  those primitives now use the Solenne Leader (`break-heal`) and the Vaelor
  Leader (`normal-splash`).
- Flare-cost fixtures read the flare event `cost`, because Master Skill
  Efficiency now lowers the Convergent Light cost.

**Validation:** `src/game/conduit-restoration-b5a.test.ts` checks:
- the approved package table;
- tooltips;
- the squad Skill Power, Health and Skill Efficiency auras (alive and fallen);
- that Master crit stats reach the roll;
- that Master capacity is stored;
- Master aura attribution;
- save compatibility: a settled journal with Masters reloads, a Master
  revive source passes the allowlist, a leader source is rejected, and a
  mid-run encounter with Masters loads and settles.

**Release open item (all of D-493):** frozen encounters revalidate
bearer stats, capacity and Convergent Light efficiency against the current
designs. At release, an encounter saved mid-run with a Conduit or Master whose
Health, Attack, Defense, capacity or Skill Efficiency changed in B1-B5 will no
longer validate. Options: bump the frozen-run version (8 → 9) so older
encounters end with the existing "Combat rules changed" notice (saved rewards
kept), or keep the version (such encounters fail to load). **Owner decision
(2026-11-23): bump to 9.** Version-8 encounters (including any underway on
`radiant-trio-v1`) retire read-only with the notice; media type
`radiant-continuation-v5`.

## Conduit restoration B5b: Master kit modifiers (D-493, Battle Flurry Phase 4c)

**Status:** implemented on `battle-flurry-phase3`, not released (single
release after B5d with one enemy retune). Rows: the B5 table in the
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md);
row list in the B5a handoff entry. Masters have no ranks.

**Owner answers (Plan mode, 2026-11-21):**
- `master-bruno-2` Quarry Planet Gravitas: Worldwall Ascendant's Shield on
  Bruno uses the largest of the kit 40% of maximum Health, 375% of his current
  Defense (read before the cast's own Defense Up) or 37.5% of maximum Health;
  Flare tier and Skill Power then apply.
- `master-ember-2` Cinderstar Genesis Engine: Dawnfire becomes single-target
  (it needs a selected enemy) and deals 125% more damage (additive damage
  layer, C11). Its Burn lands only on that target; its Attack Up still reaches
  every ally. It no longer counts as an all-enemies skill.
- `master-orvella-1` Throne Beneath the World: only the Foundation carry
  ships (Worldweight Citadel's new Foundation adds 40% of the durability it
  spent, to durability and maximum). Its next-skill Skill Efficiency moves to
  B5c with the Master-token shape change.
- Defaults: Seismic Hammerfall's sunder (`master-bruno-3`) lasts through the
  end of the next enemy phase; the Elise-1, Nerithe-1 and Tide-3 Defense
  clauses need that bearer alive; Vaelor-2's Luminosity Gain Up +20% and
  Ozriel-2's 25% Weaken (1 turn, Aurora's +1 applies) are fixed Master-sourced
  values; Serapha-1 adds +5% of maximum Health per Interval spent.

**Representation:**
- Each clause is a bearer-locked primitive on the Master design
  (`radiantMasterClauseKinds` in `src/content/conduit-effects.ts`). Tooltips
  (`conduit-effect-text.ts`) name the bearer's skills with exact values.
- Two generic kinds: `signature-cap` (+N to the bearer's own counter or
  Promise) and `counter-defense` (Defense Up per stored count, category rules,
  cap 100%). `radiantMasterEffectText` writes them with the counter name
  ("Maximum Heat becomes 5.").
- Structural clauses change the skill as the loadout casts it:
  `radiantKitSkill(loadout, slot)` in `combat-kits.ts` (Dawnfire target and
  Burn, Briar Shot's Seeds on every living ally, Quietstorm Flourish without
  Tempo conditions, Resonance Cascade's Attack Up to all allies, Disciple's
  Attack Up +2 turns, Move as One +40%, Carry Them Back 9%, No Promise of
  Resurrection 13%, Let Them Leave Alive +5% per Interval, Return the Strain
  and Turn the Other Edge 35% ignore, Counterweight Covenant 55%, Keep the
  Last Beacon +50%, Unwritten Verse 2 Marks, Tomorrow, Unwritten 3 Marks). The
  engine, the pressure policy, the battle screen, VFX and the Flare offer all
  read it. These changes are part of the skill and are not credited
  separately in the D-492 summary.
- Amount clauses are read inside the damage, Defense, Gauge Gain and stat
  recomputes, so D-492 attribution credits the Master: Dawnfire's bonus, Open
  the Seam (+35% against an enemy Weakened before the hit), Glass Meridian
  (40% ignore when it consumes 3 Incisions, read before the cast),
  Mirror-Pennant's 15% ignore when another ally spends Vespera's Signal on an
  enemy carrying her Burn, Cover Gauge Gain and Attack Up (living Bruno),
  Foundation Defense Up (living Orvella with a Foundation), and the C14
  clauses below. Kinds that change another member's numbers join
  `squadSourceKinds`.
- Signature caps and passive values moved to `src/content/radiant-kits.ts`
  (re-exported by the engine). `radiantSignatureCap(loadout, key)` is used in
  play, in save validation and in the battle chips. Raised caps: Heat 5,
  Current 4, Tension 5, Cadence 4, Crosscut 4, Load 5, Severance 4, Promise 4,
  Interval 4.

**C14 additions (`gearDefense` → `masterDefenseCut`):** enemy "less Defense"
for every ally: Seismic Hammerfall's sunder (25%, while Bruno lives) and
Elise's lodged Shuriken (15% each, while Elise lives). Holder-conditional
ignore: allies holding a Shield from Tizu's skill or Convergent Light ignore
25% against enemies carrying Tizu's Weaken (Tizu alive); other allies'
damaging skills and Convergent Light ignore 10% per Survey on the Surveyed
enemy (Nerithe alive, Survey not spent). All share the 80% total cap.

**Other clauses:** Stillness reduces a hit by 35%; Harvest's bonus becomes
75% and a spent Harvest returns to Bloom; Unreturned stores up to 85% of
Maerion's maximum Health and also counts Shield-absorbed direct enemy damage;
Return the Strain grants Varkhel 15 Luminosity (× Gauge Gain, after its cost)
when it spends at least 3 Tension; Velmira's first Skill 1 or Skill 2 each
encounter adds 1 Crosscut after it resolves; Glasschoir Hymn grants each living
squad member 8 Luminosity (× Gauge Gain); Shatterfall adds 1 extra Incision;
Denial of Fate sets damaged enemies to 3 Incisions; The World Refuses restores
Refusal for living allies who used it; Briar Shot's Seeds gain +45% Skill
Power; Keystone Reversal's repair gains +50% Skill Power; Asteriel gains +5%
Skill Power per stored Promise (combat only); Mirror-Pennant's +30% Burn is the
existing `burn-power` kind. Master Luminosity grants carry a Master
`gearSource`.

**Saves (no version bump; loading never writes; no new RNG draws):**
- New optional state: `RadiantEnemy.sunder` (`{ casterId, remaining }`, valid
  only for a squad Bruno with `hammerfall-sunder`, remaining 1-2, ticked with
  the enemy phase, cleared on defeat) and `RadiantBearer.masterUsed` (valid
  only with `first-skill-crosscut`; a revive does not clear it).
- Counter, Promise and Unreturned caps validate per member; saves without
  these Masters validate exactly as before.
- New signature ops `sunder` and `refusal-restore` (saved-journal allowlist).
- Presentation: a "Sundered" enemy tag and Master callout notes.

**Validation:** `src/game/conduit-restoration-b5b.test.ts`:
- the 37 approved clause rows (sprout-2 lost its placeholder);
- tooltips;
- the structural kit changes;
- Dawnfire's target and Burn, and the pressure policy aiming it;
- raised caps (Heat 5 passes, 6 and plain Heat 4 fail; Promise 4/5);
- Defense Up per Heat and Skill Power per Promise;
- sunder (applied, boosts an ally's hit, forged and long clocks rejected);
- Tizu, Elise and Nerithe clauses (alive and fallen; Normal Attacks excluded
  for Nerithe; Master credit);
- Cover Gauge Gain and Attack Up, Foundation Defense Up;
- the Worldwall Shield formula;
- the Flora, Disciple, Vaelor, Ilvaris, Kaelith, Myrthen and Ozriel clauses;
- Velmira's once-per-encounter Crosscut (forged flag rejected);
- Varkhel's Luminosity;
- the Citadel carry;
- Maerion's Shield-absorbed Unreturned and the 85% cap;
- a settled journal with B5b Masters reloads; an unknown op is rejected;
- a mid-run encounter with B5b Masters loads and settles.

Fixtures adjusted: the B5a package table ignores clause kinds;
`combat-engine.test.ts` compares the Flare offer with and without a Master
only when the Master leaves the Flare unchanged.

## Conduit restoration B5c1: Master next-action bonuses (D-493, Battle Flurry Phase 4c)

**Status:** implemented on `battle-flurry-phase3`, not released (single
release after B5d with one enemy retune). Rows: the B5 table in the
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md).
Masters have no ranks.

**Owner answers (Plan mode, 2026-11-22):**
- B5c is split in two sessions. **B5c1** (this section) changes the token
  shape and builds 18 rows: 16 next-action bonus rows (including
  `master-orvella-1`'s next-skill Skill Efficiency moved from B5b) and two
  conditional rows. **B5c2** builds the 22 Luminosity, Shield and heal
  trigger rows.
- `master-vaelor-1` Final Chord Celestial Resonator: the bonus is +60% when
  Last Chord of the Sky itself is cast on the Crescendo beat, otherwise +30%.
- Adapt (O1) rows use the pre-Radiant crit triggers (B5a note), so Bliss-2,
  Elise-3, Razor-3, Crinso-1, Vaelor-3 and Disciple-3 grant real Critical Rate
  or Critical Damage.

**Master-given bonuses (token shape):** `RadiantToken` now names exactly one
of `conduitId` (a gear Conduit, as before) or `masterId` (the giver's
equipped Master), plus an optional `uses`. Saved gear bonuses validate
unchanged. D-492 credits a Master bonus to that Master (`tokenSource`). The
bonus tag names the Master ("Unbroken Sunforge Throne · Next damaging skill
+40% Skill Power vs Infernis's Burn").

New token rule fields:
- `on`: the bonus applies only to hits on an enemy carrying the giver's Burn
  (Ember-3) or on the giver's Quarry (Rosetta-3). It waits, unspent, for an
  action that reaches such an enemy.
- `hold`: Tide-2's bonus is held only while its holder keeps a Shield from
  Tide's skill (Tidal Shelter). It is removed at the end of the action that
  breaks the Shield.
- `perTarget` / `uses`: Elise-2 keeps one shared bonus per enemy, with up to 2
  stored uses (one per lodged Shuriken); each damaging skill on that enemy
  spends one use from every copy.
- `max`: a value cap as a multiple of the Master amount (Crinso-1 ×4 = 60%,
  Vaelor-1 ×2 on Crescendo).
- New stat `duration`: +1 turn of Skill Duration on the holder's next skill
  (cap 6).

**Rows** (every bonus is a next-action bonus that lasts through the end of the
next turn unless stated; "others" = each other living ally):

| Master | Clause |
|---|---|
| `master-ember-3` Unbroken Sunforge Throne | Dawnfire: others +40% Skill Power on their next damaging skill or Convergent Light, against enemies carrying Infernis's Burn. |
| `master-tide-2` Ocean Memory Worldpump | Tidal Shelter +50% Skill Power; each ally holding its Shield +25% Skill Efficiency on their next skill while the Shield remains. |
| `master-sprout-1` Worldseed Mercy Foundry | A blooming Seed gives its holder +25% Skill Power on their next skill this turn; an Empowered Seed (Worldseed) also +15% Skill Efficiency. |
| `master-bliss-2` Stillplume Planetary Ballet | Warfeather Cut in Opening: others +25 Critical Rate on their next damaging action. (The Closing heal: B5c2 section.) |
| `master-bliss-3` Quiet Heaven Fanforge | Thousandfeather Stillness: others +25% Skill Efficiency on their next skill; cast in Closing, also +1 turn Skill Duration. |
| `master-elise-2` Twin Star Planetary Ratchet | Each lodged Shuriken stores a shared +35% Skill Power for the next other ally's damaging skill on that enemy; recalling removes unused ones. |
| `master-elise-3` Storm Empress Execution Clock | Recalling both Shuriken: others +40% Critical Damage on their next damaging action, plus +15 Critical Rate if both were in the same enemy. |
| `master-razor-3` Nightglass Counterblade Engine | Nightcleave spending Wounds: others +30 Critical Rate on their next damaging action. |
| `master-rosetta-2` Virtuous Planet Rosegarden | Crimson Skyfall on the Quarry: each other contributor this turn +20% Skill Efficiency on their next skill. (The heal: B5c2 section.) |
| `master-rosetta-3` Golden Thorn Judgment Loom | Golden Thorn Volley: others +35% Skill Power on their next damaging skill on Rosetta's Quarry. |
| `master-crinso-1` Twin-Rose Singularity Drive | Each Combo Blossoming Cataclysm spends: others +15% Critical Damage on their next damaging action, up to 60%. |
| `master-nerithe-2` Folded Ocean Planetarium | Fold the Sea moving Survey to a different enemy: others +40% Skill Power on their next damaging skill on that enemy. |
| `master-orvella-1` Throne Beneath the World | Worldweight Citadel: others +20% Skill Efficiency on their next skill (with the B5b Foundation carry). |
| `master-vaelor-1` Final Chord Celestial Resonator | Last Chord of the Sky: others +30% Skill Power on their next skill (+60% when cast on Crescendo). |
| `master-vaelor-3` Broken Sky Imperial Metronome | Vaelor's Normal Attack on Tune: others +25 Critical Rate; on Crescendo: +40% Critical Damage (next damaging action). |
| `master-ilyss-3` Broken-Link Continuance Engine | Unbind the Living removing Weaken: its target +25% Skill Power on skills and Convergent Light through the next turn (timed, refreshes, not spent). |
| `master-disciple-3` Sovereign Will Amplifier | While Disciple lives, allies holding Attack Up from Disciple gain +30 Critical Rate and +40% Critical Damage on Normal Attacks, skills and Convergent Light. |
| `master-atmoso-3` Crosswind Imperial Drive | An ally who adds a Gust gains Luminosity Gain Up +30% (Master source, 2 turns, strongest applies). |

"Next skill" uses the existing `skill` scope (a skill or Convergent Light),
as in B3b. Seed bonuses granted as a turn begins last that turn.

**Saves (no version bump; loading never writes; no new RNG draws or events):**
- New optional fields: token `masterId` and `uses`, and `RadiantSeed.empowered`
  (only `true`, set when Worldseed plants the Seed).
- Validation rejects:
  - a Master bonus whose giver does not wear that Master, or whose value is
    above the Master amount × `max`;
  - a token with both or neither source field;
  - `uses` outside 1-2 or on another kind;
  - duplicates per giver and kind (per enemy for Elise-2);
  - a Tide-2 bonus without its Shield;
  - a malformed `empowered`.

**Implementation choices (owner may reverse):**
- Sprout-1 triggers when the Seed blooms (its heal resolves), even on a holder
  at full Health.
- Atmoso-3 lasts 2 turns, ticked with the enemy phase.
- Disciple-3 reads the holder's current Attack Up source (a stronger Attack Up
  from another ally replaces it).
- Tide-2 bonuses go to every ally holding a Shield from Tide's skill,
  including Tide.
- Elise-2's bonus ends with the turn after the latest lodge, like other
  bonuses, even if the Shuriken stays lodged.

**Validation:** `src/game/conduit-restoration-b5c.test.ts` (21 tests) checks:
- the 18 approved clause rows and their tooltips;
- every grant: Burn-conditioned spend and Master credit, the Tide Shield hold
  and break, Seed bloom and Empowered, Opening/Closing, Shuriken stores and
  uses and recall, recall crits, Wounds, Quarry, Combo cap, Survey, Citadel,
  Crescendo, Tune, the timed Unbind bonus, the Disciple crit aura (alive,
  fallen, another source) and the Gust Gain Up;
- forged Master bonuses and fields are rejected;
- a settled journal with B5c1 Masters reloads, and a mid-run encounter loads
  and settles.

The B5b content test now checks only B5b clause kinds.

## Conduit restoration B5c2: Master Luminosity, Shield and heal triggers (D-493, Battle Flurry Phase 4c)

**Implemented on `battle-flurry-phase3`, not released.** Completes B5c with
the 22 trigger rows of the approved B5c plan, plus `master-bliss-2`'s Closing
heal and `master-rosetta-2`'s contributor heal. Row text: the "Restore as"
cells of the B5 table in
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md);
this section supersedes them for these rows.

**Shared rules:**
- Luminosity uses `masterCharge` (credited to the Master, rounded once after
  the recipient's Gauge Gain). Heals and Shields use `heal()`/`shield()` with
  a Master source, so Conduit healing and shielding bonuses do not raise them.
- Amounts are a share of the recipient's maximum Health on the N7 basis (as
  Conduit heals). Health-percentage tests (lowest ally, the 50% line) read the
  current maximum Health.
- "Scaled by Skill Power" rows multiply by the bearer's Skill Power for that
  cast (no Convergent Light tier scaling).
- Once-per-turn limits use the turn ledger (`gearTriggered`, cleared every
  turn; a turn and a round are the same here) with the Master key
  `bearer:master`. Once-per-ally limits use `bearer:master:ally`, accepted
  only for wearers of Weirheart, Ferrywake or Unbinding Mercy.
- `master-disciple-2` and `master-nerithe-3` lose their Radiant-era pairs.

| Master | Clause |
|---|---|
| `master-atmoso-1` Sky Without End Turbine | Cyclone release: each living ally 3 Luminosity per Gust held (max 5). |
| `master-atmoso-2` Horizon Cyclone Orrery | Cyclone release: each living ally a Shield of 30% of the enemy Health the release removed. |
| `master-bliss-2` Stillplume Planetary Ballet | Warfeather Cut in Closing also heals every other living ally 6% (not scaled by Skill Power). |
| `master-disciple-2` Concord Planet Thoughtforge | Once per action, an ally holding Attack Up from Disciple before acting uses a skill or Convergent Light: each other living ally 10 Luminosity. |
| `master-razor-1` Unbroken Midnight Bastion | Unbroken Midnight spending Wounds: heal each other living ally 20% of the Wounds spent, up to 15% of their maximum Health. |
| `master-razor-2` Eclipse Planet Watchtower | Eclipse Bastion's Shield on Razor: each other living ally a Shield of 40% of it, up to 45% of their maximum Health. |
| `master-rosetta-1` Rose Beyond the Sun Orrery | Every 2 damaging actions by any ally that hit the Quarry (Health or Shield): each living ally 12 Luminosity. A new Quarry resets the count. |
| `master-rosetta-2` Virtuous Planet Rosegarden | Crimson Skyfall on the Quarry heals Rosetta and each ally who hit it this turn 8%. |
| `master-crinso-2` Duality Planet Flamewheel | Golden Edge right after Crimson Rupture: the living ally with the lowest Health percentage a Shield of 12%. |
| `master-crinso-3` Crimson Beauty Pyre Requiem | Gaining Combo: heal the lowest-percentage ally 8%; at 3+ Combo, every living ally. |
| `master-nerithe-3` Abyssal Surveyor Crown | Each Survey Ocean Beyond the Map spends: each living ally 4 Luminosity. |
| `master-solenne-2` Quiet-Arc Shelter Projector | After Solenne's Skill 1 or Skill 2: the lowest-percentage ally a Shield of 20%. |
| `master-myrthen-3` Reaping-Tide Recovery Dynamo | Once per turn, Myrthen's action directly defeats an enemy: each living squad member heals 6% and gains 5 Luminosity. |
| `master-neralis-2` Blackwing Crossing Stabilizer | After Light the Next Station: its target a Shield of 20% × Skill Power. |
| `master-neralis-3` Weirheart Recollection Dynamo | Once per ally per turn, Neralis's Skill 1 or Skill 2 heals an ally who was below 50%: that ally 10 Luminosity. |
| `master-varkhel-2` Scarlet-Hinge Load Distributor | After Set the Warning Chain: each other living member a Shield of 16% × Skill Power. |
| `master-seravelle-3` Braided-Signal Continuance Engine | After The Road Belongs to Everyone: each living member a Shield of 22% × Skill Power. |
| `master-velmira-3` Open-Threshold Return Drive | Leave the Doorway Standing spending 3+ Crosscut: Velmira 25 Luminosity after its cost and a heal of 18%. |
| `master-maerion-2` Crescent Rib Mercy Foundry | A Place on the Ferry's overheal (`offered - effective`) becomes a Shield for its target, up to 35%. |
| `master-maerion-3` Ferrywake Remembrance Dynamo | Once per ally per turn, Maerion's Skill 1 or Skill 2 heals an ally from below 50% to 50% or more: that ally 15 Luminosity. |
| `master-vespera-3` Unextinguished Relay Cathedral | Once per turn, another ally spends Vespera's Signal: that ally 10 Luminosity after the attack. |
| `master-ilyss-2` Unbinding Mercy Worldlock | Once per ally per turn, Ilyss removes Weaken from an ally: that ally a Shield of 15%. |
| `master-asteriel-2` Night-Library Germination Vault | Once per turn, after Lend the Quiet Seed (Shelter): heal the lowest-percentage ally 20%. |
| `master-asteriel-3` Freely-Given Starseed Distributor | Once per turn, another ally holding Attack Up from Asteriel uses a damaging action: that ally 8 Luminosity after it. |

**Saves (no version bump; loading never writes; no new RNG draws or events):**
- New optional `quarryHits` (only `1`) on Rosetta's Quarry, on a living Quarry,
  for the wearer of Rose Beyond the Sun Orrery.
- New once-per-ally ledger keys (above).
- `shield()` now returns the amount it created (no behavior change).

**Implementation choices (owner may reverse):**
- Rosetta-2 also heals Rosetta (Crimson Skyfall itself hits the Quarry).
- Atmoso-2 counts Health removed, not Shield absorbed. A Cyclone that Cyclone
  Weave replaces also releases and triggers both Atmoso rows.
- Disciple-2 reads Attack Up held before the action, so Disciple counts when
  she already held her own Attack Up.
- Neralis-3, Maerion-3 and Solenne-2 count Skill 1/Skill 2 only, not
  Convergent Light.
- Asteriel-2 triggers on every Lend the Quiet Seed, even when already in
  Shelter.
- Myrthen-3 counts Normal Attack defeats too.
- Disciple-2, Asteriel-3 and Vespera-3 need the giver alive.
- Rosetta-1: the action that sets a new Quarry does not count; an action
  that defeats the Quarry still counts toward a grant.

**Validation:** `src/game/conduit-restoration-b5c2.test.ts` (20 tests) checks
the 24 clause rows and tooltips, every trigger and its limit, forged Quarry
counts and ledger keys, a settled journal reload and a mid-run load. The
B5c1 content test now checks only B5c1 kinds.

## Conduit restoration B5d: Master enemy-phase and special clauses (D-493, Battle Flurry Phase 4c)

**Status:** implemented on `battle-flurry-phase3`, not released (single
release after B5d with one enemy retune). Rows: the B5 table in the
[phase 4 restoration](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md).
This spec supersedes the "Restore as" cells of these 19 rows. Masters have
no ranks. With B5d every live Master carries its restored effect.

**Owner answers (Plan mode, 2026-11-22):**
- B5d is built in one session.
- `master-sprout-3`: the once-per-encounter Worldseed revive is used only
  when at least one ally actually returns.
- `master-thornia-1`: the Thorn Trap's Defense cut lasts the rest of that
  enemy phase and the next player turn, and ends when that turn ends.

**The `conduit` stream already existed.** `conduitSeed` (O11; Nullsong
Transmission, Stasis Reliquary) gains `harvest-chance` and `ripen-health`.
Encounters with Seedtrace Pursuit Distributor now carry a `conduitSeed`,
derived from `chargeSeed` at creation (frozen-run rebuild still matches). Its
draws never touch the charge, crit or other streams.

**Rules shared by the rows:**
- Master heals, Shields, Luminosity and strikes are credited to the Master,
  skip Conduit healing/shielding bonuses and Skill Power, and never trigger
  other Conduits or Masters (`masterEnemyPhase` reads native events only).
- Each clause needs its wearer alive.
- "Once per enemy phase" uses the turn ledger (`gearTriggered`, cleared when
  the enemy phase ends) with `bearer:master`. Once per enemy per enemy phase
  uses `bearer:master:enemy` (accepted only for Final Dawn Tribunal,
  Merciful Eclipse Regulator, Thousand-Rose Planetary Aegis). Serapha-2
  adds `ceasefire-mend` to the once-per-ally keys.
- Burn rows count ticks of a Burn from an ally's ability (skill, Convergent
  Light, passive or Normal Attack source), never a Conduit- or Master-applied
  Burn, at the end of the enemy phase (once per phase).
- "Lowest Health" and "most-wounded" mean the living ally with the lowest
  Health percentage.
- Defense Up clauses join the Defense Up category (strongest applies, 100%
  cap). Enemy Defense cuts join the C14 80% cap and credit the Master.

| Master | Clause |
|---|---|
| `master-ember-1` Helios Pyre Cathedral | After Infernis's Burn damages enemies in an enemy phase: heal the most-wounded ally 25% of that Health damage, up to 12% of their maximum Health. |
| `master-sprout-3` Evergreen Continuance Crucible | Empowered Seed holders: Defense Up +25% until it heals them. Once per encounter, Worldseed revives defeated allies (C18) with 35% Health and 0 Luminosity, after its heal and Seeds (no Seed). |
| `master-aurora-1` Final Dawn Tribunal | Enemies carrying Aurora's Weaken: 25% less Defense. Such an enemy attacking: the lowest ally a Shield of 15% (once per enemy per phase). |
| `master-aurora-2` Prismseal Astral Judiciary | An enemy phase that ends with a living ally holding Final Dawn Verdict's Damage Reduction: each living ally 8 Luminosity. |
| `master-aurora-3` Merciful Eclipse Regulator | An enemy carrying Aurora's Weaken attacks: heal every living ally 8% (once per enemy per phase). |
| `master-bruno-1` Living Worldwall Atlas | Bruno: Defense Up +40% while his Cover is on a living ally. Damage redirected to him by Cover: the protected ally +30% Skill Power on their next skill or Convergent Light (next-action bonus `cover-power`). |
| `master-thornia-1` Forbidden Garden Worldlock | An enemy triggers the Thorn Trap: 20% less Defense through the next player turn (`RadiantEnemy.trapCut`). |
| `master-thornia-2` Thousand-Rose Planetary Aegis | First Empowered trap trigger per enemy per phase: each ally that enemy's attack hit a Shield of 12%. |
| `master-thornia-3` Shadow Rose Sovereign Foundry | Enemies carrying her Trap: 15% less direct damage to every squad member (Thornia included). A trigger: Thornia +20% Skill Power on her next skill or Convergent Light (`trap-power`). |
| `master-orvella-2` Deep Foundation Planetpress | 40% of Foundation-absorbed damage is stored (`foundationStored`); when the next turn begins it heals injured living allies, split equally, up to 12% each. |
| `master-caldrex-2` Counterstroke Recoil Foundry | An enemy's direct attack damages Caldrex's Health or Shield: he strikes it for 90% of his Attack (can crit), once per enemy action. |
| `master-caldrex-3` Cinderpulse Triage Converter | Once per enemy phase, an ability Burn damages an enemy: heal every living member 8%. |
| `master-solenne-3` Cadence Differential Drive | Once per enemy phase, an enemy hit spends Stillness: each living member 7 Luminosity. The Last Reverberation: each other ally 3 Luminosity per Stillness spent. |
| `master-myrthen-2` Seedtrace Pursuit Distributor | After a skill or Convergent Light that leaves her outside Harvest: one roll, below 10% enters Harvest. All That Ripens: one roll once the Luminosity is ready, below 5% costs 15% of maximum Health instead (Luminosity if the Health cost would defeat her). |
| `master-seravelle-2` Convoy-Flame Distribution Crown | Once per enemy phase, an ability Burn damages an enemy: each other living member 5 Luminosity. |
| `master-ozriel-1` Refusal Sovereign Heartdrive | Refusal keeps an ally at 1 Health: that ally a Shield of 20%. |
| `master-caevren-3` Falling-Star Recoil Turbine | Once per enemy phase, an enemy's direct attack (redirected included) damages Caevren's Health or Shield: he strikes it for 100% of his Attack (can crit). |
| `master-serapha-2` Articulated Mercy Fanforge | Once per ally per enemy phase, an enemy direct hit on an ally holding Serapha's Damage Reduction: heal that ally 12%. |
| `master-serapha-3` Unstruck Verdict Concordance | Once per enemy phase, an enemy carrying Serapha's Weaken attacks: the lowest ally 10 Luminosity. |

**Engine:**
- `reviveMember` is the shared rescue core (Phoenix Reactor keeps its extra
  Shields). Worldseed's revive runs in `masterAfterCast`.
- Thornia's clauses run in `springThornTraps` (enemy triggers only, not
  Shadow Rose Cleave). Thousand-Rose Dominion's traps are now flagged
  `empowered` (kept when a skill trap merges into one).
- Stillness and Foundation clauses run in `holdStillness` and
  `foundationAbsorb`; the Cover bonus in the Cover redirect.
- Other enemy-phase clauses run in `masterEnemyPhase` before
  `processRadiantGear`. Weaken is read before the attack; Final Dawn
  Verdict's Reduction is read before the clocks tick (`verdictHolders`).

**Saves (no version bump; loading never writes):**
- Optional `RadiantThornTrap.empowered` (only `true`), `RadiantEnemy.trapCut`
  (`{ casterId }` of a squad Thornia with `trap-cut`; cleared on defeat and
  when the next enemy phase begins) and `RadiantBearer.foundationStored`
  (whole, at least 1, living wearer only; lost if Orvella falls).
- `masterUsed` and the rescue ledger also accept `worldseed-revive`.
- New signature ops `trap-cut`, `ripen-health`, `foundation-store`. When All
  That Ripens is paid with Health, its `flare` event has no `cost`.
- New token kinds `cover-power`, `trap-power`.

**Presentation:** Master callout notes for the Trap cut and All That
Ripens' Health cost (the Worldseed revive uses the existing revive note).
Enemy tags "Thorn-cut" and "Final Dawn Tribunal · 25% less Defense".

**Implementation choices (owner may reverse):**
- Worldseed-revived allies act from the next turn.
- Caldrex-2 strikes once per enemy action (the row states no limit).
- Shadow Rose Sovereign Foundry's damage cut also protects Thornia.
- Thousand-Rose Planetary Aegis shields every ally the attack offered damage
  to, Shield-absorbed hits included.
- Aurora-1, Aurora-3 and Serapha-3 trigger on any attack by an enemy that
  held the Weaken when it attacked, even if every hit was absorbed.
- Helios Pyre Cathedral counts Health damage only, not Shield-absorbed Burn.
- Deep Foundation Planetpress: the share above the 12% cap is lost, and
  nothing heals if no ally is injured.
- Seedtrace: no Harvest roll when the cast leaves her in Harvest; the All
  That Ripens roll is drawn even when the Health guard makes her pay
  Luminosity.

**Release note (joins the B5a open item):** an encounter saved mid-run
before this release with Seedtrace Pursuit Distributor equipped has no
`conduitSeed` and fails validation unless the frozen-run version is bumped
(8 → 9). Resolved: the release bumps to 9, so such encounters retire.

**Validation:** `src/game/conduit-restoration-b5d.test.ts` (27 tests) checks
the 19 rows and tooltips, every clause and its limit, the
non-trigger cases, forged `trapCut`, `foundationStored` and `masterUsed`, the
shared rescue ledger, exact Conduit-stream outcomes (xorshift replay), a
settled journal reload and a mid-run load. The B5c2 content test now checks
only B5c2 kinds.
