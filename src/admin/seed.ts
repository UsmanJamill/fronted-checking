import 'server-only';
import home from '@/data/home.json';
import nav from '@/data/navigation/navigation.json';
import pages from '@/data/pages.json';
import payment from '@/data/payment.json';
import { allCollections, allProducts, collectionProducts, getDescription, getProduct } from '@/lib/catalog';
import { linkedPhotos } from '@/lib/format';
import type { Seed } from './types';

const name = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/** Starting content for the admin, taken from the shop's own data. Stock numbers are made up. */
export function seed(): Seed {
  const cats = allCollections().filter(c => c.handle !== 'all'), inCat = new Map(cats.map(c => [c.handle, new Set(collectionProducts(c).map(p => p.handle))]));
  const picture = new Map(home.categories.map(c => [c.collection, getProduct(c.product)?.images[0].src ?? '']));
  return {
    products: allProducts().map((p, n) => ({
      id: p.handle, title: p.title, html: getDescription(p.handle), categories: cats.filter(c => inCat.get(c.handle)!.has(p.handle)).map(c => c.handle), option: p.option ?? '', visible: true, created: p.created, images: p.images.map(i => i.src),
      variants: p.variants.map((v, i) => ({ id: String(v.id), name: p.option ? v.title : '', price: v.price, old: v.compare > v.price ? v.compare : 0, sku: v.sku, swatch: v.swatch ?? '', photos: linkedPhotos(v).flatMap(id => p.images.find(x => x.id === id)?.src ?? []), stock: v.available ? [12, 3, 8, 20, 0, 15, 2, 9][(n * 3 + i) % 8] : 0 })),
    })),
    categories: home.categories.flatMap(({ collection }) => { const c = cats.find(x => x.handle === collection); return c ? [{ id: c.handle, title: c.title, image: picture.get(c.handle) ?? '', visible: true }] : []; }),
    banners: home.slides.map((s, i) => ({ id: `banner-${i + 1}`, image: s.desktop, mobile: s.mobile, link: s.href, visible: true })),
    sections: [{ id: 'categories', title: 'Categories', kind: 'categories', products: [], visible: true }, ...home.sections.map((s, i) => ({ id: `section-${i + 1}`, title: s.title, kind: s.newest ? 'newest' as const : 'picked' as const, products: s.products as string[], visible: true }))],
    pages: Object.entries(pages).map(([k, p]) => ({ id: k.replace('pages/', ''), title: p.title === 'ABOUT US' ? 'About Us' : p.title, html: p.html, visible: p.html !== '' })),
    menus: nav.desktop.map((m, i) => ({ id: `menu-${i + 1}`, title: name(m.title), links: [...new Map(m.columns.flatMap(c => c.links).map(l => [l.href, l])).values()].map((l, j) => ({ id: `menu-${i + 1}-${j + 1}`, title: l.title, href: l.href })) })),
    design: { logo: '/assets/icons/furniture_9e30ea9b-2c5a-4125-b6ab-5db10e0a8ca4.png', brand: '#123c35', accent: '#ff781f', tint: '#eaf1ee', font: 'Poppins' },
    settings: { name: 'Furniture City', phone: '0309-9911144', whatsapp: '923099911144', email: 'haxiqtariq@gmail.com', address: 'E 27 C, Walton Road, Defence Chowk, Lahore Cantt, Punjab, Pakistan', map: 'https://g.co/kgs/SgpNBhv', facebook: 'https://www.facebook.com/furniturecitypk', instagram: 'https://www.instagram.com/furniturecitylahore/', pinterest: 'https://www.pinterest.com/furniturecitypk', cod: true, bank: true, bankName: payment.bank, accountName: payment.accountName, accountNumber: payment.accountNumber, iban: payment.iban, qr: payment.qr, popup: true, sound: true },
  };
}
