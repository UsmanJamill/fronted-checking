import { maxPrice, minPrice, money } from '@/lib/format';
import type { Product } from '@/lib/types';

export function PriceParts({ price, compare }: { price: number; compare: number }) {
  return compare > price ? <><del>{money(compare)}</del> <ins>{money(price)}</ins></> : <>{money(price)}</>;
}
/** Card price: a range when variants differ, otherwise old and new price. */
export function CardPrice({ product: p }: { product: Product }) {
  const lo = minPrice(p), hi = maxPrice(p);
  return <span className="price dib mb__5">{lo !== hi ? `${money(lo)} – ${money(hi)} ` : p.variants[0].compare > lo ? <><del>{money(p.variants[0].compare)}</del><ins>{money(lo)}</ins></> : money(lo)}</span>;
}
