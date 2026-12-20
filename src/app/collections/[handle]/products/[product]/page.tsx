import type { Metadata } from 'next';
import { ProductPage } from '@/components/Product/ProductPage';
import { getProduct } from '@/lib/catalog';

type P = { params: Promise<{ handle: string; product: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getProduct(decodeURIComponent((await params).product));
  return p ? { title: p.title, alternates: { canonical: `/products/${p.handle}` } } : {};
}
export default async function Page({ params }: P) { const x = await params; return <ProductPage handle={decodeURIComponent(x.product)} collection={decodeURIComponent(x.handle)} />; }
