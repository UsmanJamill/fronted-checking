'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Titled row that scrolls sideways, by touch or with the arrows. */
export function Row({ title, children }: { title: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [at, setAt] = useState({ start: true, end: true });
  useEffect(() => {
    const el = box.current; if (!el) return;
    const f = () => setAt({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    f(); const ro = new ResizeObserver(f); ro.observe(el); el.addEventListener('scroll', f, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener('scroll', f); };
  }, [children]);
  const go = (d: number) => box.current?.scrollBy({ left: d * box.current.clientWidth * 0.9, behavior: 'smooth' });
  return (
    <section className="wrap band"><div className="sec-head"><h2>{title}</h2>{!(at.start && at.end) && <div className="arrows"><button type="button" className="round" aria-label="Previous" disabled={at.start} onClick={() => go(-1)}><ChevronLeft /></button><button type="button" className="round" aria-label="Next" disabled={at.end} onClick={() => go(1)}><ChevronRight /></button></div>}</div>
      <div className="hscroll" ref={box}>{children}</div></section>
  );
}
