import type { Metadata } from 'next';
import { ProductPage } from '@/components/Product/ProductPage';
import { allProducts, getProduct } from '@/lib/catalog';

type P = { params: Promise<{ handle: string }> };
export const generateStaticParams = () => allProducts().map(p => ({ handle: p.handle }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getProduct(decodeURIComponent((await params).handle));
  return p ? { title: p.title, description: p.text.slice(0, 160), alternates: { canonical: `/products/${p.handle}` } } : {};
}
export default async function Page({ params }: P) { return <ProductPage handle={decodeURIComponent((await params).handle)} />; }
