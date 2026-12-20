'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { thumb } from '@/lib/format';
import { EmailForm } from '../Common/EmailForm';
import { Modal } from './Modal';

const KEY = 'furniture-city-newsletter', DAYS = 7, SCROLL = 800;
/** Opens once on the homepage after scrolling 800px; ticking the box hides it for seven days (both as on the original). */
export function NewsletterPopup() {
  const [open, setOpen] = useState(false), [never, setNever] = useState(false);
  const home = usePathname() === '/';
  useEffect(() => {
    if (!home || sessionStorage.getItem(KEY) || Number(localStorage.getItem(KEY)) > Date.now()) return;
    const f = () => { if (scrollY > SCROLL) { removeEventListener('scroll', f); sessionStorage.setItem(KEY, '1'); setOpen(true); } };
    addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, [home]);
  if (!open) return null;
  const close = () => { if (never) localStorage.setItem(KEY, String(Date.now() + DAYS * 864e5)); setOpen(false); };
  return (
    <Modal onClose={close} label="Join the Newsletter"><div id="shopify-section-newsletter_pp" className="shopify-section"><div className="popup_new_wrap container mobile_new_false new_pp_des_2 bgw mfp-with-anim"><div className="row no-gutters al_center fl_center">
      <div className="col-12 col-md-6"><div className="popup_new_img pr oh"><div className="pr_lazy_img nt_bg_lz lazyloadt4sed" style={{ paddingTop: '87.59%', backgroundImage: `url("${thumb('/assets/images/11111111111111_17ffaea3-2fc0-4b94-8b8a-6b7d8e32c2a5.jpg', 828)}")` }} /></div></div>
      <div className="col-12 col-md-6 tc"><div className="popup_new_content newl_des_1"><h3>Join the Newsletter</h3>Subscribe to our newsletter to receive the latest updates and our promotions.<EmailForm />
        <div className="popup_new_footer">Your Information will never be shared with any third party.</div>
        <div className="popup_new_checkzone pr dib"><input type="checkbox" id="new_check_show" className="css_agree_ck mr__5" checked={never} onChange={e => setNever(e.target.checked)} /><label htmlFor="new_check_show">Do not show it anymore.</label><svg className="dn scl_selected" viewBox="0 0 24 24"><path d="M9 20l-7-7 3-3 4 4L19 4l3 3z" /></svg></div>
      </div></div></div></div></div></Modal>
  );
}
