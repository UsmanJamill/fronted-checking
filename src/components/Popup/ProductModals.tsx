'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { discount, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { ContactForm } from '../Common/ContactForm';
import { PriceParts } from '../Common/Price';
import { ProductForm } from '../Product/ProductForm';
import { Badge } from '../Product/ProductView';
import { useVariant } from '../Product/useVariant';
import { ProductGallery } from '../ProductGallery/ProductGallery';
import { Modal } from './Modal';

type Full = Product & { description: string };

/** Quick view, quick shop and "Ask a Question". */
export function ProductModals() {
  const { modal, setModal } = useShop(), [p, setP] = useState<Full | null>(null), [failed, setFailed] = useState(false);
  const handle = modal?.handle;
  useEffect(() => {
    setP(null); setFailed(false); if (!handle) return;
    const c = new AbortController();
    fetch(`/api/products?details=1&handles=${handle}`, { signal: c.signal }).then(r => r.json()).then(d => (d[0] ? setP(d[0]) : setFailed(true))).catch(e => { if (e.name !== 'AbortError') setFailed(true); });
    return () => c.abort();
  }, [handle]);
  if (!modal) return null;
  const close = () => setModal(null), label = { quickview: 'Quick view', quickshop: 'Quick shop', ask: 'Ask a Question' }[modal.kind];
  return (
    <Modal onClose={close} label={label}>
      {!p ? <div className="fc-modal-load bgw">{failed ? <p>This product could not be loaded.</p> : <div className="lds_bginfinity pr" />}</div>
        : modal.kind === 'quickview' ? <QuickView key={p.id} p={p} close={close} /> : modal.kind === 'quickshop' ? <QuickShop key={p.id} p={p} close={close} replace={modal.replace} /> : <Ask p={p} />}
    </Modal>
  );
}

function QuickView({ p, close }: { p: Full; close: () => void }) {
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

function QuickShop({ p, close, replace }: { p: Full; close: () => void; replace?: number }) {
  const { cart } = useShop(), line = cart.find(l => l.variantId === replace);
  const [v, setV] = useVariant(p, replace), img = p.images.find(i => i.id === v.image) ?? p.images[0], off = discount(v);
  return (
    <div className="pp_qs" id="content_quickview"><div className="wrap_qs_pr buy_qs_true">
      <div className="qs_imgs_i row al_center mb__30"><div className="col-auto cl_pr_img"><div className="pr oh qs_imgs_wrap"><div className="nt_bg_lz lazyloadt4sed fc-contain" style={{ paddingTop: '100%', backgroundImage: `url("${thumb(img.src, 256)}")` }} /></div></div>
        <div className="col cl_pr_title tc"><h3 className="product-title pr fs__16 mg__0 fwm"><Link className="cd chp" href={`/products/${p.handle}`} onClick={close}>{p.title}</Link></h3><span className="price"><PriceParts price={v.price} compare={v.compare} />{off > 0 && <span className="qs_label onsale cw"><span>-{off}%</span></span>}</span></div></div>
      <div className="qs_info_i tc"><div className="qs_swatch PR_no_pick_false"><ProductForm compact product={p} variant={v} onVariant={setV} replace={replace} startQty={line?.qty} buyNow={replace === undefined} /></div>
        <Link href={`/products/${p.handle}`} onClick={close} className="btn fwsb detail_link dib mt__15">View full details <i className="las la-arrow-right fs__18" /></Link></div>
    </div></div>
  );
}

const Ask = ({ p }: { p: Full }) => <div className="fc-ask bgw"><h3 className="tc mg__0 mb__20">Ask a Question</h3><ContactForm idPrefix="ask" subject={p.title} /></div>;
