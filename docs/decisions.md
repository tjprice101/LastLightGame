# Decision log

## R4: the battle arena pulses on hits and stays clean at rest (D-504, 2026-12-02)

- **Owner answers (2026-12-02, Plan mode):** R4's "battle atmosphere" is
  **hit-reactive only**. The N10 clean arena stays: no haze over the arena,
  no shade at its foot, nothing persistent. **Opus** writes the GLSL (no
  Fable session for this step).
- **Implemented:** one new shader-kit overlay, the arena pulse: a wave of
  light across the arena floor in the attacker's element, one per damaging
  hit, sized by tier from a Normal Attack to an Ultimate Convergent Light,
  enemy tiers from attack to special, boosted by critical hits. Peak capped
  below a full flash; lowest page cover of any overlay; two slots. Spec:
  [combat](combat.md#arena-pulse-by-tier-r4-d-504-2026-12-02).
- **Unchanged:** the N10 battle frame rules and their test, combat timing,
  Reduce motion (no pulse), the kit-off and low-quality guards, the GPU
  layer sleeping between hits. Client only.
- **Status:** accepted 2026-12-02. Next: R5 (summons S2 to S6).

## N10 complete: legacy CSS retired, preview pages retired, one quality switch; the Radiance rework ships (D-503, 2026-12-01)

- **Owner direction (2026-12-01):** "Finish N10 now", after S1-S5 of the N10
  plan ran unattended; this approves S6 (release) without a separate look
  review and with the Title font question unanswered.
- **Preview retirement (N10a):** the `bubble-battle`, `animation-preview` and
  `bubble-preview` pages and their code are gone. `battle-preview.html` stays
  as the dev-only Radiant battle harness (results, cut-ins); it is never a
  study or demo gate and never ships as a player route.
- **Legacy CSS (N10b, S1-S3):** every live legacy rule moved into
  `src/ui-kit` on tokens (`lk-` classes, no `!important`, no `:not(#_)`
  guards, specificity-neutral `:where()` scoping). `button-style`,
  `reference-layout`, `menu-workspace`, `leader-theme`, `character-screen`,
  `numeric-layout`, `neutral-theme`, the three legacy battle sheets and 14
  dead sheets are deleted. Legacy budget 35 files / 55 `!important` / 0
  guards (was 59 / 886 / 88). What remains legacy (`bubble-ui.css` scene-less
  fallback, `style.css` reset, `interface.css` base rules, per-module battle
  sheets) only shrinks. Built CSS 444,444 bytes (was 615,081).
- **Quality (N10c, S4):** one switch, `html[data-scene-quality="low"]`
  (`scene/scene-quality.ts`), set for weak devices, missing or
  software-rendered WebGL, and slow frames; a slow-frame downgrade is
  remembered under the preference key `last-light.scene-quality`. No Settings
  option (owner decision). Low quality drops the glass blur.
- **Kept as shipped, open:** the Title's "LIGHT" and plain text inside Cinzel
  buttons render in Lora (an old blanket rule); switching them to Cinzel (the
  N8c intent) waits for the owner.
- **Release:** `ui-vfx-shader-kit` merges into `main` and
  `overhaul/radiant-foundation`; this ships D-498 to D-503 (left rail, every
  screen, dialogs, opening screens and the battle on the kit). Client only;
  the server bundle is rebuilt for parity (element accent colours only, not
  read by the settle replay), no authority deploy.
- **Status:** accepted 2026-12-01. Unchanged: everything D-498 to D-502 keep.

## N8 in three parts; dialogs first; the Mailbox scrolls (D-502, 2026-11-26)

- **Owner direction (2026-11-26):** N8 (toolkit section 12) is split into
  N8a (the dialog and toast foundation and every shared dialog), N8b (the
  Social / Profile page with Chat, Attendance & mail, the Settings and Help
  drawers, and Conduit Upgrade's list on the D-500 recipe) and N8c (Title,
  sign-in, starter selection), each its own step and fresh session. N8a
  first, because N8b and N8c reuse its frame.
- **Mailbox:** when rebuilt in N8b, the Attendance & mail letters show as one
  list that scrolls inside the dialog with an exact count line, not four per
  page (D-500's "no pages").
- **N8c owner choices (2026-11-26):** the Title's interface accent is
  starlight (`#cfd6ff`) over the unchanged violet scene with gold orbits;
  gold stays only on the wordmark and emblem. N8c also moves the Player info
  save screen and the Master Chest dialog to the kit, because they share the
  React parts.
- **Status:** accepted 2026-11-26; N8a, N8b and N8c implemented (see the
  handoff and `docs/menus-and-inventory.md`, N8a, N8b and N8c sections; the
  Mailbox is one scrolling list with an exact count line).
  Unchanged: everything D-498 to D-501 keep.

## Conduit screen: Loadout on top, a strip of Conduits, labelled effect lines, equip sparkle (D-501, 2026-11-26)

- **Owner direction (2026-11-26):** "All conduit descriptions need to be
  formatted more simplistically, and the equipping of conduits needs a little
  sparkle animation. ... you're trying to add too much information on the
  screen at once. Warframe has a little bar below the mod config that displays
  all of the mods in a carousel, maybe try something like that. Use all space
  provided to you on the screen without going off but feel free to layer
  things into sub-menus." Descriptions: the owner chose "Reformat, same rules".
- **Conduit page:** the Loadout across the top (Master, eight slots in one
  row, a selection panel that shows the chosen slot, Conduit or Master and its
  actions), a sideways strip of owned Conduits below (art, name, level), Search
  beside it and Rarity / Status / Sort in one "Filter & sort" sub-menu. Sized
  to the stage so the page does not scroll on desktop windows; phones stack.
  Refines D-500 for this screen only.
- **Descriptions:** every Conduit and Master effect shows as short labelled
  lines (condition as a small heading, numbers in bold) built by one shared
  formatter from the existing exact rules text. No mechanic is reworded; a
  line that cannot be split safely shows whole.
- **Equip sparkle:** one finite light sweep, spark ring and glow on the
  receiving slot after the save succeeds; static under Reduce motion; never on
  removal, failure or cancel.
- **Status:** accepted 2026-11-26, implemented in N7d (see the handoff).
  Unchanged: everything D-498 to D-500 keep (44px targets, exact numbers,
  hooks, save before celebration, Reduce motion).

## Collection screens: the Collections recipe, and pages that fit (D-500, 2026-11-25)

- **Owner direction (during N7c, 2026-11-25):** "Screens that display
  multiple pictured or listed items should be given extra consideration ...
  They need to be viewable, easy to understand, and easy to read," naming the
  Conduit screen, Collections, the archive screens and the market screens.
  After seeing the rebuilt Collections: "Collections is perfect ... take what
  you did there and apply similar methodologies to the other screens."
  Earlier the same day: the Conduit screen "still requires scrolling"; its
  filters were "janky since the wording and text makes them imbalanced"; the
  combat kit, level, evolution and combat kit viewer "require scrolling and
  aren't properly formatted"; the Home Elemental War and Events tiles must
  use existing banner art.
- **The Collections recipe** (every list-of-items screen): one row of finding
  tools, each a short eyebrow label over its control in a balanced grid; one
  results line (exact counts) with the screen's links; one grid of vertical
  cards (framed art, name, short tags, one or two lines, actions); locked
  items silhouetted; no pages; rules and long text behind Information.
- **Pages that fit:** a list + detail screen keeps its detail (Loadout, the
  chosen offer, the figure and plate) in view beside the scrolling list, never
  taller than the stage; a detail page's sections start at the top of the
  screen (Team's section tabs sit in the heading).
- **Status:** accepted 2026-11-25, implemented in N7c (see the handoff).
  Unchanged: everything D-498 and D-499 keep (44px targets, exact numbers,
  hooks, save before celebration, Reduce motion).

## Radiance pass 2: luminous frames, rewritten copy, every screen (D-499, 2026-11-24)

- **Owner direction (look review 1, 2026-11-24):** Home's theming (scene,
  context colour, brightness, layout direction) is approved. The boxes, text,
  information and descriptions are not: "the boxes and the text and
  everything like that also need to be completely overhauled ... rework
  everything on every page to be better, more aesthetic, and more dynamic."
- **Owner answers:**
  - Box style: **luminous frames**: see-through glass with an accent edge
    light that slowly travels the border, notched corners, a lit header strip
    with a glyph, a light sweep on hover. Applies to every panel, card, tile
    and dialog, Home included.
  - Text: **rewrite and restyle**: every on-screen line rewritten short and
    vivid; numbers shown as large labelled values with icons; exact rules and
    long descriptions move to tooltips and Information panels (never
    deleted, exact values kept); one clear type hierarchy everywhere.
  - Pacing: **everything, review at the end**: rebuild every screen in a row
    (Home again, then N5 to N9) and the owner reviews the finished set. Look
    reviews 2 to 6 of D-498 are replaced by one final review.
- **Unchanged:** everything D-498 keeps (fonts via tokens, 44px targets,
  exact numbers, green/red semantics, Reduce motion, no browser dialogs, save
  before celebration, artwork never painted over, live-first, hooks and Back
  snapshot, mechanics and economy). Terminology and tooltip rules in AGENTS
  still govern the rewritten copy. N3b (element scenes, Fable) still needs a
  cost estimate before it starts. No release until the owner approves.
- **Status:** accepted 2026-11-24. Plan: section 12, "Pass 2" in
  [the overhaul plan](Future%20Plans/ui-vfx-polish-toolkit.md#12-complete-ui-rework-radiance-approved-2026-11-24-d-498).

## Complete UI rework on the Radiance look (D-498, 2026-11-24)

- **Owner direction (2026-11-24):** the whole current UI is rejected,
  including the D-497 kit screens (Home G1a, Play G1b): "convoluted, the
  colors are weird, the designs are bland and lacking". Everything is
  reworked: backgrounds, colours, animations, shaders and layouts, for every
  menu, dialog, opening screen and the battle UI. Target: Magnum Opus REBORN
  as it actually is (audited from its code, not from the earlier "dark,
  restrained, gold hairlines" summary, which was wrong). Plan:
  [overhaul plan, section 12](Future%20Plans/ui-vfx-polish-toolkit.md#12-complete-ui-rework-radiance-approved-2026-11-24-d-498).
- **Owner answers:**
  - Scope: everything, battle UI included.
  - The live game keeps its current screens until the rework is ready; no
    release until the owner approves.
  - Loved in REBORN: click animations, simple screens, dynamic changing
    backgrounds, everything fits, smooth scrolling where needed.
  - Colour: the UI recolours by context (leader's element on Home, the
    activity's element in Play, the banner in Summon); gold is small trim only.
  - Navigation: a left rail replaces the bottom dock; the top bar keeps
    currencies and settings. Back behaviour is unchanged.
  - Click effects: every button lifts, glows and presses; the full ring,
    sparks and scene pulse plays on important actions (Enter, Summon, Level
    up, Buy, Claim, Equip, battle actions). Tabs, Back and filters stay quiet.
- **Supersedes (look only):** D-461 neutral-text and gold-frame palette and
  "selection is gold"; D-496 and D-497 "gold frames", blur on panels only and
  the stat-row template; the gold framing in D-462 (results), D-463 (title),
  D-464 (summon receipt) and D-469 (battle HUD); the persistent bottom dock;
  "use `button-style.ts/css` and `sanctuary-reference.css`"; the 960px
  minimum width (removed). Steps G1c to G5 and K-final of D-497 are replaced
  by steps N1 to N10.
- **Unchanged:** D-467 fonts via tokens, 44px targets, exact numbers,
  green/red only for gains and losses, Reduce motion (in-game or device),
  D-495 input-live arrival, no browser dialogs, save before celebration, no
  celebration on failure, artwork is never painted over, honest art-pending
  tiles, live-first (no demo pages), WebGL 1, no new engines or paid tools,
  every `data-*` hook and the Back snapshot, all mechanics and economy rules.
- **Status:** plan approved 2026-11-24; N0 (this record) done. Nothing built.
  Look review 1 (Home, step N4) gates every later screen.
- **N3 split (owner, 2026-11-24):** N3a (brightness, shared element
  colours, Home hub scene, scene-follows-selection API) is built before
  look review 1; N3b (redrawing the six element scenes) waits for that
  review. The six element colours are now `#ff7a45` Infernic, `#4db8ff`
  Oceanic, `#45e6d6` Atmospheric, `#5fe08a` Botanic, `#f2a2ea`
  Tranquilitic, `#ff5fae` Chaotic, one set for scenes and interface.

## Complete menu rebuild on one design system (D-497, 2026-11-24)

- **Owner direction (2026-11-24):** a complete overhaul of every UI screen so
  Last Light's menus are as polished, clean, vibrant and dynamic as Magnum
  Opus REBORN's. Audit and plan:
  [overhaul plan, section 11](Future%20Plans/ui-vfx-polish-toolkit.md#11-complete-menu-rebuild-approved-2026-11-24-d-497).
- **Owner answers:**
  - Clean rebuild: one new small design system (`src/ui-kit/`, `lk-` class
    prefix). Each screen is rebuilt on it and its old stylesheets are deleted.
  - Layouts are redesigned too: title, flavour line, stat row, card grids.
    The navigation contract, Back behaviour and exact mechanics text stay.
  - Menus first. Battle atmosphere (R4) and summons S2 to S6 (R5) follow
    (reorders D-496).
  - Staged releases: the first puts the scene, glass and the new shell on
    every screen; rebuilt screens then ship in groups for feel review.
  - Feedback follows REBORN: the burst on every click and the pop entrances
    are removed. Buttons lift, glow and press. A ring, sparks, the exact
    number and a pulse through the scene answer saved successes only.
  - The header and dock collapse toggles are removed; small screens get an
    automatic compact mode.
  - Menus reduce motion when either the in-game setting or the device's
    reduce-motion setting asks for it (changes the earlier in-game-only rule).
- **Unchanged:** D-496 framework, D-495 navigation rule (the destination
  renders and accepts input at once; panels settle in under 250 ms), D-461
  colour rules, D-467 fonts, 44px targets, artwork-backed buttons, economy
  and receipt rules, WebGL 1, no GSAP, no paid tools, live-first. The dock
  keeps six destinations.
- **Status:** steps K0 to K3 implemented 2026-11-24 on branch
  `ui-vfx-shader-kit`, unreleased. No screen is rebuilt yet.

## Living scenes framework: REBORN's approach applied to Last Light (D-496, 2026-11-24)

- **Owner direction (2026-11-24):** the owner's other game, Magnum Opus
  REBORN, is the visual target. Apply its framework to Last Light's battle,
  UI and animation visuals. Audit and plan:
  [overhaul plan, section 10](Future%20Plans/ui-vfx-polish-toolkit.md#10-living-scenes-framework-approved-2026-11-24-d-496).
- **The framework:** live shader scenes behind every screen; one three-colour
  palette per context that feeds both the scene and the interface accent; one
  frosted-glass surface for every panel; every successful action answered by
  a ring, a burst, a number and a pulse through the scene; slow ambient motion.
- **Owner answers:**
  - Framework first; summon steps S2 to S6 follow (reorders D-495).
  - Glass over living scenes replaces the solid jewel surfaces (amends D-461).
    Gold frames, element accents, neutral text and Lora/Cinzel stay.
  - Battles keep their painted arenas and gain a live shader atmosphere that
    pulses on hits. Menus get full shader scenes.
  - Same structure and generic helpers as REBORN; every scene is written new
    for Last Light, with no musical motifs. This refines the 2026-11-20 rule
    against porting the older MagnumOpus shaders, which still stands.
- **Unchanged:** economy and receipt rules, Reduce motion, 44px targets,
  artwork-backed buttons, live-first (no demo pages), WebGL 1 shaders, no
  GSAP, no paid tools. Sound stays out of scope.
- **Status:** step R1 (scene engine, ten scenes, backdrop replaced)
  implemented 2026-11-24 on branch `ui-vfx-shader-kit`, unreleased.

## UI and VFX overhaul Phases 2 and 3 approved: summons and menus (D-495, 2026-11-24)

- **Owner-approved scope (2026-11-24):** Phase 2 (summons) then Phase 3
  (menus) of the [UI and VFX overhaul](Future%20Plans/ui-vfx-polish-toolkit.md#9-phases-2-and-3-plan-approved-2026-11-24-d-495),
  reusing the D-494 shader kit. Fable writes the new GLSL only (summon portal
  and shockwave passes, menu backdrop); Opus wires shader work; Sonnet does UI
  screens, docs and releases. No GSAP, no paid tools. Sound stays out of scope.
- **Summons:** a full-screen WebGL sequence (portal charge, light shafts,
  rarity escalation, burst) replaces the DOM cinematic for summons only, after
  the save as today. The top-layer result dialog stays; its cards get HTML/CSS
  choreography. No WebGL, a software renderer or Reduce motion keep today's
  behaviour. Escalation is presentational and read from the saved receipt.
  Summon light runs on a UI clock, never the battle speed.
- **Validation:** a test-only capture harness (`tools/capture_summon.mjs`)
  plays the real presentation with fixture receipts in an automated browser.
  Never shipped; no save, no economy call, no URL flag.
- **Menus:** most-used screens first after a shared foundation (jewel panels,
  gold frames that animate only on hover, focus or selection, edge glow,
  shine). An original shader backdrop replaces the grey Phaser backdrop, with
  the CSS ambient layer as fallback.
- **Navigation (refines D-406):** non-blocking arrival. The destination renders
  and accepts input immediately; panel wrappers settle in under 250 ms. No
  curtain, no wait, no focus or scroll change; skipped under Reduce motion.
- **Status:** step S1 (the shared GPU layer with a UI clock) implemented
  2026-11-24 on branch `ui-vfx-shader-kit`, unreleased; battles look unchanged.

## UI and VFX overhaul Phase 1: battle shader kit (D-494, 2026-11-23)

- **Owner-approved scope (2026-11-23):** the
  [UI and VFX overhaul](Future%20Plans/ui-vfx-polish-toolkit.md) starts with a
  shader foundation applied to battle; summons and menus follow and reuse it.
  Fable writes the shaders; Opus and Sonnet wire and tune. No GSAP, no paid
  tools. The pending Spectacle steps 2-7 feel review is folded into this work.
- **Selected design:** one camera post pass on the existing GPU layer: bloom
  on everything the layer draws, plus procedural light overlays (edge bloom,
  god rays, a chromatic critical-hit ring, six element veils). Original GLSL;
  no MagnumOpus shader code and no new textures (the 50-texture budget is
  unchanged).
- **Known limit:** the cutouts and HUD are DOM under the canvas, so shaders
  add light over them and cannot warp them. "Per-element distortion" is
  delivered as element veils.
- **Safety:** the kit stays off on software WebGL (measured about 3 frames a
  second there against 60 without it) and turns itself off for the session
  after sustained slow frames; the battle then keeps its pre-shader look.
  Full edge blooms share the flat flashes' WCAG budget (R6).
- **Status:** step 2 (the kit, with bloom enabled) and step 3 (overlays wired
  into the battle beats) are implemented on branch `ui-vfx-shader-kit`, **not
  released**. Steps 2 to 4 (kit, wiring, tuning) **released 2026-11-23**
  (client only, commit `377c7385`); the owner's in-game feel review follows.
- **Step 4 tuning (2026-11-23):** with the shader kit on, the flat full flash
  drops from 55% to 30% (kit off keeps 55%); the Ultimate edge bloom drops to
  0.85 with a 60 ms hold and its god rays to 0.9. The D-490 cut-in glint sweep
  is fixed (invalid `skew:` property and a hard-edged gradient).
  `tools/capture_frames.mjs --low` forces low quality for review.
- **Step 3 design choices (2026-11-23):** Skill light lands once per action,
  on the first hit. Edge bloom escalates by tier: Skill 2 and Sparkling are
  soft, Glimmering is full on the field, Ultimate is full on the screen. The
  boss special stays soft, below Convergent Light (D-491). Point overlays are
  capped to the battlefield so a boss's large art box cannot spill light onto
  the HUD. The Conduit callout pulse uses the bloomed sprite ring and leaves
  the veil slots to Skills.
- **Affected:** `src/vfx/shaders/`, `src/vfx/spectacle-scene.ts`,
  `src/vfx/gpu-effects.ts`, `tools/capture_frames.mjs` (`--gpu`),
  [combat spec](combat.md#battle-spectacle-shader-kit-d-494-overhaul-phase-1).

## Battle Flurry Phase 4b approved: Conduit restoration (D-493, 2026-11-19)

- **Owner-approved (2026-11-19), in full:** the
  [restoration proposal](Future%20Plans/battle-flurry-reference/phase4-conduit-restoration.md)
  as written: shared rules, mapping rules M1-M14, number sheet C1-C18, every
  recommended answer O1-O14 and all five batches B1-B5 (195 live rows).
- **Key answers:** no critical hits (deterministic C9/C10 conversion, D-473 O4
  stands); Luminosity capacity above the Convergent Light cost (C8); ×0.2
  rescale for always-on Health/Defense/Attack only (C1); the five D-480
  reworks revert to their pre-Radiant effects (O5); distinct-design test
  allows up to 6 primitives with unique (kind, amount) lists (O6); the 18
  Sunshade Masters stay untouched (O7); a separate `conduit` RNG stream (O11);
  Radiant-era Conduit designs are replaced wholesale (O14).
- **Delivery (4c):** batch by batch, B1 first; each batch is coded, tested,
  pressure-checked (O4: fallback proposal if an ordinary band moves more than
  5 points) and released with a matching `game-operation` deploy before the
  next. Saved holdings, ranks, loadouts and stable IDs are untouched.
- **Supersedes:** D-480 for Starvein Conductor, Horizon Heartcase, Duplex
  Heart, Reserve Torque Crank and Fieldbrace Coupler, once their batch ships.
- **Release plan (owner choice, 2026-11-19, after the B1 study):** hold
  releases; build B1-B5 on `battle-flurry-phase3`, then release once with a
  single enemy retune measured on the final Conduit set. Reason: the B1 study
  (`--retune`, balanced player, `radiant-trio-v1`) raised Calamity EX+1/2/3
  from 85.2/52.8/33.3% to 91.7/60.6/45.8% and inactive Sunshade 101-140 from
  92-94% to 100%; ordinary overall 96.9% to 98.0%, other bands under 5
  points. The O4 Skill Power cap would not bind (B1 Skill Power is far below
  +200%), so it is not a fix.
- **B1 implemented (unreleased):** the 25 Common/Rare rows as approved;
  the D-480 `shield-break` kind is removed (no remaining wearer).
- **B2 implemented (unreleased):** the 15 Legendary rows; `skill-leech`
  removed. Implementation choice: Horizon Heartcase keeps Health above the
  normal maximum until damage (no event-less Health loss). B1+B2 study:
  Calamity EX+1/2/3 94.9/73.6/62.5%, ordinary 98.1%.
- **B3 split (2026-11-20):** B3a (29 Omnic rows that need no new system),
  B3b (next-action tokens, 13 rows), B3c (rescue ledger, revive, Accord,
  taunt, 3 rows). G12 (extra skill after Convergent Light) belongs to B4
  (Throne of Borrowed Tomorrows).
- **B3a implemented (unreleased).** Implementation choices (owner may
  reverse): squad auras multiply separately from the gear pool; Health above
  a maximum lowered by a fallen aura wearer stays until damage; Worldtree
  Heart raises its existing Shield to the new amount instead of replacing it;
  Conduit effects that act on other allies need their wearer alive. Open item:
  Shared Tide Lifesea Engine (Oceanic) only triggers on a skill that Shields
  exactly one ally, and no released Oceanic kit has one.
- **Critical hits return (owner decision, 2026-11-20).** Reverses D-473 O4
  and replaces the C9/C10 deterministic conversion (O1). Owner answers: base
  Critical Rate and Critical Damage use the pre-Radiant values (rate about
  10-25% by bearer, damage 1.5x); enemies can land critical hits again; Critical
  Up comes back in place of Exposure (kits and Conduits that apply or read
  Exposure are redesigned around Critical Up). Restored crit rows take their
  old crit stats and triggers verbatim. Sequencing: a planned crit step runs
  before B3b and also converts the about 20 already-built conversion rows (B1,
  B2, B3a). Open for that plan: crit RNG stream (separate, must not perturb
  other streams), which hits can crit (Normal Attacks, skills, Convergent
  Light; Burn and Conduit-generated strikes), presentation, and the exact
  Exposure-to-Critical-Up kit translations.
- **Crit step plan answers (owner, 2026-11-20, Plan mode):** Critical Up stays
  an enemy mark (hits on it gain Critical Rate); pre-Radiant crit scope
  (Normal Attacks, skills, Convergent Light, kit signature strikes and kit Burn
  ticks; Conduit-generated damage never; one roll per target per action);
  every enemy 10% / 1.5x; Elemental Crit restored (second roll above 100%,
  x1.5).
- **Crit step implemented (unreleased, 2026-11-20).** Separate `critSeed`
  stream; 18 built rows converted to real crit stats and triggers
  ([combat spec](combat.md#critical-hits-and-critical-up-d-493-crit-step-battle-flurry-phase-4c)).
  Implementation choices (owner may reverse): crit stats are fixed (no
  level/form/rank growth); Critical Up converts at 2 points of Critical Rate
  per old Exposure point (Golden Thorn Volley +30, Rose Beyond the Sun +60,
  Denial of Fate +50, Reaper's Claim +24); encounters saved before the step
  finish without crits under the old Exposure rule (no version bump, nothing
  retired); no extra crit hit-stop (R2); the old x1.5 Last Flare crit-chance
  bonus is not restored.
- **Save compatibility is a standing acceptance check (owner, 2026-11-20).**
  Every batch proves that saves and saved encounters written before it still
  load and can start a battle (new event types and state fields must pass the
  saved-event allowlist).
- **B3b plan answers (owner, 2026-11-20, Plan mode):** Shared Tide Lifesea
  Engine is adapted for Tide: when the wearer's skill or Convergent Light
  Shields one or more allies, the most-wounded recipient gains an extra Shield
  worth 50% of the Shield it received (closes the B3a open item). Tempest
  Return Chronarch's Convergent Light bonus is kept until used instead of
  expiring under C17.
- **B3b implemented (unreleased, 2026-11-20).** The 13 next-action rows with
  real crits, Undertide's Convergent Light discount and the flare event `cost`
  ([combat spec](combat.md#conduit-restoration-b3b-next-action-bonuses-d-493-battle-flurry-phase-4c)).
  Implementation choices (owner may reverse): readiness and the fan ignore
  target discounts; Dawn Witness is inert without crit rolls; Thunderbird's
  "critical skill" includes Convergent Light; a newer Secondbeat or Sootwake
  target replaces the earlier one; Triage's discount applies to a skill that
  heals or Shields; Rosefault's once-per-turn trigger is used by the first
  critical action even without a Shield.
- **B3c plan answers (owner, 2026-11-20, Plan mode):** Atlas Bastion's taunt
  overrides Calamity boss targeting too (matches the existing "unless taunted"
  boss text). The `master-sprout-3` Worldseed revive waits for B5 and plugs
  into the B3c rescue ledger.
- **B3c implemented (unreleased, 2026-11-20).** Shared rescue ledger (C18),
  Phoenix Reactor revive, Accord, Atlas Bastion taunt
  ([combat spec](combat.md#conduit-restoration-b3c-rescue-limit-revive-accord-taunt-d-493-battle-flurry-phase-4c)).
  Implementation choices (owner may reverse): an Accord save uses a Phoenix
  Reactor wearer's rescue (legacy order: Refusal, Accord, Phoenix); Accord goes
  only to other allies, from the wearer's own heals and Shields, and needs the
  giver alive at the save; a revival clears timed effects and held bonuses,
  uses the frozen maximum Health and ends that attack's remaining hits on the
  bearer; no Atlas Luminosity from an attack that defeats the taunter.
- **B4 plan answers (owner, 2026-11-21, Plan mode):** Throne of Borrowed
  Tomorrows holds the player turn open while any living ally can still pay for
  its borrowed Skill 1 or Skill 2 (End Turn forfeits unused ones; if no holder
  can pay, the turn ends as before). An ally who used Convergent Light earlier
  that turn is eligible (O10 text as approved).
- **B4 implemented (unreleased, 2026-11-21).** The 14 Calamitic rows and G12
  ([combat spec](combat.md#conduit-restoration-b4-calamitic-and-the-borrowed-skill-d-493-battle-flurry-phase-4c)).
  Implementation choices (owner may reverse): Ruinmark Censer and Choir-Array
  need their wearer alive (B3a rule); one Choir-Array trigger per action
  however many marks land; Choir-Array Skill Power ends with the player turn;
  the turn hold and readiness ignore target-bound discounts; a borrowed skill
  is not a "first action" and Bliss reads it as Closing.
- **B5 split (owner, 2026-11-21, Plan mode):** four parts by engine seam:
  B5a (stat packages, plumbing), B5b (37 kit-modifier rows), B5c (39
  player-turn trigger and next-action rows), B5d (19 enemy-phase and special
  rows, including the `master-sprout-3` revive and `master-myrthen-2` rolls).
- **B5a implemented (unreleased, 2026-11-21).** 93 Master stat packages
  ([combat spec](combat.md#conduit-restoration-b5a-master-stat-packages-d-493-battle-flurry-phase-4c)).
  Implementation choices (owner may reverse): the three clause-only Masters
  (`master-sprout-2`, `master-disciple-2`, `master-nerithe-3`) keep their
  Radiant-era pair until their clause ships; the O6 distinct-design test lets
  Masters of different bearers share a stat package (each still differs from
  its bearer's other Masters and from every Conduit); squad Skill Efficiency
  joins Convergent Light on top of the stored value; per-Master signature-cap
  and clause hooks are left to B5b, which designs them against its rows.
  Open release item: frozen encounters saved mid-run with a Conduit or Master
  whose stats changed in B1-B5 fail validation after release; bump the run
  version (retire with the existing notice, rewards kept) or not (owner).
- **B5b owner answers (Plan mode, 2026-11-21):** Quarry Planet Gravitas
  (`master-bruno-2`) uses the largest of Worldwall Ascendant's kit 40% of
  maximum Health, 375% of current Defense and 37.5% of maximum Health (the
  literal restore was usually lower than today). Cinderstar Genesis Engine
  (`master-ember-2`) puts Dawnfire's Burn on the single target only (its
  Attack Up still reaches all allies). Throne Beneath the World's next-skill
  Skill Efficiency (`master-orvella-1`) moves to B5c with the Master-token
  shape change; B5b builds its Foundation carry. Defaults accepted: Seismic
  Hammerfall's sunder lasts through the end of the next enemy phase;
  Elise-1, Nerithe-1 and Tide-3 need their bearer alive; Vaelor-2's Gain Up
  and Ozriel-2's Weaken are fixed (not Skill Power scaled); Serapha-1 adds
  +5% of maximum Health per Interval spent.
- **B5b implemented (unreleased, 2026-11-22).** 37 Master kit modifiers
  ([combat spec](combat.md#conduit-restoration-b5b-master-kit-modifiers-d-493-battle-flurry-phase-4c)).
  Implementation choices (owner may reverse): kit value replacements (Move as
  One, Carry Them Back, Return the Strain's and Turn the Other Edge's
  ignore, Covenant, Beacon, Mark counts, Disciple's duration) change the
  skill as cast and are not credited separately in the D-492 summary; other
  allies' Defense clauses and Cover/Foundation auras are credited to the
  Master; Glass Meridian's ignore reads Incisions before the cast.
- **B5c owner answers (Plan mode, 2026-11-22):** B5c is split into B5c1
  (Master-token shape change, 16 next-action rows and 2 conditional rows) and
  B5c2 (22 Luminosity, Shield and heal trigger rows), with a fresh session
  between. Final Chord Celestial Resonator (`master-vaelor-1`) gives +60% when
  Last Chord itself is cast on Crescendo, otherwise +30%.
- **B5c1 implemented (unreleased, 2026-11-22).** 18 Master rows and
  Master-given next-action bonuses
  ([combat spec](combat.md#conduit-restoration-b5c1-master-next-action-bonuses-d-493-battle-flurry-phase-4c)).
  Implementation choices (owner may reverse): Sprout-1 triggers on bloom even
  at full Health; Atmoso-3's Gain Up lasts 2 turns; Disciple-3 reads the
  current Attack Up source; Tide's own Shield counts for Tide-2; Elise-2's
  bonuses expire like other bonuses even while the Shuriken stays lodged.
- **B5c2 implemented (unreleased, 2026-11-22).** 22 Master Luminosity, Shield
  and heal trigger rows plus Bliss-2's Closing heal and Rosetta-2's
  contributor heal
  ([combat spec](combat.md#conduit-restoration-b5c2-master-luminosity-shield-and-heal-triggers-d-493-battle-flurry-phase-4c)).
  Approach as approved in the B5c plan. Implementation choices (owner may
  reverse): Rosetta-2 also heals Rosetta; Atmoso-2 counts Health removed;
  Disciple-2 reads Attack Up held before the action; Neralis-3, Maerion-3 and
  Solenne-2 count skills only; Asteriel-2 triggers on every Shelter cast;
  Myrthen-3 counts Normal defeats; givers must be alive.
- **B5d owner answers (Plan mode, 2026-11-22):** one session; the
  `master-sprout-3` Worldseed revive is used only when an ally actually
  returns; the `master-thornia-1` Thorn Trap Defense cut lasts through the
  next player turn. Myrthen-2 joins the existing `conduit` stream
  (`conduitSeed`); no new stream.
- **B5d implemented (unreleased, 2026-11-22).** 19 Master enemy-phase and
  special rows, the Worldseed revive on the C18 ledger and Seedtrace's
  Conduit-stream rolls
  ([combat spec](combat.md#conduit-restoration-b5d-master-enemy-phase-and-special-clauses-d-493-battle-flurry-phase-4c)).
  Every live Master now carries its restored effect. Implementation choices
  (owner may reverse): revived allies act from the next turn; Caldrex-2
  strikes once per enemy action; Shadow Rose's damage cut covers Thornia;
  Weaken triggers read the Weaken held when the enemy attacked; the Foundation
  heal's share above 12% is lost. Release note: pre-release mid-run saves
  with Seedtrace equipped fail validation without the 8 → 9 bump (B5a open
  item).
- **Enemy retune `radiant-trio-v2` (owner-approved 2026-11-23; unreleased).**
  The one retune on the final Conduit set
  ([sheet](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md#phase-4c-retune-sheet-radiant-trio-v2-proposal-2026-11-23-numbers-await-owner-approval)).
  Owner choices: keep the D-481 targets (ordinary >= 95% per activity and
  20-level band; Calamity EX+1/2/3 80/50/30%, balanced player); keep the
  current study builds (no Calamitic Conduits, no Atlas Bastion); a new id so
  encounters underway on `radiant-trio-v1` (and `authored-control`) may
  finish. Enemy stat factors only. Result: ordinary 97.0%, Calamity
  80.1/50.0/31.0% (v1 on B5d: 99.9%, 100/96.3/92.1%). Every encounter below
  95% has reliable winning teams; **Fatebreaker Warden (2/12) is accepted as
  challenge content and the D-481 source-fix item for it and Training 120 is
  closed.**
- **Release frozen-run bump (owner decision, 2026-11-23): bump 8 → 9.**
  Combat-state and frozen-run schemas become 9; version-8 encounters saved
  mid-run (any calibration) end read-only with the "Combat rules changed"
  notice and keep saved rewards. Media type `radiant-continuation-v5`, so
  pre-release clients get the refresh response. B1-B5d and `radiant-trio-v2`
  ship in this single release with the matching `game-operation` deploy.

## Battle Flurry Phase 4a: Conduit callouts and contribution (D-492, 2026-11-19)

- **Owner-approved plan (2026-11-19).** Phase 4 round 1 = 4a build (on-field
  Conduit callouts plus a post-battle per-Conduit contribution summary) and 4b
  draft (Conduit restoration proposal). 4c (restoration code) waits for owner
  approval of 4b ([combat spec](combat.md#conduit-callouts-and-contribution-d-492-battle-flurry-phase-4a)).
- **Owner choices:**
  - **measure silent Conduits:** stat and multiplier Conduits get a measured
    share (`boosts` on damage, heal and Shield events; prevented damage on
    enemy hits), which needs an authority bundle rebuild and deploy;
  - **restore, not redesign (4b direction):** "a lot of the conduits how they
    were before the radiant rework could be brought back in their totality
    because what they all did before was unique and still fits the current
    system." This replaces the §E "re-anchor and cut" wording as the proposal
    basis; the restoration itself still needs per-batch approval.
- **Rules unchanged:** attribution is optional event bookkeeping. Amounts,
  order, rounding, RNG streams, state fingerprints, rewards and saves are
  unchanged; older journals stay valid.
- **Not itemized:** `burn-power` on Burn ticks, `shield-break`, per-event
  Health/Recovery sticks and `start-charge` (shown as always-on lines).

## Spectacle step 6: enemy attacks (D-491, 2026-11-19)

- **Owner-approved plan (2026-11-19).** Enemy actions telegraph, escalate by
  their scheduled skill and look different per family
  ([combat spec](combat.md#battle-spectacle-enemy-attacks-d-491-spectacle-step-6)).
- **Owner choices:**
  - **pre-turn warning for specials only:** a charging marker for Overdrive,
    Last Ruin and Calamity ruins. It never names a target;
  - **four families:** Devourer, Construct, War form and Calamity. War forms
    use their corrupted bearer's signature from Strike up (an exception to
    D-486);
  - **boss special at Skill 2 weight,** about 1.6 s, with a soft flash and a 30%
    dim. It stays below Convergent Light in weight.
- **Tiers:** Attack 0.65 s, Strike 0.85 s, Overdrive 1.1 s and boss special
  1.6 s. There is one telegraph per action, which replaces the Phase 2 lead-in
  and the lunge on every hit.
- **Revises:**
  - R5 (D-483) is now implemented;
  - the D-484 enemy shake (4 px, once per presentation) becomes per-tier
    tools;
  - the D-485 "smaller than Skill 1" rule now covers Attack, Strike and
    Overdrive, and the special may reach Skill 2.
- **Added for review:** the preview's "Enemy-phase round" picker, the
  `story-120` fixture and `capture_frames.mjs --round`. These are preview-only.
- Presentation only: no rule, RNG, reward, save or authority change, no server deploy.

## Spectacle step 5: Convergent Light cinematics (D-490, 2026-11-18)

- **Owner-approved plan (2026-11-18).** Each Convergent Light tier escalates in
  three parts: the cut-in, the hit run and the finisher
  ([combat spec](combat.md#battle-spectacle-convergent-light-cinematics-d-490-spectacle-step-5)).
- **Owner choices:**
  - Ultimate grows from 2.4 s to **3.0 s** (`[1000, 300, 1400, 300]`).
    Sparkling 1.5 s and Glimmering 1.9 s are unchanged.
  - The Ultimate cut-in is a **full-screen takeover**. Sparkling and
    Glimmering keep the diagonal band; Glimmering adds gold edges, a sheen and
    prismatic shards.
- **Revises R2 (D-483):** the finisher's shake and hit-stop now escalate by
  tier, 6 px / 70 ms, 8 px / 90 ms and 10 px / 120 ms. Before, all three tiers
  used 8 px / 90 ms.
- **Added:**
  - an accelerating hit cadence;
  - a gather before the finisher (80 / 110 / 180 ms);
  - hits that grow through the run;
  - a finisher set (light pillar, field shockwave, lens flare);
  - a hit-count and running-total combo plate;
  - four grayscale textures, which reach the 50-texture budget.
- Presentation only: no rule, RNG, reward, save or authority change, no server deploy.

## Spectacle step 4 complete: per-bearer signature layers (D-486 to D-489, 2026-11-18)

- **Owner-approved plan:** each Element-Bearer gets a signature layer on top of
  its element base, built from its weapon and signature geometry, in four
  batches of 8
  ([combat spec](combat.md#battle-spectacle-bearer-signature-layers-d-486-spectacle-step-4)).
  Data and `bearerElementStyle` live in `src/vfx/bearer-signatures.ts`;
  `GpuBattleEffects.bearerStyle()` uses it. Normal Attack keeps the element base.
- **Batches:** 1 (D-486) Infernis, Tizu, Flora, Atmoso, Rosetta, Disciple, Bliss,
  Bruno. 2 (D-487) Aurora, Elise, Razor, Thornia, Crinso, Ozriel, Ilvaris,
  Kaelith. 3 (D-488) Nerithe, Orvella, Vaelor, Caldrex, Solenne, Myrthen,
  Neralis, Varkhel. 4 (D-489) Maerion, Caevren, Vespera, Ilyss, Asteriel,
  Serapha, Seravelle, Velmira. All 32 covered; textures reused, none added.
- **Owner accepted the result (2026-11-18)** and released it: commit `aee50994`
  on `main`, `overhaul/radiant-foundation` and `battle-flurry-phase3`; the
  Deploy Last Light run succeeded. Not checked: the desktop GPU frame-time item
  (still in Future Plans).
- Presentation only: no rule, RNG, reward, save or authority change, no server deploy.

## Spectacle step 3: six element base sets (D-485, 2026-11-18)

- **Owner-approved plan (2026-11-18):** each element gets its own base set
  of colors, shapes and particle motion on the D-484 GPU layer
  ([combat spec](combat.md#battle-spectacle-element-base-sets-d-485-spectacle-step-3)).
- **Owner choices:**
  - three-tone palette per element: white-hot core, the HUD color, a deeper
    edge;
  - enemy hits use their element's impact now, smaller than a player
    Skill 1. Telegraphs and boss specials stay in Step 6.
- **Implemented:**
  - new `src/vfx/element-styles.ts` (grammar table and tier builder; neutral
    keeps the D-484 look);
  - the scene primitives take a style;
  - beam travel for Oceanic, Atmospheric and Chaotic;
  - melee overlays and wind-up sigils;
  - 28 grayscale library textures added, 2 unused ones removed.
- Presentation only: no rule, RNG, reward, save or authority change, and no
  deploy.

## Spectacle step 2: one GPU effect layer replaces the canvas effects (D-484, 2026-11-18)

- **Owner-approved plan:** one Phaser WebGL layer built on the VFX texture
  library replaces `RadiantCanvasEffects` in the live battle and the dev
  preview. Every player action is retimed to the D-483 tier beats and screen
  tools ([combat spec](combat.md#battle-spectacle-gpu-effect-layer-and-beats-d-484-spectacle-step-2)).
- **Owner choices (2026-11-18):**
  - Interim look: one strong effect per tier, tinted by element. The old
    per-bearer glyphs retire until Step 4 rebuilds per-bearer layers.
  - Without WebGL: a static element ring and the number on each hit, the
    same as Reduce motion. There is no second effect engine.
- **Implemented:**
  - `src/vfx/gpu-effects.ts`, `spectacle-scene.ts`, `spectacle-timing.ts`
    and `vfx-textures.ts` are new.
  - The canvas effects modules (`vfx/battle-effects.ts`, `signature-vfx.ts`,
    `cinematic-motifs.ts`) are deleted. The legacy `BattleView` systems are
    untouched; they are still the Future Plans legacy-code item.
  - The dev preview has a Convergent Light tier picker.
  - `tools/capture_frames.mjs` gains `--stream`, `--battle enemy`,
    `--flare-tier`, `--speed` and `--reduced`.
- Presentation only: no rule, RNG, reward, save or authority change, and no
  deploy.

## Spectacle visual rules approved; Convergent Light label shipped (D-483, 2026-11-18)

- **Owner-approved:** Spectacle step 1 visual rules R1 to R8, including the
  tier time budgets (Normal Attack ~0.45 s, Skill 1 ~0.85 s, Skill 2 ~1.2 s,
  Convergent Light 1.5 / 1.9 / 2.4 s at battle speed 1):
  [rules](Future%20Plans/battle-flurry-overhaul.md#step-1-proposal-visual-rules-approved-d-483).
  Steps 2 onward must meet them. Not yet implemented in the battle.
- **Implemented:** every menu, tooltip and kit text labels the Flare
  **Convergent Light** (closes the D-482 naming direction). Internal IDs
  are unchanged.
- **Implemented (dev only):** `tools/capture_frames.mjs --battle` records
  each tier from the in-memory dev preview.

## Battle Spectacle phase, VFX library and Convergent Light naming (D-482, 2026-11-18)

Owner feedback after the Phase 3 release: every character and enemy
animation feels weak; they want real firepower and visual prowess (Brave
Frontier as inspiration only, never copied).

- **Owner-approved:** a Battle Spectacle phase runs next, before the Phase 4
  Conduit work. Plan:
  [Spectacle phase](Future%20Plans/battle-flurry-overhaul.md#f-battle-spectacle-runs-before-phase-4).
- **Owner-approved:** effects are built in code. Textures come from the
  owner's own MagnumOpus VFX library (copied and renamed; 121 textures,
  `tools/intake_vfx_library.py`, provenance
  `Art/provenance/vfx-library-intake.json`). Midjourney stills only if a gap
  remains. No frame-by-frame animation art.
- **Owner-approved:** Playwright is a dev-only tool for motion review
  (`tools/capture_frames.mjs`). It does not ship in the game.
- **Owner direction:** the Flare *is* the Convergent Light ability and every
  menu should label it **Convergent Light**. Internal IDs stay. Not yet
  implemented.
- **Owner direction:** keep the hold-a-card skill menu mechanic and polish it.
- **Open:** the Spectacle visual rules and time budgets (step 1, needs
  owner approval).

## Battle Flurry Phase 3 Step 4: live calibration `radiant-trio-v1` (D-481, 2026-11-18)

**Released 2026-11-18** (`main` and `overhaul/radiant-foundation`, authority
deployed). Sheet:
[owner answers](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md#owner-answers-2026-11-18-d-481).

- **Owner-approved:** candidate D is the live enemy calibration
  `radiant-trio-v1` (ordinary 96.9%; Calamity EX+1/2/3 85/53/33%). Calamity
  offense trios needing a sustain member is accepted.
- **Owner principle for late content:** hard content should require proper
  teams and Conduit selections, but not be insanely difficult. Below-target
  spots that some team beats reliably stay as challenge content.
- **Implemented:** new starts use `radiant-trio-v1` (client, preview, server
  default, smoke scripts); menu strength panels show its stats. Encounters
  already underway on `authored-control` may still finish under the new
  authority; `radiant-pressure-v2` still needs explicit server opt-in.
- **Known property:** factors interpolate linearly between table points, so
  ordinary and boss stats can sag up to about 4% before the next point.
  Calamity tier levels don't sag. The measured win rates include this.
- **Open:** source fix for the two spots no team wins reliably (Fatebreaker
  Warden, Training 120), numbers await owner approval; the Phase 3 release
  and authority deploy (owner approval).

## Battle Flurry Phase 3 Step 4: retune measurement and Conduit reworks (D-480, 2026-11-17)

On branch `battle-flurry-phase3`. **Not released.** Sheet:
[Step 4 retune sheet](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md#step-4-retune-sheet-proposal-2026-11-17-numbers-await-owner-approval).

- **Owner choices (2026-11-17):** tune enemy stat factors only (formations and
  rewards unchanged); measure a Flare-saving player too, change Flare costs
  only with evidence and separate approval; Resonance stays off in Radiant;
  reuse the D-404 targets.
- **Owner-approved and implemented:** five Conduit reworks for teams without a
  dedicated healer and against enemy Shields (Starvein Conductor, Horizon
  Heartcase, Duplex Heart, Reserve Torque Crank, Fieldbrace Coupler), two new
  Conduit effects (`skill-leech`, `shield-break`), and tooltip fixes (effects
  that already applied to skills now say so; Defend-era effects say "uses
  Skill 1 or Skill 2"). Two keep-distinct deviations are listed in the sheet.
- **Implemented, offline only:** the retune study and fitting sweep, the
  `flare-saving` pressure policy, a lone-survivor fix in the simulated player,
  and an optional per-category level curve (`categoryPoints`) on calibrations.
  Existing calibrations are unchanged.
- **Proposed, not approved:** calibration `radiant-trio-v1` (candidate D):
  ordinary 96.9%, Calamity 85/53/33%. The live calibration stays
  `authored-control` until the owner approves.
- **Open:** the sheet's owner questions (candidate D, the bands still below
  target, Calamity offense trios); then applying the numbers and the single
  Phase 3 release with the authority deploy (owner approval).

## Battle Flurry Phase 3 Step 3: skill fan, kit text, Skill stats, counters (D-479, 2026-11-17)

Implements Step 3 on branch `battle-flurry-phase3`. **Not released.** Spec:
[combat spec](combat.md#skill-ui-and-kit-text-d-479-battle-flurry-phase-3-step-3).

- **Owner choices (2026-11-17):**
  - Tooltips show the approved base numbers, with a separate Skill stats panel.
    Flare tiers show their own tier-scaled numbers.
  - Hold opens a three-button fan (Skill 1, Skill 2, Flare). Right click and D
    open it too.
  - Signature counters appear as chips on the owner's card, plus tags on the
    enemies or allies that hold them.
- **Implemented:** the approved kit text as authored templates (the drafts'
  wording, not a data generator), Leader text in the approved phrasing, the
  Skill stats panel, role trait lines, the shared glossary, the fan with
  keyboard and pointer paths, skill callouts and visuals, gauge ticks at 25 and
  40, and the counter chips and tags.
- **Implementation rules chosen (owner may revise):**
  - Releasing a hold in place keeps the fan open for a tap. Releasing elsewhere
    after a drag closes it.
  - An unaffordable choice stays visible (dimmed), explains its cost and
    spends nothing.
  - Counters update when each action's presentation finishes, not per hit.
  - Every Flare tier uses the Ultimate ability icon. Skill 1 and Skill 2 use
    their own icons.
  - Aurora's Flare tooltip says 12 hits, matching the engine (the draft said 8).
- **Engine:** no rule change. `radiantSkillStats` now wraps a shared
  `radiantLoadoutSkillStats(loadout, slot)`, so the server bundle text changed.
- **Open:** Step 4 retune (owner approves numbers) and the single Phase 3
  release with the authority deploy (owner approval).

## Battle Flurry Phase 3 Step 2b batch 4: signature mechanics (D-478, 2026-11-17)

Implements the approved batch 4 kits (D-473) on branch `battle-flurry-phase3`.
**Not released.** Spec: [combat spec](combat.md#signature-mechanics-batch-4-d-478-battle-flurry-phase-3-step-2b).

- **Implemented:** Unreturned (Maerion), Load and shared Cover (Caevren),
  Signal and the shared Burn boost (Vespera), Severance (Ilyss), Path and
  Promise (Asteriel) and Interval (Serapha), with their Passives. All 32 kit
  bearers now run their signatures.
- **Refactor:** the Burn boost moved from Caldrex's Heat state to a shared
  per-bearer `burnUp` field, used by Caldrex and Vespera. Cover accepts Bruno
  or Caevren as caster.
- **Implementation rules, chosen where the approved text was silent (owner
  may revise during the retune):**
  - Burn boosts from Caldrex and Vespera add together (the Burn boost is not
    one of the N6 categories).
  - Maerion's own Health loss counts. Unreturned Health is added as stored:
    no Skill Power or Flare tier scaling.
  - Caevren's Cover keeps the full 30% (Faultbound Resolve is Bruno's).
  - Signal scales with Skill Power (and tier for Empowered Signal), adds to the
    damage bonus, is spent only by a damaging skill or Flare, lasts 2 ticks
    regardless of Skill Duration, and stays if Vespera falls.
  - Ilyss's Flare spends Severance before its cleanse, so it can earn 1 back
    (as Neralis's Current does).
  - Asteriel's first skill and repeated skills give no Promise.
  - Serapha's Interval checks the attacker's Weaken before the attack; only a
    Weaken whose source is Serapha counts.
- **State:** schema stays 8 (unreleased): new `burnUp` bearer field, new
  `signature` kinds (`load`, `severance`, `interval`, `unreturned`, `signal`,
  `path`) and seven new event ops.
- **Open:** Step 3 (UI and kit text, including the new counters, Signal and
  Path), Step 4 retune, the release deploy (owner approves). Nothing applies
  Weaken to bearers yet, so Ilyss's Severance has no ordinary trigger.

## Battle Flurry Phase 3 Step 2b batch 3: signature mechanics (D-477, 2026-11-17)

Implements the approved batch 3 kits (D-473) on branch `battle-flurry-phase3`.
**Not released.** Spec: [combat spec](combat.md#signature-mechanics-batch-3-d-477-battle-flurry-phase-3-step-2b).

- **Implemented:** Survey (Nerithe), Foundation (Orvella), Beat (Vaelor), Heat
  and the Burn boost (Caldrex), Stillness (Solenne), Season (Myrthen), Current
  (Neralis), Tension (Varkhel), Cadence (Seravelle) and Crosscut (Velmira),
  with their Passives. Batch 4 stays inert.
- **Implementation rules, chosen where the approved text was silent (owner
  may revise during the retune):**
  - Every counter starts at 0 each encounter, Stillness included.
  - Nerithe's extra 5 Luminosity needs a landed Normal hit. Fold the Sea takes
    an optional current target (the only all-enemies skill that does).
    Survey Defense ignore does not scale by Flare tier.
  - Orvella's Foundation covers her too, takes 20% before Cover and Shields,
    collapses when she falls, and repairs only up to its created durability.
    The Flare's spend strike is exact (like Wounds), x tier damage scale.
  - Vaelor's Beat is derived from the round, so it needs no saved state.
  - Caldrex's Burn boost applies to Burn ticks (not detonations) from any
    ally and lasts its 2 turns even if he falls.
  - Stillness and Foundation reductions round once and always let at least 1
    damage through.
  - Myrthen's Flare in Harvest uses Harvest and resets it; outside Harvest it
    leaves the Season unchanged.
  - Neralis counts heals from his skills and Flares; a Flare spends first, so
    its heal can earn 1 Current back.
  - Seravelle's own Normal counts for Cadence.
  - Velmira's Weaken check happens before the hit, once per skill.
- **State:** schema stays 8 (unreleased) with new `signature` kinds (counters
  with a `latch`, `heat`, `survey`, `foundation`) and twelve new event ops.
- **Open:** batch 4, Step 3 (UI and kit text, including the new counters and
  Fold the Sea's target), Step 4 retune, the release deploy (owner approves).

## Battle Flurry Phase 3 Step 2b batch 2: signature mechanics (D-476, 2026-11-17)

Implements the approved batch 2 kits (D-473) on branch `battle-flurry-phase3`.
**Not released.** Spec: [combat spec](combat.md#signature-mechanics-batch-2-d-476-battle-flurry-phase-3-step-2b).

- **Implemented:** Quarry and contributors (Rosetta), Thorn Traps (Thornia),
  Combo (Crinso), Refusal (Ozriel), Fate-seared Marks (Ilvaris) and Incisions
  (Kaelith), with their Passives. Batches 3-4 stay inert.
- **Implementation rules, chosen where the approved text was silent (owner
  may revise during the retune):**
  - The Quarry lasts until replaced or defeated; contributors reset each
    player turn, not when the Quarry changes. Only Normal, skill and Flare hits
    count.
  - A repeated Thorn Trap keeps the stronger strike, more charges and the
    longer clock. Any landed hit triggers it, including redirected and
    Refusal-saved hits. Trap strikes are mitigated and scale with Skill Power.
  - Crinso's first skill sets no Combo; the Flare keeps the last slot.
  - Refusal covers Ozriel himself; a second lethal hit in the same attack
    defeats.
  - Mark and Incision bonuses act like Expose (direct damage only) and stop
    while their owner is fallen. Flare Mark counts do not scale by tier.
  - Kaelith's Incisions land only on enemies that survive the hit; Glass
    Meridian's own Incision is consumed with the rest.
- **State:** schema stays 8 (unreleased) with six new `signature` kinds and
  eight new `signature` event ops.
- **Open:** batches 3-4, Step 3 (UI and kit text, including the new counters),
  Step 4 retune, the release deploy (owner approves).

## Battle Flurry Phase 3 Step 2b batch 1: signature mechanics (D-475, 2026-11-17)

Implements the approved batch 1 kits (D-473) on branch `battle-flurry-phase3`.
**Not released.** Spec: [combat spec](combat.md#signature-mechanics-batch-1-d-475-battle-flurry-phase-3-step-2b).

- **Implemented:** Seeds, Cover, Cyclone and Gusts, Shuriken, Wounds, Burn
  detonation, Tempo, and the Passives of all 10 batch 1 bearers (Unbroken
  Ember, Stillwater Guard, Lens of Diminishment, Shared Mindflame, Faultbound
  Resolve). Later batches stay inert (`radiantSignatureBearers`).
- **Implementation rules, chosen where the approved text was silent (owner
  may revise during the retune):**
  - A Passive works only while its bearer lives unless the text says
    otherwise.
  - Unbroken Ember boosts kit Burn only, when it is applied.
  - Detonated Burn is Burn damage and removes the turns it deals.
  - Gusts accrue only while a Cyclone exists; a Cyclone dissipates if Atmoso
    falls; the Flare's x3 release scales with the Flare tier.
  - Lens of Diminishment also lengthens Conduit Weaken.
  - Stillwater Guard counts Shields from Tizu's skills and Flares only.
  - Cover share is fixed; the moved part skips Bruno's Defense and reductions,
    keeps his Shields and gives him no incoming Luminosity.
  - Shuriken lodge only in a surviving target.
  - Wounds strikes are exact (no mitigation).
  - Disciple's fill includes herself.
- **State:** schema stays 8 (unreleased) with new per-bearer `seed`, `cover`
  and `signature` fields, a `signature` event and a `redirected` damage flag.
- **Open:** batches 2-4, Step 3 (UI and kit text, including signature
  counters), Step 4 retune, the release deploy (owner approves).

## Battle Flurry Phase 3 Step 2a: engine framework (D-474, 2026-11-17)

Implements the D-473 framework on branch `battle-flurry-phase3`. **Not
released.** Spec: [combat spec](combat.md#skill-1--skill-2-engine-framework-d-474-battle-flurry-phase-3-step-2a).

- **Owner choices (2026-11-17):**
  - Phase 3 work goes on branch `battle-flurry-phase3`, pushed only as a
    backup. `main` and `overhaul/radiant-foundation` stay unchanged until the
    single Phase 3 release, because a pushed client would not match the
    deployed authority.
  - Step 2 is split into 2a (framework) and 2b (signature mechanics, in the
    four approved batches).
- **Implemented:**
  - Kit data for all 32 bearers.
  - The `skill` action with N2 costs and Efficiency floors, plus the N1 +15
    Normal drop and Gauge Gain.
  - Skill stats (N4) and O3 ascension.
  - N6 categories with caps.
  - N7 heal and Shield basis.
  - Role traits (O5), including Tank 1.25 targeting on the existing stream.
  - Health motes (N5).
  - Defend removed with the O1 interim; O2.
  - Schema 8 and `radiant-continuation-v4`.
  - Pressure-lab skill policy.
- **Plan-approved rules (2026-11-17), not specified before:**
  - Skill damage multiplies three buckets: Skill and Flare power (Flare
    Conduit, cooperation, kit bonuses); conditional damage Conduits/Leaders;
    damage taken (Expose).
  - Kit ignore-Defense adds to pierce, capped at 80%.
  - A cost floor only limits a discount.
  - Heals and Shields resolve before ally buffs; no rule depends on that order.
- **Open:**
  - Step 2b signature mechanics.
  - Step 3 UI and kit text.
  - Step 4 retune numbers (owner approves).
  - The release deploy (owner approves).
  - Nothing applies Weaken to bearers yet, so Ilyss's cleanse and the
    Weaken-reduction Leaders have no effect.

## Battle Flurry Phase 3 kits and rules approved (D-473, 2026-11-16)

Owner-approved design for Phase 3. **Not implemented.** Full text:
[phase3-kit-drafts.md](Future%20Plans/battle-flurry-reference/phase3-kit-drafts.md).

- **Approved, release shape:** every kit batch is drafted and approved first;
  then the engine, all kits, Health motes and the 3-member-squad retune ship in
  one release with one authority deploy.
- **Approved, Defend removed:** right-click, D and hold open the Skill 1 /
  Skill 2 / Flare grid.
- **Approved, Health motes:** one per enemy defeat; heals the defeating bearer
  10% of max Health; deterministic, so no new random stream.
- **Approved, number sheet N1-N8:**
  - Luminosity: Normal Attack hit +15, being hit +10.
  - Costs: Skill 1 = 25, Skill 2 = 40.
  - Kits show the Ultimate Flare; Glimmering and Sparkling use reduced damage
    and effect values.
  - Skill-stat family and category caps.
  - Kit heals and Shields are a % of the recipient's max Health x Skill Power.
- **Approved, O1-O4 as recommended:**
  - Defend-triggered Conduit and Leader effects trigger when the bearer uses
    Skill 1 or 2 that turn (interim, until Phase 4).
  - Conditional damage Conduits also boost skills.
  - The `skill1`/`skill2` ascension flags boost their own skill (save keys
    unchanged).
  - Critical Up is replaced by Expose; Drop Up is removed; Element Infusion is
    deferred.
- **Owner revision, O5 role traits restored** (D-437 values) beside each Passive:
  - Tank: targeted more often (weight 1.25), +50% Defense.
  - Attacker: +50% Skill Power only.
  - Support: +50% Health, +25% Skill Power, and skills/Flares heal the squad
    4%.
  - Resonance is unchanged; it is re-checked during the retune.
- **Approved, kits:** all four batches (32 released bearers: Opening and
  Flagships, Rose and Calamitic, Elemental War, Moon). Sunshade kits wait for
  the Sunshade launch.
- **Open:** engine implementation plan (Step 2, Plan mode); retune numbers
  (owner approves before release); deploy approval.

## Battle Flurry Phase 2: flurry presentation (D-472, 2026-11-16)

Implements the D-470 Phase 2 scope. Details:
[combat spec](combat.md#flurry-presentation-d-472-battle-flurry-phase-2).

- **Implemented:** taps present at once and overlap. A round-completing
  tap's enemy phase waits until every earlier presentation has finished. The
  HP/Shield/status/Luminosity readout updates only from newer frames, so it
  never rewinds.
- **Implemented:** canvas effects play concurrently, with deterministic
  hit-sparks; exact damage/heal/Shield numbers with Weakness flair (no critical
  flair, since Radiant has no crits); Prismatica motes that fill the Haul as
  they land; electrified gauge crackle and ready-tier arcs; Flare cut-in; at
  most one shake per action; a HUD 1x/2x/3x control saved through Settings.
- **Owner choice:** Health motes move to Phase 3, because they change combat
  state and need an authority deploy.
- **Owner choice:** materials pour from defeated enemies only after the
  `settle` save, before the results celebration. The device does not predict
  loot. Skip goes straight to the saved results.
- **Unchanged:** combat rules, events, rewards, receipts, replay and authority.
  The server bundle regenerated byte-identical, so there was no deploy.
- **Open:** owner feel review in game; Phase 3 and Phase 4 approvals.

## Battle Flurry Phase 1: device-run encounters, settle replay, squad cap 3 (D-471, 2026-11-16)

Implements the D-470 Phase 1 scope with the owner-approved plan. Details:
[combat spec](combat.md#device-run-encounters-settle-replay-and-squad-cap-3-d-471-battle-flurry-phase-1).

- **Implemented:** encounter inputs resolve on the device with the shared pure
  `applyRadiantTurn`; one `settle` per finished encounter is replayed by the
  authority, which saves outcome, Haul and loot atomically with one receipt
  before any celebration. The per-action `action` operation is retired.
- **Implemented:** End Turn; taps in any order (tap order = replay order);
  visible Haul; quitting mid-encounter forfeits only that encounter's unsaved
  Haul; defeat saves the Haul earned so far.
- **Implemented:** squads capped at 3 everywhere. Stored 4–6 member squads and
  loadouts load unchanged, play as their first three and are trimmed only on
  the player's next save of that squad/loadout (rename keeps members).
- **Implemented:** schemas 7 (3–6 retire read-only), media type
  `radiant-continuation-v3`; settle bodies up to 128 KB.
- **Owner choice:** ship difficulty as-is. Enemies are not retuned for
  three-member squads until Phase 3; Calamity (tuned for six) is harder meanwhile.
- **Verified fact:** Radiant never had Flare next-turn recovery after
  2026-11-08, so D-470's removal needed no engine change.
- **Open:** Phase 2 presentation (overlapping animations, VFX, drop pour,
  speed setting) and later phases need their own approvals.

## Battle Flurry overhaul direction (D-470, 2026-11-16)

The owner finds the Radiant battle loop clunky (stutter, breakage, slow
attacks, invisible Conduits, little spectacle) and prefers the old Skill 1 /
Skill 2 system. Target feel: rapid-tap flurry turns with overlapping attacks,
damage streams and drops pouring from enemies. Full plan and diagnosis:
[Battle Flurry overhaul](Future%20Plans/battle-flurry-overhaul.md).

- **Approved:** flashy drops with a Haul. Gauge orbs charge bearers
  immediately; Prismatica/materials fill a visible Haul saved atomically with
  a receipt at encounter end, then celebrated. Quitting mid-encounter forfeits
  only that encounter's unsaved Haul; saved rewards are never removed.
- **Approved:** squads capped at 3 everywhere. Stored 4-6 member squads and
  loadouts are read-only-normalized to their first 3 and trimmed only on the
  player's next save (no load-time writes).
- **Approved:** Skill 1 / Skill 2 return for every bearer, simplified into one
  consistent genre-style phrasing with Last Light terms; Claude drafts in
  batches for owner approval; old kits may be reworked.
- **Approved (follow-up):** device-run encounters with end-of-encounter
  authority replay, accepting that the client can know the encounter seed;
  Flare next-turn recovery removed; Health motes added as a fourth drop
  (combat state); the skill phrasing and sample batch are the style standard,
  provided kits stay clear and consistent.
- **Open:** exact numbers, each kit batch, the Conduit remap and later depth
  systems. Nothing is implemented yet.

## Battle HUD and Attendance & mail re-theme (D-469, 2026-11-16)

UI audit session 8, the last screen session of the audit plan, applies D-461 to
the live Radiant battle HUD (all activities, online and local) and to the
Attendance & mail dialog (Attendance, Mailbox, mail reader, Free gift).
Presentation only; combat, timing, rewards, receipts, claims and authority are
unchanged. No server change.

- **Selected rule:** the HUD keeps its owner, `battle-screen.css` (values edited
  in place, no new override layer): jewel surfaces and gold hairlines replace
  the steel/gray frame, target strip, squad cards, portrait frames, meters,
  status chips, HUD title and tools. Element accents on squad cards, red enemy
  Health and the Convergent Light gauge are unchanged. The shared text-button
  marker no longer paints a leader-colour bar on Exit.
- **Legacy battle CSS** (`battle-mono.css`, `bubble-battle.css`,
  `battle-ui.css`, `battle-focus.css`) styles the rejected legacy engine and is
  not restyled beyond font tokens and the shared battle backdrop; it stays under
  legacy code in Future Plans.
- **Attendance & mail:** completed attendance is gold (saved days, "Saved"
  marks, the saved Today card), matching D-466's gold progress; green stays for
  availability ("One send available") and status dots. Fixes present before
  this session: the Save today's attendance button sat below the scroll area at
  1280x720 and 1600x900 (now policy and action share one row and the panel fits);
  "12 / 30" wrapped its total; the policy text was cut off; the footer status and
  server time used a 0.2em-tracked 16px style and the time wrapped "EST".
- **Motion:** the dialog's cards cascade once per tab arrival after the server
  view loads (never on Refresh, busy repaints or the mail reader). Existing
  battle motion and claim feedback are unchanged. Static under Reduce motion.
- **Not verified live:** a signed-in Attendance/mail session (the dialog was
  driven through its real code with a fixture transport, as in its unit tests).

## Play hub, Story and shared dialogs re-theme (D-468, 2026-11-16)

UI audit session 7 applies D-461 to the Play hub (activity rail, every activity
panel, the dungeon Location list), Story (regions, stages, world map), the
shared Information, selection (stage/floor picker) and confirm/choice dialogs,
the Online account and Machine's Master Chest dialogs, and the Elemental-
Devourer sale controls. Presentation only; no save, transaction, price, reward,
battle or server change.

- **Selected rule:** layout and skin fixes live in one new owner file,
  `activity-hub.css` (`@layer menu-reference`, four-id guard, imported after
  `unit-workshop.css`). The React dialogs keep their owners (`bubble-ui.css`,
  `styles/ui.css`, `master-choice-dialog.css`); sale controls keep theirs.
- **Selection is gold, not the leader colour:** the selected rail item, the
  selected Story stage and restored map beacons were filled with the leader's
  element colour (peach for an Infernic leader). They now wear the gold frame
  or gold fill like every other re-themed screen. Elements stay accents.
- **Destructive confirms are red:** a destructive game confirm (for example a
  sale) was indistinguishable from an ordinary gold primary. It now uses the
  reserved loss red; Cancel is a secondary pill, not an underlined link.
- **Motion:** new `play-luster.ts` cascades the visible activity's panels and
  glints its banner once per arrival (opening Play, another rail activity,
  location, mode, Normal/Calamity, Story region or Stages/World map); re-renders
  never replay it. Information topic rows cascade once per opening. Static
  under Reduce motion.
- **Copy:** the Elemental War note gained its missing spaces and full stops
  ("Final boss: 5% base-form recruitment chance. Already-owned successful
  recruitment: 100 Null-Prismatica."). No other copy changed.
- **Kept:** D-224 gray for unavailable buttons (for example Master options when
  no chest is owned).

## Game typography: Lora and Cinzel (D-467, 2026-11-16)

The owner asked for whichever font best matches the game ("Use whatever font
you think matches this game the best"), resolving the D-465 open item (menus
in Sora although AGENTS.md said Georgia).

- **Selected rule:** Lora (self-hosted, OFL) for all reading text and numbers;
  Cinzel (self-hosted, OFL), an engraved Roman display capital, for screen,
  panel and dialog titles, the LAST LIGHT wordmark, Bearer names, cut-in skill
  names and the battle outcome word. Tokens in `interface.css`: `--ui-font`
  (`"Lora", Georgia, "Times New Roman", serif`) and `--display-font`
  (`"Cinzel", "Lora", Georgia, serif`); `--menu-font` and `--reference-font`
  alias `--ui-font`. Every hardcoded Sora/Georgia family now uses a token.
- **Why these:** Lora is a sturdy screen serif close to Georgia's width, so the
  fitted layouts (D-466 Level/Evolve, Conduit paging) hold; Cinzel matches the
  Jewel & Gold engraved-metal frame language. Body weights stay 600/700.
- **Space glyph:** Lora's tabular-figure feature also widens the space, and
  about sixty rules request `tabular-nums` (a no-op under Georgia). The Lora
  faces are declared in `src/fonts.css` without U+0020/U+00A0, so spaces come
  from Georgia/serif (same width within 0.1px) while digits stay tabular.
- **Consequences:** `@fontsource/sora` is removed; `@fontsource/lora` (files
  only) and `@fontsource/cinzel` are added. No paid service. AGENTS.md's type
  rule is updated. Canvas/Phaser text is unaffected (none uses a font family).

## Element-Bearer and Conduit workshop re-theme (D-466, 2026-11-16)

UI audit session 6 applies D-461 to the Upgrade result, Calamitic Ascension,
the Calamity difficulty section and the Event Elemental-Devourer shop, and, at
the owner's request, to the Element-Bearer screens (Elemental-Bearers menu,
roster, Bearer detail Overview/Level/Evolve, Squad formation, Loadouts) and
the Conduit screens (Bearer Conduit loadout and selection, Conduit Store,
Conduit Upgrade). Presentation only; no save, transaction, price, reward or
server change.

- **Selected rule:** owner stylesheets swap mono-gray text, surface and border
  hex for core tokens. Layout fixes live in one new owner file,
  `unit-workshop.css`, inside `@layer menu-reference` and imported after the
  rollout; because the rollout already stacks up to three `:not(#_)` guards,
  this file uses four (documented in its header).
- **Growth progress is gold:** Level bars, Evolution pips/steps, growth meters
  and the "complete" label use `--gild-fill`; mint stays only for drag-drop
  feedback and green stays only for stat gains and sufficient resources.
- **Motion:** new `unit-luster.ts` cascades cards once per arrival at each
  workshop view (roster, formation, loadouts, Bearer detail tab, a Bearer's
  Conduit loadout, Conduit Store, Conduit Upgrade, Event shop); filters,
  pager turns and saved equips never replay it. The selected Conduit's art
  glints when a different Conduit is picked in the Store or Upgrade screen.
  Static under Reduce motion. Existing level-up/evolution/ascension
  celebrations are unchanged.
- **Owned Conduit paging (owner request):** the owner disliked seeing only
  two owned Conduits at a time. The page size now fits the visible list
  height (minimum 2) and recalculates on resize; paging, filters, sort and
  equip behavior are unchanged.
- **Growth costs on screen (owner request):** Level and Evolve costs and
  actions went below the panel and needed an inner scroll. At 1200px+ the
  tabs are re-laid out to fit; while the level-up preview is shown, the
  summary's duplicate current-stat tiles are hidden. No values or actions
  changed.
- **Copy/format:** Conduit Store tiles show prices with thousands separators
  (`1,000 Prismatica`, matching the detail panel). The Ascension header
  separator was a literal `?` and is now `·`. No other copy changed.
- **Open (not changed):** the Play hub shell around the Calamity section
  (activity rail, location list, activity card) is still near-black with a
  peach selected state from D-457; it belongs to a later audit session. The
  D-465 Georgia/Sora menu-font question remains open (resolved by D-467).

## Settings and Social re-theme (D-465, 2026-11-16)

UI audit session 5 applies D-461 to Settings, Social/Profile, Friend chat and
the profile picture browser. Presentation only; no save, setting, social
transport or server change.

- **Selected rule:** owner stylesheets (`settings-panel.css`,
  `profile-layout.css`, `friend-chat.css`, `profile-picture-browser.css`) now
  use core tokens instead of mono-gray hex; one new core token,
  `--gild-hairline`, for row dividers. Where the rollout's layered
  `!important` rules break a component (pill radius on picture tiles and the
  Friends metric link), overrides sit in `@layer menu-reference` (D-464 note).
- **Motion:** Social panels cascade once per view arrival; the profile picture
  glints on Player info arrival and when a different picture is previewed.
  Settings keeps its existing section rise. All static under Reduce motion.
- **Information:** the redundant "Auto-saves" label is removed from the
  profile ID row; the picture preview omits a character line identical to the
  title. No other copy changed.
- **Open (pre-existing, not changed):** most menu controls render in Sora
  (`--menu-font` and rollout rules), while AGENTS.md says all game text uses
  Georgia. Aligning the menus is a cross-screen owner decision.

## Summon hub and reveal re-theme (D-464, 2026-11-16)

UI audit session 4 (audit plan §7.15 / §7.16, Phase 7) applies D-461 to the
Summon hub and to summon reveals. Presentation only; costs, odds, pity, rolls,
receipts and save ordering are unchanged. No server change.

- **Scope (owner choice):** the reveal re-theme and wave apply to summon
  receipts only. Other reward screens keep their treatment until their own
  sessions.
- **Selected rule:** one controlled effect budget for a 10-pull. Cards land in
  order and only star-tier hits (anticipation) and bonus Conduits burst, in
  their awarded rarity. Skip and Reduce motion show the final grid at once.
- **Hierarchy:** the draw panel reads Owned → Per draw → actions with exact
  costs. The reason a draw is unavailable sits beside the actions, not repeated
  in the banner column.
- **Cascade note:** `menu-reference-rollout.css` is in `@layer menu-reference`,
  and layered `!important` beats unlayered `!important`. New `!important` skin
  rules therefore go in that layer.
- **Found:** the Banner Showcase dialog is unreachable (only the unused
  `homeHub` renders it). Filed under legacy code; not restyled.

## Title and opening pick re-theme (D-463, 2026-11-16)

UI audit session 3 (audit plan §7.1 / §7.2) applies D-461 to the title and the
opening Element-Bearer pick. Presentation only; no behavior, copy, save or
server change.

- **Selected rule:** `bubble-ui.css` (live, `!important`) owned the silver-pearl
  primary buttons and starter cards, so the gold treatment lives there: every
  `.ll-button--primary` is `--gild-fill` on `--gild-ink`; starter cards/detail
  use `--glass-*`, `--gild-line` borders and `--radius-lg`, with element colour
  kept as the accent. Selected stays shape + text ("Selected" pill, gold frame).
- **Motion:** title identity and controls stagger in once, wordmark gets one
  sheen; starter cards cascade once on mount and the detail panel sheens when
  the player picks a starter (not on restore, busy or failure). All via
  `luster.ts`, static under Reduce motion. The existing ambient card bob stays.
- **Open (pre-existing, not changed):** `menu-workspace.css` sets
  `body { min-width: 960px }` on every screen, so these screens do not reflow at
  390px portrait (the layout scales). Needs an owner decision before any fix.

## Saved battle results hierarchy and choreography (D-462, 2026-11-16)

UI audit session 2 (owner-approved plan, audit plan §7.18 / Phase 7) applies
D-461 to the live Radiant results sheet and the Detailed Loot dialog.

- **Selected rule:** the results sheet reads outcome → encounter identity →
  saved rewards → Continue/Retry/Exit → optional Battle summary. Victory is
  radiant (gold title, sheen, staggered cards, count-up to the exact saved
  amounts, bursts only for Legendary/Omnic/Calamitic). Defeat and paused
  are calm (cards stagger in; no sheen, count-up or bursts).
- **Outcome word (owner request):** before the sheet appears, victory shows
  "Win!!" in bold gold letters that pop in and fade (1.3s); defeat shows
  "Defeat..." in gray stone letters that thud in, crack and crumble (1.7s).
  Click, Enter, Space or Escape skips it; paused results and Reduce motion
  show the sheet immediately. The heading keeps focus throughout.
- **Trigger:** the outcome word and choreography run once per saved result, only after a live
  presentation settles (or Skip). It never replays on dismiss/reopen, on
  Settings close or for a restored terminal checkpoint, and is static under
  Reduce motion.
- **Consequences:** presentation only. Receipts, reward totals, transitions
  and authority are unchanged; no server deploy. The legacy `battleResults()`
  in `battle-results.ts` (legacy engine) is untouched.

## Jewel & Gold shared visual language (D-461, 2026-11-15)

The owner chose a richer jewel/gold palette and "foundation first, then
screens" for the UI audit (plan: `audit-every-ui-screen-idempotent-hearth`,
executing [living-world audit plan](Future%20Plans/living-world-ui-audit-plan.md)
§6). This supersedes D-457's navy/plum/peach palette (its layout, fit and
pagination rules stay) and amends the AGENTS.md rule "UI primaries neutral
black/white/gray".

- **Selected rule:** text stays neutral white/gray on deep sapphire/amethyst
  jewel surfaces; gold (`--gild-*`) is the frame and luster metal for panel
  lines, selected states and primary fills; elements and rarity remain the
  only accents (precedence art → element → banner → rarity → leader accent).
  Green/red stay reserved for gains/losses and sufficient/missing resources.
- **Token owners:** `src/interface.css` holds the core tokens (surfaces,
  glass, gild, radius, shadow/glow, motion durations and easings);
  `src/presentation/menu-reference.css` is the single owner of the
  `--reference-*` aliases, now declared on `html[data-menu-workspace]` and
  mapped to core tokens. `--reference-peach` became `--reference-gild`
  (plus `--reference-gild-fill`); the duplicate block in
  `menu-reference-rollout.css` and the neutral-theme `--gold` override are
  removed; `--gold` and `--accent-warm` now resolve to `--gild-light`.
- **Motion:** new `src/presentation/luster.ts` provides `lusterSheen`,
  `staggerIn` and `countUp` (finite, pointer-transparent, disposable, no
  randomness, nothing under Reduce motion; count-up lands on the exact
  original text). Shared buttons get a 120ms press scale.
- **Consequences:** every menu and dialog re-themes through tokens in one
  pass. Hardcoded hex values in individual screens (for example plum panel
  fills) remain until each screen session converts them. Presentation only;
  no gameplay, economy, save or server change.

## Slim AGENTS.md (D-460, 2026-11-15)

The owner asks for AGENTS.md to keep only current rules, with history in this log.
Per-decision detail (D-0xx to D-4xx) was already moved out earlier on 2026-11-15.
This pass compressed the owner-guidance section without dropping any behavior, and
moved the "Open work" list to the Future Plans register (new row "Radiant
follow-through leftovers"; vendor portraits and economy review keep their rows).
No rule, contract or terminology changed. No publication or deployment was requested.

## Inventory holdings and item inspection (D-459, 2026-11-15)

The owner requests a redesign of Inventory and its item-inspection view.
Use compact holdings cards with actual artwork and counts, preserve current
balances and chest actions, and provide item details in a shared navigable
in-game dialog. Search, filters and sorting are presentation-only; browsing
must not change account data, mechanics, prices or rewards. The owner did not
request publication or deployment.

## Viewer, drag-and-drop equipment and Market cleanup (D-458, 2026-11-15)

The owner requests better character artwork containment and wording, stable
Conduit selection with drag-and-drop, lighter Material Exchange/Conduit Store
copy, and portrait-sized Event Elemental-Devourer cards showing name and price
instead of combat details.

The explicitly approved equipment behavior is: **replace from inventory; swap
between equipped slots**. Moving into an empty slot clears the source. The
same action is available through keyboard-accessible Move / swap choices.
Each rearrangement is one atomic transaction, preserving owned unlocks,
equipment restrictions and frozen battle loadouts. No price, stat, reward,
event scheduling or artwork changes are authorized by this presentation work.

## Game-wide reference theme rollout (D-457, 2026-11-15)

**Palette superseded by D-461 (Jewel & Gold); layout, fit and pagination rules stay.**

The owner asks for the D-456 navy/plum/peach theme, colour scheme and
formatting to cover every remaining screen: Gameplay activities, Story,
View Unit, Collections, Inventory, Stores/Market, Summon, Events, Captured
Elemental-Devourers, Loadouts, Squad and dialogs. The work stays inside the
live game (no demo or preview gate). Initial work was local-only; the owner
subsequently authorized deployment. Presentation only: transactions, numbers, art, IDs, saves, RNG
and accessibility hooks are unchanged.

## Reference menus and distinct Radiant equipment (D-456, 2026-11-15)

The owner requests the eight supplied Home/Units/selection/equipment/growth
references be applied directly to the existing game with its own artwork.
The navy/plum/peach reference composition supersedes the earlier composition
on those selected screens, not their ownership, transactions or navigation.
Initial work was local-only; the owner subsequently authorized deployment.

The owner rejects repeated Leader bonuses and numerically varied Conduit
templates. Approval combines pre-Radiant identities where possible with new
simple, powerful, bounded mechanics. The 32 released Leaders, 99 ordinary-slot
Conduits and 96 Masters now use individually authored effect combinations,
not slot-number templates. Existing IDs, ownership, artwork, acquisition,
upgrade ranks, frozen loadouts and saved rewards remain intact.

Baseline Luminosity rules remain unchanged; explicitly authored equipment and
Leader grants are now exceptions. Generated effects cannot recursively trigger
other equipment effects, produce another damage-reward drop or revive a
defeated member. The fixed first member remains the only possible Leader.
Combat and frozen-run schema 6 retire versions 3/4/5 read-only, retaining saved
account rewards. No hostile calibration or event activation is approved.

The [combat](combat.md#distinct-leader-and-equipment-mechanics-d-456-local-only),
[equipment](conduits.md#current-radiant-equipment-d-456-local-only),
[menu](menus-and-inventory.md#reference-based-desktop-menus-d-456-local-only)
and [benchmark](enemy-benchmark-calibration.md#distinct-equipment-follow-up-2026-11-15-local-only)
contracts describe the implementation and its validation limits.

## Global six-form Element-Bearer name slate (D-453, 2026-11-15)

The owner replaces D-098's comma-separated, evolution-title naming with one
shared six-form display slate for every Element-Bearer:

1. Evo.1: character name.
2. Evo.2: canonical element + character name.
3. Evo.3: canonical element + "Queen" + character name.
4. Evo.4: canonical element + "Goddess" + character name.
5. Evo.5: canonical element + "Legend" + character name.
6. Evo.6: a unique, individually authored Latin-inspired epithet + character name.

The Selena example's "Ice" is adapted to each bearer's canonical element. Evo.6
epithets are unique across the current roster. The shared `characterName`
resolver applies these names to all existing display surfaces. Preserve
`Starter.name` identities, IDs, assets, saves, lore/prose identity references,
and captured Elemental-Devourer names; this is presentation-only and requires
no migration. This supersedes D-098's prefix-comma format and existing-title
selection.

## Owner-supplied profile IDs for a new character concept (D-454, 2026-11-15)

The owner supplied six Midjourney profile IDs for one new character's art
proposal, mapped one-to-one from Evo.1 through Evo.6. Use the exact IDs and
`--profile` parameter only in the [Calyra art proposal](Future%20Plans/Calyra-art-concept.md);
do not infer the moodboard imagery, generalize this mapping to other
characters, or treat prompt creation as image generation or integration.
The current prompt draft retains the established Evo-matched `--sref`/`--sw 150`
alongside the profiles; whether profiles should supplement or replace those
references remains for owner review.

## Calyra identity and six-form art concept approval (D-455, 2026-11-15)

The owner approves the art-only Calyra identity, six display names and
glass-glazier/petal-fan visual progression in the
[Calyra proposal](Future%20Plans/Calyra-art-concept.md). The profile-plus-`--sref`
prompt arrangement remains untested; the owner plans to test it later when
Midjourney credits are available. This approval does not authorize image
generation/intake or a kit, banner, activity, acquisition path or playable
integration.

## Convergent Light rank and personal Luminosity approval (2026-11-12)

The owner approved replacing the shared Shattering Light meter with a
per-Element-Bearer Convergent Light rank and personal Luminosity:

- Saved rank defaults to 1 and caps at 20. Each rank requires five character
  levels; ranks 6 and 11 also require Evo.4 and Evo.6, respectively. Effect
  magnitudes rise 1% per rank above Rank 1.
- Rank 1–5 is Sparkling, 6–10 Glimmering and 11–20 Ultimate. Activation costs
  100 Luminosity for Sparkling and 200 for Glimmering/Ultimate.
- A damaging Normal hit grants 10 to its living attacker and a separate 1 to
  each other living same-element ally. Each surviving direct incoming hit,
  including Shield absorption, grants 10 to its recipient only.
- Flares, defeats, Defense, round starts, Conduit-generated damage and periodic
  damage do not grant Luminosity. No shared Shattering Light meter remains.
- Rank-ups use the existing level-cost schedule at the rank's level milestone
  and save the rank/payment atomically in local and online authority.
- Real 4/8/12-hit combos split one authored total; Flares do not refill
  Luminosity. Flare enhancement is automatic through evolution.
- Squad passives stack additively while their sources live. Only the fixed
  first squad member provides the Leader Skill; defeat never promotes another.
- Arrows mean **weak to**: Infernic -> Oceanic -> Botanic -> Atmospheric ->
  Infernic. Advantage is x1.5, reverse disadvantage x0.75, neutral x1.
  Tranquilitic and Chaotic deal x1.5 to each other. Keep Tranquilitic's name.
- Preserve base stats, ownership, progression, artwork and inactive schedules;
  do not silently retune enemies. Deployment of this new authority behavior
  requires explicit approval after validation.

Implementation belongs in the real client and shared authority, not a demo.
The [handoff](handoff.md) tracks implementation and publication separately.

## Compact desktop menus and personal charge presentation (2026-11-12)

The owner requests a desktop-scalable compacting pass on the actual game:
rectangular element-lit Home portraits, concise copy, smaller level-only
collection tiles, no repeated squad sidebars, viewport-fitted growth,
formation, Conduit and Market layouts, and independently collapsible header
and dock frames. Native information/configuration dialogs and pagination
retain complete mechanics and existing transaction protections.

Battle cards prioritize Health and stable-position Shields. Personal readiness
shows each member's Luminosity and rank-derived Convergent Light tier; no
shared meter or shared charge threshold is presented. Keep live status and
Shield details accessible through Battle reference.

Complete assigned work in order: compact menus, battle presentation, then the
character/combat consolidation. Prism-base naming, simplified equipped
passives/leader effects, rank-enhanced Final Flares and the approved elemental
cycle are part of the live implementation. See the core approval above and
the current validation/deployment state in the handoff.

## Publish the redesigned menus in the main game (2026-11-12)

The owner requests deployment of the connected desktop menus to the main
game on GitHub Pages. This supersedes the earlier local-only restriction.
The redesigned Home, Units, Collections and Loadouts use normal offline and
online accounts and existing transactions without a presentation flag.
Only the development test account remains gated by `?workspace=menu`;
production must ignore that query and never grant test holdings.
Keep the standalone HTML mock-up and unrelated proposals unpublished.
Push the matching release to `main` and `overhaul/radiant-foundation`,
and verify the Pages workflow and hosted client before reporting it live.
No authority behavior changes or Supabase deployment are needed.

## Requested mock-up connected to isolated real local gameplay (2026-11-12)

After explicitly requesting a single-file HTML menu mock-up, the owner asked
for all existing functionality and screens. They selected the real local game
with the redesigned UI, an isolated test account, and no hosted changes.
Use existing transactions and Radiant rather than reimplementing simplified
mock mechanics. Development-only `?workspace=menu` opts into memory-backed
test holdings/preferences. Reload resets them; real saves/authentication
must remain untouched. Online-only operations remain honestly unavailable
without online authority. This scoped request does not change the default
live-first policy or authorize deployment.

## Live Home follows the supplied reference composition (2026-11-12)

The supplied screenshot is the visual direction for the live Home route:
compact gold header with the current squad leader, large six-slot formation,
direct-action row, wide featured carousel and six-item bottom dock. The owner
selected the current Element-Bearer leader as the top-left card's content.
Preserve Last Light's real values, routes, artwork and account state; omit the
reference's sample-data toggle and fictional rank, level, energy and locked
slot values. No stamina system, login reward, extra squad restriction or
gameplay change is approved by this visual direction.

## Shared live information hierarchy and measurable readability (2026-11-11)

The owner approves a presentation-only overhaul in the actual game:
one ordered character sheet, a shared item catalog and an aligned offer grid,
driven by existing content functions. Show complete locked Flare effects and
exact targets, values, clocks and meaningful limits. Replace floating
character navigation with attached actions. Preserve all gameplay, currency,
transactions, saves, stable hooks, artwork, focus/history and Reduce motion.

Use the existing Georgia 600/700 system, 15px mobile / 16px desktop body,
14px labels, 13px captions and at least 16px stats/prices. Existing larger
type can remain if it meets its role. Require actual 4.5:1 small-text / 3:1
large-text contrast, spacing tokens, 12/16px card insets, exact wrapping
numbers and real 390x844 / 768x1024 / 1440x900 browser measurements.
This approval is not permission for a demo, parallel style system, combat
retune, invented artwork or completion claims before publication verification.

## Prioritize the live arena and squad; animate both outcomes (2026-11-11)

The owner requests a properly formatted live battle page, explicitly allowing
a very thin top bar to prioritize the arena and character stats. The live
layout now allocates viewport space around the full squad dock instead of
requiring a large fixed-height arena and header. Preserve exact information,
artwork, 44px controls and intentional narrow/short-screen scrolling.
Victory and defeat both retain animated presentation, with finite,
outcome-specific motion and a static Reduce motion equivalent. Rewards must
already be saved, and impacts must finish or be skipped, before results appear.
This authorizes presentation corrections, not a combat/economy retune or demo.

## Live-first implementation; no demos (2026-11-10)

The owner directs every game-system, character, ability and UI overhaul to be
formulated and implemented directly in Last Light's real workspace and live
game routes. Do not build a demo, preview, prototype, study flag or parallel
mock-up first unless the owner explicitly asks for one. Historical mock-up
notes remain records only; their demo files were retired. This changes the
implementation target, not gameplay contracts or release gates: preserve
authoritative account behavior, validate the real flows, and do not claim a
production release before it has actually been deployed and verified.

## Radiant is the live battle system for every activity (2026-11-09)

The owner rejected the preview-only rollout: the overhaul was always meant to
replace the live game, not ship as a demo. Every battle entry (Training,
Story, dungeons, infusions, events, War, Calamity, Gates) now starts a Radiant
encounter. That applies online (the server authority) and locally (the same
pure resolver through `LocalRadiantTransport`). The owner chose:
- Local play is live as well.
- In-flight legacy battles end, and rewards already saved per kill are kept.
- Calibration is `authored-control`.
- Team/Character shows Radiant kits, stats and attunement subtypes
  (Equinox/Corona/Aegis/Solstice/Prism).
- Conduit/Master text uses Radiant effects.
- Squads have 1–6 acquired Element-Bearers everywhere, with no captures.
- Home shows the full squad formation.
- All preview/study wording is removed.

The authority rejects the legacy `enter`/`act`/`endTurn`/`continue`/`retry`
operations and clears stored legacy runs. Radiant dispatch no longer depends on
`RADIANT_STUDY_ENABLED`; the server-only secret is still required. This
supersedes the 2026-11-09 preview deployment entry below and every earlier
"study only/not default battles" restriction.

## Deploy the Radiant preview to production (2026-11-09)

The owner explicitly approved deploying the overhaul to play and evaluate it
on their desktop. `main` now contains the overhaul branch; Supabase runs
`game-operation` v100 with `RADIANT_STUDY_ENABLED=true` and a server-only
secret; the Pages build sets `VITE_RADIANT_STUDY_UI=true`. This supersedes
earlier entries requiring a disabled authority and an isolated branch.
Radiant remains a signed-in Home preview entry, not the replacement for
ordinary battles. A signed-in hosted run, desktop performance, the economy
review and default-battle integration remain open. The rejected local UI
mock-ups stay unpublished.

## Glamorous adult vendor portrait direction (2026-11-09)

The owner revises the six proposed vendor portraits. Each host is explicitly a
woman or a man aged 18 to 25: Mirel, Edda and Nimra are women; Veylin, Torven
and Sarev are men. All six are strikingly attractive and wear glamorous
futuristic hard-light couture, with dresses for the women. Exposure stays
tasteful and non-explicit: bare shoulders, open backs, leg slits and open
collars, with no nudity, lingerie or sexualized posing. The style is refined
hand-drawn anime rather than glossy "AI-looking" rendering. This is a scoped
exception to the covered-design wording (D-104) for these six non-combatant
portraits only. Dialogue, shop behavior, the 2:3 cutout format and the approved
neutral pending tiles are unchanged; no artwork has been delivered.

## Allow neutral vendor portraits for the initial Radiant release (2026-11-09)

The owner approves the six existing named, neutral portrait-pending tiles for
the initial release. The six proposed vendor portraits remain undelivered and
may be reviewed and installed later; do not substitute another character's
art or invent image URLs. This approval does not authorize paid artwork,
production deployment, authority activation or skipping the other release
checks.

## Adapt reference hierarchy using original Last Light surfaces (2026-11-09)

The owner supplies visual references for Home, formation, collection, growth,
character and battle presentation. Use compact reviewed faces for owned
Element-Bearer grids and the squad picker, full-form actual squad members for
Home and formation, and neutral framed panels with their real elemental
accents. Keep captured creatures' own art, ownership, labels, filters,
transactions and direct Radiant controls. References do not authorize copying
another game's proprietary artwork, branding or mechanics, and do not lift
the isolated branch's coherent-release gates.

## Compare battle staging and design shop hosts (2026-11-09)

The owner requests a concrete comparison with the supplied battle reference,
original shop personalities and dialogue, and one complete copy-ready art brief
using the supplied portrait's vertical NPC format. The
[brief](../Art/ui/Combat%20Overhaul.md) records grounded staggered
formations, a focused enemy readout, six original hosts with contextual text,
six pending portrait prompts and two optional environments. The field and text
hosts are now implemented on the isolated branch; full battlefield art and
exact bearer card readouts remain. Individual grounding and vendor likenesses
still need review. This is not permission to launch, buy images or copy the
reference's art.

## Retune enemy formations without multiplying rewards (2026-11-09)

The owner requests dynamic one-to-six-enemy battles across the modes, with
solo bosses allowed to be harder. Use two-to-six enemies for ordinary staged
encounters, three-to-six in Training, and at most two for Story skirmishes so
the verified single-starter progression contract remains viable. Keep War's
authored stages and Calamity's calibrated encounters as solo bosses. Give
staged non-Calamity bosses 10% additional Health, with no Attack multiplier.
Keep existing reward totals by limiting ordinary encounters to two loot
carriers and Training to three; one solo boss is its own carrier. Record
discovery for every defeated authored enemy. See the [Radiant combat system
specification](Future%20Plans/combat-system-specification.md#dynamic-enemy-formations-2026-11-09).

## Share each enemy Gauge drop with the living squad (2026-11-09)

The owner clarifies that a drop's full value goes to its attacker and an
additional 10% of that same value goes to each other living squad member,
not 10% divided between them. Drop on qualifying direct hits and defeat while
retaining the separate pre-existing Gauge sources and pacing. Exact tenths,
individual caps, player-owned defeat attribution, independent bonus RNG,
save-first idempotent receipts and immediate post-save action availability
are part of the [current contract](Future%20Plans/combat-system-specification.md#shared-enemy-gauge-drops-2026-11-09).
Tuned drop amounts are implementation values, not final balance approval.
The branch remains isolated and the authority default-disabled.

## Keep full battle units above interactive portrait readouts (2026-11-08)

Owner explicitly confirms full-form characters still fight with enemies in
the field; portraits below are Health/stats/status/Gauge and action controls.
Implement tap Normal Attack and held/upward-drag highest-ready Flare using the
same saved operation, with no cancelled/unavailable fallback attack. Keep
Select · Actions/Defense/Flare buttons accessible without dragging, pointer/
timer lifecycle, static Reduce motion, source-facing field artwork and an
intentional narrow-screen portrait rail. Complete recovered identity-signature
VFX work without claiming final bespoke cinematic/GPU approval.
The later 2026-11-09 direct-card mouse/keyboard controls removed Select and
the per-member Actions menu; this paragraph records the earlier design.
The request to finish the whole overhaul retains its actual release gates:
no incomplete merge/default activation or mocked-DB proof presented as live.
[Contract/evidence and continuation gates](Future%20Plans/combat-system-specification.md#recovered-field-formation-and-portrait-actions-2026-11-08).

## Integrate Radiant emission without claiming final cinematic art (2026-11-08)

Continue delegated VFX work with a save-first source-aligned canvas pilot,
explicit progressive Radiant offer names/tier selection, canonical source
colors and effect-only bloom/glares. Missing legacy profiles receive explicit
pilot archetypes, not another bearer fallback. Support/generated/periodic/
neutral enemy cues remain distinct; no arena dimming/camera shake/gameplay RNG.
Preserve finite pointer-transparent effects, live speed, pause, Skip, Reduce
motion, resize/disposal and explicit failures. This is integration evidence,
not owner approval of final character cinema or device-performance readiness.
[Contract/evidence](Future%20Plans/combat-system-specification.md#saved-impact-emission-and-bloom-pilot-2026-11-08).

## Explain frozen radiant mechanics without legacy gear text (2026-11-08)

Under delegated overhaul implementation, expose exact authored Flare baseline
coefficients/targets/durations alongside saved passive/leader/signature
enhancements, Master subtype and converted Conduit primitives at frozen ranks.
Do not imply final combat damage from baseline ratios or use current menu/
legacy effect text for a frozen run. Use contained native dialogs with battle
pause/focus/Close/Escape/disposal, not oversized narrow squad-card disclosures.
Leader status follows displayed impact HP. Fix the missing selected target for
Tizu/Flora attack-adding Masters without changing their authored combat rules.
[Contract/evidence](Future%20Plans/combat-system-specification.md#complete-frozen-bearer-reference-and-master-targeting-2026-11-08).

## Render saved radiant results and route only accepted transitions (2026-11-08)

Continue the delegated overhaul with durable currency/loot receipts after
final impacts, never a second reward claim. Reuse shared reward-item art and
finite saved-victory feedback. Preserve dismissal/Settings/checkpoint totals
without celebration replay. Continue respects authored endpoints; Replay keeps
paid/loot history. Replace the field/route exit only after a saved response,
and retry an ambiguous transition with the same request. Use the native in-game
confirmation for mid-battle exit; cancellation does not mutate the account.
Keep production routing/activation separate from the in-memory preview.
[Contract/evidence](Future%20Plans/combat-system-specification.md#saved-result-receipts-and-encounter-controls-2026-11-08).

## Preserve canonical field art and honest status timing (2026-11-08)

Continue the delegated isolated overhaul using frozen canonical creature
identities and actual bearer/form portraits for Elemental War. Reuse supplied
activity scenery, shared byte revisions/facing and explicit missing-art/error
handling; never guess asset URLs or make replacement commissions for installed
art. Replay source-owned Shield layers at saved impacts. Since current events
do not report every effect expiration, label timed-effect rows as the last
completed action during playback, settling from saved state afterward rather
than showing future statuses/guessed clocks. This is an implementation boundary,
not approval to omit eventual full synchronized status presentation or final VFX.
[Contract/evidence](Future%20Plans/combat-system-specification.md#canonical-battlefield-art-and-source-owned-readouts-2026-11-08).

## Present saved radiant impacts without optimistic combat (2026-11-08)

Under the delegated overhaul, build the six-member face/charge/action surface
on validated saved sessions. Reproduce exact HP/Shield/charge readouts from
events, group authored AoE targets and retain separate repeated/generated/
periodic impacts. Skip must settle the existing saved receipt, not cancel
rewards or let late visuals overwrite new choices. Keep frozen view through
Settings; explicit Reduce motion settles finite effects. Use a labelled
conditional in-memory developer fixture for preview, never fund/load a player
account for layout checks. Generic rings are a foundation, not unique VFX completion.
[Contract/evidence](Future%20Plans/combat-system-specification.md#saved-six-member-battle-surface-and-impact-preview-2026-11-08).

## Prepare radiant squads manually without account auto-repair (2026-11-08)

Under the delegated overhaul, reuse existing named squad/Conduit configuration
operations behind the dedicated disabled preparation gate and atomic receipts.
Select one-to-six acquired released bearers explicitly, preserving leader order,
captures/fodder/raw holdings and historical libraries. Captured squads require
manual replacement; never fabricate starter ownership or erase old equipment.
Preparation changes fresh-entry menu choices, not frozen encounters.
Keep exact ambiguous request retries and post-save-only feedback receipts.
[Contract and validation](Future%20Plans/combat-system-specification.md#manual-squad-and-saved-loadout-preparation-bridge-2026-11-08).

## Recover radiant sessions from saved outcomes only (2026-11-08)

Under the delegated overhaul, isolate client transitions behind validated
committed responses and gated checkpoint reads. Keep identical request IDs and
expected revisions after ambiguous failures; never guess success or reroll.
Persist per-encounter combat/reward history with the atomic aggregate so reload
restores totals without replaying celebrations. Preserve history on Retry, reset
it on Continue, and retain Settings dismissal/frozen state. Do not silently
truncate receipts or deploy this partial controller as completed production UI.
[Contract and remaining gates](Future%20Plans/combat-system-specification.md#saved-client-sessions-and-durable-checkpoint-reads-2026-11-08).

## Measure radiant fresh entry without inventing an economy cap (2026-11-08)

Under the delegated overhaul, verify actual reducer/account payout and request
cost, including fresh partial exit, final clear and repeated identical Retry
prefixes. Separate free one-starter ownership and first-clear rewards from
conditionally developed cohorts and repeat farming. Record all access denials.
[Measured results](Future%20Plans/combat-system-specification.md#fresh-entry-economy-and-retry-measurements-2026-11-08).

No cap, forfeiture, stamina fee, nonlinear HP reward curve or artificial
presentation delay approved/implemented. Keep requested saved partial rewards
and linear lowest-HP accounting. Small same-encounter request-rate advantages
are not duplicate payouts or observed player income/minute. Final network/UI
cadence/access/economy tuning and actual Radiant DB checks remain necessary;
do not replace them with theoretical120-request throughput.

## Preserve authored loot under damage-paid radiant combat (2026-11-08)

Under the delegated overhaul, reuse existing kill roll/validation/account
contracts rather than inventing substitute material/chest/recruitment rewards.
Suppress only base enemy Prismatica after original range validation because
the trusted damage ledger already pays it. Preserve Story stage/regional
bonuses and complete existing acquisition/discovery/unlock behavior.
[Exact authority integration](Future%20Plans/combat-system-specification.md#authored-kill-rewards-and-progression-bridge-2026-11-08).

Study schema2 keeps independent kill/completion/loot RNG ledgers across Retry;
physical re-kills never repay or prematurely grant victory unlocks. Continue
uses saved unlocks/frozen loadouts and actual Training wave. Explicit exit
disposes the study while retaining its immutable receipt and banked account.
Capture UUIDs derive from stable authenticated request namespace, not new
gameplay rolls. Captured holdings/fodder and raw existing gear/progress retained.

No approval implied for final currency budget/pressure factors or fresh-entry
farming throughput. Gate remains disabled/undeployed; actual DB, final economic/
combat calibration and production UI/manual bearer-only migration still needed.

## Radiant authority integration stays gated (2026-11-08)

Wire the delegated study through the real authenticated handler, but require
explicit server-only enablement, stable secret and configured calibration.
HMAC user/request namespace owns run/seeds; missing configuration fails closed.
No player option enables experimental tuning or supplies raw combat outcomes.
Existing atomic RPC receipt contract and frozen aggregate retention continue.
[Current integration](Future%20Plans/combat-system-specification.md#gated-authenticated-authority-dispatch-2026-11-08).

This is not a decision to ship the incomplete overhaul: no flags enabled/
authority deployed. Actual Radiant DB verification and full rewards/progression/
run/UI migration remain acceptance gates. Legacy hosted smoke is not evidence
the new Radiant path is live or database-tested.

## Radiant account/run transaction boundary (2026-11-08)

Implement under the delegated overhaul mandate: derive frozen bearer squads
from saved account holdings/progress and require manual invalid/captured
replacement without raw holdings loss. Use the existing server aggregate/
receipt RPC contract for one atomic account/run/revision/response commit;
never award currency and save battle state separately.
[Current implementation](Future%20Plans/combat-system-specification.md#account-derived-runs-and-atomic-receipt-boundary-2026-11-08)
is not mounted live and DB atomicity is contract-mock-tested only.

Retry restores combat with banked per-enemy lowestHP/paid budget ledgers;
Quit/defeat retain already saved partial rewards. New entry entropy remains
server-owned; no new global farming cap or approved fresh-entry economy is
implied. Full dispatch/rewards/progression and actual DB validation remain gates.

## Radiant pressure experiment, not live tuning approval (2026-11-08)

Under the delegated testing mandate, implement an actual authored-enemy
adapter/action-driven radiant pressure study spanning44 families and245
species/forms. Preserve levels/gates/reward rules; isolate experimental stat
factors from live balance. Separate ordinary progression from acquired
Calamitic six-member testing and record explicit timeout/stalemate outcomes.
[Results and limitations](Future%20Plans/combat-system-specification.md#actual-pressured-encounters-experimental-calibration-2026-11-08).

Developed six-member614/614 and screened Calamitic108/108 sampled wins are
not approved final difficulty or population clear rates. Common late-wall
control and support-only stalemates demonstrate separate survival/clear limits.
Final factors/access distribution and authority/currency/run migration remain
unresolved release gates, not new owner-approved numerical decisions.

## Delegated ordinary Conduit conversion study (2026-11-08)

Complete the actual99-ID ordinary catalog's explicit radiant conversion while
preserving stable IDs, artwork, prices/access, owned ranks and upgrade costs.
The catalog collectively supports offense, defense, Recovery/healing, Shields,
charge, statuses and squad cooperation; each item stays understandable.
Fixed96 personal Masters remain independent. Existing ordinary ranks0-5 scale
effect magnitude by10% per rank; no rank-based extra proc probability/turn.
[Matrix contracts and validation](Future%20Plans/combat-system-specification.md#ordinary-conduit-conversion-and-frozen-gear-study-2026-11-08)
are delegated study tuning, not final measured live difficulty.

Frozen gear schema3 and a read-only eligibility adapter preserve raw account
data and return explicit errors/manual captured replacement instead of grants.
No live account/authority/UI migration or deployment; actual pressured enemy/
rarity/charge/sustain measurements remain release gates.

## Delegated released-roster radiant study (2026-11-08)

Under the owner-delegated overhaul mandate, complete32 released identities
with precise executed passives, progressive signatures and96 matching fixed
Master attunements/enhancements. Default remains Equinox; equipped Masters
must actually change subtype. Keep the nine prior starter Master payoffs.
Source-owned bounded generated packets never recursively grant bonus motes.
[Operative study table](Future%20Plans/combat-system-specification.md#released-roster-combat-study-operative-expansion-2026-11-08)
records delegated numerical values, not owner-approved measured enemy tuning.

Preserve actual binary saved ascension/Imbue investments: stats/first/second/
last flags map to stats/passive/leader/signature, without new upgrade writes.
Study schema2 rejects obsolete isolated snapshots explicitly. No live account,
captured-unit migration, ordinary-Conduit rewrite or released difficulty/VFX
claim from this stage. Hidden Sunshade six/18 Masters remain excluded.

## Delegated starter combat and portrait pilot implemented (2026-11-08)

Under the existing delegated overhaul mandate, implement the isolated four-stat
starter study with two personal charge layers/shared Eternal spending, no
random crit/forced recovery, source-owned indefinite Shields and lowest-health
currency budgets. No extra owner decision or live activation is implied.
[Current study values](Future%20Plans/combat-system-specification.md#current-implemented-starter-study-and-portrait-intake-2026-11-08)
replace obsolete operative draft interpretations; old numbered formulas remain
explicitly historical. Nine fixed starter Masters set attunement/personal
enhancement, default Equinox; Tide Master2 enhances Shield magnitude instead of
an expiry extension. These values require actual pressured calibration.

Eighteen starter face crops derive from existing art with individual source-bound
anchors, provenance and shared compact variant. Sources/full-art paths remain
unchanged; all other crops, full roster/gear and coherent authority migration
remain required before release. No new mandatory owner images established.

## Owner delegates implementation; isolated foundation (2026-11-08)

Owner selects delegated remaining design/implementation with validated staged
release and one consolidated art brief, superseding the pre-coding approval gate.
[Foundation](Future%20Plans/combat-system-specification.md#delegated-implementation-and-first-foundation-2026-11-08)
is staged on an overhaul branch, not deployed: six-member capacity paths,
isolated layered charge, matching bundled authority and8401 passing tests.
Keep incomplete combat/gear/enemy/UI conversion out of the live release.
Art intake remains provisional until complete roster/status designs settle.

## Conduit breadth, simplicity and upgrades (2026-11-08)

Owner wants the global catalog to influence all aspects of combat/team
composition, creatively but without unnecessary complexity. Higher tiers should
be stronger/do more. Confirms ordinary Conduits stay upgradeable and Masters
stay fixed. [Coverage/rarity review policy](Future%20Plans/combat-system-specification.md#global-conduit-direction-and-rarity-progression-2026-11-08)
is proposed; no new catalog counts, costs, probabilities or rank caps approved.
All effects/upgrades require exact conversion and combination benchmarks.

## Six-member squads and full integrated overhaul scope (2026-11-08)

Owner raises maximum to6, allows1-6 in all activities and wants difficulty/gear/
team-size expectations to grow, Calamity calibrated for optimized six-member
teams. Audit/rebalance every enemy activity at existing levels/gates; changes
to authored levels require separate proposals. All Conduits/Masters/loadouts
need coherent redesign. Home uses actual complete full-art squad, battle compact
portraits may slightly overlap art only. Previous alternate menu design rejected;
redefine necessary UI instead. Loadout clarification means current squad/
equipment editing; no separately named presets selected.
[Scope and validation gates](Future%20Plans/combat-system-specification.md#expanded-scope-six-bearer-progression-and-integrated-ui-2026-11-08).

## Shared face portraits per evolution (2026-11-08)

Owner selects dedicated formatted face-area portraits derived from every
existing character evolution artwork, shared wherever compact portrait art
is needed, especially battle controls. Team/showcases retain full art.
[Contract](Future%20Plans/combat-system-specification.md#owner-selected-shared-evolution-portraits-2026-11-08)
requires per-form reviewed framing and shared resolver, preserves originals/
facing/art identity and hidden/discovery gates. No art generation requested.
Exports and runtime wiring await the approved overhaul implementation phase.

## Layered Flares replace temporary empowerment (2026-11-08)

Owner clarifies two personal layers (Glowing/Lustrous), plus a shared Eternal
meter. Equivalent form4 unlocks layer2; final-form bearers alone cast Eternal.
Team meter starts/display only with a final-form squad member. Full shared
meter plus full personal layers authorizes one Eternal, consuming team charge
without draining other members' personal bars. Highest ready tier, excess charge
retained. No third personal layer, reset/refill mode or timer.
Owner retains unlimited Shield stacking, removes random crit, and delegates
per-character old-ability replacement/passive/leader folding.
[Latest contract](Future%20Plans/combat-system-specification.md#owner-revision-layered-charge-and-shared-eternal-readiness-2026-11-08)
supersedes contradictory older draft rules; exact numbers need revised review.

## Exact radiant system/starter draft: owner review pending (2026-11-08)

Owner requests continuation of the overhaul plan, not bypassing the selected
specification approval gate. [Consolidated review draft](Future%20Plans/combat-system-specification.md)
proposes four-stat scaling, Equinox/Master attunements, three starter kits/nine
Masters, hybrid charge and temporary empowerment, Shield/buff rules and Imbue
mapping. No numerical values newly approved. Final-form personal-only utility,
critical remapping, Shield stacking change and paid Imbue conversion are explicit
review questions. No runtime implementation or general UI restart.

## Masters select sub-types; Equinox default (2026-11-08)

Owner revises innate fixed profiles: every Element-Bearer defaults to Equinox;
equipped personal Master selects a stat subtype plus a unique character-specific
ability enhancement. Changing/removing it changes/restores the subtype.
[Contract and proposed wording](Future%20Plans/character-combat-refresh-audit.md#master-selected-sub-types-owner-revision-2026-11-08)
use "Attunes [character] to Aegis", not identity conversion. One existing Master
slot; no new random Types/tree. Exact stats/Master effects require review before
implementation. Four-stat Prism proposal uses Recovery, not removed Skill Power.

## Final charge, recovery and captured-team clarifications (2026-11-08)

Owner selects two-step team empowerment, personal bar reset/refill and a
four-squad-round casting deadline; subsequent activations cost more.
Removes forced next-turn recovery for all Flare tiers. Selects guaranteed base
charge plus capped random real-hit bonus motes to the attacker, no new items/
elemental advantage. Invalid legacy captured squads require manual bearer
selection; retained copies remain fodder, no auto-repair or grants.
[Confirmed contract](Future%20Plans/character-combat-refresh-audit.md#sharedpersonal-charge-reference-supplied-by-owner)
requires exact specification and starter review before implementation.

## Owner overhaul questionnaire selections (2026-11-08)

Owner selects four stats HP/Attack/Defense/Recovery, personal plus shared final
Flare charge, Normal/Defense/current-Flare controls, first-member leader effect
ending on leader defeat, equivalent Calamitic saved-form gates and bearer-only
playable squads. Permits role removal and delegates equipment/Imbue redesign
and subtype drafting. Partial currency earnings persist. Exact system and
starter kits must be approved before implementation and reviewed batches.
[Selections and unresolved reference mechanics](Future%20Plans/character-combat-refresh-audit.md#implementation-questionnaire-owner-decisions-2026-11-08)
separate described reference items/advantage/drop mechanics from selected scope.
Recovery skip and captured-save transition still require clarification.

## Corrected sub-types: fixed stat profiles replace role stat bonuses

Owner clarifies sub-types are innate stat strengths/trade-offs, not just poetic
tactical labels. Selects fixed assignment by character identity/role and
replacement of existing role stat bonuses. Tank targeting/Support healing
remain separate review decisions. [Corrected contract and profile proposals](Future%20Plans/character-combat-refresh-audit.md#corrected-sub-type-contract-innate-stat-profiles-owner-clarification)
supersede the previous cosmetic Discipline interpretation. Names/percentages/
roster mapping remain proposals. Direct advancements may share naming families.
The interrupted implementation questionnaire did not approve its defaults.

## Unique sub-types and varied radiant language requested (2026-11-07)

Owner requests character-specific sub-types in the same refresh plan and
light-themed systems/philosophy without repetitive "Light this/that" labels.
[Radiant Discipline draft](Future%20Plans/character-combat-refresh-audit.md#character-sub-types-proposed-radiant-disciplines)
provides32 released-character names/tactical meanings. Fixed identity labels,
Radiant Signature/Luminary Covenant terminology and named principles are
proposals, not approved stat perks, random Types or a new progression system.
Exact kits must make alternating-skill identities work with the single active.

## Flare tier names and live Gauge/VFX requirements (2026-11-07)

Owner selects **Glowing Flare**, **Lustrous Flare**, **Eternal Radiant Flare**
for the three signature tiers. Requires real-time visible Gauge gain during
attacks and much stronger character-specific Flare animations, enhanced shaders
and radiant VFX. [Presentation contract](Future%20Plans/character-combat-refresh-audit.md#owner-selected-live-gauge-feedback-and-enhanced-flare-vfx)
requires actual event-aligned charge, exact final state, readable portrait/status
controls, finite effects, Reduce motion, Skip and measured performance.
Passive/leader/Gauge supporting names remain proposals. No runtime rollout yet.

## Selected character refresh architecture (2026-11-07)

Owner selects Passive Ability + Leader Ability + one evolution-upgraded
signature active, with original Light/Lustre-themed system language.
Tier3 unlocks at ordinary Evo.6 without Ascension; Ascension enhances it.
Actual damage-based Prismatica uses a fixed per-enemy budget, remainder on defeat.
[Direction, candidate names and unresolved contracts](Future%20Plans/character-combat-refresh-audit.md#owner-selected-direction-2026-11-07-follow-up)
supersede the earlier two-skill recommendation. Exact kits, costs, Calamitic
gate mapping, existing Imbue/equipment investments and payout/migration behavior
need specification before implementation. No gameplay release or general UI
restart follows from this documentation update.

## Character combat refresh: audit requested, mechanics unresolved (2026-11-07)

Owner requests a detailed audit and plan using the supplied Brave Frontier
system description as a structural reference. [Proposal and open choices](Future%20Plans/character-combat-refresh-audit.md)
separate current mechanics from a standardized combat grammar, possible leader
bonus/team climax, optional Recovery and customization alternatives.
No kit/stat/Gauge/equipment/progression migration is approved by this request.
Recommended next gate is a three-starter isolated prototype, not a full-roster
release. Existing acquisition, investments and the UI hold remain unchanged.

## Farm reduction, upgrade materials and all-evolution fodder (2026-11-07)

Owner confirms another35% cut from already-reduced positive elemental dungeon,
Heaven/Abyss level/evolution specialty and Oblivion Calamity Seed-Soul drops.
Round each step separately, min1; preserve source rolls/chances and holdings.
Calamity encounters/chests, Fragment of Rise and event/Story/banner/shop/sale
rewards receive no additional cut.

Each future leveling/evolution final material recipe costs50% more, rounded up,
not exponentially compounded. Includes captured leveling and all bearer families;
currencies, weapon/Conduit/Ascension costs remain unchanged. All five evolutions
require selected protected-safe Evolution Value1/2/3/8/15 with existing source
family restrictions. No retroactive charge or automatic consumption.

To prevent first-starter progression lock, owner approves Heaven/Abyss unlock
atLv.30 and an early encounter progression starting30 while retaining late
content. Live caps stages1-4 use30/38/46/54 and one enemy each; stage5+, legacy
schedules and historical migration anchors stay unchanged. Rules18 uses the
existing frozen-loadout restart and saved-reward-retention mechanism.
See [current contract](summoning-and-economy.md#additional-farm-reduction-and-upgrade-costs-2026-11-07).
UI redesign remains paused and local mock-ups remain unpublished.

## Owner pause: UI redesign and further rollout (2026-11-07)

Owner puts UI work on hold and requests the remaining gameplay planning queue.
Preserve existing local mock-ups and shipped foundations without further
iteration, production redesign or mock-up publication. Fixing the separately
reported live Moon saved-reward presentation failure is authorized maintenance,
not resumption of the redesign. Story's existing pause and unreleased Sunshade
launch gates remain in force.

## Categorized side view and preview-first browsing (2026-11-07)

Owner requests visible side categorization so players can view an area before
deciding what to do, plus richer colors and animation. Retain the explicit
no-bottom-bar decision and cinematic Home. The local standalone mock-up adds
contextual category rails to menu families rather than restoring the old
unstructured destination rail. Play categories change the artwork/summary and
available destinations in place; choosing a destination is a separate action,
never an automatic battle entry or acquisition. Richer teal/mint light and
soft animated transitions refine the restrained hierarchy, not a return to
constant flashes. Account data, live UI and publication remain outside scope.

## Main-menu hub, no bottom navigation (2026-11-07)

Owner explicitly rejects the bottom navigation bar. Home must be the main menu:
basic overview, cinematic squad pose formation, Play, a cinematic Summon banner,
Mailbox and Player Profile. This supersedes the earlier five-button dock choice
and its section-highlighting refinement. Remove the dock from every standalone
screen, reclaim its layout space and retain Back plus a consistently placed
on-demand Menu for primary and secondary destinations. Home now presents the
existing illustrative Infernis/Tizu/Flora squad with the leader forward, overview
facts and direct requested actions. This is local mock-up work only; no live UI,
real squad/save connection, commit, push or deployment is authorized.

## Quieter, clearer local mock-up refinement (2026-11-07)

Owner rejects the animated baseline as robotic and unpolished, with too much
competing content and unclear destination placement. Retain the broadly accepted
layout but refine every screen toward a classier, modern hierarchy: restrained
colors and shapes, purposeful motion and predictable navigation. This supersedes
earlier instructions to maximize ambient flares everywhere. The new local pass
uses on-demand area menus, section-aware dock highlighting and calmer motion;
all existing mock-up destinations stay reachable. No production adoption,
commit, push or deployment is authorized. Owner visual review remains pending.

## Standalone premium mock-up, all screens (2026-11-07)

Owner authorizes "Continue with the plan" and expands the single-file design
from design system/Home to every game screen/subscreen/dialog. Choose the
five-button bottom dock, top-left Back and minimal holdings/profile HUD; no top
navigation or developer screen selector. Use original installed art, fitted
shapes, CSS lighting plus one2D particle canvas, reusable rarity-scaled reveals,
keyboard controls, Skip and reduced motion. Optional WebGL is not required.
The137-scene implementation and [review evidence](Future%20Plans/living-world-ui-audit-plan.md#standalone-all-screen-radiant-sanctuary-2026-11-07)
remain local/unpublished; production UI replacement needs a later approval.

## Moon launch and unreleased Sunshade concealment (2026-11-07)

Owner authorizes deploying Moon now with the previously specified
November30,2026 daily-reset end (8PM America/New_York). No backdated November1
launch or compensation. Sunshade must have no player-facing preview, banner,
character/Master catalog, enemy, material shop or acquisition hints until
explicit release approval. Preserve internal IDs and saved holdings; reject
new Dawnforge purchases and unreleased personal Master chest selections.
The [release contract](moon-sunshade-events.md#moon-launch-and-sunshade-concealment-2026-11-07)
supersedes earlier both-inactive/inspectable directions. Local UI mock-ups
remain unpublished; subsequent approval authorizes only the all-screen local
single-file implementation recorded above.

## Desktop no-scroll mock-up acceptance criteria (2026-11-07)

Owner requests every mock-up screen fit one desktop window without scrolling,
more detailed/prominent lighting and ergonomic readable information/controls.
The local experiment is retuned around viewport-height scenes and manual pages
for long lists, not smaller illegible text, removed entries or clipping. Tested
desktop client-area baseline1280x640; phone page flow remains. Brighter neutral
ambient/input effects keep artwork, Reduce motion and transaction isolation.
This does not authorize production UI changes, commits, pushes or deployment.

## Full local mock-up layout rebuild (2026-11-07)

Owner rejects incremental motion-only passes and requests full dynamic
compositions for all mocked screens. Radiant realm reconstructs21 screen-family
identities across136 views, with associated existing art and stronger ambient/
interaction motion. This is an approved local design experiment, not approval
to replace the production UI or publish. Preserve motion reduction, immediate
controls, account isolation and artwork; owner review remains the next gate.

## Local mock-up presentation addendum (2026-11-07)

Owner requests the animated redesign presented as an in-game experience, without
screen switches or developer tools. The default local preview uses game navigation,
Menu and Back, player-facing copy and no review overlays. Internal review controls
require explicit `?review=1`. This does not approve production replacement or
publication; all mock-up work remains local-only and disconnected from accounts.

## Local animated UI design review (2026-11-07)

**Approved scope:** owner requests CSS animated potential redesigns with easy
feedback, explicitly without push/deployment. Build an isolated local mock-up
tool using existing art. Sample values/actions are not real gameplay or saved
outcomes. Selecting a direction is not production approval; collect owner notes
before any integration. [Review workflow](Future%20Plans/living-world-ui-audit-plan.md#local-animated-design-lab-2026-11-07).

**Expanded scope:** owner says to mock up all game screens. Include current
routes, subscreens, social/account utilities, all activity entries, battle/outcomes
and shared dialogs; expose a searchable coverage catalog and synthetic states.
This extends local design review only, not production navigation or gameplay.

## Starting the shared living-world UI foundations (2026-11-07)

**Approved:** owner says "Do that now" after the recommendation to begin the
shared UI baseline, visual state ownership and motion/feedback foundations.
Implement in existing owners, not a competing stylesheet or engine/navigation
replacement. Preserve authored art, Georgia, element/rarity identity, immediate
controls/history/focus/Skip, explicit in-game Reduce motion and saved-success timing.
The [first tranche](Future%20Plans/living-world-ui-audit-plan.md#first-shared-foundation-tranche-2026-11-07)
does not declare all audit phases or visible-device performance complete.
No combat/economy/ownership/RNG changes, paid service or seasonal activation.

## Moon delivery, six-character tuning and material amounts (2026-11-07)

**Approved:** archive/install the owner's104 Moon PNGs, offline-clean appropriate
cutouts and wire existing shared surfaces. Keep scenery opaque and originals
byte-exact. Intake does not authorize activating Moon/Sunshade schedules or
granting characters. Review/tune all six Moon kits with measured non-Calamitic
evidence and concise exact descriptions; no random-tip system.

**Clarified material scope:** reduce future Seed/Bud/Bloom-style and associated
upgrade-material quantities globally by50%, including Gates of Oblivion.
Round to nearest whole unit with minimum1 for successful positive quantities.
Calamity encounter rewards remain unchanged; Calamity chest **material contents**
receive15% reduction instead. Preserve current holdings, currencies, costs,
probabilities and nonmaterial chest contents. Existing chest systems are not
deleted or renamed into enemy rewards. See the [economy](summoning-and-economy.md)
and [Calamity](calamity-mode.md) contracts for exact current endpoints.

## Reclaimed War integration and5% final-boss recruitment (2026-11-06)

**Approved:** owner authorizes implementing Neralis, Varkhel, Seravelle and
Velmira from their [complete design/kit contract](Future%20Plans/phase-2-war-designs.md),
using supplied24 portraits and neutral placeholders for undelivered abilities/
Masters/status/scenery, in the existing War pattern. Offline background removal,
installed portrait wiring and removal of verified root duplicates are approved;
archived exact source bytes/hashes remain. No Moon identity replacement.

**Approved consequential probability change:** all ten War modes recruit with
5% probability per final-boss clear (Stages1-9 zero), replacing D-414 guarantees.
Owned successful recruitment still converts to100NP; a failed roll gives no
recruitment/conversion. Atomic rewards and independent RNG remain. Existing
currency/gates/hostile definitions, Standard/seasonal summon pools and inactive
event schedules are unchanged. No auto-grants, new specialty materials or pity.

## Future Plans filing and audited budget (2026-11-06)

**Confirmed:** owner requests moving the existing UI audit, four artwork-led
War designs and other standalone unfinished information into "Future Plans,"
documenting restart locations and auditing new image counts/Midjourney cost.
[Register](Future%20Plans/README.md) is canonical. Eleven standalone documents
move with their links/generator paths; live contracts and source archives stay.
No paused work, playable integration, event launch or paid purchase is authorized.
[Count/budget audit](Future%20Plans/image-budget-audit.md) separates251 required
seasonal/War images,75 paused Story concepts,17 optional production-related
sources and8 experiments;24 reused portraits are excluded. Later unauthored
scope is unquantified. USD assumptions derive from official subscription/GPU
guidance, not promised per-image pricing or confirmed account balance.

Use this document for durable product and technical decisions. The system
specifications own detailed rules; link them here rather than duplicating them.

## Confirmed direction

All-Moon redesign and reclaimed-War scope (2026-11-06): owner now requests
reworking Maerion/Caevren/Vespera portraits and all associated prompts to
match the other Moon characters and event. All six use vivid blue-purple
lunar powers with distinct black-white/silver construction; Moonwake,
Vesperwing and event scenery match. This supersedes preserving the three
grayscale portraits and the immediately preceding matching exception.
Keep existing character names, natural features, equipment seeds, kits and
inactive event schedules.

Owner also renews reuse of24 supplied older portraits as four new War
designs, confirms four six-image sets, design/lore/kits/three-Masters/prompts
only (no playable integration), exact archival/provenance and retention of
root originals until reviewed intake. [Four proposed identities and designs](Future%20Plans/phase-2-war-designs.md)
record Neralis/Varkhel/Seravelle/Velmira, current rules and44 new image needs.
Names/numeric proposals are not yet accepted tuning or implemented characters.

Portrait/associated-art matching (2026-11-06): owner withdraws repurposing
the delivered Moon portraits into newly named War characters. Instead every
character's ability, weapon, status and Master art must match its current
portrait's materials, equipment and power geometry. Correct the protected
Maerion/Caevren/Vespera associated prompts to their black-white-silver
portraits; the redesigned Ilyss/Asteriel/Serapha retain blue-purple lunar
matching. This supersedes the prior all-Moon blue-purple object direction,
not character names, portrait prompts, kits, acquisition or launch rules.

Living-world audit request (2026-11-05): owner requests specified prompt
verification followed by a full presentation audit and extremely detailed
UI/menu implementation plan. [Evidence and phased proposals](Future%20Plans/living-world-ui-audit-plan.md)
distinguish current behavior, confirmed requirements and proposed changes.
This approves audit/planning scope, not every proposed redesign or optional
behavior. Manual battle presentation Skip, new Home social shortcuts and any
new graphics-quality setting remain separate scope decisions. Existing event
launch gates, gameplay, account writes and artwork identities are unchanged.

Living-world quality and celestial redesign (2026-11-05): owner requires
intentional elegant motion/light across screens/battles/actions, luxurious
saved rewards, professional concise information and purposeful intuitive UI.
Renderer is a foundation for imaginative silhouettes, not repeated costumes.
Owner permits necessary Sunshade aesthetic redesign: black/white primary and
secondary with deep-orange/pearlescent-pink energy. Moon Ilyss/Asteriel/Serapha
portraits become black-primary/white-accent with deep-blue/bright-purple lunar
energy and vividly colored moon phases. Other Moon portraits stay unchanged.
All Moon abilities/Masters require colorful individual celestial redesign.
Clear visual English and appropriate compatible Midjourney functions replace
jargon and contradictory grayscale-only restrictions. Gameplay/IDs/launch gates
are unchanged; no new artwork delivery or global UI completion is implied.
[Reviewable designs](moon-sunshade-character-design.md).

Remaining expansion, art-pending authorization: owner has exhausted generation
tokens and requests complete feature wiring before artwork delivery.
All twelve new bearers are6-star (three male/three female per banner), overriding
the earlier4five/2six split. Both new banners/activities remain inactive until
explicit launch approval. Reuse current Rose format:80-pull single pity,
1.1% bearer tier,98.9% material bundles, duplicate15Bloom and50% event captures
at Lv60; do not revive historical200/500 pity or creature summon awards.
Three Masters each join the existing chest-choice pool without changing drops.
[Activity/enemy/material contract](moon-sunshade-events.md).

Permanent event naming criterion: banner AND gamemode/activity names must
differ from character identities and Omnic titles, while staying recognizable
and symbolic of the event. Harbor of Unreturned Names and Beneath the Borrowed
Dawn are separate activity names, not substituted banner or character titles.

Calendar/mail/gifts/shop approval: owner approves the exact monthly attendance
and cross-month streak reward ladder and approximately geometric ordinary
material prices in the activity specification. Manual claim once New York
reset-day; monthly cumulative attendance/no catch-up, missed day breaks streak.
Free one gift SEND/account/day to an accepted friend; no sender deduction or
receiving cap. Persistent no-expiry mail with atomic individual/claim-all.
Bulk Master choices editable/no duplicates/one-save; legacy acquisitions seed
seen and future unread markers sync online. These rules require real authority
validation, not local clock eligibility or client-funded saves.

Character-linked ability art (2026-11-05): owner requests Moon Caevren onward
ability images match character design elements and makes this a future
foundation. All20 affected prompts now retain equipment, costume-detail and
power motifs alongside the effect, with object-only/reference-free icons.
Do not globally repaint installed artwork or duplicate universal actions.
[Moon pack](../Art/characters/Glow%20of%20the%20Moon's%20Light.md).

Phase2 next character step (2026-11-04): owner chooses **Moon first:
evolution titles, art inventory and prompts; keep flagged kit values unchanged**.
New title/icon/scene proposals require review; no event acquisition/stage/
enemy/material rules are invented to fill missing art counts. Sunshade package
follows separately. Existing image exports and live gameplay remain unchanged.
[Moon review pack](../Art/characters/Glow%20of%20the%20Moon's%20Light.md).

Phase2 kit-strength review (2026-11-04): owner accepts kit directions subject
to no weak buffs, then explicitly chooses **flag questionable values only;
do not change numbers yet**. Preserve owner edits to Maerion and Caevren.
Review full-stack payoff, coverage, trigger frequency, overflow, capacity and
replacement behavior, not one blanket percentage floor. Existing global role
perks/characters remain unchanged. Exact revised values require owner selection.
[Strength review and retained kits](moon-sunshade-kit-specification.md).

Phase2 review delivery and Moon lore (2026-11-04): owner requests all designs
in files so they can read them, not only in question forms. The Moon's shared
identity is the mortal celestial order **Witnesses of the Unfinished Night**.
Owner subsequently accepts the twelve documented identity directions and
requests richer clothing/design/appearance detail before continuing. That
acceptance covers the documented names, roles and order/individual lore, not
the subsequently added appearance specifications or numeric kits.
Keep complete design documents available before subsequent approval questions.
[All twelve character designs](moon-sunshade-character-design.md).

Phase2 appearance approval and Conduit scope (2026-11-04): after reviewing
the expanded file, owner approves all twelve six-form appearances and aesthetic
power details, and requests kits/Conduits next. Each character receives three
alternative personal Masters,36 total, with no additional ordinary Conduits.
New kit numbers/Master effects remain separate proposals for approval;
acquisition, prompt generation, artwork intake and playable release are not
authorized by this design approval.
[Kit and Master proposal](moon-sunshade-kit-specification.md).

Phase1 lifecycle/shop approval (2026-11-04): owner says to implement both
foundations and active Rose closure. Archive is browse-only; associated
activities close with draws November30 at8 PM New York. Finish the current
encounter, block new entry/Continue/Retry, retain rewards/pity/progress.
Event materials remain permanently purchasable. Add Event Elemental-Devourers
shop after closure, unavailable during active events/reruns. Owner approves
all six ordinary Roselius forms, unlimited repeats and Prismatica prices
10k/30k/100k/350k/1.5m/5m. Always show an unhideable warning if no associated
event Element-Bearer is owned, accurately preserving creatures' combat uses.
Timed operations require online authority; offline archive browsing remains.
[Exact contract](special-banner-lifecycle.md) supersedes original Phase1
open questions/no-activation restriction, not Moon/Sunshade release gates.

Remaining expansion organization (2026-11-04): preserve the owner's complete
Moon/Sunshade, reset/archive, login/mail/gift and QoL requirements in the
[implementation-ordered roadmap](Future%20Plans/remaining-expansion-phases.md).
Every future character follows identity-first, full evolution appearance,
advanced aesthetic powers, prompt/name fidelity, uniqueness/spectacle review
and owner questions. This is planning, not permission to implement all phases.
Owner resolves each banner to four5-stars (two male/two female) and two6-stars
(one male/one female),8 PM America/New_York daily resets and Sunday weekly
resets with DST. November31 becomes November30,2026 at reset for Rose/Moon.
Original target windows remain; no activation/backdating/rescheduling yet.
The roadmap distinguishes remaining economy/scheduling choices from approval.

Separate War names (2026-11-04): owner requires distinct Omnic titles and
Elemental War mode names for Caldrex, Solenne and Myrthen, and approves
Siege of the Unbroken Furnace, Requiem of the Silent Moon and The Orchard
Beyond Autumn respectively. Preserve their existing Omnic titles, artwork,
IDs, progression and rewards. Owner extends the same rule to the original
three and approves Lament of the Spiral Sea (Nerithe), Rise of the Buried
Citadel (Orvella), and Overture of the Broken Sky (Vaelor).
[Current names](elemental-war.md#separate-trial-and-omnic-names-2026-11-04).

Phase1 delivery/integration (2026-11-03): owner supplies all45 root images and
requests archiving, appropriate background removal and wiring. Follow-up
explicitly selects full playable integration of all three characters, kits,
nine Masters and War trials. Sources are authoritative even where appearance
differs from prompt proposals; preserve original bytes and authored powers/
shadows, record settings/hashes and inspect dark/light cleanup before install.
Story remains paused.

Global description clarification (2026-11-03): apply the concise in-game
tooltip standard to the entire roster and AI-facing guidance, not just these
three. Shared Burn/Weaken rules should not be re-explained as bespoke variants.
Preserve meaningful authored differences and selection-critical exceptions.
When shown Vaelor's existing Master-specific Skill Power scaling, owner says
that is fine; preserve it. This supersedes any blanket interpretation that
Master effects can never scale. No implicit scaling for other generated
effects and no unrelated existing-equipment rebalance.

Phase1 kit feedback (2026-11-03): owner edits the
[in-game descriptions](phase-1-war-kit-specification.md) directly; preserve
those changed values and effects. Follow-up confirms Stillness cap4,
Stillpoint's original +50% Health/+75% Defense header, ability Shield scaling
with Skill Power but no Skill Power scaling for Conduit-generated effects.
Seedtrace rolls its10% Harvest chance after either Skill or Last Flare.
Its5% Last Flare substitution requires normal Gauge eligibility, retains Gauge
and pays15% maximum Health only if survivable; otherwise uses normal Gauge.
Recovery remains. Owner permits the specified new chance effects; historical
no-new-RNG proposal language does not override them.
Global tooltip direction: concise player-facing effects, not redundant
deductions, implementation caveats or repeated explanations of shared statuses.
Burn/Weaken use shared status definitions, not bespoke character variants.
This is documentation feedback, not a request to change live combat systems.

Complete Phase1 kit drafting (2026-11-03): owner requests a new standalone
document fully specifying Caldrex/Solenne/Myrthen and their nine Masters.
Owner explicitly chooses Circle of Repose as Solenne's Stillness generator
instead of adding the unavailable Defense action. Keep the four-action
registry. Owner subsequently clarifies the deliverable must contain only
character names and what they do, then clarifies this means in-game-style
tooltips, not vague summaries. [Ability and Master descriptions](phase-1-war-kit-specification.md)
include proposed exact values, costs, durations and trigger limits, without
base-stat tables, technical contracts or testing sections.
Balance validation and implementation remain pending. No Story resumption or
reward-system change.

Character-first wardrobe (2026-11-03): owner clarifies outfits need not be
armor/prismatic armor. Design nuanced costumes, materials and evolution
progression from the character's feel/power/identity; retain the shared
renderer and existing foundational constraints. Authorizes reworking
Solenne/Myrthen six-form portraits, including Omnic, not Caldrex. White-haired
rainbow moon maiden is illustrative, not a prescribed identity change.
New proposal uses lunar silk/brocade for Solenne and seasonal botanical
duelist textiles for Myrthen, preserving hair/eyes/paint/palettes/weapons.
Supersedes earlier mandatory armor progression, not mechanical Conduit rules.

Evolution identity continuity (2026-11-03): owner requests `glow on edges`
in negatives and consistent distinctive details across Solenne/Myrthen forms.
Meaningful intentional transformations must be explained next to each prompt;
no hair/eye/paint transformations are currently intended. Preserve gradually
increasing rarity complexity and authored swirling powers. Caldrex unchanged.

Evolution-line application (2026-11-03): owner accepts current Solenne Omnic
and requests the same identity/weapon-led energy progression in her earlier
forms and Myrthen's full line, not Caldrex. Revise Solenne1-5 and Myrthen1-6
only; preserve approved Omnic Solenne, renderer, palette, reference/settings
and margins. New wording does not authorize gameplay or actual-art intake.

Persistent character motif / escalating energy (2026-11-03): owner accepts
current character direction and requires each form to visibly retain what
embodies that character. Powers grow progressively more extreme, swirling
around and enveloping the character, especially late evolutions; armor
escalation alone is insufficient. Preserve style and existing cutout constraints.
Current authorized prompt edit is Solenne Omnic only, with grand lilac
bell-resonance helices and silver-edged sound rings. Other prompts/art unchanged.

Evolution grandeur correction (2026-11-03): owner rejects perceived renderer
drift and overly literal design constraints. Infernis/Tizu are the explicit
style/progression references; ALL character evolutions become increasingly
grand, luxurious and impeccably crafted while retaining unique appearances.
Phase1 portraits restore starter Niji/settings and richly escalating
armor/weapons/powers, without modifying installed art or abandoning margins.
No claim of generated-image quality before delivery/review.

Character style clarification (2026-11-03): owner confirms that unique character
appearance does not authorize renderer/style changes. All new characters retain
the roster's compact chibi anatomy, precise anime contours, crisp cel shading,
smooth painted highlights and jewel-like colors; vary design details only.
Phase1 portraits reuse the existing Elemental War renderer verbatim.

Elemental War art clarification (2026-11-03): owner permits any character design
provided it is unique. This pass preserves Caldrex/Solenne/Myrthen names,
elements, roles and kit concepts; scope is45 prompts and documentation only.
Proposed distinct hair/clothing/graphic face paint, wingless and botanical
silhouettes replace repetitive form ladders. All Masters remain luxurious
integrated machines, not buildings or instruments. New visual details, titles
and ability/machine names are review proposals, not tuned-kit approval.
No gameplay implementation or Story resumption. [Current plan](phase-1-war-characters.md).

Story pause (2026-11-03): owner designates the D-451/D-452 Story baseline as a
major benchmark to return to later. Preserve approvals and unresolved drafts;
do not continue Story implementation/drafting or future-art intake until
explicitly resumed. [Resume checkpoint](handoff.md#story-paused-major-future-benchmark-2026-11-03).

D-452 (2026-11-03): owner approves six revised unsigned papers as Rise's private
reflections before breaking cores; Chapter3 shows her writing a familiar line.
Approves reassuring Let note without worthiness, exact memory sequence making
world erasure unmistakable, nonverbal Rise imagery and uncertain party
interpretation. Core repair realigns surviving fragments/channels and rekindles
existing elemental energy. Approves3x3 rotation puzzle, optional solution hint
without reward penalty, Reset board and remembered unfinished rotations.
Approves one-time optional rewritten-Chapter1 replay for existing players,
preserving holdings/loadouts/non-Story access/earned Codex/permanent reward
history, no repeat historical first-clear payouts, no restart during active
Story run. Future275 stages award875 NP:2 per stage +25 per11 regional finals
+50 Chapter3 finale; Prismatica200/250/300 first-clear by part,150 replay.
Chapter1 rewards unchanged. **Record approvals and stop before implementation.**
See [approved script and detailed safeguards](Future%20Plans/chapters-2-3-design.md).

D-317 clarification (2026-10-15): the owner means a mechanic symbol **within
an ability-icon picture frame**, not a literal trophy. All27 native prompts
now use a front-facing square beveled rim and opaque recessed inset, with
subdued character-palette framing and a dominant centered symbol. No trophy,
award crest, pedestal or plinth. This supersedes the trophy-backing wording
in the original record below; filenames, symbol identities and runtime remain
unchanged. [Current prompts](../Art/ui/Native%20Identity%20Status%20Icons.md).

| ID | Decision | Basis |
| --- | --- | --- |
| D-451 | Author interview confirms much vaguer unsigned papers, authorship unknown until Chapter3; cryptic Let note; real Let soul fragment whose identity the party does not know; new black/ominous Rise machines guarding where they believe her soul is; connected Brink/Gates with independent activity rules. Approves region/enemy foundations and provisional125/75/75 stages, Lv55-85/85-100/100-120. Chapter3 memories/emotions expose Let's plan; Rise's incomplete fragment shares feelings/images, only partial knowledge, asks the party to seek her while keeping their emotions. Design a mandatory separately saved rotate/connect Rebuild Core puzzle and OPTIONAL rewritten-Chapter1 restart preserving historical first-clear payouts. Revised rewards and all exact dialogue/puzzle/restart details need review. Explicit scope: revised design only, no gameplay implementation or account reset now. | Owner interview answers. [Updated design and scenes](Future%20Plans/chapters-2-3-design.md). |
| D-450 | Chapter1 is Search the Six Beacons of Emotion, current120 stages. Rise destroyed beacon cores; Devourer bosses guard them to slow the search for Let's soul. Her protective/time-buying motive remains cryptic. End Chapter1 with restored beacons; move machine/note/wisp to Chapter2 opening, reveal Let's plan in Chapter3, confront him in Chapter6. Owner approves seven Codex records derived from0/20/40/60/80/100/120 clears, retroactive and optional, with no grants/writes/spoiler leakage. Chapters2-3, separate pursuit, cryptic papers and75 art prompts are proposals only; no new playable chapters or creator designs. | Owner answers and explicit Codex milestone approval. [Design](Future%20Plans/chapters-2-3-design.md). |
| D-449 | Polish Team Loadouts and character Conduit configuration controls. Replace dense slot paragraphs with responsive artwork/name cards, put the new-loadout editor first, and provide a genuine desktop list scroll surface. Configuration cards distinguish empty/saved/matching states, align actions and expose saved equipment through a native disclosure that survives refresh. Preserve atomic saves, confirmations and post-save-only shared feedback; no schema or authority changes. | Owner UI feedback and both screenshots. [Contract](menus-and-inventory.md#loadout-and-configuration-presentation-d-449). |
| D-448 | Owner delivered all nine Calamitic Master PNGs and requests background removal, relocation and wiring. Archive byte-identical sources, review per-source connected keys/enclosed gaps, preserve pale mechanical reflections and crimson details, export transparent256px icons plus AVIF, and refresh shared Master revisions. All57 Masters now have installed artwork across equipment/choices/Inventory/Collections/rewards. No effects, ownership, chest behavior, RNG or saves changed. | Owner delivery and request. [Workflow](art-workflow.md#delivered-calamitic-masters-d-448). |
| D-447 | Phase 1.1: unlimited named Team loadouts, each 1–3 ordered owned squad members plus their currently equipped ordinary Conduits/Masters only. Other characters and all named presets stay untouched. Each owned Element-Bearer/captured Elemental-Devourer has three named, explicitly saved/equipped Conduit configurations. Use current Team styling; save/equip feedback sparkles only after success, with static reduced-motion status. Missing captured members make retained team templates explicitly unavailable; sale/consumption removes only that copy's personal configurations. All restores validate and persist atomically, preserving frozen battles. | Owner request and clarification answers; preset/stale-copy behavior follows existing protections and explicit restore semantics. [Contract](menus-and-inventory.md#named-squad-loadouts-and-conduit-configurations-d-447). |
| D-446 | Owner: Oblivion starts at enemy Lv140 and ends at180. Preserve its25 floors, rounded linear progression, boss cadence, gates, rewards and frozen runs. Fix first-enemy art: reviewed Shardling Acolyte cleanup removes detached background artifacts, preserves the archived source and refreshes PNG/AVIF plus shared Oblivion cache revisions. | Owner request |
| D-445 | Owner: align ability cards for every character, clarify the three Calamitic kits and rename Kaelith's Fault debuff to Fractalized Incision. Shared card copy stretches from the same leading edge regardless of length, with full summaries and a text-only layout when no icon exists. Display labels, logs, Master effects and current prompts use the new debuff name; internal state/assets, ability names and mechanics remain unchanged. | Owner request |
| D-444 | Owner: expand Gates of Oblivion into its available activity area; omit the unused Location-picker column. All Master Conduits must unmistakably be massive, luxurious, lustrous machines like the original Omnic Machines batch, not buildings/cathedrals or enlarged household objects. The nine Calamitic Masters are renamed and re-prompted as integrated reactors/drives/turbines/harvesters/accelerators with visible workings, vibrant character palettes and pearlescent craftsmanship. Stable IDs, ownership and effects remain unchanged; images remain pending delivery. | Owner request |
| D-443 | Owner: no elongated oval buttons; EX+ tier and similar buttons use the usual design. All Legendary, Omnic and Master Conduit art follows one foundation: cosmic, ornate, resplendent machinery created by Let and Rise together, mechanical masterpieces that shimmer and shine in the light while staying true to the bearer's thematic colors and element; nine Calamitic Master prompts reworked. Element Resonance changes to 2 same-element = +15% Health, 3 = +25% Health and +5% Skill Power (combat rules 16 restart). Calamitic recruitments show their first evolution form on the field and reward menu. | Owner request |
| D-442 | Owner delivered a cosmic Grand Master Chest replacement and requested three Masters per Calamitic character. `tools/intake_master_chest_refresh.py` archives the original (`Art/source/master-conduits/refresh`) and previous runtime (`previous-runtime`), removes the green key and connected green shadow with reviewed settings and replaces `grand-master-chest.png`; the historical 50-asset intake now targets the archived previous runtime. Nine Calamitic Masters (Ozriel/Ilvaris/Kaelith ×3) join the Master Chest pool as Omnic (Master), bringing the total to 57. Their effects are a developer proposal open to owner tuning; nine compact D-440/D-441-standard object-only prompts live in `Art/conduits/Calamitic Master Conduits.md`, and their art shows a neutral pending tile until delivery. No RNG, reward amounts or save format changed. | Owner delivery and request | Owner delivered all 65 Phase 0 Calamity images and approved the D-440 compact prompts as the standard foundation for future characters, each still uniquely designed. `tools/intake_calamity_phase0_art.py` archives originals under `Art/source/calamity-phase0`, cleans keyed backgrounds with reviewed per-asset settings (`Art/provenance/calamity-phase0-settings.json`: edge crop, border-key fallback, connected green-shadow removal and green-dominance chroma keying for very dark backgrounds) and installs portraits, ability/status icons, Conduits, materials, the Rise-blessed emblem, Oblivion enemies, banner and arena. Runtime wiring replaces the neutral pending states; Hymn of Broken Glass has no delivered icon and stays text-only. No mechanics, rewards, RNG or saves changed. | Owner delivery and request |
| D-440 | Owner: prompts were too long. The Calamitic generator now emits compact prompts (positive text capped at 230 words, about 140 on average, down from about 360): framing and margin first, then design, short renderer anchors, a one-line palette, the required background phrases and a concise `--no` list. The long palette-lock clause is replaced by `palette only ...`, with excluded colours kept in `--no`. Future generators should prefer the same brevity. | Owner feedback 2026-11-01. |
| D-439 | Global Midjourney quality rules from owner generation feedback: `tools/prompt_quality.py` owns shared clauses. Portraits lead with zoomed-out small-centered framing, request sharp clean lineart, describe armor decisively as flat polished beveled plates (never pearls/orbs/lumpy rock), attach wings/halos/powers to the subject with nothing behind it, and exclude blur/smudge/aura/backsplash/rock-armor. Icons use an object-only renderer (no chibi figure wording) and exclude people/figures/chibi/angels. Applied to the pending Calamitic and Gates of Oblivion packs; every future generator must import these clauses. | Owner feedback 2026-11-01. |
| D-438 | Displayed evolution number always equals rarity rank (Common 1 through Omnic 6, Calamitic 7); Calamitic forms display Evo 2-7. Presentation only; saved evolution values, costs, caps, growth and server rules unchanged. | Owner rule 2026-11-01. |
| D-437 | Phase 1 approved at outline level: new 6-star Elemental War Element-Bearers Caldrex (Infernic Tank), Solenne (Tranquilitic Tank) and Myrthen (Botanic Attacker), three Master Conduits each, own War trials. Intrinsic role perks for every Element-Bearer by role, Calamitic included: Tank +50% Defense and 1.25 target weight in the existing enemy roll (taunts/Calamity patterns still override); Attacker +100% Direct Damage and +50% Skill Power; Support +50% Health, +25% Skill Power and each Skill/Last Flare heals all squad members 4% max Health. Element Resonance replaces kit kinship: 2 same-element Element-Bearers give every squad member +25% Skill Power, 3 give +75%; Devourers do not count. Tizu stays Tank. Rerun benchmarks; if far too strong apply a small shared enemy retune. Order: role perks/Resonance, characters, Conduits, art. | Owner answers 2026-11-01. [Plan](phase-1-war-characters.md). Exact kit numbers pending draft. |
| D-436 | Machine's Master Chest replacement prompt becomes a cosmic living machine: midnight starfield enamel, pearlescent armor plates, mechanical legs and rainbow mechanisms unfurling from its seams. Prompt only; installed chest art unchanged until reviewed delivery. Supersedes the D-408 prompt. | Owner request 2026-11-01. [Prompt](../Art/conduits/Master%20Conduits.md). |
| D-435 | Phase 0 "Everything Calamity" design approved. Section 1 implemented: Calamitic character rarity/caps, registered materials, atomic 10% saved-victory acquisition, and fixed Heaven/Abyss chest materials. Level/evolution quantities are an implemented developer proposal pending owner review. Native kits and presentation are implemented separately. Gates of Oblivion, Ascension/Shards, new Conduits and delivered art remain pending; no new balance grants or migrations. | Owner phase brief plus four answered question rounds on 2026-11-01. Open: review the provisional Calamitic leveling/evolution cost amounts before treating them as owner-approved tuning. [Contract](calamitic-characters.md). |
| D-434 | Amplification shield rework: every Shield (Skill, Last Flare, native passive and Conduit-generated) lasts until broken; no phase/turn expiry. Skill and Last Flare Shields stack additively on repeat casts (each cast adds a new layer) with no cap. Conduit/passive Shields keep their existing size/refresh rules but never expire; enemy barrier refresh unchanged. Ward Stitch Spool loses its now-meaningless +1 Enemy Turn clause. Absorption order, Burn bypass, pierce, first-hit reduction, Tide/absorption triggers, RNG, rewards and saves unchanged; old run snapshots drop stored timers on the next phase. | Owner request "all shields generated from Skills including Last Flare last until broken; may be cast repeatedly to stack", then explicitly chose no cap and "Literally ANY SHIELD should last until broken" after seeing the Calamity benchmark (more starter wins; some EX+2/EX+3 runs now stall with an unkillable squad vs a self-sustaining boss). [Contract](combat.md#shields-last-until-broken-d-434). |
| D-433 | Rework the live game UI into the approved bubble style as a final presentation layer (`src/presentation/bubble-ui.css`/`.ts`, installed last in `main.ts`): no persistent dock/top bar, Home orbit of 9 bubbles plus Continue-story card and squad rail, Help/Collections/Settings/Profile top-right glass circles, Back falls back to Home, Team orbit, grouped Play board, inner panel scrolling, centered gel button labels, restyled opening screens/dialogs, mock-up cinematics alongside the retained portrait upgrade aura. Battle receives bubble chrome only (`bubble-battle.css` gated by `body.bubble-battle`); field art scale/format/placement unchanged; victory sheet hides the View battlefield toggle and gains rays/sparks and a count-up that always lands on exact saved amounts. No IDs/hooks, rules, rewards, RNG, saves or copy changed; reduced motion honored. | Owner explicitly requests the live rework after approving D-432 and answered layout questions (navigation, Team/Play layouts, scrolling, battle chrome-only, cinematics). Follow-up polish: 6 Home bubbles (no Story/Events/Profile), Play opens the sidebar, palette-matched celebrations (Calamitic black/white/crimson lightning chest), EQUIPPED banner (icon ribbon removed), fixed close buttons. Bug-fix round: Inventory tabs/uniform tiles, uniform 56px rewards, Element-Bearer-only Character Archive, visible Calamity silhouettes, unique enemy lore, info-only Battle status menu (no actions/Pass; Restart only on results), animation perf pass and UI copy audit. [Contract](menus-and-inventory.md#live-bubble-ui-overhaul-d-433). |
| D-432 | Create a standalone interactive bubble-focused UI concept covering the game's major screens and supporting flows, using the supplied HTML/screenshot, existing artwork, no persistent top navigation, CSS sparkles/motion and current-leader elemental accents. Live game wording/rules run against a private in-memory example account, with equal ambient, entrance, click and celebration effects on every screen; no live game UI/account/save changes. | Owner explicitly requests a simple CSS mock-up preview for all screens. Preview approval is not approval to replace production UI. [Scope and validation](menus-and-inventory.md#standalone-bubble-ui-mock-up-d-432). |
| D-431 | Double only Element-Bearer material costs for level destinations61-105 and final two evolutions, including applicable native specialties; Rose remains specialty-free. Keep early/captured costs, Prismatica, fodder rules, caps, balances and existing progress; no retroactive charges. | Owner permits cost changes, requests coordinated proposal, then explicitly approves later-only doubling with exact full-progression totals and reduced future buying power disclosed. [Contract](units-and-progression.md#later-element-bearer-material-costs-d-431). |
| D-430 | Dungeon/Rose material finals10-12/7-8/6-7/4-5/3-4/2-3 with existing unlocks and1-2 starts; Soar/Delve evolution7-8 and leveling8-10. Preserve fixed9 Calamity evolution and other chest rows/currencies. | Owner selects modest staircase with adjacent-stage plateaus after exact upgrade totals show strict+1-per-stage would trivialize farming, then approves coordinated plan. [Contract](dungeons-and-captures.md#modest-material-staircase-d-430). |
| D-429 | Reduce only Soar/Delve evolution specialties to rounded linear1-2->7-8 over15 stages; leveling stays1-2->11-23. Matching Calamity evolution rows become fixed9 per selected50% roll, with other rewards unchanged. No migrations or retroactive balance changes. | Owner selects evolution-only base/chest scope, nearest-integer75% with floor9, then explicitly confirms fixed9 after inspection shows the old5-10 range would otherwise reduce to4-8. Floor overrides reduction, not a literal25% decrease. [Contract](dungeons-and-captures.md#reduced-soardelve-evolution-specialties-d-429). |
| D-428 | Raise ordinary per-enemy Prismatica using independently rounded linear endpoints by stage (Training by level), removing only Prismatica boss multipliers. Final ranges: dungeon/Training/Sanctuary300-600; Soar/Delve/Machines500-1,000; Roses/Story750-1,500; Treasury30,000-60,000; War30,000-45,000, preserving each opening. Keep all non-Prismatica rewards, EX+, Story clear awards/one-time bonuses, costs and balances. Story remains120 stages. | Owner requests more aggressive growth, approves the proposed endpoint table and smooth growth without boss boosts, and explicitly corrects the Story endpoint to the current Stage120. [Exact contract](summoning-and-economy.md#smooth-prismatica-growth-across-activities-d-428). |
| D-427 | Apply the same low rounded linear material curve as D-426 to Passion of Crimson Roses: each tier starts1-2 at its preserved unlock (first five Stage1, Soul Stage10), ending Seed8-9/Bud5-6/Bloom4-5/Crest2-3/Heart2/Soul1-2 at35. No material boss bonus. Preserve Rose Prismatica including final5x, enemy progression, captures, summons, sales, holdings and EX+. | Owner requests exact same scaling for Rose materials, then explicitly selects preserved Rose unlocks and material-only changes. [Contract](crimson-roses.md#linear-rose-materials-d-427). |
| D-426 | Replace D-425's dungeon taper/final spike with rounded linear per-rarity growth from1-2 on existing unlock stages to Seed8-9/Bloom5-6/Shard4-5/Crest2-3/Heart2/Soul1-2 at35. Dungeon Prismatica grows linearly5-10->15-30 by stage. Remove all Elemental Dungeon final-boss reward multipliers. Keep enemy progression, guaranteed rates, holdings, Soar/Delve, other modes and EX+ unchanged. | Owner explicitly requests linear rewards, lower1-2 starts and no5x; confirms low endpoints and linear Prismatica. [Contract](dungeons-and-captures.md#linear-elemental-dungeon-rewards-d-426). |
| D-425 | Reduce Elemental Dungeon material ranges progressively by10% at Stage1 to70% at35, rounding endpoints/minimum1 after the existing final base boost. Shorten Soar/Delve25->15, retaining the normalized Lv.50-120 curve. Both used specialties drop from Stage1 with linear inclusive ranges1-2->11-23 and no extra final material multiplier; weapon drops stop, old holdings remain. Preserve currencies, captures, EX+ and all unrelated modes. Walletv10 migrates unlocks once/read-only and preserves retained copy provenance/skills. | Owner requests less plentiful materials and approves material-only scope and the smooth15-stage endpoint curve. [Contract and compatibility](dungeons-and-captures.md#material-reward-rebalance-and15-stage-infusion-d-425). |
| D-424 | Stretch evolution into the available desktop content height, with aligned stat/payment panels and a flexible scrolling copy grid. Reserve adequate submenu width so labels do not split mid-word. Retain the sidebar, visible controls, readable constrained-screen fallback, feedback and all mechanics. | Owner identifies unused screen space and squashed buttons after D-423. [Layout/validation](menus-and-inventory.md#available-height-evolution-workspace-d-424). |
| D-423 | Retain the evolution screen's left-hand character/squad/collection bar. Replace one-copy pagination with an aesthetic responsive scrollable grid, keeping costs, Evolve and selection guidance outside its scroll region. Preserve exact values/protections and shared finite rarity selection feedback. Supersedes D-422's hidden-sidebar/pagination policy, not its compact workspace or unchanged transactions. | Owner likes the workspace but requests the left-hand bar and a proper scrollable Devourer grid. [Current layout/validation](menus-and-inventory.md#evolution-sidebar-and-scrollable-copy-grid-d-423). |
| D-422 | Correct the still-overflowing evolution screen using a focused full-width workspace and compact desktop chrome/resources. Replace nested copy-list scrolling with Previous/Next pages retaining all explicit selections and protections. Validate the complete shell and later evolutions; keep readable page scrolling only for genuinely constrained viewports. No progression, save, animation or unrelated modal changes. Supersedes D-421's scrolling-copy-list policy; hidden sidebar and pagination subsequently superseded by D-423. | Owner reports evolution still needs scrolling after D-421. [Full-shell layout/validation](menus-and-inventory.md#evolution-workspace-fit-and-paged-copies-d-422). |
| D-421 | Rework only growth UI: expand Max Level horizontally with costs beside exact stats and confirmation; use responsive side-by-side saved level/evolution results without changing reveal animations. Group evolution resources, action and exact-value Devourer selection together beside the stat/form preview, payment first on narrow screens. Original bounded scrolling for long copy lists is superseded by D-422; never clip data or globally enlarge unrelated modals. | Owner identifies unnecessary leveling dialog scrollbars and evolution resources/selection separated by an excessively tall stat column. [Layout/validation](menus-and-inventory.md#connected-growth-layouts-d-421). |
| D-420 | Show new Elemental War recruitment rewards at the same prominent contained art scale as chest rewards, retaining compact currencies/duplicate conversions. Unowned Master Conduits in Collections must display transparent artwork silhouettes, not opaque filtered rectangles; owned artwork and elemental styling remain unchanged. | Owner requests larger recruitment reward images and standard unowned Collection silhouettes. [War](elemental-war.md#prominent-saved-recruitment-art-d-420) / [Collections](archives-and-elements.md#master-silhouettes-retain-artwork-transparency-d-420). |
| D-419 | Preserve each banner's own independent80-pull progress on natural duplicate5-star and6-star results: duplicates advance the counter, new recruits reset it. Keep unowned50/50-tier guarantee/fallback and duplicate conversion unchanged. When all characters on that banner are owned, the guaranteed duplicate restarts its cycle. Apply identically to online/offline single and ten-pulls; no load writes or retrospective counter reconstruction. | Owner explicitly confirms both duplicate tiers, separate per-banner pity, and cycle restart after an all-owned guaranteed duplicate. [Contract](summoning-and-economy.md#duplicate-safe-per-banner-pity-d-419). |
| D-418 | Add multi-select selling to the captured Elemental-Devourer collection, with per-copy payout choices, exact totals/review and one confirmed all-or-nothing transaction shared online/offline. Retain locked/squad/Conduit protection, authored prices and single-sale behavior. Include rarity selection effects and post-save receipt animation. Make polished applicable animation/shimmer/impact/sparkle feedback a standing future UI/game acceptance requirement with explicit Reduce motion, cleanup and save-first semantics. | Owner requests multi-select sale and durable animation policy; explicitly chooses payout selection individually for each copy rather than per-mode defaults. |
| D-417 | Standardize rarity UI/effects: Common bronze, Uncommon silver, Rare gold, Epic violet/amethyst, Legendary orange, Omnic white with rainbow sparkles, Calamitic black/white/crimson pulsing sheen. Add finite local shimmer/ring/sparkle feedback to saved Conduit equips, accepted item choices, victory rewards, summon/chest reveals and existing upgrade celebrations. Preserve artwork, elemental identity, summon star-tier anticipation, transactions and mechanics; respect explicit in-game Reduce motion (D-187), Skip/dismissal/focus and disposal. | Owner requests mock-up-inspired feedback across these surfaces and explicitly confirms Epic violet, presentation-only scope and all listed coverage. |
| D-416 | Polish only Calamity chest View Loot dialogs across activity/Inventory: shared font, compact outer title, named chest/tier hero, guarantee/random sections, semantic tables, exact grouped quantities and restrained leader-accent trims. Use horizontal desktop panels/responsive stacking, bounded natural height and sticky Close for long pools; retain necessary scrolling. No mechanics, accounts, opening animations or other-screen theme changes. | Owner identifies janky loot preview, requests unified type/headers/accent trim and explicitly defers applying the theme elsewhere until review. |
| D-415 | Review all138 Conduit/Master descriptions against actual behavior; simplify complex triggers, canonicalize bracketed keywords and Health, and share formatting with Master choices. All character-kit damage can crit, including Burn, traps, counters and follow-ups; Conduit-generated damage retains its existing rules. Classify Thorn Traps by explicit empowerment, preserving genuine empowerment on refresh. Correct Cinder to20% per allied damaging Skill capped60%, and Rosegarden to Crimson Skyfall/Skill2; preserve all other effects, upgrade percentage positions, enemy curves and accounts. Rules13 requires coordinated client/authority publication and historical-run refresh; older capability measurements are not current revalidation. | Owner requests comprehensive readable descriptions and confirms all-kit critical scope; explicitly selects written behavior for Cinder and Rosegarden after the mismatches are surfaced. |
| D-414 | Every Elemental War stage10 clear guarantees that trial's Element-Bearer at Lv.0/Evo.1; owned results retain100 Null-Prismatica conversion. Stages1-9, currencies, unlocks and atomic reward writes are unchanged; no retroactive grants. | Owner explicitly requests100% character drops from each final stage. |
| D-413 | Withdraw D-411's global full-screen/paged overlays. Restore previous small modals, mission/results screens and all opening/level/evolution/summon presentations. Redesign only Master chest selection: wider bounded desktop panel, fixed header/bearer/actions and scrollable three-column choices, responsive on phones. | Owner clarifies most screens were already good and explicitly selects only Master chest selection, not its animation, with bounded scrolling rather than paging. |
| D-412 | Give Causality50 efficiency points plus2 per upgrade, retaining other effects and caps. Keep Soar/Delve, Rose and elemental materials in their own activities/EX chests. Every capturable mode's chest gives1/2/3 of its own highest form at60. All banners use one80-pull guarantee, unowned5/6 tiers50/50, natural5/6 resets, other-tier fallback, usual all-owned duplicates. Retain legacy saves/receipts without load writes or retroactive replacement. | Owner requests corrections and confirms pity resets/fallback; clarifies unique Soar/Delve/Rose materials stay in those activities, not removed. |
| D-411 | Historical full-screen/paged overlay rollout; withdrawn by D-413. | Owner subsequently narrows the scope to Master chest selection only. |
| D-410 | Permit normal Roselius captures at every authored enemy level/stage, including Lv.121-140 and the final boss. Retain separate50% odds; copies join at60 with defeated form/stage/skills. Remove source-level rejection from rewards and saved-copy validation and update all loot/activity copy. Preserve other eligibility, RNG order, atomic rewards and chest/banner provenance rules. No retroactive grants or load writes. | Owner explicitly rejects the120 source ceiling and states that drops at any level should instead become level60 copies. Supersedes D-408's Rose ceiling. |
| D-409 | Remove redundant explanatory exclusions/comparisons from Conduit descriptions, retaining meaningful limits and unchanged mechanics. Master Chests come from the normal final Machines boss at50% and exactly two from Machines EX+3 only. Soar/Delve/Roses Calamity chests additionally guarantee1/2/3 Omnic Roselius copies by tier, each Lv.60 with distinct UUID and validated chest provenance. Preserve existing holdings, other contents/RNG, atomic opening and historical receipts. | Owner points to redundant Skill Power exclusion text and requests an all-Conduit audit. Clarification explicitly retains the final ATM boss plus two from ATM EX+3, and confirms1/2/3 copies for all three specified activities at the current60 cap. |
| D-408 | Audit intended enemy-copy drops without expanding eligibility; show exact-form50% capture rows and explain the existing Rose Lv.120 source ceiling. Enemy loot contains direct drops only, excluding mission first-clear bonuses, sales and chest-opening contents. Explain alternative Null-Prismatica amounts from one outcome. Compact the Master reveal, replace planetary copy with Let/Rise collaboration flavor and provide a luxurious white/gold rainbow-prismatic replacement chest prompt; installed artwork remains until reviewed delivery. | Owner reports missing Rose/enemy copies, requests direct-enemy-only tables and clearer roll wording, identifies elongated opening layout, and specifies new chest art/flavor. Audit found no capture regression; existing restrictions are preserved. |
| D-407 | Make Inventory icons/cards compact and readable with80px artwork beside content and44px controls, replacing stretched subgrid towers. Put personal Masters alongside ordinary Conduits and every chest in Resources & Items. Preserve element themes, exact counts, Details/Open behavior, filters/history and all saves/rewards; Conduits filter includes Masters while Master-only remains. | Owner supplies the tall narrow Master/chest card screenshot and explicitly requests compact attractive icons, Masters with other Conduits, and all chests with resources/items. |
| D-406 | Render destination changes immediately without loading curtains, fade delays, artwork decode waits or minimum loading times. Only real setup pending after300ms shows a small corner status; preserve deduplication, input locks during setup, error propagation, heading focus and separate battle entrance locks. Supersedes D-046/D-281/D-328 navigation delays. | Owner requests instant button-driven page swaps and no loading screens unless absolutely necessary. The delayed non-screen status is implementation feedback for real waits, not an artificial pause. |
| D-405 | Rename Cosmic Grand Master Chest to Machine's Master Chest, show its actual PNG on drop/receipt, substantially enlarge Master/Calamity chest reward artwork and reserve wider drop spacing. Remove planetary-lock reveal copy and give Inventory a separate visible Open button instead of clickable artwork. Preserve all stable IDs, odds, saved rewards and existing choice/confirmation rules. | Owner explicitly requests the new name, PNG drop art, much larger Calamitic/endgame reward chests, removal of planetary-lock text and an Open button. |
| D-404 | Rebuild the exhaustive character-capability reference without Calamitic Conduits, retaining personal Masters and current Machines acquisition rates. Make it the canonical paper-performance reference, paired with modeled ordinary progression distributions and actual native-encounter calibration across every activity. Preserve levels/gates/rewards; tune shared hostile endurance/burst and Calamity around practical non-Calamitic preparation, requiring optimized synergy for EX+3. Keep early solo-starter access, distinguish conditional recruited trios/captures from guaranteed ownership, and never label modeled benchmarks as observed player averages. Rules11 restarts old encounters with frozen loadouts/saved rewards retained. | Owner requests exclusion, global documentation authority and all-enemy/Calamity scaling; explicitly confirms all activities, modeled average progression rather than ceiling teams, personal Masters, practical endgame/optimized EX+3, and unchanged authored levels/gates/rewards. Numeric factors are implementation calibration, not separately owner-selected values. |
| D-403 | Identify Omnic Conduits everywhere with bold canonical element names, element-colored labels, gradients and borders, retaining separate Omnic rarity styling. Include personal Masters using their named bearer's element. Preserve other rarities, artwork, meters, controls and all mechanics/saves. | Owner requests elemental Omnic styling and explicitly chooses every surface, element-colored labels/gradients/borders and separate rarity treatment. |
| D-402 | Machines rarity chances grow linearly from5% at each rarity's first eligible stage to Rare35%, Legendary20%, Omnic15% at35. Rare/Legendary start1, Omnic26. Final stage35 boss Master Chest50%. Keep independent rarity/chest rolls, multiple simultaneous Conduits, unowned/focus rules, baseline tables, banner bonus and Calamity contents. | Owner requests a50-50 final Machines boss Master Chest and linear rarity growth with the stated endpoints, explicitly allowing multiple Conduits per kill. |
| D-401 | Run a read-only capability audit of all16 Element-Bearers at levels0/20/40/60/80/100/105: solo/duo/trio configurations, legal progression and separate developed-account ceilings, acquisition/work, damage per action/round, effective healing, shielding and defensive capacity. Use a zero-Defense measuring target, not enemy/boss matchups. Flag suspected outliers without changing balance. | Owner requests character/team/build capabilities every20-ish levels through105 and explicitly excludes enemies; confirms checkpoints, raw/sustained round-based output, and a detailed saved report with concise highlights. |
| D-400 | Set the Cosmic Grand Master Chest enemy-drop chance to5%. Increase Machines Legendary/Omnic chances by two percentage points to5.5%/3%, keeping Rare8%, stage26 Omnic gate, banner bonuses and Calamity contents unchanged. Enemy loot tables and stage pools show baseline rates/entries, ignoring ownership/focus; actual rewards retain both rules. | Owner confirms percentage-point increases for Machines only, Master Chest5% wherever its enemy-drop rule applies, and baseline tables ignoring ownership as well as focus. |
| D-399 | Restore the shared battle screen from before the D-392 reference screenshot redesign: original formations, allied field HP/Gauge/status readouts, header/toolbar and feedback footer; remove bottom Stats/cards and always-visible action dock. Keep stage progress and the existing gesture/Menu controls, readout fixes, Conduit copy and Calamity balance. No red-star/footer redesign. | Owner asks to go back to the initial battle screen before the reference screenshot, retaining stage progress. Supersedes D-392 through D-396's presentation changes. |
| D-398 | Tune all12 Calamity activities: EX+1 level145 with1.03x Health/Attack/Defense; EX+2 level160 with0.98x; EX+3 level170 using its native boss curve. Preserve difficulty order, boss mechanics, gear/player stats and rewards. Measure varied teams and strong Conduit combinations; existing encounters remain frozen until fresh entry/retry. | Owner confirms all Calamity activities, level170 for every EX+3 encounter, and delegates stat choices to multi-factor simulations including strongest Conduits. |
| D-397 | Audit all138 Conduit abilities and remove redundant upgrade explanations, repeated global rules and generic reference footers. Show current values and concise effect-specific rules; preserve meaningful limits and all mechanics. | Owner identifies Stasis's appended upgrade explanation as unnecessary and requests the same cleanup across Conduits. |
| D-396 | Replace bottom battle character cards with slim “View [name] Stats” inspection buttons and retain four visible action buttons. Open shared game-styled dialogs containing current stats, owned enemy marks, buffs/debuffs/native and full Conduit status messages. Do not select an actor when inspecting; preserve field/Menu/keyboard selection and sprite layout. | Owner requests a slim bar and explicitly confirms retaining actions and keeping inspection separate from acting-member selection. |
| D-395 | Revert D-394's arena expansion/scrolling to restore the fixed-screen HUD. Change only the two rear desktop allied sprite positions,24px up/down, without resizing art or moving controls/enemies. Keep enemy identity deduplication. | Owner rejects the layout regression and explicitly clarifies that only sprite locations should have changed. |
| D-394 | Show enemy identity only in its field nameplate; the corner panel retains strength modifiers without repeating name/element. Reserve complete rear artwork heights, remove inherited side padding and allow scrolling rather than overlap or reduced sprite size. Validate artwork rectangles, not only equal slot centers. | Owner screenshots show duplicated target information and overlapping rear allies after D-393. |
| D-393 | Keep battle formations evenly anchored and mirrored, including after defeats/status changes; remove inherited offsets and separate the target heading from combatants. Match shared leader-accent buttons, neutral surfaces, Georgia, hover/focus/disabled states and full-width dock. Align actual tab order with speed/Settings/Menu/Leave while retaining listeners. Unavailable squad cards cannot silently select another actor. Preserve artwork scale and combat. | Owner requests consistent character spacing, battle buttons/UI matching the rest of the game, and correct design/wiring after D-392. |
| D-392 | Use the owner's reference battle hierarchy across every playable activity: compact activity/stage header; speed, Settings, Menu and Leave; selected enemy/modifiers and turn cue; enemies left/allies right; bottom allied portrait/HP/Gauge selection cards and four always-visible actions. Remove duplicate allied field readouts. Preserve Last Light scenery/palettes, existing sprite scale, gestures, combat, results and cut-ins. Phones stack battlefield above cards/actions. | Owner requests a shared reference layout, confirms all modes, bottom-only allied readouts, enemy modifiers, responsive phones and existing artwork sizing. Explicitly confirms the four existing actions, not adding Defense. |
| D-390 | Glassroot uses450 rather than200 maximum Health per Skill Power step. Stasis rolls10/12/14/16/18/20% at +0..+5 to block only a Shield-breaking enemy hit's Health spillover, including routed hits, not later attacks. Only success schedules the existing next-turn25% damage-taken penalty and one Enemy Turn cooldown. Bound field status trays; show concise Stasis badges and live native values, with full explanations/forecasts in the Battle menu. Rules10 safely restart older encounter snapshots. | Owner requests both balance changes and reports verbose field text pushing squad members off-screen; explicitly confirms hit-only spillover and retained penalty/cooldown after success, plus exact upgrade chances. |
| D-391 | Simplify player explanations across menus and activity help: state useful rules once, omit visible-control/price repetition and transaction jargon, and separate distinct restrictions into short sentences/lists. Preserve bracketed terms, numerical effects/rates, eligibility, warnings and mechanics. | Owner calls the Conduit purchases explanation convoluted and redundant and requests similar descriptions be fixed across the game. |
| D-389 | Machines Calamity chests award only unowned names within rolled Rare/Legendary/Omnic tiers, excluding earlier rewards in the same chest. Guarantee one component payout per opening: EX+1 3000-6000, EX+2 5000-8000, EX+3 10000-12000. Preserve random100-200 component bonuses and3/5/7 bundles; exhausted Conduit rarity converts to an additional same-tier-range component payout. Other activities and normal Machines Focus Loot unchanged. Atomic ownership/seed/holdings/chest persistence; no retroactive grants. | Owner requests unowned-only Conduits and large component rewards, confirms Machines-only scope, exact tier ranges, exhausted-rarity conversion and guarantee-plus-existing-bonus structure. |
| D-388 | Increase critical numbers to28-40px and separate labels to16-20px after owner finds D-386 too small; preserve static colors, exact values and restrained scale. Calamity chest openings show actual saved loot cards like banner results, not the consumed chest image. Audit all Conduit stats/functionality with simulations, especially Stasis Reliquary, but make no Conduit balance/mechanic changes without further approval. | Owner reports tiny Crit text, requests a comprehensive read-only Conduit outlier audit, and requests loot-only Calamity opening results. |
| D-387 | Clarify Stasis Reliquary's existing damage-taken penalty and Shield-break protection cooldown using bracketed terms. Give Conduit statuses a full readout row and hide empty containers so active text cannot squeeze HP into the auto-sized column. Presentation only; no mechanics/authority/save changes. | Owner reports janky wording with a screenshot showing Stasis text beside vertically wrapped HP. |
| D-386 | Reduce and clarify Crit/Elemental Crit popups:22-34px exact damage number, separate white12px label/accessibility name, static rainbow Elemental Crit and smaller peak scale. Arrange enemy loot as compact staggered viewport-bounded clusters rather than long rows, retaining cosmetic variation and all actual saved rewards, sizes, beams, pickup clocks and reduced-motion behavior. No combat/authority/save changes. | Owner reports Crit/Elemental Crit text too large/hard to read and requests somewhat spread-out loot clusters rather than a line. |
| D-385 | Preserve the accepted EX+1 difficulty and all145+ stats/patterns; strengthen only81-144 toward it, retaining1-80, players/Conduits/captured stats, rewards, skill schedules and actual level/stage gates. Evaluate D-384 hostile stats at `L+160*t²*(1-t)²`, `t=(L-80)/65`, only inside80<L<145, with one final rounding. This bounded ten-level stat advance smoothly vanishes in value/slope at both anchors and keeps every intervening stat monotonic below the145 anchor. Coefficients are implementation tuning, not owner-selected numbers. Publish matching rules9 with frozen-safe old-run restart. | Owner confirms Calamity EX+1 difficulty is good and requests stronger preceding levels with smooth gradual progression80->EX+1; no authorization to move the accepted anchor or retune higher tiers. |
| D-384 | Increase enemy Health, Defense and Attack progressively from80 through140 and onward to185; preserve all player/Conduit strength, opening1-80, rewards, captures and stage/cap schedules. First-pass tuning compounds additional Health3x/Attack1.5x/Defense2x per60 levels after80 over the previous shared curve, rounded once; continue without a140 plateau. Publish matching rules8 client/authority, restarting older encounters through the existing frozen-investment/saved-reward-safe path. Exact numbers and before/after battle measurements live in combat/handoff. | Owner requests significant enemy resistance gains80-140, explicitly selects Health/Defense/Attack, asks enemies to become harder at higher rankings, and delegates an initial harder tuning with stats reported for later adjustment. Exact coefficients are implementation tuning, not separately owner-selected thresholds. |
| D-383 | Refresh all45 ordinary Omnics and48 named Masters using the supplied55 designs as baseline; design the remaining38 uniquely around their existing native/elemental mechanics with tailored stronger stats. Preserve the previous45 D-382 replacements. In this batch, unconditional Direct Damage means the Direct Attack stat; action-specific bonuses remain damage modifiers. Passive Gauge shorthand means capacity; Crosswind45 means45% Attack. Omnic/Master squad auras stack per living wearer, including duplicate names, within existing safety caps. Clearwater counts other Oceanic Squad Members including captures and defeated members. Phoenix heals8% per actual character-ability Burn tick per enemy/wearer, excluding copied/generated ticks and recursion. Keep IDs, acquisition, ownership, art, costs, upgrades and equipment restrictions; extend existing10%-of-base ordinary benefit scaling, fixed Masters and no-free-healing Health updates. Publish matching rules7 client/authority after complete validation. | Owner requests the remaining Omnic/Master refresh and all documentation, explicitly authorizes completing the remaining38, and confirms Gauge/Attack interpretation, stacking, captured-member inclusion and per-enemy native Burn healing. |
| D-382 | Replace all10 Common/15 Rare/15 Legendary/five Calamitic abilities with the owner's catalog; retain IDs, acquisition, art, ownership, costs, saved levels,45 ordinary Omnics and48 Masters. Bracket/canonicalize terminology. Reserve25% means maximum Gauge capacity. Glassroot is uncapped per complete200 equipment-inclusive maximum Health. Nullsong is one50/50 seeded +75%/-75% Skill Power roll per cast; only positive benefit upgrades. Heartcase checks personal Gauge/cooldown/recovery, not action/turn restrictions; conditional maximum Health never grants free healing. Starvein includes dead frozen Squad Members. Funeral removes cooldown and recovery, not cost floors/action spending. Remove the global equipment Skill Duration cap; retain status-specific caps. Stasis blocks breaking-hit spillover/all later enemy-turn hits, takes25% more attack damage and cannot proc next Enemy Turn, then becomes available. Beneficial percentages grow10% of base/level; penalties, conditions, odds, durations and action counts stay fixed. Orrery125% is debuff potency only, not direct damage/healing/Shields. Publish matching rules6 authority/client with old-run restart preserving frozen investment/saved rewards. | Owner supplies45 replacements, requests all current documentation/keyword cleanup and explicitly confirms each ambiguous mechanic and upgrade policy. |
| D-381 | Strengthen all newly applied allied DoTs with an additional linear `1 + sourceLevel/30` multiplier, including Conduit-enhanced DoTs. Apply once before final application rounding and snapshot the matching Cinder growth base. Preserve existing pending snapshots; do not scale enemy DoTs, traps/delayed direct hits or copied/detonated/already-scaled damage again. Preserve clocks, costs, recovery, owners, RNG and saves. | Owner reports high-level Burn too weak and explicitly approves Lv.0 x1/30 x2/60 x3/105 x4.5 and the allied-only scope with copy/delayed/enemy exclusions. |
| D-380 | Compress Machines75->35 stages while preserving Lv.10/120 and reward/stat endpoints, proportional intermediate scaling, every-fifth bosses and final-only chest/quantity rules. Rare8%/Legendary3.5% stay on every stage; Omnic1% begins26 (`floor(56/75*35)`) and continues on every later stage. Migrate every old75-stage account with `max(1,floor(stage/75*35))`, walletv9, no load writes/repeated migration; chain pre-v7 conversion and retain holdings/focus/earned Calamity access. Discard pre-v9 online Machines runs, preserving saved rewards. | Owner requests35 stages and clearer continuing eligibility, explicitly confirms remapping every account and floor-rounded stage26 Omnic gate. |
| D-379 | Add Machines Focus Loot with one simultaneous saved unowned selection per Rare, Legendary and Omnic rarity; exclude Masters/Common/Calamitic and retain Details. Override only the next successful tier-roll identity, not its rates, gate or RNG consumption. Obtaining the selected name from any source clears only that rarity atomically and returns it to the general unowned pool. Preserve legacy loading, reward idempotency and failed-save safety; publish matching client/authority by default. | Owner requests focused next-drop identity without changing rates and explicitly selects simultaneous per-rarity focuses plus clearing on acquisition from any source. |
| D-378 | Increase every Element-Bearer's Last Flare damage3x and non-damage potency1.5x over current live tuning. Include delayed/stored native packets and support bonuses/mitigation/pierce; keep costs, recovery, cooldowns, durations, resource counts, targeting and natural caps. Ordinary skills/passives and independent Conduit-generated formulas remain unchanged; Bruno's native Shield replacement scales1.5x and its catalog is updated. Preserve existing pending snapshots. | Owner reports Last Flare too weak and explicitly selects3x damage, everything else about1.5x; default validated push/deployment applies. |
| D-377 | Raise the independent per-kill Elemental-Devourer capture chance from20% to50% for all eligible enemies: Soar, Delve, Treasury, Sanctuary and Roses. Preserve ordinary/boss eligibility, Roses' enemy Lv.120 ceiling, owned cap60, independent RNG stream/consumption, atomic rewards and every non-capture drop/recruitment rate. Supersedes older20% capture rates, not their eligibility rules. | Owner explicitly requests50% across all applicable capture enemies. |
| D-376 | Shared description/reference formatting uses canonical keyword casing, including existing brackets and exact aliases, so skills/[skills]/SKILLS consistently display as [Skills]. Preserve ordinary prose, unknown bracketed text, numbers, HTML attributes and skipped headings/labels/buttons. No mechanics or catalog values change. | Owner reports inconsistent text formatting and supplies a screenshot of lowercase [skills]. |
| D-375 | Replace the All-enemy display keyword with bracketed Global for effects applied to all eligible targets, including damage, healing and support. Preserve target side, eligibility, internal targeting IDs, numbers and mechanics. Update canonical Conduit copy and support historical wording through the shared reference alias. | Owner requests Global rather than All-enemy for damage/healing and other applicable effects. |
| D-374 | Remove Rose-only Soul leveling and Heart/Soul evolution surcharges for Rosetta, Thornia and Crinso. Use regular base rarity recipes with Rosethorn event materials: Heart at leveling destination76, one Soul at91, Evo.4->5 Rare25/Epic10 and Evo.5->6 Epic25/Legendary10. Preserve Prismatica, caps, Roselius fodder, ordinary specialty recipes and holdings; no retroactive refunds/migration. Supersedes D-360. | Owner reports premature Soul requirements after75 and explicitly approves removal of both extra leveling and evolution surcharges. |
| D-373 | Match Crimson Roses' six Rosethorn materials to elemental-dungeon enemy-level unlocks, guaranteed rates and quantity brackets, capped at the highest bracket above95; retain final-boss5x quantities. Soar/Delve drop only their three unique materials, preserving specialty unlocks/rates/quantities while removing all elemental bonuses. Existing holdings, currencies and captures are unchanged. Supersedes D-372's narrower Crest-only exclusion. | Owner selects Crimson Roses for dungeon parity and explicitly clarifies Soar/Delve should award only their three unique items without changing those items. |
| D-372 | Remove only elemental Crest (Epic elemental material) drops from Soar to Heaven and Delve into the Abyss, including current and legacy schedules, without replacement. Preserve owned materials, elemental dungeon rewards, specialty drops, Legendary/Omnic bonuses, currencies and captures. | Owner reports incorrect Crest rewards and explicitly selects removal without replacement, limited to Crests. |
| D-371 | Bracket all gameplay keywords in Conduit ability prose through the shared presentation formatter, including targeting/actions, ten-stat names, statuses, clocks and native resources. Cover all ordinary/Master display surfaces without nested brackets, number changes, raw catalog rewrites or combat changes. | Owner points to unbracketed All-enemy, Skills and Skill Power and requests consistent keyword brackets. |
| D-370 | Activate the verified Phase 0 overhaul and publish matching client and authoritative rules5, then push and deploy after release validation. Preserve holdings and frozen investment when historical encounters reconstruct; do not execute their stale actions or grant resources. Retain explicit rules4 compatibility tests separately from current production-gate regressions and the 138-entry numerical matrix. | Owner explicitly requests activation, push and deployment after completing the overhaul. |
| D-369 | Complete the remaining Phase 0 verification rather than inferring completion from historical tests. The [138-entry behavior matrix](conduit-behavior-matrix.md) requires passing numerical equipped/absent evidence and every ordinary +0..+5 level. Separate regressions cover Master-generated provenance, native manual/stored packets, strongest-only named auras, additive stat pools and upgraded-description parity. Preserve original native effects unless the approved ability explicitly replaces them. The implementation is locally verified, not activated or deployed; D-368's coordinated release gate remains off. | Owner explicitly requests completion of the 138-entry matrix, Master provenance, manual packets, duplicate auras and upgraded-description parity. |
| D-368 | Owner approves implementing Phase 0 and every changed [catalog](conduit-catalog.txt) effect, requiring individual Conduit verification. Preserve existing Health/Defense/Direct Attack/critical/capacity growth, ownership, upgrade levels and costs. New stats start at100% Skill Power,0 additional Duration turns,0% Efficiency and100% Gauge Gain, without level growth. Owner delegates sensible upgrade scaling and asks to rework Pale's unfinished effect; target becomes Shield recipients +25% damaging-skill Power. Positive static scalar benefits grow10% of their base per upgrade (+50% at+5); penalties and whole-turn Duration remain fixed. Keep the new foundation gated until full runtime and server/client compatibility validation are complete; authorization is not a completed-release claim. | Owner explicitly selects new-stat defaults/progression and delegates upgrade scaling during implementation clarification. |
| D-367 | Owner accepts the Conduit proposals with edits: Causality = +80% Skill Power and no Last Flare recovery; World-Eater = +2 turns Skill Duration and each living ally healed for10% of the damaging skill's total damage, replacing the previous once-per-turn8%-HP heal. All positive flat Conduit Gauge grants become the same numeric percentage of the recipient's maximum capacity, including scaled grants/caps; costs, held-Gauge thresholds and zero-Gauge revival resets stay unchanged. [Catalog](conduit-catalog.txt) only; no runtime implementation authorized in this pass. | Owner supplies exact Calamitic effects and requests percentage Gauge grants throughout. |
| D-366 | Simplify proposed Calamitics again: Causality becomes a squad Direct Damage reduction aura, World-Eater becomes a once-per-player-turn squad heal on damaging skills. Throne no longer has a once-per-Battle limit: each recipient can receive its extra Skill1/2 once per player turn; retain recovery exclusions and shared anti-chain limits. [Catalog](conduit-catalog.txt) values remain unimplemented proposals. | Owner explicitly requests simpler Causality/World-Eater and a per-turn-per-character rather than per-Battle Last Flare extra-action limit. |
| D-365 | Owner permits reworking redundant or out-of-place Legendaries in the Phase 0 proposal. Revise Citadel Spine, Immortal Vessel, Pale Bulwark Diadem and Starvein Conductor for clearer squad utility or broader build eligibility; preserve the other11 Legendaries and all other entries. Supersedes D-364 preservation for these four only. [Catalog](conduit-catalog.txt) effects and numbers remain proposals, not implemented or balance-tested. | Owner extends design permission to Legendary entries following the squad-focused redesign. |
| D-364 | Redesign remaining Phase 0 Conduits for useful, dynamic squad interactions rather than retaining old effects with renamed stats. Preserve Common and owner-edited Rare/Legendary effects; keep Masters character-specific but improve squad synergy. Simplify Calamitics around clear, practical mechanics. The [catalog](conduit-catalog.txt) revision preserves the latest40 Common/Rare/Legendary entries and redesigns98 Omnic/Master/Calamitic entries; all values remain design proposals, not live changes or verified balance. | Owner clarifies the full redesign goal and explicitly selects preservation scope and character-specific squad Masters. |
| D-363 | Draft Phase 0 around Health, Defense, Direct Attack, Critical Damage Multiplier, Critical Rate, additive Skill Power, Skill Duration, Skill Efficiency, Elemental Gauge Capacity and additive Gauge Gain from all sources. Owner selects Skill Power in place of Elemental Damage and delegates duration design, preferring whole turns. Rework the plain-text catalog, preserving all owner-edited examples, filling Breach Pendulum and including Masters/Calamitic; Common stays stat-simple and higher rarities specialize. DESIGN ONLY before review: [catalog](conduit-catalog.txt) numbers, interpretations and safety limits are proposals, not approved runtime rules. | Owner explicitly confirms document-only scope, inclusion of all remaining entries, preservation of edits and terminology/duration choices. Runtime implementation remains pending review. |
| D-362 | Separate evolution fodder request length (up to15 copies, the maximum valid additive-value recipe) from the unchanged3-member squad limit. Fix valid Infernis Evo.6 four-copy4+4+4+3 requests failing with Invalid character IDs. Retain transaction validation, protection, costs and atomicity; no save changes. | Owner reports a rejected valid15 Evolution Value selection; server transport still enforced the retired3-copy ceiling. |
| D-361 | Sanctuary guarantees1 Null-Prismatica per kill at Stage1/Lv65, rounded linear growth to5 at Lv120, with the existing final-boss5x multiplier giving25 guaranteed. Common sale becomes150 Prismatica +5 Null-Prismatica; higher forms keep300/1k/3k/10k/30k Prismatica and gain10/15/20/25/30 Null-Prismatica. Supersedes D-075's1-10 sale cap. Keep Soar/Delve/Treasury, ordinary kill Prismatica, capture chances, separate RNG consumption and all costs/saves unchanged. | Owner requests competitive farm income and explicitly chooses guaranteed drops with preserved higher-tier Prismatica sales. |
| D-360 | Rosetta, Thornia and Crinso Evo.4->5 use 25 Bloom +10 Crest +5 Heart of Rosethorn instead of5 Soul. Evo.5->6 stays25 Crest +10 Heart +10 Soul. Keep Prismatica, fodder, ordinary specialty recipes and all leveling costs unchanged; no retroactive save changes. | Owner reports Crest-to-Soul skip and explicitly selects Heart-then-Soul for Rose evolution only. |
| D-359 | Audit all 90 ordinary-slot Conduits and 48 Masters with equipped/unequipped, upgrade and actual-battle coverage. Repair Critical Rate slot ordering, full Tailwind spending, authoritative Iris/Tempered Burn duration, Cinder accepted-refresh streak reset, Charted Normal Attack and first-skill-only Razor parry. Owner confirms Eclipse Mantle includes Normal Attack and chooses Bruno's Last Flare Shield = max(200% effective Defense, 20% max HP), Cover unchanged. Preserve recipient-Attack Disciple assist and two EXTRA Instruction expiration rounds with next-action consumption; correct descriptions. No saves, acquisition or unrelated balance changes. | Owner requests equipment-bonus verification and explicitly resolves conflicting Bruno, Eclipse and Disciple designs. |
| D-358 | Conduit lore is closed by default behind a native Lore disclosure across loadout, Store, Upgrade and Archive details, including Masters. Keep ability effects/restrictions visible and collapsed lore searchable; no mechanics or save changes. | Owner requests hiding repeated Conduit origin text behind a dropdown or Lore button. |
| D-357 | Rename the [Shatter Gauge] to the [Elemental Gauge] everywhere visible/documented (internal `shatter*` IDs unchanged). Material drops follow one rule: an enemy of level X drops what a level X-5 Element-Bearer needs, so Uncommon/Rare/Epic/Legendary/Omnic open at enemy Lv35/50/65/80/95 (`materialDropLevel`). Elemental dungeon brackets now open on floors 1/6/12/19/25 (floor1 gets Seed+Bloom); Roses Bud-Heart from Lv80, Soul 95. Scope is limited to elemental material dungeons and the Roses event: Soar to Heaven/Delve to Abyss (Epic/Legendary/Omnic 80/100/115) and Story loot stay unchanged, as do Calamity, Training and Machines. | Accepted |
| D-356 | Owner asks that player text say [Elemental Gauge] and bracket key Conduit terms, and that Conduit details drop the confusing Stat bonuses/Complete effect headers. Conduit descriptions bracket [Elemental Gauge]/[Shield]/[Bonus Strike]/[Elemental Crit]; visible labels/messages say Elemental Gauge; loadout dialog shows only a Conduit Ability heading. Presentation-only; mechanics/IDs/saves unchanged. | Accepted |
| D-355 | Owner finds Griffin Turbine's flat 3 -> 6 ally Gauge too weak and requests damage scaling. Each other ally now gains Gauge equal to 15% -> 30% of [Normal Attack] HP damage as a share of the user's Attack, up to 25 each. | Accepted |
| D-354 | Owner requests Conduit Archive search by ability, name, effect etc. Added Search with a Search in sub-option (Everything/Name/Effect/Ability term/Lore) plus Rarity and Ownership filters, Reset and live count; presentation-only. | Accepted |
| D-353 | Owner prefers slightly weakening any endgame-breaking Conduit. Measured 120-seed wall wins (baseline 11): Starvein [Burn] bonus 40->80% to 30->60%, Granite shield 30->60% to 20->40%, Coilfeed discount 8->16% to 7->14%. Worldbreaker (number-independent) and Calamitic Causality Funeral Engine flagged, unchanged. | Accepted |
| D-352 | Owner orders a Machines (Rare/Legendary/Omnic) overlap audit: rework any Conduit duplicating another, except a higher rarity doing the same thing better; stat trade-offs must not contradict and must beat plain +Stat. Reworked Breach Pendulum, Stasis Reliquary, Faultkeeper Loom, Pyre Census, Flare Focusing Iris, Ruinselect Prism, Astral Prism, Citadel Spine penalty, Solace Anchor; Graft Covenant buffed; Heartcase hidden stat bundle removed. See [audit](machines-conduit-audit.md). | Accepted |
| D-351 | Owner approves all ten D-349 replacements with current names and proposed numbers. Fieldbrace (Shield-break heal next player turn), Reserve Torque (+10-25% Gauge gain), Twinpulse (starting Gauge), Coilfeed (all abilities 8-16% cheaper, [Last Flare] floor 70), Resonance (overkill Bonus Strike), Glassroot (damage per 10 Gauge held), Horizon Heartcase (Gauge absorbs lethal Direct Damage; each later save costs +10, so it always runs out), Ward Loom (healing received on your Shields), Worldgrove (ally-death rally), Firstlight (first Enemy Turn damage reduction). Old effects removed. | Accepted |
| D-350 | Owner: no Conduit at any tier may grant outright immortality (very close is allowed); unowned Masters must be silhouetted. Audit found unbounded loops: Master Tide-1 zero-spill on every Shield break, Windveil stockpiling/dodging every Normal Attack, Undertide stacking skill delays on every [Weaken], and non-native Master Razor-3 [Silence] on every [Weaken]. Now: Tide-1 once per ally each Battle; Windveil holds one and cannot dodge on consecutive Enemy Turns; Undertide and Razor-3 once per enemy each Battle. Master Archive cards use the same locked silhouette as ordinary Conduits. | Accepted |
| D-349 | Owner flags Stasis Reliquary as immortality and asks to cap only flow-breaking effects. Stasis Reliquary, Phoenix Reactor, Accord (per ally) and Master Worldseed revive return to the first time each Battle; a per-turn cap would still save every Enemy Turn. Supersedes D-334's limit removal for these four only. Ten redundant-effect replacements are proposed in [conduit-replacements.md](conduit-replacements.md), not approved. | Accepted (caps); proposal pending |
| D-348 | Owner asks every information/tutorial panel to be shorter and more direct, use [Name] formatting and show the element medal beside element names. `bracketReferences` now renders prose element names as medal + [Element] (via `elementLabel(id, true)`), brackets existing medal labels in prose and keeps D-174 thematic status names whole; headings, buttons, labels and values stay plain. Gameplay, Help drawer, Inventory, Character, Collections, Squad, Summon rates, Conduit Store/Upgrade, Settings, Story, Roses, Machines, Masters, War, final-boss and battle help copy rewritten concisely with every number, rule and restriction retained. Lore narrative unchanged. | Accepted |
| D-347 | Owner asks every Story region to be 20 stages instead of 18 with the same scaling. Layout 20/120, Lv.1-55 curve spread across 120 (per-region level ranges unchanged), bosses every 20th stage. Wallet v8: v6-v7 clear counts map `region*20 + floor(within*20/18)` (never fewer clears) and stages newly credited by the remap pay their first-clear 150/2 once; pre-v6 counts map 25->20 directly with the D-340 credit. Read-only until the first save; server discards pre-v8 unfinished runs. | Implemented |
| D-346 | Owner asks Machines 100->75 stages and Soar to Heaven/Delve into the Abyss 35->25 stages with the same scaling/appearance, and lower-form Elemental-Devourers combinable for evolution. Machines Lv.10-120 across 75, Omnic gate stage56 (same level as old 75). Heaven/Abyss sample the original Lv.50-120 anchor curve proportionally; six forms/boss every5 unchanged. Wallet v7: v3-v6 unlocks map 35->25 / 100->75 (round up), v2 Heaven/Abyss unchanged, pre-v7 Heaven/Abyss captures re-homed to the nearest same-form current stage without lowering levels; read-only, first transaction persists v7. Server discards pre-v7 unfinished runs. Evolution fodder becomes additive Evolution Value (form1-6; 3/8/15 required, no surplus), all forms eligible. Leveling unchanged (materials only). | Implemented |
| D-345 | Owner asks battle characters and enemies to be the large focal point, with all three allies easily visible. `battle-mono.css` base is `min(330px, 125cqh/rows, 19cqw)` (phones `min(140px, 88cqw/rows/1.2, 22cqh)`), per-artwork scale is compressed to `.82+.18*scale`, the old 44% unit-width cap is removed and stacked sprites overlap vertically via negative block margin; the selected/hovered unit is raised. Desktop squads went from ~125px to ~210-235px art. The animation studio's desktop `!important` art override was removed so it matches the game. Presentation only. | Implemented |
| D-344 | Owner asks the evolution fodder picker to drop "Copy #"/"Form #" identifiers, show Elemental-Devourer names and use [] prose formatting. The picker lists only captures from the required activity, cards show name/Lv./rarity/reason, intro names accepted forms as [Name], and confirm/errors use [Name] without Copy numbers. Eligibility and transactions unchanged. | Implemented |
| D-343 | Owner changes the Story stage-clear reward: the first clear of each stage pays 150 Prismatica + 2 Null-Prismatica; every later clear pays 150 Prismatica only. "First clear" means the stage was above saved `storyCompleted` before this clear. Shared client/server rule (`storyClearReward`), still once per run receipt. Retroactive D-340 legacy grants and regional first-clear bonuses are unchanged. | Accepted | 2026-10-18 |
| D-342 | Owner requests per-stage reward previews. Every staged activity's stage selector (Story, elemental dungeons, Heaven/Abyss, Treasury/Sanctuary, Machines, Crimson Roses, Elemental War) gains a Detailed Loot button, and every stage inside the picker has its own Detailed Loot button. The organized modal lists only what can drop (art and names grouped by type and Conduit rarity) with no rates, amounts or roll rules, which the enemy codex already covers. Entries come from the live drop tables (`creatureLoot`, `storyLoot`, `warLoot`) and include captures, War recruitment, Story stage-clear and first-clear rewards. The earlier picker drop-art strips and the standalone button beside each stage selector were removed (Story's stage detail keeps one); the loot modal is full-screen. Stage loot is visible before defeat; Collections creature loot keeps its defeat gate. Presentation only; no RNG/reward/save changes. | Approved | 2026-10-18 |
| D-341 | Owner requests faster art loading without quality loss and no failure toast. Runtime serves AVIF q90 4:4:4 siblings (~46-50 dB, 71% smaller) with 384px portrait thumbnails; PNGs stay canonical originals/fallbacks. Failed images silently fall back to PNG, retry once automatically, then show the Retry button; the image-error toast is removed. Art intakes must rerun `npm run art:avif`. | Approved | 2026-10-14 |
| D-340 | Owner requests: (1) friends' View profile opens the friend's full Player info screen (stats, Story, collection, account & summons, squad, recent activity, bio, codes) read-only; server `friend_profile` RPC only answers for accepted friends and the engine redacts balances, materials, receipts, gear, chests and seeds. (2) Character selection omits Player Info for signed-in accounts. (3) Story regions shrink from 25 to 18 stages (108 total) with the same Lv.1-55 scaling and bosses every 18th stage. (4) Ordinary Story enemy Prismatica +50% (bosses unchanged) and every Story clear, including replays, pays 150 Prismatica + 2 Null-Prismatica. Wallet v6: older saves map completed stages region*18+floor(within*18/25) and are credited 150/2 per legacy stage cleared, read-only until the first save; legacy Story runs are discarded. (5) Battle speed changes no longer show a Notice toast. (6) game-operation latency: local JWT claim verification, parallel limit/cache/load reads, per-isolate identity cache and parallel read-path tracking/social calls. | Approved | 2026-10-13 |
| D-339 | Native kit statuses show where they act: recipient/target units carry Seed, Cover, Foundation, Instruction, Thorn Trap, Seal, lodged Shuriken, Survey and Quarry badges with owner/value/expiry, refreshed after every action from per-event native snapshots so statuses applied by the last actor appear before the turn ends. Ability menus (Character, Archives, battle) list each kit's native statuses beside the ability that uses them. Builds publish version.json; on screen changes, title/selection, tab focus and every 5 minutes the game compares it with its own build and, outside battle, shows a refresh-only in-game dialog. | Owner: Flora and other characters must show native status images where and when they apply, ability text must be unambiguous, and players must refresh to receive updates before continuing. |
| D-338 | Elemental dungeon materials are guaranteed per kill in six floor brackets (1/6/12/18/24/30). Each bracket adds the next rarity at 2-3 and raises every lower stack, ending at Seed 25-30 through Soul 2-3 on floors 30-35; floor35 final boss keeps 5x. Replaces the chance-based level gates. | Owner: higher dungeon levels should drop higher materials, all guaranteed with larger quantities as level rises. |
| D-337 | Conduit descriptions state only what the Conduit does. Remove clarifying disclaimers (what it does not change, RNG/snapshot/mitigation notes, rule reminders); keep every trigger, number, range and genuine restriction. Text only; mechanics unchanged. | Owner: some Conduit descriptions contain unnecessary excess information. |
| D-336 | Defending is no longer a character action. `actionIds` are Normal Attack, Skill 1, Skill 2 and Last Flare; the Defend button, hints, icon, badge, damage reduction and Gauge gain are removed. The Defense stat (mitigation) is unchanged. Conduits that triggered on Defend now trigger on Normal Attack: Reserve Torque Crank, Atlas Bastion, Kirin Cradle, Skythread, Faultkeeper Loom, Unbroken Midnight Bastion, Vaelor master, Calamitic Orrery/Throne; Solace Anchor and Calamitic Throne make only the first Normal Attack each player turn free. | Owner: Defending "isn't a thing anymore"; remove it from all wording and remove Defending as an action; owner chose remapping to Normal Attack. |
| D-335 | Conduit loadout rarity filters change only when a rarity filter button is pressed (owned rows no longer count as filter controls). Equip, Remove, Unequip All, slot selects and Master changes update the open loadout in place through a keyed DOM morph (`presentation/dom-morph.ts`, `refreshConduitLoadout`): artwork nodes, search, filters, sort, page and scroll are kept, with no full re-render or screen blanking. Captured-creature slot selects use a delegated listener. | Owner: the Conduit screen "keeps wanting to automatically filter" and equip/unequip makes "the screen go black"; swapping should be a fluid flow without interruptions. |
| D-334 | Conduit descriptions use one glossary (Attack Action, Bonus Strike, Direct Damage, Shield, Enemy Turn, Round, Battle) shown in Inventory Information. Kit stack maximums and per-round/per-phase/Conduit trigger frequency limits are removed. Character/captured level caps, the +5 Conduit upgrade limit, eight ordinary slots and the four-Omnic limit stay. Healing above maximum HP becomes a non-stacking Shield of the excess (raises the Shield to that amount if larger). | Owner: "none of the things in this game should be capped", then clarified level caps, five upgrades, eight slots and four Omnic remain, and excess healing converts into Shield. |
| D-333 | Ability text is fully explicit: every resource, state and payoff is named and defined (Crinso's passive tracks [Golden Edge]/[Crimson Rupture], not undefined Gold/Crimson). Description and information prose writes referenced characters, abilities, skills, statuses, items, currencies, Conduits and activities as [Full Name]; titles, headings, labels, buttons and readout values stay unbracketed. Conduit shorthand (H/A/D/R, pp) is spelled out. `presentation/reference-text.ts` brackets known names in Information dialogs and the battle rules reference; ambiguous lore words (Sanctuary, Roses, Rise, Let, Seed, Machines) are not auto-bracketed. Copy only: no mechanics, numbers, saves or RNG change. | Owner |
| D-332 | Equipped Conduit and Master effect lists appear only on Conduit/equipment screens. Character ability popups and tabs, the battle ability reference and the Archive combat kit show the character's own abilities only. | Owner request. Presentation only; equipped effects still apply in combat and remain listed in Conduit equipment, Inventory, Store and Archive Conduit views. |
| D-331 | Player-facing ability, character and Conduit text describes only current behavior. Remove clauses naming retired or absent mechanics (old banks, low-health bonuses, "no longer", "retired"); keep genuine current scope rules, exact numbers and mechanics. | Owner request. Copy only; no mechanics, numbers, saves or RNG changed. Guarded by the native-identities current-state copy test. |
| D-330 | Give every Normal activity panel (Training, ten elemental dungeons, both infusions, both currency farms, Awaken the Machines, three Elemental War trials and Passion of Crimson Roses) Calamity's compact desktop composition: shared `activityLayout` with banner/lore/facts on the left and rewards, enemy strength and an inline stage/entry row on the right. Desktop (≥961px) panels must fit1280ÁE20 through1920ÁE080 without scrolling; short location pickers become a horizontal row above the card; mobile stacks and scrolls with Calamity's compact header, horizontal activity rail and unsplit dock labels. Keep all text, numbers, hooks, controls and44px targets. | Owner asks for Calamity-style formatting on all other activity screens so no scrolling is needed. Presentation only; no mechanics, rewards, unlocks or saves changed. [Contract](menus-and-inventory.md#compact-normal-activity-panels-d-330). |
| D-329 | Player-facing text describes rules, levels, stats, drops and mechanics in neutral reference-guide language. It never tells players what team, gear, levels or tactics they need, and contains no difficulty opinions. Remove Calamity build guidance (internal balance targets stay in docs only), Story/Home/help advice, imperative "Start here"/"Grow your team" labels and imperative character playstyle summaries (now third-person mechanic descriptions). Story stage detail shows the highest owned level as a neutral fact. | Owner: players decide how to approach content; text should read like a game guide, not instructions. No mechanics, rewards, unlocks or saves changed. |
| D-328 | Fix refresh/navigation artwork timeouts centrally: hidden panels, closed dialogs and offscreen art must not gate navigation. Give on-screen visible images a1500ms decode budget; keep slow images loading after reveal, never reject successful entry for artwork delay. Default menu images to native lazy loading; retain battle loading and explicit attributes. Log real failures and provide revision-preserving per-image Retry without invoking account actions. Improve Calamity boss framing, reward readability, narrow activity navigation and compact header/dock controls. | Owner reports the timeout on every live refresh, widespread broken art and continued Calamity UI dissatisfaction. The old loader queried all non-lazy images regardless of visibility, awaited every decode and rejected after12 seconds. No image bytes, gameplay, rewards or persistence changes. [Runtime contract](art-workflow.md#runtime-artwork-loading-and-recovery-d-328), [Calamity](calamity-mode.md#compact-tier-browser-d-327). |
| D-327 | Replace Calamity's tall three-column tier cards with one selected EX-tier panel across all twelve activities and standalone Roses. Keep boss art, actual stats/scaling, fixed chest contents and entry together on desktop; use native dialogs for full abilities, build guidance and weighted loot. Align reward counts, bound token art, retain44px controls, mobile scrolling and Back/Settings choices. Explicitly report boss-image load failures with a manual revision-preserving Retry, never unrelated art. | Owner reports broken boss images and rejects crowded wording and excessive scrolling across Calamity screens. All705 deployed PNGs are available and all18 Calamity images decode fresh; existing-tab failure is not reproduced and its cause is not established. No mechanics, rewards, unlocks, saves or source-art changes. [Contract](calamity-mode.md#compact-tier-browser-d-327). |
| D-326 | Phase3 raises all hostile HP/Attack/Defense by1.05 before final rounding, preserving exponential rates and playable stats. Use the existing common same-level baseline for each enemy identity and expose actual boss/activity differences below enemy HP and in previews/reference: signed red increases, signed blue reductions, neutral unchanged stats. Do not invent hidden activity multipliers or mistake temporary effects/HP loss for spawn scaling. | Owner requests roughly5% harder enemies and visible red/blue activity scaling, then explicitly chooses a5% stat increase rather than compounding rate changes. Current activity variation is level/rank/mechanics, not extra hidden stat multipliers. Preserve frozen sessions, saves/rewards/RNG; do not rebalance characters to restore benchmark wins. [Contract](combat.md#phase3-hostile-strength-and-visible-scaling-d-326). |
| D-325 | Install the five delivered Calamitic machine icons and Calamitic Token icon through source-specific offline cleanup and shared revisioned resolvers. Archive original bytes, review enclosed gaps and dark/light composites, retain metalwork/energy/shadows and remove only verified duplicate root files. Keep the sealed shop art-free and all game rules unchanged. | Owner supplies six root PNGs and requests moving, background removal and complete wiring. All six256px transparent exports are installed; source-edge clipping is not repaired by padding. [Intake/reproduction](art-workflow.md#delivered-calamitic-artwork-d-325). |
| D-324 | Implement Calamitic above Omnic with five distinct universal Rise-only annihilation devices, black/white metals, vibrant crimson and white/red chaotic energy. Calamity chests grant Calamitic Tokens; purchase the five devices in an always-visible market shop that opens only after any actual EX+ victory. Before access show exactly "Rise deems you UNWORTHY of her most prized creations." with no hints/products. No extra Calamitic equipment cap; retain ordinary slots/unique names and the separate four-Omnic rule. Five component-funded upgrades cost more than Omnic. Use neutral pending art and original prompts. | Owner requests the rarity/design/store and explicitly selects token-only chest rewards, no special rarity cap, more-expensive five-step upgrades, and full implementation now.100-token prices,1/3/8 payouts,240k total components and exact effects are editable developer first-pass tuning, not owner-authored numbers. [Contract](calamitic-conduits.md). |
| D-323 | Archive all27 delivered native identity icons, remove only their reviewed exterior backgrounds/openwork gaps offline, install transparent exports and wire actual native-state variants across battle readouts. Preserve ability-picture frames, opaque inset artwork, original bytes, independent family icons and all exact text/values/clocks. Remove verified root duplicates after archival; no mechanics/save changes. | Owner supplies the native-status PNGs in the main folder and requests moving, background removal and full wiring. [Intake, mappings and validation](art-workflow.md#delivered-native-identity-status-icons-d-323). |
| D-322 | Keep one shared enemy level/rank baseline across activities, with existing overlapping ranges. Show actual selected-stage HP/Attack/Defense and visible same-level standard-enemy comparisons; list Calamity's special mechanics beside its stats. Preserve exponential growth, combat, rewards and saves. | Owner clarifies that a levelX enemy should have comparable strength everywhere, with tougher variants visibly explained beside level information. This supersedes the earlier strict-separated-activity-band choice; current factories already share the required curve, so no new activity multiplier or level schedule is introduced. [Presentation and validation](menus-and-inventory.md#visible-enemy-strength-d-322). |
| D-321 | Align reward text/counts and action buttons across Calamity cards and shared reward showcases. Make Calamity bosses easier to distinguish with larger square previews, dimmed scenery and contrast edges across previews, battle/cut-ins and discovered Collections. Use concise, natural player-facing English for activities, bosses, rewards and help; remove implementation jargon, redundant disclaimers and design commentary while preserving exact amounts, chances, requirements and mechanics. | Owner requests straightened reward text/buttons, clearer bosses and plain useful English throughout game information. [Presentation/copy contract](menus-and-inventory.md#plain-language-and-reward-alignment-d-321). |
| D-320 | Present each eligible activity's Normal and Calamity missions in separate accessible difficulty tabs, defaulting to Normal. Calamity owns its boss/tier facts, chest-only drops, fixed contents, exact loot references and entry controls; do not append them beneath normal mission rewards. Cover all twelve activities and standalone Roses Events, preserve normal stage DOM and caller-history difficulty selection without account writes. No mechanics, rewards or unlock changes. | Owner explicitly requests a separate clickable Calamity difficulty tab showing its information and drops like normal activities. [Presentation and validation](calamity-mode.md#difficulty-tabs-d-320). |
| D-319 | Use smooth shifted-exponential hostile HP/Attack/Defense game-wide through level185, with identical level/rank stats across activities and actual-level Calamity scaling. Preserve character/captured strength, skills, equipment effects, rewards, level schedules/caps and saves. Intentional progression walls supersede old easy-clear targets; do not buff characters to match enemies. Target complementary eight-slot +5 builds with four matching Omnic and a suitable Master for Calamity. Keep the four-Omnic maximum and permit any legal squad to attempt: difficulty only, no gear entry gate, clever builds may outperform rarity. Restart historical current encounters once under shared rules4 with frozen squad/gear and saved rewards retained. | Owner explicitly requests exponential enemies that outgrow characters and endorses difficulty walls; selects game-wide scope, retains four-Omnic cap and chooses difficulty-only over equipment admission checks. [Curve and preservation](combat.md#smooth-exponential-pursuit-and-intentional-walls-d-319), [measured Calamity walls](calamity-mode.md#isolated-stats-and-measured-difficulty). |
| D-318 | Archive/copy all18 delivered Calamity originals, including the follow-up Last Scarlet Bloom; remove only reviewed boss/chest backdrops offline and preserve arena pixels, subject colors and painted shadows. Install12 bosses plus3 shared tier chests/3 shared tier arenas across all relevant surfaces, with byte URL revisions, reviewed facing/scale and display-only fallback for pre-art snapshots. Install approved Heavenfall Seraph/White Pyre Hierophant replacements under the same IDs, preserving both source/export generations and settings/hash history. Remove verified duplicate root copies at owner request. No gameplay, reward, RNG or account changes. | Owner requests background removal, copying and full wiring of delivered Calamity artwork, then root cleanup, supplies the missing Rose boss and explicitly requests both updated boss PNGs be processed and wired. [Intake/reproduction](art-workflow.md#calamity-delivery-intake-d-318). |
| D-317 | Prepare remaining-art Midjourney prompts without duplicating installed assets. Calamity uses3 chest images total (Slayer/Master/Omnipotent), shared across all activities, and3 arena images total (EX+1/2/3), also shared across all activities. Keep12 activity-specific bosses, one image per boss across levels. All27 native mechanic symbols sit over trophy-like crest/pedestal backings in their character palettes, with the symbol dominant and the flat cutout key separate. Preserve names, IDs, rewards and mechanics; no image installation is implied by prompts. | Owner requests all missing item/screen art, explicitly selects three tier-shared chest images and then the same sharing policy for arenas, and specifies trophy-like backgrounds for character-mechanic icons. [Current45-image queue](../Art/Remaining%20Artwork.md). |
| D-316 | Implement the complete16 native identity replacements, including explicit ally targeting, finite Cover/Foundation, Instructions, deterministic timing and typed fixed-effect provenance. Adapt dependent equipment while preserving all133 IDs/investments/art/acquisition. Restart historical current encounters under shared rules version3, retaining frozen teams and saved rewards. Tune proposed coefficients/support amounts against measured progression/endgame results, preserving base stats, enemy strength, costs, recovery, budgets and victory thresholds; explicitly retain unequipped Lv38/Evo2 Infernis solo material-dungeon entry clears. Publication remains separately authorized. | Owner requests implementation of `docs/character-identity-redesign.md`, chooses equipment adaptation/current-encounter restart, approves measured numeric tuning and reconfirms the solo-clear requirement. [Current kit/tuning contract](character-identity-redesign.md), [all133 compatibility rows](character-conduit-compatibility.md). |
| D-315 | Implement Calamity's36 optional single-boss EX stages and Inventory chest transactions with neutral placeholder art. Owner delegates final boss patterns, exact shared-across-tier activity bundle tables and measured difficulty tuning; approves free entry/no defeat penalty, verifiable-final-clear-only unlocks (unverifiable historical clears require replay) and no new arena/header/audio work. Preserve ordinary stages, caps, saves and reward streams; coordinate client/server publication separately. | Owner requests implementation of `docs/calamity-mode.md` now and explicitly accepts delegated finalization. [Current contract, exact tables and benchmarks](calamity-mode.md). |
| D-314 | Present battle errors as a short-lived, fading, pointer-transparent bottom overlay, not an in-flow panel. Preserve accessible reporting, logging, focus and existing gameplay availability; restart lifetime on replacement and cancel timers on render/disposal. | Owner reports red error text pushing the battlefield upward and requests a nonblocking fading overlay. [Contract](combat.md#nonblocking-battle-errors-d-314). |
| D-313 | Implement all85 ordinary and48 Master rows of D-302, including flagged resurrection/action/routing/kit transformations, removal of unlisted stat bundles and explicit ordinary0..5 scaling. Preserve IDs, investments, artwork, economy and native character kits. Restart historical current encounters under rules version2, preserving frozen squad/loadout and already saved rewards, with a fresh receipt and visible notice; stale commands must not execute during restart. Share effects, frozen state and authoritative persistence across client/server. | Owner requests implementation of all redesigns in `docs/conduit-redesign.md`, continues the work and explicitly chooses restart rather than mixed legacy/current encounters. [Approved contract](conduit-redesign.md). D-311 character redesign and Calamity remain unapproved for implementation; publication is separate. |
| D-312 | Prevent already-owned ordinary Conduit names from dropping from Machines enemies. Successful rarity rolls choose equally among remaining unowned names in that rarity; completed rarities grant no Conduit, compensation or cross-tier reroll. Preserve tier odds/gates, independent RNG, banner bonuses, Master chests and historical holdings/upgrades. Apply to offline/online, successive kills, Continue/Replay/resumed runs and account-specific View Loot. | Owner requests no duplicate enemy Conduit drops and explicitly selects unowned-only within rarity, with nothing awarded for a completed rarity. [Contract](awaken-the-machines.md#unowned-only-enemy-conduit-drops-d-312). |
| D-311 | Redesign all16 Element-Bearers for mechanically distinct identities, actions and play patterns, not renamed/recolored/shared rotations; explicitly separate Infernis from Crinso. Owner chooses a complete sixteen-kit proposal for review before implementation. Future direction supersedes the shared-loop simplification as a redesign constraint, but live kits remain unchanged until approval. Individual proposed mechanics/numbers and D-302 equipment compatibility require review. | Owner reports copycat kits and selects complete roster review. [Audit, full proposed kits and acceptance criteria](character-identity-redesign.md). |
| D-310 | Show each viewed character's shared element medal/name in its detail-header tags, including captured members' actual combat elements. Retain medal/portrait DOM across tabs and upgrade refreshes, remove duplicate plain-element prefix text and preserve all mechanics. | Owner requests the matching element medal in the supplied Crinso character-menu header. [Contract](menus-and-inventory.md#character-header-element-medals-d-310). |
| D-309 | Expand the evolution captured-copy selector into a responsive full-width area, with larger portraits/cards, clear protection reasons, eligible-first ordering and live selection progress/highlights. Preserve exact-count eligibility, explicit permanent-consumption confirmation, costs and atomic validation. | Owner screenshot shows the cramped captured-copy list and requests a bigger, more dynamic screen. [Contract](evolution-fodder.md#expanded-evolution-picker-d-309). |
| D-308 | Plan Calamity for the two currency farms, Heaven/Abyss, Machines, Crimson Roses and all six material dungeons:36 stages, one activity-specific boss at145/160/185, same identity per activity. Normal final clear then sequential EX clears permanently unlock; unlimited replay guarantees one EX+Slayer/Master/Omnipotent Inventory chest and no ordinary kill drops/captures/recruitment. Opening grants100k/250k/500k Prismatica,50/70/100 Null-Prismatica,3/5/7 independent activity-table bundles; Omnipotent additionally grants two existing Cosmic Grand Master Chests. Red/white energy against black/white materials, unique activity chest art and explicit unforgiving entry warnings. | Owner requests planning and explicitly selects scope, unlimited guaranteed chests, independent bundles, existing selectable Master chests, sequential unlocks and chest-only kills. [Planning contract; remaining boss/table/tuning proposals](calamity-mode.md). No implementation authorization inferred. |
| D-307 | Show the held squad member's attack grid and execute that member's direction in all three positions, including captured copies. Mount the viewport-positioned guide outside staggered unit buttons, retaining element accents, action restrictions and cancellation cleanup. Reconfirm D-303 cumulative leveling costs without overriding D-305's captured level60 ceiling. | Owner reports only the leader's hold grid appears and asks to wire the pasted progression rules throughout. [Interaction](combat.md#per-member-holddrag-attack-grid-d-307), [recipe](units-and-progression.md#cumulative-leveling-rarities-d-303). |
| D-306 | Add Max Level beside single-step Conduit upgrading, using character Max Level semantics: highest affordable target through+5, sum unchanged rarity-aware costs, preview current/target effects including penalties, confirm and save all steps atomically. Preserve copies, other resources/names, equipment and active run snapshots; Masters remain non-upgradeable. | Owner requests Conduit Max Level like characters, showing the existing one-step upgrade screen. [Contract](conduit-upgrades.md#max-level-d-306). |
| D-305 | Cap every owned captured Elemental-Devourer at60, including Roselius/banner awards. Higher-level captures join at60; valid historical levels above60 normalize read-only and persist on the next successful save. Keep form, source-stage skills, UUIDs, locks, gear and holdings. Single/Max leveling and resumed online snapshots enforce60; preserve current HP/shield proportions and turn/Gauge state. Enemy levels, capture chances/eligibility and Element-Bearer progression remain unchanged. | Owner requests a maximum60 and restoration to60 for captures from higher-level enemies. [Compatibility and validation](character-instances.md#level-60-ceiling-d-305). |
| D-304 | Add Unequip All directly on the viewed member's Conduit loadout, clearing ordinary slots and their Master in one atomic offline/online operation. Captured copies clear ordinary gear only. Preserve unlocks/upgrades, other members and active battle snapshots; disable on empty equipment. | Owner requests immediate unequip-all and explicitly selects ordinary plus Master. [Screen contract](menus-and-inventory.md#dedicated-conduit-loadout-page-d-238). |
| D-303 | Add cumulative higher-rarity leveling costs for all Element-Bearers and captured Elemental-Devourers: one Uncommon from destination31, Rare46, Epic61, Legendary76 and Omnic91, keeping Common quantities, currency and specialty costs. Roses/Roselius use equivalent Rosethorn tiers; Rose Evo5/6 Soul surcharge adds to the new Omnic cost. Preserve saved levels/holdings and unchanged evolution/drop rules; no retroactive spending. | Owner requests higher-rarity level costs, explicitly includes all squad members/Rosethorn equivalents and selects the cumulative31/46/61/76/91 schedule. [Recipe](units-and-progression.md#cumulative-leveling-rarities-d-303). |
| D-302 | Design a comprehensive rework of all85 ordinary Conduits and48 character Masters, with mechanically distinct roles across the whole character kit. Creative mechanics may alter any combat feature; ordinary upgrades should scale special abilities with explicit caps. Preserve ownership/upgrades/art/acquisition. Owner chooses a complete design roster for review before implementation; individual mechanics/numbers are proposals, not approved/live changes. | Owner rejects repetitive equipment, explicitly includes all133, authorizes unrestricted creative proposals, chooses special-effect scaling and selects review-first. [Complete roster and boundaries](conduit-redesign.md). |
| D-301 | Add Replay stage directly to every staged victory, including final stages, using fresh HP/Gauge/receipt IDs and the frozen run team while keeping all saved rewards. Audit live drops against stage-specific View Loot tables and synchronize the stale hosted server; retain authored probabilities, no retroactive awards. | Owner requests replay and reports advertised drops missing in the published online game, then approves server deployment/verification. Hosted version12 still excluded Story Uncommon belowLv23. [Contract](free-battle.md#victory-stage-replay-and-online-loot-parity-d-301). |
| D-300 | Remove Skill1/Skill2 cooldowns from all Element-Bearers and captured Elemental-Devourers, including resumed old runs. Preserve Gauge costs, one action per turn, missing slots, enemy schedules and all Last Flare restrictions, including captured ultimate cooldowns and next-turn recovery. | Owner requests abilities usable on successive turns except Last Flare and explicitly includes captured squad members. [Contract](combat.md#successive-turn-squad-abilities-d-300). |
| D-299 | Separate battlefield sprite silhouettes from scenery using a static neutral light/dark contour on sprite images. Apply to both sides, including unselected enemies and captured copies; preserve artwork colors/bytes, sizing, facing, selection/ultimate cues and fallen treatment. | Owner screenshot shows a green Mossplate Beetle disappearing against Botanic scenery and reports enemies are hard to see. [Contract](combat.md#battlefield-silhouette-contrast). |
| D-298 | Use the same evolution-based battlefield sizes for every Element-Bearer and both sides, with no solo enlargement. Size enemies by reviewed artwork identity: small creatures remain small, substantial beasts/colossi appear larger, and captured copies retain their species size across activities. Preserve mobile ratios and allow cramped landscape readouts to scroll. | Owner requests consistent character sizes and clarifies that enemy size should follow whether its artwork depicts a large or small creature. [Contract](combat.md#artwork-led-battlefield-sizes). |
| D-297 | Story enemies always include Uncommon material rolls from the first encounter, with chance scaling linearly from25% at Lv1 to80% at Lv55, matching Story reward messaging and live loot tables. Keep Common guaranteed, quantities/IDs unchanged, and apply consistently across combat, save validation and Collections loot views. | Owner reports Story mission text promises Common+Uncommon while early encounters only dropped Common and asks for cross-game reward-rate consistency. |
| D-296 | Keep every enemy image/SVG inside its own fixed contain-fitted artwork row above card labels. Move the existing Collections containment contract into shared glossary styles, retaining220px base/11rem Collections slots, original art and undiscovered silhouettes. | Owner supplies late Machine silhouettes overlapping their names/descriptions. Current Collections already passes containment checks; shared styles are reinforced for all glossary contexts. [Validation](archives-and-elements.md#shared-enemy-artwork-containment-d-296). |
| D-295 | Move every enemy's drop table out of gallery cards into View Loot dialogs, preserving defeat-discovery gates and exact stage amounts/rates. Add View Details to each Conduit drop using shared upgrade-aware effects/lore/acquisition reference; preserve parent loot selection/scroll, nested-dialog focus/Escape and account data. | Owner reports long tedious enemy Conduit loot tables and explicitly requests View Loot below enemy descriptions and View Details for Conduits. [Contract](archives-and-elements.md#enemy-loot-and-conduit-details-dialogs-d-295). |
| D-294 | Award5x existing currency/material/component quantities on every final-boss kill and replay. Include all six Story regional bosses; preserve earlier payouts, rare-drop/capture/recruitment chances, Conduit/chest counts, recruitment conversions and separate one-time bonuses. Keep original RNG sampling and one atomic per-kill save; deploy validated authoritative engine for signed-in play. | Owner selects5x quantities, each Story region's final boss, and explicitly approves online deployment. [Exact scope and examples](free-battle.md#repeatable-final-boss-loot-d-294). Supersedes D-290's final125 BMC payout only: base curve stays125, final award625. |
| D-293 | Make acquired Machine Conduits prominent actual-receipt loot stacks with rarity/palette beams and bright base glares. Increase every enemy-death drop stack by exactly50%, including captured creatures; wrap/clamp enlarged loot on phones while preserving pickup timing, reduced motion, rewards/RNG and saves. | Owner explicitly requests Machine Conduit loot beams and a50% size increase for all dropped items, including creature copies. [Visual contract](free-battle.md#larger-death-loot-and-machine-conduit-beams-d-293). |
| D-292 | Make the shared Back flow own results/toolbar battle exit and its single online quit. Return resumed battles without in-memory callers to Gameplay instead of failing navigation after deleting the session; preserve actual callers, explicit failed/ambiguous-request retries and saved rewards. | Owner reports Quit after failure or during battle does not return and instead reports a missing session. [Exit contract](free-battle.md#reliable-battle-exit-d-292). |
| D-291 | Reorganize Collections with compact top filters, separate results/management controls and naturally scrolling galleries. Repair true hidden states, Reset/selection-label synchronization, captured-form silhouettes and creature-art containment; preserve gallery/filter DOM, caller-history scroll, accessible dialogs and all account/discovery rules. | Owner reports the Collections screen is buggy and messy and explicitly requests reorganization and working controls. [Layout and validation](archives-and-elements.md#collections-layout-and-controls-d-291). |
| D-290 | Guarantee Broken Mechanical Components from every defeated Awaken the Machines enemy. Start at3 per enemy at stage1 and scale linearly, rounded to whole units, to125 at stage100; ordinary/boss use the same stage amount. Preserve isolated RNG streams, atomic per-kill saves/receipts and existing upgrade costs; no extra clear or retroactive awards. Supersedes D-139's chance/quadratic component curve. | Owner explicitly requests guaranteed stage-scaling drops and selects about125 for the final stage. [Drop contract](conduit-upgrades.md#implemented-editable-first-pass-balance). |
| D-289 | Strengthen game-wide early/midgame hostile scaling and make equal-level, equal-rank enemies use identical complete stats and level-based scheduled skill power in every activity. Remove Story discounts and mode/species stat overrides; retain intentional boss rank, enemy count, authored identities/rewards and saved captured skills/active encounter snapshots. Deploy the validated shared battle-server update so signed-in play receives the same tuning as localhost. Supersedes D-288 hostile coefficients/endpoints and D-192 Story discounts, not linear playable growth. | Owner reports all six regions too easy, requests consistent enemy strength and a struggle against higher-level foes, confirms signed-in testing and explicitly authorizes deployment. Numeric tuning is developer-selected. [Current contract](combat.md#consistent-level-and-rank-difficulty-d-289). |
| D-288 | Replace cubic playable growth with additive linear level/evolution stats and smoothly accelerating hostile curves across all modes. Rebalance captures too so their former huge HP cannot bypass progression. Preserve caps/costs, ownership, skills, RNG/rewards, mitigation and activity access; late benchmarks use real Conduits and complementary squads. Supersedes D-052/D-192 numeric growth only. | Owner reports same-level enemies being trivial and explicitly confirms that progression should increasingly require Conduits and a reliable team. Numeric endpoints are developer tuning, not individually owner-specified values. [Current balance and validation](combat.md#progressive-build-reliance-d-288). |
| D-287 | Right-click an ally now performs Normal Attack against the selected enemy, equivalent to drag-down and the Normal Attack menu button. Defense remains available through Battle menu with unchanged mechanics. Update all active help and input descriptions; supersedes D-029's right-click Defense mapping only. | Owner explicitly requests the new shortcut across gameplay, modals, tutorials and documentation. [Input contract](free-battle.md). |
| D-286 | Keep combat presentation responsive under delayed frames: use elapsed-time VFX progress, skip expired rendering, read live speed and cancel both effect/sprite layers for Reduce motion. Bound gameplay transport waits at30 seconds with explicit ambiguous-outcome errors and same-request retries; never reroll or simulate a replacement action. | Owner reports a transient disabled cursor and asks for fluid, optimized combat. Exact incident was not reproduced. [Playback and recovery](combat.md#canvas-ability-previews-and-rendering-validation). |
| D-285 | Preserve microtransaction and PayPal guidance in a future design document only. Do not enable purchases, select prices or deploy payment services in this task. | Owner requests saving the discussion for later. [Proposal and open decisions](Future%20Plans/microtransactions-design.md). |
| D-284 | Make bloom functional through shared effect-only emission/blur compositing in studio and battle. Smooth all seven archetypes with elapsed-time stepping, eased release, decaying light and character-specific Last Flare refinements; prefer localized coherent radiance over a screen-wide white wash. Preserve actual recipients, Last Flare-only banners and all combat/account behavior. | Owner requests working bloom and a clean, fluid all-character animation polish, authorizing bloom/light techniques. [Rendering and validation](combat.md#canvas-ability-previews-and-rendering-validation). |
| D-283 | Show ability portrait/banner cut-ins only for Last Flare/ultimate actions; ordinary Skill1/Skill2 and enemy skills skip them. Preserve battlefield VFX, existing ultimate timing/speed/reduced-motion behavior and combat mechanics. | Owner requests banners only on Last Flare. [Cut-in contract](free-battle.md#skill-portrait-cut-ins-and-enemy-skill-kits). |
| D-282 | Render ability VFX on every affected living ally/enemy, including the caster for support; mixed abilities cover both sides and lethal hits retain pre-impact anchors. Use independent per-recipient simulations on one canvas/impact timeline. Remove legacy field impact blooms, signature stars/pentagrams and trails; preserve portrait cut-ins, actual statuses and combat mechanics. | Owner requests correct multi-recipient placement and removal of leftover old blooms/icons. [Rendering contract](combat.md#canvas-ability-previews-and-rendering-validation). |
| D-281 | Crossfade song swaps over1.6 seconds using two bounded playback decks, starting after incoming playback succeeds; fade undelivered destinations to silence. Preserve device volume/mute, hidden-tab pause, same-track position and error reporting/cleanup. Slow activity loading curtain fade-in and fade-out from220ms to800ms each, retaining ease-in-out, input locks, readiness and reduced-motion skips. Supersedes D-280's hard music swaps, not assignments or combat timing. | Owner requests songs fading into one another and slower fades to/from black. [Music contract](../Music/README.md) / [Activity transition](free-battle.md#activity-loading-and-encounter-entrance). |
| D-280 | Install the seven owner-delivered root MP3s: Celestial Pilgrimage for title/nonbattle menus, six region themes shared with their explicitly named material dungeons. Preserve original bytes and hash provenance, use one interaction-gated looping player, device-only volume/mute, hidden-tab pause and same-track continuity through Settings/Continue/Retry. Undelivered modes stay silent, no regional substitutions; no combat/save/RNG or sound-effect changes. | Owner's delivery and request to wire tracks to the proper game modes. [Assignments and reproduction](../Music/README.md#installed-soundtrack-d-280). |
| D-279 | Replace the character-specific ability sound pack with five shared cues in one file: unchanged Normal Attack/Defense plus default Skill1, Skill2 and Ultimate crystal/energy releases. Use concrete shattering, rushing hiss, pressure pulses and brief bell-like resonance to convey mythic power; quick onset and increasing weight without cinematic buildup. Preserve passive accents unchanged. Supersedes D-276/D-278's per-character pack, not passive rules; generation only. | Owner reports the generator cannot interpret the detailed character prompts and explicitly requests shared elemental power sounds. [Consolidated pack](../Music/sound-effects/character-abilities.md). |
| D-278 | Revise all16 ultimate/Last Flare sound briefs into quick, snappy one-shots like ordinary skills: immediate onset, one powerful main event and clean short tail, targeting1.2-1.5 seconds. Greater power comes from weight/texture rather than cinematic buildup, duration or painful volume. Preserve real weapons and support/mixed-effect identities; generation only. | Owner's explicit correction to the ultimate effect format. [Ability prompts](../Music/sound-effects/character-abilities.md). |
| D-277 | Extend the SUNO soundtrack briefs to remaining Story regions Stillhalo/Riftbound and every current battle activity: Training, six material dungeons, Heaven/Abyss, Treasury/Sanctuary, Roses, Machines and all three Elemental War trials. Preserve170 BPM instrumental orchestral rock/metal identity, unique location motifs, optional wordless choir and no lead vocals. Generation only, no runtime audio or future-chapter implementation. | Owner's request for the rest of the stages and game activity modes. [23-cue library](../Music/README.md). |
| D-276 | Add ElevenLabs Sound Effects briefs for every currently playable human character's two skills and ultimate, plus shared default Attack/Defense. Include optional passive/charge accents with honest trigger/silence boundaries. Preserve real weapons, support-versus-damage distinctions and voiceless nonmusical one-shot design; generation only, no audio/runtime integration or new gameplay triggers. | Owner's explicit all-character ability/default-action sound prompt request and ElevenLabs Sound Effects screenshot. [Prompt library](../Music/sound-effects/README.md). |
| D-275 | Preserve the owner's future seven-chapter main-story outline in spoiler documentation only: Rise's Chapter1 transcription trail and moral reversal, Let's wreck/note/wisp, Nyrasma (5x25), pursuit to Brink of Oblivion (3x25), finding Rise, survival-driven alliance, confronting Let and final coexistence/Let acquisition. Defer all creator stats/elements and implementation. | Owner's explicit future outline and instruction not to implement. [Story roadmap](Future%20Plans/story-roadmap.md). |
| D-274 | Create the Music library and five SUNO-ready instrumental cue briefs: Main Theme, Emberwake, Glasswater, Stormspan and Rootstone. Epic orchestral rock/metal at170 BPM, singing lead guitar rather than a vocalist, gentle piano/pads, optional wordless choirs, crushing rhythmic peaks and celestial bridge/harmony finale. No lyrics, solo vocals, generated audio or playback wiring. | Owner's explicit cue list and sound direction. [Music library](../Music/README.md). |
| D-273 | Give every Play activity group4rem plus bottom safe-area clearance after its final information/control, with matching scroll-padding. Preserve full information, natural scrolling and targets rather than compressing/clipping content. | Owner's Event screenshot and request for ample bottom room across Play modes. [Menu contract](menus-and-inventory.md#play-bottom-clearance-d-273). |
| D-271 | Replace Inventory's dense Information wall with four optional concise topics. Add live name search and combined item-type, rarity and element filters with Clear and honest match/empty/error states. Use actual item/recipe affinities, shared selection panels and transient history; preserve holdings, disclosure choices, item DOM, Details and chest actions. | Owner's Inventory Information screenshot, search/filter request and explicit selection of item type, rarity and element filters. [Menu contract](menus-and-inventory.md#inventory-search-filters-and-concise-information-d-271). |
| D-269 | Adopt the owner's Let/Infinity and Rise/Nothingness founding history, shared creation and later wars/split souls, human Element-Bearers versus element-stealing Elemental-Devourers, six emotional themes and destroyed collaborative Machine prototypes. Reconcile character, Story, creature, Conduit and accessible information lore; keep the soul search unresolved and gameplay/art/saves unchanged. | Owner's complete world-origin narrative and explicit request to update all in-game lore. [Canon and scope](world-lore.md). |
| D-268 | Make Inventory holdings sections independently expandable/collapsible and move optional item explanations into styled Details dialogs. Preserve complete names, aligned card rows, exact upgraded effects/counts, real material uses, chest opening, native keyboard/focus behavior and transient history state. Inspect all ordinary and Master Conduit artwork for background remnants, preserving authored effects and painted ground shadows. | Owner's Inventory screenshots and explicit collapsible sections, optional descriptions/Details and full Conduit PNG review request; previously confirmed painted-shadow preservation. |
| D-267 | Rework captured Elemental-Devourer detail screens like the compact Element-Bearer screens: separated Stats & Skills, Level, Sale and Conduits views, compact identity and lock/squad controls, no duplicate collection/equipment-count header links. Preserve exact copy stats, retained abilities, fixed forms, level120 cap, costs, sale choices/protections and transactions. | Owner's captured-detail screenshot and explicit request to match the reworked character screens. |
| D-266 | Fit Evolution's preview, all seven stat deltas, costs, eligibility and action together on desktop without page scrolling. Use the exact Collections unreached-portrait silhouette treatment rather than a white-backed cutout. Preserve explicit captured-copy selection, contained scrolling for uncapped lists, readable values,44px actions, mobile page scrolling and all transactions. | Owner's Evolution screenshot and explicit scrolling/silhouette correction. |
| D-264 | Master Conduits stay globally enabled as always-active enhancements for their named bearer, recurring on every qualifying native outcome without once-per-round activation/bank limits. Owner chooses bearer enhancement, not a mandatory squad-wide aura. Do not copy intrinsic/passive effects: add complementary mechanics instead. Preserve bounds, nonrecursive sources, costs/recovery, stable ownership/equipment IDs and ordinary Conduit rules. | Owner's correction of Master activation/passive duplication and explicit selection of recurring bearer enhancements. |
| D-265 | Trim the bearer detail header by removing duplicate All Element-Bearers and Conduits/count buttons; keep sidebar collection and Conduits sub-menu. Compact header, sidebar, Stats and Skills spacing so desktop details require minimal/no scrolling, retaining readable exact values, complete portraits, ability dialogs and44px actions. | Owner's screenshots and explicit compact character-detail request. |
| D-263 | Organize profile-picture selection around the owner's collection/detail reference: near-full-viewport native dialog, grouped equal-height cards, search/status/category filters, unlock counts, navigable preview, requirements/usage examples and anchored Apply/Back. Use only the existing32 character pictures plus neutral default; do not copy mock sample holdings, New tracking or unapproved categories. Preserve ownership, saves and locked-art gating. | Owner's supplied Profile pictures reference and request for organized, scaled, aesthetically coherent UI. |
| D-262 | Install all32 delivered character profile pictures. Replace31 backgrounds offline with colorful vibrant gradient mosaics in current gameplay element colors, preserving supplied character prominence/scale. Keep Omnic Flora completely unchanged, including her background. Archive/hash originals, retain root deliveries, generate shared byte-revisioned URLs for all avatar surfaces; preserve unlocks and saves. | Owner's delivered root PNGs and explicit selection to keep Omnic Flora completely unchanged. |
| D-261 | Show the complete Story world map without cover-cropping and anchor region beacons/roads to their actual elemental terrain in the installed artwork. Maintain one native-ratio coordinate canvas, numbered region legend and44px compact-map targets. Preserve art, stage navigation and progression. | Owner's screenshot: full map hard to see and locations misaligned with islands. |
| D-260 | Add real friend-to-friend private text messages and invite-only group chats using the compact Chats/Friends/Requests reference. Owner selects500-character messages,10-member groups, owner-controlled invitations/removal, unread counts, pin/mute and blocking that prevents messages/new friend requests. Omit sharing/squad/stage-invite cards. Replace generic picture choices with exactly32 earnable Element-Bearer pictures: acquisition and Omnic for each of16 characters; no creatures/intermediate forms. Acquisition requires ownership, Omnic requires reaching that form. Produce32 original square portrait prompts, preserve identity/palette, and use clearly labelled existing portrait previews until reviewed special artwork arrives. | Owner's three mock-ups and explicit answers to chat limits, features and picture scope questions. |
| D-259 | Integrate the supplied Friends reference with shared editor, searchable accepted list and Add friend/Received/Sent request sidebar. Owner explicitly selects real online/last-seen tracking. Reveal accepted-server-touch presence only to accepted friends; preserve30 cap, privacy, actions and responsive spacing. No sample controls/badges or messaging/chat implementation. | Owner's Friends screenshot and selected real-presence option. |
| D-258 | Fit signed-in Player info on one desktop screen with minimal scrolling. Keep three columns on short desktop viewports, tighten editor/progress/activity spacing and preserve all real data,44px actions and readable text. Narrow/mobile screens retain page scrolling. | Owner's current profile screenshot and explicit one-screen/minimal-scrolling request. |
| D-257 | Rebuild signed-in Player info to the owner's first compact profile reference using real game data. Owner approves meaningful missing features: stable friend codes/public Player ID,30-friend cap, forward-only online days/play-time tracking, confirmed recent activity and offline save codes. Existing username friendship remains; omit Beacon Seeker and trivial sample/demo controls. Preserve save authority, imports, privacy and global navigation. | Owner's two screenshots and clarification: almost everything should be implemented unless trivial; Beacon Seeker explicitly declined. |
| D-256 | Successful sign-in enters online automatically without another mode choice; remain online until explicit sign-out and restore authenticated sessions on reload. Autosave initialized real games every minute in both modes, with an acknowledged-success flavorful notice fading away within1-2 seconds. Preserve verification/recovery, new-account import safeguards and immediate atomic transactions. | Owner's explicit authentication/default-mode/autosave request. |
| D-255 | Title shows only Sign-in / Create Account and Play Offline. Remove title Player info, preserving account/offline behavior and Player info elsewhere. | Owner's title screenshot and explicit button request. |
| D-254 | Increase equipped Master artwork another75%, from64px to112px, preserving containment. | Owner's Master-row screenshot and explicit size request. |
| D-253 | Keep stat/form previews always visible on Level/Evolution menus; remove dropdown behavior and style headings consistently with menu controls. | Owner's growth preview screenshot and explicit request. |
| D-252 | Increase equipped Master Conduit artwork to match ordinary Conduit icon size. | Owner's Master-row screenshot and request for larger artwork. |
| D-251 | Remove redundant Loadout Buy/global Upgrade links. Retain one Store link and targeted equipped-Conduit Upgrade controls. | Owner rejects excessive cross-page links in the Loadout headers. |
| D-250 | Show actual Master Conduit artwork in equipment choices. Increase Team detail character art and move its four tabs into the unused area beside the gradient header. Preserve Squad formation sizing and transactions. | Owner's Master picker/Team screenshots and explicit layout request. |
| D-249 | Enlarge Conduit icons/text, reduce upgrade-meter dominance and prevent broken/squeezed equipped labels. Use a dedicated Details modal for complete Conduit stats/mechanics, particularly Omnic designs. Preserve equipment/upgrade behavior. | Owner's Equip screenshots and explicit request for readable art, text and Omnic information space/modal. |
| D-248 | Use concise objective stat/effect statements for ability descriptions. Remove question wording and repeated shared resource tutorials from individual abilities; preserve exact mechanics and shared reference access. | Owner rejects verbose repeated ability explanations and question-style wording. |
| D-247 | Team navigation from Home opens character detail, not the previously visited Squad editor. Preserve explicit Edit squad and history-based Back restoration. | Owner reports Team retaining formation after leaving for Home. |
| D-246 | Reduce Squad formation portraits and empty-slot frames, plus surrounding card spacing, without shrinking readable text or changing squad controls. | Owner's formation screenshot and request to resize squad portraits down. |
| D-245 | Restore the character portrait header's black gradient but stop stretching it across the page. Group All Element-Bearers/captured collection, Conduits and leader controls directly beneath the identity beside the portrait, filling nearby blank space. Preserve readable text, portrait bounds and all actions. Supersedes D-244's unboxed-header interpretation only. | Owner clarifies that excessive length and distant controls, not the gradient, were the problem. |
| D-244 | Rebuild Conduit Upgrade/Equip to the owner's images6/7: compact two-column desktop pages, contained art, four-by-two equipment slots, compact Master/bonus regions and paginated searchable/filterable owned lists instead of scrollbars. Pagination is explicitly approved to keep85 owned entries accessible without overcrowding a single screen. Mock layout does not change real Master functionality, caps, costs or equipment rules. Remove the redundant lower Team Conduits panel, add direct Edit squad, remove the long character-header black panel and move information upward. Fix Store art overlapping text; Home/Market and restored global bar remain unchanged. | Owner's seven screenshots and explicit layout request; owner selects pagination with search/filters. |
| D-243 | Restore the global navigation bar to its pre-D-242 markup/sizing/responsive layout. Remove expansion state, wrapper and Show/Hide controls; preserve prior destinations/utilities and unrelated UI fixes. Retain the content-scrolling correction so lower information remains reachable. Supersedes D-242's retractable-bar design. | Owner requests putting the top navigation bar back to what it was before. |
| D-242 | Make the global Home/Team/Summon/Play top bar thinner and retractable, not the character header. Expanded controls retain readable text and44px targets, wrapping when necessary; collapse shows the current page and Show navigation. Preserve all destinations/utilities, focus semantics, exact balances and page content without further shrinking. Expansion is in-memory across renders, starts expanded and makes no save writes. Correct the conflicting narrow menu overflow/block rules so the remaining viewport region scrolls to all information. Title/selection/battle toolbars unchanged. | Owner reports inaccessible lower page information and requests a thinner expandable/retractable top bar; explicitly clarifies the global navigation rather than the portrait header. |
| D-241 | Subdue summon result brightness: retain tier-specific anticipation and borders, but hide halo/rays/ring/sparks after reveal and remove persistent whole-art glow. Reveal art never exceeds100% scale or1.15 brightness; flash peaks at20% opacity for300/450ms. Ten-pull art uses zero-minimum grid tracks, bounded children and4px clearance to prevent intrinsic image sizes being clipped. Preserve reduced motion, Skip/Continue/Escape, saved receipts, rewards, odds and pity. | Owner screenshot and report: summon rewards are too bright and reward art is clipped. |
| D-240 | Normalize browser UI sizing: replace D-237 viewport enlargement with browser-default root text (100%, normally16px), keep supporting labels at least14px and preserve44px controls. Team uses natural content rows/start alignment instead of overlapping height-constrained panels; reduce D-235 art to11rem detail columns,3.5rem sidebar thumbs and9rem collection art. Explicit bounds contain thumbnail/Inventory/upgrade images and upgrade meters. Selection dialogs fit the viewport, with visible keyboard-focusable scrolling and unchanged choices/focus behavior. Upgrade uses two columns on laptops, with a bounded owned list, rather than squeezing names into a narrow three-column layout. Conduit loadout lists show scrollbars. No artwork-source, gameplay, stat, save or transaction changes. | Owner reports oversized browser UI, broken Team panels, clipped Conduit icons and inaccessible selection scrolling; requests normal readable sizing and properly contained art. |
| D-239 | Conduit Total bonuses keeps the unequipped base value white and colors only the net change and final equipped value: green above the base, red below it. Compare actual unrounded stats, not individual buffs or the previously equipped loadout; unchanged rows remain omitted. Your Conduits gains case-insensitive, all-keyword search across names, canonical elements, effects, stat labels, descriptions/lore, rarity and power. Show result counts and a distinct no-match message. Search is transient, retained through equipment refreshes/member switching, never saved to the wallet; slot controls and eligibility are unchanged. | Owner requested bonus color emphasis and keyword/element/description search, then clarified the base must stay white and color must reflect the final result relative to that base. |
| D-238 | Team Conduits opens as a dedicated full page matching the owner's HTML reference: Back to the selected member, title/count and squad pills above a two-column loadout with eight art/level/effect slot cards, separate Master, Total bonuses and owned Conduits list. No Team sidebar, character portrait header or growth tabs on this page. Controls use flat neutral surfaces, white selected/equipped pills and gray disabled states. Captured Elemental-Devourers use the same summary-to-full-page flow with copy-specific controls. Existing Master functionality, shared unlocks, upgrade caps, equip rules, saves and transactions remain authoritative rather than the mock's placeholder mechanics. | Owner supplied `C:\Users\creat\Downloads\Last Light.html` as the intended Conduit page layout. |
| D-237 | Menu UI scales with the viewport: root font-size is clamp(15px, max(.2vw + 14px, min(1.25vw, 2.3vh)), 22px), so wide/zoomed-out desktop windows grow every rem-based size up to 22px while the height term keeps short windows from overflowing. Phones and 1280px desktops are unchanged. | Owner report: screens looked too zoomed out and text was hard to read. |
| D-236 | Squad formation is three focal slot cards (Leader, Squad member 2/3) with large art, Change and Remove (members 2-3), plus a member picker modal with All/Element-Bearers/Elemental-Devourers filters, name search, current-slot tags and in-modal errors. The always-visible roster list is removed. Hidden backing selects, slot-N form submission, assignSquadSlot swap/leader rules and the single atomic Save are unchanged. Nerithe evolution files match the owner delivery names; left unchanged at owner direction. | Owner request: squad UI was confusing and needed a proper, clean modal design. |
| D-235 | Team detail portraits are the focal point: CSS-only enlargement of the Element-Bearer/Elemental-Devourer header portrait (square, up to ~19rem, accent backdrop), larger name, 4.2rem sidebar squad thumbs and 11rem collection card art; responsive two-column (<=960px) and stacked (<=540px) layouts. Portrait DOM/identity, data and transactions unchanged. | Owner request: character icons should be much larger and the main focus. |
| D-234 | Summon banner splash size: the Summon screen's banner hero is capped at `min(100%, 31rem)` and centered (about 75% of its previous desktop width), keeping 16:9 art, overlay title and the full-width featured 5☁E6☁Elineup. CSS-only; no banner, odds or draw changes. | Owner request: art can stay large but was too big. |
| D-233 | Heaven/Abyss sales and Elemental-Devourer terminology: Dawnthorn (Heaven) and Wraththorn (Abyss) copies of every form become sellable. The player chooses ONE payout: Null-Prismatica or one of the mode's three items (Evolution/Level/Weapon specialty item), each growing linearly 1/2/3/4/5/6 by form (Common→Omnic). `content/infusions.creatureSaleOptions` owns the options; `creatureSaleOffer`/`sellCurrencyCreature` accept an optional `saleOption` (also on the online operation), reread the exact copy, keep locked/squad/Conduit protections and overflow rejection, and commit payout + removal in one write. Treasury/Sanctuary/Roselius payouts are unchanged. All player-facing prose now calls creatures **Elemental-Devourers**; internal IDs, file names, CSS hooks, data attributes, save keys and function names are unchanged. | Owner request; 1-6 linear amounts are developer tuning under delegated balance authority. |
| D-232 | Status messages and creature sales: the shared `#status` line becomes a dark, toned toast (error/success/info inferred from the existing message wording, icon + title + message, ÁEdismiss, auto-dismiss 9s/4.5s/6.5s; pending online retry stays persistent with its button). Selling the copy currently open in Captured Creature detail returns to the creature list; a stale capture detail (sold/removed copy, including Back history) falls back to the list instead of throwing. Sale rules, protections, payouts and atomic writes unchanged. | Owner screenshots: white pill warnings looked undesigned and sales reported "Creature was not sold"  Ethe sale had actually saved, then re-rendering the removed copy threw and was misreported. |
| D-231 | Level-up/evolution result layout: portrait art is bounded to its stage (flex wrapper, contained image, stage-sized halo) so it never overlaps the name/level text; the level/evolution change is a high-contrast accent badge beside stars/rarity; only changed stats render as cards (before ↁEafter plus delta chip, red edge for decreases) and unchanged stats collapse into one muted "Unchanged" line with current values, or "No stat changes." if none moved. Two-column cards on phones. Exact formatStat values, saved-before-presentation flow and reduced motion unchanged. | Owner: "Level-up modal could use some work" (screenshot showed art covering text, clipped halo, four "Unchanged" cards). |
| D-230 | Tiered summon reveals for 5-star and 6-star pulls | Owner asked 5-star pulls to change the pull screen colour/animation and 6-star pulls to be extremely radiant. Pulls with a 5-star character (including duplicates that convert) use a gold theme with rays, ring, sparks, a longer portal and a reveal flash; 6-star uses a rainbow prismatic theme with faster rays, more sparks, a longer multi-spin portal, rainbow label and glowing art. 10-pulls use their highest star and highlight those tiles. Presentation only: odds, pity, saves and rewards unchanged; reduced motion keeps colours without animation. |
| D-229 | Conduit loadout page mirroring owner mock-ups | Owner asked the Conduit menus/slots to copy the supplied layout and show Conduit art and levels. Team > Conduits is now a loadout page: header with count and squad tabs, Master card plus 2x4 slot cards (art, upgrade pips, effect, level/next level, Upgrade/Unequip/swap), Total Bonuses and a Your Conduits list with Equip buttons. Overview gains a Conduits summary card and the header a Conduits n/8 chip. Uses the existing equipConduit transaction (online and offline); no economy, save or rule changes. |
| D-228 | Plain wording instead of "authored" | Owner did not understand "authored" on Conduit and ability text. Player-facing text now says "from your abilities" (character-ability effects), "Conduit shield" (formerly non-authored shield) and "your <resource>" (formerly intrinsic); battle log says "(Conduit effect)". Rules, triggers and numbers are unchanged; internal code identifiers keep the old names. |
| D-227 | Larger squad art in battle | Owner said three-member squad art was too small. On screens wider than 760px, squad allies now size from the battle arena (container query: up to 38% of arena height and 24% of arena width) and overlap their transparent cutout margins, roughly 250px to 305-405px on desktop; phones raise squad art to 17dvh/16dvh. Solo and enemy sizes, facing, offsets and combat are unchanged; all units stay inside the arena. |
| D-226 | Unique Master Conduit effects and delivered Master art | Owner said many Masters read as copies. 36 of 48 rules were rewritten (12 kept) so each character's three Masters use different triggers and payouts tied to that kit and role. New bounded outcomes: `strike` (Conduit damage reduced by Defense, no RNG, shield absorbs first, never on Defense rules), `charge` (adds the owner's own kit resource, capped at 3), `weaken-clock` (extends only the owner's Weaken, max 3), team-wide (`all-allies`) recipients and a below-half-HP condition. Masters still never scale with Conduit upgrades, revive, grant missing skills or touch rewards/RNG streams. Delivered images are installed with reviewed per-source cleanup and byte-derived URL revisions; originals preserved. [Master Conduits](master-conduits.md). |
| D-225 | Linear Story Prismatica; Treasury builds on it | Owner request. Story per-kill Prismatica is now linear by enemy level (minimum 5+2*(level-1), maximum double: 5-10 at Lv1, 113-226 at Lv55), applied in battle, Story reward validation and Story loot tables. Crownfall Treasury pays the same Story amount at its entry level (133-266 at Lv65, previously 100-200), then multiplies it by 1+19*((level-65)/55)^2 up to 20x at Lv120 (4,860-9,720, previously 1,000-2,000). Training, dungeons, Heaven/Abyss, Sanctuary, Machines, Roses and War keep their existing curve. Constants live in content/loot-random.ts; values are developer tuning under owner-delegated balance. Player copy is generated from the formulas. No save, RNG-stream or first-clear bonus changes. |
| D-224 | Unavailable buttons are gray | Owner saw disabled Level up/Evolve still showing the accent fill. A final rule in presentation/button-style.css (loaded after other menu sheets) gives every disabled or aria-disabled button outside battle a gray fill, gray border, muted label, grayscale icons and a not-allowed cursor, overriding leader/element/gold styling. Battle chrome keeps its own disabled states. Presentation only. |
| D-223 | Critical Rate above 100% can become Elemental Crits | Owner request. Conduit percentage-point bonuses no longer cap Critical Rate at 100% (base growth cap .75 unchanged). A hit's chance is the actor's rate plus one-hit bonuses; at or below 100% nothing changes, including RNG. Above 100% the hit always crits and makes one extra seeded roll: (rate - 100%) chance, capped at 100%, of an Elemental Crit dealing 1.5 times the normal critical multiplier. Events carry `elementalCritical`; battle shows a rainbow ELEMENTAL CRIT number (static under reduced motion). The Character stat panel shows the Elemental Crit chance when above 100%. Enemy crits unchanged. [Combat](combat.md#elemental-crits-d-223). |
| D-222 | Define every character term where it is used | Owner found Tizu's Oceanic Protection unexplained. Each character's own counter (Infernic Embers, Oceanic Protection, Botanic Renewal, Atmospheric Charge, Rose Grace, Thorn Aegis, Rose Duality) now has a plain summary in content/kit-pilots.ts that says what it is, where it shows, how to earn it and what spends it. Every ability that spends one appends "What is X?". The passive/resource chip and the battle health-bar tooltip use the same summary. Copy says "charges" consistently. Burn abilities explain that Burn hits during two enemy phases, ignores Defense and replaces older Burn; passives that mention Gauge explain it. Copy only: no stats, RNG or saves changed. |
| D-221 | Accounts add online play only | Owner confirms that playing does not require an account. An account only adds online play, friends and the public profile. Offline play already covers every activity, summon, upgrade, the Material Exchange and the Conduit Store through local atomic transactions. Profile frames and the public profile stay online perks by owner choice; their copy now says so instead of a generic sign-in message. |
| D-220 | Split Gameplay information into a selectable topic menu | Owner rejects the long wall of text and asks for a sub-menu of game modes to click and learn about. One topic shows at a time with a back button; rules text is unchanged. [Contract](menus-and-inventory.md#information-topic-menus-d-220). |
| D-219 | Show banner Element-Bearers in a compact strip below the banner art | Owner asks to put the banner's 5-star and 6-star characters under the banner, uncluttered. Show portrait, short name and owned mark grouped by star tier; rates stay only in the Rates & Information dialog. [Contract](summoning-and-economy.md#featured-characters-strip-d-219). |
| D-218 | Split the Material Exchange into normal and Rose event categories, sell 1/5/10 quantities and add a 10-pull | Owner requests Normal Game Materials and Limited-time Event Materials categories, with Rose materials sold for a lot of Prismatica. Event purchases warn that the materials are only for Rosetta, Thornia and Crinso, with Purchase, Back and Do not show again buttons. Every product has 1/5/10 buttons, and banners get a "Summon 10-Pull" for 100 Null-Prismatica. Owner picks prices of 2,500/7,500/25,000/75,000/250,000/750,000 per Common→Omnic Rose material, allows offline purchases, and has "Do not show again" hide future warnings but cancel the current purchase. A 10-pull is ten sequential ordinary draws (pity, ownership and bonus rules carry across) saved in one write. [Exchange](menus-and-inventory.md#material-exchange-categories-and-10-pull-d-218), [10-pull](summoning-and-economy.md#summon-10-pull-d-218). | Add a development-only isolated all-unlocked debug profile | Owner requests `Iamthelight` on menus and chooses a localhost/development-only temporary profile preserving real offline/online accounts, with max-level/evolution characters and all gameplay ownership/stages/resources. Use memory-only persistence, explicit DEBUG/Exit, production/input/combat/dialog gates and no real save-management or online operations while active. [Contract](menus-and-inventory.md#isolated-development-debug-profile-d-217). |
| D-216 | Separate character growth/equipment and open ability details in dialogs | Owner requests an organized Conduit sub-menu with slots, readable level/evolution material information with minimal scrolling, and clickable detailed skills. Owner chooses a dedicated equipment area with a Restore/Upgrade link, not combined equipment/restoration. Use persistent Stats & Skills/Level/Evolution/Conduits areas, visible resources/actions and optional previews; preserve portrait, real costs, equipment and atomic transactions. [Contract](menus-and-inventory.md#organized-team-sub-menus-and-ability-dialogs-d-216). |
| D-215 | Fix collapsed and overlapping Inventory panels | Owner reports broken Inventory. Replace fixed fractional rows with natural-height page-scrolling content, explicitly group currencies and span Masters/chests across the grid. Keep simultaneous holdings panels, compact decorative empty slots, exact counts and unchanged transactions. [Contract](menus-and-inventory.md#inventory-panels-without-collapse-d-215). |
| D-214 | Replace all new banner creatures with materials up to Rare | Owner requests elemental material pulls and event-specific materials, confirms replacing duplicate creature conversions too, explicitly excludes above-Rare bundles and approves existing50:30:17 Common/Uncommon/Rare weights with tuned quantities/larger Rare duplicates. Bundles10/6/3; duplicates15 Rare. Standard chooses six elements equally; Roses uses Seed/Bud/Bloom. Preserve EB odds,10 cost,80/150 pity, bonus, atomic saves and all historical creature ownership/provenance. [Contract](summoning-and-economy.md#material-banner-rewards-d-214). |
| D-213 | Correct unreadable Elemental War banners and shared menu clipping | Owner reports low-contrast labels and cut-off buttons and requests gamewide fixes where applicable. Shared activity titles move below artwork onto a solid surface, footers wrap stage/action with full-row hints, cards use page scroll and absent pickers do not reserve columns. Raise quiet/disabled text contrast, wrap shared text buttons and narrow Team progress, contain Home portrait controls. Preserve art, gates, selection, combat/rewards/saves. [Contract](menus-and-inventory.md#readable-activity-banners-and-unclipped-controls-d-213). |
| D-212 | Polish the Training activity panel | Owner reports the Training panel looks rough. Use a full-width scenery header, compact facts/reward/guidance and distinct entry footer; remove the unused picker column and nested card scroll. Preserve routes, entry actions, artwork and all Training mechanics/saves. [Contract](menus-and-inventory.md#training-panel-polish-d-212). |
| D-211 | Display applied allied effects beside HP and clarify every character kit | Owner requests visible applied shields/abilities and understandable descriptions. Show exact remaining Shield, Damage buff/duration, Defense, one-hit protection and recovery using typed ordered snapshots and existing icons. Clearly distinguish stored family charges from actual effects and explain source/trigger/refresh/Weaken/critical/recovery rules across all16 without redesigning mechanics or renaming identities. Preserve snapshots, legacy events, combat/RNG/saves and full phone-readable values. [Contract](menus-and-inventory.md#active-allied-effects-and-clear-ability-copy-d-211). |
| D-210 | Correct intermittent battle speed lock without changing combat | Owner reports sometimes-unusable battle speed. Blanket combat locking was disabling the moved, retained toolbar; subsequent renders preserved its stale disabled attributes. Exclude presentation-speed buttons from locks and synchronize other retained toolbar utilities with current busy state. Keep speed listeners/live animation updates/persistence and combat actions locked while resolving. [Contract](menus-and-inventory.md#battle-speed-stays-available-d-210). |
| D-209 | Remove the sidebar Menu and its trigger entirely | Owner supplies the right-side Menu screenshot and confirms complete removal rather than a centered replacement, retaining access elsewhere. Settings and Collections have direct top-bar controls; Inventory via currency/Home, Stores via Market, Conduit tools via existing Inventory/Team/Store paths, Story via Home and Events via Play remain. Preserve primary dock, battle toolbar, focus return and Player info save-data exclusivity. [Contract](menus-and-inventory.md#no-sidebar-menu-d-209). |
| D-208 | Declutter Summon and reduce pity to80/150 while honoring saved progress | Owner requests removal of scattered characters/stars and duplicated rates. Keep artwork/title, selection, cost/action/result and pity on the page; all outcomes/rates/rules live once in Rates & Information. Owner explicitly selects honoring existing progress on the next draw: preserve valid historical counters read-only, resolve due/overdue guarantees using80/150 with unowned priority and unchanged resets/atomic persistence. Both real banners and shared server engine updated locally; hosted deployment remains separate. [Layout](menus-and-inventory.md#uncluttered-banners-and-reduced-pity-d-208) / [rules](summoning-and-economy.md#independent-banner-pity). |
| D-207 | Reorganize opening starter selection to reduce scrolling | Owner supplies the opening three-starter screenshot and requests a more organized, less scroll-heavy layout. Use compact equal-width React cards, one shared rating and adjacent desktop selected panel; keep a three-card row on phones. Place Begin before optional full lore, preserve portraits/facing/reveals, choice restoration, Player info access and existing offline/server save authority. [Contract](menus-and-inventory.md#organized-opening-starter-selection-d-207). |
| D-206 | Gradient button surfaces with off-center bold labels | Owner requests a subtle gradient on every button without a background and labels that are bold in a corner or stylishly placed rather than dead center, across all screens/menus. Shared `button-style.ts` tags flat buttons (text/icon/tile/filled), skipping artwork-backed buttons and battle units; `button-style.css` (imported last) adds a leader-accent gradient, bold leading-edge labels with an accent marker, and top-left tile headings. Presentation only; supersedes D-200 semibold controls for buttons. [Contract](menus-and-inventory.md#gradient-buttons-with-off-center-labels-d-206). |
| D-205 | Remove sideways scrolling from Activity navigation | Owner reports horizontal scrolling/clipped categories. Override legacy wrapping and fixed tab flex sizing: one vertical desktop column with width-safe labels, responsive wrapping grid on phones, preserved vertical scroll and44px targets. Do not merely hide the scrollbar. [Contract](menus-and-inventory.md#activity-navigation-without-sideways-scrolling-d-205). |
| D-204 | Fit Conduit artwork to its menu and stop whole-screen refresh on Conduit interactions | Owner reports layout mismatch and full-screen refresh on clicks. Contain card/detail icon frames without hiding artwork; update Store and Upgrade selection/transaction panels in place, retain shell/header/list/scroll/focus and rebind only new transaction controls. Preserve costs, atomic saves, online authority and reward presentation. [Contract](menus-and-inventory.md#conduit-panel-fit-and-in-place-updates-d-204). |
| D-203 | Enlarge the menu top bar and slightly compact other menu content | Owner requests a more prominent header and slightly smaller surrounding UI. Increase header minimum height, navigation labels, brand/currency icons and 48px utility controls; modestly reduce menu typography/panel spacing. Keep Georgia, leader themes, full values, portrait dimensions, 12px notes and 44px content targets. Use scoped CSS without global zoom or battle/title scaling; responsive wallet rows preserve narrow-phone readability. [Contract](menus-and-inventory.md#menu-header-and-content-scale-d-203). |
| D-202 | Place all save-data controls and information in Player info only | Owner requests exclusive Player info ownership and explicitly confirms moving backup warnings/new-account Import/Start fresh there too. Title/selection link to Player info for pre-starter and unreadable-save access; remove panels from title/menu Settings/battle Settings/registration. New online accounts choose import/fresh there before starter selection. Preserve offline transactions, automatic saves, online authority, matching legacy staged imports and uncertain-request retry IDs; offline management never replaces online progress. [Contract](mono-ui-and-cloud-saves.md#player-info-owns-save-data-management-d-202). |
| D-201 | Three character-specific Omnic Masters per Element-Bearer and a final-Machines choice chest | Owner requests 48 powerful kit-changing Masters, cosmic machinery art and a mechanically flaming planetary chest with an independent 1% final-boss drop. Owner confirms choices for any unowned Master, including future characters, and one matching Master per bearer. Separate slot/catalogue, fixed bounded mechanics, no captures/upgrades/auto-equip; all-owned extra chests retained. Atomic offline/server operations and frozen runs preserve saves/RNG. Combined pack includes all Masters, chest and Astral Reserve emblem. [Contract](master-conduits.md). |
| D-200 | Polish all menus with shared Georgia typography and readable responsive layouts | Owner requests a whole-menu finish and suggests Georgia. Restore the shared serif stack, explicit body/control/heading hierarchy, readable notes, consistent panels/fields/focus and wrap-safe header/currency layout across current reference menus and React title/account/save UI. Preserve leader accents, full values, real controls, saves and animations. This is visual polish, not completion of remaining React batches. [Contract](menus-and-inventory.md#shared-menu-typography-and-finish-d-200). |
| D-199 | Install all25 owner-delivered Omnic kit-Conduit icons | Owner requests archival, background removal and full wiring of the root PNGs. Match existing stable IDs, preserve source bytes/hashes, review individual keys/openings and pale/matching-color details, export transparent256px/224px-content icons and refresh shared byte revisions. Remove only exact verified root copies; preserve historical60 icons and all mechanics/saves. [Intake](art-workflow.md#delivered-omnic-kit-conduit-icons-d-199). |
| D-198 | Remove the Squad panel from Home and restore reference Team upgrade animations | Owner requests no Squad display on the main menu and reports saved upgrades failing presentation. Home retains the current leader, Story arena and Market/Inventory, with squad management only in Team. Upgrade celebration resolves the shared showcase portrait in current/retained layouts so it cannot block the saved stat reveal; preserve level/evolution/Max Level, reduced motion, saves and combat. |
| D-197 | Migrate all menus and dialogs to React in verified batches | Owner explicitly requests React 19/custom typed components, Zustand 5/Immer where useful, hand-written CSS/theme variables and inline SVG, and selects verified batches starting with shared components/title/account/save screens. React is not visual approval: every new UI must use the shared polished components and be visually checked against the existing reference. Retain current newer TypeScript/Vite, gameplay/server authority, saves, actions and battle animations. Remaining screens convert in later batches; no claim that a wrapper converts legacy HTML. [Contract](mono-ui-and-cloud-saves.md#react-ui-migration-d-197). |
| D-196 | Play Online/Offline, explicit offline save controls and one-time new-account transfer | Owner rejects Legacy Mode naming and requests Save/Export/Load/Delete plus backup warning and registration import/fresh choice. Explicitly approves transferring all offline holdings despite editable files, only into a brand-new unstarted online account; supersedes D-180's no-import policy. Preserve offline original, exclude credentials and transient runs, validate schema and commit at revision0 atomically/idempotently. [Contract](mono-ui-and-cloud-saves.md#play-online--play-offline-and-save-files-d-196). |
| D-195 | Give captured creatures Element-Bearer Team layout parity | Owner requests the same UI design for creatures while retaining their Sell and copy-specific controls. Shared identity/four-panel composition, stats and eight-slot equipment; actual fixed forms/skills/level caps/sale eligibility, not invented bearer mechanics. [Contract](menus-and-inventory.md#captured-creature-team-layout-parity-d-195). |
| D-194 | Theme menu accents and softly drifting backgrounds by squad leader element | Owner requests UI accents follow the chosen leader and a matching bloom puff on all screens. Use canonical shared palettes, including captured leaders; battle uses its frozen leader. Keep neutral readable surfaces, entity/semantic colors and all artwork. In-game Reduce motion stops drift; theming never writes accounts or uses gameplay RNG. [Contract](menus-and-inventory.md#squad-leader-accents-and-drifting-bloom-d-194). |
| D-193 | Show the current Story battle arena on the Home shortcut | Owner requests the main-menu Story button display the arena of the location reached. Resolve artwork from the next unlocked encounter, retaining the final arena after completion, readable progress and existing navigation. No account or gameplay changes. [Contract](menus-and-inventory.md#home-story-arena-card). |
| D-192 | Stronger hostile progression, highest-owned-bearer activity gates and Story-first guidance | Owner approves normal-hit targets of2-4 same-level,3-5 at+5 and5-8 at+8/+10, with real enemy stat growth rather than hidden level-gap penalties. Explicitly selects highest-level owned Element-Bearer (not squad/captured levels) for activity locks. Approves Heaven/Abyss opening atLv50 with early forms/materials aligned toLv60/75/90 caps to avoid blocked evolution. Preserve player stats/costs, capture strength, saves, RNG/rewards and active runs. [Balance](combat.md#enemy-progression-rebalance-d-192), [access](story-and-training.md#story-first-progression-and-activity-access-d-192), [infusion](gameplay-and-elements.md#two-infusion-modes). |
| D-191 | Evolution-scaled, character-specific battle animation overhaul | Owner requests animations in every battle and increasingly spectacular attacks/casts through evolution, with a preview. All 16 characters receive typed weapon/caster signatures and bounded source/impact layers through shared BattleView; retain banners, entrances, glows, explicit-only reduction, speed and actual combat/rewards. Development-only in-memory animation studio. [Contract](combat.md#progressive-character-choreography-d-191) |
| D-190 | Remove redundant Back from every persistent-navigation menu | Owner confirms removing main-menu Back everywhere while retaining battle Leave and dialog Close/Cancel. Header no longer depends on history for a Back button. Keep in-memory history for context restoration and battle return; no gameplay/save changes. [Contract](menus-and-inventory.md#main-menu-navigation-without-back-d-190) |
| D-189 | Keep canonical element filters and shared status terminology consistent everywhere | Owner reports Fire/Infernic filter mismatch and inconsistent buff/type wording. Presentation must use the six canonical names, never affinity aliases. Native resources/descriptions/icons derive from shared families; replace stale Blooms with Botanic Renewal and use grammatical stack wording. Keep actual Burn/Weaken/Shield distinct from family names and preserve independent Rose/Conduit identities. Refresh frozen online kit description text from its actual strengths without altering state, stats or saves. [Contract](menus-and-inventory.md#consistent-element-and-status-terminology-d-189) |
| D-188 | Organize Play and Story as the supplied three-column reference | Owner rejects the current screen organization and supplies grouped activity rail, compact region sidebar and one regional main panel. Use five-by-five stages beside the regional boss/actual first-clear rewards, regional heading and map tabs above, selected-stage entry below. Keep all eight real activities, canonical-only element names, Prologue, exact loot/gates, replays, map nodes and existing entry transactions. Phone layout must not horizontally clip or inherit oversized vertical rail cards. [Contract](menus-and-inventory.md#play-and-story-organization-d-188) |
| D-187 | Always display animations unless the player selects Reduce motion in-game | Owner explicitly rejects device-driven animation suppression. Full animations is the default; only the saved in-game Reduce motion setting disables JavaScript/CSS effects. Keep legacy system/reduced storage tokens without rewriting saves. Preserve entrances, attack movement/effects, ability banners, readiness shine and all retained captured skills. [Motion contract](menus-and-inventory.md#explicit-motion-preference-d-187) |
| D-186 | Display canonical element names without affinity parentheticals | Owner requests removing "(Peace)" and related element-name suffixes on all screens. Shared labels, all character display metadata/portrait accessibility text, Team filters/cards, Archive options and Play headings use Infernic/Oceanic/Atmospheric/Botanic/Tranquilitic/Chaotic only. Affinity metadata and mechanics remain unchanged. [Display contract](menus-and-inventory.md#element-name-display-d-186) |
| D-185 | Show animated saved upgrade results with actual stat boosts | Owner requests game-style character leveling/upgrading animations that display boosted stats. Single levels, Max Level and evolution use a shared portrait/reveal result with all seven effective before/after stats and signed gains, including captured-copy leveling. Show only after successful persistence; no rerolls, extra writes or changed growth/costs. Preserve tiny gains, unchanged stats, Skip/Continue/Escape, reduced motion, portrait updates and explicit post-save presentation errors. [Contract](units-and-progression.md#animated-upgrade-results-d-185) |
| D-184 | Require polished, low-friction UI everywhere without removing presentation or functionality | Owner explicitly requires every screen, text, button and dialog to be coherent, polished and reference-faithful, with minimal scrolling or extra interaction. This is a permanent standard for future additions, not permission to retain obsolete layouts. Preserve useful banner stars/Showcase, all actions, ability banners, battle effects/glows and real operations; the bottom battle action strip may be removed. Respect reduced motion rather than forcing animation. Consolidate battle header/footer and keep accessible actions in the menu. Never infer pixel-perfect acceptance from tests alone. [Current contract](menus-and-inventory.md#permanent-polish-and-preservation-standard-d-184) |
| D-183 | Replace the complete UI structure with the latest reference | Owner rejects the first monochrome pass as an old interface restyled and explicitly says the supplied screenshots are desired targets for only some of the many interfaces in Last Light.html. The entire latest reference supersedes historical Georgia, character-tab, dock-position, Home-promotion and desktop page-scroll layout decisions. Inventory all screen renderers and interactions; preserve real gameplay, authority, ownership, prices and save rules, not obsolete presentation structure. Use self-hosted Sora, actual supplied art and accessible controls. Do not claim pixel-perfect completion from regression tests or a few screenshots. [Replacement status](mono-ui-and-cloud-saves.md#reference-structure-replacement-d-183) |
| D-182 | Implement real online friends and friend requests | Owner explicitly selects real friends/request functionality from the latest mock-up. Authenticated exact-username requests require recipient acceptance; support accept, decline, cancel and remove. Share only usernames, display names and chosen icons/frames with involved players, never emails, balances or wallet data. No mock friendships or public account directory. [Contract](mono-ui-and-cloud-saves.md) |
| D-181 | Complete server gameplay and adopt the expanded reference | Owner requests completion of server-authoritative battles, progression, purchases, new stores and the overall monochrome interface using Last Light.html and Last Light.md. HTML extends the earlier reference with campaign/battle/profile composition; Markdown contains branding only. Keep real content, installed art, existing economy/encounters and separate legacy saves rather than mock statistics. [Rollout](mono-ui-and-cloud-saves.md) |
| D-180 | Require server-authoritative online accounts and preserve separate legacy saves | Owner rejects local-first cloud backups in favor of mandatory online accounts with server-authoritative progression/purchases. Online accounts start fresh; existing local saves remain untouched in separate legacy mode, without unverified imports. Server validates combat/rewards and owns RNG/economy, not browser wallet writes. Hosted gameplay/social schema, functions and client mode are implemented under D-181/D-182. [Contract](mono-ui-and-cloud-saves.md#supabase-and-authentication) |
| D-179 | Adopt supplied monochrome UI and implement clarified stores/cloud accounts | Owner supplies last-light-mono.html, approves new functional Material Exchange (six Common materials, 80 Prismatica each, quantities1/5/10, no discount/sale/limit), CSS-only profile frames (free default plus three at10 Null-Prismatica), and Supabase Free/US East project. Username/password login with email verification/recovery approved. Preserve real gameplay/saves; remaining auth/sync/profile/font/screen scope needs clarification. [Contract/status](mono-ui-and-cloud-saves.md) |
| D-178 | Install Emberwake creatures and arena only | Owner requests root Emberwake images cut out, moved and wired, explicitly excluding the new World Map. Archive six originals with hashes, review per-source gaps/spill/facing, preserve opaque arena and existing map/other regions. Extend shared Story art paths and revisions without changes to encounters, saves, rewards or RNG. [Intake](art-workflow.md#emberwake-story-delivery-d-178) |
| D-177 | Revisit all installed Conduit background cleanup | Owner reports remaining background-color patches and requests thorough review of every artpiece. Inspect all60 actual installed exports against authoritative sources/light/dark views, correct reviewed per-source enclosed gaps/spill reproducibly, preserve genuine elemental/pale detail, original bytes and supplied alpha. Record source/runtime hashes/review verdicts, preserve prior exports and refresh shared byte URL revisions. Undelivered25 kit images stay pending; no gameplay changes. [Review contract](art-workflow.md#full-installed-conduit-cleanup-review-d-177) |
| D-176 | Replace the existing25 kit Conduits with newly designed Omnic items | Owner requests all Kit Conduits become unique new Omnics with original elemental Machines Omnic art presence. Explicitly chooses replacement of same25 IDs preserving ownership/upgrades; unequip only incompatible/excess converted slots in order, read-only load/first successful transaction persistence. All25 leave Store/lower tiers for existing stage75+1% Omnic pool; original-five Legendary banner bonuses unchanged. Catalog85 tiers10/15/15/45. Distinct bounded new elemental rules and fully reborn reference-free palette-locked art; no new grants/RNG/recovery bypass. [Current approved scope](kit-conduits.md#current-approved-omnic-replacement-d-176) |
| D-175 | Intake and wire all nine delivered elemental status icons | Owner delivers named buff/debuff root PNGs and requests offline background removal, moving and correct wiring. Preserve original bytes and per-source reviewed provenance, transparent256px exports, six family/three exact Rose icons with shared byte revisions. Actual enemy badges/native counters/applicable equipment readouts retain exact labels/counts/source/clocks; no mechanics or saves changed. [Intake](art-workflow.md#delivered-elemental-status-icons-d-175) |
| D-174 | Use thematic elemental display names only | Owner says keep everything the same and rename generic elemental buffs, giving Ward to Oceanic Protection as the example. Display labels become Infernic Embers, Oceanic Protection, Botanic Renewal, Atmospheric Charge, Tranquilitic Focus and Chaotic Suppression. Shared counters/reference/events/art headings follow labels; precise debuffs, owned gear, authored skills, Rose signatures and all internal IDs/mechanics remain unchanged. [Names](character-kit-rework.md#current-display-names-d-174) |
| D-173 | Consolidate live elemental families and reserve Rose signatures | Owner asks for broad-to-precise elemental interactions for future Omnic Conduits, not a special ability on every character; explicitly approves live consolidation/removing redundant non-elemental personal counters, six Burn/Ward/Bloom/Tempest/Focus/Suppression families and Rose exceptions. Preserve essential combat rules and existing owned Conduits, origin/source separation, saves and RNG. Reduce40 proposed icons to nine shared-family/Rose symbols. Exact shared triggers/numbers remain developer tuning. Supersedes all16 bespoke-resource completion goal. [Current contract](character-kit-rework.md#current-consolidation-contract-d-173) |
| D-172 | Complete the remaining intrinsic Rose and Elemental War batches | Owner explicitly resumes Rosetta/Thornia/Crinso then Nerithe/Orvella/Vaelor after starters/seven Standard flagships. Each receives one cap3 personal setup/payoff loop, preserving authored identities/stats/targets, costs/cooldowns/recovery, sourced shields/healing/Burn and independent gear. Exact triggers/numbers are developer tuning, not new owner-specified coefficients. No new RNG, rewards or save schema. Extend the reference-free status pack from34 to40 symbols; text remains until reviewed delivery. [Exact loops and validation](character-kit-rework.md) |
| D-171 | Intake delivered Story enemies, arenas and world map | Owner requests root artwork moved, properly cut out and wired.31 supplied images cover25 enemies/five arenas (Oceanic through Chaotic) and world map; Infernic remains undelivered. Preserve byte-identical sources/provenance, review source-specific offline keys/gaps/facing, alpha-safe sprites and opaque scenery. Wire actual exports into Story catalog/spawns/field/cut-ins/Collections/map with shared byte revisions and deployment-base URLs; preserve RNG, saves, unlocks/rewards and accessible HTML controls. [Story contract](story-and-training.md) / [intake](art-workflow.md) |
| D-170 | Resume intrinsic roster overhaul and consolidate status artwork | Owner resumes dynamic native abilities/buffs/stacks after Story/art/navigation and requests one Midjourney file for all status icons. Continue phased full roster: seven Standard flagships next, Rose/War still subsequent. Preserve identities, names, targeting, costs/cooldowns/recovery, bounded readable choices and independent equipment.34 reference-free palette-locked current/new status prompts; live text until reviewed delivery. Numerical stack tuning is developer-authored, not owner-specified. [Kits and icon checklist](character-kit-rework.md) |
| D-169 | Replace tilde separators by meaning (supersedes D-127) | Owner asks to restore material slashes and stop using `~` elsewhere. Counts, current/maximum values and parallel tier values use spaced ` / `; labels/attributes use ` · `; stat lists/prose use commas; pairs use `&`/and; ranges use en dashes. Text only: values, IDs, paths, economy and combat are unchanged. [Contract](menus-and-inventory.md#visible-separators-and-spacing-d-169-supersedes-d-127) |
| D-168 | Author organized Story world-map, creature and arena Midjourney packs | Owner requests world map, all regional enemies and battle arenas matching elemental dungeons, with all art out of main folder.37 reference-free prompts cover existing30 identities, six empty side-view arenas and one overhead connected six-region map. Individual cutout palettes/unlit keys/whole-design containment; scenery stays full-bleed/opaque and overlay labels stay HTML. Packs in Art/creatures/story and Art/ui; future originals Art/source/story. Prompt-only, no runtime missing paths or new content/rewards; all prior delivered root images already archived. [Index/intake](../Art/creatures/story/README.md) |
| D-167 | Install all52 newly delivered root PNGs through reviewed offline intake | Owner requests background removal, moving originals and correct shared wiring.35 Conduit icons/13 replacement portraits plus universal Normal/Defense and both currencies installed; byte-identical original archives, old exports and hash provenance preserved. Per-source keys/reviewed gaps, dark/light visual review, shared byte-derived cache revisions; no root PNGs remain. Universal basics supersede character-specific basic artwork without changing abilities. No economy/save/gameplay changes;25 undelivered kit icons remain pending. [Intake/reproduction](art-workflow.md) |
| D-166 | Continue the approved contextual desktop navigation pass | Owner directs continuing the next phase after damage/art work; D-160 authorizes contextual Back and Title only in Settings. Preserve four-destination dock; remove its duplicate Menu links, name the actual Back target, retain menu DOM/filter/scroll on Settings close, confirm and dispose battle when returning to title. Replace nested desktop Gameplay/Character/Summon scrolling with page scrolling; preserve existing animations, reduced motion, exact numbers, portrait tabs and secondary routes. [Rules/validation](menus-and-inventory.md#contextual-desktop-navigation-d-166) |
| D-165 | Replace flat Defense subtraction and rebalance early enemy Attack | Owner approves attack-relative diminishing returns and asks to implement after Lv13 enemies hit unequipped Lv0 starters for1. All direct attacks use base Attack/(base Attack+Defense) mitigation, skill/critical/Weaken coefficients outside the ratio, integer final damage, original floor/shields/guard/Burn/pierce semantics. Shared staged Attack starts32/48 with .12 growth; Story half strength starts16/24. Preserve HP/Defense, Training growth, Lv120 and Rose Lv140 endpoints, skill schedules, RNG and rewards. Developer tuning verified against real Lv13 hits for all three starters. [Specification](combat.md#current-defense-balance-d-165) |
| D-164 | Implement the approved six-region Story campaign and retain endless Adventure as Training | Owner directs the next major phase and defers remaining intrinsic kit redesign. D-160 baseline:150 linear stages in canonical elemental order Lv1-55, four original ordinary identities and one stage25 boss per region, Common/Uncommon materials only, free saved-squad entry. Optional walletv4 storyCompleted reads without writes; locked/forged rewards rejected, actual kill/discovery/receipt/materials/first bonus/progress save together. Exact15% compounded rounded first-clear rewards; replay premium suppression, snapshots/Continue/Retry/Settings/final150 controls retained. Home world map, prologue preserved,30 discovery-gated art-pending creatures, separate continuing encounter RNG and original Training IDs/rules. Developer-tuned names/lore/easier stats/drop curves; no Story captures or other premium income. [Specification](story-and-training.md) |
| D-163 | Rework intrinsic character abilities, not equipment, in full-roster phased batches | Owner explicitly clarifies buffs/debuffs/stacks mean abilities and selects "Full roster in phased batches, starting with the three starters". First batch gives Infernis two personal Ember spenders and ultimate Burn, Tizu capped Tide from effective authored direct shield absorption with Weaken/shield spending choices, Flora capped Bloom from effective healing with damage/healing spenders and a refresh-only team attack buff. Developer-tuned coefficients; costs/cooldowns/recovery, growth, snapshot/Continue boundaries and saves preserved. No equipment prerequisite or new RNG/rewards; existing Conduit additions retained separately, not counted as kit completion. Remaining roster pending. [Specification](character-kit-rework.md) |
| D-162 | Implement25 kit-focused Conduits under the approved phased baseline | D-160 owner scope:5 Common/8 Rare/6 Legendary/6 Omnic, one Omnic per canonical type. Developer-tuned identities/prices/fixed kit rules enhance authored damage/healing/shields/Burn/Weaken/Gauge/cooldowns with explicit caps, deterministic timing and no invented capabilities/revival/recovery bypass. Catalog85, machine totals8%/3.5%/1%/stage75 unchanged; original five Legendary banner bonus eligibility only. Atomic shared acquisition/equipment/upgrades/snapshots and neutral art-pending presentation;25 reference-free individually palette-controlled icon prompts. Kit rules do not scale with upgrades; transient Graft/Storm guards reset per encounter. No Story, new income or wallet schema change. [Specification/validation](kit-conduits.md) |
| D-161 | Implement the approved six-element runtime migration before further expansion | D-160 implementation, not new owner scope. Six canonical types/36 materials, walletv4 read-only legacy normalization and atomic first save, safe summed balances/max completed-level unlocks with initial/final floors preserved; all82 legacy dungeon forms/discovery IDs retained and uniformly sampled per enemy using a separate continuing encounter stream. Dungeons35 floorsLv38-120, Heaven4/Abyss2, canonical recipes/gear/filter/label routing with Rose override. No kit rewrites, grants, new affinity multipliers, Story or additional Conduits. Original art bytes/legacy asset filenames preserved; unused-export archival remains pending. [Contract/status](six-element-rework.md#implemented-elemental-migration-contract) |
| D-160 | Approve phased six-element/Story/desktop rework baseline and physically organize Art | Owner explicitly selects "Approve this baseline and implement in phases". Preserve retired originals in archives; merge material balances/highest equivalent unlock level with overflow rejection and no load writes; retain35 dungeon floors Lv38-120; Heaven Infernic/Oceanic/Botanic/Atmospheric, Abyss Tranquilitic/Chaotic; Story six25-stage regions Lv1-55/Common-Uncommon materials and retained endless Training; first-clear-only regional bosses start1,000 Prismatica/50 Null-Prismatica, grow15%;25 Conduits split5/8/6/6, unchanged machine tier totals/no new banner eligibility; contextual desktop Back/Title only in Settings. Phase1 physically files77 prompt/provenance records, updates links/tool callers and verifies1237 source/runtime/provenance files byte-identical. Subsequent runtime phases are approved but not implemented. [Baseline/status](six-element-rework.md) / [Art library](../Art/README.md) |
| D-159 | Tailor every character art prompt to the successful palette-control format | Owner supplies a successful warm Rosetta prompt and explicitly requests all character art to exclude unwanted colors individually while preserving existing reference images. All16 lines,115 canonical portraits and109 reference-free character-specific icons/weapons now use subject-only palette locks; remove positive off-palette color requests, retain ornate designs/framing/solid keys, keep exact signed URLs and use150 weight. No blanket blue/green/fire removal; no new reference/image-generation prerequisite. Rosetta experiments follow current warm production/150 rather than the superseded400 comparison. Installed imagery, scenery, enemies and gameplay unchanged; per-character pixel outcomes still require review. Does not approve unresolved six-element/Story/UI/migration proposals. [Policy and validation](art-workflow.md#character-palette-control-d-159-current-policy) |
| D-158 | Test reference-based enemy style without palette/design copying | Owner corrects reference-free interpretation: loves renderer/shape/complexity, wants own authored palette/details, explicitly chooses a few low-weight reference experiments before global application. Three Machines alternatives preserve exact production design text and approved URLs at developer-tuned weight50. Kirin/Leviathan/Phoenix test pale/blue/crimson identity; no global blue/flame deletion, production prompt or installed art replacement. Generated outputs require owner review. Consolidated six-element/Story/UI migration baseline remains unanswered, not implicitly approved. [Pilot](Future%20Plans/Enemy%20Style%20Pilot.md) / [rework plan](six-element-rework.md) |
| D-157 | Implement Conduit expansion and richer pilots in phases; revise action/currency art direction | Owner says do everything in phases, explicitly chooses five new Common Store-only, fixed Rare8%/Legendary3.5%/Omnic1% with stage75 gate/equal larger pools, original five Legendary banner eligibility only; prices by usefulness. Approves modest Bliss Skill2 healing for restorative pilot while retaining attacker identity. Other pilot numbers and Common prices are developer tuning. Active enemy debuffs belong beside HP. Steel sword sweep/steel shield supersede prismatic action concepts; white shimmering coin/cracked black red-white lightning coin supersede prism generation prompts, not installed images. Text status badges until reviewed images; no grants/save rewrite/new currency income. [Six-phase rules](conduit-expansion-plan.md) / [pilots](units-and-progression.md#richer-kit-pilots-and-status-display-d-151d-157) |
| D-156 | Install Nerithe and all Elemental War activity scenery; implement her trial | Owner supplies six Nerithe portraits/four ability icons and all three activity headers/arenas, explicitly approves playable/trial registration using the same six-star progression, rewards/recruitment baseline and developer-tuned aquatic kit. Preserve16 incoming originals, individually clean cutouts, copy full-bleed scenery byte-for-byte, retain old24 provenance. Nerithe gains fixed5 Gauge on her own Normal Attack only; ordinary capacity/snapshots apply. Missing Normal Attack/Defense icons remain text-only. No summon-pool changes, grants or new rewards. [Specification](elemental-war.md) / [intake](art-workflow.md#elemental-war-supplied-cutouts-d-152) |
| D-155 | Remove all enemy style references | Owner says references still influence enemy images excessively and requests removal from each enemy prompt. Remove129 `--sref`/`--sw` pairs across18 packs, including three Starter Art enemies while retaining its three character references. Keep authored palettes/designs/renderer/framing, D-154 clearance, installed art and character400 mappings. Supersedes enemy-reference parts of D-132/D-153/D-154; archived URLs are provenance only, not generation instructions. [Current policy](art-workflow.md#reference-free-enemies-d-155-current-policy) |
| D-154 | Pilot stronger framing and reduced enemy reference weight in Machines | Owner reports repeated edge contact and enemy palette bleed; selects Machines first instead of global revision. Six enemies retain authored designs/palettes/exact D-153 URLs; weight400 becomes100. Max50/60/70/70/70/70% ensemble footprint, min25/20/15/15/15/15% outer clearance replaces near-edge fill/corner-reaching language; preserve elaborate details by uniform pullback. Other portraits/items/scenery/runtime art unchanged. Numerical prompt targets and palette clauses are not image guarantees; inspect new full-resolution outputs before rollout. [Workflow](art-workflow.md#machine-enemy-framingpalette-pilot-d-154) |
| D-153 | Separate evolution-specific references for all six-form enemy packs | Owner supplies six distinct Evo.1-6 URLs and confirms all six-form enemy packs as scope. Replace36 portrait suffix URLs only at existing weight400 in Machines/Treasury/Sanctuary/Crimson Roses/Heaven/Abyss. Character/basic/eight-/ten-enemy mappings unchanged; no references on non-portrait art under D-147. Preserve original creature designs/renderer/framing and installed images. [Exact mapping](../Art/guides/midjourney-character-style-prompt.md#six-form-enemy-references-d-153) / [workflow](art-workflow.md#six-form-enemy-style-references-d-153) |
| D-152 | Install Orvella/Vaelor and implement both Elemental War trials | Owner supplies12 portraits/12 icons and explicitly approves playable registration plus the documented six-star kits, ten stages90-140/form schedule, one boss each, free sequential entry, final replay/no pity, payout curves,100 Null-Prismatica duplicate conversion and existing elemental/Heaven/Abyss progression costs. Preserve supplied art identity, sources and reviewed offline cleanup; atomic currency/recruitment/unlock/receipt save and independent RNG. Neither character enters summon pools; Nerithe and missing headers/arenas/weapons stay pending. [Specification](elemental-war.md) / [intake](art-workflow.md#elemental-war-supplied-cutouts-d-152) |
| D-151 | Plan35 unique Conduits, richer kits and universal action icons in phases | Owner requests35 additional Conduits across existing tiers/elements, obtainable from similar Mechanism enemies, permits buffs/debuffs/stacks/elemental status design for5/6-star EBs, and requests prismatic winged Normal Attack/prismatic shield Defense prompts. Confirmed direction, not approval of proposed5/10/10/10 distribution, catalog values/mechanics, Common drop rate, banner expansion or replacement kits. Replace only Normal Attack/Defense when supplied, preserving current art until intake and historical originals afterward. [Plan](conduit-expansion-plan.md) / [prompts](../Art/ui/Universal%20Action%20Icons.md) |
| D-150 | Correct remaining character background pockets individually | Owner identifies Bruno base/Tizu and explicitly rejects a global fix. Audit all78 forms, select only confirmed background components by source coordinates, preserve similar foreground colors and intentional shadows. Install13 scoped corrections with original/pre-correction provenance, local masks where needed, reproducible exporters and shared URL revisions; no gameplay/save changes. [Workflow](art-workflow.md#individually-reviewed-portrait-pockets-d-150) |
| D-148 | Game-native confirmations and animated acquisition receipts | Owner requires zero OS/browser notifications and a special summon animation with a proper reward screen as a game-wide baseline. Replace every browser confirm with a shared styled HTML dialog; forbid alert/prompt/Notification APIs. Shared reveal/receipt serves real summon outcomes and Conduit acquisitions/restoration; retain existing battle results and character upgrade effects. Save once before presentation, actual awarded art/rarity/duplicate/bonus, Skip/Continue/Escape, reduced motion and explicit post-save errors. No odds, costs, pity or transaction changes. [Presentation contract](menus-and-inventory.md#in-game-dialogs-and-reward-foundation-d-148) |
| D-146 | Remove irrelevant and redundant primary-screen copy | Owner reports stray information across screens and supplies Inventory as an example. Remove repeated introductions, prototype/version labels, formula dumps, confirmation boilerplate and nonfunctional skill-upgrade cards. Keep contextual Help/Information plus exact balances, stats, odds, costs, requirements, errors and protection feedback. No gameplay/save/economy changes. [Contract](menus-and-inventory.md#primary-screen-copy-cleanup-d-146) |
| D-149 | Install all18 replacement starter portraits | Owner supplies Beginner through Omnic art for Infernis/Tizu/Flora and requests relocation, wiring and proper background removal. Preserve originals/previous exports; reviewed per-source offline key/gradient/gap/edge cleanup, no runtime keying. Stable IDs, shared facing/cache revisions and current-source exporter priority cover every portrait/silhouette surface without gameplay/save changes. [Workflow](art-workflow.md#replacement-starter-portraits-d-149) |
| D-147 | Style references only on character and enemy portraits | Owner explicitly confirms game-wide removal of `--sref`/`--sw` from items, weapons, ability icons, banners, arenas and all other non-portrait art. Preserve exact approved character/enemy portrait references and400 weight; preserve prompt design/renderer/other flags and existing images. Supersedes earlier currency and Elemental War non-portrait exceptions and cutout400/scenery200 guidance. [Workflow](art-workflow.md#portrait-only-style-references-d-147) |
| D-145 | Elemental War endgame activity and design-first art packs | Owner requests character-specific sub-modes, six evolution forms across10 stages90-140, final highest boss1% base-form playable EB recruitment, both existing currencies only, two female/one male original elemental characters and full prompts. Follow-ups select design/specification first, guaranteed Prismatica plus independent Null-Prismatica chance, existing-currency duplicate conversion, and activity-header banners only (no summon banner). Names/designs/kits/6-star ratings, stage/form mapping, entry/replay/pity and exact payouts remain proposals, not approval. Nothing registered/implemented. [Specification](elemental-war.md) / [art](../Art/ui/Elemental%20War.md) |
| D-144 | Fully connect the current Sanctuary mock-up, restoring its dock and combined Team | Owner requests near-exact supplied HTML/Markdown menus with no placeholder shortcuts. Explicit follow-ups approve the persistent Home/Team/Summon/Play dock and combined Squad/Element-Bearers/Captured Creatures, while retaining all-Georgia typography and neutral/element palette. Supersedes older no-bottom-bar and separate Character/Squad menu directions, not immersive combat. Use real banners, all activities, exact rates/pity/costs, native accessible Help/Menu and existing transactions; preserve history, portrait DOM, IDs and saves. Mobile spacing may expand for full text and 44px targets. [Contract](menus-and-inventory.md#connected-sanctuary-reference-d-144) |
| D-143 | Adopt intentional delivered Rosetta/Thornia Evo.1 names | Owner confirms artpiece filenames intentionally rename base forms to Gilded Rose, Rosetta and Burdened by Thorns, Thornia. Shared form-title resolver updates all display/accessibility/battle/banner surfaces and prompt headings. Other forms/Crinso/stable IDs/saves unchanged; preserve historical intake filenames/hashes. [Contract](crimson-roses.md#owner-supplied-evo1-titles-d-143) |
| D-142 | Install both supplied prism currency images | Owner delivers Prismatica/Null-Prismatica root images. Archive originals and previous exports, reviewed source-specific offline teal keying protects facets/sparkles/shadow. Install transparent256px/224px-content under legacy IDs; shared currency URLs use byte revisions across every existing surface. Export/review tooling selects new sources, no old brown masks. Balances/saves/economy unchanged. [Intake](../Art/items/Currencies.md) |
| D-141 | Ownership-gated Conduit Archive silhouettes | Owner requests Conduit Archive art silhouettes too. Positive owned copy count reveals color; zero/missing counts or unavailable saves show black supplied-art silhouettes with neutral contour. Filter only artwork, preserving readable upgrade meters/rarity/details and unavailable-save reporting. Other Conduit surfaces/saves unchanged. [Contract](archives-and-elements.md) |
| D-140 | Refresh character rendering and matching locked silhouettes everywhere | Owner reports replacement character art not rendering everywhere and requests updated locked/unlocked silhouettes. All installed portraits hash-match intake; add byte-derived URL revisions through shared resolver across menus, showcases, Archives, evolution previews, field and cut-ins to invalidate stale image URLs. Black Archive silhouettes get neutral contour visibility without revealing color. Stable filenames/ownership/saves unchanged; original starter art retained without new delivery. [Workflow](art-workflow.md#current-portrait-urls-and-locked-silhouettes-d-140) |
| D-139 | Expand Machines to100 stages with sharply growing BMC and expensive Omnic restoration | Owner requires100 stages, larger later BMC drops and extremely expensive Omnic max upgrades; follow-ups confirm Lv.10-120 spread across100 and Omnic acquisition moved to75. Boss every5, other modes/caps/odds/stat modifiers unchanged. Editable developer tuning: chance25%->100% linear, quantity1->100 quadratic; Omnic costs5000/10000/20000/35000/50000 (120000 total). Preserve saved unlock numbers/upgrades without load writes/retroactive charges. [Machines](awaken-the-machines.md) / [economy](conduit-upgrades.md) |
| D-138 | Five-square Conduit upgrade meters with prismatic completion | Owner requests little shiny white level squares, glowing prismatically and shimmering when fully upgraded. Shared five-square meter fills one per level0-5 across menu icons/results and snapshotted battle loot. +5 alone animates; both reduced-motion settings retain static prismatic finish. Preserve accessible exact levels, costs, mechanics and saves. [Contract](conduit-upgrades.md#menu-and-presentation) |
| D-137 | Install supplied Broken Mechanical Components art | Owner requests relocating and wiring the root image. Preserve original bytes/hash; reviewed offline teal keying protects pale machinery and colored core. Transparent256px/224px-content export replaces pending tokens across existing component surfaces through shared resolvers. No economy/save/RNG changes. [Intake](../Art/items/Broken%20Mechanical%20Components.md#supplied-artwork-intake-d-137) |
| D-136 | Conduit upgrade costs scale with rarity | Owner requires higher-rarity upgrades to cost more components. Shared resolver applies editable first-pass Common/Rare/Legendary/Omnic multipliers1x/2x/4x/8x to the five-step base costs, across previews/confirmation/affordability/atomic spending. Exact multipliers are developer tuning; existing levels unchanged without retroactive charges/refunds. [Contract](conduit-upgrades.md) |
| D-135 | Future prompts emphasize complete edge clearance without diminishing artwork | Owner requests stronger edge avoidance for every evolution, with no loss of actual design. Reinforce positive whole-ensemble framing near subject/composition; continuous visible margins on every side/corner, all tips intact. Pull back framing uniformly instead of deleting/simplifying armor/powers/details; retain dense intimidating finales and renderer. Containment takes priority over historical near-edge targets for future prompts. Existing blocks/assets unchanged; scenery full-bleed; visually inspect source pixels, padding cannot reconstruct clipping. [Contract](../Art/guides/cutout-background-contract.md#complete-silhouettes-and-edge-clearance-d-135) |
| D-134 | Install all60 replacement character portraits with reviewed background removal | Owner requests moving/wiring new root character art and removing tricky backgrounds; confirms unnamed hammer-wielder as Bruno base. Six forms of all ten non-starter EBs replace canonical runtime assets. Preserve new originals, old originals/exports, hashes, source shadows and supplied alpha; per-source keys/gradient handling/gap seeds/spill cleanup and new facing, no runtime keying/gameplay/save changes. Some source-edge clipping cannot be reconstructed. [Workflow](art-workflow.md#replacement-character-portraits-d-134) / [manifest](../Art/provenance/character-refresh-intake.json) |
| D-133 | Prismatica and Null-Prismatica replace visible currency names | Owner renames main/premium currencies, confirms retaining internal keys/filenames and chooses bright prism/dark obsidian-violet counterpart prompts with Evo.3 reference/weight400. All visible copy/docs updated, economics/saves/RNG untouched. Supplied legacy icons remain pending reviewed replacements; no reuse of old brown masks on new keyed artwork without review/support. [Economy](summoning-and-economy.md#currency-names-and-legacy-compatibility-d-133) / [prompts](../Art/items/Currencies.md) |
| D-132 | Enemy style-reference suffixes and universal unit edge containment | Owner requests suffix-only enemy pass, selects direct six-form and ascending-position eight/ten-lineup mapping, and requires all character/enemy silhouettes stay inside margins without edge contact.129 enemy suffixes added; missing explicit edge clauses added without rewriting designs/keys/other flags. Non-unit prompts/runtime art/gameplay unchanged. [Mapping](../Art/guides/midjourney-character-style-prompt.md#character-form-style-references) |
| D-131 | All Element-Bearer portraits adopt Bliss/Rose-banner quality and power-first finales | Owner requests all character art meet Bliss/Rosetta/Rose-banner standard and selects evolution portraits only. Preserve identities/compact anatomy/renderer/weapon/reference/key; smaller bodies at Legendary/Omnic emphasize dense, vast elemental architecture and transformed armor/regalia.78 canonical portraits revised; nine late guide examples aligned. No supplied/runtime images, icons, standalone weapons or gameplay changes. [Contract and validation](../Art/guides/midjourney-character-style-prompt.md#portrait-quality-standard-d-131) |
| D-130 | Broken Mechanical Components and five account-wide Conduit upgrades | Owner requests stage-growing per-enemy machine currency drops, upgrade menu/icon levels and shattered Omnic-machine art. Follow-ups choose account-wide per-name levels, +250% modifier increase (3.5x final), explicitly growing penalties too, and prompt/pending-art workflow. Omnic mechanics unchanged. Drop odds/quantities/costs are editable developer balance, not new owner-authored numbers. Atomic reward/upgrade saves and snapshotted levels preserve existing economy/equipment. [Contract](conduit-upgrades.md) / [prompt](../Art/items/Broken%20Mechanical%20Components.md) |
| D-129 | Evolution-specific style references in character-form prompts | Owner supplies seven exact URLs and clarifies existing base/Common uses Evo.1, subsequent forms match Evo.2-6; Evo.0 reserved for explicit future forms/templates. Append one `--sref URL --sw 400` inside each character-form generation block. Owner limits scope to character forms, excluding icons/weapons/creatures/scenery. Preserve renderer, backgrounds and neutral wording; no guaranteed generation/moderation result. [Mapping](../Art/guides/midjourney-character-style-prompt.md#character-form-style-references) |
| D-128 | Install all supplied Awaken the Machines art and remove verified root copies | Owner requests relocation, wiring and background removal. Preserve all28 original RGB PNGs byte-for-byte; review per-image offline keys, foreground protections, bounded edge cleanup and facing. Export20 transparent Conduit icons/six enemy sprites; scenery unchanged. Shared registrations cover stages/cut-ins/galleries/equipment/loot/results. Root cleanup only after source/export hash verification; no gameplay/save/economy changes. [Contract](awaken-the-machines.md#art-menus-and-integration) / [workflow](art-workflow.md#machine-expansion-art-d-124d-128) |
| D-127 | Spaced tildes replace visible UI slash separators (superseded by D-169) | Owner confirms game-wide scope and requests missing spacing fixed, citing the event caption. Use ` ~ ` in labels, ratios, headings, rules/logs; separate words/numbers such as "Enemy levels 80-140". Preserve paths/save IDs/division and exact values. [Contract](menus-and-inventory.md#visible-separators-and-spacing-d-169-supersedes-d-127) |
| D-126 | Separate base-form high-star banner showcase | Owner chooses a Showcase button rather than inline final-evolution thumbnails. Both Home banners/selected Summon panel open accessible gallery of real5/6-star Element-Bearer base portraits, names and element medallions. Independent of ownership/current form, no creature outcomes/save changes. Reuses native modal/focus behavior and canonical art/facing. [Contract](menus-and-inventory.md#current-navigation-and-presentation-d-080) |
| D-125 | Home promotes the special summon banner instead of the Passion activity | Owner requests similarly cropped special banner art, its name and exact "Special Limited Time Banner!" copy, linking directly to that banner. Reuse supplied Roses Under Sunny Skies artwork and existing Roses selection route. Presentation only, no expiry/availability/economy changes. [UI contract](menus-and-inventory.md#current-navigation-and-presentation-d-080) |
| D-124 | Awaken the Machines and expanded Conduits | Owner requests machine mode,5 Rare/silver (clarified "uncommon"),5 Legendary/platinum and10 element-specific Omnic/rainbow Conduits. Follow-ups approve35 stages10-120/boss every5, Omnic from26, independent8%/3.5%/1% tier rolls; no captures/Null-Prismatica/materials, ordinary Prismatica; Commons stay Store-only for now. Both banners separately roll0.5% Legendary bonus, normal odds/pity/cost unchanged. Max4 matching-element Omnic, real unique mechanics; first-pass stat/mechanic tuning delegated. Thornia/Crinso final renderer/escalation is the new art standard; scorched wasteland/awakening white engine scenery. Owner withdraws Rosetta revert; prompt/supplied art unchanged. [Contract](awaken-the-machines.md) / [prompts](../Art/creatures/Awaken%20the%20Machines.md) |
| D-123 | Sanctuary-reference Inventory and right-side Menu drawer | Owner requests the supplied Inventory and second-image Menu layout using this game's palette. Large real currency cards, positive holdings artwork grids and transient Materials/Conduits tabs; neutral full-height native Menu with featured Inventory/Collections, utility rows and retained destinations because no bottom dock exists. No economy/save/mechanics changes. [Contract](menus-and-inventory.md#inventory-and-right-side-menu-revamp-d-123) |
| D-122 | All seven flagships join Standard at authored star tiers | Owner explicitly confirms Atmoso/Bruno/Elise five-star within1% TOTAL and Aurora/Bliss/Disciple/Razor six-star within0.1% TOTAL, equal within each tier; Roses unchanged. Corrects an earlier reversed Bliss/Bruno transcription, not an identity change. Implemented with22 real outcomes, preserved counters/saves and three-choice opening. Numerical kits are first-pass developer tuning. [Flagships](flagship-characters.md) / [handoff](handoff.md#current-task-phased-supplied-rosterevent-art-intake-d-121) |
| D-121 | Intake supplied roster/event artwork in verified sections; make seven flagships playable | Owner supplies135 root images and requests phased relocation/integration/root cleanup, explicitly including playable flagships and varying-color background removal. All eight phases now preserve original hashes, reviewed offline keys/facing and real shared surfaces. Root copies removed only after verification; archived regeneration matches all135 exports. Seven playable kits/acquisition implemented under D-122. [Handoff](handoff.md#current-task-phased-supplied-rosterevent-art-intake-d-121) / [workflow](art-workflow.md#phased-rosterevent-delivery-d-121) |
| D-120 | Rosetta Omnic gets dense rear elemental tapestry, not just wide framing | Owner clarifies late art should be very busy/chaotic with prevalent detailing/energy behind characters and almost no dead space, final three forms particularly; requests Rosetta Omnic now while retaining previous style. That block gains overlapping rose mandalas/thorn lattice/radial petals/counter-sweeping ribbons/prism fragments throughout rear interior. Compact eyes-only renderer/identity/main architecture/96% span/2% edge margin remain; narrow key channels/clear face-bow window, no source glow/scenery. Other blocks/runtime unchanged; stop for Omnic review. [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-119 | Crinso also receives escalating elegant rose-duality progression | Owner adds Crinso while Roselius/material revision is in progress.13 blocks revised with compact eyes-only identity/renderer,4/8/16 wings, full armor/mantle/crown and opposed gold-flame/crimson-lightning geometry. Exactly one connected double-ended two-edged sword/central grip/opposed blades/continuous spine; rose hub blossoms and thorn rails grow. Omnic retains Legendary pose/main wings/mantle/collar/weapon foundation, expands effects and near-full-canvas ensemble with clear margins. No runtime/other character changes; stop for review. [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-118 | Roselius and six Rosethorn materials share Thornia-style escalating splendor | Owner requests same style for Roselius creature progression and its drops.12 cutouts revised: compact weaponless female Luminous angels/right-facing casting,6/8/16 late wings, retained final architecture and progressive full-ensemble spread; distinct face-free Seed/Bud/Bloom/Crest/Heart/Soul at two-thirds-square readable scale. Layered petals/tilted rings/thorn fans/ribbons/arches/chromatic facets increase elegantly without glow or cropping. Three scenery prompts/IDs/gameplay/drop/capture/sale rules unchanged; stop for output review. [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-117 | Thornia next; future evolution effects grow wilder but elegant | Owner calls Rosetta a good start and requests still more chaotic/elegant/spectacular progressions, applying knowledge to Thornia. Phase9 revises13 blocks: compact eyes-only identity/renderer, segmented thorn armor/ornate greatsword,4/8/16 wings, tilted eclipse rings/off-axis fans/opposing ribbons/interwoven arches, progressive50/60/72/84/94/96% ensembles without edge contact. Omnic expands Legendary pose/main wings/mantle/collar/sword architecture. No anatomy/runtime changes; Rosetta untouched, Crinso pending, stop for Thornia review. [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-116 | Rosetta fills progressively more of the entire art piece without edge contact | Owner clarifies that splendor should spread across the actual piece over evolution, not just add central details. Complete artwork ensembles target50/60/72/84/94/96% width/height with25/20/14/8/3/2% key margins; Legendary/Omnic wings/mantle/thorn arches/ribbons reach toward every side/corner. Compact body1/3/eyes-only renderer/chromatic identity and no-glow/open channels unchanged. Supersedes D-115 coverage numbers, not anatomy. Prompt targets need visual verification; other characters/runtime untouched, stop for Rosetta review. [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-115 | Rosetta late forms gain chromatic resplendence and near-full-canvas effects | Owner requests more chromatic/resplendent Legendary/Omnic with almost full-screen artwork/effects. Retain D-114 compact anatomy/body1/3 and eyes-only anime/cel renderer; complete wing/bow/effect ensemble targets90%/94% width/height with5%/3% solid key margins and clear channels, no cropping. Rose-violet/sapphire-blue/warm opal facets enrich crimson/gold/ivory, no glow. Last Flare/final bow share accents; early portraits/other characters untouched. Stop for Rosetta review; targets need generated-output inspection. [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-114 | Restore compact rose characters; amplify effects rather than anatomy | Owner withdrew D-113's less-chibi late proportions and chose the previous Bliss/Bruno style, with stronger effects/splendor through Omnic. Rosetta restores2.5-3-head anatomy/body1/3 framing throughout, retaining anime/cel renderer/eyes-only identity and expanded armor/bow/mantle/wings; staged rose fragments/ribbons/thorn fans/open arches enrich finale. D-113's six-star identities/1.1% equal banner/pity remain. Thornia/Crinso pending under restored rule; stop for Rosetta review. [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-113 | All Roses EBs six-star; giant anime-angel art progression, Rosetta first | Owner promotes Thornia/Crinso alongside Rosetta to6-star and chooses preserved1.1% combined character chance equally split; all three eligible for200/500 pity, Standard/saves/costs/kits unchanged. Owner permits less-chibi late proportions/giant angel presence while retaining eyes-only faces and original anime/cel renderer. Roses-only exception to D-109, not realism/monstrous anatomy/gameplay scale. Rosetta Phase8 revises13 blocks,2.5-3 ->5 heads/1/3 ->1/2 body framing,4/8/16 wings and retained airborne rose-archer architecture with expanded cosmic regalia. Thornia/Crinso art passes pending; stop for Rosetta review. [Contract](crimson-roses.md) / [Workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-112 | Razor is the next compact stylized art phase | Owner requested the same additions to Razor next.13 prompts revised with fixed compact identity/renderer, segmented obsidian bastion armor/tower shoulders/mantle/crescent shield wings and one opaque pure-night sword. Omnic retains Legendary's braced guard/main wings/mantle/double crescent guard/three hilt clasps, then broadens architecture with auxiliary wings/crown/double coronas/five-ridge2-body-height blade. Male Ominous6-star Tank/banners unspecified, headings/IDs/green keys/no-glow unchanged; other packs untouched. Stop for Razor review. [Phase7 workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-111 | Elise is the next compact stylized art phase | Owner requested the same additions to Elise next.13 prompts revised with fixed compact identity/renderer, segmented lightning armor/seams/mantle/coronas/branching wings and exactly two four-point stars with functional openings. Omnic retains Legendary hover/mantle/main wings/circuit collars, adds broader regalia/three-tier1.5-body-height thunderwheel arms, no anatomy changes. Female Voltaic5-star DPS/future Standard, labels/IDs/orange keys/no-glow unchanged; other packs untouched. Stop for Elise review. [Phase6 workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-110 | Disciple is the next compact stylized art phase | Owner requested Bliss/Bruno-style additions to Disciple.13 prompts revised with fixed compact identity/renderer, segmented psychic lattice armor/seams/mantle/coronas/wings and empty-palm casting frames. Omnic retains Legendary architecture, adds broader regalia/nested three-tier1.5-body-height frames, not body transformation. Chaotic male6-star ally-buff identity, labels/IDs/blue keys/no-glow remain; other packs unchanged. Stop for Disciple review. [Phase5 workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-109 | Restore compact Bliss-style anatomy; supersede Bruno deity-body experiments | Owner rejected Bruno results, likes Bliss, and explicitly selected restoring compact anatomy throughout rather than first rock-bodied version. Six Bruno portraits keep head/torso/limbs/hair/eyes/sash and one-third body framing; epicness through armor/hammer/mantle/wings/crown. D-107/D-108 superseded, not current guidance. Bliss and other character prompt bodies unchanged; icons/weapon/IDs retained. No runtime/assets changes; pause for Bruno review. [Rollback workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-108 | Elemental ascension means majestic armored angels/gods, not monstrosities | Owner clarified D-107: godlike scale and transformation should remain dignified, not monstrous. Bruno's later forms now use sacred articulated mineral armor, balanced humanoid divine contour, serene face/hair/diadem and powerful armored limbs instead of geological torso/pillar legs/rock fists. Retain massive wings/hammer/crown/regalia and shared renderer. Supersedes monstrous-body interpretation of D-107; other character prompts unchanged. Stop for Bruno review. [Current clarification](art-workflow.md#character-by-character-correction-d-101) |
| D-107 | Late characters may become nonhuman elemental deities with massive implied scale; Bruno first | Owner explicitly permits losing human form across evolution into monstrous/godlike elemental beings and requests Bruno only. Shared anime/cel/painted renderer stays; late anatomy/proportions/small-body framing need not. Bruno progresses human -> mineral limbs -> living-bedrock avatar -> mountain titan -> worldwall deity; amber eyes/umber crest/ochre banner/basalt/bronze/hammer retain identity. Six forms/5-star Tank/future Standard unchanged. Early bodies one-third canvas, Rare silhouette half, late complete subject/equipment two-thirds fully padded. Art-only implied scale, no stats/camera/hitbox changes.13 prompts revised; stop for Bruno review, other packs unchanged. [Phase4 workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-106 | Bliss review requires dramatic base-to-final silhouette and equipment transformation | Owner supplied Wraththorn base/final images to clarify exaggeration and epic impact, explicitly requesting Bliss only. Preserve compact renderer and ivory/rose twin-fan identity, not purple/slime/realistic anatomy/glow. Increase armor contour/mass, collar/shoulder canopy/gauntlets/greaves and waterfall mantle; fan spans1 body height at Rare/Epic,1.5 at Legendary,2 at Omnic. Retain/expand prior architecture rather than relying on wing count. Four later portraits, final-fan icon and standalone fan revised; other packs unchanged. Prompt targets need actual visual review; stop after Bliss. [Review workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-105 | Bliss is Phase3 with slight stronger Wraththorn structure and non-explicit imagery | Owner accepted Aurora and requested Bliss next, emphasizing moderation-conscious imagery and a slight stronger Wraththorn influence without damaging the renderer. Fixed compact identity/rendering; feather armor seams/mantle/orbits/corona/branching wings and final fans strengthen progression. Omnic retains Legendary architecture and adds denser regalia, not a reset. Fully covered designs/abstract effects; no moderation acceptance guarantee.13 prompts only, no runtime/assets; stop for Bliss review. [Phase3 workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-104 | Neutral non-explicit wording across character generation prompts | Owner requested avoiding wording that could cause Midjourney moderation issues. Reviewed all14 character/starter packs and shared examples, including negative lists; replaced ambiguous anatomy/armor/open-hand/effect terms and removed unnecessary explicit injury exclusions without redesigning characters. Local regression is a conservative editorial check, not a verified blacklist, acceptance guarantee or moderation bypass. Individual Aurora review gate remains. [Wording contract](art-workflow.md#neutral-character-prompt-wording-d-104) |
| D-103 | Aurora is the next individually reviewed character-art phase | Owner accepted Atmoso direction and explicitly requested Aurora next. Apply fixed starter renderer and Wraththorn structural escalation to her unique weaponless Luminous lens/eclipse/restraint identity. Six forms remain; Omnic retains and expands Legendary's principal wings, hovering hands, mantle and paired lens collars, with six-star additional architecture.13 prompt blocks revised, no runtime/assets/banner changes. Stop for Aurora review before another character. [Phase2 workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-102 | Atmoso review: retain and amplify prior form instead of weaker Omnic reset | Owner reported weaker Omnic design and renderer drift, then explicitly narrowed revision to Atmoso with more Wraththorn-like evolution while retaining identity. Identical subject/anatomy/rendering clauses across six forms; severe segmented vane armor, divided mantle, skeletal gale wings and broken coronas. Omnic preserves Legendary's six principal wings/hover/mantle/crescent collar and adds broader branching blades, layered regalia, auxiliary wings, crown/nested staff/double coronas. Only Atmoso revised; no approval to bulk-rewrite other characters or claim generated style verified. [Review workflow](art-workflow.md#character-by-character-correction-d-101) |
| D-101 | Correct character prompts one reviewed character at a time | Owner reported renderer drift, similar-looking evolved forms, missing contrasting backdrops and unwanted image lettering. Use original Infernis/Tizu/Flora rendering plus Wraththorn/Dawnthorn structural progression. Owner explicitly chose finish Atmoso first and pause for review. Revised only its13 prompts with distinct gear/poses/silhouettes, solid orange key in every block, no proper names in image prose, explicit lettering exclusions and actual approved-reference instructions. Other six flagship and three event EB packs remain pending correction; tests are not visual approval. [Phase contract](art-workflow.md#character-by-character-correction-d-101) |
| D-100 | Playable crimson-rose event and special banner | Owner requested Roses Under Sunny Skies,6-star Rosetta/Luminous bow,5-star Thornia/Ominous greatsword and Crinso/Chaotic dual-edged sword, six forms, full art/icons, and35-stage80-140 Passion of Crimson Roses with six female Luminous Roselius. Owner selected six material tiers; approved10 cost,0.1% Rosetta/1% shared5-star/98.9% first-three Roselius, independent200/500 pity, continuous availability pending schedule, and mode-tied Omnic Roselius Lv.80 duplicates. Captures only at enemy levels<=120; existing progression caps unchanged. Approved first-pass roles, rose-replacement materials and1/2/3 Roselius late fodder. [Full contract](crimson-roses.md) distinguishes implemented behavior/developer tuning/pending art. |
| D-099 | Strong structural flagship evolution escalation | Owner requested simple starter-style bases progressing into full-body radiant-looking prismatic armor, elemental prism wings, swirling powers and more ornate signature weapons, with late Heaven/Abyss slime impact and starter renderer. Actual42 portrait/7 final equipment prompts now specify staged armor coverage, element-specific wings and equipment structures;6-star bases remain simple and finales more elaborate. Saturated painted facets preserve no-glow cutouts. No supplied assets/runtime changes. [Workflow](art-workflow.md#full-body-prism-and-elemental-wing-escalation-d-099) |
| D-098 | Evolution-specific Prefix, Character name globally | Historical decision: owner chose existing-form-title prefixes with comma-separated names. Superseded by D-453's six-form element-led slate; stable identities, IDs, saves and Elemental-Devourer names remain unchanged. [Current contract](units-and-progression.md#global-character-display-names-d-453-supersedes-d-098) |
| D-097 | Use semantic green/red stat and affordability emphasis | Owner requested dynamic green/red stat screens and approved colors that emphasize meaningful information. Green increases/sufficient resources, red decreases/missing resources, neutral unchanged values; apply to level/evolution/Max Level and Conduit stat differences with exact values and non-color cues. Preserve neutral navigation and element identity; no stat math or economy changes. [Contract](menus-and-inventory.md#semantic-stat-and-resource-colors-d-097) |
| D-096 | Remove redundant rendering/status suffixes | Owner requested removing "/ Silhouette" and similarly obvious or unclear wording throughout menus. Remove Art locked/revealed and Loot locked/revealed suffixes, redundant undiscovered status and repeated Fixed form copy labels; retain ownership/reached states, current level, concise preview distinctions, copy identity, errors and gameplay rules in Information. No changes to reveal gates, stats, saves or gameplay. [Contract](menus-and-inventory.md#concise-status-wording-d-096) |
| D-095 | Screen-specific patterned animated backgrounds | Owner requested more dynamic, unique backgrounds with visual pop across screens. Shared decorative layers use distinct neutral geometry, slowly rotating rings/drifting particles, static modal textures and sparse battle motes over preserved scenery. Honor both reduced-motion settings, reading contrast, pointer/focus safety, bounded layers and unchanged gameplay. [Background contract](menus-and-inventory.md#dynamic-screen-backgrounds-d-095) |
| D-094 | Seven new elemental flagship identities with six forms and fully prismatic final armor | Owner specified Bruno/Tectonic male hammer Tank, Elise/Voltaic female shuriken DPS, Aurora/Luminous female light-energy enemy-debuff Support, Atmoso/Atmospheric male wind-staff DPS, Razor/Ominous male pure-night sword Tank, Bliss/Tranquilitic female feather/warfan DPS, Disciple/Chaotic male psychic-energy ally-buff Support. Bruno/Elise/Atmoso5-star in future Standard; the other four6-star with banner unspecified. Six forms each, more elaborate6-star designs, shared renderer and art contract. Owner explicitly reaffirmed Infernis/Tizu's exact renderer: extravagance increases design complexity, never realism or a new style.91 generation prompts only; no live pool, assets or combat changes. [Manifest](../Art/characters/Flagship%20Characters.md) |
| D-093 | Refine Sanctuary proportions from the owner's nine screenshot references | Owner requested a sharp resemblance in formatting using current systems/activities. Compact top row, left Gameplay heading, large scenery activity panel, wider Character portrait/narrow framed controls, underline tabs/row-based stat deltas, full-width Master plus four-by-two desktop Conduit slots, two-to-one Summon split and large three-card Squad. Preserve neutral/element palette, real artwork, Georgia, no bottom bar, Back, accessible Information and every gameplay control. [Contract](menus-and-inventory.md#screenshot-layout-refinement-d-093) |
| D-092 | Actual caller-based Back navigation and larger Conduit artwork | Owner requested removing fixed Home buttons in favor of traversable Back controls, then larger Conduit icons without the repeated recovery label. In-memory caller snapshots preserve valid menu selections; battle exit returns to the entry screen. Home remains inside Menu; dialogs are not trail entries; title clears history. Ordinary icons80px, Store/Archive hero art up to200px. Preserve all content, controls, gameplay and saves. [Contract](menus-and-inventory.md#traversal-and-conduit-artwork-d-092) |
| D-091 | Use the earlier Georgia typeface for all game text with bolder weights | Owner requested the previous fancy/bold style everywhere and explicitly selected Georgia rather than the mock-up's Fraunces. Shared Georgia/Times New Roman/serif stack, weight600 ordinary text/controls and700 headings/emphasis, covers title, selection, menus, dialogs, numbers and battle HTML/SVG text. No external font download, palette, layout, content or gameplay change. Supersedes D-080/D-090 sans-serif preference only. |
| D-090 | Match Sanctuary mock-up composition using current game content and style | Owner supplied Sanctuary HTML/Markdown and clarified that main screen/button placement is the reference while all current modes populate it. Home side banners/central leader/right squad; Gameplay category rail/selected detail; Character portrait-left with Details/Growth/Conduits panel; Summon artwork-left/draw/pity-right; Squad heading Save/three cards; Collections gallery/banner/filter/grid. Linked unmocked menus retain destinations and adopt shared formatting/Information. Preserve current palettes/sans-serif, no bottom bar, exact numbers, art, all modes, IDs and transactions; do not implement outdated mock mechanics. Title/selection, battle/results and Settings content remain unchanged. [Contract](menus-and-inventory.md#sanctuary-mock-up-composition-d-090) |
| D-089 | Preserve, clean and wire Valley of Solitude with right-facing hostile art | Owner requested moving/copying all16 supplied root images, effective background removal and correct battle facing. Preserve original/scenery bytes; use reviewed per-source green/teal keys, lower-saturation keys for pale material backgrounds and enclosed-hole seeds without erasing gem facets or pale artwork. Shared Ominous registry completes all ten supplied elemental packs. Directional enemies face right; genuine frontal Weaver/Monarch stay unchanged. No combat, reward, discovery, capture or save changes. [Workflow](art-workflow.md#valley-of-solitude-intake-d-089) |
| D-088 | Preserve, clean and wire Sky-bound Rift with right-facing hostile art | Owner requested moving/copying the16 supplied root images, effective background removal and correct battle facing. Preserve originals and incoming arena capitalization, scenery bytes, reviewed per-source magenta/cyan keys, enclosed-hole seeds and tight feather/ribbon protection. Shared Atmospheric registry reaches all existing surfaces; hostile directional sprites face right, genuine frontal Roc remains unchanged. No combat, reward, discovery or save changes. [Workflow](art-workflow.md#sky-bound-rift-intake-d-088) |
| D-087 | Preserve, clean and wire Ruins of Chaos; maintain inward-facing battle art | Owner requested moving/copying all16 supplied Chaos images, effective background removal and enemies facing right/characters left throughout battle turns. Preserve original bytes, reviewed per-source border keys/enclosed-hole seeds, cyan prism/power artwork and unchanged scenery. Shared registry/facing covers field and cut-ins; animate wrappers, not image facing. Genuine front poses remain unchanged. No gameplay, captures or save changes. [Workflow](art-workflow.md#ruins-of-chaos-intake-d-087) |
| D-086 | Preserve, clean and wire the Precipice of the Earth pack | Owner requested moving/copying all16 supplied root images and effective background cleanup. Preserve source bytes, source spelling/provenance, reviewed per-image keys/hole seeds/tight crystal masks, and unchanged scenery. Canonical Tectonic registry reaches all shared surfaces; directional enemies face right, genuine frontal art stays unchanged. No gameplay or discovery changes. [Workflow](art-workflow.md#precipice-of-the-earth-intake-d-086) |
| D-085 | Intake and wire Lustrous River with reviewed cleanup and right-facing enemies | Owner supplied16 root PNGs and requested move/wiring/proper background removal plus right-facing battle art. Preserve original bytes, source-specific keys/reviewed enclosed holes and pale/gem subject colors; copy scenery unchanged. Register all eight enemies/six materials and share field/cut-in facing metadata. No combat, stage, drop or discovery ID changes. [Workflow](art-workflow.md#lustrous-river-intake-d-085) |
| D-084 | Show associated item PNGs on activity and resource surfaces | Owner requested visual pop from actual activity-associated item artwork instead of currency names alone. Framed80px currency/material showcases preserve labels, amounts, stage gates and exact odds; pending materials get neutral named tiles, not unrelated/missing artwork. Costs/sale previews use the same presentation without economy changes. [Contract](menus-and-inventory.md#associated-item-artwork-d-084) |
| D-083 | Styled selection panels and shared menu Information | Owner selected replacing native dropdowns and expandable descriptions, while retaining centered Information dialogs. Shared Character/Gameplay/Collections rules replace per-card tutorials; unique kits, exact costs/loot and rejection reasons remain.48px choice buttons preserve backing form values and transaction handlers, disabled options, keyboard focus and reset/rerender synchronization. Battle references stay inside its menu. [Contract](menus-and-inventory.md#selection-and-shared-information-d-083) |
| D-082 | Switch summon banners through a visible selector | Owner requested switching between banners, with Standard now and a special event soon. Register authored banners centrally; selected ID drives panel and atomic draw, retains selection through in-session navigation/refreshes, and has independent per-ID pity. No invented event content or placeholder draw. Future event pool/cost/dates/art/reward rules remain open. [Contract](summoning-and-economy.md#banner-selection-d-082) |
| D-081 | Show each banner's available5/6-star Element-Bearer identities | Owner approved element emblem, rarity and character names for high-star characters obtainable from a specific banner. Compact strip uses only actual character outcomes, outcome stars and awarded-form rarity, not owned evolution or duplicate creatures. Standard lists Infernis/Tizu/Flora at5 stars/Common; no6-star placeholders. Banner art and modal text-only rates/odds/pity remain unchanged. [Contract](summoning-and-economy.md#banner-art-and-clean-disclosures) |
| D-080 | Separate holdings, Stores and Collections; factual sans-serif UI and confirmed Max Level | Owner approved portrait-first Home with grouped destinations, identity/level/form/squad only; Character categories for Element-Bearers and selected captured copies; existing three galleries in Collections; clean sans-serif everywhere; short factual labels and optional centered Information dialogs, no auto tutorials; concise Gameplay cards; modal summon rates with visible cost/pity; subtle transitions and character idle only. Max Level previews highest affordable current-form level, total costs and stat changes for both character types, then requires a reread and one atomic confirmed save. No auto evolution or new economy. Supersedes D-078's serif/Inventory submenu/inline-rate directions; D-079 no bottom bar retained. [Contract](menus-and-inventory.md#current-navigation-and-presentation-d-080) |
| D-079 | Remove the sanctuary bottom navigation bar | Owner explicitly requested removal. Home cards expose destinations; labeled header Home buttons on other menus preserve navigation. Keep contextual submenu routes and battle navigation unchanged. |
| D-078 | Cinematic charcoal/ivory sanctuary with explicit grouped navigation | Owner requested comprehensive polished gacha-like menus and selected the cinematic charcoal/ivory direction. Use large labeled destination cards, visible categories/submenus, textured neutral panels, elemental accents and reduced-motion-aware transitions. Preserve original art, save/economy rules, accessible HTML and field-first battle layout. [Menu contract](menus-and-inventory.md#cinematic-sanctuary-navigation-d-078) |
| D-077 | Integrate the36 owner-supplied root art files with per-asset RGB processing | Owner requested appropriate background removal, copying and in-game wiring. Preserve originals; apply reviewed border-connected keys only to the27 opaque cutouts/icons, copy seven banners and two arenas unchanged, record provenance/hashes, and use shared base-aware runtime asset paths. Existing supplied-alpha replacements are out of scope and unchanged. [Workflow and intake manifest](art-workflow.md#owner-supplied-opaque-rgb-art-intake-36-images) |
| D-076 | Name the Null-Prismatica farm Rosethorn Sanctuary | Owner renamed the mode to Rosethorn Sanctuary. Internal mode/save ID `sanctuary`, creature IDs, Rosethorn Wisp species names, balance and ownership remain unchanged. UI, art prompts and documentation use the new mode name. [Rules](rosethorn-sanctuary.md) |
| D-075 | Cap Sanctuary creature-sale Null-Prismatica at1-10 per copy | Owner revised the sale range to1 through10 total. Common->Omnic now1/2/3/5/7/10 Null-Prismatica; intermediate values are developer tuning. Prismatica prices, mission drops and protections unchanged. Supersedes D-074's initial sale Null-Prismatica values. [Rules](rosethorn-sanctuary.md) |
| D-074 | Rosethorn Sanctuary completes the Null-Prismatica farm and Standard creature pool | Owner selected name and Treasury-matching25 stages65-120, chance-based roughly1->5 Null-Prismatica per kill, and captured-wisp sales granting both currencies with less Prismatica than Treasury. Developer tuning:50% of1 ->80% of5, linear chance/rounded linear quantity; Common->Omnic sales100/300/1k/3k/10k/30k Prismatica plus1/2/3/5/10/20 Null-Prismatica. Shared20% captures/protection/atomic rewards/sales; first three wisps join Standard for15 real outcomes. No change to pity, cost or Treasury duplicate reward. [Rules](rosethorn-sanctuary.md) |
| D-068 | Consume explicitly selected protected-safe creatures alongside existing late evolution costs | Owner approved1/2/3 copies for Evo3->4/4->5/5->6, minimum form3+/4+/5+, matching each element's infusion mode. Locked, current-squad and any-Conduit-equipped copies protected. One atomic write; permanent confirmation; existing late-form saves not charged retroactively. [Rules](evolution-fodder.md) |
| D-069 | Heaven/Abyss premium drops and Standard preview; activation waits for Phase9 | Owner approved linear Lv80 none/1/2/3=90/8/1.5/0.5% to Lv120=75/10/10/5%, same boss/ordinary. Standard costs10 Null-Prismatica;5-star EB tier0.1% TOTAL, equal across3 EBs. Remaining99.9% creature tiers50:30:17, equal per real entry. Future6-star tier0.1% only when authored; no4/6 placeholders. Duplicate owned EB awards highest-rarity crowned Prismatica slime. Explicitly implement rewards/preview now but keep draws unavailable until that Phase9 reward exists. [Economy](summoning-and-economy.md) |
| D-070 | Increase five-star tier to1% total and add independent200/500 banner pity | Supersedes D-069 five-star0.1% with1% TOTAL; six-star remains0.1% total once authored. Remaining current creatures99%, same50:30:17. Owner selected independent resets: highest-star resets200, new highest-star resets500.500 guarantees unowned highest-star and takes priority; if all owned, ordinary highest-star duplicate reward and reset500 (also200). Equal eligible guarantee odds. Optional saved per-banner counters/pure resolver implemented; draws still gated until Phase9 duplicate reward exists. [Rules](summoning-and-economy.md#independent-banner-pity) |
| D-071 | Summoning banners are16:9 Omnic artpieces; outcome tables stay text-only | Owner requires art embodying the overall banner identity and clean specific rate/reward disclosures. Standard has16:9 pending artwork slot and Omnic prompt; rows only name, awarded rarity/star value and rate, never unit portraits/roles/stats/lore. Detailed rules accessible in collapsed disclosure; pity/rates/gate preserved. Art ambition does not change acquisition rarity. [Art prompt/intake](../Art/ui/Summoning%20Banners.md), [UI contract](summoning-and-economy.md#banner-art-and-clean-disclosures) |
| D-072 | Crownfall Treasury and Standard activation | Owner chose Crownfall Treasury, revised stage count to25, levels65-120, per-enemy100-200 to1,000-2,000 Prismatica (same ordinary/boss). Six Luminous gemstone/crowned slime forms,20% defeated-level captures, no material/Null-Prismatica/clear bonus. Ordinary banner creatures start at their first authored form stage. Treasury's first three forms join Standard. Active draws save10-Null-Prismatica cost, reward and200/500 pity together. [Rules](crownfall-treasury.md) |
| D-073 | Duplicate-EB treasure slime at level50 and protected-safe rarity sale | Owner superseded first-stage/highest-account-level duplicate proposals with final Omnic Treasury slime at Lv50 flat. Explicit banner-duplicate provenance preserves validation below mission level. Selling Treasury copies pays Common->Omnic1,000/3,000/10,000/30,000/100,000/300,000 independent of level. Locked/squad/Conduit-equipped copies protected; exact UUID permanent confirmation and atomic currency/removal. Mission kills still grant separate approved currency; real captures retain defeated level. [Rules](crownfall-treasury.md#exact-copy-sale) |
| D-067 | Characters are Element-Bearers, not companions; creatures remain creatures | Owner clarified Element-Bearer / Element-Bearers / Owned Element-Bearers applies only to characters. Captured enemies remain creatures even when playable; mixed teams use squad members. Applies to UI/accessibility/errors/docs; internal save identities remain unchanged. [Terminology](game-vision.md#character-terminology) |
| D-066 | Playable fixed-form captures retain enemy levels/skills, with later-form stars1-6 | Owner approved defeated level, manual shared-Gauge abilities with enemy intervals as cooldowns, independent leveling to120 without evolution, ordinary/nonboss growth and permanent form-strength differences. Captured boss abilities remain but boss stat bonuses do not. Later captured forms reach6-star; supersedes Normal-only capture restrictions and blanket4-6-star reservation.20% rewards atomic; currency-mode eligibility waits for Phases9/10. [Capture rules](dungeons-and-captures.md) |
| D-065 | Separate uncapped captured copies with manual locks and automatic squad protection | Owner approved uncapped storage, new copies unlocked, stable instance IDs and duplicate species in a1-3-member squad if IDs differ. Phase5 foundation preserved legacy starter identity; Phase6 makes those copies playable. Consumption deferred to Phase7. [Instances](character-instances.md) |
| D-064 | Unified Archives and explicit enemy combat elements | Owner approved Adventure Goblin=Efflorescent, Imp=Infernic, Rock Golem=Tectonic; explicitly chose Dawnthorn=Tranquilitic and Wraththorn=Chaotic. Dungeon enemies match their element. Typing is separate from unchanged infusion material pools and introduces no damage multipliers. Character/Conduit/Creature galleries share Archives, with banner and ten medallion prompts. [Archives and elements](archives-and-elements.md) |
| D-063 | Game-wide Common-to-Omnic art grows less cutesy and more epic | Owner clarified Common Conduit designs progressively unfold into completed/reborn elemental masterpieces, then extended the tone to all game art. Keep the same renderer/identity, escalating formidable/majestic design and language rather than realism or palette swaps. Stars remain separate. [Shared tone ladder](../Art/guides/midjourney-character-style-prompt.md#game-wide-rarity-tone-common-to-omnic) |
| D-062 | Equip Conduits through shared account unlocks, once per name per character | One purchased copy unlocks all characters; no reservation/consumption. Eight ordinary slots, Master reserved. Post-growth percentage buffs, +2pp crit (cap100%), +5 capacity; every battle mode snapshots equipment for Continue/replay/Settings. [Equipment](conduits.md) |
| D-061 | Rename Artifacts to Conduits; implement five Common ancient-war mechanisms and Conduit Store | Owner approved proposed buffs and1,000-1,500 Prismatica prices, requesting hidden ancient-war mechanisms with some powered by Elemental Light, the source of all elemental powers. Saved copies purchased atomically; equipment/stat application remains Phase3. No random drops or named war/faction added. [Conduits](conduits.md), [art prompts](../Art/conduits/Conduits.md) |
| D-060 | Disable weapon upgrading; separate fixed summon stars from evolving rarity; implement expansion in phases | Owner requested removing weapon upgrade/evolution menu access and confirmed existing purchased bonuses remain. Three starters are5-star; Evo1-6 maps Common->Omnic independently. Planned Standard Banner includes first three enemy types of Heaven/Abyss/two currency farms at1/2/3-star; future4-star units have shorter evolution lines,5-6-star units are rare/banner-specific. Only one Standard Banner initially. Captures20% in those four modes only, retaining skills, superseding earlier Normal-only restriction. [Active phases](roadmap.md#active-owner-requested-expansion-phases) |
| D-059 | Owned-character roster, paid unowned-only summons and ordered 1-3-character squads | Owner approved10 Null-Prismatica per draw, no duplicates, completed-pool disablement and any owned leader, with starter removable but at least one member. Progress records establish ownership; profile starter normalizes on load without writes. Summons atomically save cost/acquisition, remain unequipped, and publish current equal odds. All battle modes snapshot roster and independent progress; Continue/replay retain the team and each member's Gauge. No new Null-Prismatica income or purchases approved. [Roster](units-and-progression.md#implemented-roster-and-squad-behavior), [economy](summoning-and-economy.md) |
| D-058 | Moderate endgame loot to roughly triple normal stack quantities | Owner clarified loot explosions should be about2-3x usual gains, not oversized payouts. Material stacks grow1-2 ->2-4 ->3-6; Fractalis5-10 ->15-30 atLv120 in every mode. Existing gates, rarity odds,35 floors, costs and saved inventory stay unchanged. [Current drop tables](gameplay-and-elements.md) |
| D-057 | Field-first combat, shared polished Settings and automatic blocked turns | Owner requested less battlefield clutter and automatic completion when the team cannot act. One modal Battle menu replaces the three edge disclosures and contains accessible actions, combatant details, rules/log/replay and voluntary passing. Field retains name/level, HP and allied Gauge; wallet moves to Settings. Shared Settings groups speed, motion and selection keys with a proper close control. Enemy phases resolve until a teammate can act or combat ends, preserving actual recovery damage/effects/rewards. Continue stays manual. Supersedes D-038's single-phase stop and D-053's edge/header controls. [Battle UX](free-battle.md#battle-ui-styling) |
| D-056 | Add 1x/2x/3x battle animation speed | Owner requested faster in-fight attacks/sequences. Compact toolbar selector; persisted separately, default1x; tracked animations update live, CSS effect timings scale too. Combat math, turn schedules, rewards and reduced-motion policy remain unchanged. [Playback contract](free-battle.md#battle-animation-speed) |
| D-055 | Portrait skill/ultimate cut-ins and level-gated enemy skill counts | Owner request: characters get powerful portrait pop-ins on skills, high-level enemies likewise, ultimates more ornate. Enemies have1 skill belowLv50 and2 fromLv50; bosses with2 use one heavy ultimate. Editable schedules retain one enemy attack/turn: primary every3 ordinary/2 boss, secondary every5 ordinary, ultimate every6 boss. Reduced motion skips cut-ins; timing precedes impact and uses current art. [Rules/presentation](free-battle.md#skill-portrait-cut-ins-and-enemy-skill-kits) |
| D-054 | Structured Victory/Defeat results and nonblocking normal-turn cues | Owner requested visual reward/continue/quit screens and clarified Victory only after whole encounter clears. Raised nonmodal sheet after loot animations; exact current-encounter kill totals, Continue/Quit, final-stage Return, defeat Retry. Battlefield inspection/dismiss/reopen; no readout-blocking backdrop or extra reward claim. Brief edge turn cues; old random text feed/report replaced. [Battle overlays](free-battle.md#victory-defeat-and-turn-overlays) |
| D-053 | Scale attack spectacle with level/evolution; remove bottom action bar and attack/Space hotkeys; scatter formations on their own sides | Owner request. Bounded elemental particle/ring/ray layers and directed trails grow to final-form spectacle, including enemy abilities. Gestures primary; collapsed Combat menu retains accessible/touch Defense. Header end-turn/continue button, collapsed rules/log/replay. Selection keys only; legacy attack fields ignored. Mirrored staggered formations preserve left/right sides, grand art scale, readouts and entrances. Reduced motion respected; combat/rewards unchanged. [Battle presentation](free-battle.md#progression-scaled-cinematics-and-formations) |
| D-052 | Accelerate character/enemy stats and persist a Creature Glossary | Owner approved ~100k characterHP,200k ordinary enemyHP,400k bossHP. Cubic core growth/evolution multiplication with separate bounded potency; doubled initial enemy growth accelerating to Lv120 targets. Home glossary silhouettes unseen forms, colors encountered forms, reveals real stage-dependent drops after first defeat. Supersedes earlier additive/linear growth in D-022/D-028/D-033/D-035; caps, costs, precision and rewards unchanged. [Growth](units-and-progression.md), [enemy/discovery rules](gameplay-and-elements.md#shared-enemy-growth-and-discovery), [persistence](technical-architecture.md) |
| D-051 | Show saved per-enemy drops as death fades and item/quantity loot-beam bursts, then auto-collect after a brief display; wave clears grant no extra loot | Owner requested loot-focused feedback and selected automatic collection. [Presentation](menus-and-inventory.md#enemy-death-loot); atomic kill-reward persistence unchanged. |
| D-050 | Implement supplied Heaven/Abyss art as playable25-stage modes with six slime forms, Lv80-120, bosses every5, affinity-bound specialty spending and any-element Epic+ rewards; add weapon ranks1-10 and Evo5/6 specialty costs | Owner approved editable first-pass ruleset. [Mode rules](gameplay-and-elements.md#two-infusion-modes), [costs](units-and-progression.md), [art](../Art/creatures/gamemodes/README.md). Captures/creature consumption remain deferred. |
| D-001 | Last Light is a gacha game inspired by Brave Frontier | Owner request at documentation bootstrap |
| D-002 | Maintain early documentation for owner customization and AI handoffs | Owner request at documentation bootstrap |
| D-003 | Preserve the existing character/weapon art guidance as the visual baseline | Existing [art guide](../Art/guides/midjourney-character-style-prompt.md); revisions remain possible |
| D-004 | TypeScript + Phaser 3 + Vite for a browser-first 2D prototype; Vitest for rule tests | Owner delegated language choice, 2026-10-03; supports animated 2D scenes and static deployment |
| D-005 | Implement title -> starter choice -> opening menu first | Owner request, 2026-10-03; see [opening flow](opening-flow.md) |
| D-006 | Publish to `tjprice101/LastLightGame` and deploy through GitHub Pages Actions | Owner-supplied repository and deployment request, 2026-10-03 |
| D-007 | Original fire-only selection and legacy re-selection policy, superseded by D-019 | Owner request and follow-up selection, 2026-10-03 |
| D-008 | Prismatica main currency; Null-Prismatica premium currency | Owner request, 2026-10-03 |
| D-009 | Evolution, level, weapon, passive, ability 1/2, and Last Flare upgrades; eight unique artifacts plus one special master relic | Owner request, 2026-10-03; [progression](units-and-progression.md) |
| D-010 | Inventory, settings, story mode, and a future events tab | Owner request, 2026-10-03; [menu surfaces](menus-and-inventory.md) |
| D-011 | Main activity is Free Battle: endlessly fight Goblin/Imp/Rock Golem waves with enemies left and allies right; name/reset/scaling superseded by D-022 | Owner request, 2026-10-04 |
| D-012 | Every character gets at most one light/heavy/skill/ultimate action per turn; original heavy/ultimate recovery rule superseded by D-017 | Owner request and follow-up approval, 2026-10-04 |
| D-013 | Design editable prototype stats/kits for all three starters; expose configurable displayed battle hotkeys | Owner request and delegated initial balance, 2026-10-04; [rules](free-battle.md) |
| D-014 | Organize supplied character/enemy art, preserve originals, remove white matte from runtime copies, wire to UI/battle | Owner request, 2026-10-04; [art](art-workflow.md) |
| D-015 | The starting experience is solo, not a team; combat needs cutesy grassy-field scenery | Owner correction, 2026-10-04; [scenery prompt](../Art/ui/Battle%20Scenery.md). Scenery and solo battle now implemented |
| D-016 | Three primary sanctuary screens: Home with character and Squad/Summon buttons, Character Upgrades, and Events; Settings off to the side | Owner navigation request; [menu surfaces](menus-and-inventory.md). Inventory is integrated into upgrades; Story and Free Battle remain Home subactivities |
| D-017 | Each character uses Elemental Gauge for abilities; only Last Flare blocks all actions next turn. Heavy attacks no longer cause recovery | Owner correction and prototype-value approval, 2026-10-04. Start 0, cap 100; Light +20, Heavy +30, incoming hit +10; Ability 1 costs 25, Ability 2 costs 40, Last Flare costs 100. [Exact rules](free-battle.md#actions-and-recovery) |
| D-018 | Original first-Fracture level-reset and repeated level-30 caps; superseded by D-028. First Fracture +10 Null-Prismatica retained | Owner request, 2026-10-04. Transactions remain disabled until materials/costs are defined. [Progression rules](units-and-progression.md#confirmed-level-and-fracture-rules) |
| D-019 | Offer fire, grass, or water at the beginning; Free Battle uses only the saved character. Make all battle text easier to read | Owner request, 2026-10-04. Supersedes D-007; preserve all valid starter saves. Opaque backing, larger text, and readable unavailable-action feedback |
| D-020 | Each defeated enemy drops an integer 5-10 Prismatica immediately into a persistent browser-local balance starting at 0 | Owner request and persistence approval, 2026-10-04. Includes burn kills; keep earnings across exit/restart/reload. [Economy](summoning-and-economy.md) |
| D-021 | Adapt the supplied gacha-hub mock-up for both Home and Character Upgrades using Last Light's actual data | Owner request and scope selection, 2026-10-04. Keep three primary screens and Settings drawer; use saved starter, stats/passive, Elemental Gauge, Fracture rules and wallet. No fake roster or working upgrade operations. [Menus](menus-and-inventory.md) |
| D-022 | Rename Free Battle to Adventure; every entry starts at wave 1 with linearly growing enemy HP, attack, defense and level | Owner request and scaling approval, 2026-10-04. HP/attack add 12% of wave-1 base per wave (rounded), defense +1 per wave, level = wave. Keep 5-10 Prismatica drops; Settings retains the active run. [Adventure](free-battle.md) |
| D-023 | Plan one separate dungeon, Flaming Depths, with higher-level enemy waves, end-of-wave action reports and chance-based captures | Owner request and scope choice, 2026-10-04. Document and prepare ten ascending-power art prompts now; playable dungeon/captures deferred. Captures are separate weaker fodder, Normal/Heavy only, level upgrades only, never evolved. [Dungeon contract](dungeons-and-captures.md) |
| D-024 | Organize all ten supplied Flaming Depths enemies and design stages through 50 before implementing the dungeon | Owner request and design-first scope selection, 2026-10-04. Preserve source bytes and standardized unit exports. [All 50 stages](flaming-depths-stages.md) propose lineups, levels, stats, skills and elite milestones; these balance numbers are not yet approved. |
| D-025 | Add Gameplay primary tab with activities grouped by type and a shared ten-element/material-dungeon framework | Owner request, 2026-10-04. Supersedes D-016's three-screen limit. Preserve Adventure; catalog ten 50-stage material dungeons and two 25-stage infusion modes; no unapproved farming transactions. [Framework](gameplay-and-elements.md) |
| D-026 | Material dungeon levels start 10, reach 100 linearly at Stage45, then stay 100 through Stage50 | Owner clarified plateau choice, 2026-10-04. Rounded linear interpolation; supersedes earlier Flaming Depths draft levels/stats. Adventure remains unchanged. |
| D-027 | Most characters have five forms; adjacent material pairs: Common, Common+Uncommon, Uncommon+Rare, Rare+Epic | Owner clarified contradictory Evo2->3 example, 2026-10-04. Own-element materials plus Prismatica and mapped special infusion enemies. Quantities/costs remain open; no Legendary/Omnic usage invented. [Evolution](gameplay-and-elements.md#evolution-requirements) |
| D-028 | Each level adds 1% base; each completed evolution adds 10% base to all seven stats and skill/passive strength. Five-form caps 30/45/60/75/90; evolution preserves level | Owner clarified additive stacking, +15 cap increments and level preservation, 2026-10-04. Elemental Gauge capacity only grows; gains/costs stay fixed. Potency scales, not timing/durations/thresholds. Attack and skill coefficients both scale. Supersedes D-018 reset/caps and D-017 fixed base capacity at progressed levels. [Growth rules](units-and-progression.md) |
| D-029 | Character hold-and-drag: Up ultimate, Left Skill1, Right Skill2, Down Normal; release executes against selected enemy. Originally mapped right-click to Defense; D-287 supersedes that shortcut with Normal Attack. Defense still consumes action and reduces incoming damage10%. Heavy removed globally | Owner request and clarification, 2026-10-04. Short drags cancel; retain buttons/hotkeys. Ultimate-ready white shimmer respects action legality and reduced motion. Defense lasts until next player turn and preserves incoming gauge gains. Old Heavy hotkey migrates to Defense. Supersedes prior Heavy rules. [Input/defense contract](free-battle.md) |
| D-030 | Adapt full UI concept across sanctuary/sub-screens; expand bottom navigation to Home, Character, Gameplay, Events, Inventory, Squad, Summon | Owner request and expanded-navigation selection, 2026-10-04. Supersedes earlier navigation limits. Keep actual saved starter, seven stats, currency and canonical dungeon names. Squad/Summon remain coming-soon previews; no invented transactions, slots or progress. Colored category rail selects one activity group; stable character-tab updates and immersive combat remain. [Menus](menus-and-inventory.md) |
| D-031 | Black/white neutral primary UI, element-associated accents, larger banner-ready buttons; integrate supplied Flaming Depths and Oceanic Valley art | Owner request, 2026-10-04. Supersedes D-030's blue/gold/rainbow palette, not its layout/navigation. Preserve source bytes; reuse sprite/icon processing and show banners plus own-element recipe icons. Owner subsequently removed enemy/reward catalogs. Combat gate superseded by D-032. [Art intake](art-workflow.md#supplied-elemental-dungeon-packs), [UI rules](menus-and-inventory.md) |
| D-032 | First-pass leveling consumes Prismatica plus smaller own-element material quantities; enable evolution without creatures temporarily; implement the three starter material dungeons before enabling upgrades | Owner answers, 2026-10-04. Supersedes preview-only transaction gates. Editable costs/drop tables are initial tuning defaults, not production balance. Lv.0 preserves the existing base kit; caps/growth/level preservation stay unchanged. No free inventory; first account Fracture grants 10 Null-Prismatica once. Other seven dungeons and both infusion modes remain gated. [Progression](units-and-progression.md), [dungeons](gameplay-and-elements.md), [save contract](technical-architecture.md#persistence-contract) |
| D-033 | Expand starter progression to six forms and integrate all supplied post-base art across screens | Owner chose all six forms, Epic+Legendary final recipe, cap105 and 4800 Prismatica, 2026-10-04. Evo5->6 at Lv90 preserves level, adds 10% base, costs 25 Crests/10 Hearts. Omnic use remains open. Supersedes D-027/D-028 five-form limit, not their earlier growth/cap/recipe rules. Existing save IDs/schema unchanged. Tizu/Flora icon prompts added, not generated assets. [Art](art-workflow.md#supplied-starter-evolution-portraits), [progression](units-and-progression.md) |
| D-034 | Raise elemental dungeon maximum enemy level to 120, preserving Stage45-50 plateau and all materials | Owner request, 2026-10-04, following Lv105 character cap. Supersedes D-026's maximum100 only: start10, 50 stages, reach120 linearly at45. Existing level-derived enemy stats increase; drops, rarity gates, quantities, currencies, upgrade costs and Adventure/infusion rules unchanged. [Dungeon curve](gameplay-and-elements.md#material-dungeon-stages) |
| D-035 | Preserve fractional 1% level / 10% evolution growth game-wide | Owner consistency request, 2026-10-04. Corrects integer rounding in resolved stats and flat shield/heal potency. All seven stats retain fractions; zero bases remain zero. Shared display formatting does not alter combat precision. Existing outcome rounding, costs, caps and saves unchanged. [Growth rules](units-and-progression.md) |
| D-036 | Enable the remaining seven elemental material dungeons before art arrives | Owner request, 2026-10-04. All ten use shared 50-stage/Lv10-120 encounters, own-element rewards and independent saved unlocks. Seven use their existing eight-enemy prompt lineups, neutral shapes/arenas, no borrowed art or nonexistent asset requests. Supersedes D-032's seven-dungeon gate; infusion modes/captures remain deferred. [Dungeon implementation](gameplay-and-elements.md) |
| D-037 | Materials-only Inventory; per-character Master Artifact and eight artifact slots | Owner clarification, 2026-10-04. Character > Artifacts / Equipment owns nine slots; equipped artifacts buff that character's stats. Supersedes shared global/character inventory preview and current "master relic" terminology. Acquisition, equip rules, bonus amounts/stacking remain undefined; empty slots grant no bonuses. [Equipment](menus-and-inventory.md#equipment-implementation-requirements) |
| D-038 | Auto-end exhausted player turns, stronger selected-enemy glow, characters left/enemies right | Owner request, 2026-10-04. All living non-recovering allies spending their action triggers one enemy phase; support/Defense count. Manual end/clear-stage advancement and ultimate recovery remain. Per-asset image-only mirroring applies in battle/menus; frontal art remains frontal. Source PNGs unchanged. [Combat](free-battle.md), [facing](art-workflow.md#unit-facing) |
| D-039 | Ornate directional hold guide and transparent battle labels | Owner request, 2026-10-04. Four visible arrow arms, selected/locked feedback, actual gauge costs and viewport-contained compass. Field text uses faint blurred black shadows instead of solid boxes; HUD/action backgrounds reduced. Inputs, availability, turn/reward rules unchanged. [Battle UI](free-battle.md) |
| D-040 | Enemy labels limited to name/HP/Defense; luminous combat numbers and slow idle pulse | Owner request, 2026-10-04. Hide enemy level/other stat/status labels without changing mechanics. Numbers use brighter color/glow and gentle 850ms pop/rise. Living allies/enemies pulse 2.5% over five seconds; fallen/reduced-motion units stay still. Attack/facing wrappers remain independent. [Battle UI](free-battle.md) |
| D-041 | Synchronize visible HP/damage numbers to impact and smoothly drain health bars | Owner request, 2026-10-04. Pre-action visual ledger updates at each attack impact, all multi-target hits together, burn/heal at event start. HP text immediate, bar easing420ms. Resolved combat/rewards still commit before presentation; reduced motion shows final values immediately. [Timing](free-battle.md#impact-and-health-bar-timing) |
| D-042 | Shared character role medals beside names | Owner request, 2026-10-04. Infernis Attacker, Tizu Tank, Flora Healer/Support based on existing kits. Starter metadata and shared decorative medal/text renderer keep selection, menus and allied battle labels consistent; no bonuses or enemy labels added. [Menus](menus-and-inventory.md) |
| D-043 | Integrate supplied Tizu/Flora ability icons through shared mappings | Owner supplied ten PNGs, 2026-10-04. Preserve originals, export transparent 256px icons, wire Passive/Normal/Skill1/Skill2/Last Flare across existing menus, controls and gesture guide. Defense remains text-only; no combat changes. [Art workflow](art-workflow.md) |
| D-044 | Categorize Character details in a compact responsive workspace | Owner request, 2026-10-04. Group nine destinations; widen details with stat categories, two-column combat cards and benefits beside costs. Retain all values, eligibility, silhouette, identity and save behavior. Remove redundant independent-upgrade placeholders but retain explicit unavailable states. Character-only styles, no clipping/nested scroll. [Layout](menus-and-inventory.md#character-screen-organization) |
| D-045 | Celebrate saved character level/evolution upgrades on the owned portrait | Owner request, 2026-10-04. Distinct elemental pulse/reveal with rings, sparks and destination label after successful persistence only. Nonblocking, repeat-safe and temporary; reduced motion static. Preserve silhouette secrecy, facing and persistent success feedback including final caps. [Character UI](menus-and-inventory.md#character-screen-organization) |
| D-046 | Black activity loading curtain and gated fight entrances | Owner request, 2026-10-04. Brief cover/decode/reveal with bottom-right Loading! preparation bar. New fights/waves/stages/replays slide units in from viewport edges before input unlocks; no turn advancement. Single-flight transitions, explicit load errors and cleanup; reduced motion static. [Battle entrance](free-battle.md#activity-loading-and-encounter-entrance) |
| D-047 | Hide Home abilities and pulse character artwork across screens | Owner request, 2026-10-04. Remove passive summary/combat shortcuts from Home, retain full kit in Character/battle. Shared menu portrait wrapper pulses size 2.5% over5s; battle already uses equivalent breathing. Keep facing/celebration transforms independent, sizing and silhouette intact; reduced motion disables idle. [Menus](menus-and-inventory.md) |
| D-048 | Epic Heaven/Abyss evolving slime art and specialty material direction | Owner request, 2026-10-04. Six forms per mode; detailed threatening thorn regalia in white/black/red/gold versus black/white/purple/pink. Three distinct materials for associated-element weapons, evolution and leveling throughout Evo5/6 (owner clarification). Both modes also offer any-element Epic+ drops. Stage bands proposed; runtime modes/recipes unchanged. [Packs](../Art/creatures/gamemodes/README.md) |
| D-049 | Allied field readouts limited to HP, Defense and Elemental Gauge | Owner request, 2026-10-04. Remove attack/crit/elemental/shield/status text beside characters throughout battle, including impact updates. Preserve identity, full menu stats, mechanics, action feedback and log. [Readouts](free-battle.md) |

D-003 records existing guidance, not approval of generated assets or gameplay rules.

## Open decisions

| ID | Question | Affected documents |
| --- | --- | --- |
| O-015 | Which D-302 roster mechanics/numbers should be accepted or amended, especially flagged resurrection, turn/recovery, routing and kit transformations? Approve stat-bundle replacement/scaling and choose active-run compatibility before implementation; Master upgrades remain excluded unless separately requested. | [Full Conduit review roster](conduit-redesign.md), [ordinary rules](conduits.md), [upgrades](conduit-upgrades.md), [Masters](master-conduits.md). |
| O-001 | Resolved for the prototype by D-004; native/mobile-store targets remain open | [Architecture](technical-architecture.md), [development](development-guide.md) |
| O-002 | Offline prototype, online-first, or offline prototype with later online production? | [Architecture](technical-architecture.md), [economy](summoning-and-economy.md) |
| O-003 | Adventure rules resolved by D-011/D-012/D-013/D-022; production squads/advanced controls remain open | [Combat](combat.md), [units](units-and-progression.md) |
| O-004 | Prototype stats/formulas specified in Adventure; elemental advantage and production balance remain open | [Combat](combat.md), [content](content-guide.md) |
| O-005 | How do rarity, level, evolution, and duplicates work? | [Units](units-and-progression.md), [economy](summoning-and-economy.md) |
| O-006 | What summon rates, guarantees, pity, and currency rules are desired? | [Economy](summoning-and-economy.md) |
| O-007 | Is monetization planned, and for which markets/audiences? | [Economy](summoning-and-economy.md), [architecture](technical-architecture.md) |
| O-008 | Opening-screen scope resolved by D-005; story and battle slice remain open | [Vision](game-vision.md), [roadmap](roadmap.md) |
| O-009 | What runtime art formats, dimensions, animations, and reference assets are approved? | [Art](art-workflow.md) |
| O-010 | What device budgets, accessibility, and localization requirements apply? | [Vision](game-vision.md), [development](development-guide.md) |
| O-011 | Are unique artifacts distinct by instance or definition, and can characters share items? | [Equipment](menus-and-inventory.md#equipment-implementation-requirements) |
| O-012 | Prototype abilities/Last Flare names implemented; upgrade costs/caps and starting currency balances remain open | [Units](units-and-progression.md), [economy](summoning-and-economy.md) |
| O-013 | Production dungeon balance and future farm definitions/economy | Captures/progression/team rules resolved in D-065/066; creature consumption in D-068. [Remaining gates](dungeons-and-captures.md#decisions-needed-before-implementation) |
| O-014 | Which banners acquire the four new6-star flagship Element-Bearers, and when should the seven playable kits/pools be integrated? | D-094 confirms identities/stars/roles and future Standard placement for Bruno/Elise/Atmoso only. Art titles/ability symbols are proposals; no live pool change. [Flagship boundary](../Art/characters/Flagship%20Characters.md#not-implemented-or-approved-here) |

## Decision record template

```text
ID and title:
Status: proposed / accepted / superseded
Date:
Decision owner:
Context:
Options considered:
Selected rule:
Reason:
Consequences and trade-offs:
Affected documents/code/tests:
Supersedes / superseded by:
```

Keep accepted records when direction changes; mark them superseded and link the
replacement. Promote an open question only after the owner approves an answer.
Create a separate detailed decision document only when the rationale outgrows
this log, then link it from here and the index.
