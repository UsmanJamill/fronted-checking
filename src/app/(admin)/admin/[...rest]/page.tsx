import Link from 'next/link';
export default function Missing() { return <div className="empty"><h1>This page does not exist</h1><Link className="btn" href="/admin">Dashboard</Link></div>; }
