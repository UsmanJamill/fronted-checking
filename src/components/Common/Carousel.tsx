'use client';
import { Children, useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from 'react';

export interface CarouselHandle { go: (i: number) => void }
interface Props {
  children: ReactNode; className?: string; /** one slide at a time, endless loop */ loop?: boolean; autoPlay?: number; dots?: boolean; arrows?: boolean;
  ref?: Ref<CarouselHandle>; onChange?: (i: number) => void; cellClass?: string;
}
const Arrow = () => <svg className="flickityt4s-button-icon" viewBox="0 0 100 100"><path d="M 10,50 L 60,100 L 70,90 L 30,50  L 70,10 L 60,0 Z" className="arrow" /></svg>;

/** Small stand-in for the theme's Flickity sliders; it uses the same class names so the original CSS applies. */
export function Carousel({ children, className = '', loop = false, autoPlay = 0, dots = false, arrows = false, ref, onChange, cellClass = '' }: Props) {
  const cells = Children.toArray(children), n = cells.length;
  const [pos, setPos] = useState(0); // endless position when looping, first visible cell otherwise
  const [dir, setDir] = useState(1);
  const [drag, setDrag] = useState(0);
  const [perView, setPerView] = useState(1);
  const [hover, setHover] = useState(false);
  const view = useRef<HTMLDivElement>(null), start = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const index = loop ? ((pos % n) + n) % n : pos;
  const last = Math.max(0, n - perView);

  const step = useCallback((d: number) => { setDir(d < 0 ? -1 : 1); setPos(p => (loop ? p + d : Math.min(last, Math.max(0, p + d)))); }, [loop, last]);
  const go = useCallback((i: number) => {
    if (!loop) return setPos(Math.min(last, Math.max(0, i)));
    let d = i - index; if (Math.abs(d) > n / 2) d -= Math.sign(d) * n;
    if (d) step(d);
  }, [loop, last, index, n, step]);
  useImperativeHandle(ref, () => ({ go }), [go]);
  const cb = useRef(onChange); cb.current = onChange;
  useEffect(() => { cb.current?.(index); }, [index]);

  useEffect(() => {
    if (loop || !view.current) return;
    const el = view.current;
    const measure = () => { const c = el.querySelector<HTMLElement>('[data-cell]'); if (c?.offsetWidth) setPerView(Math.max(1, Math.round(el.clientWidth / c.offsetWidth))); };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el); return () => ro.disconnect();
  }, [loop, n]);
  useEffect(() => { if (!loop) setPos(p => Math.min(p, last)); }, [last, loop]);
  useEffect(() => {
    if (!autoPlay || hover || n < 2) return;
    const t = setTimeout(() => { if (!document.hidden) step(1); }, autoPlay);
    return () => clearTimeout(t);
  }, [autoPlay, hover, n, pos, step]);

  const down = (e: PointerEvent) => { if (e.button === 0 && (loop ? n > 1 : last > 0)) start.current = { x: e.clientX, y: e.clientY, moved: false }; };
  const move = (e: PointerEvent) => {
    const s = start.current; if (!s) return;
    const dx = e.clientX - s.x;
    if (!s.moved && Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(e.clientY - s.y)) { s.moved = true; view.current?.setPointerCapture(e.pointerId); }
    if (s.moved) setDrag(dx);
  };
  const up = () => {
    const s = start.current, w = view.current?.clientWidth ?? 1; start.current = null;
    if (!s?.moved) return;
    const cell = loop ? w : w / perView, by = -Math.round(drag / cell) || (Math.abs(drag) > 40 ? -Math.sign(drag) : 0);
    setDrag(0); if (by) step(loop ? Math.sign(by) : by);
    const stop = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    window.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', stop, true), 50);
  };

  const slider: CSSProperties = {
    position: 'relative', left: 0, transition: drag ? 'none' : 'transform .45s cubic-bezier(.25,.46,.45,.94)',
    transform: `translateX(calc(${loop ? -pos * 100 : (-pos * 100) / perView}% + ${drag}px))`, ...(loop ? {} : { display: 'flex', flexWrap: 'nowrap' }),
  };
  return (
    <div className={`${className} flickityt4s-enabled is-draggable`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div ref={view} className={`flickityt4s-viewport${drag ? ' is-pointer-down' : ''}`} style={{ touchAction: 'pan-y', height: 'auto' }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDragStart={e => e.preventDefault()}>
        <div className="flickityt4s-slider" style={slider}>
          {cells.map((c, i) => {
            if (!loop) return <div data-cell key={i} className={cellClass} style={{ flexShrink: 0 }}>{c}</div>;
            const on = i === index, turn = n > 1 ? Math.round((pos - i) / n - dir * 1e-6) : 0;
            return <div data-cell key={i} aria-hidden={!on} className={`${cellClass}${on ? ' is-selected' : ''}`} style={{ position: on ? 'relative' : 'absolute', top: 0, width: '100%', left: `${(i + n * turn) * 100}%` }}>{c}</div>;
          })}
        </div>
      </div>
      {arrows && n > 1 && <>
        <button className="flickityt4s-button flickityt4s-prev-next-button previous" type="button" aria-label="Previous" disabled={!loop && pos === 0} onClick={() => step(-1)}><Arrow /></button>
        <button className="flickityt4s-button flickityt4s-prev-next-button next" type="button" aria-label="Next" disabled={!loop && pos >= last} onClick={() => step(1)}><Arrow /></button>
      </>}
      {dots && n > 1 && <ol className="flickityt4s-page-dots">{cells.map((_, i) => <li key={i} className={`dot${i === index ? ' is-selected' : ''}`} aria-label={`Page dot ${i + 1}`} role="button" tabIndex={0} onClick={() => go(i)} onKeyDown={e => e.key === 'Enter' && go(i)} />)}</ol>}
    </div>
  );
}
