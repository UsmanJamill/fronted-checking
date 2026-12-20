'use client';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

/** Panel that slides in from the left or right; used by the menu, cart and filters. */
export function Drawer({ open, onClose, title, side = 'right', children }: { open: boolean; onClose: () => void; title: string; side?: 'left' | 'right'; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null, key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    document.documentElement.classList.add('no-scroll'); addEventListener('keydown', key); box.current?.focus();
    return () => { document.documentElement.classList.remove('no-scroll'); removeEventListener('keydown', key); before?.focus?.(); };
  }, [open]);
  return (
    <div className={`drawer is-${side}${open ? ' is-open' : ''}`} inert={!open}><div className="drawer__bg" onClick={onClose} />
      <div ref={box} tabIndex={-1} className="drawer__box" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button type="button" className="round" aria-label="Close" onClick={onClose}><X /></button></header>{children}</div></div>
  );
}
