import type { Metadata } from 'next';
import { Checkout } from '@/components/Cart/Checkout';
import { PageHeading } from '@/components/Common/PageHeading';

export const metadata: Metadata = { title: 'Checkout' };
export default function Page() { return <><PageHeading title="Checkout" /><div className="container mt__60 mb__60"><Checkout /></div></>; }
