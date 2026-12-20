import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductList } from '@/components/Collection/ProductList';
import { PageHeading } from '@/components/Common/PageHeading';
import { allCollections, collectionProducts, getCollection, listProducts } from '@/lib/catalog';

type P = { params: Promise<{ handle: string }> };
const BANNER = '/assets/images/71b64rlGvpL._AC_SL1024.jpg'; // the theme's banner for collections without their own picture
export const generateStaticParams = () => allCollections().map(c => ({ handle: c.handle }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: getCollection(decodeURIComponent((await params).handle))?.title }; }

export default async function CollectionPage({ params }: P) {
  const c = getCollection(decodeURIComponent((await params).handle));
  if (!c) notFound();
  const initial = listProducts(collectionProducts(c), { sort: '', availability: [], types: [], min: null, max: null, page: 1 });
  return (
    <>
      <PageHeading title={c.title} image={c.image ?? BANNER} tall><div className="mt__5 mg__0 rtet4 fc-head__text" dangerouslySetInnerHTML={{ __html: c.description }} /></PageHeading>
      <section className="shopify-section id_main_collection"><ProductList key={c.handle} source={{ collection: c.handle }} initial={initial} /></section>
    </>
  );
}
