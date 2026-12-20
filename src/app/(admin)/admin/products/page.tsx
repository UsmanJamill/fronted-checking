import { Suspense } from 'react';
import { Products } from '@/admin/screens/Products';

export const metadata = { title: 'Products' };
export default function Page() { return <Suspense><Products /></Suspense>; }
