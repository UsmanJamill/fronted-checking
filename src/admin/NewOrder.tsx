'use client';
import { BellRing, MapPin, Phone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { money } from '@/lib/format';
import { useAdmin } from './AdminProvider';
import { pic, total } from './util';

/** The card that pops up when an order arrives. */
export function NewOrder() {
  const { alerts, dismiss } = useAdmin(), router = useRouter(), o = alerts[0], box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!o) return; box.current?.focus(); const f = (e: KeyboardEvent) => e.key === 'Escape' && dismiss(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [o, dismiss]);
  if (!o) return null;
  const more = o.items.length - 3;
  return (
    <div className="veil"><div key={o.number} ref={box} tabIndex={-1} className="neworder" role="alertdialog" aria-modal="true" aria-labelledby="no-title">
      <div className="neworder__top"><span className="bell"><BellRing size={34} /></span><h2 id="no-title">New order!</h2><p>{o.number}{alerts.length > 1 && `, and ${alerts.length - 1} more waiting`}</p></div>
      <div className="neworder__body"><p className="neworder__sum">{money(total(o))}<span>{o.payment}</span></p>
        <div className="neworder__who"><strong>{o.customer.name}</strong><span><Phone size={16} />{o.customer.phone || 'No phone'}</span><span><MapPin size={16} />{o.customer.city || 'No city'}</span></div>
        <ul>{o.items.slice(0, 3).map(i => <li key={i.handle + i.variant}><img src={pic(i.image, 96)} alt="" width={48} height={48} /><span>{i.title}{i.variant && <small>{i.variant}</small>}</span><b>× {i.qty}</b></li>)}</ul>{more > 0 && <p className="muted">and {more} more {more === 1 ? 'product' : 'products'}</p>}
        <div className="row"><button type="button" className="btn is-accent" onClick={() => { dismiss(); router.push(`/admin/orders/${o.number}`); }}>View order</button><button type="button" className="btn is-line" onClick={dismiss}>Later</button></div></div>
    </div></div>
  );
}
