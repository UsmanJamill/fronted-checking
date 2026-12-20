import { OrderDetail } from '@/admin/screens/Orders';

export const metadata = { title: 'Order' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <OrderDetail number={decodeURIComponent((await params).id)} />; }
