import type { Metadata } from 'next';
import { ProductPage } from '@/components/Product/ProductPage';
import { getProduct } from '@/lib/catalog';
import { productMetadata } from '@/lib/seo';

type P = { params: Promise<{ handle: string; product: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getProduct(decodeURIComponent((await params).product));
  return p ? productMetadata(p) : {};
}
export default async function Page({ params }: P) { const x = await params; return <ProductPage handle={decodeURIComponent(x.product)} collection={decodeURIComponent(x.handle)} />; }
