'use client';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useAdmin } from '../AdminProvider';
import { pic } from '../util';

function Frame({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  const { data } = useAdmin();
  return <div className="auth"><main><img src={pic(data.design.logo, 384)} alt={data.settings.name} /><h1>{title}</h1><p className="muted">{text}</p>{children}</main></div>;
}
export function Password({ id, label, auto, min = 8, error }: { id: string; label: string; auto: string; min?: number; error?: string }) {
  const [show, setShow] = useState(false);
  return <div className="field"><label htmlFor={id}>{label}</label><div className="pass"><input id={id} name={id} type={show ? 'text' : 'password'} autoComplete={auto} minLength={min} required aria-invalid={!!error} /><button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>{error && <span className="err" role="alert">{error}</span>}</div>;
}

export function Login() {
  const { signIn } = useAdmin();
  return (
    <Frame title="Log in" text="Manage your orders, products and website.">
      <form onSubmit={e => { e.preventDefault(); signIn(true); }}><div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div><Password id="password" label="Password" auto="current-password" min={1} /><button type="submit" className="btn">Log in</button></form>
      <p><Link href="/admin/forgot-password">Forgot password?</Link></p><p className="note">Sample version: any email and password will open it. Please don&apos;t use a real password.</p>
    </Frame>
  );
}
export function Forgot() {
  const [sent, setSent] = useState('');
  return (
    <Frame title="Forgot password" text="Enter your email and we will send you a link to set a new password.">
      {sent ? <><p className="note" role="status">This is how it will look: “We sent a link to {sent}.” No email was sent, because the backend is not connected yet.</p><Link className="btn" href="/admin/reset-password">See the next screen</Link></>
        : <form onSubmit={e => { e.preventDefault(); setSent(String(new FormData(e.currentTarget).get('email'))); }}><div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required /></div><button type="submit" className="btn">Send link</button></form>}
      <p><Link href="/admin/login">Back to login</Link></p>
    </Frame>
  );
}
export function Reset() {
  const [error, setError] = useState(''), [done, setDone] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (f.get('new-password') !== f.get('repeat-password')) return setError('The two passwords are not the same.'); setError(''); setDone(true); };
  return (
    <Frame title="Set a new password" text="Use at least 8 characters.">
      {done ? <p className="note" role="status">The form works, but no password was changed. This starts working with the backend.</p> : <form onSubmit={submit}><Password id="new-password" label="New password" auto="new-password" /><Password id="repeat-password" label="Repeat new password" auto="new-password" error={error} /><button type="submit" className="btn">Save password</button></form>}
      <p><Link href="/admin/login">Back to login</Link></p>
    </Frame>
  );
}
