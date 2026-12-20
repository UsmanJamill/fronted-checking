'use client';
import { useState, type FormEvent } from 'react';
import { EMAIL, emailLink } from '@/lib/contact';
import { Field } from './Field';

/** With no mail service connected, sending opens the visitor's own email app with the message filled in. */
export function ContactForm({ idPrefix, subject }: { idPrefix: string; subject?: string }) {
  const [sent, setSent] = useState(false), id = (k: string) => `${idPrefix}-${k}`;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), g = (k: string) => String(f.get(k) ?? '').trim();
    location.href = emailLink(subject ? `Question about ${subject}` : 'Website enquiry', [...(subject ? [`Product: ${subject}`] : []), `Name: ${g('name')}`, `Email: ${g('email')}`, ...(g('phone') ? [`Phone: ${g('phone')}`] : []), '', g('body')].join('\n'));
    setSent(true);
  };
  return (
    <form onSubmit={submit}>{sent && <p className="msg" role="status">Your email app should now be open with this message ready to send. If nothing opened, write to {EMAIL} or call 0309-9911144.</p>}
      <div className="fields"><Field id={id('name')} name="name" label="Your name" autoComplete="name" required /><Field id={id('phone')} name="phone" label="Phone number (optional)" type="tel" autoComplete="tel" /><Field id={id('email')} name="email" label="Email" type="email" autoComplete="email" required />
        <div className="field"><label htmlFor={id('body')}>Message<span className="req"> *</span></label><textarea id={id('body')} name="body" rows={5} required /></div></div><button type="submit" className="btn">Send message</button></form>
  );
}
