'use client';
import { useEffect, useRef, useState } from 'react';
import { discount, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Badge } from '../Common/Badge';
import { Crumbs } from '../Common/PageHeading';
import { PriceParts } from '../Common/Price';
import { ProductGallery } from '../ProductGallery/ProductGallery';
import { ProductForm } from './ProductForm';
import { useVariant } from './useVariant';

export function ProductView({ product: p, description, crumb }: { product: Product; description: string; crumb?: { href: string; title: string } }) {
  const [v, setV] = useVariant(p), { viewed, setModal, ready, addToCart } = useShop(), form = useRef<HTMLDivElement>(null), [stuck, setStuck] = useState(false);
  useEffect(() => { if (ready) viewed(p.handle); }, [ready, viewed, p.handle]);
  useEffect(() => {
    const el = form.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0)); io.observe(el); return () => io.disconnect();
  }, []);
  const img = p.images.find(i => i.id === v.image) ?? p.images[0];
  return (
    <div className="wrap page"><Crumbs items={crumb ? [crumb] : [{ href: '/collections/all', title: 'All furniture' }]} current={p.title} />
      <div className="pdp"><ProductGallery product={p} imageId={p.option ? v.image : null} badge={<Badge off={discount(v)} soldOut={!v.available} />} />
        <div className="pdp__info"><h1>{p.title}</h1><PriceParts price={v.price} compare={v.compare} /><div ref={form}><ProductForm product={p} variant={v} onVariant={setV} /></div>
          <p className="muted">After you order, we call you to confirm. Pay cash on delivery or by bank transfer.</p>
          {description && <section><h2>Details</h2><div className="prose" dangerouslySetInnerHTML={{ __html: description }} /></section>}
          <p className="pdp__meta">{v.sku && <span>SKU: {v.sku}</span>}<button type="button" className="link" onClick={() => setModal({ kind: 'ask', handle: p.handle, title: p.title })}>Ask a question</button></p></div></div>
      {v.available && <div className={`stick${stuck ? ' is-on' : ''}`} inert={!stuck}><div className="wrap"><img src={thumb(img.src, 128)} alt="" width={52} height={52} /><div><strong>{p.title}</strong><PriceParts price={v.price} compare={v.compare} /></div><button type="button" className="btn" onClick={() => addToCart(p, v)}>Add to cart</button></div></div>}
    </div>
  );
}
