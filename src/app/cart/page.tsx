import type { Metadata } from 'next';
import { CartPage } from '@/components/Cart/CartPage';
import { PageHeading } from '@/components/Common/PageHeading';
import { RecentlyViewed } from '@/components/Product/RecentlyViewed';

export const metadata: Metadata = { title: 'Your cart' };
export default function Cart() { return <><PageHeading title="Your cart" /><CartPage /><RecentlyViewed current="" /></>; }
