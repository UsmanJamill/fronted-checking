import type { Metadata } from 'next';
import { OrderConfirmed } from '@/components/Cart/OrderConfirmed';
import { PageHeading } from '@/components/Common/PageHeading';

export const metadata: Metadata = { title: 'Order Confirmation', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order } = await searchParams;
  return <><PageHeading title="Order Confirmation" /><div className="container mt__60 mb__60"><OrderConfirmed number={String(order ?? '')} /></div></>;
}
