import type { Product } from '@/lib/types';
import { Row } from '../Common/Row';
import { ProductCard } from '../ProductCard/ProductCard';

export function ProductRow({ title, products }: { title: string; products: Product[] }) {
  return products.length ? <Row title={title}>{products.map(p => <ProductCard key={p.id} product={p} />)}</Row> : null;
}
