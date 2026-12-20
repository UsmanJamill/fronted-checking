import type { MetadataRoute } from 'next';
import pages from '@/data/pages.json';
import { allCollections, allProducts } from '@/lib/catalog';
import { SITE } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/collections', '/pages/contact-us', ...Object.keys(pages).map(k => `/${k}`), ...allCollections().map(c => `/collections/${c.handle}`), ...allProducts().map(p => `/products/${p.handle}`)].map(u => ({ url: SITE + encodeURI(u) }));
}
