import { getDescription, getProduct, recommendations } from '@/lib/catalog';

/** ?handles=a,b returns products in that order; &details=1 adds the description HTML. ?recommend=a returns similar products. */
export function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const like = getProduct(sp.get('recommend') ?? '');
  if (like) return Response.json(recommendations(like));
  const list = (sp.get('handles') ?? '').split(',').slice(0, 100).flatMap(h => getProduct(h) ?? []);
  return Response.json(sp.get('details') ? list.map(p => ({ ...p, description: getDescription(p.handle) })) : list);
}
