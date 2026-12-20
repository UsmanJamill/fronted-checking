'use client';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ProductImage } from '@/lib/types';

/** Full-screen viewer: arrows, keyboard, swipe and zoom. */
export function Lightbox({ images, start, title, onClose }: { images: ProductImage[]; start: number; title: string; onClose: (i: number) => void }) {
  const [i, setI] = useState(start), [big, setBig] = useState(false), x0 = useRef<number | null>(null), box = useRef<HTMLDivElement>(null), n = images.length;
  const go = useCallback((d: number) => { setBig(false); setI(v => (v + d + n) % n); }, [n]), done = useRef(() => onClose(i));
  useEffect(() => { done.current = () => onClose(i); });
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') done.current(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    document.documentElement.classList.add('no-scroll'); addEventListener('keydown', k); box.current?.focus();
    return () => { document.documentElement.classList.remove('no-scroll'); removeEventListener('keydown', k); };
  }, [go]);
  return createPortal(
    <div ref={box} tabIndex={-1} className="light" role="dialog" aria-modal="true" aria-label={title}><header><span>{title}{n > 1 && `, ${i + 1} of ${n}`}</span><button type="button" className="round" aria-label={big ? 'Zoom out' : 'Zoom in'} onClick={() => setBig(!big)}>{big ? <ZoomOut /> : <ZoomIn />}</button><button type="button" className="round" aria-label="Close" onClick={() => onClose(i)}><X /></button></header>
      <div className={`light__box${big ? ' is-big' : ''}`} onClick={e => { if (e.target === e.currentTarget) onClose(i); }} onPointerDown={e => { x0.current = e.clientX; }} onPointerUp={e => { const d = x0.current === null ? 0 : e.clientX - x0.current; x0.current = null; if (!big && n > 1 && Math.abs(d) > 45) go(d < 0 ? 1 : -1); }}><img src={images[i].src} alt={title} draggable={false} /></div>
      {n > 1 && <><button type="button" className="round is-prev" aria-label="Previous photo" onClick={() => go(-1)}><ChevronLeft /></button><button type="button" className="round is-next" aria-label="Next photo" onClick={() => go(1)}><ChevronRight /></button></>}
    </div>, document.body);
}
