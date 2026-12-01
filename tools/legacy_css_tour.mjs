// Dev-only tour of the live game for the legacy CSS cleanup (D-498, N10). Opens the isolated menu workspace on the
// dev server (test save; no real account, no game call that saves), visits every page reachable from Home, the
// Team tabs, Summon rates, Settings, Help, a confirmation, Calamitic Ascension (in-memory data) and a Training
// battle, at 1672x857 and 390x844. After each step it records which rules of every non-kit stylesheet match the
// DOM, and saves a still (Reduce motion, scene canvas hidden). Pair with compare_stills.mjs before/after a change.
//   npm run dev, then: node tools/legacy_css_tour.mjs <outDir> [--no-shots] [--styles]
// --styles also writes styles-<size>-<step>.json (resolved styles of every element and its ::before/::after) for
// compare_styles.mjs, which catches cascade changes a still can hide. Hover and focus states are not captured.
// coverage.json lists, per stylesheet, the rules that matched (hits) and never matched (dead). States the tour
// does not reach (battle results, cut-ins, statuses, rewards, Max Level, toasts) are not measured.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const out = process.argv[2];
const shots = !process.argv.includes('--no-shots');
const styles = process.argv.includes('--styles');
mkdirSync(out, { recursive: true });
const base = 'http://127.0.0.1:5173/LastLightGame/';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const errors = [];
const usage = new Map(); // stylesheet -> { ruleKey: { sel, hit } }
const log = [];

async function run(width, height, tag) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', e => errors.push(`${tag}: ${e}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`${tag}: ${m.text()}`); });
  await page.goto(`${base}?workspace=menu`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { document.documentElement.dataset.motion = 'reduced'; window.dispatchEvent(new Event('last-light-motion-change')); });
  await page.addStyleTag({ content: 'canvas { visibility: hidden !important; } *, *::before, *::after { animation-play-state: paused !important; caret-color: transparent !important; }' });
  const dump = (name) => page.evaluate(() => {
    const props = ['display', 'position', 'z-index', 'width', 'height', 'font-family', 'font-weight', 'font-size', 'line-height', 'letter-spacing', 'text-wrap',
      'text-align', 'font-variant-numeric', 'color', 'background-color', 'background-image', 'border-top-color', 'border-top-width', 'border-top-style', 'border-radius',
      'outline-style', 'opacity', 'cursor', 'padding', 'margin', 'min-height', 'min-width', 'box-shadow', 'text-shadow', 'filter', 'backdrop-filter',
      'justify-content', 'accent-color', 'scale', 'transform', 'overflow', 'visibility', 'content', 'transition-property', 'box-sizing'];
    const pick = (cs) => Object.fromEntries(props.map(p => [p, cs.getPropertyValue(p)]));
    return [...document.body.querySelectorAll('*')].filter(el => !el.closest('svg') || el.tagName === 'svg').map((el, i) => {
      const row = { k: `${i} ${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`, s: pick(getComputedStyle(el)) };
      for (const pseudo of ['::before', '::after']) { const cs = getComputedStyle(el, pseudo); if (cs.content !== 'none' && cs.content !== 'normal') row[pseudo] = pick(cs); }
      return row;
    });
  }).then(rows => writeFileSync(`${out}/styles-${tag}-${name}.json`, JSON.stringify(rows)));
  const shot = async (name) => {
    if (styles) { await page.waitForTimeout(450); await dump(name); }
    if (!shots) return;
    await page.waitForTimeout(450);
    await page.screenshot({ path: `${out}/${tag}-${name}.png`, animations: 'disabled' });
  };
  const collect = () => page.evaluate(() => {
    const seen = (window.__ruleHits ??= {});
    const strip = (sel) => sel.replace(/::?(before|after|backdrop|placeholder|marker|selection|first-line|first-letter|-webkit-[\w-]+|-moz-[\w-]+)/g, '')
      .replace(/:not\([^()]*:(hover|focus|focus-visible|focus-within|active|visited|popover-open|disabled|enabled|checked|open|modal)(?![\w-])[^()]*\)/g, '')
      .replace(/:(hover|focus|focus-visible|focus-within|active|visited|popover-open|disabled|enabled|checked|open|modal)(?![\w-])/g, ':where(*)');
    const walk = (rules, id, prefix) => { let i = 0; for (const rule of rules) {
      const key = `${prefix}${i++}`;
      if (rule.cssRules && !(rule instanceof CSSStyleRule)) { walk(rule.cssRules, id, `${key}.`); continue; }
      if (!(rule instanceof CSSStyleRule)) continue;
      const entry = (seen[id] ??= {})[key] ??= { sel: rule.selectorText, hit: false };
      if (entry.hit) continue;
      const parts = []; let depth = 0, cur = '';
      for (const ch of rule.selectorText) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch; }
      parts.push(cur);
      for (const part of parts) { const q = strip(part).trim() || '*'; try { if (document.querySelector(q)) { entry.hit = true; break; } } catch { entry.hit = true; break; } }
    } };
    for (const sheet of document.styleSheets) { const id = sheet.ownerNode?.dataset?.viteDevId; if (!id || id.includes('/ui-kit/')) continue; try { walk(sheet.cssRules, id.replace(/^.*\/src\//, 'src/'), ''); } catch {} }
  });
  const step = async (name, action) => {
    try { await action(); log.push(`${tag} ok ${name}`); await collect(); await shot(name); }
    catch (e) { log.push(`${tag} FAIL ${name}: ${String(e).split('\n')[0]}`); }
  };
  const closeDialogs = () => page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  // Page buttons are bound per render: reach each page by clicking a rendered [data-page] button, breadth-first
  // from Home along the recorded path. Battle pages are left to the battle step.
  const clickPage = (id) => page.evaluate((id) => { const b = document.querySelector(`#app [data-page="${id}"]`); if (!b) return false; b.click(); return true; }, id);
  const targets = () => page.evaluate(() => [...new Set([...document.querySelectorAll('#app [data-page]')].map(b => b.dataset.page))]);
  const home = async () => { await closeDialogs(); if (!await clickPage('home')) throw new Error('no home button'); await page.waitForTimeout(500); };
  const go = async (path) => { await home(); for (const id of path) { if (!await clickPage(id)) throw new Error(`no button for ${id}`); await page.waitForTimeout(600); } };
  const paths = new Map([['home', []]]);
  const queue = ['home'];
  while (queue.length) {
    const from = queue.shift();
    try { await go(paths.get(from)); } catch { continue; }
    for (const id of await targets()) {
      if (paths.has(id) || id === 'battle') continue;
      paths.set(id, [...paths.get(from), id]);
      queue.push(id);
    }
  }
  for (const [id, path] of paths) await step(`page-${id}`, () => go(path));
  log.push(`${tag} pages ${[...paths.keys()].join(' ')}`);
  const go1 = (id) => go(paths.get(id) ?? [id]);
  // Team detail tabs.
  await step('team-detail', async () => { await go1('team'); await page.waitForTimeout(400); await page.locator('[data-team-detail]').first().click({ timeout: 3000 }); });
  for (const tab of ['upgrade-1', 'upgrade-0', 'equipment']) {
    await step(`team-tab-${tab}`, async () => { await page.locator(`[data-character-tab="${tab}"]`).first().click({ timeout: 2500 }); });
  }
  await step('max-level', async () => { await page.locator('[data-character-tab="upgrade-1"]').first().click({ timeout: 2500 }); await page.locator('[data-max-level]:not(:disabled)').first().click({ timeout: 2500 }); });
  await closeDialogs();
  await step('summon-rates', async () => { await go1('summon'); await page.waitForTimeout(400); await page.locator('[data-summon-rates], [data-banner-rates], button:has-text("Rates")').first().click({ timeout: 3000 }); });
  await closeDialogs();
  await step('settings', async () => { await page.locator('[data-open-settings], button[aria-label*="Settings"]').first().click({ timeout: 3000 }); });
  await closeDialogs();
  await step('help', async () => { await page.locator('[data-open-help], button[aria-label*="Help"], button[aria-label*="Information"]').first().click({ timeout: 3000 }); });
  await closeDialogs();
  await step('confirm', async () => { await page.evaluate(async () => { const m = await import('/LastLightGame/src/presentation/game-dialog.ts'); void m.gameConfirm('A confirmation message for the tour.', { title: 'Tour' }); }); });
  await closeDialogs();
  await step('ascension', async () => { await page.evaluate(async () => {
    const { openCalamiticAscension } = await import('/LastLightGame/src/presentation/calamitic-ascension.ts');
    const { getStarter } = await import('/LastLightGame/src/content/starters.ts');
    const { emptyAccount } = await import('/LastLightGame/src/game/account.ts');
    const account = emptyAccount(); account.characters.ember = { level: 105, evolution: 6, convergenceRank: 1 }; account.materials['shard-of-calamity'] = 60;
    openCalamiticAscension(getStarter('ember'), () => account, async () => { throw new Error('tour: no save'); }, () => {});
  }); });
  await closeDialogs();
  await step('battle', async () => { await go1('gameplay'); await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('[data-play-route="#gameplay-adventure"]')?.click()); await page.waitForTimeout(900);
    if (!await clickPage('battle')) throw new Error('no battle entry'); await page.waitForTimeout(800); const begin = page.locator('[data-confirm-battle], [data-begin-battle], button:has-text("Begin"), button:has-text("Start")'); if (await begin.count()) await begin.first().click({ timeout: 2000 }); await page.waitForTimeout(3000); await collect(); await shot('battle-live'); await page.waitForTimeout(6000); });

  const hits = await page.evaluate(() => window.__ruleHits ?? {});
  for (const [id, rules] of Object.entries(hits)) {
    const record = usage.get(id) ?? {};
    for (const [key, r] of Object.entries(rules)) record[key] = { sel: r.sel, hit: (record[key]?.hit ?? false) || r.hit };
    usage.set(id, record);
  }
  await page.close();
}

await run(1672, 857, 'wide');
await run(390, 844, 'phone');
await browser.close();
const report = [...usage].map(([id, rules]) => { const all = Object.values(rules); const hit = all.filter(r => r.hit).length; return { id, total: all.length, hit, dead: all.filter(r => !r.hit).map(r => r.sel), hits: all.filter(r => r.hit).map(r => r.sel) }; }).sort((a, b) => a.id.localeCompare(b.id));
writeFileSync(`${out}/coverage.json`, JSON.stringify(report, null, 1));
console.log(log.join('\n'));
console.log('errors:', JSON.stringify(errors.slice(0, 10)));
for (const r of report) console.log(`${String(r.hit).padStart(4)}/${String(r.total).padEnd(4)} ${r.id}`);
