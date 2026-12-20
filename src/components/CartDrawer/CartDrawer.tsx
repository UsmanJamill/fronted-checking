'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FREE_SHIPPING, money } from '@/lib/format';
import { useShop } from '@/store/ShopProvider';
import { Upsell } from './Upsell';
import { Agree, MiniLine, ShippingBar } from '../Cart/CartParts';

type Tool = 'note' | 'ship' | 'dis' | null;

export function CartDrawer() {
  const { panel, open, cart, subtotal, note, coupon, setNote, setCoupon, notify } = useShop(), on = panel === 'cart', router = useRouter();
  const [tool, setTool] = useState<Tool>(null), [agree, setAgree] = useState(false), [draft, setDraft] = useState(''), [zip, setZip] = useState(''), [rates, setRates] = useState('');
  useEffect(() => { if (!on) setTool(null); }, [on]);
  const show = (t: Tool) => { setDraft(t === 'note' ? note : coupon); setRates(''); setTool(t); };
  const sheet = (t: Tool) => ({ className: `mini_cart_${t}${tool === t ? ' fc-open' : ' pe_none'}`, inert: tool !== t });
  const save = () => { if (tool === 'note') setNote(draft.trim()); else setCoupon(draft.trim()); setTool(null); };
  return (
    <div id="shopify-section-cart_widget" className="shopify-section"><div id="nt_cart_canvas" className={`nt_fk_canvas${on ? ' act_opened' : ''}`} aria-hidden={!on} inert={!on}>
      <form className={`nt_mini_cart nt_js_cart flex column h__100 btns_cart_1${tool ? ' ld_cart_tls' : ''}`} onSubmit={e => { e.preventDefault(); if (!agree) return notify('You must agree with the terms and conditions to check out.'); open(null); router.push('/checkout'); }}>
        <div className="mini_cart_header flex fl_between al_center"><div className="h3 widget-title tu fs__16 mg__0">Shopping cart</div><i className="close_pp pegk pe-7s-close ts__03 cd" role="button" aria-label="Close cart" onClick={() => open(null)} /></div>
        <div className="cart_threshold cart_thres_js"><ShippingBar subtotal={subtotal} /></div>
        <div className="mini_cart_wrap">
          <div className="mini_cart_content fixcl-scroll"><div className="fixcl-scroll-content">
            {!cart.length ? <div className="empty tc mt__40"><i className="las la-shopping-bag pr mb__10" /><p>Your cart is empty.</p><p className="return-to-shop mb__15"><Link className="button button_primary tu" href="/collections/all" onClick={() => open(null)}><span className="truncate">Return To Shop</span></Link></p></div> : <>
              <div className="mini_cart_items">{cart.map(l => <MiniLine key={l.variantId} line={l} />)}</div>
              <div className="mini_cart_tool tc">
                <div className="ttip_nt tooltip_top" role="button" tabIndex={0} onClick={() => show('note')}><i className={note ? 'las la-clipboard-list' : 'lar la-clipboard'} /><span className="tt_txt">{note ? 'Edit' : 'Add'} Order Note</span></div>
                <div className="ttip_nt tooltip_top" role="button" tabIndex={0} onClick={() => show('ship')}><i className="las la-truck-moving" /><span className="tt_txt">Estimate Shipping</span></div>
                <div className="ttip_nt tooltip_top" role="button" tabIndex={0} onClick={() => show('dis')}><i className="las la-tag" /><span className="tt_txt">Add A Coupon</span></div>
              </div><Upsell /></>}
          </div></div>
          {cart.length > 0 && <div className="mini_cart_footer js_cart_footer">
            <div className="total row fl_between al_center"><div className="col-auto"><strong>Subtotal:</strong></div><div className="col-auto tr"><div className="cart_tot_price">{money(subtotal)}</div></div></div>
            <Agree id="cart_agree" value={agree} onChange={setAgree} className="pr db mb__5 fs__12" />
            <Link href="/cart" className="button btn-cart tc mt__10 mb__10" onClick={() => open(null)}><span className="truncate">View cart</span></Link>
            <button type="submit" className="button btn-checkout mt__10 mb__10 truncate">Check Out</button>
          </div>}
        </div>
        <div {...sheet('note')}><label htmlFor="drawer-note" className="mb__5 dib">{note ? 'Edit' : 'Add'} Order Note</label><textarea id="drawer-note" placeholder="How can we help you?" value={tool === 'note' ? draft : note} onChange={e => setDraft(e.target.value)} />
          <input type="button" className="button btn_back mt__15 mb__10" value="Save" onClick={save} /><input type="button" className="button btn_back btn_back2" value="Cancel" onClick={() => setTool(null)} /></div>
        <div {...sheet('ship')}><div className="shipping_calculator"><h3>Estimate Shipping</h3>
          <p className="field"><label htmlFor="drawer-country">Country</label><select id="drawer-country"><option>Pakistan</option></select></p>
          <p className="field"><label htmlFor="drawer-zip">Postal/Zip Code</label><input id="drawer-zip" type="text" inputMode="numeric" value={zip} onChange={e => setZip(e.target.value)} /></p>
          <p className="field"><input type="button" className="get_rates button" value="Calculate Shipping" onClick={() => setRates(zip && !/^\d{5}$/.test(zip.trim()) ? 'Please enter a five-digit postal code.' : shippingText(subtotal))} /></p>
          <p className="field"><input type="button" className="button btn_back" value="Cancel" onClick={() => setTool(null)} /></p>{rates && <div role="status">{rates}</div>}</div></div>
        <div {...sheet('dis')}><div className="shipping_calculator"><h3>Add A Coupon</h3><p>Coupon code will work on checkout page</p>
          <p className="field"><input type="text" aria-label="Coupon code" placeholder="Coupon code" value={tool === 'dis' ? draft : coupon} onChange={e => setDraft(e.target.value)} /></p>
          <p className="field"><input type="button" className="button btn_back" value="Save" onClick={save} /></p><input type="button" className="button btn_back btn_back2" value="Cancel" onClick={() => setTool(null)} /></div></div>
      </form></div></div>
  );
}

/** The store publishes no rate table, so this only repeats its stated policy. */
export const shippingText = (subtotal: number) => subtotal >= FREE_SHIPPING ? 'Your order qualifies for free delivery in Lahore. For other cities, delivery is charged separately.' : `Delivery is charged separately and confirmed by phone. Delivery in Lahore is free for orders over ${money(FREE_SHIPPING)}.`;
