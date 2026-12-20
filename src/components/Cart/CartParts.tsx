'use client';
import { Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { money, thumb } from '@/lib/format';
import type { CartLine } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { PriceParts } from '../Common/Price';

const MAX_QTY = 50;

export function Quantity({ value, onChange, label = 'Quantity' }: { value: number; onChange: (n: number) => void; label?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const set = (n: number) => onChange(Math.min(MAX_QTY, Math.max(1, n)));
  const commit = () => { const n = parseInt(text, 10); if (Number.isFinite(n)) set(n); setText(String(Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, n)) : value)); };
  return (
    <div className="qty"><button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => set(value - 1)}><Minus size={16} /></button>
      <input type="number" aria-label={label} min={1} max={MAX_QTY} inputMode="numeric" value={text} onChange={e => setText(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }} />
      <button type="button" aria-label="Increase quantity" disabled={value >= MAX_QTY} onClick={() => set(value + 1)}><Plus size={16} /></button></div>
  );
}

export function Agree({ id, value, onChange }: { id: string; value: boolean; onChange: (v: boolean) => void }) {
  return <div className="check"><input type="checkbox" id={id} checked={value} onChange={e => onChange(e.target.checked)} /><label htmlFor={id}>I agree with the <Link href="/pages/terms-conditions" target="_blank">terms and conditions</Link></label></div>;
}

/** One cart line, in the drawer and on the cart page. */
export function Line({ line: l }: { line: CartLine }) {
  const { setQty, open, setModal } = useShop(), href = `/products/${l.handle}`, close = () => open(null);
  return (
    <li className="line"><Link href={href} prefetch={false} onClick={close} className="line__img"><img src={thumb(l.image, 256)} alt="" width={88} height={88} /></Link>
      <div className="line__body"><Link href={href} prefetch={false} onClick={close}>{l.title}</Link>{l.variant && <small className="muted">{l.option}: {l.variant}</small>}<PriceParts price={l.price} compare={l.compare} />
        <div className="line__act"><Quantity value={l.qty} label={`Quantity of ${l.title}`} onChange={n => setQty(l.variantId, n)} />
          {l.variant && <button type="button" className="iconbtn" aria-label={`Change options for ${l.title}`} onClick={() => setModal({ kind: 'quickview', handle: l.handle, replace: l.variantId })}><Pencil size={18} /></button>}
          <button type="button" className="iconbtn" aria-label={`Remove ${l.title}`} onClick={() => setQty(l.variantId, 0)}><Trash2 size={18} /></button></div></div>
      <strong className="line__sum">{money(l.price * l.qty)}</strong></li>
  );
}

export function EmptyCart({ onGo }: { onGo?: () => void }) {
  return <div className="empty"><h2>Your cart is empty</h2><p>Add something you like and it will show up here.</p><Link className="btn" href="/collections/all" onClick={onGo}>Shop all furniture</Link></div>;
}
