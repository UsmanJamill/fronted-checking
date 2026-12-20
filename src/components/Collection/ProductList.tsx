'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { money } from '@/lib/format';
import type { Facet, ListResult, Product } from '@/lib/types';
import { SidePanel } from '../Popup/SidePanel';
import { ProductCard } from '../ProductCard/ProductCard';

const COLLECTION_SORTS = [['manual', 'Featured'], ['most-relevant', 'Most relevant'], ['best-selling', 'Best selling'], ['title-ascending', 'Alphabetically, A-Z'], ['title-descending', 'Alphabetically, Z-A'], ['price-ascending', 'Price, low to high'], ['price-descending', 'Price, high to low'], ['created-ascending', 'Date, old to new'], ['created-descending', 'Date, new to old']];
const SEARCH_SORTS = [['relevance', 'Relevance'], ['price-ascending', 'Price, low to high'], ['price-descending', 'Price, high to low']];
type View = { dk: string; tb: string; mb: string };
const VIEWS = { dk: ['listt4', '6', '4', '3', '15', '2'], tb: ['listt4', '6', '4', '3'], mb: ['listt4', '12', '6'] } as const;
const NAMES: Record<string, string> = { listt4: 'List view', '12': '1 column', '6': '2 columns', '4': '3 columns', '3': '4 columns', '15': '5 columns', '2': '6 columns' };
const KEY = 'furniture-city-view';

interface Props { source: Record<string, string>; initial: ListResult; search?: boolean }

/** Toolbar (filter, column switcher, sort) and endlessly scrolling product grid for collections and search. */
export function ProductList({ source, initial, search = false }: Props) {
  const sorts = search ? SEARCH_SORTS : COLLECTION_SORTS, defaultSort = search ? 'relevance' : 'best-selling';
  const [view, setView] = useState<View>({ dk: '3', tb: '3', mb: '6' }), [isList, setIsList] = useState(false), [wide, setWide] = useState(true);
  const [sort, setSort] = useState(defaultSort), [sortOpen, setSortOpen] = useState(false), [filterOpen, setFilterOpen] = useState(false);
  const [avail, setAvail] = useState<string[]>([]), [price, setPrice] = useState<[number, number] | null>(null);
  const [items, setItems] = useState<Product[]>(initial.products), [total, setTotal] = useState(initial.total), [more, setMore] = useState(initial.hasMore);
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false), [page, setPage] = useState(1);
  const loaded = useRef(''), run = useRef(0), foot = useRef<HTMLDivElement>(null), sortBox = useRef<HTMLDivElement>(null);
  const facets = initial.facets, src = JSON.stringify(source);

  const q = new URLSearchParams(source);
  if (sort !== defaultSort) q.set('sort_by', sort);
  avail.forEach(a => q.append('availability', a));
  if (price) { q.set('min', String(price[0])); q.set('max', String(price[1])); }
  const query = q.toString(), plain = new URLSearchParams(JSON.parse(src)).toString();

  const load = useCallback(async (p: number, replace: boolean) => {
    const id = ++run.current; setBusy(true); setFailed(false);
    try {
      const r = await fetch(`/api/list?${query}&page=${p}`); if (!r.ok) throw new Error(String(r.status));
      const d: ListResult = await r.json(); if (id !== run.current) return;
      setItems(o => (replace ? d.products : [...o, ...d.products])); setTotal(d.total); setMore(d.hasMore); setPage(p);
    } catch { if (id === run.current) setFailed(true); } finally { if (id === run.current) setBusy(false); }
  }, [query]);

  useEffect(() => { // the first, unfiltered page is already rendered by the server
    if (loaded.current === query || (!loaded.current && query === plain)) { loaded.current = query; return; }
    loaded.current = query; void load(1, true);
  }, [query, plain, load]);
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (v?.dk) setView(v); } catch { /* keep defaults */ } }, []);
  useEffect(() => {
    const el = foot.current; if (!el || !more || busy || failed) return;
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) void load(page + 1, false); }, { rootMargin: '300px' });
    io.observe(el); return () => io.disconnect();
  }, [more, busy, failed, page, load]);
  useEffect(() => {
    if (!sortOpen) return;
    const off = (e: MouseEvent) => { if (!sortBox.current?.contains(e.target as Node)) setSortOpen(false); };
    document.addEventListener('click', off); return () => document.removeEventListener('click', off);
  }, [sortOpen]);
  useEffect(() => {
    const calc = () => { setWide(innerWidth >= 1025); setIsList(view[innerWidth >= 1025 ? 'dk' : innerWidth >= 768 ? 'tb' : 'mb'] === 'listt4'); };
    calc(); addEventListener('resize', calc); return () => removeEventListener('resize', calc);
  }, [view]);

  const pick = (dev: keyof View, col: string) => { const v = { ...view, [dev]: col }; setView(v); localStorage.setItem(KEY, JSON.stringify(v)); };
  const active = avail.length + (price ? 1 : 0);
  const clear = () => { setAvail([]); setPrice(null); };
  const closeFilter = useCallback(() => setFilterOpen(false), []);
  const panel = (
    <div className="row wrap_filter">
      <div className="col-12 col-md-3 widget blockid_vendor"><h5 className="widget-title">Availability</h5><ul className="nt_filter_block nt_filter_style css_ntbar">{facets.availability.map((f: Facet) => { const yes = avail.includes(f.value); return <li key={f.value} className={yes ? 'active' : ''}><a href="#" role="checkbox" aria-checked={yes} onClick={e => { e.preventDefault(); setAvail(yes ? avail.filter(x => x !== f.value) : [...avail, f.value]); }}>{f.value}<span className="count_vr_filter"> ({f.count})</span></a></li>; })}</ul></div>
      {facets.maxPrice > 0 && <PriceFilter max={facets.maxPrice} value={price} onChange={setPrice} />}
    </div>
  );
  return (
    <div className={`container container_cat pop_default cat_default ${search ? 'mb__80' : 'mb__60'}`}>
      <div className={`cat_toolbar row fl_center al_center ${search ? 'mt__40 mb__10' : 'mt__30'}`}>
        <div className="cat_filter col"><a href="#" role="button" aria-expanded={filterOpen} className={`has_icon btn_filter mgr${filterOpen && wide ? ' opened' : ''}`} onClick={e => { e.preventDefault(); setFilterOpen(!filterOpen); }}><i className="iccl fwb iccl-filter fwb mr__5" />Filter{active ? ` (${active})` : ''}</a></div>
        <div className={`cat_view col-auto on_list_view_${isList}`}>
          {(['dk', 'tb', 'mb'] as const).map(dev => <div key={dev} className={`${dev === 'mb' ? 'flex dev_mobile' : `dn dev_${dev === 'dk' ? 'desktop' : 'tablet'}`} dev_view_cat`}>
            {VIEWS[dev].map((c, i) => <a key={c} href="#" role="button" aria-label={NAMES[c]} onClick={e => { e.preventDefault(); pick(dev, c); }} className={`pr${i < VIEWS[dev].length - 1 ? ' mr__10' : ''} cat_view_page${c === 'listt4' ? ' view_list' : ''} view_${c}${view[dev] === c ? ' active' : ''}`} />)}
          </div>)}
        </div>
        <div ref={sortBox} className={`cat_sortby cat_sortby_js col tr${sortOpen ? ' opended' : ''}`}>
          <a className="in_flex fl_between al_center sortby_pick" href="#" role="button" aria-expanded={sortOpen} onClick={e => { e.preventDefault(); setSortOpen(!sortOpen); }}><span className="sr_txt dn">{sorts.find(s => s[0] === sort)?.[1]}</span><span className="sr_txt_mb">Sort by</span><i className="ml__5 mr__5 facl facl-angle-down" /></a>
          <div className="nt_sortby dn"><svg className="ic_triangle_svg" viewBox="0 0 20 9" role="presentation"><path d="M.47108938 9c.2694725-.26871321.57077721-.56867841.90388257-.89986354C3.12384116 6.36134886 5.74788116 3.76338565 9.2467995.30653888c.4145057-.4095171 1.0844277-.40860098 1.4977971.00205122L19.4935156 9H.47108938z" fill="#ffffff" /></svg>
            <div className="h3 mg__0 tc cd tu ls__2 dn_lg db" onClick={() => setSortOpen(false)}>Sort by<i className="pegk pe-7s-close fs__50 ml__5" /></div>
            <div className="nt_ajaxsortby wrap_sortby">{sorts.map(([v, t]) => <a key={v} href="#" className={`truncate${v === sort ? ' selected' : ''}`} onClick={e => { e.preventDefault(); setSort(v); setSortOpen(false); }}>{t}</a>)}</div></div>
        </div>
      </div>
      {wide && filterOpen && <div className="fc-filter mt__30">{panel}</div>}
      {active > 0 && <div className="result_clear fc-clear mt__30"><span className="cp">{total}</span> Products Found <a href="#" role="button" className="clear_filter clear_all" onClick={e => { e.preventDefault(); clear(); }}>Clear All Filter</a></div>}
      <div className="row"><div className="col-lg-12 col-12">
        <div className={`on_list_view_${isList} products nt_products_holder row fl_center row_pr_1 cdt_des_1 round_cd_false nt_cover ratio_nt position_8 space_30 nt_default`} aria-busy={busy}>
          {items.map(p => <ProductCard key={p.id} product={p} list cols={`col-lg-${view.dk} col-md-${view.tb} col-${view.mb}`} />)}
        </div>
        {!items.length && !busy && !failed && <p className="cat_empty tc mt__60 mb__60 fs__18">No products were found matching your selection.</p>}
        {failed && <p className="tc mt__40">Products could not be loaded. <button type="button" className="button" onClick={() => load(items.length ? page + 1 : 1, !items.length)}>Try again</button></p>}
        <div ref={foot} className="products-footer tc mt__40">{busy && <div className="lds_bginfinity pr" />}</div>
      </div></div>
      {!wide && <SidePanel open={filterOpen} onClose={closeFilter} title="Filter"><div className="section_nt_filter">{panel}</div></SidePanel>}
    </div>
  );
}

function PriceFilter({ max, value, onChange }: { max: number; value: [number, number] | null; onChange: (v: [number, number] | null) => void }) {
  const [v, setV] = useState<[number, number]>(value ?? [0, max]);
  useEffect(() => setV(value ?? [0, max]), [value, max]);
  const commit = () => onChange(v[0] <= 0 && v[1] >= max ? null : v);
  const input = (i: 0 | 1, label: string) => <input type="range" aria-label={label} min={0} max={max} step="any" value={v[i]}
    onChange={e => { const raw = +e.target.value, n = raw >= max * 0.995 ? max : Math.round(raw / 500) * 500; setV(i ? [v[0], Math.max(n, v[0])] : [Math.min(n, v[1]), v[1]]); }} />;
  return (
    <div className="col-12 col-md-3 widget blockid_price"><h5 className="widget-title">Price</h5>
      <div className="fc-range" style={{ '--a': `${(v[0] / max) * 100}%`, '--b': `${(v[1] / max) * 100}%` } as CSSProperties}>{input(0, 'Lowest price')}{input(1, 'Highest price')}</div>
      <div className="price_slider_amount"><div className="price_label mb__15">Price: <span className="from">{money(v[0])}</span> — <span className="to">{money(v[1])}</span></div><button type="button" className="button price_slider_btn" onClick={commit}>Filter</button></div>
    </div>
  );
}
