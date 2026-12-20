import { ProductEditor } from '@/admin/screens/Products';

export const metadata = { title: 'Edit product' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <ProductEditor id={decodeURIComponent((await params).id)} />; }
