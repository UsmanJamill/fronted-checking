import type { Product, Variant } from './types';

export const money = (n: number) => `PKR ${Math.round(n).toLocaleString('en-US')}`;

/** Badge percentage. The original theme derives it from the product's first variant. */
export function discount(v: Variant | undefined) {
  return v && v.compare > v.price ? Math.round(((v.compare - v.price) / v.compare) * 100) : 0;
}
export const isAvailable = (p: Product) => p.variants.some(v => v.available);
export const minPrice = (p: Product) => Math.min(...p.variants.map(v => v.price));
export const maxPrice = (p: Product) => Math.max(...p.variants.map(v => v.price));
export const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const COLOURS: Record<string, string> = { black: '#1b1b1b', white: '#fff', 'dark-grey': '#5d6063', grey: '#9a9d9f', red: '#c8281e', brown: '#6b4226', beige: '#d9c7a8', blue: '#2d4f8e', green: '#2f6b4a' };
export const swatch = (name: string) => COLOURS[slug(name)] ?? '#c9cfcd';

const WIDTHS = [64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920];
/** Resized copy of a local image, through Next's optimiser. */
export function thumb(src: string, width: number) {
  const w = WIDTHS.find(x => x >= width) ?? 1920;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}
