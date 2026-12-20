'use client';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import nav from '@/data/navigation/navigation.json';
import { useShop } from '@/store/ShopProvider';
import { Drawer } from '../Common/Drawer';

export function MobileMenu() {
  const { panel, open } = useShop(), path = usePathname();
  useEffect(() => { open(null); }, [path, open]);
  return (
    <Drawer open={panel === 'menu'} onClose={() => open(null)} title="Menu" side="left"><nav className="mobnav" aria-label="Menu">
      <Link href="/collections/all" onClick={() => open(null)}>All furniture</Link>
      {nav.map(m => <details key={m.title} name="menu"><summary>{m.title}<ChevronDown size={20} /></summary>{m.links.map(l => <Link key={l.href} href={l.href} prefetch={false} onClick={() => open(null)}>{l.title}</Link>)}</details>)}
      <Link href="/account" onClick={() => open(null)}>My account</Link><Link href="/pages/faq" onClick={() => open(null)}>FAQ</Link><Link href="/pages/contact-us" onClick={() => open(null)}>Contact us</Link>
      <p>Need help?<br /><a href="tel:+923099911144">0309-9911144</a></p>
    </nav></Drawer>
  );
}
