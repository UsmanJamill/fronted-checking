'use client';
import { Children, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useShop } from '@/store/ShopProvider';

const WAIT = 3500;

/**
 * Endless row that moves one item to the right every few seconds.
 * It stops under the mouse, while focused, when out of view, and for visitors who prefer less motion. Swipe and arrows work too.
 */
export function AutoRow({ children, label, kind }: { children: ReactNode; label: string; kind: 'cats' | 'products' }) {
  const items = Children.toArray(children), n = items.length, view = useRef<HTMLDivElement>(null), start = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [pos, setPos] = useState(n), [jump, setJump] = useState(false), [drag, setDrag] = useState(0), [hold, setHold] = useState(false), [seen, setSeen] = useState(false), [per, setPer] = useState(kind === 'cats' ? 7 : 4);
  const { panel, modal } = useShop(), still = n <= per;
  const step = useCallback((d: number) => { setJump(false); setPos(p => p + d); }, []);
  // three copies are drawn; after each move, return unseen to the middle one
  const settle = () => { if (pos >= 2 * n || pos < n) { setJump(true); setPos(p => ((p % n) + n) % n + n); } };
  useEffect(() => {
    const el = view.current; if (!el) return;
    const size = () => setPer(Number(getComputedStyle(el).getPropertyValue('--per')) || 4); size();
    const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 }); ro.observe(el); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);
  useEffect(() => {
    if (still || hold || !seen || panel || modal || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => { if (!document.hidden) step(-1); else setPos(p => p); }, WAIT); return () => clearTimeout(t);
  }, [pos, still, hold, seen, panel, modal, step]);
  useEffect(() => { const f = () => { if (!document.hidden) setHold(false); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);

  const down = (e: PointerEvent) => { if (e.button === 0 && !still) { start.current = { x: e.clientX, y: e.clientY, moved: false }; settle(); } };
  const move = (e: PointerEvent) => { const s = start.current; if (!s) return; const dx = e.clientX - s.x; if (!s.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - s.y)) { s.moved = true; setHold(true); view.current?.setPointerCapture(e.pointerId); } if (s.moved) setDrag(dx); };
  const up = (e: PointerEvent) => {
    const s = start.current; start.current = null; if (!s?.moved) return;
    const cell = (view.current?.clientWidth ?? 1) / per, by = -Math.round(drag / cell) || (Math.abs(drag) > 30 ? -Math.sign(drag) : 0);
    setDrag(0); if (e.pointerType !== 'mouse') setHold(false); if (by) step(Math.max(-n + 1, Math.min(n - 1, by)));
    const stop = (c: Event) => { c.preventDefault(); c.stopPropagation(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 50);
  };
  const cells = still ? items : [...items, ...items, ...items], at = still ? 0 : pos;
  return (
    <div className={`fc-auto is-${kind}`} role="region" aria-label={label} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={e => { if (e.target.matches(':focus-visible')) setHold(true); }} onBlur={() => setHold(false)}>
      <div className="fc-auto__view" ref={view} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDragStart={e => e.preventDefault()}>
        <div className={`fc-auto__track${still ? ' is-still' : ''}`} onTransitionEnd={e => { if (e.target === e.currentTarget) settle(); }} style={{ transform: still ? undefined : `translateX(calc(${at} * -100% / var(--per) + ${drag}px))`, transition: jump || drag ? 'none' : undefined }}>
          {cells.map((c, i) => <div key={i} className="fc-auto__cell" inert={!still && (i < at || i >= at + Math.ceil(per))}>{c}</div>)}
        </div>
      </div>
      {!still && <><button type="button" className="fc-auto__btn is-prev" aria-label={`Previous ${label}`} onClick={() => { settle(); step(-1); }}><i className="las la-angle-left" /></button><button type="button" className="fc-auto__btn is-next" aria-label={`Next ${label}`} onClick={() => { settle(); step(1); }}><i className="las la-angle-right" /></button></>}
    </div>
  );
}
