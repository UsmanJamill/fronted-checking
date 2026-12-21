import type { Product, ProductImage, Variant } from './types';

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

/** Photos linked to an option. */
export const linkedPhotos = (v: Variant) => v.photos ?? (v.image ? [v.image] : []);
/** What the gallery shows for the chosen option: its own photos first, then those that belong to no option. Without linked photos, everything stays as it is. */
export function galleryFor(p: Product, v: Variant): ProductImage[] {
  const own = linkedPhotos(v), taken = new Set(p.variants.flatMap(linkedPhotos)), mine = own.flatMap(id => p.images.find(i => i.id === id) ?? []);
  return p.option && mine.length ? [...mine, ...p.images.filter(i => !taken.has(i.id))] : p.images;
}
export const mainPhoto = (p: Product, v: Variant) => galleryFor(p, v)[0] ?? p.images[0];

const NAMED: Record<string, string> = { black: '#1b1b1b', white: '#ffffff', 'dark-grey': '#5d6063', grey: '#9a9d9f', 'light-grey': '#cfd2d4', red: '#c8281e', brown: '#6b4226', beige: '#d9c7a8', blue: '#2d4f8e', green: '#2f6b4a', orange: '#e8772e', yellow: '#f0c33c', walnut: '#5b3a24', oak: '#c49a63' };
/** Colour or picture for an option's circle; undefined when there is nothing to show. */
export function swatchStyle(v: Variant): { background: string } | undefined {
  const s = v.swatch ?? NAMED[slug(v.title)]; return s ? { background: s.startsWith('#') ? s : `url("${s}") center / cover` } : undefined;
}
