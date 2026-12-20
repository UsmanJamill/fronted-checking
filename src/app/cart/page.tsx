import type { Metadata } from 'next';
import { CartPage } from '@/components/Cart/CartPage';
import { PageHeading } from '@/components/Common/PageHeading';
import { ProductRow } from '@/components/ProductGrid/ProductRow';
import { RecentlyViewed } from '@/components/Product/RecentlyViewed';
import { collectionProducts, getCollection } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Your Shopping Cart' };
export default function Cart() {
  return <div className="mb__60"><PageHeading title="Shopping cart" upper /><CartPage /><ProductRow arrows title="Complete your cart" products={collectionProducts(getCollection('all')!).slice(0, 8)} /><RecentlyViewed current="" /></div>;
}
