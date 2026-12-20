import type { Metadata } from 'next';
import { ProductList } from '@/components/Collection/ProductList';
import { PageHeading } from '@/components/Common/PageHeading';
import { SavedProducts } from '@/components/Search/SavedProducts';
import { SearchBox } from '@/components/Search/SearchBox';
import { listProducts, searchProducts } from '@/lib/catalog';

type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
export async function generateMetadata({ searchParams }: P): Promise<Metadata> { const s = await searchParams; return { title: one(s.view) === 'wish' ? 'Wishlist' : one(s.view) === 'compare' ? 'Compare' : one(s.q) ? `Search results for "${one(s.q)}"` : 'Search' }; }

export default async function Search({ searchParams }: P) {
  const s = await searchParams, view = one(s.view), q = one(s.q).slice(0, 200), type = one(s.product_type);
  if (view === 'wish' || view === 'compare') return <><PageHeading title={view === 'wish' ? 'Wishlist' : 'Compare'} /><SavedProducts kind={view === 'wish' ? 'wishlist' : 'compare'} /></>;
  const found = searchProducts(q, type);
  if (!found.length) return <div className="container mt__60 mb__60 tc"><h3>{q ? `No results found for “${q}”` : 'Search our store'}</h3>{q && <p>Check the spelling or use a different word or phrase.</p>}<SearchBox initial={q} /></div>;
  return <div className="shopify-section tp_se_cdt id_search_page"><ProductList key={`${q}|${type}`} search source={{ q, ...(type ? { product_type: type } : {}) }} initial={listProducts(found, { sort: '', availability: [], types: [], min: null, max: null, page: 1 })} /></div>;
}
