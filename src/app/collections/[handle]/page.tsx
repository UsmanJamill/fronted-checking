import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductList } from '@/components/Collection/ProductList';
import { PageHeading } from '@/components/Common/PageHeading';
import { allCollections, collectionProducts, getCollection, listProducts } from '@/lib/catalog';

type P = { params: Promise<{ handle: string }> };
export const generateStaticParams = () => allCollections().map(c => ({ handle: c.handle }));
const find = async (params: P['params']) => { const c = getCollection(decodeURIComponent((await params).handle)); return c && { ...c, title: c.handle === 'all' ? 'All furniture' : c.title }; };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: (await find(params))?.title }; }

export default async function CollectionPage({ params }: P) {
  const c = await find(params); if (!c) notFound();
  return <><PageHeading title={c.title} crumbs={c.handle === 'all' ? [] : [{ href: '/collections', title: 'Categories' }]}>{c.description && <div className="prose" dangerouslySetInnerHTML={{ __html: c.description }} />}</PageHeading>
    <ProductList key={c.handle} source={{ collection: c.handle }} initial={listProducts(collectionProducts(c), { sort: '', availability: [], types: [], min: null, max: null, page: 1 })} /></>;
}
