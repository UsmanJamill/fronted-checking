'use client';
import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import bank from '@/data/payment.json';
import { whatsappLink } from '@/lib/contact';
import { money } from '@/lib/format';
import { orderLink, orderTotal } from '@/lib/order';
import { useShop } from '@/store/ShopProvider';
import { OrderLines } from '../Account/OrderLines';
import { BankDetails } from './BankDetails';

/** Shown after the order form. The order only reaches the store once the customer presses Send, so that comes first. */
export function OrderConfirmed({ number }: { number: string }) {
  const { ready, orders } = useShop(), o = orders.find(x => x.number === number);
  if (!ready) return <div className="spinner" />;
  if (!o) return <div className="empty"><h2>We could not find this order</h2><p>Orders are only saved in the browser they were placed from.</p><Link className="btn" href="/account">My orders</Link></div>;
  const app = o.via === 'email' ? 'your email app' : 'WhatsApp', byBank = o.payment === 'Bank transfer';
  return (
    <div className="done">
      <header><CircleCheck size={56} aria-hidden /><h1>Thank you{o.customer ? `, ${o.customer.name}` : ''}</h1><p>Your order number is <strong>{o.number}</strong></p></header>
      <ol className="steps">
        <li><h2>Press Send in {app}</h2><p>Your order is written out there. We receive it only after you press Send.</p><a className={`btn${o.via === 'email' ? '' : ' is-wa'}`} target="_blank" rel="noopener noreferrer" href={orderLink(o)}>Open {app} again</a></li>
        {byBank && <li><h2>Make the payment</h2><p>Use the details below, then send us the screenshot on WhatsApp.</p><BankDetails amount={orderTotal(o)} />{!bank.sample && <a className="btn is-line" target="_blank" rel="noopener noreferrer" href={whatsappLink(`Payment screenshot for order ${o.number}`)}>Send payment screenshot</a>}</li>}
        <li><h2>We call you to confirm</h2><p>{o.customer ? `We will call you on ${o.customer.phone}.` : 'We will call you.'}{byBank ? '' : ' You pay in cash when your order arrives.'}</p></li>
      </ol>
      <div className="box"><h2>Your order</h2><OrderLines items={o.items} /><p className="sum"><span>Total</span><strong>{money(orderTotal(o))}</strong></p></div>
      <div className="btns"><Link className="btn" href="/account">My orders</Link><Link className="btn is-line" href="/collections/all">Continue shopping</Link></div>
    </div>
  );
}
