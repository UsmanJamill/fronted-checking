import type { Metadata } from 'next';
import { AccountPage } from '@/components/Common/AccountPage';
import { PageHeading } from '@/components/Common/PageHeading';

export const metadata: Metadata = { title: 'Account' };
export default function Page() { return <><PageHeading title="My Account" /><div className="container mt__60 mb__60"><AccountPage /></div></>; }
