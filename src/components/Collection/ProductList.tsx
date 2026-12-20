'use client';
import { SlidersHorizontal } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { money } from '@/lib/format';
import type { ListResult, Product } from '@/lib/types';
import { Drawer } from '../Common/Drawer';
import { ProductCard } from '../ProductCard/ProductCard';

const SORTS = [['', 'Recommended'], ['price-ascending', 'Price, low to high'], ['price-descending', 'Price, high to low'], ['created-descending', 'Newest first'], ['title-ascending', 'Name, A to Z']];
interface Filters { stock: string[]; min: string; max: string }
const NONE: Filters = { stock: [], min: '', max: '' };

/** Sort, filters and an endlessly loading product grid, for collections and search. */
export function ProductList({ source, initial }: { source: Record<string, string>; initial: ListResult }) {
  const [sort, setSort] = useState(''), [filters, setFilters] = useState<Filters>(NONE), [panel, setPanel] = useState(false);
  const [items, setItems] = useState<Product[]>(initial.products), [total, setTotal] = useState(initial.total), [more, setMore] = useState(initial.hasMore), [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), run = useRef(0), foot = useRef<HTMLDivElement>(null), loaded = useRef<string | null>(null);
  const q = new URLSearchParams(source);
  if (sort) q.set('sort_by', sort); filters.stock.forEach(s => q.append('availability', s)); if (filters.min) q.set('min', filters.min); if (filters.max) q.set('max', filters.max);
  const query = q.toString(), active = filters.stock.length + (filters.min || filters.max ? 1 : 0);

  const load = useCallback(async (n: number) => {
    const id = ++run.current; setBusy(true); setFailed(false);
    try {
      const r = await fetch(`/api/list?${query}&page=${n}`); if (!r.ok) throw new Error(String(r.status));
      const d: ListResult = await r.json(); if (id !== run.current) return;
      setItems(o => (n === 1 ? d.products : [...o, ...d.products])); setTotal(d.total); setMore(d.hasMore); setPage(n);
    } catch { if (id === run.current) setFailed(true); } finally { if (id === run.current) setBusy(false); }
  }, [query]);
  useEffect(() => { // the server already rendered the first, unfiltered page
    if (loaded.current === null) { loaded.current = query; return; }
    if (loaded.current !== query) { loaded.current = query; void load(1); }
  }, [query, load]);
  useEffect(() => {
    const el = foot.current; if (!el || !more || busy || failed) return;
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) void load(page + 1); }, { rootMargin: '400px' });
    io.observe(el); return () => io.disconnect();
  }, [more, busy, failed, page, load]);

  const close = useCallback(() => setPanel(false), []);
  const apply = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const d = new FormData(e.currentTarget); setFilters({ stock: d.getAll('stock').map(String), min: String(d.get('min') ?? ''), max: String(d.get('max') ?? '') }); setPanel(false); };
  return (
    <div className="wrap page">
      <div className="toolbar"><p>{total} {total === 1 ? 'product' : 'products'}</p>{active > 0 && <button type="button" className="link" onClick={() => setFilters(NONE)}>Clear filters</button>}
        <button type="button" className="btn is-line is-small" onClick={() => setPanel(true)}><SlidersHorizontal size={18} />Filter{active > 0 && ` (${active})`}</button>
        <label>Sort by<select value={sort} onChange={e => setSort(e.target.value)}>{SORTS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label></div>
      <div className="grid" aria-busy={busy}>{items.map(p => <ProductCard key={p.id} product={p} />)}</div>
      {!items.length && !busy && !failed && <div className="empty"><h2>No products match these filters</h2><button type="button" className="btn" onClick={() => setFilters(NONE)}>Clear filters</button></div>}
      {failed && <div className="empty"><p>Products could not be loaded.</p><button type="button" className="btn" onClick={() => load(items.length ? page + 1 : 1)}>Try again</button></div>}
      <div ref={foot}>{busy && <div className="spinner" role="status" aria-label="Loading" />}</div>
      <Drawer open={panel} onClose={close} title="Filter" side="left"><form key={JSON.stringify(filters)} className="filters" onSubmit={apply}>
        <fieldset><legend>Availability</legend>{initial.facets.availability.map(f => <label key={f.value} className="check"><input type="checkbox" name="stock" value={f.value} defaultChecked={filters.stock.includes(f.value)} />{f.value} ({f.count})</label>)}</fieldset>
        <fieldset><legend>Price (PKR)</legend><div className="two"><label>From<input type="number" name="min" min={0} step="any" inputMode="numeric" placeholder="0" defaultValue={filters.min} /></label><label>To<input type="number" name="max" min={0} step="any" inputMode="numeric" placeholder={String(initial.facets.maxPrice)} defaultValue={filters.max} /></label></div><small className="muted">Highest price here: {money(initial.facets.maxPrice)}</small></fieldset>
        <button type="submit" className="btn">Show products</button><button type="button" className="btn is-line" onClick={() => { setFilters(NONE); setPanel(false); }}>Clear filters</button>
      </form></Drawer>
    </div>
  );
}
