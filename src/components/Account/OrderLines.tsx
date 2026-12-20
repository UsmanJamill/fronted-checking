import Link from 'next/link';
import { money, thumb } from '@/lib/format';
import type { OrderItem } from '@/lib/types';

export function OrderLines({ items }: { items: OrderItem[] }) {
  return <ul className="lines is-small">{items.map(i => <li className="line" key={i.handle + i.variant}><span className="line__img"><img src={thumb(i.image, 128)} alt="" width={64} height={64} /></span><div className="line__body"><Link href={`/products/${i.handle}`} prefetch={false}>{i.title}</Link>{i.variant && <small className="muted">{i.variant}</small>}<small className="muted">Quantity: {i.qty}</small></div><strong className="line__sum">{money(i.price * i.qty)}</strong></li>)}</ul>;
}
