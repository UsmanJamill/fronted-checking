'use client';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { CardPrice } from '../Common/Price';

/** Search field with results as you type. */
export function SearchBox({ initial = '', live = true }: { initial?: string; live?: boolean }) {
  const [q, setQ] = useState(initial), [found, setFound] = useState<Product[] | null>(null), [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null), router = useRouter(), path = usePathname(), term = q.trim(), all = `/search?q=${encodeURIComponent(term)}`;
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!live || !term) { setFound(null); return; }
    const c = new AbortController();
    const t = setTimeout(() => fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: c.signal }).then(r => r.json()).then(setFound).catch(() => { /* typing again cancels the request */ }), 200);
    return () => { clearTimeout(t); c.abort(); };
  }, [term, live]);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', off); return () => document.removeEventListener('mousedown', off);
  }, [open]);
  return (
    <form ref={box} className="search" role="search" action="/search" onKeyDown={e => e.key === 'Escape' && setOpen(false)} onSubmit={e => { e.preventDefault(); if (term) { setOpen(false); router.push(all); } }}>
      <Search aria-hidden /><input type="search" name="q" value={q} placeholder="Search sofas, beds, desks…" aria-label="Search products" autoComplete="off" onFocus={() => setOpen(true)} onChange={e => { setQ(e.target.value); setOpen(true); }} /><button type="submit" className="btn">Search</button>
      {live && open && term && found && <div className="search__drop">
        {found.length === 0 && <p>No products match “{term}”.</p>}
        {found.slice(0, 6).map(p => <Link key={p.id} href={`/products/${p.handle}`} prefetch={false} onClick={() => setOpen(false)}><img src={thumb(p.images[0].src, 128)} alt="" width={56} height={56} /><span>{p.title}<CardPrice product={p} /></span></Link>)}
        {found.length > 0 && <Link className="search__all" href={all} onClick={() => setOpen(false)}>See all results</Link>}
      </div>}
    </form>
  );
}
