export interface ProductImage { id: number; src: string; /** height / width */ r: number }
export interface Variant { id: number; title: string; price: number; compare: number; sku: string; available: boolean; image: number | null; /** ids of the photos showing this option */ photos?: number[]; /** colour ("#5d6063") or a small picture for the option circle */ swatch?: string }
export interface Product {
  id: number; handle: string; title: string; type: string; vendor: string; tags: string[]; created: string; text: string;
  option: string | null; images: ProductImage[]; variants: Variant[];
}
export interface Collection { handle: string; title: string; description: string; image: string | null; cover: string | null; products: number[] }
export interface NavLink { href: string; title: string }
export interface MegaItem extends NavLink { width: number; columns: (NavLink & { col: string; links: NavLink[] })[] }
export interface MobileItem extends NavLink { children: (NavLink & { children: NavLink[] })[] }
export interface CartLine { variantId: number; handle: string; title: string; variant: string; /** e.g. Color */ option: string; price: number; compare: number; image: string; qty: number }

export interface Profile { name: string; phone: string; email: string; city: string; address: string }
export interface OrderItem { handle: string; title: string; variant: string; image: string; price: number; qty: number }
export interface Order { number: string; date: string; status: string; payment: string; items: OrderItem[]; sample?: boolean; customer?: Profile; note?: string; via?: 'whatsapp' | 'email' }

export interface Facet { value: string; count: number }
export interface ListQuery { sort: string; availability: string[]; types: string[]; min: number | null; max: number | null; page: number }
export interface ListResult {
  products: Product[]; total: number; hasMore: boolean;
  facets: { availability: Facet[]; types: Facet[]; maxPrice: number };
}
