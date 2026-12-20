'use client';
import { House, LayoutGrid, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { whatsappLink } from '@/lib/contact';
import { useShop } from '@/store/ShopProvider';
import { WhatsAppIcon } from './Icons';

/** Bottom bar on phones. */
export function TabBar() {
  const { open, count } = useShop(), path = usePathname();
  const item = (href: string, label: string, Icon: typeof House, on: boolean) => <Link href={href} aria-current={on ? 'page' : undefined}><Icon />{label}</Link>;
  return <nav className="tabbar" aria-label="Shortcuts">{item('/', 'Home', House, path === '/')}{item('/collections', 'Categories', LayoutGrid, path === '/collections')}<button type="button" onClick={() => open('cart')}><span className="cartico"><ShoppingCart />{count > 0 && <b>{count}</b>}</span>Cart</button>{item('/account', 'Account', User, path === '/account')}</nav>;
}

/** WhatsApp button; steps aside while a panel, popup or the checkout is open. */
export function ChatButton() {
  const { panel, modal } = useShop(), path = usePathname();
  if (panel || modal || path === '/checkout' || path === '/cart') return null;
  return <a className="chat" href={whatsappLink('Hello Furniture City, I have a question.')} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"><WhatsAppIcon size={28} /></a>;
}

export function Notice() { const { notice } = useShop(); return <div className={`notice${notice ? ' is-on' : ''}`} role="status">{notice}</div>; }
