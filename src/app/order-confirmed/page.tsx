import type { Metadata } from 'next';
import { OrderConfirmed } from '@/components/Cart/OrderConfirmed';

export const metadata: Metadata = { title: 'Order Confirmation', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order } = await searchParams;
  return <div className="wrap page"><OrderConfirmed number={String(order ?? '')} /></div>;
}
