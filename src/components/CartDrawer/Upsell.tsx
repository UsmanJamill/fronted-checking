'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { discount, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Carousel } from '../Common/Carousel';
import { PriceParts } from '../Common/Price';

/** "You may also like" inside the cart drawer, based on the first item in the cart. */
export function Upsell() {
  const { cart, open, setModal } = useShop(), [list, setList] = useState<Product[]>([]), first = cart[0]?.handle;
  useEffect(() => {
    if (!first) return; const c = new AbortController();
    fetch(`/api/products?recommend=${first}`, { signal: c.signal }).then(r => r.json()).then(setList).catch(() => { /* optional section */ });
    return () => c.abort();
  }, [first]);
  const show = list.filter(p => !cart.some(l => l.handle === p.handle)).slice(0, 5);
  if (!show.length) return null;
  return (
    <div className="mini_cart_upsell"><div className="mini_cart_upsell__title tc cd">You may also like</div>
      <Carousel loop dots arrows className="mini_cart_upsell_items">{show.map(p => { const v = p.variants[0], off = discount(v); return (
        <div key={p.id} className="upsell_item"><div className="row no-gutters al_center">
          <div className="col-auto"><div className="upsell_item_img pr"><img src={thumb(p.images[0].src, 256)} className="w__100 fc-contain" width={80} height={80} alt="" /></div></div>
          <div className="col oh"><Link className="upsell_item__title db truncate" href={`/products/${p.handle}`} prefetch={false} onClick={() => open(null)}>{p.title}</Link><span className="price dib"><PriceParts price={v.price} compare={v.compare} />{off > 0 && <span className="onsale nt_label">-{off}%</span>}</span></div>
          <div className="col-auto"><a className="upsell_qv cd tc dib ttip_nt tooltip_left ts__03" href={`/products/${p.handle}`} role="button" onClick={e => { e.preventDefault(); setModal({ kind: 'quickview', handle: p.handle, product: p }); }}><span className="tt_txt">Quick view</span><i className="iccl iccl-eye" /></a></div>
        </div></div>); })}</Carousel></div>
  );
}
