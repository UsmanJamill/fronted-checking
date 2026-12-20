'use client';
import Link from 'next/link';
import { money } from '@/lib/format';
import { useShop } from '@/store/ShopProvider';
import { lineImage } from './CartParts';

/** There is no payment backend: this summarises the order and hands it to the store over WhatsApp, email or phone. */
export function Checkout() {
  const { cart, subtotal, note, coupon, ready } = useShop();
  if (!ready) return <div className="lds_bginfinity pr" />;
  if (!cart.length) return <div className="tc"><p>Your cart is empty.</p><Link className="button button_primary tu" href="/collections/all">Return To Shop</Link></div>;
  const text = ['Hello Furniture City, I would like to order:', ...cart.map(l => `- ${l.qty} x ${l.title}${l.variant ? ` (${l.variant})` : ''}: ${money(l.price * l.qty)}`), `Subtotal: ${money(subtotal)}`, coupon && `Coupon: ${coupon}`, note && `Note: ${note}`].filter(Boolean).join('\n');
  return (
    <div className="fc-checkout">
      <p className="fc-form-msg is-error"><strong>Online checkout is not connected.</strong> Taking payments and recording orders needs a real backend (for example a Shopify store or a payment provider). No order has been placed and nothing has been charged.</p>
      <h3>Your order</h3>
      {cart.map(l => <div key={l.variantId} className="fc-checkout__line flex al_center"><img src={lineImage(l)} alt="" width={64} height={64} /><div className="fc-checkout__name"><Link className="cd chp" href={`/products/${l.handle}`}>{l.title}</Link>{l.variant && <div>{l.variant}</div>}<div>Quantity: {l.qty}</div></div><div className="cd fwm">{money(l.price * l.qty)}</div></div>)}
      <div className="fc-checkout__total flex fl_between cd fwm fs__18"><span>Subtotal</span><span>{money(subtotal)}</span></div>
      <p>Delivery is charged separately. The store asks for 50% payment in advance and confirms every order by phone. Until checkout is connected, you can send this list to the store yourself:</p>
      <a className="button button_primary w__100 tc mb__10" target="_blank" rel="noopener noreferrer" href={`https://wa.me/923099911144?text=${encodeURIComponent(text)}`}>Send order on WhatsApp</a>
      <a className="button w__100 tc mb__10" href={`mailto:haxiqtariq@gmail.com?subject=${encodeURIComponent('Furniture order')}&body=${encodeURIComponent(text)}`}>Send order by email</a>
      <p className="tc">or call <a href="tel:+923099911144">0309-9911144</a> · <Link href="/cart">Back to cart</Link></p>
    </div>
  );
}
