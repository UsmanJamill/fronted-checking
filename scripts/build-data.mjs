// Turns reference/raw (saved by fetch-site.mjs) into the local data and stylesheets used by the app.
import fs from 'node:fs'; import path from 'node:path';
const RAW = 'reference/raw', J = f => JSON.parse(fs.readFileSync(f, 'utf8')), out = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof d === 'string' ? d : JSON.stringify(d)); };
const html = n => { const f = `${RAW}/html/${n}.html`; return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };
const ent = s => s.replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
// asset lookup: remote basename -> local path
const local = new Map(); for (const d of ['images', 'banners', 'icons', 'products']) for (const f of fs.existsSync('public/assets/' + d) ? fs.readdirSync('public/assets/' + d) : []) local.set(f, `/assets/${d}/${f}`);
const base = u => decodeURIComponent(u.replace('{width}x', '1x1').split('?')[0].split('/').pop()).replace(/[^\w.\-]+/g, '_');
const img = u => local.get(base(u)) ?? local.get(base(u).replace(/_(1x1|\{width\}x|\d+x\d*)(@\dx)?(?=\.)/, '')) ?? null;
const cleanHtml = h => h.replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, '').replace(/ (class|id|data-[\w-]+|on\w+)="[^"]*"/g, '').replace(/https?:\/\/(www\.)?furniturecity\.com\.pk(?=\/)/g, '').replace(/((?:https?:)?\/\/[^"' ]*cdn[^"' ]*\.(?:png|jpe?g|webp|gif)[^"' ]*)/g, m => img(m) ?? m).trim();

// products
const raw = fs.readdirSync(RAW + '/json').filter(f => /^products-/.test(f)).sort().flatMap(f => J(`${RAW}/json/${f}`).products);
const details = {}, index = new Map();

// What the site sells. Anything not listed here is left out of the data, the menus and the homepage.
const KEEP = {
  'sofas': ['misa-2-seater-sofa', 's-20'],
  'l-shaped-sofa-sets': ['affleck-corner-sofa', 'l'],
  'double-beds': ['lukka-double-bed', 'kizer-double-bed'],
  'wardrobes': ['wr-01', 'casina-3-door-wardrobe'],
  'dining-tables-sets-1': ['bradt-dining-table', 'bryken-dining-table'],
  'side-end-tables': ['ahern-end-table', 'st-636-blk'],
  'study-tables': ['ct-1706', 'study-desk-ct-32', 'amy-study-desk', 'cm-20'],
  'computer-chairs': ['ahsia-office-chair', 'b-701', 'andel-office-chair', 'avera-office-chair'],
  'bookshelves': ['gs-57', 'alviso-kitchen-rack', 'axess-bookshelf', 'book-shelf-cb-09'],
  'bar-stools': ['aero-bar-stool'],
};
const KEPT = new Set(Object.values(KEEP).flat());
const live = href => { const m = href.match(/^\/collections\/([^/?]+)$/); return !m || m[1] === 'all' || m[1] in KEEP; };

const products = raw.filter(p => KEPT.has(p.handle)).map((p, i) => {
  index.set(p.handle, i);
  const text = ent((p.body_html || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  details[p.handle] = cleanHtml(p.body_html || '');
  const imgs = p.images.map(x => ({ id: x.id, src: img(x.src), r: +(x.height / x.width).toFixed(4), v: x.variant_ids })).filter(x => x.src);
  return { id: p.id, handle: p.handle, title: p.title.trim(), type: ent(p.product_type), vendor: p.vendor, tags: p.tags, created: p.published_at, text: text.slice(0, 190),
    option: p.options[0].name === 'Title' ? null : p.options[0].name,
    images: imgs.map(({ id, src, r }) => ({ id, src, r })),
    variants: p.variants.map(v => ({ id: v.id, title: v.title, price: +v.price, compare: +(v.compare_at_price || 0), sku: v.sku || '', available: v.available, image: v.featured_image?.id ?? null })) };
});
out('src/data/products/products.json', products); out('src/data/products/details.json', details);

// collections (product order = the store's own default "best selling" order)
const heads = {}; for (const m of html('collections').matchAll(/<a href="\/collections\/([^"]+)" class="db cat_grid_item__link"><div class="[^"]*"(?: data-bgset="([^"]+)")?/g)) heads[decodeURIComponent(m[1])] = m[2] ? img(m[2]) : null;
const source = new Map(J(RAW + '/json/collections.json').collections.map(c => [c.handle, c]));
const collections = Object.entries(KEEP).map(([handle, list]) => {
  const c = source.get(handle), ids = list.map(h => index.get(h));
  if (!c || ids.some(i => i === undefined)) throw new Error('Unknown collection or product in KEEP: ' + handle);
  const image = c.image ? img(c.image.src) : null;
  return { handle, title: c.title, description: cleanHtml(c.description || ''), image, cover: products[ids[0]].images[0].src, products: ids };
});
// Shopify's automatic /collections/all (alphabetical)
collections.push({ handle: 'all', title: 'Products', description: '', image: null, cover: null, products: products.map((p, i) => [p.title.toLowerCase(), i]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]) });
out('src/data/collections/collections.json', collections);

// navigation
const home = html('home'), navHtml = home.slice(home.indexOf('id="nt_menu_id"'), home.indexOf('</nav>'));
const nav = navHtml.split('<li id="item_').slice(1).map(s => {
  const top = s.match(/<a class="lh__1[^"]*" href="([^"]*)"[^>]*>([^<]*)/), width = +(s.match(/style="width:(\d+)px/) || [])[1] || 750;
  const columns = s.split('<div id="bk_').slice(1).map(b => { const h = b.match(/(col-\d+)"><a href="([^"]*)"[^>]*>([^<]*)/); return { col: h[1], href: h[2], title: ent(h[3]), links: [...b.matchAll(/<li class="menu-item"><a href="([^"]*)">([^<]*)/g)].map(m => ({ href: m[1], title: ent(m[2]) })) }; });
  return { title: ent(top[2]), href: top[1], width, columns };
});
const mh = fs.existsSync('reference/inspection-notes/mobile-menu.html') ? fs.readFileSync('reference/inspection-notes/mobile-menu.html', 'utf8') : '';
const mobile = mh.split(/(?=<li id="item_)/).slice(1).filter(s => !/menu-item-btns|menu-item-infos/.test(s.slice(0, 140))).map(s => {
  const a = t => { const m = t.match(/<a href="([^"]*)"[^>]*>(?:<span class="nav_link_txt[^"]*">)?([^<]*)/); return { href: m[1], title: ent(m[2]).trim() }; };
  return { ...a(s), children: s.split(/(?=<li class="menu-item item-level-1)/).slice(1).map(c => ({ ...a(c), children: c.split(/(?=<li class="menu-item item-level-2)/).slice(1).map(a) })) };
});
const trimLinks = l => l.filter(x => x.href && x.href !== '#' && live(x.href) && !/designo\.com\.pk/.test(x.href));
const ok = h => (h && live(h) ? h : '');
const DINING = { href: '/collections/dining-tables-sets-1', title: 'Dining Tables & Sets' }; // the original menus linked to separate per-size collections
const table = m => (/^dining$/i.test(m.title) ? [{ col: 'col-6', href: '', title: 'Dining Tables', links: [DINING], children: [DINING] }] : []);
const desktop = nav.map(m => ({ ...m, columns: [...table(m), ...m.columns] })).map(m => ({ ...m, href: ok(m.href), columns: m.columns.map(c => ({ ...c, href: ok(c.href), links: trimLinks(c.links) })).filter(c => c.links.length || (c.href && c.href !== '#')) })).filter(m => m.columns.length && !/designo/.test(m.href));
// menu columns share the row evenly, and narrow menus get narrower
for (const m of desktop) { const n = m.columns.length; m.width = n === 1 ? 260 : Math.max(420, n * 190); for (const c of m.columns) c.col = `col-${12 / n}`; }
const phone = mobile.map(m => ({ ...m, children: [...table(m), ...m.children] })).map(m => ({ ...m, href: ok(m.href), children: m.children.map(c => ({ title: c.title, href: c.href === '/collections/l-shaped-sofa-sets' ? '' : ok(c.href), children: trimLinks(c.children) })).filter(c => c.children.length || (c.href && c.href !== '#')) })).filter(m => m.children.length || (m.href && m.href !== '#' && !/designo/.test(m.href)));
out('src/data/navigation/navigation.json', { desktop, mobile: phone });

// homepage
const slides = [...home.matchAll(/dek_img_slide">[\s\S]*?data-bgset="([^"]+)"[\s\S]*?mb_img_slide">[\s\S]*?data-bgset="([^"]+)"[\s\S]*?<a href="([^"]+)"/g)].map(m => ({ desktop: img(m[1]), mobile: img(m[2]), href: m[3] }));
const brands = [...home.matchAll(/brand_item nt_[^>]*><a href="([^"]+)"[^>]*><img src="[^"]*viewBox%3D%220%200%20(\d+)%20(\d+)[^"]*" data-src="([^"]+)"/g)].map(m => ({ href: m[1], w: +m[2], h: +m[3], src: img(m[4]) }));
// the last icon is labelled "Office Sofas"; the one labelled "Sofas" now opens Sofas
const shownBrands = brands.filter(b => !b.href.endsWith('/sofas')).map(b => b.href.endsWith('/l-shaped-sofa-sets') ? { ...b, href: '/collections/sofas' } : (b.href.endsWith('/executive-chairs') ? { ...b, href: '/collections/computer-chairs' } : b)).filter(b => live(b.href));
const tabs = [ // chosen by hand until there are real sales figures; "newest" picks the latest products
  { title: 'Featured Products', newest: false, products: ['affleck-corner-sofa', 'bryken-dining-table', 'casina-3-door-wardrobe', 's-20'] },
  { title: 'New Arrivals', newest: true, products: [] },
  { title: 'Popular Products', newest: false, products: ['misa-2-seater-sofa', 'amy-study-desk', 'ahern-end-table', 'b-701'] },
];
const pins = [...home.matchAll(/pin__type_(url_\w+) pa[\s\S]*?<a href='([^']+)'/g)].map(m => { const s = home.match(new RegExp(`\\.pin__type_${m[1]} \\{transform: translate\\(-(\\d+)%, -(\\d+)%\\)`)); return { href: m[2], left: +s[1], top: +s[2] }; });
out('src/data/home.json', { slides, brands: shownBrands, tabs, pins });

// content pages
const pages = {};
for (const h of ['home-furniture', 'about-us', 'terms-conditions', 'returns-policy-detail', 'client-list', 'faq']) {
  const d = html('pages-' + h), title = ent((d.match(/<h1 class="mb__5 cw"[^>]*>([^<]*)/) || [, h])[1]); const i = d.indexOf('rtet4">', d.indexOf('__main"')); const j = d.indexOf('<footer id="nt_footer"');
  pages['pages/' + h] = { title, docTitle: ent((d.match(/<title>([\s\S]*?)<\/title>/) || [, title])[1]).trim(), html: i > 0 && i < j ? cleanHtml(d.slice(i + 7, j)).replace(/(\s*<\/div>)+\s*$/, '') : '' };
}
pages['pages/faq'].html = fs.readFileSync('scripts/content/faq.html', 'utf8'); // edited by hand
pages['pages/returns-policy-detail'].title = 'Return Policy';
out('src/data/pages.json', pages);

// theme stylesheets with local asset URLs
const fix = c => c.replace(/url\((['"]?)(?!data:|https?:|\/\/|\/)([^'")]+)\1\)/g, (m, q, f) => { const n = f.split(/[?#]/)[0]; return /^(la-|fakalles|iconKalles|Pe-icon)/.test(n) ? `url("/assets/fonts/${f}")` : `url("/assets/icons/${n}")`; }).replace(/src:url\("[^"]*\.eot[^"]*"\);/g, '').replace(/url\("[^"]*\.eot[^"]*"\) ?format\(['"]embedded-opentype['"]\),/g, '');
for (const f of ['pre_theme', 'style', 'theme', 'line-awesome']) out(`src/styles/theme/${f}.css`, fix(fs.readFileSync(`${RAW}/css/${f}.css`, 'utf8')));
let g = fs.readFileSync(`${RAW}/css/google-fonts.css`, 'utf8'); fs.mkdirSync('public/assets/fonts', { recursive: true });
for (const u of new Set(g.match(/https:\/\/fonts\.gstatic[^)]+/g))) { const n = u.split('/').slice(-3).join('-'); if (!fs.existsSync('public/assets/fonts/' + n)) fs.writeFileSync('public/assets/fonts/' + n, Buffer.from(await (await fetch(u)).arrayBuffer())); g = g.replaceAll(u, '/assets/fonts/' + n); }
out('src/styles/theme/google-fonts.css', g);
out('src/styles/theme/whatsapp.css', fix(fs.readFileSync(`${RAW}/css/whatsapp.css`, 'utf8')));
console.log({ products: products.length, noImage: products.filter(p => !p.images.length).length, collections: collections.length, filled: collections.filter(c => c.products.length).length, nav: nav.map(n => n.title + ':' + n.columns.length), mobile: mobile.length, slides, brands: brands.length, brandMissing: brands.filter(b => !b.src).length, tabs, pins, pagesX: Object.entries(pages).map(([k, v]) => k + ':' + v.title + ':' + v.html.length) });
