'use client';
import { ChevronDown } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { money } from '@/lib/format';
import { orderTotal } from '@/lib/order';
import type { Order, Profile } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Field } from '../Common/Field';
import { GoogleLogin } from './GoogleLogin';
import { OrderLines } from './OrderLines';

type Tab = 'orders' | 'profile';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso: string) => { const [y, m, d] = iso.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };

/** Orders and profile. Until real accounts exist it shows sample data plus anything saved in this browser. */
export function AccountPage({ sampleOrders, sampleProfile }: { sampleOrders: Order[]; sampleProfile: Profile }) {
  const { ready, orders, profile, signedOut, setSignedOut } = useShop();
  const [tab, setTab] = useState<Tab>('orders');
  if (!ready) return <div className="spinner" />;
  if (signedOut) return <GoogleLogin onSample={() => setSignedOut(false)} />;
  const me = profile ?? sampleProfile, list = [...orders, ...sampleOrders];
  return (
    <div className="acc">
      <aside><div className="acc__me"><span aria-hidden>{me.name.trim().charAt(0).toUpperCase() || '?'}</span><div><strong>{me.name}</strong>{me.email}</div></div>
        <nav aria-label="Account">{(['orders', 'profile'] as const).map(t => <button key={t} type="button" aria-current={tab === t ? 'page' : undefined} onClick={() => setTab(t)}>{t === 'orders' ? `My orders (${list.length})` : 'Profile'}</button>)}<button type="button" onClick={() => setSignedOut(true)}>Log out</button></nav></aside>
      <section><p className="msg">This is a sample account. Customer login is not connected yet, so your own orders and details are only saved in this browser.</p>
        {tab === 'orders' ? <><h2>My orders</h2>{list.map(o => <OrderCard key={o.number} order={o} />)}</> : <ProfileForm me={me} />}</section>
    </div>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const count = o.items.reduce((n, i) => n + i.qty, 0);
  return (
    <details className="order"><summary><span><strong>{o.number}</strong>{o.sample && <em>Sample</em>}<small className="muted">{day(o.date)}, {count} {count === 1 ? 'item' : 'items'}</small></span><span className={`status is-${o.status.toLowerCase().replace(/\W+/g, '-')}`}>{o.status}</span><strong>{money(orderTotal(o))}</strong><ChevronDown size={20} aria-hidden /></summary>
      <OrderLines items={o.items} /><p className="muted">Payment: {o.payment}</p></details>
  );
}

const FIELDS: [keyof Profile, string, string, string][] = [['name', 'Full name', 'text', 'name'], ['phone', 'Phone number', 'tel', 'tel'], ['email', 'Email', 'email', 'email'], ['city', 'City', 'text', 'address-level2'], ['address', 'Address', 'text', 'street-address']];

function ProfileForm({ me }: { me: Profile }) {
  const { setProfile, notify } = useShop();
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const d = new FormData(e.currentTarget), get = (k: string) => String(d.get(k) ?? '').trim();
    setProfile({ name: get('name'), phone: get('phone'), email: get('email'), city: get('city'), address: get('address') }); notify('Profile saved');
  };
  return (
    <form onSubmit={save}><h2>Profile</h2><div className="fields">{FIELDS.map(([k, label, type, auto]) => <Field key={k} id={`profile-${k}`} name={k} label={label} type={type} autoComplete={auto} defaultValue={me[k]} required={k !== 'email'} />)}</div>
      <button type="submit" className="btn">Save profile</button><p className="muted">Saved details are filled in for you at checkout.</p></form>
  );
}
