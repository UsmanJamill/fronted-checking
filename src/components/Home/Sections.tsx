import { ArrowRight, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import home from '@/data/home.json';
import { getCollection, getProduct, collectionProducts } from '@/lib/catalog';
import { whatsappLink } from '@/lib/contact';
import { minPrice, money, thumb } from '@/lib/format';
import { WhatsAppIcon } from '../Common/Icons';

const from = (handle: string) => { const c = getCollection(handle); return c ? money(Math.min(...collectionProducts(c).map(minPrice))) : ''; };

/** Room photo with price tags that open the matching category. */
export function Hero() {
  return (
    <section className="hero"><div className="wrap hero__text"><h1>Furnish every room from one store</h1><p>Sofas, beds, dining tables and office furniture from our store in Lahore. Order here or on WhatsApp.</p><div className="btns"><Link className="btn" href="/collections/all">Shop all furniture</Link><a className="btn is-line" href={whatsappLink('Hello Furniture City, I would like help choosing furniture.')} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />Ask on WhatsApp</a></div></div>
      <div className="hero__photo"><div><img src={thumb(home.hero.image, 1920)} srcSet={`${thumb(home.hero.image, 1080)} 1080w, ${thumb(home.hero.image, 1920)} 1920w`} sizes="(max-width: 767px) 170vw, 100vw" width={5120} height={2298} alt="Living room with a grey sectional sofa, a side table and an oak ladder bookshelf" fetchPriority="high" />
        {home.hero.pins.map(p => <Link key={p.collection} className="tag" href={`/collections/${p.collection}`} style={{ left: `${p.left}%`, top: `${p.top}%` }}><i /><span>{getCollection(p.collection)?.title}<b>From {from(p.collection)}</b></span></Link>)}</div></div>
    </section>
  );
}

export function Categories() {
  return (
    <section className="wrap band"><div className="sec-head"><h2>Shop by category</h2><Link href="/collections">All categories <ArrowRight size={18} /></Link></div>
      <div className="cats">{home.categories.map(({ collection, product }) => { const c = getCollection(collection), p = getProduct(product); return c && p && <Link key={collection} className="cat" href={`/collections/${collection}`}><span className="cat__img"><img src={thumb(p.images[0].src, 640)} alt="" loading="lazy" /></span><strong>{c.title}</strong></Link>; })}</div></section>
  );
}

const STEPS = [['Choose your furniture', 'Add what you like to the cart and pick a colour or style.'], ['Send your order', 'Fill in your name, phone and address, then send the order on WhatsApp or by email.'], ['We call to confirm', 'Pay cash on delivery, or by bank transfer or QR code.']];
export function HowToOrder() {
  return <section className="tint"><div className="wrap band how"><div><h2>How to order</h2><p>No account needed. You can also call us and order by phone.</p><a className="btn is-line" href="tel:+923099911144"><Phone size={18} />0309-9911144</a></div><ol>{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>;
}

export function Visit() {
  return <section className="wrap band"><div className="visit"><div><h2>See it before you buy</h2><p>Visit our store at E 27 C, Walton Road, Defence Chowk, Lahore Cantt.</p></div><div className="btns"><a className="btn is-accent" href="https://g.co/kgs/SgpNBhv"><MapPin size={18} />Get directions</a><Link className="btn is-ghost" href="/pages/contact-us">Contact us</Link></div></div></section>;
}
