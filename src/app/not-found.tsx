import Link from 'next/link';
export const metadata = { title: 'Page not found' };
export default function NotFound() { return <div className="wrap page"><div className="empty"><h1>We could not find this page</h1><p>It may have moved, or the product is no longer sold.</p><Link className="btn" href="/collections/all">Shop all furniture</Link></div></div>; }
