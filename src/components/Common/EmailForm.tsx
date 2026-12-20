'use client';
import { useState, type FormEvent } from 'react';

/** Newsletter form. Validates the address; delivery needs a real mailing service (see README). */
export function EmailForm() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = String(new FormData(e.currentTarget).get('email')).trim();
    setMsg(!v ? { ok: false, text: 'Please enter your email address.' } : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? { ok: false, text: 'Please enter a valid email address.' }
      : { ok: true, text: 'Your email address is valid, but sign-ups are not connected to a mailing service yet.' });
  };
  return (
    <form className="js_mail_agree mc4wp-form pr z_100" noValidate onSubmit={submit}>
      <div className="mc4wp-form-fields"><div className="signup-newsletter-form row no-gutters pr oh">
        <div className="col col_email"><input type="email" name="email" placeholder="Your email address" aria-label="Your email address" className="tc tl_md input-text" /></div>
        <div className="col-auto"><button type="submit" className="btn_new_icon_false w__100 submit-btn truncate"><span>Subscribe</span></button></div>
      </div></div>
      <div className="mc4wp-response" role="status">{msg && <div className={`shopify-${msg.ok ? 'message' : 'error'} fc-form-msg${msg.ok ? '' : ' is-error'}`}>{msg.text}</div>}</div>
    </form>
  );
}
