import type { Metadata } from 'next';
import { isAvailable, maxPrice, minPrice, money, thumb } from './format';
import type { Product } from './types';

export const SITE = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const priceText = (p: Product) => (minPrice(p) === maxPrice(p) ? money(minPrice(p)) : `from ${money(minPrice(p))}`);

/** Title, text and photo shown when a product link is shared. */
export function productMetadata(p: Product): Metadata {
  const title = `${p.title} – ${priceText(p)}`, description = p.text.slice(0, 160) || `${p.title} at Furniture City, Lahore.`, url = `/products/${p.handle}`, image = { url: thumb(p.images[0].src, 1200), alt: p.title };
  return { title: p.title, description, alternates: { canonical: url }, openGraph: { title, description, url, siteName: 'Furniture City (Lahore)', type: 'website', images: [image] }, twitter: { card: 'summary_large_image', title, description, images: [image] } };
}

/** Price and stock for Google. */
export function productJsonLd(p: Product) {
  const range = minPrice(p) !== maxPrice(p), availability = `https://schema.org/${isAvailable(p) ? 'InStock' : 'OutOfStock'}`;
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.title, description: p.text, sku: p.variants[0].sku || undefined, image: p.images.map(i => SITE + encodeURI(i.src)),
    offers: { '@type': range ? 'AggregateOffer' : 'Offer', priceCurrency: 'PKR', ...(range ? { lowPrice: minPrice(p), highPrice: maxPrice(p), offerCount: p.variants.length } : { price: minPrice(p) }), availability, url: `${SITE}/products/${p.handle}` },
  }).replace(/</g, '\\u003c');
}
