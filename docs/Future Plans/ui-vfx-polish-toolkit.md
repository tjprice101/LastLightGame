# UI and VFX visual overhaul (filed 2026-11-20)

**Status:** Phase 1 (shader foundation and battle) approved 2026-11-23 (D-494)
and released 2026-11-23. Phases 2 (summons) and 3 (menus) approved 2026-11-24
(D-495, plan in §9); step S1 implemented, unreleased. Living scenes framework
approved 2026-11-24 (D-496, §10); **complete menu rebuild approved 2026-11-24
(D-497, §11), which sets the current step order.** Sound remains proposed, not approved.

**Timing:** pick up **after** the current Battle Flurry work: B3c, B4, B5, the
single enemy retune and that release (D-493).

Filing is not approval to add dependencies or spend money.

## 1. Owner direction (2026-11-20)

**Goal.** Make battles, effects, summons and menus look exciting and visually
stunning, like top gacha games (reference: Duet Night Abyss):
- bright glow and bloom at the screen edges on big moments;
- flashes and shine around newly acquired items;
- stylized, consistently formatted menus on dynamic, luxurious backgrounds.

Characters stay static cel cutouts. Animating the characters themselves is
**not** a goal.

**Visual inspirations.** Inspiration only; never copy either game's assets,
sprites or exact look.
- **Terraria Calamity mod (visuals):** bright, saturated additive bloom;
  layered glowing trails and beams; screen-wide shader moments; readable attack
  wind-ups.
- **Brave Frontier (game style):** battle rhythm and hit counters, drop pour,
  burst cut-ins, gacha menu flow.

**Identity.** Original Last Light look: Jewel & Gold (D-461), the six elements,
Lora and Cinzel type tokens.

**Decisions.**
- **Shaders:** original GLSL written for Last Light. MagnumOpus shader code is
  **not** ported (owner: some of it was poorly done).
- **Shader model:** the owner suggested Fable for shader authoring, if it gives
  the most stunning results. Recommend it at the start of that work, with its
  cost; routine wiring and UI can run on Opus or Sonnet.
- **Textures:** the owner's MagnumOpus textures stay approved for reuse (D-482),
  without MagnumOpus motifs.

## 2. Approach

- **No engine change.** Phaser 3 (WebGL battle and spectacle layer) plus the
  HTML menus can do all of it.
- **Live-first.** Build in the real game, screen by screen. No demo pages.
- **Reuse foundations:** `reward-screen.ts`, `summon-presentation.ts`,
  `conduit-presentation.ts`, `luster.ts`, `src/vfx/spectacle-scene.ts`,
  `tools/intake_vfx_library.py`.
- **Effect contract:** finite, pointer-transparent, disposable; a static version
  under Reduce motion; Skip and focus preserved.
- **Validation:** judge motion over time with
  `tools/capture_frames.mjs --stream`, not a still frame.

## 3. Phases

1. **Battle effects**
   - Original shaders: screen-edge light bursts, bloom, radial blur and god rays
     on Convergent Light, a chromatic flash on critical hits, per-element
     distortion (Infernic heat, Oceanic ripple, and so on).
   - Richer layered effects for Normal Attacks, Skill 1, Skill 2, Convergent
     Light, critical hits and Conduit triggers, using the noise and gradient
     textures.
   - Motion that makes static cutouts feel alive: lunges, squash and stretch,
     white hit-flashes, afterimages, recoil, camera punch and shake, hit-stop.
2. **Summons**
   - A full-screen WebGL sequence with the same shaders: portal charge, light
     shafts, rarity escalation, burst, card reveal with a shine sweep.
   - Result cards choreographed in HTML.
3. **Menus**
   - A rigorous live redesign pass, screen by screen.
   - Edge glows, shine sweeps, jewel panels, animated gold frames, luxurious
     moving backgrounds, smooth consistent transitions.
4. **Sound** (alongside phases 1-3): impact, whoosh and summon rise sounds.

## 4. Recommended stack

| Area | Tool | Cost |
|---|---|---|
| Battle and summon effects | Phaser 3: built-in FX, particle emitters, custom GLSL shaders | Free; already a dependency |
| Effect textures | Owner's MagnumOpus textures; glow shapes generated in code | Free |
| Menu styling | Modern CSS | Free |
| Menu and summon choreography | GSAP | Free; new dependency, needs owner approval |
| Authored UI set pieces (optional) | Rive free tier | Free; new dependency, needs owner approval |
| High-end fire, smoke and energy art (optional) | JangaFX EmberGen | Paid; only if code-built effects look thin |

## 5. Materials: MagnumOpus library (audited 2026-11-20)

`tools/intake_vfx_library.py` has installed 121 textures so far. Still unused:
- **VFX Asset Library (about 186 PNGs):** 19 noise textures (distortion,
  flowing energy, dissolves), 12 colour gradients (palette ramps for
  per-element tinting), plus more beams, trails, impacts and glows.
- **Theme Specific (104 PNGs):** usable after removing MagnumOpus motifs (music
  notes, clefs, the eye, laurels, music waves).
- **Shaders (about 327 HLSL files):** not ported (see Decisions).

## 6. Tool catalog

### Free

| Tool | What it gives Last Light | Notes |
|---|---|---|
| Phaser 3 built-in FX (3.60+) | Glow, bloom, shine, vignette, barrel and gradient effects; particle emitters | Already a dependency. |
| Custom GLSL shaders in Phaser | Any screen or object effect | Written for Last Light. |
| Modern CSS | Edge glows (inset shadows and radial gradients with `mix-blend-mode: plus-lighter`), shine sweeps, frosted panels (`backdrop-filter`), animated gradient frames (`@property`), parallax layers | No dependency. The B3b bonus-tag sheen is a small example. Respects `html[data-motion="reduced"]`. |
| Web Animations API | Scripted menu timelines without a library | Built into browsers. |
| GSAP | Standard animation timelines: staggered reveals, count-ups, eased choreography | Free, including its former paid plugins. |
| Rive runtime + free editor tier | Designed, interactive UI animations | Open-source runtime; animations are made in the Rive editor, which needs a person. |
| Lottie (lottie-web) | Plays vector animations exported from other tools | Free player; authoring usually needs a paid tool. |
| Effekseer | Particle VFX editor with a WebGL runtime | Free, open source; needs a person in the editor. |
| tsParticles | Particles for menu backgrounds | Free (MIT); only if CSS and Phaser fall short. |
| Kenney particle and VFX packs | Starter glow, spark and smoke textures | CC0; neutral shapes, tint per element. |

### Paid (reference only; each needs explicit owner approval)

Prices change; check each vendor's current page before deciding. Figures are
approximate (2026-11-20 search).

| Tool | What it is | Approximate cost | Fit for this goal |
|---|---|---|---|
| JangaFX EmberGen | Fire, smoke, lightning and energy simulation exported as flipbook sprite sheets | About $300 first year (Indie, under $1M revenue); optional maintenance about $180/year; licence kept | Optional. Needs a person in the editor (guided settings possible); Claude cannot reliably operate it. |
| Rive paid tiers | More editor features and seats | From about $9 per seat per month | Not recommended now; code covers it. |
| Spine | 2D skeletal animation for characters and reveals; official Phaser runtime | One-time licence (Essential about $69, Professional about $299) | Not recommended: characters stay static; needs layered character art. |
| Live2D Cubism | Animated, breathing character portraits | Free edition with limits; paid PRO | Not recommended for the same reason. |
| Adobe After Effects + Lottie | Classic web UI motion authoring | Subscription | Not needed. |
| VFX texture and UI packs | Ready-made textures | Varies | Optional; licence must allow web games; neutral shapes only. |
| TexturePacker | Sprite sheet packing | Free basic mode; paid Pro | Optional. |

## 7. Restart gate

After the D-493 release: an owner-approved scope in a fresh session in Plan
mode. That session confirms:
- which phase and screen go first;
- the model (Fable for shader authoring, if chosen);
- any new dependencies (GSAP, Rive);
- any paid tools.

## 8. Phase 1 plan (approved 2026-11-23, D-494)

Owner answers: shader foundation and battle first; Fable writes shaders only;
no GSAP yet; the Spectacle steps 2-7 feel review is folded in; no paid tools.

| Step | Model | Work | Status |
|---|---|---|---|
| 1 | Sonnet | Baseline captures of every tier; owner feel review and `?spectacle-stats` check of the hosted build | Captures done 2026-11-23; owner review pending |
| 2 | Fable | Shader kit: bloom, edge bloom, god rays, critical ring, six element veils; safety guards; tests | Implemented 2026-11-23, unreleased |
| 3 | Opus | Wire overlays into the tiers: Skill 1 veil, Skill 2 soft edge bloom and veils, Convergent Light god rays and edge bloom by tier, critical ring, Conduit callout pulse, boss special edge bloom | Implemented 2026-11-23, unreleased |
| 4 | Sonnet | Tune intensity per element; apply the feel review items; phone portrait and low quality | Not started |
| 5 | Sonnet | Docs, commit, push both branches, hosted check (client only) | Not started |

Details: [combat spec](../combat.md#battle-spectacle-shader-kit-d-494-overhaul-phase-1).
Limit: shaders add light over the DOM cutouts; they cannot warp them.

## 9. Phases 2 and 3 plan (approved 2026-11-24, D-495)

Owner answers: both phases planned in full, summons first; the WebGL sequence
replaces the DOM cinematic for summons; a test-only capture harness; Fable for
new GLSL only; non-blocking menu arrival (refines D-406); a shader backdrop;
no GSAP; most-used menus first; no paid tools; sound out of scope.

**Phase 2: Summons**

| Step | Model | Work | Status |
|---|---|---|---|
| S1 | Opus | Share the spectacle runtime outside battle: `src/vfx/spectacle-runtime.ts` owner claiming, a UI clock (no battle speed), a full-screen frame, layering above the sequence backdrop; DOM cinematic fallback | Implemented 2026-11-24, unreleased |
| S2 | Fable | Summon GLSL: `portal` vortex and `shockwave` ring in the kit; tier palettes from existing tokens | Not started |
| S3 | Opus | `summon-sequence.ts` and `summon-cinematic.ts`: charge, escalation, burst, then the revealed dialog; skip, inert, Reduce motion, fallback | Not started |
| S4 | Sonnet | Result cards in the dialog: card rise and flip in the wave, element edge glow and shine on 5★, 6★ and bonus cards | Not started |
| S5 | Sonnet | `tools/capture_summon.mjs` with fixture receipts (dev server only) | Not started |
| S6 | Sonnet | Tune, docs, commit, push both branches, hosted check (client only) | Not started |

**Phase 3: Menus**

| Step | Model | Work | Status |
|---|---|---|---|
| M1 | Opus | Foundation: semantic tokens, `src/styles/luxury.css` (jewel panel, gold frame, edge glow, shine), `src/presentation/arrival.ts` | Not started |
| M2 | Fable + Opus | Shader backdrop replacing `backdrop.ts`; per-screen palettes; sleeps in battle and when hidden; 30 fps; CSS fallback (release) | Not started |
| M3 | Sonnet | Home and dock | Not started |
| M4 | Sonnet | Summon hub and banner showcase (release) | Not started |
| M5 | Sonnet | Team, character, squad, Conduits | Not started |
| M6 | Sonnet | Play: activities, events, Calamity, Rose (release) | Not started |
| M7 | Sonnet | Inventory, Stores, Collections | Not started |
| M8 | Sonnet | Profile, Social, Settings, dialogs, receipts | Not started |
| M9 | Sonnet | Performance, proven-dead CSS cleanup, full validation (release) | Not started |

Limits: shaders add light only and cannot draw over the top-layer reward
dialog; the backdrop sleeps while a summon or battle owns the spectacle layer.
Moon/Sunshade stay inactive; Story stays paused.

## 10. Living scenes framework (approved 2026-11-24, D-496)

The owner's other game, Magnum Opus REBORN, is the visual target. A read-only
audit (2026-11-24) found five parts, all small:

1. **Living scenes:** one full-screen shader per context, built as a shared
   library plus a scene plus a shared finish (vignette, soft tonemap, grain).
   Particles, mist and rays are drawn in the shader. No image art.
2. **One palette per context:** three colours (deep, mid, accent) feed the
   scene and the interface accent, which fades over 600 ms.
3. **One glass surface:** translucent dark gradient, warm gold hairline,
   14px blur, inner top highlight. Nested tiles use inset hairlines. State
   drives glow (actionable, selected, locked).
4. **The world reacts:** each action layers a ring, a burst, a number and a
   decaying pulse through the scene.
5. **Slow ambient motion** on focal objects; a short fade-and-rise on arrival.

Owner answers: framework first, summons after; glass replaces solid jewel
surfaces (amends D-461); battles keep painted arenas plus a live atmosphere;
REBORN's structure with scenes written new for Last Light. Kept: Lora/Cinzel,
gold frames, element accents, neutral text, Reduce motion, WebGL 1, no GSAP.

| Step | Model | Work | Status |
|---|---|---|---|
| R0 | Fable | Reference captures of REBORN | Done 2026-11-24 |
| R1 | Fable | `src/scene/`: shader library, ten scenes, engine, backdrop replaced, tests, `tools/capture_scenes.mjs` | Implemented 2026-11-24, unreleased |
| R2 | Opus | Interface accent channel (`@property`, 600 ms), frame-time check | Becomes K1 (section 11) |
| R3 | Opus | Glass tokens, shell and dialogs, arrival, action feedback with `kick` | Becomes K2 to K4 in `src/ui-kit/` (section 11) |
| R4 | Opus | Battle atmosphere layer over the arena art; hit pulse by tier (release) | Implemented 2026-12-02 (D-504): hit-reactive only (owner kept the N10 clean arena); one arena pulse per damaging hit, sized by tier, in the shader kit. Opus wrote the GLSL |
| R5 | Fable, then Opus and Sonnet | Summons S2 to S6 (section 9), over the astral scene | Not started; after R4 |
| R6 | Sonnet | Per-screen passes (former M3 to M8), most-used first | Becomes G1 to G5 (section 11) |
| R7 | Sonnet | Performance, dead CSS cleanup, full validation | Becomes K-final (section 11) |

This replaces Phase 3 steps M1 and M2 in section 9 (R1 to R3 cover them) and
moves the summon steps after R4. Scene details:
[menus spec](../menus-and-inventory.md#living-scene-backdrop-d-496-2026-11-24).

## 11. Complete menu rebuild (approved 2026-11-24, D-497)

**Look and remaining steps superseded by section 12 (D-498, 2026-11-24).** K0 to
K4, Release 1, G1a and G1b happened as recorded below; G1c to G5 and K-final are
replaced by N1 to N10. The isolation rule, `migratedPages` and `html.ts` carry over.

**Why:** an audit of both games (2026-11-24) found that REBORN looks clean
because it is small and strict (about 1,900 lines: one glass panel, one
accent, one screen template). Last Light's menus are ten theme layers that
override each other: 16,687 lines of CSS in 89 files, 6,819 `!important`,
1,144 `:not(#_)` guards, four dialog families and three button systems. The
R1 scene is also hidden on every signed-in menu by the opaque shell
background in `src/presentation/menu-reference.css`.

**Owner decisions (D-497):** clean rebuild on one new design system, with old
stylesheets deleted as screens move over; layouts redesigned too; menus
before battle atmosphere and summons; staged releases; feedback only on
saved success (no burst on every click); header and dock collapse toggles
removed; menus follow the device's reduce-motion setting as well as the
in-game one.

### Isolation rule

Cascade layers cannot protect new styles from legacy `!important`, so new
markup never uses a legacy class name.

- New root `.lk-shell` replaces `.shell.sanctuary-shell` in `frame()`
  (`src/main.ts`). All new markup uses the `lk-` prefix. Kit CSS is
  unlayered, with no `!important` and no `:not(#_)`.
- A screen that has not been rebuilt renders inside a legacy host,
  `<div class="shell sanctuary-shell lk-legacy">`, so its old CSS still
  matches. A `migratedPages` set in `renderMenu()` picks the wrapper.
- Header and dock are re-emitted as `lk-topbar` and `lk-dock`, keeping every
  `data-page`, `data-menu-back`, `#open-settings`, `#sanctuary-help` and
  balance id. The dock keeps its six destinations.
- Kit imports go after the last legacy import. Legacy import lines keep their
  place and order until their files are deleted (tests pin the order).

### The kit: `src/ui-kit/`

| File | Contents |
|---|---|
| `kit.css` | Glass panel, card and its states, stat, screen head, grid, divider, filigree |
| `controls.css` | Buttons, icon button, chip, segmented control, bar, input, select |
| `shell.css` | Shell, top bar, dock, stage |
| `overlay.css` | Dialog, drawer, toast, tooltip |
| `motion.css` | Arrival and feedback keyframes; the one reduced-motion block |
| `legacy-host.css` | Temporary bridge; deleted in K-final |
| `html.ts` | String helpers: `screen`, `panel`, `card`, `grid`, `statRow`, `stat`, `button`, `iconButton`, `segmented`, `chip`, `bar`, `divider`, `dialogFrame` |
| `motion.ts` | `motionAllowed()`: in-game setting or device setting; writes `html[data-motion-effective]` |
| `accent.ts` | Interface accent channel fed by the scene palette |
| `fx.ts` | `actionFx` (ring, sparks, exact number, scene `kick`) and `countUp` |

Tokens stay in `src/interface.css`. Every rebuilt screen uses one template:
Cinzel title, one flavour line, actions top right, a stat row, then card
grids with element accents, a glow on actionable items and dimmed locked
items. Blur is used on the top bar, dock, panels and dialogs only.

### Steps

| Step | Was | Model | Work | Status |
|---|---|---|---|---|
| K0 | none | Sonnet | This section, D-497, handoff | Done 2026-11-24 |
| K1 | R2 | Opus | Glass and accent tokens, `@property` accent, `accent.ts`, `motion.ts`, `accentFor` | Implemented 2026-11-24, unreleased |
| K2 | R3 | Opus | Kit CSS and `html.ts`; kit contract test; legacy `!important` ratchet test | Implemented 2026-11-24, unreleased |
| K3 | R3 | Opus | Shell swap, scene visible behind menus, glass bridge for legacy interiors, compact mode, collapse toggles removed, click burst and pop entrances removed, CSS arrival, `fx.ts` with `kick` | Implemented 2026-11-24, unreleased. Old screens keep their own entrances until rebuilt; frame time not measured |
| K4 | R3 | Sonnet | One dialog, drawer and toast frame | Implemented 2026-11-24 (`overlay.css`; toast on the same glass tokens); not checked in a browser |
| Release 1 | | Sonnet | Scene, glass and new shell on every screen (also ships S1 and R1) | Released 2026-11-24 (`7929ae7e`, hosted build verified by `version.json`) |
| G1 | R6 | Opus | Home and Play (one activity group at a time). Sub-steps: G1a migration switch and Home; G1b Play three-zone frame with Training, Dungeons, Infusion, Currency; G1c Machines, Oblivion, War; G1d Story; G1e Events, Calamity, cleanup. Release 2 | In progress: G1a (Home) and G1b (Play frame, Training, Dungeons, Infusion, Currency) implemented 2026-11-24, unreleased |
| G2 | R6 | Opus | Team hub, Element-Bearer detail and upgrade, squad, loadouts, Conduits, captured Devourers. Release 3 | Not started |
| G3 | R6 | Sonnet | Summon hub (not the sequence) and Inventory. Release 4 | Not started |
| G4 | R6 | Sonnet | Stores, Conduit Store and Upgrade, Collections, Glossary, Codex | Not started |
| G5 | R6 | Sonnet | Profile, Social, Settings, opening screens. Release 5 with G4 | Not started |
| K-final | R7 | Sonnet | Delete the remaining legacy layers, performance pass. Release 6 | Not started |
| then | R4, R5 | Opus; Fable for GLSL | Battle atmosphere, then summons S2 to S6 | R4 implemented 2026-12-02 (D-504); R5 not started |

Each group deletes its own stylesheets and luster helpers after a class-name
search confirms nothing else uses them, and updates the tests that read CSS
text in the same commit. Per-screen intents come from the committed sections
7.1 to 7.20 of the [audit plan](living-world-ui-audit-plan.md).

**Validation per step:** `npx tsc --noEmit`; `npx vitest run src/ui-kit src/scene`
plus the navigation and settings tests; `tools/capture_scenes.mjs --ui` (also
`--reduced`, `--low`) to see the scene behind signed-in menus;
`tools/capture_frames.mjs` to confirm arrival settles under 250 ms with input
live at once. Full `npm test` and build before each release. The owner's feel
review of the hosted game gates the next group.

**Open:** blur and accent-fade cost is unmeasured (K3 measures it; no blur is
the fallback); no phone or low-end GPU check; the 960px minimum width
(D-463) and a graphics-quality option remain owner decisions.

## 12. Complete UI rework: Radiance (approved 2026-11-24, D-498)

### Context

The owner rejected the whole current UI, including the D-497 kit screens (Home G1a,
Play G1b): "convoluted, the colors are weird, the designs are bland and lacking".
The target is Magnum Opus REBORN. The kit was built from a wrong summary of REBORN
("dark, restrained, gold hairlines"). A full read of REBORN's code shows what it
actually does, and where Last Light differs:

| REBORN (measured) | Last Light today |
|---|---|
| Whole UI recolours to the context accent over 600 ms; gold is only the fallback | Selection and buttons always gold; accent barely used |
| Backgrounds are the main colour: 16 lit, saturated, animated scenes; one per context; 1.4 s crossfade; brighter on the hub | 10 dim scenes at intensity .12, three-colour only, mostly hidden under panels |
| Glass is see-through (55-72% opaque, blur 14px) so the scene tints every panel | Glass is darker (56-70%) and panels cover almost the whole screen |
| Buttons are solid bright gradient pills with dark text; hover lifts and grows the glow; press drops to .98 in 150 ms | Only the primary is filled; secondary buttons are dark tiles |
| Glow is the "you can act" signal (cards, selected rows, headings) | Hairline borders carry state |
| Key action: ring + spark burst + rising number + scene pulse (+ shake on big hits) from a 2D overlay canvas | `actionFx` exists (`src/ui-kit/fx.ts`) but nothing calls it |
| Every screen: title + one flavour line + one action group + ONE scrolling body; every card the same anatomy (glyph, name, one stat line, one button); about 6 elements per view | Rail + picker + tabs + two panels; nested scroll areas; long text on screen |
| Fixed viewport (`position: fixed; inset: 0`), one scroll body, `scrollbar-gutter: stable`, slim themed scrollbar | Mixed: several scrollers per screen, five scrollbar styles, 960px min-width |
| Left rail (232px, icons-only when narrow) + top bar | Top bar + bottom dock |

Owner decisions (2026-11-24):
- Everything is in scope: all menus, dialogs, opening screens and the battle UI.
- The live game keeps its current screens until the rework is ready (no release
  until the owner approves).
- Loved in REBORN: click animations, simple screens, dynamic changing backgrounds,
  everything fits, scrolling is smooth where needed.
- Colour: the UI recolours by context (leader's element on Home, the activity's
  element in Play, the banner in Summon ...); gold only as small trim.
- Navigation: left rail like REBORN; top bar keeps currencies and settings.
- Click effects: every button lifts/glows/presses; the full ring + sparks + scene
  pulse plays on important actions (Enter, Summon, Level up, Buy, Claim, Equip,
  battle actions). Tabs, Back and filters stay quiet.

What carries over from G1a/G1b: the migration switch (`migratedPages`,
`src/main.ts`), the `lk-` isolation rule, `src/ui-kit/html.ts` helpers, the scene
engine (`src/scene/`), `play-screen.ts`/`home-screen.ts` data and hooks, the legacy
embed bridge, and the tests. What is replaced: every kit stylesheet's look, the
shell layout, the scene art direction, and each screen's layout.

### The new look ("Radiance") in one page

1. **Colour.** Tokens in `src/interface.css` gain `--accent`, `--accent-2`,
   `--accent-glow` (registered with `@property`, 600 ms fade; `--ui-accent`
   becomes an alias). `applyAccent` (`src/ui-kit/accent.ts`) sets all three from a
   context palette. Base surfaces move from navy/gold to a deep neutral ink that
   takes the scene's tint. Text: warm white primary, two dimmer steps. Gold
   (`--gild-*`) only for the wordmark, rarity and small trim. Green/red stay
   reserved for gain/loss (AGENTS rule kept). Element and rarity colours become
   brighter, more saturated values shared by scene palettes and UI.
2. **Backgrounds.** Scenes become the star: intensity raised (hub .45, others
   .25), panels cover less. `src/scene/scene-glsl.ts` gets a richer set
   (multi-hue allowed via a shared `hue()`), with more variety per context:
   one per element (6, reworked brighter), Home hub, Summon gate per banner,
   Story regions (6), Training field, Machines, Oblivion, War, Events (Rose),
   Shop, Collections, Social, Title. Scene follows the selected item inside a
   screen (choosing a dungeon or banner crossfades the scene and recolours the
   UI). WebGL 1 and the existing engine, crossfade, quality guard and
   reduced-motion still frame are kept. Battle: painted arena stays; a light
   atmosphere layer and the same accent drive the battle HUD.
3. **Surfaces.** One see-through glass panel (lighter than today), no nested
   panels. Cards are flat tinted tiles with an accent glow when actionable or
   selected, dimmed and desaturated when locked.
4. **Buttons.** `.lk-button` becomes a filled gradient pill in the accent
   (primary) or a soft glass pill (secondary); hover lifts 1px and grows the
   glow, press drops to scale .98 in 150 ms with a spring back. Same recipe for
   rail items, tabs, chips, picks. All at least 44px.
5. **Action effects.** New `src/ui-kit/fx-canvas.ts`: one pointer-transparent 2D
   canvas above the DOM with pooled `ring`, `burst` (sparks + small light motes),
   and `text` (exact rising number), additive blending, density lowered under
   load, nothing under Reduce motion (static confirmed highlight instead).
   `actionFx` (`src/ui-kit/fx.ts`) is rewritten on it and keeps `sceneKick`.
   Called only after a saved success (AGENTS rule kept) from the important
   actions listed above; entering a battle or screen plays it on press because
   nothing is saved.
6. **Simple screens.** One template enforced by `screen()` in `html.ts`: title,
   one flavour line, one action group, one scrolling body. Every card shares
   one anatomy: art or glyph, name, one stat line, one action. Rules text,
   drop tables and long descriptions move behind the existing Information
   dialogs and tooltips (exact numbers preserved there). Target: a screen's
   first view shows one decision and about 6-8 elements.
7. **Fit and scroll.** Shell is `position: fixed; inset: 0`: top bar (currencies,
   settings, help), left rail (six destinations, icons-only under 900px), one
   content area. Exactly one scroll body per screen (`scrollbar-gutter: stable`,
   one slim accent scrollbar, soft fade mask at the scroll edges); a side list
   may scroll only where a screen is a list + detail. The 960px `min-width` is
   removed; layouts collapse to one column instead.
8. **Motion.** Screen change: 280 ms rise (kept under 250 ms to first input,
   D-495). Accent fade 600 ms, scene crossfade 1.4 s, cards stagger in once per
   arrival, numbers count up to the exact value, idle shimmer on the wordmark
   and the primary action. All finite or ambient-slow; static under Reduce
   motion.
9. **Type.** Cinzel for titles and buttons (wide tracking), Lora for body
   (existing tokens; no font change proposed).

### Steps (branch `ui-vfx-shader-kit`; no release until the owner approves)

Each step is its own local commit with a handoff entry. Opus for layout/TS,
Fable for GLSL scenes only (cost flagged before each scene batch).

| Step | Work | Owner gate |
|---|---|---|
| **N0** | Docs: record the new decision (D-498) superseding the look rules of D-461, D-496 and D-497; amend AGENTS.md visual rules (list below); add section 12 to `docs/Future Plans/ui-vfx-polish-toolkit.md` (this plan) and mark section 11's G1c-G5 as replaced; no new competing document | |
| **N1** | Foundation: new tokens; rewrite `kit.css`, `controls.css`, `overlay.css`, `motion.css`; `fx-canvas.ts` + `actionFx`; `applyAccent` three-colour; scrollbar and edge-fade utility; update `kit.test.ts` rules that no longer hold (panel-only blur count, gold selection) | Implemented 2026-11-24, local commit. Root channels are `--ui-accent`, `--ui-accent-2`, `--ui-accent-glow` (registered); kit scope reads them as `--accent*`, because 205 legacy rules rely on `--accent` being unset at the root. Element colour retune moves to N3 with the scene palettes |
| **N2** | Shell: left rail + top bar, fixed viewport, single scroll body, remove 960px min-width; legacy screens keep rendering inside the legacy host under the new shell (bridge rules updated) | Implemented 2026-11-24, local commit. Rail 232px, icons only under 900px; wordmark moved to the rail; top bar wraps under 600px; Home/Play width rules follow the stage (container queries) |
| **N3a** | Scenes batch 1, first half (Fable): new brightness for every scene, one brighter element colour set shared with the interface, four-colour palettes, the new Home hub scene, the scene-follows-selection API (`createSceneContext().focus`), the low-end quality switch | Implemented 2026-11-24, local commit. Owner chose to split N3 so the element scenes are not drawn twice if look review 1 redirects |
| **N3b** | Scenes batch 1, second half (Fable; cost flagged before starting): redraw the six element scenes (ember, tide, gale, grove, stillness, rift) to the hub's standard | After look review 1 |
| **N4** | **Home**, rebuilt to the simple template on the new look | Implemented 2026-11-24, local commit: leader large on the scene with a glass name plate, Continue Story with the first `data-lk-fx` press effect, three tiles, Squad and Daily rewards; quick links removed. **Look review 1:** owner runs the branch locally (`npm run dev`) and approves or redirects the look before any other screen is built |
| **N5** | **Play**: one flow instead of rail + picker + tabs. Category cards, then the activity list, then one activity view with Enter; Story map, Machines, Oblivion, War, Events, Calamity all on the kit; scenes batch 2 (activities, Story regions) | Review 2 |
| **N6** | **Team**: roster grid, Element-Bearer detail (art forward, stats, kit behind tabs), level/evolve/ascend with action effects, squad, loadouts, Conduits, captured Devourers | Review 3 |
| **N7** | **Summon** hub and the reveal/receipt on the new look (the WebGL summon sequence S2-S6 stays a later plan); **Inventory, Stores, Conduit Store/Upgrade, Collections/Codex** | Review 4 |
| **N8a** | Dialog and toast foundation and every shared dialog (`game-dialog.ts`, `information.ts`, `selection-panel.ts`, `reward-screen.ts`, item details, Detailed Loot, Max Level, toasts) | Implemented 2026-11-26, local commit (D-502) |
| **N8b** | **Social/Profile page with Chat, Attendance & mail (one scrolling list, D-502), Settings and Help drawers, profile picture browser**, and Conduit Upgrade's list on the D-500 recipe | Implemented 2026-11-26, three local commits |
| **N8c** | **Title, sign-in, starter selection** (React components restyled with the same tokens/classes; the Title scene's faint orbit rings) | Implemented 2026-11-26, local, unreleased; also Player info and the Master Chest dialog (owner choice). Title accent starlight |
| **N9** | **Battle UI**: HUD, squad cards, skill fan, health/energy bars, enemy banner, combo/damage numbers, Haul, results and outcome word, battle menu, on the new tokens and accent; atmosphere layer; `reducedMotion()` unified with `motionAllowed()`. Mechanics, timing and `battle-flurry-overhaul.md` behaviour unchanged | Implemented 2026-12-01, local, unreleased: `ui-kit/screens/battle.css` (glass HUD, one dock, element-lit cards, drawn Health, wider fan, kit results and outcome word); battle and luster read `motionAllowed()` |
| **N10** | Delete all legacy CSS and helpers (`menu-reference*`, `bubble-ui`, `sanctuary-*`, `reference-layout`, `button-style`, `*-luster`, `legacy-host.css`, dead legacy battle CSS), performance pass (blur cost, low-end quality switch actually set), full test run and build | Implemented 2026-12-01 (local commits on `ui-vfx-shader-kit`, unreleased): part 1 (battle frame, size tiers, equip lag), N10a (preview retirement), Calamitic Ascension on the kit, N10b batch 1 (14 dead sheets), and S1-S5 of the plan below: kit base rules and `button-style` gone (S1), legacy feature rules into the kit with five sheets deleted (S2), the legacy battle sheets gone (S3), one low-quality switch set without a GPU and remembered after slow frames (S4), full verification (S5). Legacy budget 35 / 55 / 0 (was 59 / 886 / 88 before N10b). Left in legacy files: `bubble-ui.css` (scene-less fallback bubbles, click effects, cinematics), `style.css` reset plus a few live text rules, `interface.css` legacy base rules, per-module sheets. S6 released with D-503 (merge, push, hosted check; see the handoff) |

**N10 remaining work (plan, 2026-12-01; proposed, not owner-approved beyond
"finish N10, stop before release").** Done so far: see the handoff's top two
entries. Each session starts with `/clear`, reads the handoff top entry and
this block, and ends with tests, local commits and a handoff entry.

**Status 2026-12-01:** S1-S6 done. S1-S5 implemented; S6 on owner direction
"Finish N10 now" (D-503): merged to `main` and `overhaul/radiant-foundation`
and pushed (see the handoff top entry).

| Session | Work | Model | Why / cost |
|---|---|---|---|
| **S1: N10b part 2a, base rules** | Move the live global rules into the kit base (`ui-kit/kit.css`, `controls.css`, `dialog.css`), rewritten on tokens, without `!important` or `:not(#_)`: base type and headings (`reference-layout.css` `html body`, `#app :is(p, li ...)`, `#app :is(h1 ...)`, `dialog :is(button ...)`), inputs (`bubble-ui.css` search/text inputs), the disabled-button state and focus outline (`button-style.css`, `leader-theme.css`), the reset parts of `style.css` that still match (`*`, `body`, `button`, `[hidden]`, `#backdrop`, `#app`). Then delete `button-style.css`/`.ts` (and `installButtonStyle`), drop the dead parts of `style.css`, `bubble-ui.css`, `leader-theme.css` | **Opus**, Plan mode | Cascade order and specificity change when rules move; mistakes are silent. One long session |
| **S2: N10b part 2b, feature rules** | Move the remaining live feature rules: rates tables and Information topics (`reference-layout.css` -> `screens/summon.css`, `dialog.css`), the debug banner (`menu-workspace.css` -> `shell.css`, which already duplicates it), `numeric-layout.css` (glossary loot table), `neutral-theme.css` (`.character-idle`, role medal, mirrored images -> a kit file), the upgrade celebration rules in `character-screen.css` (-> a kit `screens/celebration.css`), `.ambient-bloom` from `leader-theme.css`. Move `bubble-ui.ts` pure helpers to `rarity-art.ts`; keep the backdrop bubbles only if the tour shows them under the living scene. Delete each emptied file; lower `legacy-budget.test.ts` | **Opus** | Same risk class as S1, smaller files |
| **S3: legacy battle sheets** | `battle-mono.css`, `battle-ui.css`, `bubble-battle.css`: move the few rules the Radiant battle uses (`.battle-screen` base, `body.bubble-battle` page lock, focus/disabled in battle) into `screens/battle.css`; delete the rest. Check Victory and Defeat on `battle-preview.html` too (the tour does not reach results) | **Opus** | Battle visuals are an acceptance bar; needs a results-screen check |
| **S4: N10c performance** | Low-quality fallbacks for the remaining `backdrop-filter`s (`overlay.css` backdrop, `status-toast.css`); set `data-scene-quality="low"` when WebGL is missing or software-rendered (`scene-backdrop.ts` early return); persist a slow-frame downgrade in localStorage under a new settings key; `vfx/spectacle-scene.ts` reads the same attribute. Measure frame time on Home and in a battle with blur on/off; record real numbers only. No new Settings option (owner decision) | **Sonnet** (Opus if the scene engine fights back) | Contained code; measurement is mechanical |
| **S5: N10d tests and full verification** | First check whether Rose tests still depend on today's date (the 2026-12-01 full run had no Rose failures); if so pin them with `vi.setSystemTime` before 2026-11-30 20:00 New York and add a "closed date refuses draws" case. Raise per-file `testTimeout` for the load-timeout set if that makes the full run pass. Full `tsc`, full `vitest`, `build`, the tour at both sizes, grep for `sanctuary-shell`, `lk-legacy`, `data-button-surface`, `menu-reference` | **Sonnet** | Mechanical; can share a session with S4 |
| **S6: Final review and release** | Owner reviews the finished UI in `npm run dev`. On approval: decision-log entry (preview retirement, N10), AGENTS.md wording ("legacy stylesheets only shrink", dock transition), merge `ui-vfx-shader-kit` to `main` and `overhaul/radiant-foundation`, push both, verify the hosted release. Client only, no deploy | **Sonnet** | Git and docs; outward-facing steps need owner approval. **Done 2026-12-01 (D-503)** |

Every S1-S3 change follows the batch 1 method: `node tools/legacy_css_tour.mjs
<before>` on the dev server, change, `node tools/legacy_css_tour.mjs <after>`,
`node tools/compare_stills.mjs <before> <after>`, review every diff image, and
check states the tour cannot reach (results, cut-ins, statuses, rewards, Max
Level, toasts) by hand or on `battle-preview.html`. Not in N10: deleting
`battle-view.ts`/`battle-client.ts` and their ~40 legacy tests (Radiant
legacy-code row in [README](README.md)).

**Pass 2 (D-499, owner direction at look review 1, 2026-11-24).** Home's
theming is approved; boxes, text and descriptions are rebuilt everywhere, and
the owner reviews once at the end instead of after each step.

| Step | Work | Status |
|---|---|---|
| **P1** | Kit: luminous frames for `.lk-panel`, `.lk-card`, tiles and `.lk-dialog` (notched corners via `clip-path`/mask, lit header strip with glyph, accent edge light travelling the border, hover light sweep; static under Reduce motion and on low quality); type scale and value styles (`lk-value`: large number, icon, small label); `panel()` gains a glyph; copy rules (short lines, rules behind Information) written into `docs/menus-and-inventory.md` | Implemented 2026-11-24, local commit |
| **P2** | Home on P1 with rewritten copy | Implemented 2026-11-24, local commit |
| **N5-N9** | As in the table above, built directly on P1 with rewritten copy; no review between steps | N5a implemented 2026-11-24, local commit: Play as one flow (overview cards, activity lists, one activity view), Machines, Oblivion, War, Events and every Calamity tab on the kit. N5b implemented 2026-11-24, local commit: the Story world map and region views on the kit. N6a implemented 2026-11-25, local commit: Team hub, Element-Bearer collection, Element-Bearer detail (figure, plate of exact values, tabs), squad formation and picker on the kit, with action effects on saved upgrades. N6b implemented 2026-11-25, local commit: the Element-Bearer Kit, Level and Evolve panels, the Conduit page, captured Elemental-Devourers (collection and copy) and Loadouts on the kit; Team has no legacy embed left. N7a implemented 2026-11-25, local commit: Summon and the Special Banner Archive on the kit (banner strip, art, Draw panel, pity, featured faces) and the summon receipt recoloured on the kit dialog frame. N7b implemented 2026-11-25, local commit: Inventory, the Shop (Material Exchange, Event Elemental-Devourers, Cosmetic Store, Conduit Store and Calamitic Conduits under one store strip) and Conduit Upgrade on the kit. N7c implemented 2026-11-25, local commit: Collections on the kit (four galleries, one recipe: labelled tools, results line, card grid, no pages) and, per D-500, the same recipe on the Team Conduit page and the Shop, Team detail sections that start at the top, the shared character sheet as a card grid, and banner art on Home's War and Events tiles. N7d implemented 2026-11-26, local commit: the Conduit screen redesign (Loadout on top with a selection panel, a strip of owned Conduits, Filter & sort sub-menu, equip sparkle) and labelled effect lines everywhere Conduit and Master effects show (D-501). N8a implemented 2026-11-26, local commit: the kit dialog anatomy (lit head, body, action row), confirmations, Information and topics, the selection panel, every reward receipt, item details, Detailed Loot, Max Level and the toast (D-502 split N8 in three). N8b implemented 2026-11-26, local commits: Social as a kit screen (profile card beside Player info / Friends, Chats sized to the stage), Attendance & mail with one scrolling Mailbox list, the picture browser on the Collections recipe, kit Settings and Help drawers (menu and battle), and Conduit Upgrade's owned list as one Collections grid with no pages. N8c implemented 2026-11-26, local, unreleased: the opening frame without masthead, the Title (wordmark, one flavour line, glass plate; starlight accent), the sign-in dialog, starter selection (art cards, the scene follows the pick), Player info and the Master Chest dialog on the kit; every legacy `ll-` stylesheet removed. N9 implemented 2026-12-01, local, unreleased: the battle on the kit (glass HUD and dock, element-lit squad cards with visible names and drawn Health, wider skill fan, kit results and outcome word, atmosphere layer, `motionAllowed()` unified). Next: Final review, then N10. Scenes batch 2 (new activity and Story region scenes, Fable) not started; activities use their element scene until then |
| **Final** | One owner review of the finished set, then N10 cleanup and the release | |

Per-screen rule for N4-N9: keep every `data-*` hook, id and handler contract the
inventory lists (Back snapshot in `menuSnapshot`/`backMenu`, `data-page`,
`#open-settings`, balance ids, stage selects, `data-radiant-*` ...); change
markup classes and layout only. Add each page to `migratedPages`; delete that
screen's legacy rules in the same commit and lower `legacy-budget.test.ts`.

### N7d: Conduit screen redesign (owner direction 2026-11-26)

Status: implemented 2026-11-26, local commit on `ui-vfx-shader-kit`,
unreleased (D-501; spec in `docs/menus-and-inventory.md`, N7d section).
Kept below as the brief it was built from. Next: Final review and N10 (N8a-N8c and N9 are implemented).

- **Owner direction (confirmed):** "All conduit descriptions need to be
  formatted more simplistically, and the equipping of conduits needs a little
  sparkle animation. ... you're trying to add too much information on the
  screen at once. Warframe has a little bar below the mod config that displays
  all of the mods in a carousel, maybe try something like that. Use all space
  provided to you on the screen without going off but feel free to layer
  things into sub-menus."
- **Descriptions (owner chose "Reformat, same rules"):** keep the exact rules
  text and present it as short labelled lines (one line per effect; condition
  as a small heading, e.g. "Always", "While Cover is active on an ally";
  numbers emphasised; Lore behind its disclosure). No rewording of
  mechanics. Applies everywhere Conduit and Master effects show (Conduit page,
  Details dialogs, Collections, Conduit Store, Upgrade). Prefer one shared
  formatter over per-Conduit edits; if a description cannot be split safely,
  show it unsplit rather than guess.
- **Layout (proposal shown to the owner):**
  - Top, full width: the Loadout. The Master card, all eight slots in one row
    with larger art, and a selection panel (chosen slot or Conduit: name,
    formatted effect, Equip / Upgrade / Remove / Move).
  - Bottom: a horizontal carousel strip of owned Conduits (art, name, level
    only; arrows plus scroll/drag; keyboard reachable). Selecting a card fills
    the selection panel; Equip there or drag to a slot.
  - Search beside the strip; Rarity, Status and Sort behind one "Filter &
    sort" sub-menu; Effects & rules and Configurations stay in the top bar.
  - Both bands sized to the stage: no page scroll at 1672x857 and 1280x720;
    portrait stacks naturally.
- **Equip sparkle:** a finite light burst on the receiving slot after the
  save succeeds, built on the shared foundations (`luster.ts`,
  `conduit-presentation.ts`); pointer-transparent, disposable, static glow
  under Reduce motion; never on failed or cancelled equips.
- **Keep:** every `data-loadout-*`, `data-conduit-slot`, `data-master-equipment`,
  drag/drop and Back-snapshot hook (or update tests deliberately); 44px
  targets; exact numbers; D-500 card anatomy for the strip cards.

### Rules to amend in N0 (owner direction overrides them)

- AGENTS.md "UI text neutral white/gray on jewel surfaces; gold is the frame/luster
  metal" (D-461) -> context accent drives the UI; gold is trim only.
- "Selection stays gold" (menus doc, `controls.css`) -> selection uses the accent.
- "Blur on panels only" and the one-template wording in toolkit section 11 ->
  replaced by the Radiance rules above.
- "Use `button-style.ts/css` and `sanctuary-reference.css`" -> kit buttons only;
  "never restyle artwork-backed buttons" narrows to "never paint over artwork".
- D-469/D-462/D-463/D-464 gold framing of battle HUD, results, title, summon
  receipt -> follow the new look.
- Persistent bottom dock (menus contract) -> left rail; Back behaviour unchanged.
- Kept: Lora/Cinzel via tokens, 44px targets, exact numbers, green/red semantics,
  Reduce motion, no browser dialogs, save-before-celebrate, no celebration on
  failure, live-first (no demo pages), honest art-pending tiles, terminology.

### Critical files

- Tokens and kit: `src/interface.css`, `src/ui-kit/{kit,controls,shell,overlay,motion}.css`,
  `src/ui-kit/{html,accent,fx,motion}.ts`, new `src/ui-kit/fx-canvas.ts`,
  `src/ui-kit/screens/*.css`
- Shell and routing: `src/main.ts` (`frame`, `renderMenu`, `migratedPages`,
  `menuSnapshot`), `src/presentation/sanctuary.ts` (top bar, dock -> rail)
- Scenes: `src/scene/{scene-glsl,scene-palettes,scene-engine,scene-backdrop}.ts`
- Screens: `src/presentation/{home-screen,play-screen,gameplay,story,calamity,
  rose-event,reference-team,hub,roster,saved-loadouts,conduit-loadout,inventory,
  online-store-profile,conduit-store,conduit-upgrade,archives,social-calendar,
  friend-chat,settings-panel,game-dialog,information,selection-panel,
  reward-screen,summon-presentation,upgrade-result,status-toast}.ts`,
  `src/ui/*.tsx` (title, account, starter)
- Battle: `src/presentation/{battle-screen,battle-outcome,battle-cutin}.ts`,
  `battle-screen.css`
- Docs: `AGENTS.md`, `docs/decisions.md`, `docs/menus-and-inventory.md`,
  `docs/handoff.md`, `docs/Future Plans/{ui-vfx-polish-toolkit,README}.md`
- Reference only, never edited: `Magnum Opus REBORN/src/ui/styles/*.css`,
  `src/render/{Fx,Background,shaders}.ts` (the owner's own project; patterns are
  re-implemented for Last Light, scenes written new with no musical motifs)

### Verification (every step)

- `npx tsc --noEmit`; `npx vitest run src/ui-kit src/scene src/presentation`
  (PowerShell); full `npm test` and `npm run build` before each owner review.
- Browser, `?workspace=menu`, Playwright on the real GPU at 1690x785, 1440x900,
  1280x720, 1000x760 and 390x844, full and Reduce motion: one `<h1>`, no
  horizontal overflow, exactly one scroll body (plus an allowed side list),
  no target under 44px, no console errors, screenshots reviewed.
- Side-by-side capture against REBORN (its dev server, read-only) for the same
  kind of screen: button states, panel see-through, background brightness.
- Motion sampled over time: press feedback under 100 ms, arrival input-live at
  once, action effect finite with no leftover nodes or RAF, accent fade and
  scene crossfade complete, all still under Reduce motion.
- Click-through per screen of every action with its saved result, Back restore,
  and a battle entered and finished (N5, N9).
- Owner look review on the local branch at each gate; nothing is pushed to
  `main` until the final review.

### Not in scope

Game mechanics, balance, economy, server authority, Story content, event
launches, new paid services or engines, the WebGL summon sequence (S2-S6),
click sounds (can be added later if wanted), new character or item art.
