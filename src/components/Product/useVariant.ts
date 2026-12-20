'use client';
import { useState } from 'react';
import type { Product } from '@/lib/types';

/** Selected variant: the first available one to begin with, as on the original. */
export function useVariant(p: Product, start?: number) {
  const [id, setId] = useState(() => (p.variants.find(v => v.id === start) ?? p.variants.find(v => v.available) ?? p.variants[0]).id);
  return [p.variants.find(v => v.id === id) ?? p.variants[0], setId] as const;
}
