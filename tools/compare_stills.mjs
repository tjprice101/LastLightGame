// Pixel-compares same-named PNGs in two folders (in a headless page canvas) and writes a diff image per change.
//   node tools/compare_stills.mjs <beforeDir> <afterDir>   (stills from legacy_css_tour.mjs; writes diff-*.png into afterDir)
import { chromium } from 'playwright';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [a, b] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage();
const rows = [];
for (const name of readdirSync(a).filter(n => n.endsWith('.png'))) {
  if (!existsSync(join(b, name))) { rows.push(`MISSING ${name}`); continue; }
  const one = readFileSync(join(a, name)), two = readFileSync(join(b, name));
  if (one.equals(two)) continue;
  const result = await page.evaluate(async ([x, y]) => {
    const load = (src) => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    const [p, q] = await Promise.all([load(x), load(y)]);
    const w = Math.max(p.width, q.width), h = Math.max(p.height, q.height);
    const c = (img) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, w, h); };
    const d1 = c(p), d2 = c(q);
    const out = document.createElement('canvas'); out.width = w; out.height = h; const og = out.getContext('2d'); const od = og.createImageData(w, h);
    let diff = 0, minX = w, minY = h, maxX = 0, maxY = 0;
    for (let i = 0; i < d1.data.length; i += 4) {
      const delta = Math.abs(d1.data[i] - d2.data[i]) + Math.abs(d1.data[i + 1] - d2.data[i + 1]) + Math.abs(d1.data[i + 2] - d2.data[i + 2]);
      const px = (i / 4) % w, py = Math.floor(i / 4 / w);
      if (delta > 24) { diff++; od.data[i] = 255; od.data[i + 3] = 255; minX = Math.min(minX, px); minY = Math.min(minY, py); maxX = Math.max(maxX, px); maxY = Math.max(maxY, py); }
      else { od.data[i] = od.data[i + 1] = od.data[i + 2] = d2.data[i] / 3; od.data[i + 3] = 255; }
    }
    og.putImageData(od, 0, 0);
    return { diff, box: diff ? [minX, minY, maxX, maxY] : null, png: out.toDataURL('image/png') };
  }, [`data:image/png;base64,${one.toString('base64')}`, `data:image/png;base64,${two.toString('base64')}`]);
  if (result.diff === 0) continue;
  writeFileSync(join(b, `diff-${name}`), Buffer.from(result.png.split(',')[1], 'base64'));
  rows.push(`${String(result.diff).padStart(7)} px  box ${result.box.join(',')}  ${name}`);
}
console.log(rows.length ? rows.join('\n') : 'all identical');
await browser.close();
