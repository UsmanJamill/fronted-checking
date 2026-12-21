'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { whatsappLink } from '@/lib/contact';
import { money, swatchStyle } from '@/lib/format';
import type { Product, Variant } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Quantity } from '../Cart/CartParts';

/** Option swatches, quantity, "Add to cart" and "Buy it now". */
export function ProductForm({ product: p, variant: v, onVariant, buyNow = true, compact = false, replace, startQty = 1 }: { product: Product; variant: Variant; onVariant: (id: number) => void; buyNow?: boolean; /** quick shop popup */ compact?: boolean; replace?: number; startQty?: number }) {
  const { addToCart, open } = useShop(), router = useRouter(), [qty, setQty] = useState(startQty);
  const orderOnWhatsApp = () => window.open(whatsappLink(['Hello Furniture City, I would like to order:', `${qty} x ${p.title}${p.option ? ` (${v.title})` : ''}`, `Total: ${money(v.price * qty)}`, `${location.origin}/products/${p.handle}`].join('\n')), '_blank', 'noopener');
  const colour = p.variants.every(swatchStyle), shown = p.variants.filter(x => x.available || x.id === v.id);
  return (
    <div className="btn-atc atc-slide btn_full_false PR_no_pick_false btn_des_1 btn_txt_3"><form className="nt_cart_form variations_form variations_form_ppr" onSubmit={e => { e.preventDefault(); if (v.available) addToCart(p, v, qty, replace); }}>
      {p.option && <div className="fimg_false variations mb__40 style__circle size_medium style_color des_color_1 remove_soldout_true"><div className={`swatch is-${colour ? 'color is-ntcolor' : 'label'}`}>
        <h4 className="swatch__title"><span>{p.option}: <span className="nt_name_current user_choose_js">{v.title}</span></span></h4>
        <ul className="swatches-select swatch__list_pr" role="radiogroup" aria-label={p.option}>{shown.map((x, i) => (
          <li key={x.id} role="radio" tabIndex={0} aria-checked={x.id === v.id} aria-label={x.title} className={`${colour ? `ttip_nt ${i ? 'tooltip_top' : 'tooltip_top_right'} ` : ''}nt-swatch swatch_pr_item${x.id === v.id ? ' is-selected' : ''}`} onClick={() => onVariant(x.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVariant(x.id); } }}>
            {colour ? <><span className="tt_txt">{x.title}</span><span className="swatch__value_pr pr lazyloadt4sed" style={swatchStyle(x)} /></> : <span className="swatch__value_pr">{x.title}</span>}</li>
        ))}</ul></div></div>}
      <div className={`variations_button in_flex column w__100${compact ? '' : ' buy_qv_true'}`}>
        <div className={compact ? 'flex al_center column' : 'flex wrap'}>
          {v.available ? <div className={`quantity pr order-1 qty__true ${compact ? 'mb__15' : 'mr__10'}`}><Quantity value={qty} onChange={setQty} /></div> : <span className="single_stt out_stock button pe_none order-2">Out of stock</span>}
          {v.available && <button type="submit" className={`single_add_to_cart_button button truncate js_frm_cart w__100 order-4${compact ? '' : ' mt__20'}`}><span className="txt_add">{replace === undefined ? 'Add to cart' : 'Replace item'}</span></button>}
        </div>
        {buyNow && v.available && <div className="shopify-payment-button"><button type="button" className="shopify-payment-button__button shopify-payment-button__button--unbranded" onClick={() => { addToCart(p, v, qty); open(null); router.push('/checkout'); }}>Buy it now</button></div>}
        {buyNow && !compact && v.available && <button type="button" className="button fc-wa" onClick={orderOnWhatsApp}><i className="lab la-whatsapp" /> Order on WhatsApp</button>}
      </div>
    </form></div>
  );
}
