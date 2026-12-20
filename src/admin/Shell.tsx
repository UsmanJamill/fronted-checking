'use client';
import { ClipboardList, ExternalLink, FileText, House, LayoutDashboard, LogOut, Menu as MenuIcon, Package, Palette, PanelsTopLeft, Settings, Shapes, Users, X, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useAdmin } from './AdminProvider';
import { NewOrder } from './NewOrder';
import { pic } from './util';

const NAV: [string, string, LucideIcon][][] = [
  [['/admin', 'Dashboard', LayoutDashboard], ['/admin/orders', 'Orders', ClipboardList], ['/admin/customers', 'Customers', Users]],
  [['/admin/products', 'Products', Package], ['/admin/categories', 'Categories', Shapes]],
  [['/admin/homepage', 'Homepage', House], ['/admin/pages', 'Pages', FileText], ['/admin/menus', 'Menus', PanelsTopLeft], ['/admin/design', 'Design', Palette]],
  [['/admin/settings', 'Settings', Settings]],
];
const OPEN = ['/admin/login', '/admin/forgot-password', '/admin/reset-password'];

export function Shell({ children }: { children: ReactNode }) {
  const { data, ready, signedIn, signIn, message } = useAdmin(), path = usePathname(), router = useRouter(), [menu, setMenu] = useState(false), free = OPEN.includes(path);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => { if (!ready) return; if (!signedIn && !free) router.replace('/admin/login'); if (signedIn && free) router.replace('/admin'); }, [ready, signedIn, free, router]);
  useEffect(() => { if (!menu) return; const f = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [menu]);
  const toast = <div className={`toast${message ? ' is-on' : ''}`} role="status">{message}</div>;
  if (!ready || signedIn === free) return <div className="loading"><div className="spin" role="status" aria-label="Loading" /></div>;
  if (free) return <>{children}{toast}</>;
  const fresh = data.orders.filter(o => o.status === 'New').length, on = (h: string) => (h === '/admin' ? path === h : path.startsWith(h));
  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>
      <header className="top"><button type="button" className="icon" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><MenuIcon /></button><img src={pic(data.design.logo, 256)} alt={data.settings.name} /><Link href="/admin/orders" className="icon" aria-label={`Orders, ${fresh} new`}><ClipboardList />{fresh > 0 && <b>{fresh}</b>}</Link></header>
      <div className={`shade${menu ? ' is-on' : ''}`} onClick={() => setMenu(false)} />
      <aside className={`side${menu ? ' is-on' : ''}`}><div className="side__head"><span><img src={pic(data.design.logo, 256)} alt={data.settings.name} /></span><button type="button" className="icon" aria-label="Close menu" onClick={() => setMenu(false)}><X /></button></div>
        <nav aria-label="Admin">{NAV.map((g, i) => <ul key={i}>{g.map(([h, t, Icon]) => <li key={h}><Link href={h} aria-current={on(h) ? 'page' : undefined}><Icon size={20} />{t}{h === '/admin/orders' && fresh > 0 && <b>{fresh}</b>}</Link></li>)}</ul>)}</nav>
        <div className="side__foot"><a href="/" target="_blank"><ExternalLink size={20} />View website</a><button type="button" onClick={() => signIn(false)}><LogOut size={20} />Log out</button></div></aside>
      <main id="main"><p className="sample">Sample data. Changes are saved in this browser only and do not appear on the website yet.</p>{children}</main>
      <NewOrder />{toast}
    </div>
  );
}
