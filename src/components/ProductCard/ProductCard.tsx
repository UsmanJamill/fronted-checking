'use client';
import { Eye, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { discount, isAvailable, swatch, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Badge } from '../Common/Badge';
import { CardPrice } from '../Common/Price';

export function ProductCard({ product: p }: { product: Product }) {
  const { setModal, addToCart } = useShop(), [picked, setPicked] = useState<number | null>(null);
  const href = `/products/${p.handle}`, stock = isAvailable(p), one = p.variants.length === 1, main = p.images.find(i => i.id === picked) ?? p.images[0], back = p.images[1];
  const view = () => setModal({ kind: 'quickview', handle: p.handle });
  return (
    <article className="card"><div className="card__img"><Link href={href} prefetch={false} tabIndex={-1} aria-hidden><img src={thumb(main.src, 640)} alt="" loading="lazy" />{back && <img className="card__back" src={thumb(back.src, 640)} alt="" loading="lazy" />}</Link>
        <Badge off={discount(p.variants[0])} soldOut={!stock} />
        <div className="card__act"><button type="button" className="round card__view" aria-label={`Quick view of ${p.title}`} onClick={view}><Eye /></button>{stock && <button type="button" className="round is-brand" aria-label={one ? `Add ${p.title} to cart` : `Choose options for ${p.title}`} onClick={() => (one ? addToCart(p, p.variants[0]) : view())}><ShoppingCart /></button>}</div></div>
      <h3><Link href={href} prefetch={false}>{p.title}</Link></h3><CardPrice product={p} />
      {p.option === 'Color' && <div className="dots">{p.variants.map(v => <button key={v.id} type="button" aria-label={v.title} title={v.title} style={{ background: swatch(v.title) }} onClick={() => setPicked(v.image)} />)}</div>}
      {p.option && p.option !== 'Color' && <small className="muted">{p.variants.length} options</small>}
    </article>
  );
}
