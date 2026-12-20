'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import nav from '@/data/navigation/navigation.json';
import type { MegaItem } from '@/lib/types';
import { SmartLink } from '../Common/SmartLink';

export function MegaMenu() {
  const [on, setOn] = useState(-1);
  const [left, setLeft] = useState(0);
  const path = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => setOn(-1), [path]);

  const show = (i: number, li: HTMLElement) => {
    clearTimeout(timer.current);
    const sub = li.querySelector<HTMLElement>('.sub-menu'), bar = li.parentElement;
    if (sub && bar) { // centre under the item, but stay within the menu bar
      const a = li.getBoundingClientRect(), b = bar.getBoundingClientRect(), w = sub.offsetWidth;
      const x = Math.max(b.left, Math.min(a.left + a.width / 2 - w / 2, Math.max(b.left, b.right - w)));
      setLeft(Math.round(x - a.left));
    }
    setOn(i);
  };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOn(-1), 120); };
  return (
    <nav className="nt_navigation tc hover_side_up nav_arrow_true"><ul id="nt_menu_id" className="nt_menu in_flex wrap al_center">
      {(nav.desktop as MegaItem[]).map((m, i) => (
        <li key={m.title} className={`type_mega menu_wid_cus menu-item has-children menu_has_offsets menu_center pos_center${on === i ? ' menu_item_hover is_hover' : ''}`}
          onMouseEnter={e => show(i, e.currentTarget)} onMouseLeave={hide} onFocus={e => show(i, e.currentTarget)} onBlur={hide}>
          <SmartLink className="lh__1 flex al_center pr" href={m.href}>{m.title}</SmartLink>
          <div className="cus sub-menu" style={on === i ? { left } : undefined}><div className="container" style={{ width: m.width }}><div className="row lazy_menu">
            {m.columns.map(c => (
              <div key={c.title} className={`type_mn_link menu-item sub-column-item ${c.col}`}>
                <SmartLink href={c.href}>{c.title}</SmartLink>
                <ul className="sub-column not_tt_mn">{c.links.map(l => <li className="menu-item" key={l.href + l.title}><SmartLink href={l.href}>{l.title}</SmartLink></li>)}</ul>
              </div>
            ))}
          </div></div></div>
        </li>
      ))}
    </ul></nav>
  );
}
