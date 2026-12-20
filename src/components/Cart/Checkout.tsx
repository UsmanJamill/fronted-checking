'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { money } from '@/lib/format';
import { orderLink } from '@/lib/order';
import type { Order } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { OrderLines } from '../Account/OrderLines';
import { Field } from '../Common/Field';
import { WhatsAppIcon } from '../Common/Icons';
import { EmptyCart } from './CartParts';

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
  if (!ready || leaving) return <div className="spinner" />;
  if (!cart.length) return <EmptyCart />;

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
    <form className="split" noValidate onSubmit={submit}>
      <div><h2>Your details</h2><div className="fields">
          {FIELDS.map(f => <Field key={f.name} id={`order-${f.name}`} name={f.name} label={f.label} type={f.type} autoComplete={f.auto} required={f.required} defaultValue={profile?.[f.name] ?? ''} error={errors[f.name]} onChange={() => errors[f.name] && setErrors({ ...errors, [f.name]: '' })} />)}
          <div className="field"><label htmlFor="order-note">Order note (optional)</label><textarea id="order-note" rows={3} placeholder="Size, colour or other details" value={note} onChange={e => setNote(e.target.value)} /></div></div>
        <h2>Payment</h2><div className="pay" role="radiogroup" aria-label="Payment method">
          <label><input type="radio" name="payment" checked={method === 'cod'} onChange={() => setMethod('cod')} /><span><strong>Cash on delivery</strong>Pay when your order arrives.</span></label>
          <label><input type="radio" name="payment" checked={method === 'bank'} onChange={() => setMethod('bank')} /><span><strong>Bank transfer or QR code</strong>You will see the account details and QR code after ordering.</span></label></div></div>
      <aside className="box"><h2>Your order</h2><OrderLines items={cart} /><p className="sum"><span>Total</span><strong>{money(subtotal)}</strong></p>
        <button type="submit" value="whatsapp" className="btn is-wa"><WhatsAppIcon />Order on WhatsApp</button><button type="submit" value="email" className="btn is-line">Order by email</button>
        <p className="muted">We will call you to confirm the order. You can also call <a href="tel:+923099911144">0309-9911144</a>.</p><Link href="/cart">Back to cart</Link></aside>
    </form>
  );
}
