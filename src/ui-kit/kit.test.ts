import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bar, button, card, chip, dialogActions, dialogHead, divider, grid, iconButton, panel, screen, segmented, stat, statRow, text } from './html';

const kitDir = join(process.cwd(), 'src', 'ui-kit');
const kitCss = [
  ...readdirSync(kitDir).filter(name => name.endsWith('.css')),
  ...readdirSync(join(kitDir, 'screens')).filter(name => name.endsWith('.css')).map(name => `screens/${name}`),
];
const read = (name: string) => readFileSync(join(kitDir, name), 'utf8');
const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

describe('interface kit stylesheets keep the rules that make them clean', () => {
  it('has stylesheets to check', () => {
    expect(kitCss).toEqual(expect.arrayContaining(['controls.css', 'kit.css', 'motion.css', 'screens/home.css', 'screens/play.css']));
  });
  it.each(kitCss)('%s uses no !important and no specificity guards', (name) => {
    const css = withoutComments(read(name));
    expect(css).not.toContain('!important');
    expect(css).not.toContain(':not(#_)');
    expect(css).not.toMatch(/@layer\b/);
  });
  it.each(kitCss)('%s takes every colour and font from the shared tokens', (name) => {
    const css = withoutComments(read(name));
    expect(css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
    expect(css).not.toMatch(/font-family:(?!\s*var\()/);
    expect(css).not.toMatch(/\bfont:(?!\s*inherit)/);
  });
  it.each(kitCss)('%s only styles kit markup', (name) => {
    const selectors = withoutComments(read(name)).replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
      .split('}').map(rule => rule.split('{')[0]!.trim()).filter(selector => selector && !selector.startsWith('@'));
    // Split each selector list on its top-level commas only, so `:is(a, b)` stays one part.
    const parts = (selector: string) => {
      const list = ['']; let depth = 0;
      for (const char of selector) {
        depth += char === '(' ? 1 : char === ')' ? -1 : 0;
        if (char === ',' && depth === 0) list.push(''); else list[list.length - 1] += char;
      }
      return list;
    };
    for (const selector of selectors)
      for (const part of parts(selector)) expect(part, part).toMatch(/\.lk-|\[data-accent/);
    expect(selectors.join(' ')).not.toMatch(/\.(sanctuary|ref|home|workspace|bubble|mono|hub)-/);
  });
  it('gives every interactive control a 44px target', () => {
    const css = read('controls.css');
    for (const selector of ['.lk-button {', '.lk-seg button {', '.lk-input, .lk-select {'])
      expect(css.slice(css.indexOf(selector)).split('}')[0]).toContain('min-height: 44px');
    expect(css.slice(css.indexOf('.lk-icon-button {')).split('}')[0]).toMatch(/width: 44px;\s*height: 44px/);
  });
  it('keeps disabled controls gray and opaque', () => {
    const rule = read('controls.css').split('.lk-button:disabled')[1]!.split('}')[0]!;
    expect(rule).toContain('background: var(--disabled-fill)');
    expect(rule).toContain('opacity: 1');
  });
  it('grays every unavailable button on a kit surface, outside the battle, with readable text (D-224)', () => {
    const css = withoutComments(read('controls.css'));
    const rule = css.split(':is(.lk-shell, .lk-opening, .lk-dialog) :is(button, [role="button"]):is(:disabled, [aria-disabled="true"]) {')[1]!.split('}')[0]!;
    for (const declaration of ['background: var(--disabled-fill)', 'color: var(--disabled-ink)', 'opacity: 1', 'cursor: not-allowed', 'box-shadow: none'])
      expect(rule).toContain(declaration);
    expect(css).toContain(':is(.lk-shell, .lk-opening, .lk-dialog) :is(button, [role="button"]):is(:disabled, [aria-disabled="true"]) :is(img, svg, .currency-icon) { filter: grayscale(1) brightness(.75); }');
    const tokens = readFileSync(join(process.cwd(), 'src', 'interface.css'), 'utf8');
    const hex = (name: string) => new RegExp(`--${name}: (#[0-9a-f]{6})`).exec(tokens)![1]!;
    const luminance = (value: string) => [1, 3, 5].map(offset => parseInt(value.slice(offset, offset + 2), 16) / 255)
      .map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
      .reduce((sum, channel, index) => sum + channel * [.2126, .7152, .0722][index]!, 0);
    const lightest = /--disabled-fill: linear-gradient\(180deg, (#[0-9a-f]{6})/.exec(tokens)![1]!;
    expect((luminance(hex('disabled-ink')) + .05) / (luminance(lightest) + .05)).toBeGreaterThanOrEqual(4.5);
  });
  it('sets kit reading text and text fields from the kit base, not legacy sheets (N10)', () => {
    const kit = withoutComments(read('kit.css')), controls = withoutComments(read('controls.css'));
    // One ID and one element of weight (as the legacy `#app` rules had): `:where` keeps the kit roots weightless.
    expect(kit).toContain('#app :where(.lk-shell, .lk-opening, .lk-battle, .lk-debug, .lk-dialog) :is(p, li, dt, dd, small, label, input, select, textarea), #app .lk-battle-status { line-height: 1.6; }');
    expect(kit).toContain(':where(.lk-dialog) :is(h1, h2, h3, h4) { font-family: var(--ui-font); font-weight: 700; text-wrap: balance; }');
    expect(controls).toMatch(/input\[type="search"\][^{]*\{[^}]*min-height: 44px;[^}]*background: var\(--input-fill\)/);
    for (const legacy of ['style.css', 'presentation/bubble-ui.css'])
      expect(readFileSync(join(process.cwd(), 'src', legacy), 'utf8'), legacy).not.toMatch(/#app :is\(p, li|input\[type="search"\]|data-button-surface/);
  });
  it('runs arrival only with full motion and settles in under 250 ms', () => {
    const css = read('motion.css');
    for (const line of css.split('\n').filter(line => line.includes('lk-rise') && !line.startsWith('@keyframes')))
      expect(line).toContain(':root[data-motion-effective="full"]');
    expect(css).toContain(':root[data-motion-effective="reduced"]');
    const tokens = readFileSync(join(process.cwd(), 'src', 'interface.css'), 'utf8');
    const arrive = Number(/--motion-arrive: (\d+)ms/.exec(tokens)![1]);
    const lastDelay = Math.max(...[...css.matchAll(/animation-delay: (\d+)ms/g)].map(match => Number(match[1])));
    expect(arrive + lastDelay).toBeLessThanOrEqual(400);
    expect(arrive).toBeLessThan(250);
  });
  it('blurs the glass panel and never a card, with a solid fallback and no nested glass', () => {
    const css = withoutComments(read('kit.css'));
    const rule = (selector: string) => css.slice(css.indexOf(`${selector} {`)).split('}')[0]!;
    expect(css.match(/backdrop-filter: var\(--glass-blur\)/g)).toHaveLength(2);
    expect(rule('.lk-panel::before')).toContain('backdrop-filter: var(--glass-blur)');
    expect(rule('.lk-panel .lk-panel::before')).toContain('backdrop-filter: none');
    expect(css).toContain('@supports not ((backdrop-filter: blur(1px))');
    expect(rule('.lk-card')).not.toContain('backdrop-filter');
  });
  it('gives each screen one scroll body with a stable gutter, one slim accent scrollbar and faded edges', () => {
    const rule = withoutComments(read('kit.css')).split('.lk-screen-body, .lk-scroll {')[1]!.split('}')[0]!;
    for (const declaration of ['overflow-y: auto', 'scrollbar-gutter: stable', 'scrollbar-width: thin', 'scrollbar-color: color-mix(in srgb, var(--accent)', 'mask-image: linear-gradient'])
      expect(rule).toContain(declaration);
  });
  it('lights selection, primary actions and chosen chips with the accent, not gold (D-498)', () => {
    const controls = withoutComments(read('controls.css')), kit = withoutComments(read('kit.css'));
    const rule = (css: string, selector: string) => css.slice(css.indexOf(`${selector} {`)).split('}')[0]!;
    for (const [css, selector] of [
      [controls, '.lk-seg button[aria-pressed="true"], .lk-seg button[aria-selected="true"], .lk-seg button[aria-current="true"]'],
      [controls, '.lk-button[data-variant="primary"]'],
      [controls, '.lk-chip[data-on]'],
      [kit, '.lk-card[data-state="selected"]'],
    ] as const) {
      expect(rule(css, selector), selector).toContain('var(--accent');
      expect(rule(css, selector), selector).not.toContain('gild');
    }
    expect(rule(controls, '.lk-button[data-variant="primary"]')).toContain('color: var(--accent-ink)');
    expect(rule(controls, '.lk-button[data-variant="primary"]')).toContain('var(--accent-2)');
  });
  it('lifts on hover and presses to .98 on every pill control', () => {
    const css = withoutComments(read('controls.css'));
    expect(css).toContain('.lk-button:not(:disabled):hover {\n  transform: translateY(-1px);');
    expect(css).toContain('.lk-button:not(:disabled):active { transform: translateY(1px) scale(.98);');
    expect(css).toContain('.lk-seg button:not(:disabled):active { transform: scale(.98);');
  });
  it('fixes the shell to the window with a full-height rail, a stage that never scrolls and no dock (D-498 N2)', () => {
    const css = withoutComments(read('shell.css'));
    const rule = (selector: string) => css.slice(css.indexOf(`\n${selector} {`)).split('}')[0]!;
    expect(rule('.lk-shell')).toMatch(/position: fixed;\s*inset: 0;/);
    expect(rule('.lk-shell')).toContain('grid-template-columns: var(--rail-w) minmax(0, 1fr)');
    expect(css).toContain('.lk-rail { grid-column: 1; grid-row: 1 / -1; }');
    expect(css).toMatch(/\.lk-stage \{[^}]*overflow: hidden;[^}]*container: stage \/ inline-size;/);
    expect(rule('.lk-rail-item')).toContain('min-height: 48px');
    expect(rule('.lk-rail-item[aria-current="page"]')).toContain('var(--accent');
    expect(rule('.lk-rail-item[aria-current="page"]')).not.toContain('gild');
    expect(css).toMatch(/@media \(max-width: 900px\) \{\s*\.lk-shell \{ grid-template-columns: var\(--rail-w-compact\)/);
    const tokens = readFileSync(join(process.cwd(), 'src', 'interface.css'), 'utf8');
    expect(tokens).toContain('--rail-w: 232px;');
    expect(tokens).not.toContain('--dock-h');
    for (const name of kitCss) expect(read(name), name).not.toContain('lk-dock');
  });
  it('draws every panel, card and frame tile in the luminous frame, travelling only with full motion (D-499)', () => {
    const css = withoutComments(read('kit.css'));
    expect(css).toContain('.lk-panel, .lk-card, .lk-frame {');
    expect(css).toContain('.lk-panel::before, .lk-card::before, .lk-frame::before {');
    expect(css).toContain('.lk-panel::after, .lk-card::after, .lk-frame::after {');
    expect(css).toMatch(/clip-path: polygon\(evenodd,/);
    for (const line of css.split(/\r?\n/).filter(line => line.includes('animation: lk-edge-travel')))
      expect(line).toContain(':root[data-motion-effective="full"]');
    expect(css).toMatch(/:root\[data-scene-quality="low"\] \.lk-panel::after[^{]*\{ animation: none; \}/);
    expect(css).not.toContain('data-filigree');
    const tokens = readFileSync(join(process.cwd(), 'src', 'interface.css'), 'utf8');
    expect(tokens).toContain("@property --lk-edge-angle { syntax: '<angle>';");
  });
  it('drops every remaining blur at low quality (N10c)', () => {
    expect(withoutComments(read('overlay.css'))).toContain(':root[data-scene-quality="low"] .lk-dialog::backdrop { -webkit-backdrop-filter: none; backdrop-filter: none; }');
    expect(withoutComments(read('screens/battle.css'))).toMatch(/:root\[data-scene-quality="low"\] [^{]*#status[^{]*\{ -webkit-backdrop-filter: none; backdrop-filter: none; \}/);
    for (const name of kitCss) {
      const css = withoutComments(read(name));
      if (!/backdrop-filter: (var\(--glass-blur\)|blur)/.test(css)) continue;
      expect(css, name).toContain(':root[data-scene-quality="low"]');
    }
  });
  it('runs the idle shimmer only with full motion and never on a disabled action', () => {
    const css = read('motion.css');
    expect(css.split('\n').filter(line => line.includes('animation: lk-sheen')).every(line => line.startsWith(':root[data-motion-effective="full"]') && line.includes(':not(:disabled)'))).toBe(true);
    expect(css).toContain('animation-iteration-count: 1;');
  });
});

describe('interface tokens', () => {
  const tokens = readFileSync(join(process.cwd(), 'src', 'interface.css'), 'utf8');
  it('registers the three accent channels as colours so they fade, and stops the fade under reduced motion', () => {
    for (const channel of ['--ui-accent', '--ui-accent-2', '--ui-accent-glow'])
      expect(tokens).toMatch(new RegExp(`@property ${channel} \\{ syntax: '<color>'; inherits: true; initial-value: #[0-9a-f]{6,8}; \\}`));
    expect(tokens).toContain('transition: --ui-accent var(--motion-retint) ease, --ui-accent-2 var(--motion-retint) ease, --ui-accent-glow var(--motion-retint) ease;');
    expect(tokens).toContain(':root[data-motion-effective="reduced"] { transition: none; }');
  });
  it('defines every token the kit reads', () => {
    const used = new Set(kitCss.flatMap(name => [...read(name).matchAll(/var\((--[a-z0-9-]+)/g)].map(match => match[1]!)));
    const local = new Set(['--accent', '--accent-2', '--accent-glow', '--lk-min', '--lk-fill', '--lk-notch', '--lk-edge-w', '--lk-edge-base', '--lk-edge-hot', '--lk-edge-speed', '--lk-edge-size', '--lk-dialog-edge', '--lk-dialog-hot', '--lk-dialog-pad', '--lk-toast-tone', '--reward-accent', '--reward-light', '--tier-a', '--tier-b', '--tier-c', '--angle', '--spark-index', '--spark-count', '--rarity-color', '--stat-delay', '--lk-i', '--lk-x', '--lk-y',
      // Battle (N9): set by the battle's code or inline style per card, bar, ray or letter.
      '--radiant-drag', '--radiant-lift', '--radiant-unit-width', '--battle-speed', '--squad-columns', '--tick', '--hp', '--bar', '--outcome', '--result-pad', '--reward-color', '--ray', '--i', '--tilt',
      // Upgrade celebration (N10): the Element-Bearer's colour and each spark's delay, set inline by its code.
      '--element', '--delay']);
    const registered = new Set(['--ui-accent', '--ui-accent-2', '--ui-accent-glow']);
    registered.add('--lk-edge-angle');
    for (const name of used)
      if (!local.has(name)) expect(tokens, name).toContain(registered.has(name) ? `@property ${name} ` : `${name}:`);
  });
  it('keeps glass see-through so the living scene tints every panel', () => {
    const alpha = (name: string) => parseInt(new RegExp(`${name}: #[0-9a-f]{6}([0-9a-f]{2});`).exec(tokens)![1]!, 16) / 255;
    expect(alpha('--glass-top')).toBeGreaterThanOrEqual(.5);
    expect(alpha('--glass-bottom')).toBeLessThanOrEqual(.75);
  });
});

describe('interface kit markup', () => {
  it('builds a screen with one focusable heading, flavour, actions and an arrival flag', () => {
    const html = screen({ page: 'stores', title: 'Stores', flavour: 'Trade what you carry.', actions: button({ label: 'Refresh' }), body: '<p>x</p>', arrive: true });
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('<h1 class="lk-title" tabindex="-1">Stores</h1>');
    expect(html).toContain('data-menu-screen="stores" data-arrive');
    expect(html).toContain('<p class="lk-flavour">Trade what you carry.</p>');
    expect(html).toContain('<div class="lk-screen-actions">');
    expect(screen({ page: 'home', title: 'Home', body: '' })).not.toMatch(/data-arrive|lk-flavour|lk-screen-actions/);
  });
  it('escapes plain text and leaves trusted markup alone', () => {
    expect(text(`<b a="1">&'`)).toBe('&#60;b a=&#34;1&#34;&#62;&#38;&#39;');
    expect(panel('<i>kept</i>', { title: 'A & B' })).toContain('<h2 class="lk-panel-title">A &#38; B</h2><');
    expect(panel('<i>kept</i>')).toBe('<section class="lk-panel"><i>kept</i></section>');
  });
  it('carries accent, state and hooks on a card, and makes a button card one control', () => {
    const html = card({ title: 'Ember Rite', aside: '3 / 5', body: 'Exact text.', accent: 'infernic', state: 'actionable', as: 'button', attrs: 'data-page="gameplay"' });
    expect(html).toMatch(/^<button class="lk-card" type="button" data-state="actionable" data-accent="infernic" data-page="gameplay">/);
    expect(html).toContain('<span class="lk-card-body">Exact text.</span></button>');
    expect(html).not.toContain('<div');
    expect(card({ body: 'x' })).toBe('<article class="lk-card"><div class="lk-card-body">x</div></article>');
    expect(card({ body: 'x', as: 'button', disabled: true })).toContain(' disabled');
  });
  it('lays out grids and stats', () => {
    expect(grid(['<a></a>', '<b></b>'], { min: 220 })).toBe('<div class="lk-grid" style="--lk-min:220px"><a></a><b></b></div>');
    expect(grid([], { as: 'ul' })).toBe('<ul class="lk-grid"></ul>');
    expect(statRow([stat({ label: 'Prismatica', value: '1,234,567', id: 'balance', tone: 'accent', sub: 'owned' })]))
      .toBe('<dl class="lk-stats"><div class="lk-stat" data-tone="accent"><dt class="lk-stat-label">Prismatica</dt><dd class="lk-stat-value" id="balance">1,234,567</dd><dd class="lk-stat-sub">owned</dd></div></dl>');
  });
  it('builds buttons that are never submit by accident and icon buttons that always have a name', () => {
    expect(button({ label: 'Upgrade', variant: 'primary', attrs: 'data-upgrade', disabled: true }))
      .toBe('<button class="lk-button" type="button" data-variant="primary" disabled data-upgrade><span>Upgrade</span></button>');
    expect(button({ label: 'Save', submit: true })).toContain('type="submit" data-variant="secondary"');
    expect(iconButton({ icon: '<svg></svg>', label: 'Settings', attrs: 'id="open-settings"' }))
      .toBe('<button class="lk-icon-button" type="button" aria-label="Settings" id="open-settings"><svg></svg></button>');
  });
  it('builds a dialog head with an escaped title, an optional named close button, and an action row', () => {
    expect(dialogHead({ title: 'Rates & rules', id: 'rates-heading' })).toBe('<header class="lk-dialog-head"><h2 class="lk-dialog-title" id="rates-heading">Rates &#38; rules</h2></header>');
    const closable = dialogHead({ title: 'Help', closeLabel: 'Help', closeAttrs: 'data-close-information' });
    expect(closable).toContain('<button class="lk-icon-button" type="button" aria-label="Close Help" data-close-information>');
    expect(dialogActions([button({ label: 'Cancel', submit: true })], { form: true })).toMatch(/^<form class="lk-dialog-actions" method="dialog"><button class="lk-button" type="submit"/);
    expect(dialogActions([], { align: 'center', attrs: 'data-x' })).toBe('<div class="lk-dialog-actions" data-align="center" data-x></div>');
  });
  it('reports the selected segment with aria-pressed', () => {
    const html = segmented({ label: 'Rarity', options: [{ label: 'All', attrs: 'data-filter="all"', selected: true }, { label: 'Rare', attrs: 'data-filter="rare"', disabled: true }] });
    expect(html).toContain('<div class="lk-seg" role="group" aria-label="Rarity">');
    expect(html).toContain('<button type="button" aria-pressed="true" data-filter="all">All</button>');
    expect(html).toContain('<button type="button" aria-pressed="false" disabled data-filter="rare">Rare</button>');
  });
  it('builds chips, dividers and exact, clamped bars', () => {
    expect(chip('Ready', { on: true, tone: 'gain' })).toBe('<span class="lk-chip" data-on data-tone="gain">Ready</span>');
    expect(divider()).toBe('<hr class="lk-divider">');
    const html = bar({ value: 30, max: 120, ariaLabel: 'Experience', label: '30 / 120' });
    expect(html).toContain('role="meter" aria-label="Experience" aria-valuemin="0" aria-valuemax="120" aria-valuenow="30"');
    expect(html).toContain('style="--lk-fill:0.25"');
    expect(bar({ value: 500, max: 120, ariaLabel: 'x' })).toContain('aria-valuenow="120"');
    expect(bar({ value: 500, max: 120, ariaLabel: 'x' })).toContain('--lk-fill:1"');
    expect(() => bar({ value: 1, max: 0, ariaLabel: 'x' })).toThrow('positive maximum');
  });
});
