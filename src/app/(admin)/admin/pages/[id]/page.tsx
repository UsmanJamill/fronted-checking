import { PageEditor } from '@/admin/screens/Content';

export const metadata = { title: 'Edit page' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <PageEditor id={decodeURIComponent((await params).id)} />; }
