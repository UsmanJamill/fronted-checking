'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { money } from '@/lib/format';
import { orderLink } from '@/lib/order';
import type { Order } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { lineImage } from './CartParts';

type Field = 'name' | 'phone' | 'email' | 'city' | 'address';
const FIELDS: { name: Field; label: string; type: string; auto: string; required: boolean }[] = [
  { name: 'name', label: 'Full name', type: 'text', auto: 'name', required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', auto: 'tel', required: true },
  { name: 'email', label: 'Email (optional)', type: 'email', auto: 'email', required: false },
  { name: 'city', label: 'City', type: 'text', auto: 'address-level2', required: true },
  { name: 'address', label: 'Address', type: 'text', auto: 'street-address', required: true },
];
const NEEDED: Record<Field, string> = { name: 'Please enter your name.', phone: 'Please enter your phone number.', email: '', city: 'Please enter your city.', address: 'Please enter your address.' };

function check(name: Field, value: string) {
  if (!value) return NEEDED[name];
  if (name === 'phone' && !/^\+?\d{10,15}$/.test(value.replace(/[\s()-]/g, ''))) return 'Please enter a valid phone number, for example 0300 1234567.';
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Please enter a valid email address.';
  return '';
}

/** Order form. With no backend yet, it hands the finished order to WhatsApp or the customer's email app, keeps a copy in this browser, then opens the confirmation page. */
export function Checkout() {
  const { cart, subtotal, note, setNote, ready, profile, saveOrder, clearCart } = useShop(), router = useRouter();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [method, setMethod] = useState<'cod' | 'bank'>('cod'), [leaving, setLeaving] = useState(false);
  if (!ready || leaving) return <div className="lds_bginfinity pr" />;
  if (!cart.length) return <div className="tc"><p>Your cart is empty.</p><Link className="button button_primary tu" href="/collections/all">Return To Shop</Link></div>;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form), get = (k: Field) => String(data.get(k) ?? '').trim();
    const found: Partial<Record<Field, string>> = {};
    for (const f of FIELDS) { const m = check(f.name, get(f.name)); if (m) found[f.name] = m; }
    setErrors(found);
    const first = FIELDS.find(f => found[f.name]);
    if (first) { (form.elements.namedItem(first.name) as HTMLElement).focus(); return; }
    const byEmail = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === 'email', today = new Date().toISOString().slice(0, 10);
    const order: Order = {
      number: `FC-${today.slice(2).replace(/-/g, '')}-${String(Math.floor(Math.random() * 9000) + 1000)}`, date: today, status: 'Waiting for confirmation', via: byEmail ? 'email' : 'whatsapp',
      payment: method === 'cod' ? 'Cash on delivery' : 'Bank transfer', note: note.trim(), customer: { name: get('name'), phone: get('phone'), email: get('email'), city: get('city'), address: get('address') },
      items: cart.map(l => ({ handle: l.handle, title: l.title, variant: l.variant, image: l.image, price: l.price, qty: l.qty })),
    };
    saveOrder(order); setLeaving(true);
    if (byEmail) location.href = orderLink(order); else window.open(orderLink(order), '_blank', 'noopener');
    router.push(`/order-confirmed?order=${order.number}`); clearCart();
  };

  return (
    <form className="fc-checkout" noValidate onSubmit={submit}>
      <h3>Your details</h3>
      {FIELDS.map(f => { const id = `order-${f.name}`, bad = errors[f.name]; return (
        <p key={f.name} className="fc-field"><label htmlFor={id}>{f.label}{f.required && <span className="required"> *</span>}</label>
          <input id={id} name={f.name} type={f.type} autoComplete={f.auto} defaultValue={profile?.[f.name] ?? ''} required={f.required} aria-invalid={!!bad} aria-describedby={bad ? `${id}-error` : undefined} onChange={() => bad && setErrors({ ...errors, [f.name]: '' })} />
          {bad && <span id={`${id}-error`} className="fc-field__error" role="alert">{bad}</span>}</p>
      ); })}
      <p className="fc-field"><label htmlFor="order-note">Order note (optional)</label><textarea id="order-note" rows={3} placeholder="Size, colour or other details" value={note} onChange={e => setNote(e.target.value)} /></p>
      <h3>Your order</h3>
      {cart.map(l => <div key={l.variantId} className="fc-checkout__line flex al_center"><img src={lineImage(l)} alt="" width={64} height={64} /><div className="fc-checkout__name"><Link className="cd chp" href={`/products/${l.handle}`}>{l.title}</Link>{l.variant && <div>{l.variant}</div>}<div>Quantity: {l.qty}</div></div><div className="cd fwm">{money(l.price * l.qty)}</div></div>)}
      <div className="fc-checkout__total flex fl_between cd fwm fs__18"><span>Total</span><span>{money(subtotal)}</span></div>
      <h3>Payment</h3>
      <div className="fc-pay" role="radiogroup" aria-label="Payment method">
        <label><input type="radio" name="payment" checked={method === 'cod'} onChange={() => setMethod('cod')} /><span><strong>Cash on delivery</strong>Pay when your order arrives.</span></label>
        <label><input type="radio" name="payment" checked={method === 'bank'} onChange={() => setMethod('bank')} /><span><strong>Bank transfer or QR code</strong>You will see the account details and QR code after ordering.</span></label>
      </div>
      <p>We will call you to confirm the order.</p>
      <button type="submit" value="whatsapp" className="button button_primary w__100 tc mb__10">Order on WhatsApp</button>
      <button type="submit" value="email" className="button w__100 tc mb__10">Order by email</button>
      <p className="tc">or call <a href="tel:+923099911144">0309-9911144</a> · <Link href="/cart">Back to cart</Link></p>
    </form>
  );
}
