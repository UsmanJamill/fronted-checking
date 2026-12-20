'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { money, thumb } from '@/lib/format';
import type { Order, Profile } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { AccountForms, type AccountForm } from './AccountForms';

type Tab = 'orders' | 'profile';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso: string) => { const [y, m, d] = iso.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };
const total = (o: Order) => o.items.reduce((n, i) => n + i.price * i.qty, 0);

/** Orders and profile. Until real accounts exist it shows sample data plus anything saved in this browser. */
export function AccountPage({ sampleOrders, sampleProfile }: { sampleOrders: Order[]; sampleProfile: Profile }) {
  const { ready, orders, profile, signedOut, setSignedOut } = useShop();
  const [tab, setTab] = useState<Tab>('orders'), [form, setForm] = useState<AccountForm>('login');
  if (!ready) return <div className="lds_bginfinity pr" />;
  if (signedOut) return <div className="fc-account"><AccountForms form={form} setForm={setForm} /><button type="button" className="button w__100 tc" onClick={() => setSignedOut(false)}>Open the sample account</button></div>;
  const me = profile ?? sampleProfile, list = [...orders, ...sampleOrders];
  return (
    <div className="fc-acc">
      <aside><div className="fc-acc__me"><span aria-hidden>{me.name.trim().charAt(0).toUpperCase() || '?'}</span><div><strong>{me.name}</strong>{me.email}</div></div>
        <nav aria-label="Account">{(['orders', 'profile'] as const).map(t => <button key={t} type="button" aria-current={tab === t ? 'page' : undefined} onClick={() => setTab(t)}>{t === 'orders' ? `My orders (${list.length})` : 'Profile'}</button>)}<button type="button" onClick={() => setSignedOut(true)}>Log out</button></nav></aside>
      <section>
        <p className="fc-form-msg">This is a sample account. Customer login is not connected yet, so your own orders and details are only saved in this browser.</p>
        {tab === 'orders' ? <><h3>My orders</h3>{list.map(o => <OrderCard key={o.number} order={o} />)}</> : <ProfileForm me={me} />}
      </section>
    </div>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const count = o.items.reduce((n, i) => n + i.qty, 0);
  return (
    <details className="fc-order"><summary>
        <span><strong>{o.number}</strong>{o.sample && <em>Sample</em>}<small>{day(o.date)} · {count} {count === 1 ? 'item' : 'items'}</small></span>
        <span className={`fc-status is-${o.status.toLowerCase().replace(/\W+/g, '-')}`}>{o.status}</span><span className="cd fwm">{money(total(o))}</span></summary>
      {o.items.map(i => <div key={i.handle + i.variant} className="fc-checkout__line flex al_center"><img src={thumb(i.image, 128)} alt="" width={64} height={64} /><div className="fc-checkout__name"><Link className="cd chp" href={`/products/${i.handle}`} prefetch={false}>{i.title}</Link>{i.variant && <div>{i.variant}</div>}<div>Quantity: {i.qty}</div></div><div className="cd fwm">{money(i.price * i.qty)}</div></div>)}
      <p className="mt__15 mg__0">Payment: {o.payment}. Delivery is charged separately.</p>
    </details>
  );
}

const FIELDS: [keyof Profile, string, string, string][] = [['name', 'Full name', 'text', 'name'], ['phone', 'Phone number', 'tel', 'tel'], ['email', 'Email', 'email', 'email'], ['city', 'City', 'text', 'address-level2'], ['address', 'Delivery address', 'text', 'street-address']];

function ProfileForm({ me }: { me: Profile }) {
  const { setProfile, notify } = useShop();
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const d = new FormData(e.currentTarget), get = (k: string) => String(d.get(k) ?? '').trim();
    setProfile({ name: get('name'), phone: get('phone'), email: get('email'), city: get('city'), address: get('address') }); notify('Profile saved');
  };
  return (
    <form onSubmit={save}><h3>Profile</h3>
      {FIELDS.map(([k, label, type, auto]) => <p key={k} className="fc-field"><label htmlFor={`profile-${k}`}>{label}</label><input id={`profile-${k}`} name={k} type={type} autoComplete={auto} defaultValue={me[k]} required={k !== 'email'} /></p>)}
      <button type="submit" className="button button_primary">Save profile</button><p className="mt__15">Saved details are filled in for you at checkout.</p></form>
  );
}
