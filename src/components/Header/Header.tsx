'use client';
import { MapPin, Menu, Phone, ShoppingCart, User } from 'lucide-react';
import Link from 'next/link';
import { useShop } from '@/store/ShopProvider';
import { MainNav } from '../Navigation/MainNav';
import { SearchBox } from '../Search/SearchBox';

export const LOGO = '/assets/icons/furniture_9e30ea9b-2c5a-4125-b6ab-5db10e0a8ca4.png';

export function Header({ offer }: { offer: number }) {
  const { open, count } = useShop();
  return (
    <header className="header">
      <div className="topbar"><div className="wrap"><a href="tel:+923099911144"><Phone size={15} />0309-9911144</a>{offer > 0 && <Link href="/collections/all">Up to {offer}% off selected furniture</Link>}<a href="https://g.co/kgs/SgpNBhv"><MapPin size={15} />Visit our Lahore store</a></div></div>
      <div className="wrap header__main">
        <button type="button" className="iconbtn header__menu" aria-label="Open menu" onClick={() => open('menu')}><Menu /></button>
        <Link href="/" className="header__logo"><img src={LOGO} width={146} height={64} alt="Furniture City" /></Link>
        <SearchBox />
        <div className="header__act"><Link href="/account" className="iconbtn header__user"><User /><span>Account</span></Link>
          <button type="button" className="iconbtn" aria-label={`Cart, ${count} items`} onClick={() => open('cart')}><span className="cartico"><ShoppingCart />{count > 0 && <b>{count}</b>}</span><span>Cart</span></button></div>
      </div>
      <MainNav />
    </header>
  );
}
