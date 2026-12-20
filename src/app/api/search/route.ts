import { searchProducts } from '@/lib/catalog';

export function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  return Response.json(searchProducts(sp.get('q') ?? '', sp.get('product_type') ?? '').slice(0, 10));
}
