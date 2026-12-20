'use client';
import { useState, type FormEvent } from 'react';
import { useAdmin } from '../AdminProvider';
import { Card, Confirm, Field, Head, Photo, Tabs, Toggle } from '../ui';
import type { Settings } from '../types';
import { waNumber } from '../util';
import { Password } from './Auth';

const PARTS = ['Shop', 'Payments', 'New orders', 'Password'] as const;

export function SettingsScreen() {
  const { data, save, alert, reset, toast } = useAdmin(), [part, setPart] = useState<(typeof PARTS)[number]>('Shop'), [s, setS] = useState(data.settings), [asking, setAsking] = useState(false), [error, setError] = useState(''), [done, setDone] = useState(false);
  const set = (patch: Partial<Settings>) => setS(o => ({ ...o, ...patch })), text = (label: string, key: keyof Settings, hint?: string, type = 'text') => <Field label={label} hint={hint} type={type} value={String(s[key])} onChange={e => set({ [key]: e.target.value })} />;
  const store = (e: FormEvent) => { e.preventDefault(); if (!s.cod && !s.bank) return toast('Keep at least one payment method on.'); const next = { ...s, whatsapp: waNumber(s.whatsapp) }; setS(next); save({ settings: next }, 'Settings saved'); };
  const sample = data.orders.find(o => o.status !== 'Cancelled');
  return (
    <><Head title="Settings" /><div className="tools"><Tabs label="Settings" items={PARTS} value={part} onChange={setPart} /></div>
      {part === 'Password' ? <Card title="Change password" className="is-narrow">{done ? <p className="note" role="status">The form works, but no password was changed. This starts working with the backend.</p> : <form onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); if (f.get('new') !== f.get('again')) return setError('The two passwords are not the same.'); setError(''); setDone(true); }}><Password id="current" label="Current password" auto="current-password" min={1} /><Password id="new" label="New password" auto="new-password" /><Password id="again" label="Repeat new password" auto="new-password" error={error} /><button type="submit" className="btn">Change password</button></form>}</Card>
        : <form onSubmit={store} className="is-narrow">
          {part === 'Shop' && <><Card title="Shop details">{text('Shop name', 'name')}<div className="grid2">{text('Phone', 'phone', undefined, 'tel')}{text('WhatsApp number', 'whatsapp', 'Customers’ orders go to this number.', 'tel')}</div>{text('Email', 'email', undefined, 'email')}{text('Address', 'address')}{text('Google Maps link', 'map', undefined, 'url')}</Card><Card title="Social media">{text('Facebook', 'facebook', undefined, 'url')}{text('Instagram', 'instagram', undefined, 'url')}{text('Pinterest', 'pinterest', undefined, 'url')}</Card></>}
          {part === 'Payments' && <><Card title="How customers can pay"><Toggle label="Cash on delivery" checked={s.cod} onChange={cod => set({ cod })} /><Toggle label="Bank transfer or QR code" checked={s.bank} onChange={bank => set({ bank })} /></Card>{s.bank && <Card title="Bank details">{text('Bank', 'bankName')}{text('Account name', 'accountName')}{text('Account number', 'accountNumber')}{text('IBAN', 'iban')}<Photo label="QR code" value={s.qr} max={700} onChange={qr => set({ qr })} /></Card>}</>}
          {part === 'New orders' && <Card title="When a new order arrives"><Toggle label="Show a popup" hint="Appears on any admin screen." checked={s.popup} onChange={popup => set({ popup })} /><Toggle label="Play a sound" checked={s.sound} onChange={sound => set({ sound })} /><button type="button" className="btn is-line" disabled={!sample} onClick={() => { if (!s.popup && !s.sound) return toast('Turn on the popup or sound first.'); save({ settings: { ...data.settings, popup: s.popup, sound: s.sound } }, 'Settings saved'); if (sample) alert(sample); }}>Try it</button></Card>}
          <button type="submit" className="btn">Save settings</button></form>}
      <div className="card is-narrow is-plain"><p className="muted">Want to start again? This brings back the sample products, orders and settings.</p><button type="button" className="link is-danger" onClick={() => setAsking(true)}>Restore sample data</button></div>
      {asking && <Confirm title="Restore sample data?" text="Everything you changed in the admin panel will be lost." action="Restore" onNo={() => setAsking(false)} onYes={() => { reset(); setAsking(false); setS(data.settings); location.reload(); }} />}</>
  );
}
