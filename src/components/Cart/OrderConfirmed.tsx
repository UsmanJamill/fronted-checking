'use client';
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
  if (!ready) return <div className="lds_bginfinity pr" />;
  if (!o) return <div className="tc"><h3>We could not find this order</h3><p>Orders are only saved in the browser they were placed from.</p><Link className="button button_primary tu" href="/account">My orders</Link></div>;
  const app = o.via === 'email' ? 'your email app' : 'WhatsApp', byBank = o.payment === 'Bank transfer';
  return (
    <div className="fc-checkout fc-done">
      <div className="tc"><i className="las la-check-circle" aria-hidden /><h2>Thank you{o.customer ? `, ${o.customer.name}` : ''}</h2><p className="fs__18">Your order number is <strong>{o.number}</strong></p></div>
      <ol>
        <li><strong>Press Send in {app}</strong><p>Your order is written out there. We receive it only after you press Send.</p><a className="button button_primary tc" target="_blank" rel="noopener noreferrer" href={orderLink(o)}>Open {app} again</a></li>
        {byBank && <li><strong>Make the payment</strong><p>Use the details below, then send us the screenshot on WhatsApp.</p><BankDetails amount={orderTotal(o)} />{!bank.sample && <a className="button tc" target="_blank" rel="noopener noreferrer" href={whatsappLink(`Payment screenshot for order ${o.number}`)}>Send payment screenshot</a>}</li>}
        <li><strong>We call you to confirm</strong><p>{o.customer ? `We will call you on ${o.customer.phone}.` : 'We will call you.'}{byBank ? '' : ' You pay in cash when your order arrives.'}</p></li>
      </ol>
      <h3>Your order</h3><OrderLines items={o.items} />
      <div className="fc-checkout__total flex fl_between cd fwm fs__18"><span>Total</span><span>{money(orderTotal(o))}</span></div>
      <div className="fc-done__links"><Link className="button tc" href="/account">My orders</Link><Link className="button tc" href="/collections/all">Continue shopping</Link></div>
    </div>
  );
}
