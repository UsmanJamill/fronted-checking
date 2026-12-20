'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { isAvailable } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { CardPrice } from '../Common/Price';
import { ProductCard } from '../ProductCard/ProductCard';

/** Wishlist (grid) or compare (table), both kept in this browser. */
export function SavedProducts({ kind }: { kind: 'wishlist' | 'compare' }) {
  const shop = useShop(), want = shop[kind].join(','), [list, setList] = useState<Product[] | null>(null);
  useEffect(() => {
    if (!shop.ready) return; if (!want) { setList([]); return; }
    const c = new AbortController();
    fetch(`/api/products?handles=${want}`, { signal: c.signal }).then(r => r.json()).then(setList).catch(e => { if (e.name !== 'AbortError') setList([]); });
    return () => c.abort();
  }, [want, shop.ready]);
  if (!list) return <div className="container mt__60 mb__60"><div className="lds_bginfinity pr" /></div>;
  if (!list.length) return <div className="container mt__60 mb__60 empty_cart_page tc"><i className={`las la-${kind === 'wishlist' ? 'heart' : 'sync'} pr mb__30 fs__90`} /><h4 className="cart_page_heading mg__0 mb__20 tu fs__30">{kind === 'wishlist' ? 'Wishlist is empty.' : 'Compare list is empty.'}</h4><p>{kind === 'wishlist' ? "You don't have any products in the wishlist yet." : 'No products added to compare yet.'}<br />You will find a lot of interesting products on our &quot;Shop&quot; page.</p><p className="mb__15"><Link className="button button_primary tu" href="/collections/all">Return To Shop</Link></p></div>;
  if (kind === 'wishlist') return <div className="container mb__60"><div className="products nt_products_holder row row_pr_1 cdt_des_1 round_cd_false nt_cover ratio_nt position_8 space_30">{list.map(p => <ProductCard key={p.id} product={p} />)}</div></div>;
  const rows: [string, (p: Product) => React.ReactNode][] = [['Price', p => <CardPrice product={p} />], ['Availability', p => (isAvailable(p) ? 'In stock' : 'Out of stock')], ['Type', p => p.type || '-'], ['Options', p => (p.option ? `${p.option}: ${p.variants.map(v => v.title).join(', ')}` : '-')], ['SKU', p => p.variants[0].sku || 'N/A']];
  return (
    <div className="container mt__60 mb__60 fc-compare"><table><thead><tr><th />{list.map(p => <th key={p.id}><a href="#" role="button" className="fc-compare__rm" onClick={e => { e.preventDefault(); shop.toggle('compare', p.handle); }}>Remove</a><ProductCard product={p} cols="" /></th>)}</tr></thead>
      <tbody>{rows.map(([t, f]) => <tr key={t}><th scope="row">{t}</th>{list.map(p => <td key={p.id}>{f(p)}</td>)}</tr>)}</tbody></table></div>
  );
}
