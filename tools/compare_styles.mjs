// Compares the resolved-style dumps of two legacy_css_tour.mjs runs made with --styles (D-498, N10).
//   node tools/compare_styles.mjs <beforeDir> <afterDir> [--all]
// Prints, per step, how many elements changed and which properties, with a few sample elements. The DOM must be the
// same in both runs (elements are matched by document order). Exit code 1 when anything differs.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [a, b] = process.argv.slice(2);
const all = process.argv.includes('--all');
let changed = 0;
for (const name of readdirSync(a).filter(n => n.startsWith('styles-') && n.endsWith('.json')).sort()) {
  if (!existsSync(join(b, name))) { console.log(`MISSING ${name}`); changed++; continue; }
  const one = JSON.parse(readFileSync(join(a, name), 'utf8')), two = JSON.parse(readFileSync(join(b, name), 'utf8'));
  if (one.length !== two.length) console.log(`${name}: element count ${one.length} -> ${two.length} (matching by order anyway)`);
  const byProp = new Map();
  let elements = 0;
  for (let i = 0; i < Math.min(one.length, two.length); i++) {
    let hit = false;
    for (const part of ['s', '::before', '::after']) {
      const x = one[i][part] ?? {}, y = two[i][part] ?? {};
      for (const prop of new Set([...Object.keys(x), ...Object.keys(y)])) {
        if (x[prop] === y[prop]) continue;
        hit = true;
        const key = `${part === 's' ? '' : part + ' '}${prop}`;
        const list = byProp.get(key) ?? [];
        list.push(`${two[i].k}: ${x[prop] ?? '(none)'} -> ${y[prop] ?? '(none)'}`);
        byProp.set(key, list);
      }
    }
    if (hit) elements++;
  }
  if (!elements) continue;
  changed++;
  console.log(`\n${name}: ${elements} elements changed`);
  for (const [prop, list] of byProp) {
    console.log(`  ${prop} (${list.length})`);
    for (const line of list.slice(0, all ? list.length : 4)) console.log(`    ${line.slice(0, 260)}`);
  }
}
console.log(changed ? `\n${changed} step(s) differ` : 'all styles identical');
process.exitCode = changed ? 1 : 0;
