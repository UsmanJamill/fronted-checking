'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { discount } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Badge } from '../Common/Badge';
import { ContactForm } from '../Common/ContactForm';
import { PriceParts } from '../Common/Price';
import { ProductForm } from '../Product/ProductForm';
import { useVariant } from '../Product/useVariant';
import { ProductGallery } from '../ProductGallery/ProductGallery';
import { Modal } from './Modal';

/** Quick view (also used to change a cart line) and "Ask a question". */
export function ProductModals() {
  const { modal, setModal } = useShop(), [p, setP] = useState<Product | null>(null), [failed, setFailed] = useState(false), handle = modal?.handle;
  useEffect(() => {
    setP(null); setFailed(false); if (!handle) return;
    const c = new AbortController();
    fetch(`/api/products?handles=${handle}`, { signal: c.signal }).then(r => r.json()).then(d => (d[0] ? setP(d[0]) : setFailed(true))).catch(e => { if (e.name !== 'AbortError') setFailed(true); });
    return () => c.abort();
  }, [handle]);
  if (!modal) return null;
  const close = () => setModal(null);
  if (modal.kind === 'ask') return <Modal onClose={close} label="Ask a question"><h2>Ask a question</h2><p className="muted">About {modal.title}</p><ContactForm idPrefix="ask" subject={modal.title} /></Modal>;
  return <Modal wide onClose={close} label="Quick view">{p ? <QuickView key={p.id} p={p} close={close} replace={modal.replace} /> : failed ? <p>This product could not be loaded.</p> : <div className="spinner" />}</Modal>;
}

function QuickView({ p, close, replace }: { p: Product; close: () => void; replace?: number }) {
  const { cart } = useShop(), [v, setV] = useVariant(p, replace), line = cart.find(l => l.variantId === replace);
  return (
    <div className="quick"><ProductGallery quick product={p} imageId={p.option ? v.image : null} badge={<Badge off={discount(v)} soldOut={!v.available} />} />
      <div><h2>{p.title}</h2><PriceParts price={v.price} compare={v.compare} /><p>{p.text.length > 185 ? `${p.text.slice(0, 180)}…` : p.text}</p><ProductForm quick product={p} variant={v} onVariant={setV} replace={replace} startQty={line?.qty} /><Link href={`/products/${p.handle}`} onClick={close}>View full details</Link></div></div>
  );
}
