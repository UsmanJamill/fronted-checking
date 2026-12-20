'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FREE_SHIPPING, money, thumb } from '@/lib/format';
import type { CartLine } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { PriceParts } from '../Common/Price';

const MAX_QTY = 50;

export function Quantity({ value, onChange, removable = false, label = 'Quantity' }: { value: number; onChange: (n: number) => void; removable?: boolean; label?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const set = (n: number) => onChange(Math.min(MAX_QTY, Math.max(removable ? 0 : 1, n)));
  const commit = () => { const n = parseInt(text, 10); if (Number.isFinite(n)) { set(n); if (n === value) setText(String(value)); } else setText(String(value)); };
  return (
    <>
      <input type="number" aria-label={label} className="input-text qty text tc" min={removable ? 0 : 1} max={MAX_QTY} inputMode="numeric" value={text}
        onChange={e => { setText(e.target.value); if (!removable) { const n = parseInt(e.target.value, 10); if (n >= 1 && n <= MAX_QTY) onChange(n); } }} onBlur={commit} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }} />
      <div className="qty tc fs__14">
        <button type="button" aria-label="Increase quantity" className="plus db cb pa pd__0 pr__15 tr r__0" onClick={() => set(value + 1)}><i className="facl facl-plus" /></button>
        <button type="button" aria-label={removable && value === 1 ? 'Remove item' : 'Decrease quantity'} className={`minus db cb pa pd__0 pl__15 tl l__0${removable && value === 1 ? ' qty_1' : ''}`} onClick={() => set(value - 1)}>
          {removable && value === 1 ? <Bin /> : <i className="facl facl-minus" />}
        </button>
      </div>
    </>
  );
}

export const Bin = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></svg>;

export const Pencil = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" /></svg>;

export const lineImage = (l: CartLine) => thumb(l.image, 256);

/** Free-shipping message and progress bar. */
export function ShippingBar({ subtotal, animated = true }: { subtotal: number; animated?: boolean }) {
  const pct = Math.min(100, (subtotal / FREE_SHIPPING) * 100);
  return (
    <>
      {subtotal === 0 ? <div className="cart_thres_1">Free Shipping for all orders over <span className="cr fwm mn_thres_js">{money(FREE_SHIPPING)}</span></div>
        : pct < 100 ? <div className="cart_thres_2">Almost there, add <span className="cr fwm mn_thres_js">{money(FREE_SHIPPING - subtotal)}</span> more to get <span className="cr fwm">FREE SHIPPING!</span></div>
          : <div className="cart_thres_3"><span className="cr fwsb">Congratulations!</span> You&apos;ve got free shipping!</div>}
      {animated && subtotal > 0 && <div className="cart_bar_w bgt4_svg21 pr"><span className={`pr db h__100${pct < 10 ? ' less_10' : ''}`} style={{ width: `${pct.toFixed(1)}%` }} /></div>}
    </>
  );
}

export function Agree({ id, value, onChange, className }: { id: string; value: boolean; onChange: (v: boolean) => void; className: string }) {
  return <p className={className}><input type="checkbox" id={id} className="js_agree_ck mr__5" checked={value} onChange={e => onChange(e.target.checked)} /><label htmlFor={id}>I agree with the <Link href="/pages/terms-conditions" target="_blank">terms and conditions</Link>. </label><svg className="dn scl_selected" viewBox="0 0 24 24"><path d="M9 20l-7-7 3-3 4 4L19 4l3 3z" /></svg></p>;
}

/** Drawer line. */
export function MiniLine({ line }: { line: CartLine }) {
  const { setQty, open, setModal } = useShop(), href = `/products/${line.handle}`, close = () => open(null);
  return (
    <div className="mini_cart_item js_cart_item flex al_center pr oh">
      <Link href={href} prefetch={false} onClick={close} className="mini_cart_img"><img className="w__100" src={lineImage(line)} alt={line.title} /></Link>
      <div className="mini_cart_info">
        <Link href={href} prefetch={false} onClick={close} className="mini_cart_title truncate">{line.title}</Link>
        <div className="mini_cart_meta">{line.variant && <p className="cart_meta_variant">{line.variant}</p>}<div className="cart_meta_price price"><div className="cart_price"><PriceParts price={line.price} compare={line.compare} /></div></div></div>
        <div className="mini_cart_actions">
          <div className="quantity pr mr__10 qty__true"><Quantity value={line.qty} removable label={`Quantity of ${line.title}`} onChange={n => setQty(line.variantId, n)} /></div>
          <a href="#" role="button" className="cart_ac_edit ttip_nt tooltip_top_right" onClick={e => { e.preventDefault(); setModal({ kind: 'quickshop', handle: line.handle, replace: line.variantId }); }}><span className="tt_txt">Edit this item</span><Pencil /></a>
          <a href="#" role="button" className="cart_ac_remove js_cart_rem ttip_nt tooltip_top_right" onClick={e => { e.preventDefault(); setQty(line.variantId, 0); }}><span className="tt_txt">Remove this item</span><Bin /></a>
        </div>
      </div>
    </div>
  );
}
