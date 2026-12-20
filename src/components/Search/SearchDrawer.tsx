'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { discount, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { CardPrice } from '../Common/Price';

export function SearchDrawer({ types }: { types: string[] }) {
  const { panel, open } = useShop(), on = panel === 'search';
  const [q, setQ] = useState(''), [type, setType] = useState('*'), [found, setFound] = useState<Product[] | null>(null), [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null), router = useRouter(), term = q.trim();
  useEffect(() => { if (on) { const t = setTimeout(() => input.current?.focus(), 250); return () => clearTimeout(t); } }, [on]);
  useEffect(() => {
    if (!term) { setFound(null); setBusy(false); return; }
    const c = new AbortController(); setBusy(true);
    const t = setTimeout(() => fetch(`/api/search?${new URLSearchParams({ q: term, product_type: type })}`, { signal: c.signal }).then(r => r.json()).then(d => { setFound(d); setBusy(false); }).catch(e => { if (e.name !== 'AbortError') { setFound([]); setBusy(false); } }), 250);
    return () => { clearTimeout(t); c.abort(); };
  }, [term, type]);
  const all = `/search?${new URLSearchParams({ q: term, ...(type !== '*' ? { product_type: type } : {}) })}`;
  return (
    <div id="nt_search_canvas" className={`nt_fk_canvas lazyloadt4sed${on ? ' act_opened' : ''}`} aria-hidden={!on} inert={!on}><div className="nt_mini_cart flex column h__100">
      <div className="mini_cart_header flex fl_between al_center"><h3 className="widget-title tu fs__16 mg__0">Search Our Site</h3><i className="close_pp pegk pe-7s-close ts__03 cd" role="button" aria-label="Close search" onClick={() => open(null)} /></div>
      <div className="mini_cart_wrap">
        <form className="search_header mini_search_frm pr js_frm_search" role="search" onSubmit={e => { e.preventDefault(); if (term) { open(null); router.push(all); } }}>
          <div className="frm_search_cat mb__20"><select aria-label="Category" value={type} onChange={e => setType(e.target.value)}><option value="*">All Categories</option>{types.map(t => <option key={t}>{t}</option>)}</select></div>
          <div className="frm_search_input pr oh"><input ref={input} className="search_header__input js_iput_search" autoComplete="off" type="text" name="q" placeholder="Search for products" value={q} onChange={e => setQ(e.target.value)} /><button className="search_header__submit js_btn_search" type="submit" aria-label="Search"><i className="iccl iccl-search" /></button></div>
        </form>
        {found && <div className="search_header__prs fwsb cd"><span>{found.length === 1 ? 'Search Result:' : 'Search Results:'}</span></div>}
        <div className="search_header__content mini_cart_content fixcl-scroll widget"><div className="fixcl-scroll-content product_list_widget">
          {busy && !found && [1, 2, 3, 4].map(i => <div key={i} className="row mb__10 pb__10"><div className="col-auto widget_img_pr"><div className="skeleton_img" /></div><div className="col widget_if_pr"><div className="skeleton_txt1" /><div className="skeleton_txt2" /></div></div>)}
          {found?.length === 0 && <p>No products were found matching your selection.</p>}
          {found?.map(p => { const off = discount(p.variants[0]); return (
            <div key={p.id} className="row mb__10 pb__10"><div className="col-auto widget_img_pr"><Link className="db pr oh" href={`/products/${p.handle}`} prefetch={false} onClick={() => open(null)}><img src={thumb(p.images[0].src, 256)} alt="" width={80} height={80} className="w__100 fc-cover" /></Link></div>
              <div className="col widget_if_pr"><Link className="product-title db" href={`/products/${p.handle}`} prefetch={false} onClick={() => open(null)}>{p.title}</Link><CardPrice product={p} />{off > 0 && <span className="onsale nt_label fc-mini-sale"><span>-{off}%</span></span>}</div></div>
          ); })}
          {!!found?.length && <Link href={all} onClick={() => open(null)} className="btn fwsb detail_link">View All <i className="las la-arrow-right fs__18" /></Link>}
        </div></div>
      </div></div></div>
  );
}
