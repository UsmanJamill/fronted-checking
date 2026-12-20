import 'server-only';
import products from '@/data/products/products.json';
import details from '@/data/products/details.json';
import collections from '@/data/collections/collections.json';
import { isAvailable, maxPrice, minPrice } from './format';
import type { Collection, ListQuery, ListResult, Product } from './types';

const all = products as Product[];
const cols = collections as Collection[];
const byHandle = new Map(all.map(p => [p.handle, p]));
const colByHandle = new Map(cols.map(c => [c.handle, c]));
export const PAGE_SIZE = 12;

export const allProducts = () => all;
export const getProduct = (handle: string) => byHandle.get(handle);
export const newest = (n: number) => [...all].sort((a, b) => b.created.localeCompare(a.created)).slice(0, n);
export const getDescription = (handle: string) => ((details as Record<string, string>)[handle] ?? '').replace(/<p>(?:\s|&nbsp;|<br\s*\/?>|<\/?span>)*<\/p>/g, ''); // without empty lines
export const allCollections = () => cols;
export const getCollection = (handle: string) => colByHandle.get(handle);
export const collectionProducts = (c: Collection) => c.products.map(i => all[i]);
export const productTypes = () => [...new Set(all.map(p => p.type).filter(Boolean))].sort();

/** Products from the same collections first, then the same type, then anything else in the shop. */
export function recommendations(p: Product, limit = 6) {
  const i = all.indexOf(p);
  const score = new Map<number, number>();
  for (const c of cols) if (c.handle !== 'all' && c.products.length < 200 && c.products.includes(i))
    for (const j of c.products) if (j !== i) score.set(j, (score.get(j) ?? 0) + 1 / Math.sqrt(c.products.length));
  for (const [j, s] of score) if (all[j].type === p.type) score.set(j, s + 1);
  const ranked = [...score].sort((a, b) => b[1] - a[1]).map(([j]) => all[j]);
  for (const same of [true, false]) for (const q of all) if (q !== p && (!same || q.type === p.type) && !ranked.includes(q)) ranked.push(q);
  return ranked.slice(0, limit);
}

export function searchProducts(q: string, type = '') {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const pool = type && type !== '*' ? all.filter(p => p.type === type) : all;
  if (!words.length) return type && type !== '*' ? pool : [];
  const scored: [number, Product][] = [];
  for (const p of pool) {
    const title = p.title.toLowerCase(), kind = p.type.toLowerCase();
    const rest = `${p.tags.join(' ')} ${p.text} ${p.variants.map(v => v.sku).join(' ')}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      const s = (title.includes(w) ? 10 : 0) + (title.startsWith(w) ? 3 : 0) + (kind.includes(w) ? 4 : 0) + (rest.includes(w) ? 1 : 0);
      if (!s) { score = 0; break; }
      score += s;
    }
    if (score) scored.push([score + (isAvailable(p) ? 0.5 : 0), p]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map(x => x[1]);
}

const SORTS: Record<string, (a: Product, b: Product) => number> = {
  'title-ascending': (a, b) => a.title.localeCompare(b.title),
  'title-descending': (a, b) => b.title.localeCompare(a.title),
  'price-ascending': (a, b) => minPrice(a) - minPrice(b),
  'price-descending': (a, b) => maxPrice(b) - maxPrice(a),
  'created-ascending': (a, b) => a.created.localeCompare(b.created),
  'created-descending': (a, b) => b.created.localeCompare(a.created),
};

export function parseQuery(sp: URLSearchParams): ListQuery {
  const num = (k: string) => { const v = sp.get(k); return v !== null && v !== '' && Number.isFinite(+v) ? +v : null; };
  return { sort: sp.get('sort_by') ?? '', availability: sp.getAll('availability'), types: sp.getAll('type_filter'), min: num('min'), max: num('max'), page: Math.max(1, num('page') ?? 1) };
}

/** Filters, sorts and pages a product list. Pages accumulate, as with the original's infinite scroll. */
export function listProducts(source: Product[], q: ListQuery): ListResult {
  const stock = (p: Product) => (isAvailable(p) ? 'In stock' : 'Out of stock');
  const count = (f: (p: Product) => string) => {
    const m = new Map<string, number>();
    for (const p of source) { const k = f(p); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
    return [...m].map(([value, n]) => ({ value, count: n }));
  };
  let list = source.filter(p =>
    (!q.availability.length || q.availability.includes(stock(p))) &&
    (!q.types.length || q.types.includes(p.type)) &&
    (q.min === null || maxPrice(p) >= q.min) && (q.max === null || minPrice(p) <= q.max));
  if (SORTS[q.sort]) list = [...list].sort(SORTS[q.sort]);
  const end = q.page * PAGE_SIZE;
  return {
    products: list.slice(end - PAGE_SIZE, end), total: list.length, hasMore: end < list.length,
    facets: { availability: ['In stock', 'Out of stock'].map(value => ({ value, count: source.filter(p => stock(p) === value).length })), types: count(p => p.type).sort((a, b) => a.value.localeCompare(b.value)), maxPrice: source.length ? Math.max(...source.map(maxPrice)) : 0 },
  };
}
