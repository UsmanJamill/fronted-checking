'use client';
import { useState, type ReactNode } from 'react';
import { EmailForm } from '../Common/EmailForm';
import { SmartLink } from '../Common/SmartLink';

const INFO = [['/pages/returns-policy-detail', 'Return & Shipping Policy'], ['/pages/home-furniture', 'Privacy Policy'], ['/pages/terms-conditions', 'Terms & Conditions']];
const COMPANY = [['/pages/contact-us', 'Contact Us'], ['https://sonic.pk/tracking', 'Track Your Order'], ['/pages/faq', 'FAQ'], ['/account', 'My Account']];
const SOCIAL = [['https://www.facebook.com/furniturecitypk', 'Facebook'], ['https://www.instagram.com/furniturecitylahore/', 'Instagram'], ['https://www.pinterest.com/furniturecitypk', 'Pinterest']];

function Widget({ title, className, children }: { title: string; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="col-lg-3 col-md-6 col-12 mb__50 order-1"><aside className={`widget ${className}${open ? ' footer_opened' : ''}`}>
      <h3 className="widget-title fwsb flex al_center fl_between fs__16 mg__0 mb__30" onClick={() => setOpen(!open)}><span className="txt_title">{title}</span><span className="nav_link_icon ml__5" /></h3>
      {children}
    </aside></div>
  );
}
const Menu = ({ links }: { links: string[][] }) => <div className="menu_footer widget_footer"><ul className="menu">{links.map(([h, t]) => <li className="menu-item" key={h}><SmartLink href={h}>{t}</SmartLink></li>)}</ul></div>;

export function Footer() {
  return (
    <footer id="nt_footer" className="bgbl footer-1">
      <div id="shopify-section-footer_top" className="shopify-section footer__top type_instagram"><div className="footer__top_wrap footer_sticky_false footer_collapse_true nt_bg_overlay pr oh pb__30 pt__80"><div className="container pr z_100"><div className="row">
        <Widget title="GET IN TOUCH" className="widget_text widget_logo"><div className="textwidget widget_footer tl_md tl"><div className="footer-contact">
          {['tzahoor@gmail.com', 'haxiqtariq@gmail.com'].map(m => <p key={m}><i className="pegk pe-7s-mail" /><span> <a href={`mailto:${m}`}>{m} </a></span></p>)}
          <p><i className="pegk pe-7s-call" /> <span> 0309-9911144</span></p>
          <div className="nt-social border_ black_">{SOCIAL.map(([h, t]) => <a key={t} rel="noopener noreferrer nofollow" href={h} target="_blank" className={`${t.toLowerCase()} cb ttip_nt tooltip_top`}><span className="tt_txt">Follow on {t}</span><i className={`facl facl-${t.toLowerCase()}`} /></a>)}</div>
        </div></div></Widget>
        <Widget title="INFORAMTION" className="widget_nav_menu"><Menu links={INFO} /></Widget>
        <Widget title="THE COMPANY" className="widget_nav_menu"><Menu links={COMPANY} /></Widget>
        <Widget title="NEWSLETTER SIGNUP" className="widget_text"><div className="textwidget widget_footer newl_des_1"><p>Subscribe to our newsletter and get latest offers update</p><EmailForm /></div></Widget>
      </div></div></div></div>
      <div id="shopify-section-footer_bot" className="shopify-section footer__bot"><div className="footer__bot_wrap pt__20 pb__20"><div className="container pr tc"><div className="row">
        <div className="col-lg-6 col-md-12 col-12 col_1 f_bot_bt_payment"><div className="dib"><img src="/assets/images/Screenshot_2021-06-01_190530.jpg" alt="Cash on delivery, Visa, Mastercard, Easypaisa, JazzCash" /></div></div>
        <div className="col-lg-6 col-md-12 col-12 col_2 f_bot_bt_payment"><div className="dib"><img src="/assets/images/Screenshot_2021-06-01_190530ff.jpg" alt="TCS, Trax, Leopards" /></div></div>
      </div></div></div></div>
    </footer>
  );
}
