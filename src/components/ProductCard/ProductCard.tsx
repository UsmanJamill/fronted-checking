'use client';
import Link from 'next/link';
import { useState } from 'react';
import { discount, galleryFor, isAvailable, swatchStyle, thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { BgPhoto } from '../Common/Photo';
import { CardPrice } from '../Common/Price';

function Actions({ product: p, tip }: { product: Product; tip: string }) {
  const { setModal, addToCart } = useShop();
  const one = p.variants.length === 1, stock = isAvailable(p);
  const text = !stock ? 'Read more' : one ? 'Add to cart' : 'Quick Shop';
  const body = <><span className="tt_txt">{text}</span><i className="iccl iccl-cart" /><span>{text}</span></>;
  const cls = `pr pr_atc cd br__40 bgw tc dib cb chp ${tip}`;
  return (
    <>
      <a href={`/products/${p.handle}`} role="button" className={`pr nt_add_qv js_add_qv cd br__40 pl__25 pr__25 bgw tc dib ${tip}`} onClick={e => { e.preventDefault(); setModal({ kind: 'quickview', handle: p.handle, product: p }); }}><span className="tt_txt">Quick view</span><i className="iccl iccl-eye" /><span>Quick view</span></a>
      {stock ? <a href={`/products/${p.handle}`} role="button" className={cls} onClick={e => { e.preventDefault(); if (one) addToCart(p, p.variants[0]); else setModal({ kind: 'quickshop', handle: p.handle, product: p }); }}>{body}</a> : <Link href={`/products/${p.handle}`} prefetch={false} className={cls}>{body}</Link>}
    </>
  );
}

/** `cols` are the theme's grid classes; `list` adds the parts shown in the collection page's list view. */
export function ProductCard({ product: p, cols = 'col-lg-3 col-md-3 col-6', list = false }: { product: Product; cols?: string; list?: boolean }) {
  const [picked, setPicked] = useState<number | null>(null);
  const href = `/products/${p.handle}`, off = discount(p.variants[0]), stock = isAvailable(p);
  const chosen = p.variants.find(v => v.id === picked), [main, back] = chosen ? galleryFor(p, chosen) : p.images;
  const colours = p.option && p.variants.every(swatchStyle) ? p.variants : [];
  return (
    <div className={`${cols} pr_animated done mt__30 pr_grid_item${list ? ' pr_list_item' : ''} product nt_pr desgin__1`}><div className="product-inner pr">
      <div className="product-image pr oh lazyloadt4sed">
        {(off > 0 || !stock) && <span className="tc nt_labels pa pe_none cw">{!stock ? <span className="nt_label out_stock">Sold out</span> : <span className="onsale nt_label"><span>-{off}%</span></span>}</span>}
        <Link className="db" href={href} prefetch={false} aria-label={p.title}><BgPhoto className="pr_lazy_img main-img nt_img_ratio fc-contain" src={thumb(main.src, 640)} style={{ paddingTop: '100%' }} /></Link>
        {back && <div className="hover_img pa pe_none t__0 l__0 r__0 b__0 op__0"><BgPhoto className="pr_lazy_img back-img pa fc-contain" src={thumb(back.src, 640)} style={{ paddingTop: '100%' }} /></div>}
        <div className="hover_button op__0 tc pa flex column ts__03 des_btns_pr_1 has_sizelistt4_false has_2btnst4_pr"><Actions product={p} tip="ttip_nt tooltip_top_left" /></div>
      </div>
      <div className={`product-info${list ? '' : ' mt__15'}`}>
        <div className={list ? 'product-info__inner' : undefined}>
          <h3 className="product-title pr fs__14 mg__0 fwm"><Link className="cd chp" href={href} prefetch={false}>{p.title}</Link></h3>
          <CardPrice product={p} />
          {list && <div className="rte dn"><p className="mb__5">{p.text.length > 185 ? `${p.text.slice(0, 180)}...` : p.text}</p></div>}
          {colours.length > 1 && <div className="swatch__list_js swatch__list lh__1 nt_swatches_on_grid lazyloadt4sed">{colours.map((v, i) => (
            <span key={v.id} role="button" tabIndex={0} aria-label={v.title} className={`nt_swatch_on_bg swatch__list--item pr ttip_nt ${i ? 'tooltip_top' : 'tooltip_top_right'}${picked === v.id ? ' current__swatch' : ''}`} onClick={() => setPicked(v.id)} onKeyDown={e => e.key === 'Enter' && setPicked(v.id)}>
              <span className="tt_txt">{v.title}</span><span className="swatch__value lazyloadt4sed" style={swatchStyle(v)} /></span>
          ))}</div>}
        </div>
        {list && <div className="product-info__btns flex column mt__20"><Actions product={p} tip="ttip_nt_" /></div>}
      </div>
    </div></div>
  );
}
