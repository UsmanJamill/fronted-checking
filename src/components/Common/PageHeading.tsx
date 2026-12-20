import Link from 'next/link';
import type { ReactNode } from 'react';

export function PageHeading({ title, crumbs = [], children }: { title: string; crumbs?: { href: string; title: string }[]; children?: ReactNode }) {
  return <div className="phead"><div className="wrap"><Crumbs items={crumbs} current={title} /><h1>{title}</h1>{children}</div></div>;
}
export function Crumbs({ items, current }: { items: { href: string; title: string }[]; current: string }) {
  return <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>{items.map(c => <Link key={c.href} href={c.href}>{c.title}</Link>)}<span aria-current="page">{current}</span></nav>;
}
