'use client';
import { useState } from 'react';
import { useShop } from '@/store/ShopProvider';
import { AccountForms, type AccountForm } from './AccountForms';

export function LoginDrawer() {
  const { panel, open } = useShop(), on = panel === 'login';
  const [form, setForm] = useState<AccountForm>('login');
  return <div id="nt_login_canvas" className={`nt_fk_canvas lazyloadt4sed${on ? ' act_opened' : ''}`} aria-hidden={!on} inert={!on}><AccountForms form={form} setForm={setForm} onClose={() => open(null)} /></div>;
}
