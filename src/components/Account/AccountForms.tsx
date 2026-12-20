'use client';
import { useId, useState, type FormEvent, type MouseEvent } from 'react';

export type AccountForm = 'login' | 'recover' | 'register';
const TITLES = { login: 'Login', recover: 'Recover password', register: 'Register' };
const SUBMIT = { login: 'Sign In', recover: 'Reset Password', register: 'Register' };

/** The original's account forms. Accounts live in Shopify, so submitting only validates and says what is missing. */
export function AccountForms({ form, setForm, onClose }: { form: AccountForm; setForm: (f: AccountForm) => void; onClose?: () => void }) {
  const [msg, setMsg] = useState(''), id = useId();
  const go = (f: AccountForm) => (e: MouseEvent) => { e.preventDefault(); setMsg(''); setForm(f); };
  const submit = (e: FormEvent) => { e.preventDefault(); setMsg('Customer accounts need a store backend, which is not connected to this site yet. Nothing was sent or saved.'); };
  const row = (name: string, label: string, type = 'text', auto = '', required = true) => <p className="form-row"><label htmlFor={id + name}>{label}{required && form !== 'recover' && <span className="required"> *</span>}</label><input id={id + name} type={type} autoComplete={auto} required={required} /></p>;
  return (
    <form className="nt_mini_cart flex column h__100 is_selected" onSubmit={submit}>
      <div className="mini_cart_header flex fl_between al_center"><div className="h3 widget-title tu fs__16 mg__0">{TITLES[form]}</div>{onClose && <i className="close_pp pegk pe-7s-close ts__03 cd" role="button" aria-label="Close" onClick={onClose} />}</div>
      <div className="mini_cart_wrap"><div className="mini_cart_content fixcl-scroll"><div className="fixcl-scroll-content">
        {msg && <p className="fc-form-msg" role="status">{msg}</p>}
        {form === 'register' && <>{row('first', 'First Name', 'text', 'given-name', false)}{row('last', 'Last Name', 'text', 'family-name', false)}</>}
        {row('email', form === 'recover' ? 'Email address' : 'Email', 'email', 'email')}
        {form !== 'recover' && row('pass', 'Password', 'password', form === 'login' ? 'current-password' : 'new-password')}
        <input type="submit" className="button button_primary w__100 tu" value={SUBMIT[form]} /><br />
        {form === 'login' && <><p className="mb__10 mt__20">New customer? <a href="#" className="link_acc" onClick={go('register')}>Create your account</a></p><p>Lost password? <a href="#" className="link_acc" onClick={go('recover')}>Recover password</a></p></>}
        {form === 'recover' && <p className="mb__10 mt__20">Remembered your password? <a href="#" className="link_acc" onClick={go('login')}>Back to login</a></p>}
        {form === 'register' && <p className="mb__10 mt__20">Already have an account? <a href="#" className="link_acc" onClick={go('login')}>Login here</a></p>}
      </div></div></div>
    </form>
  );
}
