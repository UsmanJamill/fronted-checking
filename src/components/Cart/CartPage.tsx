'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { money } from '@/lib/format';
import { useShop } from '@/store/ShopProvider';
import { Agree, EmptyCart, Line } from './CartParts';

export function CartPage() {
  const { cart, subtotal, note, setNote, notify, ready } = useShop(), router = useRouter(), [agree, setAgree] = useState(false);
  if (!ready) return <div className="wrap page"><div className="spinner" /></div>;
  if (!cart.length) return <div className="wrap page"><EmptyCart /></div>;
  return (
    <form className="wrap page split" onSubmit={e => { e.preventDefault(); if (!agree) return notify('Please agree to the terms and conditions first.'); router.push('/checkout'); }}>
      <ul className="lines">{cart.map(l => <Line key={l.variantId} line={l} />)}</ul>
      <aside className="box"><h2>Summary</h2><label className="field" htmlFor="cart-note"><span>Order note (optional)</span><textarea id="cart-note" rows={3} placeholder="Size, colour or other details" value={note} onChange={e => setNote(e.target.value)} /></label><p className="sum"><span>Subtotal</span><strong>{money(subtotal)}</strong></p><Agree id="agree-page" value={agree} onChange={setAgree} /><button type="submit" className="btn">Check out</button></aside>
    </form>
  );
}
