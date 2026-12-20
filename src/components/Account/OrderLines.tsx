import Link from 'next/link';
import { money, thumb } from '@/lib/format';
import type { OrderItem } from '@/lib/types';

export function OrderLines({ items }: { items: OrderItem[] }) {
  return <>{items.map(i => <div key={i.handle + i.variant} className="fc-checkout__line flex al_center"><img src={thumb(i.image, 128)} alt="" width={64} height={64} /><div className="fc-checkout__name"><Link className="cd chp" href={`/products/${i.handle}`} prefetch={false}>{i.title}</Link>{i.variant && <div>{i.variant}</div>}<div>Quantity: {i.qty}</div></div><div className="cd fwm">{money(i.price * i.qty)}</div></div>)}</>;
}
