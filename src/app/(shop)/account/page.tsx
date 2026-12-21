import type { Metadata } from 'next';
import { AccountPage } from '@/components/Account/AccountPage';
import { PageHeading } from '@/components/Common/PageHeading';
import sample from '@/data/account.json';
import { getProduct } from '@/lib/catalog';
import { mainPhoto } from '@/lib/format';
import type { Order } from '@/lib/types';

export const metadata: Metadata = { title: 'My Account' };

export default function Page() {
  const orders: Order[] = sample.orders.map(o => ({ ...o, sample: true, items: o.items.flatMap(i => {
    const p = getProduct(i.handle); if (!p) return [];
    const v = p.variants.find(x => 'variant' in i && x.title === i.variant) ?? p.variants[0], img = mainPhoto(p, v);
    return [{ handle: p.handle, title: p.title, variant: p.option ? v.title : '', image: img.src, price: v.price, qty: i.qty }];
  }) }));
  return <><PageHeading title="My Account" /><div className="container mt__60 mb__60"><AccountPage sampleOrders={orders} sampleProfile={sample.profile} /></div></>;
}
