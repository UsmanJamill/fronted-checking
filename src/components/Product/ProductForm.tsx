'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { whatsappLink } from '@/lib/contact';
import { money, swatch } from '@/lib/format';
import type { Product, Variant } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { Quantity } from '../Cart/CartParts';
import { WhatsAppIcon } from '../Common/Icons';

/** Options, quantity and the ways to buy. `replace` is the cart line being changed; `quick` hides the extra buttons. */
export function ProductForm({ product: p, variant: v, onVariant, quick = false, replace, startQty = 1 }: { product: Product; variant: Variant; onVariant: (id: number) => void; quick?: boolean; replace?: number; startQty?: number }) {
  const { addToCart, open } = useShop(), router = useRouter(), [qty, setQty] = useState(startQty), colour = p.option === 'Color';
  const ask = () => window.open(whatsappLink(['Hello Furniture City, I would like to order:', `${qty} x ${p.title}${p.option ? ` (${v.title})` : ''}`, `Total: ${money(v.price * qty)}`, `${location.origin}/products/${p.handle}`].join('\n')), '_blank', 'noopener');
  return (
    <form className="buy" onSubmit={e => { e.preventDefault(); if (v.available) addToCart(p, v, qty, replace); }}>
      {p.option && <fieldset><legend>{p.option}: <strong>{v.title}</strong></legend><div className="opts">{p.variants.filter(x => x.available || x.id === v.id).map(x => <label key={x.id} className={colour ? 'is-colour' : ''}><input type="radio" name={`option-${p.id}`} checked={x.id === v.id} onChange={() => onVariant(x.id)} />{colour && <i style={{ background: swatch(x.title) }} />}{x.title}</label>)}</div></fieldset>}
      {!v.available ? <p className="msg is-error">This product is out of stock.</p> : <>
        <div className="buy__row"><Quantity value={qty} onChange={setQty} /><button type="submit" className="btn">{replace === undefined ? 'Add to cart' : 'Update cart'}</button></div>
        {!quick && <><button type="button" className="btn is-accent" onClick={() => { addToCart(p, v, qty); open(null); router.push('/checkout'); }}>Buy it now</button><button type="button" className="btn is-wa" onClick={ask}><WhatsAppIcon />Order on WhatsApp</button></>}</>}
    </form>
  );
}
