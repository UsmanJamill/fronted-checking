'use client';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/lib/types';
import { ProductCard } from '../ProductCard/ProductCard';

export function TabCollection({ tabs }: { tabs: { title: string; products: Product[] }[] }) {
  const [on, setOn] = useState(0);
  return (
    <section className="wrap band"><div className="sec-head"><div className="tabs" role="tablist" aria-label="Products">{tabs.map((t, i) => <button key={t.title} type="button" role="tab" id={`tab-${i}`} aria-controls="tab-panel" aria-selected={i === on} onClick={() => setOn(i)}>{t.title}</button>)}</div><Link href="/collections/all">View all <ArrowRight size={18} /></Link></div>
      <div className="grid" role="tabpanel" id="tab-panel" aria-labelledby={`tab-${on}`}>{tabs[on].products.map(p => <ProductCard key={p.id} product={p} />)}</div></section>
  );
}
