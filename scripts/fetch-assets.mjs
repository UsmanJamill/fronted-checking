// Downloads every public image/font used by the site in original quality and writes the asset inventory.
import fs from 'node:fs'; import path from 'node:path';
const RAW = 'reference/raw', inv = new Map();
const CDN = 'https://furniturecity.com.pk/cdn/shop/';
const norm = u => { u = u.replace(/&amp;/g, '&').replace(/\\\//g, '/'); if (u.startsWith('//')) u = 'https:' + u; return u; };
const original = u => norm(u).replace(/_(?:\d+x\d*|\{width\}x|x\d+)(?:_crop_\w+)?(?:@\dx)?(?=\.\w+(?:\?|$))/, '').replace(/([?&])(width|height|crop)=[^&]*/g, '$1').replace(/\?&+/, '?').replace(/[?&]+$/, '');
const base = u => decodeURIComponent(new URL(u).pathname.split('/').pop()).replace(/[^\w.\-]+/g, '_');
function add(u, dir, type, usedIn, page) {
  const url = original(u), key = url.split('?')[0], file = `${dir}/${base(url)}`;
  if (inv.has(key)) { const e = inv.get(key); if (!e.page.includes(page) && e.page.length < 5) e.page.push(page); return; }
  inv.set(key, { url, file, type, usedIn, page: [page] });
}
for (const f of fs.readdirSync(RAW + '/json').filter(f => /^products-\d/.test(f)))
  for (const p of JSON.parse(fs.readFileSync(`${RAW}/json/${f}`)).products) for (const i of p.images) add(i.src, 'products', 'image', 'ProductCard, ProductGallery', '/products/' + p.handle);
for (const c of JSON.parse(fs.readFileSync(RAW + '/json/collections.json')).collections) if (c.image) add(c.image.src, 'images', 'image', 'Collection heading / list', '/collections/' + c.handle);
for (const f of fs.readdirSync(RAW + '/html')) {
  const h = fs.readFileSync(`${RAW}/html/${f}`, 'utf8');
  for (const m of h.matchAll(/(?:https?:)?\/\/(?:furniturecity\.com\.pk\/cdn\/shop|cdn\.shopify\.com\/s\/files\/1\/0470\/7136\/3236)\/(files|articles|collections|products|t\/22\/assets)\/[^\s"'()<>\\]+?\.(?:png|jpe?g|gif|svg|webp|avif)(?:\?v=\d+)?/gi)) {
    if (m[1] === 'products' && !/^(about|page)/.test(f)) { const k = original(m[0]).split('?')[0].split('/').pop(); if ([...inv.keys()].some(x => x.endsWith('/' + k))) continue; }
    const b = /banner|artboard|Up_to_40|/[34]_1_1x1\.jpg/i.test(m[0]) && f === 'home.html' ? 'banners' : /logo|furniture_9e30/i.test(m[0]) ? 'icons' : 'images';
    const k = original(m[0]).split('?')[0].split('/').pop(); if ([...inv.keys()].some(x => x.endsWith('/' + k))) continue;
    add(m[0], b, 'image', f.replace('.html', ''), f);
  }
}
const css = { 'pre_theme.css': 'pre_theme.min.css', 'theme.css': 'theme.css', 'style.css': 'style.min.css', 'line-awesome.css': 'line-awesome.min.css' };
fs.mkdirSync(RAW + '/css', { recursive: true });
for (const [l, r] of Object.entries(css)) if (!fs.existsSync(`${RAW}/css/${l}`)) fs.writeFileSync(`${RAW}/css/${l}`, await (await fetch(`${CDN}t/22/assets/${r}`)).text());
for (const l of Object.keys(css)) for (const m of fs.readFileSync(`${RAW}/css/${l}`, 'utf8').matchAll(/url\(['"]?(?!data:)([^'")]+)['"]?\)/g)) {
  const n = m[1].split(/[?#]/)[0]; if (/^(https?:)?\/\//.test(m[1]) || /\.eot$/.test(n)) continue;
  const font = /\.(woff2?|ttf)$/.test(n) || /^(la-|fakalles|iconKalles|Pe-icon)/.test(n);
  add(`${CDN}t/22/assets/${n}`, font ? 'fonts' : 'icons', font ? 'font' : 'icon', l, 'all pages');
}
const list = [...inv.values()], missing = []; let done = 0;
async function dl(a) {
  const dest = 'public/assets/' + a.file; fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (fs.existsSync(dest)) { a.bytes = fs.statSync(dest).size; return; }
  for (let t = 0; t < 4; t++) try {
    const r = await fetch(a.url, { headers: { 'user-agent': 'Mozilla/5.0 (site-owner backup)' }, signal: AbortSignal.timeout(60000) });
    if (r.status === 429) { await new Promise(s => setTimeout(s, 1000 * (+(r.headers.get('retry-after')) || 60))); continue; }
    if (!r.ok) { a.error = 'HTTP ' + r.status; break; }
    const b = Buffer.from(await r.arrayBuffer()); fs.writeFileSync(dest, b); a.bytes = b.length; delete a.error; break;
  } catch (e) { a.error = String(e.message); }
  if (++done % 200 === 0) console.log(done, '/', list.length);
}
const q = [...list]; await Promise.all(Array.from({ length: 6 }, async () => { for (let a; (a = q.shift());) await dl(a); }));
for (const a of list) if (!a.bytes) missing.push(a);
fs.mkdirSync('reference/asset-inventory', { recursive: true });
const esc = s => `"${String(s).replace(/"/g, '""')}"`;
fs.writeFileSync('reference/asset-inventory/asset-inventory.csv', ['original_url,local_file,type,used_in,pages,bytes', ...list.filter(a => a.bytes).map(a => [a.url, 'public/assets/' + a.file, a.type, a.usedIn, a.page.join(' '), a.bytes].map(esc).join(','))].join('\n'));
fs.writeFileSync('reference/asset-inventory/missing.json', JSON.stringify(missing, null, 1));
console.log('DONE', list.length, 'assets', (list.reduce((s, a) => s + (a.bytes || 0), 0) / 1e6).toFixed(1), 'MB, missing', missing.length, missing.slice(0, 10).map(a => a.url + ' ' + a.error));
