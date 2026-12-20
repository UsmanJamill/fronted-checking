'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const name = (p: string) => (p === '/' ? 'index' : p.startsWith('/collections/') ? (p.includes('/products/') ? 'product' : 'collection') : p.startsWith('/products/') ? 'product' : p === '/cart' ? 'cart' : p.startsWith('/search') ? 'search' : 'page');
/** The theme's stylesheet keys some rules on a per-template body class. */
export function TemplateClass() {
  const path = usePathname();
  useEffect(() => { const c = `template-${name(path)}`; document.body.classList.add(c); return () => document.body.classList.remove(c); }, [path]);
  return null;
}
