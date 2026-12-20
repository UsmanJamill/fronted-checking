import type { MetadataRoute } from 'next';
import pages from '@/data/pages.json';
import { allCollections, allProducts } from '@/lib/catalog';

const BASE = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/collections', '/pages/contact-us', '/blogs/news', ...Object.keys(pages).map(k => `/${k}`), ...allCollections().map(c => `/collections/${c.handle}`), ...allProducts().map(p => `/products/${p.handle}`)].map(u => ({ url: BASE + encodeURI(u) }));
}
