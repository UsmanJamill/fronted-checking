'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { money } from '@/lib/format';
import { useShop } from '@/store/ShopProvider';
import { PriceParts } from '../Common/Price';
import { Agree, Bin, lineImage, Pencil, Quantity, ShippingBar } from './CartParts';
import { shippingText } from '../CartDrawer/CartDrawer';

export function CartPage() {
  const { cart, subtotal, note, coupon, setNote, setCoupon, setQty, setModal, notify, ready } = useShop(), router = useRouter();
  const [agree, setAgree] = useState(false), [zip, setZip] = useState(''), [rates, setRates] = useState('');
  if (!ready) return <div className="shopify-section container mt__60" style={{ minHeight: 400 }}><div className="lds_bginfinity pr" /></div>;
  if (!cart.length) return (
    <div className="shopify-section cart_page_section container mt__60 id_main_cart"><div className="empty_cart_page tc"><i className="las la-shopping-bag pr mb__30 fs__90" /><h4 className="cart_page_heading mg__0 mb__20 tu fs__30">Your cart is empty.</h4>
      <div className="cart_page_txt">Before proceed to checkout you must add some products to your shopping cart.<br /> You will find a lot of interesting products on our &quot;Shop&quot; page.</div><div className="mt__30" />
      <p className="mb__15"><Link className="button button_primary tu" href="/collections/all">Return To Shop</Link></p><div className="cart_threshold"><ShippingBar subtotal={0} /></div></div></div>
  );
  return (
    <div className="shopify-section cart_page_section container mt__60 id_main_cart"><form className="frm_cart_ajax_true frm_cart_page nt_js_cart pr oh" onSubmit={e => { e.preventDefault(); if (!agree) return notify('You must agree with the terms and conditions to check out.'); router.push('/checkout'); }}>
      <div className="cart_header"><div className="row al_center"><div className="col-5">Product</div><div className="col-3 tc">Price</div><div className="col-2 tc">Quantity</div><div className="col-2 tc tr_md">Total</div></div></div>
      <div className="cart_items js_cat_items">{cart.map(l => { const href = `/products/${l.handle}`; return (
        <div key={l.variantId} className="cart_item js_cart_item"><div className="row al_center">
          <div className="col-12 col-md-12 col-lg-5"><div className="page_cart_info flex al_center"><Link href={href} prefetch={false}><img className="w__100" width={120} src={lineImage(l)} alt={l.title} /></Link>
            <div className="mini_cart_body ml__15"><h5 className="mini_cart_title mg__0 mb__5"><Link href={href} prefetch={false}>{l.title}</Link></h5>{l.variant && <div className="mini_cart_meta"><p className="cart_meta_variant">{l.option}: <strong>{l.variant}</strong></p></div>}
              <div className="mini_cart_tool mt__10"><a href="#" role="button" className="cart_ac_edit ttip_nt tooltip_top_right" onClick={e => { e.preventDefault(); setModal({ kind: 'quickshop', handle: l.handle, replace: l.variantId }); }}><span className="tt_txt">Edit this item</span><Pencil /></a><a href="#" role="button" className="cart_ac_remove js_cart_rem ttip_nt tooltip_top_right" onClick={e => { e.preventDefault(); setQty(l.variantId, 0); }}><span className="tt_txt">Remove this item</span><Bin /></a></div></div></div></div>
          <div className="col-12 col-md-4 col-lg-3 tc__ tc_lg"><div className="cart_meta_prices price"><div className="cart_price"><PriceParts price={l.price} compare={l.compare} /></div></div></div>
          <div className="col-12 col-md-4 col-lg-2 tc mini_cart_actions"><div className="quantity pr mr__10 qty__true"><Quantity value={l.qty} removable label={`Quantity of ${l.title}`} onChange={n => setQty(l.variantId, n)} /></div></div>
          <div className="col-12 col-md-4 col-lg-2 tc__ tr_lg"><span className="cart-item-price fwm cd js_tt_price_it">{money(l.price * l.qty)}</span></div>
        </div></div>); })}</div>
      <div className="cart__footer mt__60 mb__80"><div className="row">
        <div className="col-12 col-md-6 cart_actions tl_md tc order-md-2 order-2 mb__50"><label htmlFor="cart-note" className="cart-note__label dib cd mb__10">{note ? 'Edit' : 'Add'} Order Note</label><textarea id="cart-note" className="cart-note__input" placeholder="How can we help you?" value={note} onChange={e => setNote(e.target.value)} />
          <label htmlFor="couponcode" className="cart-couponcode__label db cd mt__20 mb__10">Coupon:</label><p>Coupon code will work on checkout page</p><input type="text" id="couponcode" placeholder="Coupon code" value={coupon} onChange={e => setCoupon(e.target.value)} /></div>
        <div className="col-12 tr_md tc order-md-4 order-4 col-md-6"><div className="fs__14 cd"><ShippingBar subtotal={subtotal} /></div>
          <div className="total row in_flex fl_between al_center cd fs__18 tu"><div className="col-auto"><strong>Subtotal:</strong></div><div className="col-auto tr fs__20 fwm"><div className="cart_tot_price">{money(subtotal)}</div></div></div><div className="clearfix" />
          <p className="db txt_tax_ship mb__5">Taxes, shipping and discounts codes calculated at checkout </p><Agree id="cart_agree_page" value={agree} onChange={setAgree} className="pr dib mb__5 t4s_agree_wrap" /><div className="clearfix" />
          <button type="submit" className="btn_checkout button button_primary tu mt__10 mb__10 w__100">Check Out</button></div>
      </div></div></form>
      <div className="shipping_calculator shipping_calc_page"><h3 className="mg__0 tc mt__20 mb__20 truncate">Estimate Shipping</h3><div className="row al_center fl_center">
        <p className="field col-lg-3 col-md-4 col-12"><label htmlFor="cart-country">Country</label><select id="cart-country"><option>Pakistan</option></select></p>
        <p className="field col-lg-3 col-md-4 col-12"><label htmlFor="cart-zip">Postal/Zip Code</label><input type="text" inputMode="numeric" id="cart-zip" value={zip} onChange={e => setZip(e.target.value)} /></p>
        <p className="field col-lg-3 col-md-6 col-12 mg__0"><input type="button" className="get_rates button" value="Calculate Shipping" onClick={() => setRates(zip && !/^\d{5}$/.test(zip.trim()) ? 'Please enter a five-digit postal code.' : shippingText(subtotal))} /></p></div>{rates && <div className="tc mt__20" role="status">{rates}</div>}</div></div>
  );
}
