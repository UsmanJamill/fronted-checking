import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { InfoPage } from '@/components/Common/InfoPage';
import pages from '@/data/pages.json';

type P = { params: Promise<{ handle: string }> };
const all = pages as Record<string, { title: string; html: string }>;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(all).filter(k => k.startsWith('policies/')).map(k => ({ handle: k.slice(9) }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: all[`policies/${(await params).handle}`]?.title }; }
export default async function Page({ params }: P) {
  const p = all[`policies/${(await params).handle}`];
  if (!p) notFound();
  return <InfoPage {...p} />;
}
