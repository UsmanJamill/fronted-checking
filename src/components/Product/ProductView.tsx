'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { discount, money, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Quantity } from '../Cart/CartParts';
import { PriceParts } from '../Common/Price';
import { ProductGallery } from '../ProductGallery/ProductGallery';
import { ProductForm } from './ProductForm';
import { useVariant } from './useVariant';

export function Badge({ off, soldOut }: { off: number; soldOut: boolean }) {
  if (!off && !soldOut) return null;
  return <span className="tc nt_labels pa pe_none cw">{soldOut ? <span className="nt_label out_stock">Sold out</span> : <span className="onsale nt_label"><span>-{off}%</span></span>}</span>;
}

/** Same behaviour as the original store's counter: a random number, not a real visitor count. */
function ViewerCounter() {
  const [n, setN] = useState(0);
  useEffect(() => { const f = () => setN(1 + Math.floor(Math.random() * 20)); f(); const t = setInterval(f, 3000); return () => clearInterval(t); }, []);
  if (!n) return <div className="pr_counter cd" style={{ visibility: 'hidden' }}><i className="fs__20 las la-eye" /> 0</div>;
  return <div className="pr_counter cd"><i className="cd mr__5 fading_true fs__20 las la-eye" /><span className="count clc fwm cd">{n}</span> <span className="cd fwm">People</span> are viewing this right now </div>;
}

export function ProductView({ product: p, description, crumb }: { product: Product; description: string; crumb?: { href: string; title: string } }) {
  const [v, setV] = useVariant(p), { viewed, setModal, ready, addToCart } = useShop();
  const form = useRef<HTMLDivElement>(null), [stuck, setStuck] = useState(false), [qty, setQty] = useState(1);
  useEffect(() => { if (ready) viewed(p.handle); }, [ready, viewed, p.handle]);
  useEffect(() => {
    const f = () => setStuck(!!form.current && form.current.getBoundingClientRect().bottom < 0);
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  const off = discount(v), chosen = p.images.find(i => i.id === v.image) ?? p.images[0];
  return (
    <div className="shopify-section id_pr_summary"><div className="sp-single sp-single-4 des_pr_layout_1">
      <div className="bgbl pt__20 pb__20 lh__1 breadcrumb_pr_wrap"><div className="container"><div className="row al_center"><div className="col"><nav className="sp-breadcrumb" aria-label="Breadcrumb"><Link href="/" className="dib">Home</Link><i className="facl facl-angle-right" />{crumb && <><Link href={crumb.href} className="dib">{crumb.title}</Link><i className="facl facl-angle-right" /></>}{p.title}</nav></div></div></div></div>
      <div className="container container_cat cat_default sticky_des_false"><div className="row product mt__40"><div className="col-md-12 col-12 thumb_bottom"><div className="row mb__50 pr_sticky_content">
        <div className="col-md-6 col-12 pr product-images img_action_zoom pr_sticky_img"><ProductGallery product={p} imageId={p.option ? v.image : null} badge={<Badge off={off} soldOut={!v.available} />} /></div>
        <div className="col-md-6 col-12 product-infors pr_sticky_su"><div className="theiaStickySidebar"><div id="shopify-section-pr_summary" className="shopify-section summary entry-summary mt__30 sp-tabs">
          <h1 className="product_title entry-title" style={{ fontSize: 30 }}>{p.title}</h1>
          <div className="flex wrap fl_between al_center price-review"><p className="price_range"><PriceParts price={v.price} compare={v.compare} /></p></div>
          <div className="pr_short_des rtet4" dangerouslySetInnerHTML={{ __html: description }} />
          <div><p><strong>Note:</strong></p><p><strong>50%</strong> payment is required in advance. After placing an order, you will receive a call from one of our representatives.<br /></p></div>
          <ViewerCounter />
          <div ref={form}><ProductForm product={p} variant={v} onVariant={setV} /></div>
          <div className="extra-link mt__35 fwsb"><a className="ajax_pp_js cd chp" href="#" role="button" onClick={e => { e.preventDefault(); setModal({ kind: 'ask', handle: p.handle, title: p.title }); }}>Ask a Question</a></div>
          <div className="product_meta"><span className="sku_wrapper">SKU: <span className="sku value cb">{v.sku || 'N/A'}</span></span></div>
        </div></div></div>
      </div></div></div></div>
      {v.available && <div className={`fc-stick${stuck ? ' is-on' : ''}`} inert={!stuck}><div className="container flex al_center">
        <div className="fc-stick__pr flex al_center"><img src={thumb(chosen.src, 128)} alt="" width={65} height={65} /><div><h4 className="fs__14 mg__0 truncate">{p.title}</h4>{p.option && <select aria-label={p.option} value={v.id} onChange={e => setV(+e.target.value)}>{p.variants.filter(x => x.available).map(x => <option key={x.id} value={x.id}>{x.title} - {money(x.price)}</option>)}</select>}</div></div>
        <div className="sticky_atc_price price"><PriceParts price={v.price} compare={v.compare} /></div>
        <div className="variations_form fc-stick__act flex al_center"><div className="quantity pr qty__true"><Quantity value={qty} onChange={setQty} /></div><button type="button" className="single_add_to_cart_button button truncate" onClick={() => addToCart(p, v, qty)}>Add to cart</button></div>
      </div></div>}
    </div></div>
  );
}
