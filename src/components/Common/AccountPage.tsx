'use client';
import { useState } from 'react';
import { AccountForms, type AccountForm } from './AccountForms';
export function AccountPage() { const [f, set] = useState<AccountForm>('login'); return <div className="fc-account"><AccountForms form={f} setForm={set} /></div>; }
