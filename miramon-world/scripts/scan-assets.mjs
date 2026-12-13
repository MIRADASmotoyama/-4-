// Lists every file under public/assets so the UI knows which art slots already have real artwork.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
const root = new URL('../public/', import.meta.url).pathname;
const out = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else out.push(relative(root, p).replaceAll('\\', '/'));
  }
};
walk(join(root, 'assets'));
out.sort();
writeFileSync(new URL('../src/data/available-assets.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log(`assets:scan → ${out.length} files`);
