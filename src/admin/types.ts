import type { OrderItem, Profile } from '@/lib/types';

export const STATUSES = ['New', 'Confirmed', 'On the way', 'Completed', 'Cancelled'] as const;
export type Status = (typeof STATUSES)[number];
export interface AVariant { id: string; name: string; price: number; /** price before the sale, 0 for none */ old: number; stock: number; sku: string; /** colour or small picture for the option circle, '' for none */ swatch: string; /** which of the product's photos show this option */ photos: string[] }
export interface AProduct { id: string; title: string; html: string; categories: string[]; /** '' when there are no options */ option: string; variants: AVariant[]; images: string[]; visible: boolean; created: string }
export interface ACategory { id: string; title: string; image: string; visible: boolean }
export interface AOrder { number: string; date: string; status: Status; payment: 'Cash on delivery' | 'Bank transfer'; paid: boolean; customer: Profile; items: OrderItem[]; note: string; /** placed on the website in this browser */ real: boolean }
export interface Banner { id: string; image: string; mobile: string; link: string; visible: boolean }
export interface HomeSection { id: string; title: string; kind: 'categories' | 'newest' | 'picked'; products: string[]; visible: boolean }
export interface APage { id: string; title: string; html: string; visible: boolean }
export interface MenuLink { id: string; title: string; href: string }
export interface Menu { id: string; title: string; links: MenuLink[] }
export interface Design { logo: string; brand: string; accent: string; tint: string; font: string }
export interface Settings {
  name: string; phone: string; whatsapp: string; email: string; address: string; map: string; facebook: string; instagram: string; pinterest: string;
  cod: boolean; bank: boolean; bankName: string; accountName: string; accountNumber: string; iban: string; qr: string; popup: boolean; sound: boolean;
}
export interface AdminData { products: AProduct[]; categories: ACategory[]; orders: AOrder[]; banners: Banner[]; sections: HomeSection[]; pages: APage[]; menus: Menu[]; design: Design; settings: Settings; /** website orders already brought in, so deleted ones stay deleted */ seen: string[] }
export type Seed = Omit<AdminData, 'orders' | 'seen'>;
