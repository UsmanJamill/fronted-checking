'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type MouseEvent } from 'react';
import nav from '@/data/navigation/navigation.json';
import type { MobileItem } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { SmartLink } from '../Common/SmartLink';

export function MobileMenu() {
  const { panel, open } = useShop();
  const [opened, setOpened] = useState<string[]>([]);
  const path = usePathname();
  useEffect(() => { open(null); }, [path, open]);
  const flip = (k: string) => setOpened(o => (o.includes(k) ? o.filter(x => x !== k) : [...o, k]));
  const cls = (k: string) => (opened.includes(k) ? ' is_opened' : '');
  // The plus sign opens a level; a title without a link does too.
  const head = (k: string, href: string) => (e: MouseEvent) => { if (!href || (e.target as HTMLElement).closest('.nav_link_icon')) { e.preventDefault(); flip(k); } };
  return (
    <>
      <div id="nt_menu_canvas" className={`nt_fk_canvas nt_sleft lazyloadt4sed${panel === 'menu' ? ' act_opened' : ''}`} aria-hidden={panel !== 'menu'} inert={panel !== 'menu'}>
        <div className="mb_nav_tabs flex al_center mb_cat_false"><div className="mb_nav_title pr mb_nav_ul flex al_center fl_center active"><span className="db truncate">Menu</span></div></div>
        <div id="shopify-section-mb_nav_js" className="mb_nav_tab active"><ul id="menu_mb_ul" className="nt_mb_menu">
          {(nav.mobile as MobileItem[]).map(m => m.children.length ? (
            <li key={m.title} className={`menu-item item-level-0 menu-item-has-children only_icon_false${cls(m.title)}`}>
              <SmartLink href={m.href} onClick={head(m.title, m.href)}><span className="nav_link_txt flex al_center">{m.title}</span><span className="nav_link_icon ml__5" /></SmartLink>
              <ul className="sub-menu" style={{ display: cls(m.title) ? 'block' : 'none' }}>
                {m.children.map(c => { const k = `${m.title}/${c.title}`; return c.children.length ? (
                  <li key={k} className={`menu-item item-level-1 menu-item-has-children only_icon_false${cls(k)}`}>
                    <SmartLink href={c.href} onClick={head(k, c.href)}><span className="nav_link_txt flex al_center">{c.title}</span><span className="nav_link_icon ml__5" /></SmartLink>
                    <ul className="sub-sub-menu" style={{ display: cls(k) ? 'block' : 'none' }}>{c.children.map(l => <li className="menu-item item-level-2" key={l.href + l.title}><SmartLink href={l.href}>{l.title}</SmartLink></li>)}</ul>
                  </li>
                ) : <li key={k} className="menu-item item-level-1"><SmartLink href={c.href}>{c.title}</SmartLink></li>; })}
              </ul>
            </li>
          ) : <li key={m.title} className="menu-item item-level-0"><SmartLink href={m.href}>{m.title}</SmartLink></li>)}
          <li className="menu-item item-level-0 menu-item-btns menu-item-wishlist"><SmartLink href="/search?view=wish" onClick={() => open(null)}><span className="iconbtns">Wishlist</span></SmartLink></li>
          <li className="menu-item item-level-0 menu-item-btns menu-item-sea"><a href="/search" onClick={e => { e.preventDefault(); open('search'); }}><span className="iconbtns">Search</span></a></li>
          <li className="menu-item item-level-0 menu-item-btns menu-item-acount"><a href="/account" onClick={e => { e.preventDefault(); open('login'); }}><span className="iconbtns">Login / Register</span></a></li>
          <li className="menu-item item-level-0 menu-item-infos"><p className="menu_infos_title">Need help?</p><div className="menu_infos_text"><i className="pegk pe-7s-call fwb mr__10" />0309-9911144 <br /><i className="pegk pe-7s-mail fwb mr__10" /><a className="cg" href="mailto:haxiqtariq@gmail.com">haxiqtariq@gmail.com</a></div></li>
        </ul></div>
      </div>
      <i className="close_pp pegk pe-7s-close ts__03 cd close_mn_t4 ntpf op__0" role="button" aria-label="Close menu" onClick={() => open(null)} />
    </>
  );
}
