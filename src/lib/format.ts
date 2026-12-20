import type { Product, Variant } from './types';

export const FREE_SHIPPING = 100000;
export const money = (n: number) => `PKR ${Math.round(n).toLocaleString('en-US')}`;

/** Badge percentage. The original theme derives it from the product's first variant. */
export function discount(v: Variant | undefined) {
  return v && v.compare > v.price ? Math.round(((v.compare - v.price) / v.compare) * 100) : 0;
}
export const isAvailable = (p: Product) => p.variants.some(v => v.available);
export const minPrice = (p: Product) => Math.min(...p.variants.map(v => v.price));
export const maxPrice = (p: Product) => Math.max(...p.variants.map(v => v.price));
export const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const WIDTHS = [64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920];
/** Resized copy of a local image, through Next's optimiser. */
export function thumb(src: string, width: number) {
  const w = WIDTHS.find(x => x >= width) ?? 1920;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}
