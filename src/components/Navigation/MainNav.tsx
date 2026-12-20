'use client';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import nav from '@/data/navigation/navigation.json';

/** Room menus for larger screens. Opens on hover, click or keyboard. */
export function MainNav() {
  const [on, setOn] = useState(-1), path = usePathname(), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setOn(-1), [path]);
  const show = (i: number) => { clearTimeout(timer.current); setOn(i); }, hide = () => { timer.current = setTimeout(() => setOn(-1), 150); };
  return (
    <nav className="mainnav" aria-label="Main" onKeyDown={e => e.key === 'Escape' && setOn(-1)}><ul className="wrap">
      <li><Link href="/collections/all">All furniture</Link></li>
      {nav.map((m, i) => (
        <li key={m.title} onMouseEnter={() => show(i)} onMouseLeave={hide} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOn(-1); }}>
          <button type="button" aria-expanded={on === i} onClick={() => show(i)}>{m.title}<ChevronDown size={16} /></button>
          {on === i && <ul className="drop">{m.links.map(l => <li key={l.href}><Link href={l.href} prefetch={false}>{l.title}</Link></li>)}</ul>}
        </li>
      ))}
      <li><Link href="/pages/contact-us">Contact</Link></li>
    </ul></nav>
  );
}
