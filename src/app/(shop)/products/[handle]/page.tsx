import type { Metadata } from 'next';
import { ProductPage } from '@/components/Product/ProductPage';
import { allProducts, getProduct } from '@/lib/catalog';
import { productMetadata } from '@/lib/seo';

type P = { params: Promise<{ handle: string }> };
export const generateStaticParams = () => allProducts().map(p => ({ handle: p.handle }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getProduct(decodeURIComponent((await params).handle));
  return p ? productMetadata(p) : {};
}
export default async function Page({ params }: P) { return <ProductPage handle={decodeURIComponent((await params).handle)} />; }
