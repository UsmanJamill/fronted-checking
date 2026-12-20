// Moves files in public/assets that nothing in src/ refers to into another folder. Usage: node scripts/prune-assets.mjs <folder>
import fs from 'node:fs'; import path from 'node:path';
const to = process.argv[2]; if (!to) { console.error('Give a folder to move unused files into.'); process.exit(1); }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const text = walk('src').filter(f => /\.(tsx?|css|json)$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
const used = new Set([...text.matchAll(/\/assets\/[^"'`?#)\\\s]+/g)].map(m => decodeURIComponent(m[0])));
let moved = 0, kept = 0;
for (const f of walk('public/assets')) {
  const url = '/' + path.relative('public', f).replaceAll('\\', '/'); if (used.has(url)) { kept++; used.delete(url); continue; }
  const dest = path.join(to, path.relative('public', f)); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.renameSync(f, dest); moved++;
}
console.log({ kept, moved, missing: [...used] });
