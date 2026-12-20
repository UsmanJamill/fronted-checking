// Politely saves public pages and product data from the live store into reference/raw.
// Resumable: files that already exist are skipped. Honours Retry-After on HTTP 429.
import fs from 'node:fs'; import path from 'node:path';
const BASE = 'https://furniturecity.com.pk', OUT = path.resolve('reference/raw');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, file) {
  const dest = path.join(OUT, file);
  if (fs.existsSync(dest)) return fs.readFileSync(dest, 'utf8');
  for (let t = 0; t < 8; t++) {
    await sleep(4000);
    const r = await fetch(BASE + url, { headers: { 'user-agent': 'Mozilla/5.0 (site-owner backup)' } });
    if (r.status === 429) { const w = +(r.headers.get('retry-after') || 60); console.log('429, waiting', w, url); await sleep((w + 5) * 1000); continue; }
    if (!r.ok) { console.log('FAIL', r.status, url); return null; }
    const body = await r.text(); fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, body);
    console.log('ok', url, body.length); return body;
  }
  console.log('GAVE UP', url); return null;
}
await get('/collections/beds', 'html/collection-beds.html');
await get('/products/jenson-dining-chair', 'html/product-jenson-dining-chair.html');
await get('/search?q=bed', 'html/search.html');
const products = [];
for (let p = 1; ; p++) { const d = JSON.parse(await get(`/products.json?limit=250&page=${p}`, `json/products-${p}.json`)).products; products.push(...d); if (d.length < 250) break; }
const multi = products.find(p => p.variants.length > 2); if (multi) await get('/products/' + multi.handle, 'html/product-variants.html');
const cols = JSON.parse(await get('/collections.json?limit=250', 'json/collections.json')).collections;
for (const c of cols.filter(c => c.products_count)) for (let p = 1; ; p++) {
  const b = await get(`/collections/${c.handle}/products.json?limit=250&page=${p}`, `json/collections/${c.handle}-${p}.json`);
  if (!b || JSON.parse(b).products.length < 250) break;
}
for (const u of ['/', '/cart', '/collections', '/blogs/news', ...['home-furniture','about-us','contact-us','terms-conditions','returns-policy-detail','client-list','faq','projects'].map(x => '/pages/' + x), '/policies/privacy-policy', '/policies/refund-policy', '/policies/terms-of-service', '/policies/shipping-policy'])
  await get(u, 'html/' + (u === '/' ? 'home' : u.slice(1).replace(/\//g, '-')) + '.html');
console.log('DONE');
