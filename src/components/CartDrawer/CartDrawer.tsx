'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { money } from '@/lib/format';
import { useShop } from '@/store/ShopProvider';
import { Agree, EmptyCart, Line } from '../Cart/CartParts';
import { Drawer } from '../Common/Drawer';

export function CartDrawer() {
  const { panel, open, cart, count, subtotal, notify } = useShop(), router = useRouter(), [agree, setAgree] = useState(false), close = () => open(null);
  const checkout = () => { if (!agree) return notify('Please agree to the terms and conditions first.'); close(); router.push('/checkout'); };
  return (
    <Drawer open={panel === 'cart'} onClose={close} title={count ? `Your cart (${count})` : 'Your cart'}>
      {!cart.length ? <EmptyCart onGo={close} /> : <><ul className="lines">{cart.map(l => <Line key={l.variantId} line={l} />)}</ul>
        <div className="drawer__foot"><p className="sum"><span>Subtotal</span><strong>{money(subtotal)}</strong></p><Agree id="agree-drawer" value={agree} onChange={setAgree} /><button type="button" className="btn" onClick={checkout}>Check out</button><Link href="/cart" className="btn is-line" onClick={close}>View cart</Link></div></>}
    </Drawer>
  );
}
