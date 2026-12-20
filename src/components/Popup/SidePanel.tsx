'use client';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Drawer from the left, used by the filter. */
export function SidePanel({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.documentElement.classList.add('hside_opened'); window.addEventListener('keydown', esc);
    return () => { document.documentElement.classList.remove('hside_opened'); window.removeEventListener('keydown', esc); };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fc-side" role="dialog" aria-label={title}><div className="fc-side__bg" onClick={onClose} /><div className="fc-side__box popup_filter">
      <h3 className="mg__0 tu bgb cw visible-sm fs__16 pr">{title}<button type="button" className="fc-plain" aria-label="Close" onClick={onClose}><i className="close_pp pegk pe-7s-close fs__40 ml__5" /></button></h3>{children}
    </div></div>, document.body);
}
