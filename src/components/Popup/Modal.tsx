'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Centred popup with the theme's Magnific Popup class names. */
export function Modal({ onClose, label, className = '', children }: { onClose: () => void; label: string; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, html = document.documentElement;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    html.classList.add('hside_opened'); window.addEventListener('keydown', key); box.current?.focus();
    return () => { html.classList.remove('hside_opened'); window.removeEventListener('keydown', key); before?.focus?.(); };
  }, []);
  return createPortal(
    <><div className="mfp-bg mfp-ready fc-mfp-bg" />
      <div className="mfp-wrap mfp-auto-cursor mfp-ready fc-mfp" onMouseDown={e => { if (!box.current?.contains(e.target as Node)) onClose(); }}>
        <div className="mfp-container mfp-inline-holder"><div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={`mfp-content ${className}`}>
          {children}<button title="Close (Esc)" type="button" className="mfp-close" onClick={onClose}>×</button>
        </div></div></div></>, document.body);
}
