import { collectionProducts, getCollection, listProducts, parseQuery, searchProducts } from '@/lib/catalog';

/** Products of one collection (?collection=) or one search (?q=), filtered, sorted and paged. */
export function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const handle = sp.get('collection');
  const c = handle ? getCollection(handle) : undefined;
  if (handle && !c) return Response.json({ error: 'Collection not found' }, { status: 404 });
  return Response.json(listProducts(c ? collectionProducts(c) : searchProducts(sp.get('q') ?? '', sp.get('product_type') ?? ''), parseQuery(sp)));
}
