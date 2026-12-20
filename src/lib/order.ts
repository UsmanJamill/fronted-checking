import { emailLink, whatsappLink } from './contact';
import { money } from './format';
import type { Order } from './types';

export const orderTotal = (o: Order) => o.items.reduce((n, i) => n + i.price * i.qty, 0);

/** The message the customer sends to the store. */
export function orderText(o: Order) {
  const c = o.customer;
  return [
    'Hello Furniture City, I would like to place an order.', '', `Order: ${o.number}`,
    ...(c ? [`Name: ${c.name}`, `Phone: ${c.phone}`, ...(c.email ? [`Email: ${c.email}`] : []), `City: ${c.city}`, `Address: ${c.address}`] : []), '',
    ...o.items.map(i => `- ${i.qty} x ${i.title}${i.variant ? ` (${i.variant})` : ''}: ${money(i.price * i.qty)}`),
    `Total: ${money(orderTotal(o))}`, `Payment: ${o.payment}`, ...(o.note ? ['', `Note: ${o.note}`] : []),
  ].join('\n');
}
export const orderLink = (o: Order) => (o.via === 'email' ? emailLink(`Furniture order ${o.number}`, orderText(o)) : whatsappLink(orderText(o)));
