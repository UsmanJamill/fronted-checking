import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { InfoPage } from '@/components/Common/InfoPage';
import { SITEMAP_PAGES } from '@/components/Common/sitemapPages';
import pages from '@/data/pages.json';

type P = { params: Promise<{ handle: string }> };
const all = pages as Record<string, { title: string; html: string }>;
const find = (h: string) => { const s = SITEMAP_PAGES[h]; return s ? { title: s.title, html: s.html() } : all[`pages/${h}`]; };
export const dynamicParams = false;
export const generateStaticParams = () => [...Object.keys(all).filter(k => k.startsWith('pages/')).map(k => k.slice(6)), ...Object.keys(SITEMAP_PAGES)].map(handle => ({ handle }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: find((await params).handle)?.title }; }
export default async function Page({ params }: P) {
  const p = find((await params).handle);
  if (!p) notFound();
  return <InfoPage title={p.title} html={p.html} />;
}
