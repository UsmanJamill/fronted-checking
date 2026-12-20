'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { money } from '@/lib/format';
import { useAdmin } from '../AdminProvider';
import { Badge, Card, Empty, Head } from '../ui';
import { day, LOW, pic, sameDay, time, total } from '../util';

export function Dashboard() {
  const { data: { orders, products } } = useAdmin();
  const m = useMemo(() => {
    const real = orders.filter(o => o.status !== 'Cancelled'), since = (n: number) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; }, from30 = since(29);
    const month = real.filter(o => new Date(o.date) >= from30), days = Array.from({ length: 14 }, (_, i) => { const d = since(13 - i), list = real.filter(o => sameDay(new Date(o.date), d)); return { date: d, sales: list.reduce((n, o) => n + total(o), 0), count: list.length }; });
    const sold = new Map<string, number>(); month.forEach(o => o.items.forEach(i => sold.set(i.handle, (sold.get(i.handle) ?? 0) + i.qty)));
    return { month, days, best: [...sold].sort((a, b) => b[1] - a[1]).slice(0, 5), fresh: orders.filter(o => o.status === 'New').length, unpaid: real.filter(o => !o.paid), low: products.filter(p => p.variants.some(v => v.stock <= LOW)) };
  }, [orders, products]);
  const tile = (label: string, value: string, note: string, href: string) => <Link className="tile" href={href}><span>{label}</span><strong>{value}</strong><small>{note}</small></Link>;
  return (
    <><Head title="Dashboard" text="How your shop is doing." />
      <div className="tiles">{tile('New orders', String(m.fresh), m.fresh ? 'Waiting for you to confirm' : 'All orders confirmed', '/admin/orders?status=New')}{tile('Sales, last 30 days', money(m.month.reduce((n, o) => n + total(o), 0)), `${m.month.length} orders`, '/admin/orders')}{tile('Waiting for payment', money(m.unpaid.reduce((n, o) => n + total(o), 0)), `${m.unpaid.length} orders`, '/admin/orders?status=Unpaid')}{tile('Low stock', String(m.low.length), `Products with ${LOW} or fewer left`, '/admin/products?show=Low+stock')}</div>
      <div className="cols"><Card title="Sales in the last 14 days"><SalesChart days={m.days} /></Card>
        <Card title="Best sellers, last 30 days">{m.best.length ? <ol className="best">{m.best.map(([id, n]) => { const p = products.find(x => x.id === id); return <li key={id}>{p ? <><img src={pic(p.images[0], 96)} alt="" width={44} height={44} /><Link href={`/admin/products/${id}`}>{p.title}</Link></> : <span>Deleted product</span>}<b>{n} sold</b></li>; })}</ol> : <p className="muted">No sales yet.</p>}</Card></div>
      <Card title="Latest orders" action={<Link href="/admin/orders">See all orders</Link>}>{orders.length ? <ul className="rows">{orders.slice(0, 6).map(o => <li key={o.number}><Link href={`/admin/orders/${o.number}`}><span><strong>{o.number}</strong><small>{day(o.date)}, {time(o.date)}</small></span><span>{o.customer.name}<small>{o.customer.city}</small></span><Badge status={o.status} /><b>{money(total(o))}</b></Link></li>)}</ul> : <Empty title="No orders yet" />}</Card></>
  );
}

const short = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}m` : n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
/** One bar per day; hover, focus or tap a day for its figures, or open the table. */
function SalesChart({ days }: { days: { date: Date; sales: number; count: number }[] }) {
  const [on, setOn] = useState<number | null>(null), top = Math.max(1, ...days.map(d => d.sales)), unit = 10 ** Math.floor(Math.log10(top)), step = [1, 2, 2.5, 5, 10].map(k => (k * unit) / 2).find(s => s * 4 >= top) ?? unit * 5, max = step * 4;
  const name = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return (
    <div className="chart"><div className="chart__plot" onMouseLeave={() => setOn(null)}>{[4, 3, 2, 1, 0].map(i => <div key={i} className="chart__line" style={{ bottom: `${i * 25}%` }}><span>{short(step * i)}</span></div>)}
        <div className="chart__bars">{days.map((d, i) => <button key={i} type="button" aria-label={`${name(d.date)}: ${money(d.sales)}, ${d.count} orders`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} onClick={() => setOn(i)}><i style={{ height: `${(d.sales / max) * 100}%` }} className={on !== null && on !== i ? 'is-dim' : ''} />{on === i && <span className={`tip${i > 9 ? ' is-left' : i < 4 ? ' is-right' : ''}`}><strong>{money(d.sales)}</strong>{name(d.date)}, {d.count} {d.count === 1 ? 'order' : 'orders'}</span>}</button>)}</div></div>
      <div className="chart__days" aria-hidden>{days.map((d, i) => <span key={i}>{i % 3 === 1 ? name(d.date) : ''}</span>)}</div>
      <details><summary>Show as a table</summary><table><thead><tr><th>Day</th><th>Orders</th><th>Sales</th></tr></thead><tbody>{days.map((d, i) => <tr key={i}><td>{name(d.date)}</td><td>{d.count}</td><td>{money(d.sales)}</td></tr>)}</tbody></table></details></div>
  );
}
