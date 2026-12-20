'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { thumb } from '@/lib/format';
import type { ProductImage } from '@/lib/types';

/** Full-screen viewer: arrows, keyboard, swipe and click-to-zoom. */
export function Lightbox({ images, start, title, onClose }: { images: ProductImage[]; start: number; title: string; onClose: (i: number) => void }) {
  const [i, setI] = useState(start), [big, setBig] = useState(false), x0 = useRef<number | null>(null), n = images.length;
  const go = useCallback((d: number) => { setBig(false); setI(v => (v + d + n) % n); }, [n]);
  const done = useRef(() => onClose(i)); useEffect(() => { done.current = () => onClose(i); });
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') done.current(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    document.documentElement.classList.add('hside_opened'); addEventListener('keydown', k);
    return () => { document.documentElement.classList.remove('hside_opened'); removeEventListener('keydown', k); };
  }, [go]);
  return createPortal(
    <div className="fc-light" role="dialog" aria-modal="true" aria-label={title} onClick={e => { if (e.target === e.currentTarget) onClose(i); }}>
      <div className="fc-light__bar"><span className="fc-light__n">{i + 1} / {n}</span><button type="button" aria-label="Zoom" onClick={() => setBig(!big)}><i className={`las la-search-${big ? 'minus' : 'plus'}`} /></button><button type="button" aria-label="Full screen" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.(); }}><i className="las la-expand" /></button></div>
      <button type="button" className="fc-light__x" aria-label="Close" onClick={() => onClose(i)}><i className="las la-times" /></button>
      <div className={`fc-light__box${big ? ' is-big' : ''}`} onClick={e => { if (e.target === e.currentTarget) onClose(i); }} onPointerDown={e => { x0.current = e.clientX; }} onPointerUp={e => { const d = x0.current === null ? 0 : e.clientX - x0.current; x0.current = null; if (!big && n > 1 && Math.abs(d) > 50) go(d < 0 ? 1 : -1); else if (Math.abs(d) < 5 && e.target instanceof HTMLImageElement) setBig(!big); }}>
        <img src={images[i].src} alt={title} draggable={false} /></div>
      {n > 1 && <div className="fc-light__thumbs">{images.map((x, k) => <button type="button" key={x.id} aria-label={`Image ${k + 1}`} className={k === i ? 'is-on' : ''} onClick={() => { setBig(false); setI(k); }}><img src={thumb(x.src, 128)} alt="" /></button>)}</div>}
      <div className="fc-light__cap">{title}</div>
      {n > 1 && <><button type="button" className="fc-light__a is-prev" aria-label="Previous" onClick={() => go(-1)}><i className="las la-arrow-left" /></button><button type="button" className="fc-light__a is-next" aria-label="Next" onClick={() => go(1)}><i className="las la-arrow-right" /></button></>}
    </div>, document.body);
}
