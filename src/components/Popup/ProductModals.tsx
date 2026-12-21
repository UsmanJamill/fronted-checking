'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { discount, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { ContactForm } from '../Common/ContactForm';
import { BgPhoto } from '../Common/Photo';
import { PriceParts } from '../Common/Price';
import { ProductForm } from '../Product/ProductForm';
import { Badge } from '../Product/ProductView';
import { useVariant } from '../Product/useVariant';
import { ProductGallery } from '../ProductGallery/ProductGallery';
import { Modal } from './Modal';

/** Quick view, quick shop and "Ask a Question". Cards pass their product along, so these open without waiting. */
export function ProductModals() {
  const { modal, setModal } = useShop(), [found, setFound] = useState<Product | null>(null), [failed, setFailed] = useState(false);
  const handle = modal && modal.kind !== 'ask' && !modal.product ? modal.handle : ''; // only a cart line has to be looked up
  useEffect(() => {
    setFound(null); setFailed(false); if (!handle) return;
    const c = new AbortController();
    fetch(`/api/products?handles=${handle}`, { signal: c.signal }).then(r => r.json()).then(d => (d[0] ? setFound(d[0]) : setFailed(true))).catch(e => { if (e.name !== 'AbortError') setFailed(true); });
    return () => c.abort();
  }, [handle]);
  if (!modal) return null;
  const close = () => setModal(null), p = modal.product ?? (found?.handle === modal.handle ? found : null);
  if (modal.kind === 'ask') return <Modal onClose={close} label="Ask a Question"><div className="fc-ask bgw"><h3 className="tc mg__0 mb__20">Ask a Question</h3><ContactForm idPrefix="ask" subject={modal.title} /></div></Modal>;
  if (!p) return failed ? <Modal onClose={close} label="Not available"><div className="fc-modal-load bgw"><p>This product could not be loaded.</p></div></Modal> : null;
  return <Modal onClose={close} label={modal.kind === 'quickview' ? 'Quick view' : 'Quick shop'}>{modal.kind === 'quickview' ? <QuickView key={p.id} p={p} close={close} /> : <QuickShop key={p.id} p={p} close={close} replace={modal.replace} />}</Modal>;
}

function QuickView({ p, close }: { p: Product; close: () => void }) {
  const [v, setV] = useVariant(p);
  return (
    <div id="content_quickview"><div className="product-quickview single-product-content img_action_zoom kalles-quick-view-tt"><div className="row product-image-summary">
      <div className="col-lg-7 col-md-6 col-12 product-images pr oh"><ProductGallery quick product={p} imageId={p.option ? v.image : null} badge={<Badge off={discount(v)} soldOut={!v.available} />} /></div>
      <div className="col-lg-5 col-md-6 col-12 summary entry-summary pr"><div className="summary-inner gecko-scroll-quick"><div className="gecko-scroll-content-quick"><div id="shopify-section-pr_summary" className="shopify-section summary entry-summary">
        <h1 className="product_title entry-title tl" style={{ fontSize: 16 }}><Link href={`/products/${p.handle}`} onClick={close}>{p.title}</Link></h1>
        <div className="flex wrap fl_between al_center price-review"><p className="price_range"><PriceParts price={v.price} compare={v.compare} /></p></div>
        <div className="pr_short_des"><p className="mg__0">{p.text.length > 185 ? `${p.text.slice(0, 180)}...` : p.text}</p></div>
        <ProductForm product={p} variant={v} onVariant={setV} buyNow={false} />
        <Link href={`/products/${p.handle}`} onClick={close} className="btn fwsb detail_link">View full details <i className="las la-arrow-right fs__18" /></Link>
      </div></div></div></div>
    </div></div></div>
  );
}

function QuickShop({ p, close, replace }: { p: Product; close: () => void; replace?: number }) {
  const { cart } = useShop(), line = cart.find(l => l.variantId === replace);
  const [v, setV] = useVariant(p, replace), img = p.images.find(i => i.id === v.image) ?? p.images[0], off = discount(v);
  return (
    <div className="pp_qs" id="content_quickview"><div className="wrap_qs_pr buy_qs_true">
      <div className="qs_imgs_i row al_center mb__30"><div className="col-auto cl_pr_img"><div className="pr oh qs_imgs_wrap"><BgPhoto className="fc-contain" src={thumb(img.src, 256)} style={{ paddingTop: '100%' }} /></div></div>
        <div className="col cl_pr_title tc"><h3 className="product-title pr fs__16 mg__0 fwm"><Link className="cd chp" href={`/products/${p.handle}`} onClick={close}>{p.title}</Link></h3><span className="price"><PriceParts price={v.price} compare={v.compare} />{off > 0 && <span className="qs_label onsale cw"><span>-{off}%</span></span>}</span></div></div>
      <div className="qs_info_i tc"><div className="qs_swatch PR_no_pick_false"><ProductForm compact product={p} variant={v} onVariant={setV} replace={replace} startQty={line?.qty} buyNow={replace === undefined} /></div>
        <Link href={`/products/${p.handle}`} onClick={close} className="btn fwsb detail_link dib mt__15">View full details <i className="las la-arrow-right fs__18" /></Link></div>
    </div></div>
  );
}
