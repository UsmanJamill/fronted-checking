import { allCollections, allProducts } from '@/lib/catalog';
import pages from '@/data/pages.json';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const list = (items: [string, string][]) => `<ul>${items.map(([h, t]) => `<li><a href="${encodeURI(h)}">${esc(t)}</a></li>`).join('')}</ul>`;
const products = () => allProducts().map(p => [`/products/${p.handle}`, p.title] as [string, string]);
const collections = () => allCollections().map(c => [`/collections/${c.handle}`, c.title] as [string, string]);
const info = (): [string, string][] => [...Object.entries(pages).filter(([k]) => k.startsWith('pages/')).map(([k, v]) => [`/${k}`, v.title] as [string, string]), ['/pages/contact-us', 'Contact Us']];
const blogs = (): [string, string][] => [['/blogs/news', 'News']];

/** The original's HTML sitemap pages, rebuilt from the local data. */
export const SITEMAP_PAGES: Record<string, { title: string; html: () => string }> = {
  'avada-sitemap': { title: 'Sitemap', html: () => list([['/pages/avada-sitemap-products', 'Products'], ['/pages/avada-sitemap-collections', 'Collections'], ['/pages/avada-sitemap-pages', 'Pages'], ['/pages/avada-sitemap-blogs', 'Blogs'], ['/pages/avada-sitemap-articles', 'Articles']]) },
  'avada-sitemap-products': { title: 'Products', html: () => list(products()) },
  'avada-sitemap-collections': { title: 'Collections', html: () => list(collections()) },
  'avada-sitemap-pages': { title: 'Pages', html: () => list(info()) },
  'avada-sitemap-blogs': { title: 'Blogs', html: () => list(blogs()) },
  'avada-sitemap-articles': { title: 'Articles', html: () => '<p>There are no articles yet.</p>' },
};
