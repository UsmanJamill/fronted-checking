import type { AOrder, AProduct } from './types';

export const uid = () => crypto.randomUUID().slice(0, 8);
export const total = (o: AOrder) => o.items.reduce((n, i) => n + i.price * i.qty, 0);
export const stockOf = (p: AProduct) => p.variants.reduce((n, v) => n + v.stock, 0);
export const LOW = 3;
const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), TIME = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true });
export const day = (iso: string) => DAY.format(new Date(iso));
export const time = (iso: string) => TIME.format(new Date(iso));
export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
/** 0300 1234567 → 923001234567 */
export const waNumber = (phone: string) => phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '92');
export const waLink = (phone: string, text: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`;
/** Own pictures go through the resizer; freshly uploaded ones are used as they are. */
export const pic = (src: string, w = 256) => (!src || src.startsWith('data:') || src.endsWith('.svg') ? src : `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`);

/** Opens an uploaded file, or a photo the shop already has. */
export function openPhoto(from: File | string): Promise<HTMLImageElement> {
  return new Promise((ok, bad) => {
    if (typeof from !== 'string' && !/^image\/(png|jpe?g|webp|gif|avif)$/.test(from.type)) return bad(new Error('Please choose a JPG, PNG or WebP photo.'));
    const img = new Image(); img.onload = () => ok(img); img.onerror = () => bad(new Error('This photo could not be opened.')); img.src = typeof from === 'string' ? from : URL.createObjectURL(from);
  });
}
/** Keeps the photo's own shape (logo, QR code) but makes it small enough for the browser's storage. */
export async function readPhoto(file: File, max = 900): Promise<string> {
  const img = await openPhoto(file), k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src); return c.toDataURL(file.type === 'image/png' ? 'image/webp' : 'image/jpeg', 0.82);
}
