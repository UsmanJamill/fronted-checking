'use client';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { useShop } from '@/store/ShopProvider';
import { ProductRow } from '../ProductGrid/ProductRow';

export function RecentlyViewed({ current }: { current: string }) {
  const { recent, ready } = useShop(), [list, setList] = useState<Product[]>([]);
  const want = recent.filter(h => h !== current).join(',');
  useEffect(() => {
    if (!ready || !want) { setList([]); return; }
    const c = new AbortController();
    fetch(`/api/products?handles=${want}`, { signal: c.signal }).then(r => r.json()).then(setList).catch(() => { /* optional section */ });
    return () => c.abort();
  }, [want, ready]);
  return <ProductRow title="Recently viewed products" products={list} />;
}
