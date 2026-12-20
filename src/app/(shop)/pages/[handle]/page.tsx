import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { InfoPage } from '@/components/Common/InfoPage';
import pages from '@/data/pages.json';

type P = { params: Promise<{ handle: string }> };
const all = pages as Record<string, { title: string; html: string }>;
const find = (h: string) => all[`pages/${h}`];
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(all).filter(k => k.startsWith('pages/')).map(k => ({ handle: k.slice(6) }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: find((await params).handle)?.title }; }
export default async function Page({ params }: P) {
  const p = find((await params).handle);
  if (!p) notFound();
  return <InfoPage title={p.title} html={p.html} />;
}
