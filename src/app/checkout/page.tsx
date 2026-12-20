import type { Metadata } from 'next';
import { Checkout } from '@/components/Cart/Checkout';
import { PageHeading } from '@/components/Common/PageHeading';

export const metadata: Metadata = { title: 'Checkout' };
export default function Page() { return <><PageHeading title="Checkout" crumbs={[{ href: '/cart', title: 'Cart' }]} /><div className="wrap page"><Checkout /></div></>; }
