import { maxPrice, minPrice, money } from '@/lib/format';
import type { Product } from '@/lib/types';

export function PriceParts({ price, compare }: { price: number; compare: number }) {
  return <span className="price"><strong>{money(price)}</strong>{compare > price && <> <del>{money(compare)}</del></>}</span>;
}
/** Card price: "From …" when options differ in price. */
export function CardPrice({ product: p }: { product: Product }) {
  const lo = minPrice(p);
  return lo !== maxPrice(p) ? <span className="price"><small>From</small> <strong>{money(lo)}</strong></span> : <PriceParts price={lo} compare={p.variants[0].compare} />;
}
