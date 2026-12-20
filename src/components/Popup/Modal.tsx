'use client';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function Modal({ onClose, label, wide = false, children }: { onClose: () => void; label: string; wide?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    document.documentElement.classList.add('no-scroll'); addEventListener('keydown', key); box.current?.focus();
    return () => { document.documentElement.classList.remove('no-scroll'); removeEventListener('keydown', key); before?.focus?.(); };
  }, []);
  return createPortal(<div className="modal" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={`modal__box${wide ? ' is-wide' : ''}`}><button type="button" className="round modal__x" aria-label="Close" onClick={onClose}><X /></button>{children}</div></div>, document.body);
}
