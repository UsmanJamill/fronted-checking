'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { mainPhoto } from '@/lib/format';
import type { CartLine, Order, Product, Profile, Variant } from '@/lib/types';

export type Panel = 'cart' | 'search' | 'menu' | null;
export type Modal = { kind: 'quickview' | 'quickshop' | 'ask'; handle: string; /** already known, so the popup can open at once */ product?: Product; title?: string; /** cart line being edited */ replace?: number } | null;
interface Saved { cart: CartLine[]; note: string; recent: string[]; orders: Order[]; /** null until the visitor saves their own details */ profile: Profile | null; signedOut: boolean }
const EMPTY: Saved = { cart: [], note: '', recent: [], orders: [], profile: null, signedOut: false };
const KEY = 'furniture-city';

interface Shop extends Saved {
  ready: boolean; count: number; subtotal: number; panel: Panel; modal: Modal; notice: string;
  open: (p: Panel) => void; setModal: (m: Modal) => void; notify: (text: string) => void;
  addToCart: (p: Product, v: Variant, qty?: number, replace?: number) => void; setQty: (variantId: number, qty: number) => void;
  setNote: (s: string) => void; viewed: (handle: string) => void;
  saveOrder: (o: Order) => void; clearCart: () => void; setProfile: (p: Profile) => void; setSignedOut: (v: boolean) => void;
}
const Ctx = createContext<Shop | null>(null);
export function useShop() { const c = useContext(Ctx); if (!c) throw new Error('useShop needs ShopProvider'); return c; }

export function ShopProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try { setS({ ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }); } catch { /* unreadable storage: start empty */ }
    setReady(true);
    // keep several open tabs in step
    const sync = (e: StorageEvent) => { if (e.key === KEY && e.newValue) setS({ ...EMPTY, ...JSON.parse(e.newValue) }); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(s)); }, [s, ready]);

  useEffect(() => {
    document.documentElement.classList.toggle('hside_opened', !!panel);
    document.body.classList.toggle('pside_opened', !!panel);
    if (!panel) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanel(null); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [panel]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(t); }, [notice]);

  const addToCart = useCallback((p: Product, v: Variant, qty = 1, replace?: number) => {
    setS(old => {
      const o = replace === undefined ? old : { ...old, cart: old.cart.filter(l => l.variantId !== replace) };
      const line = o.cart.find(l => l.variantId === v.id);
      const image = mainPhoto(p, v)?.src ?? '';
      const cart = line ? o.cart.map(l => (l === line ? { ...l, qty: l.qty + qty } : l))
        : [...o.cart, { variantId: v.id, handle: p.handle, title: p.title, variant: p.option ? v.title : '', option: p.option ?? '', price: v.price, compare: v.compare, image, qty }];
      return { ...o, cart };
    });
    setModal(null); setPanel('cart');
  }, []);
  const setQty = useCallback((id: number, qty: number) => setS(o => ({ ...o, cart: qty < 1 ? o.cart.filter(l => l.variantId !== id) : o.cart.map(l => (l.variantId === id ? { ...l, qty } : l)) })), []);
  const viewed = useCallback((h: string) => setS(o => (o.recent[0] === h ? o : { ...o, recent: [h, ...o.recent.filter(x => x !== h)].slice(0, 12) })), []);
  const setNote = useCallback((note: string) => setS(o => ({ ...o, note })), []);

  const saveOrder = useCallback((order: Order) => setS(o => ({ ...o, orders: [order, ...o.orders.filter(x => x.number !== order.number)] })), []);
  const clearCart = useCallback(() => setS(o => ({ ...o, cart: [], note: '' })), []);
  const setProfile = useCallback((profile: Profile) => setS(o => ({ ...o, profile })), []);
  const setSignedOut = useCallback((signedOut: boolean) => setS(o => ({ ...o, signedOut })), []);

  const value = useMemo<Shop>(() => ({
    ...s, ready, panel, modal, notice, open: setPanel, setModal, notify: setNotice, addToCart, setQty, setNote, viewed, saveOrder, clearCart, setProfile, setSignedOut,
    count: s.cart.reduce((n, l) => n + l.qty, 0), subtotal: s.cart.reduce((n, l) => n + l.qty * l.price, 0),
  }), [s, ready, panel, modal, notice, addToCart, setQty, setNote, viewed, saveOrder, clearCart, setProfile, setSignedOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
