'use client';
import Link from 'next/link';
import { useShop, type Panel } from '@/store/ShopProvider';
import { AnnouncementBar } from '../AnnouncementBar/AnnouncementBar';
import { MegaMenu } from '../Navigation/MegaMenu';

const LOGO = '/assets/icons/furniture_9e30ea9b-2c5a-4125-b6ab-5db10e0a8ca4.png';

export function Header() {
  const { open, count, wishlist } = useShop();
  const panel = (p: Panel) => (e: React.MouseEvent) => { e.preventDefault(); open(p); };
  return (
    <header id="ntheader" className="ntheader header_3 h_icon_iccl"><div className="ntheader_wrapper pr z_200">
      <AnnouncementBar />
      <div id="shopify-section-header_3" className="shopify-section sp_header_mid"><div className="header__mid"><div className="container"><div className="row al_center css_h_se">
        <div className="col-md-4 col-3 dn_lg"><a href="/" aria-label="Open menu" className="push_side push-menu-btn lh__1 flex al_center" onClick={panel('menu')}>
          <svg xmlns="http://www.w3.org/2000/svg" width="30" height="16" viewBox="0 0 30 16"><rect width="30" height="1.5" /><rect y="7" width="20" height="1.5" /><rect y="14" width="30" height="1.5" /></svg></a></div>
        <div className="col-lg-2 col-md-4 col-6 tc tl_lg"><div className="branding ts__05 lh__1"><Link className="dib" href="/">
          <img className="w__100 logo_normal dn db_lg" src={LOGO} alt="Furniture City (Lahore)" style={{ width: 150 }} />
          <img className="w__100 logo_mobile dn_lg" src={LOGO} alt="Furniture City (Lahore)" style={{ width: 200 }} />
        </Link></div></div>
        <div className="col dn db_lg"><MegaMenu /></div>
        <div className="col-lg-auto col-md-4 col-3 tr col_group_btns"><div className="nt_action in_flex al_center cart_des_1">
          <a className="icon_search push_side cb chp" href="/search" aria-label="Search" onClick={panel('search')}><i className="iccl iccl-search" /></a>
          <div className="my-account ts__05 pr dn db_md"><a className="cb chp db push_side" href="/account" aria-label="Account" onClick={panel('login')}><i className="iccl iccl-user" /></a></div>
          <Link className="icon_like cb chp pr dn db_md js_link_wis" href="/search?view=wish" aria-label="Wishlist"><i className="iccl iccl-heart pr"><span className="op__0 ts_op pa tcount jswcount bgb br__50 cw tc">{wishlist.length}</span></i></Link>
          <div className="icon_cart pr"><a className="push_side pr cb chp db" href="/cart" aria-label="Cart" onClick={panel('cart')}><i className="iccl iccl-cart pr"><span className="op__0 ts_op pa tcount jsccount bgb br__50 cw tc">{count}</span></i></a></div>
        </div></div>
      </div></div></div></div>
    </div></header>
  );
}
