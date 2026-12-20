'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { money } from '@/lib/format';
import { useShop } from '@/store/ShopProvider';
import { lineImage } from './CartParts';

const WHATSAPP = '923099911144', EMAIL = 'haxiqtariq@gmail.com';
type Field = 'name' | 'phone' | 'email' | 'city' | 'address';
const FIELDS: { name: Field; label: string; type: string; auto: string; required: boolean }[] = [
  { name: 'name', label: 'Full name', type: 'text', auto: 'name', required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', auto: 'tel', required: true },
  { name: 'email', label: 'Email (optional)', type: 'email', auto: 'email', required: false },
  { name: 'city', label: 'City', type: 'text', auto: 'address-level2', required: true },
  { name: 'address', label: 'Delivery address', type: 'text', auto: 'street-address', required: true },
];
const NEEDED: Record<Field, string> = { name: 'Please enter your name.', phone: 'Please enter your phone number.', email: '', city: 'Please enter your city.', address: 'Please enter your delivery address.' };

function check(name: Field, value: string) {
  if (!value) return NEEDED[name];
  if (name === 'phone' && !/^\+?\d{10,15}$/.test(value.replace(/[\s()-]/g, ''))) return 'Please enter a valid phone number, for example 0300 1234567.';
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Please enter a valid email address.';
  return '';
}

/** Order form. With no backend yet, it hands the finished order to WhatsApp or the customer's email app; nothing is stored. */
export function Checkout() {
  const { cart, subtotal, note, setNote, ready } = useShop();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({}), [sent, setSent] = useState<{ via: string; link: string } | null>(null);
  if (!ready) return <div className="lds_bginfinity pr" />;
  if (!cart.length) return <div className="tc"><p>Your cart is empty.</p><Link className="button button_primary tu" href="/collections/all">Return To Shop</Link></div>;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form), get = (k: Field) => String(data.get(k) ?? '').trim();
    const found: Partial<Record<Field, string>> = {};
    for (const f of FIELDS) { const m = check(f.name, get(f.name)); if (m) found[f.name] = m; }
    setErrors(found); setSent(null);
    const first = FIELDS.find(f => found[f.name]);
    if (first) { (form.elements.namedItem(first.name) as HTMLElement).focus(); return; }
    const text = [
      'Hello Furniture City, I would like to place an order.', '',
      `Name: ${get('name')}`, `Phone: ${get('phone')}`, ...(get('email') ? [`Email: ${get('email')}`] : []), `City: ${get('city')}`, `Address: ${get('address')}`, '',
      ...cart.map(l => `- ${l.qty} x ${l.title}${l.variant ? ` (${l.variant})` : ''}: ${money(l.price * l.qty)}`),
      `Subtotal: ${money(subtotal)} (delivery charged separately)`, ...(note.trim() ? ['', `Note: ${note.trim()}`] : []),
    ].join('\n');
    const byEmail = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === 'email';
    const link = byEmail ? `mailto:${EMAIL}?subject=${encodeURIComponent(`Furniture order from ${get('name')}`)}&body=${encodeURIComponent(text)}` : `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
    if (byEmail) location.href = link; else window.open(link, '_blank', 'noopener');
    setSent({ via: byEmail ? 'Your email app' : 'WhatsApp', link });
  };

  return (
    <form className="fc-checkout" noValidate onSubmit={submit}>
      <h3>Your details</h3>
      {FIELDS.map(f => { const id = `order-${f.name}`, bad = errors[f.name]; return (
        <p key={f.name} className="fc-field"><label htmlFor={id}>{f.label}{f.required && <span className="required"> *</span>}</label>
          <input id={id} name={f.name} type={f.type} autoComplete={f.auto} required={f.required} aria-invalid={!!bad} aria-describedby={bad ? `${id}-error` : undefined} onChange={() => bad && setErrors({ ...errors, [f.name]: '' })} />
          {bad && <span id={`${id}-error`} className="fc-field__error" role="alert">{bad}</span>}</p>
      ); })}
      <p className="fc-field"><label htmlFor="order-note">Order note (optional)</label><textarea id="order-note" rows={3} placeholder="Size, colour or delivery instructions" value={note} onChange={e => setNote(e.target.value)} /></p>
      <h3>Your order</h3>
      {cart.map(l => <div key={l.variantId} className="fc-checkout__line flex al_center"><img src={lineImage(l)} alt="" width={64} height={64} /><div className="fc-checkout__name"><Link className="cd chp" href={`/products/${l.handle}`}>{l.title}</Link>{l.variant && <div>{l.variant}</div>}<div>Quantity: {l.qty}</div></div><div className="cd fwm">{money(l.price * l.qty)}</div></div>)}
      <div className="fc-checkout__total flex fl_between cd fwm fs__18"><span>Subtotal</span><span>{money(subtotal)}</span></div>
      <p>Delivery is charged separately. We ask for 50% payment in advance and will call you to confirm the order.</p>
      <button type="submit" value="whatsapp" className="button button_primary w__100 tc mb__10">Order on WhatsApp</button>
      <button type="submit" value="email" className="button w__100 tc mb__10">Order by email</button>
      {sent && <p className="fc-form-msg" role="status"><strong>One more step:</strong> {sent.via} should now be open with your order written out. Press Send there to place it. <a href={sent.link} target="_blank" rel="noopener noreferrer">Open it again</a></p>}
      <p className="tc">or call <a href="tel:+923099911144">0309-9911144</a> · <Link href="/cart">Back to cart</Link></p>
    </form>
  );
}
