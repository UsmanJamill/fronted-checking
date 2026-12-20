'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useShop } from '@/store/ShopProvider';

export function BackToTop() {
  const [on, setOn] = useState(false);
  useEffect(() => { const f = () => setOn(scrollY > 500); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <a id="nt_backtop" className={`pf br__50 z__100 des_bt2${on ? ' bkt_show' : ''}`} href="#" aria-label="Back to top" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }}><span className="tc br__50 db cw"><i className="pr pegk pe-7s-angle-up" /></span></a>;
}

export function MobileToolbar() {
  const { open, count, wishlist } = useShop();
  const item = (type: string, label: string, href: string, panel: 'search' | 'cart' | 'login', n?: number) => (
    <div className={`type_toolbar_${type} kalles_toolbar_item`}><a href={href} className="push_side" onClick={e => { e.preventDefault(); open(panel); }}><span className="toolbar_icon">{n !== undefined && <span className="jsccount toolbar_count">{n}</span>}</span><span className="kalles_toolbar_label">{label}</span></a></div>
  );
  return (
    <div id="shopify-section-toolbar_mobile" className="shopify-section"><div className="kalles_toolbar kalles_toolbar_label_true ntpf r__0 l__0 b__0 flex fl_between al_center">
      {item('search', 'Search', '/search', 'search')}{item('cart', 'Cart', '/cart', 'cart', count)}{item('account', 'Account', '/account', 'login')}
      <div className="type_toolbar_wish kalles_toolbar_item"><Link className="js_link_wis" href="/search?view=wish"><span className="toolbar_icon"><span className="jswcount toolbar_count">{wishlist.length}</span></span><span className="kalles_toolbar_label">Wishlist</span></Link></div>
    </div></div>
  );
}

export function Overlay() {
  const { panel, open, notice } = useShop();
  return <><div className={`mask-overlay ntpf t__0 r__0 l__0 b__0 op__0${panel ? ' mask_opened' : ' pe_none'}`} onClick={() => open(null)} /><div className={`fc-notice${notice ? ' is-on' : ''}`} role="status">{notice}{notice === 'Added to compare' && <Link href="/search?view=compare">View</Link>}{notice === 'Added to wishlist' && <Link href="/search?view=wish">View</Link>}</div></>;
}
