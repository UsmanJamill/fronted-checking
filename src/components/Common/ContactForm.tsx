'use client';
import { useState, type FormEvent } from 'react';

/** Contact form. With no mail service connected, sending opens the visitor's own email app with the message filled in. */
export function ContactForm({ idPrefix, subject }: { idPrefix: string; subject?: string }) {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), g = (k: string) => String(f.get(k) ?? '').trim();
    const body = [subject && `Product: ${subject}`, `Name: ${g('name')}`, `Email: ${g('email')}`, g('phone') ? `Phone: ${g('phone')}` : undefined, '', g('body')].filter(x => typeof x === 'string').join('\n');
    location.href = `mailto:haxiqtariq@gmail.com?subject=${encodeURIComponent(subject ? `Question about ${subject}` : 'Website enquiry')}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const id = (k: string) => `${idPrefix}-${k}`;
  return (
    <form className="contact-form" onSubmit={submit}>
      {sent && <p className="fc-form-msg" role="status">Your email app should now be open with this message ready to send. If nothing opened, write to haxiqtariq@gmail.com or call 0309-9911144.</p>}
      <p><label htmlFor={id('name')}>Your Name (required)</label><input required type="text" id={id('name')} name="name" autoComplete="name" /></p>
      <p><label htmlFor={id('email')}>Your Email (required)</label><input required type="email" id={id('email')} name="email" autoComplete="email" /></p>
      <p><label htmlFor={id('phone')}>Your Phone Number</label><input type="tel" id={id('phone')} name="phone" pattern="[0-9+ \-]*" autoComplete="tel" /></p>
      <p><label htmlFor={id('body')}>Your Message</label><textarea rows={idPrefix === 'ask' ? 5 : 20} id={id('body')} name="body" required /></p>
      <input type="submit" className="button w__100" value="Send" />
    </form>
  );
}
