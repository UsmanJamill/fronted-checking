'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Profile } from '@/lib/types';
import { money } from '@/lib/format';
import { useAdmin } from '../AdminProvider';
import type { AOrder } from '../types';
import { Badge, Empty, Head, Modal, SearchField, WhatsAppIcon } from '../ui';
import { day, total, waLink, waNumber } from '../util';

interface Person { key: string; info: Profile; orders: AOrder[]; spent: number }

/** Built from the orders: one person per phone number. */
export function Customers() {
  const { data } = useAdmin(), [q, setQ] = useState(''), [open, setOpen] = useState<string | null>(null);
  const people = useMemo(() => {
    const m = new Map<string, Person>();
    for (const o of data.orders) { const key = waNumber(o.customer.phone) || o.number, p = m.get(key) ?? { key, info: o.customer, orders: [], spent: 0 }; p.orders.push(o); if (o.status !== 'Cancelled') p.spent += total(o); m.set(key, p); }
    return [...m.values()].sort((a, b) => b.spent - a.spent);
  }, [data.orders]);
  const words = q.trim().toLowerCase(), list = people.filter(p => !words || `${p.info.name} ${p.info.phone} ${p.info.phone.replace(/\D/g, '')} ${p.info.city} ${p.info.email}`.toLowerCase().includes(words)), who = people.find(p => p.key === open);
  return (
    <><Head title="Customers" text={`${people.length} people have ordered`} /><div className="tools"><SearchField label="Search by name, phone or city" value={q} onChange={setQ} /></div>
      {list.length ? <div className="card is-flush"><table className="table"><thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Last order</th><th className="num">Spent</th></tr></thead><tbody>{list.map(p => <tr key={p.key} onClick={() => setOpen(p.key)}><td><button type="button" className="link" onClick={e => { e.stopPropagation(); setOpen(p.key); }}>{p.info.name}</button><small>{p.info.city}</small></td><td data-l="Phone">{p.info.phone || 'None'}</td><td data-l="Orders">{p.orders.length}</td><td data-l="Last order">{day(p.orders[0].date)}</td><td data-l="Spent" className="num"><b>{money(p.spent)}</b></td></tr>)}</tbody></table></div> : <Empty title="No customers found" />}
      {who && <Modal title={who.info.name} onClose={() => setOpen(null)}><p>{who.info.address}<br />{who.info.city}</p><p>{who.info.phone}{who.info.email && <><br />{who.info.email}</>}</p>{who.info.phone && <p><a className="btn is-wa" target="_blank" rel="noopener noreferrer" href={waLink(who.info.phone, `Assalam o Alaikum ${who.info.name}, this is ${data.settings.name}.`)}><WhatsAppIcon />WhatsApp</a></p>}
        <h3>Orders</h3><ul className="rows">{who.orders.map(o => <li key={o.number}><Link href={`/admin/orders/${o.number}`}><span><strong>{o.number}</strong><small>{day(o.date)}</small></span><Badge status={o.status} /><b>{money(total(o))}</b></Link></li>)}</ul></Modal>}</>
  );
}
