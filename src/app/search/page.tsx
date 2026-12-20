import type { Metadata } from 'next';
import { ProductList } from '@/components/Collection/ProductList';
import { PageHeading } from '@/components/Common/PageHeading';
import { listProducts, searchProducts } from '@/lib/catalog';

type P = { searchParams: Promise<{ q?: string | string[] }> };
const term = async (s: P['searchParams']) => { const { q } = await s; return ((Array.isArray(q) ? q[0] : q) ?? '').trim().slice(0, 200); };
export async function generateMetadata({ searchParams }: P): Promise<Metadata> { const q = await term(searchParams); return { title: q ? `Search results for "${q}"` : 'Search' }; }

export default async function Search({ searchParams }: P) {
  const q = await term(searchParams), found = searchProducts(q);
  return <><PageHeading title={q ? `Results for “${q}”` : 'Search'} />{found.length ? <ProductList key={q} source={{ q }} initial={listProducts(found, { sort: '', availability: [], types: [], min: null, max: null, page: 1 })} /> : <div className="wrap page"><div className="empty"><h2>{q ? 'No products found' : 'What are you looking for?'}</h2><p>{q ? 'Check the spelling or try a simpler word, such as “sofa”.' : 'Type a product name in the search box above.'}</p></div></div>}</>;
}
