import { notFound } from 'next/navigation';
import { getCollection, getDescription, getProduct, recommendations } from '@/lib/catalog';
import { productJsonLd } from '@/lib/seo';
import { ProductRow } from '../ProductGrid/ProductRow';
import { ProductView } from './ProductView';
import { RecentlyViewed } from './RecentlyViewed';

export function ProductPage({ handle, collection }: { handle: string; collection?: string }) {
  const p = getProduct(handle), c = collection ? getCollection(collection) : undefined;
  if (!p || (collection && !c)) notFound();
  return (
    <div className="mb__60">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd(p) }} />
      <ProductView key={p.id} product={p} description={getDescription(handle)} crumb={c && { href: `/collections/${c.handle}`, title: c.title }} />
      <ProductRow title="You may also like" products={recommendations(p)} />
      <RecentlyViewed current={handle} />
    </div>
  );
}
