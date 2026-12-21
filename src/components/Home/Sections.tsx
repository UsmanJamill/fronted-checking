import Link from 'next/link';
import home from '@/data/home.json';
import { getCollection, getProduct } from '@/lib/catalog';
import { thumb } from '@/lib/format';
import type { Product } from '@/lib/types';
import { BoxPhoto } from '../Common/Photo';
import { AutoRow } from '../Common/AutoRow';
import { ProductCard } from '../ProductCard/ProductCard';

const Title = ({ children }: { children: string }) => <div className="wrap_title des_title_1"><h2 className="section-title tc pr flex fl_center al_center fs__24 title_1"><span className="mr__10 ml__10">{children}</span></h2></div>;

export function Categories() {
  const items = home.categories.flatMap(({ collection, product }) => { const c = getCollection(collection), p = getProduct(product); return c && p ? [{ c, image: p.images[0].src }] : []; });
  return (
    <section className="container fc-cats" aria-label="Categories"><AutoRow label="categories" kind="cats">
      {items.map(({ c, image }) => <Link key={c.handle} className="fc-cat" href={`/collections/${c.handle}`} prefetch={false}><BoxPhoto as="span" src={thumb(image, 384)} alt="" draggable={false} />{c.title}</Link>)}
    </AutoRow></section>
  );
}

export function ProductSection({ title, products }: { title: string; products: Product[] }) {
  return (
    <section className="container fc-section"><Title>{title}</Title><AutoRow label={title} kind="products">{products.map(p => <ProductCard key={p.id} product={p} cols="" />)}</AutoRow>
      <div className="tc mt__30"><Link href="/collections/all" className="pr button view_more button_default br_rd_true btn_icon_false">View More</Link></div></section>
  );
}
