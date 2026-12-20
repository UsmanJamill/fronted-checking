'use client';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { Lightbox } from './Lightbox';

/** Main photo with arrows, swipe, hover zoom, thumbnails and a full-screen view. */
export function ProductGallery({ product: p, imageId, badge, quick = false }: { product: Product; imageId: number | null; badge: ReactNode; quick?: boolean }) {
  const [at, setAt] = useState(0), [full, setFull] = useState(false), [zoom, setZoom] = useState(''), x0 = useRef<number | null>(null), n = p.images.length;
  useEffect(() => { const i = p.images.findIndex(x => x.id === imageId); if (i >= 0) setAt(i); }, [imageId, p]);
  const go = (d: number) => { setZoom(''); setAt(i => (i + d + n) % n); }, img = p.images[at];
  return (
    <div className={`gallery${n > 1 ? '' : ' is-single'}`}>
      <div className="gallery__main" style={zoom ? { transformOrigin: zoom } : undefined} onPointerDown={e => { x0.current = e.clientX; }} onPointerUp={e => { const d = x0.current === null ? 0 : e.clientX - x0.current; x0.current = null; if (n > 1 && Math.abs(d) > 45) go(d < 0 ? 1 : -1); }}
        onMouseMove={e => { if (quick || !matchMedia('(hover: hover) and (min-width: 1025px)').matches || (e.target as HTMLElement).closest('button:not(.gallery__open)')) return setZoom(''); const b = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - b.left) / b.width) * 100}% ${((e.clientY - b.top) / b.height) * 100}%`); }} onMouseLeave={() => setZoom('')}>
        <img key={img.id} src={thumb(img.src, 1080)} alt={n > 1 ? `${p.title}, photo ${at + 1} of ${n}` : p.title} draggable={false} className={zoom ? 'is-zoomed' : ''} style={{ transformOrigin: zoom || undefined }} />
        {!quick && <button type="button" className="gallery__open" aria-label="View full screen" onClick={() => setFull(true)} />}
        {badge}{!quick && <span className="round gallery__icon" aria-hidden><Expand /></span>}
        {n > 1 && <><button type="button" className="round is-prev" aria-label="Previous photo" onClick={() => go(-1)}><ChevronLeft /></button><button type="button" className="round is-next" aria-label="Next photo" onClick={() => go(1)}><ChevronRight /></button></>}
      </div>
      {n > 1 && <div className="thumbs">{p.images.map((x, i) => <button key={x.id} type="button" aria-label={`Photo ${i + 1}`} aria-current={i === at} onClick={() => setAt(i)}><img src={thumb(x.src, 128)} alt="" /></button>)}</div>}
      {full && <Lightbox images={p.images} start={at} title={p.title} onClose={i => { setFull(false); setAt(i); }} />}
    </div>
  );
}
