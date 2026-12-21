'use client';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react';

const state = (ready: boolean) => (ready ? 'lazyloadt4sed' : 'lazyloadt4sing');

/**
 * Photo drawn as a background. The loading sign shows only while the file is really downloading.
 * Downloading starts shortly before the photo scrolls into view; a moving row loads all its photos together.
 */
export function BgPhoto({ src, className = '', style }: { src: string; className?: string; style?: CSSProperties }) {
  const box = useRef<HTMLDivElement>(null), [done, setDone] = useState(''), ready = done === src;
  useEffect(() => {
    const el = box.current; if (!el) return; let live = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const img = new Image(), end = () => { if (live) setDone(src); }; img.onload = end; img.onerror = end; img.src = src; if (img.complete) end();
    }, { rootMargin: '300px' });
    io.observe(el.closest('.fc-auto') ?? el); return () => { live = false; io.disconnect(); };
  }, [src]);
  return <div ref={box} className={`${className} nt_bg_lz ${state(ready)}`} style={{ ...style, backgroundImage: ready ? `url("${src}")` : undefined }} />;
}

/** Normal image inside a box that shows the loading sign until the image has arrived. */
export function BoxPhoto({ box = '', boxStyle, as: Box = 'div', className = '', ...img }: ComponentProps<'img'> & { box?: string; boxStyle?: CSSProperties; as?: 'div' | 'span' }) {
  const el = useRef<HTMLImageElement>(null), [done, setDone] = useState<unknown>(null), ready = done === img.src, end = () => setDone(img.src);
  useLayoutEffect(() => { if (el.current?.complete) setDone(img.src); }, [img.src]); // already in the browser's cache
  return <Box className={`${box} nt_bg_lz ${state(ready)}`} style={boxStyle}><img ref={el} {...img} className={`${className} lazyloadt4sed`} style={{ opacity: ready ? undefined : 0 }} onLoad={end} onError={end} /></Box>;
}
