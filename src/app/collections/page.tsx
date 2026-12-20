import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeading } from '@/components/Common/PageHeading';
import home from '@/data/home.json';
import { getCollection, getProduct } from '@/lib/catalog';
import { thumb } from '@/lib/format';

export const metadata: Metadata = { title: 'All categories' };
export default function Collections() {
  return <><PageHeading title="All categories" /><div className="wrap page"><div className="cats">{home.categories.map(({ collection, product }) => { const c = getCollection(collection), p = getProduct(product); return c && p && <Link key={collection} className="cat" href={`/collections/${collection}`}><span className="cat__img"><img src={thumb(p.images[0].src, 640)} alt="" /></span><strong>{c.title}</strong><small className="muted">{c.products.length} {c.products.length === 1 ? 'product' : 'products'}</small></Link>; })}</div></div></>;
}
