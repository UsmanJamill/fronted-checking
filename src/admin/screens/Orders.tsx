'use client';
import { ArrowLeft, Mail, Phone, Printer } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { money } from '@/lib/format';
import { useAdmin } from '../AdminProvider';
import { STATUSES, type AOrder, type Status } from '../types';
import { Badge, Card, Confirm, Empty, Head, SearchField, Select, Tabs, Toggle, WhatsAppIcon } from '../ui';
import { day, pic, time, total, waLink } from '../util';

type Filter = 'All' | Status | 'Unpaid';
const VIEWS: Filter[] = ['All', ...STATUSES, 'Unpaid'];
const fits = (o: AOrder, f: Filter) => f === 'All' || (f === 'Unpaid' ? !o.paid && o.status !== 'Cancelled' : o.status === f);

export function Orders() {
  const { data: { orders } } = useAdmin(), params = useSearchParams(), router = useRouter(), [q, setQ] = useState('');
  const asked = params.get('status') as Filter, view = VIEWS.includes(asked) ? asked : 'All', words = q.trim().toLowerCase();
  const list = orders.filter(o => fits(o, view) && (!words || `${o.number} ${o.customer.name} ${o.customer.phone} ${o.customer.phone.replace(/\D/g, '')} ${o.customer.city}`.toLowerCase().includes(words)));
  return (
    <><Head title="Orders" text={`${orders.length} orders in total`} />
      <div className="tools"><Tabs label="Show orders" items={VIEWS.map(v => [v, orders.filter(o => fits(o, v)).length] as [Filter, number])} value={view} onChange={v => router.replace(v === 'All' ? '/admin/orders' : `/admin/orders?status=${encodeURIComponent(v)}`)} /><SearchField label="Search by number, name or phone" value={q} onChange={setQ} /></div>
      {list.length ? <div className="card is-flush"><table className="table"><thead><tr><th>Order</th><th>Customer</th><th>Payment</th><th>Status</th><th className="num">Total</th></tr></thead><tbody>{list.map(o => (
        <tr key={o.number} onClick={() => router.push(`/admin/orders/${o.number}`)}><td><Link href={`/admin/orders/${o.number}`} onClick={e => e.stopPropagation()}>{o.number}</Link><small>{day(o.date)}, {time(o.date)}</small></td><td data-l="Customer">{o.customer.name}<small>{o.customer.city}</small></td><td data-l="Payment">{o.payment}<small>{o.paid ? 'Paid' : 'Not paid'}</small></td><td data-l="Status"><Badge status={o.status} /></td><td data-l="Total" className="num"><b>{money(total(o))}</b></td></tr>))}</tbody></table></div>
        : <Empty title="No orders here"><p>{words ? 'Try another name, phone or order number.' : 'Orders with this status will show up here.'}</p></Empty>}</>
  );
}

const TEXT: Record<Status, string> = { New: 'We have received your order.', Confirmed: 'Your order is confirmed.', 'On the way': 'Your order is on the way.', Completed: 'Thank you for shopping with us.', Cancelled: 'Your order has been cancelled.' };

export function OrderDetail({ number }: { number: string }) {
  const { data, save } = useAdmin(), router = useRouter(), [asking, setAsking] = useState(false), o = data.orders.find(x => x.number === number);
  if (!o) return <Empty title="Order not found"><Link className="btn" href="/admin/orders">All orders</Link></Empty>;
  const change = (patch: Partial<AOrder>, text: string) => save({ orders: data.orders.map(x => (x === o ? { ...o, ...patch } : x)) }, text), c = o.customer, past = data.orders.filter(x => x !== o && c.phone && x.customer.phone === c.phone).length;
  return (
    <><Link className="back" href="/admin/orders"><ArrowLeft size={18} />Orders</Link>
      <Head title={o.number} text={`${day(o.date)}, ${time(o.date)}`}><button type="button" className="btn is-line" onClick={() => print()}><Printer size={18} />Print invoice</button></Head>
      <div className="cols is-order"><div>
          <Card title="Products"><ul className="items">{o.items.map(i => <li key={i.handle + i.variant}><img src={pic(i.image, 128)} alt="" width={64} height={64} /><span><strong>{i.title}</strong>{i.variant && <small>{i.variant}</small>}<small>{money(i.price)} × {i.qty}</small></span><b>{money(i.price * i.qty)}</b></li>)}</ul><p className="sum"><span>Total</span><strong>{money(total(o))}</strong></p></Card>
          {o.note && <Card title="Note from the customer"><p>{o.note}</p></Card>}
          <Card title="Customer"><p><strong>{c.name}</strong>{past > 0 && <small>{past} earlier {past === 1 ? 'order' : 'orders'}</small>}</p><p>{c.address}<br />{c.city}</p><p>{c.phone}{c.email && <><br />{c.email}</>}</p>
            <div className="row noprint">{c.phone && <><a className="btn is-wa" target="_blank" rel="noopener noreferrer" href={waLink(c.phone, `Assalam o Alaikum ${c.name}, this is ${data.settings.name}. ${TEXT[o.status]} Order ${o.number}, total ${money(total(o))}.`)}><WhatsAppIcon />WhatsApp</a><a className="btn is-line" href={`tel:${c.phone.replace(/\s/g, '')}`}><Phone size={18} />Call</a></>}{c.email && <a className="btn is-line" href={`mailto:${c.email}`}><Mail size={18} />Email</a>}</div></Card></div>
        <div className="noprint"><Card title="Status"><p><Badge status={o.status} /></p><Select label="Change status" value={o.status} options={[...STATUSES]} onChange={e => change({ status: e.target.value as Status }, `Order marked as ${e.target.value}`)} /></Card>
          <Card title="Payment"><p>{o.payment}</p><Toggle label="Payment received" hint={o.payment === 'Bank transfer' ? 'Check your bank account first. Screenshots can be faked.' : 'Turn on when you have the cash.'} checked={o.paid} onChange={paid => change({ paid }, paid ? 'Marked as paid' : 'Marked as not paid')} /></Card>
          <button type="button" className="link is-danger" onClick={() => setAsking(true)}>Delete this order</button></div></div>
      <div className="invoice"><h2>{data.settings.name}</h2><p>{data.settings.address}<br />{data.settings.phone}</p></div>
      {asking && <Confirm title={`Delete ${o.number}?`} text="The order and its details will be removed. To keep a record, change its status to Cancelled instead." action="Delete order" onNo={() => setAsking(false)} onYes={() => { if (save({ orders: data.orders.filter(x => x !== o) }, 'Order deleted')) router.push('/admin/orders'); }} />}</>
  );
}
