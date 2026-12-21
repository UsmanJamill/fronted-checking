'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Order } from '@/lib/types';
import { sampleOrders } from './sampleOrders';
import type { AdminData, AOrder, Seed } from './types';

const KEY = 'fc-admin', SHOP = 'furniture-city', SESSION = 'fc-admin-session', VERSION = 1;
interface Admin {
  data: AdminData; ready: boolean; signedIn: boolean; signIn: (yes: boolean) => void;
  /** merge changes and keep them in this browser; returns false when the browser has no room left */
  save: (patch: Partial<AdminData>, message?: string) => boolean;
  toast: (text: string) => void; message: string; alerts: AOrder[]; alert: (o: AOrder) => void; dismiss: () => void; reset: () => void;
}
const Ctx = createContext<Admin | null>(null);
export function useAdmin() { const c = useContext(Ctx); if (!c) throw new Error('useAdmin needs AdminProvider'); return c; }

const fromShop = (o: Order): AOrder => ({ number: o.number, date: /T/.test(o.date) ? o.date : new Date().toISOString(), status: 'New', payment: o.payment === 'Bank transfer' ? 'Bank transfer' : 'Cash on delivery', paid: false, customer: o.customer ?? { name: 'Customer', phone: '', email: '', city: '', address: '' }, items: o.items, note: o.note ?? '', real: true });

/** Short two-note chime. Browsers stay silent until the page has been clicked once. */
function chime() {
  try {
    const c = new AudioContext(); [[880, 0], [1175, 0.16]].forEach(([f, t]) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.connect(g).connect(c.destination); g.gain.setValueAtTime(0.0001, c.currentTime + t); g.gain.exponentialRampToValueAtTime(0.2, c.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + 0.5); o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.55); });
    setTimeout(() => void c.close(), 1200);
  } catch { /* no sound available */ }
}

/**
 * Holds everything the admin edits. Until the backend exists it starts from sample data and is kept in this browser only.
 * Orders placed on the website in the same browser are picked up, which shows how new-order alerts will work.
 */
export function AdminProvider({ seed, children }: { seed: Seed; children: ReactNode }) {
  const fresh = useCallback((): AdminData => ({ ...seed, orders: sampleOrders(seed.products), seen: [] }), [seed]);
  const [data, setData] = useState<AdminData>({ ...seed, orders: [], seen: [] }), [ready, setReady] = useState(false), [signedIn, setSignedIn] = useState(false), [message, setMessage] = useState(''), [alerts, setAlerts] = useState<AOrder[]>([]);
  const now = useRef(data);
  const keep = useCallback((next: AdminData) => {
    try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, data: next })); } catch { return false; }
    now.current = next; setData(next); return true;
  }, []);
  const toast = useCallback((text: string) => setMessage(text), []);
  useEffect(() => { if (!message) return; const t = setTimeout(() => setMessage(''), 3200); return () => clearTimeout(t); }, [message]);

  const alert = useCallback((o: AOrder) => { const s = now.current.settings; if (s.popup) setAlerts(a => [...a, o]); if (s.sound) chime(); }, []);
  const collect = useCallback(() => {
    let found: Order[] = []; try { found = JSON.parse(localStorage.getItem(SHOP) ?? '{}').orders ?? []; } catch { /* unreadable: nothing to add */ }
    const known = new Set(now.current.seen), added = found.filter(o => !known.has(o.number)).map(fromShop);
    if (added.length && keep({ ...now.current, orders: [...added, ...now.current.orders], seen: [...known, ...added.map(o => o.number)] })) added.reverse().forEach(alert);
  }, [keep, alert]);

  useEffect(() => {
    const read = () => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (s?.v !== VERSION) return null; const d = s.data as AdminData; for (const p of d.products) for (const v of p.variants) { const w = seed.products.find(x => x.id === p.id)?.variants.find(x => x.id === v.id); v.swatch ??= w?.swatch ?? ''; v.photos ??= w?.photos ?? []; } return d; } catch { return null; } };
    const saved = read() ?? fresh(); now.current = saved; setData(saved); setSignedIn(localStorage.getItem(SESSION) === '1'); setReady(true);
    const sync = (e: StorageEvent) => { if (e.key === SHOP && localStorage.getItem(SESSION) === '1') collect(); if (e.key === KEY) { const d = read(); if (d) { now.current = d; setData(d); } } if (e.key === SESSION) setSignedIn(e.newValue === '1'); };
    addEventListener('storage', sync); return () => removeEventListener('storage', sync);
  }, [fresh, collect, seed]);
  useEffect(() => { if (ready && signedIn) collect(); }, [ready, signedIn, collect]);

  const value = useMemo<Admin>(() => ({
    data, ready, signedIn, message, alerts, toast, alert, dismiss: () => setAlerts(a => a.slice(1)),
    signIn: yes => { if (yes) localStorage.setItem(SESSION, '1'); else { localStorage.removeItem(SESSION); setAlerts([]); } setSignedIn(yes); },
    save: (patch, text) => { const ok = keep({ ...now.current, ...patch }); toast(ok ? text ?? 'Saved' : 'Not saved. This browser has no room left, so try a smaller photo.'); return ok; },
    reset: () => { localStorage.removeItem(KEY); const d = fresh(); now.current = d; setData(d); toast('Sample data restored'); },
  }), [data, ready, signedIn, message, alerts, toast, alert, keep, fresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
