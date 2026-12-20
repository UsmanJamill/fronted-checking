import home from '@/data/home.json';
import { thumb } from '@/lib/format';
import { SmartLink } from '../Common/SmartLink';

const PROMISES = [['car', 'Free Delivery in LHR Over 100k', 'Free Delivery on all online orders above PKR 100,000.'], ['help2', 'SUPPORT 24/7', 'Contact us 24 hours a day, 7 days a week'], ['refresh', '7 DAYS RETURN', 'Simply return it within 7 days for an exchange.'], ['door-lock', '100% PAYMENT SECURE', 'We ensure 100% secure payment.']];

export function Promises() {
  return (
    <div className="shopify-section nt_section type_shipping"><div className="container fc-promises"><div className="row fl_nowrap fl_wrap_md oah use_border_false">
      {PROMISES.map(([icon, title, text]) => <div key={title} className="col-9 col-md-6 col-lg-3 mb__25"><div className="nt_shipping nt_icon_deafult tl row no-gutters al_center_"><div className="col-auto icon medium csi"><i className={`pegk pe-7s-${icon}`} /></div><div className="col content"><h3 className="title cd fs__14 mg__0 mb__5">{title}</h3><p className="mg__0">{text}</p></div></div></div>)}
    </div></div></div>
  );
}

export function CategoryIcons() {
  return (
    <div className="shopify-section nt_section type_brand_list"><div className="fc-brands"><div className="container"><div className="mt__30 nt_banner_holder brand_hover_2 row equal_nt nt_contain position_8 al_center cat_space_30">
      {home.brands.map(b => <div key={b.href} className="cat_space_item col-lg-2 col-md-6 col-6 brand_item tc"><SmartLink href={b.href} className="db"><img src={thumb(b.src, 256)} width={b.w} height={b.h} className="w__100" alt={b.href.split('/').pop()!.replace(/-?\d*$/, '').replace(/-/g, ' ')} style={{ maxWidth: b.w, height: 'auto' }} /></SmartLink></div>)}
    </div></div></div></div>
  );
}

export function Lookbook() {
  return (
    <div className="shopify-section type_lookbook_img"><div className="nt_full fc-lookbook"><div className="pin__maker pr"><div className="pin__image nt_bg_lz lazyloadt4sed" style={{ paddingTop: '44.8828125%', backgroundImage: `url("${thumb('/assets/images/sectional_sofa.png', 1920)}")` }} />
      {home.pins.map(p => <div key={p.href} className="pin__type pa pin__type_url pin__size--small pin_ic_1 fc-pin" style={{ left: `${p.left}%`, top: `${p.top}%`, transform: `translate(-${p.left}%,-${p.top}%)` }}><span className="zoompin" /><SmartLink href={p.href} aria-label={`Shop ${p.href.split('/').pop()!.replace(/-/g, ' ')}`} className="pin_tt cw"><i className="nav_link_icon" /></SmartLink></div>)}
    </div></div></div>
  );
}
