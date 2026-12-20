import Link from 'next/link';

const SHOP = [['/collections/sofas', 'Sofas'], ['/collections/double-beds', 'Double Beds'], ['/collections/dining-tables-sets-1', 'Dining Tables & Sets'], ['/collections/computer-chairs', 'Office Chairs'], ['/collections', 'All categories']];
const HELP = [['/pages/contact-us', 'Contact us'], ['/pages/faq', 'FAQ'], ['/account', 'My orders']];
const INFO = [['/pages/returns-policy-detail', 'Return Policy'], ['/pages/home-furniture', 'Privacy Policy'], ['/pages/terms-conditions', 'Terms & Conditions']];
const SOCIAL = [['https://www.facebook.com/furniturecitypk', 'Facebook'], ['https://www.instagram.com/furniturecitylahore/', 'Instagram'], ['https://www.pinterest.com/furniturecitypk', 'Pinterest']];
const Links = ({ title, links }: { title: string; links: string[][] }) => <div><h2>{title}</h2><ul>{links.map(([h, t]) => <li key={h}><Link href={h} prefetch={false}>{t}</Link></li>)}</ul></div>;

export function Footer() {
  return (
    <footer className="footer"><div className="wrap footer__cols">
      <div className="footer__about"><p className="footer__name">Furniture City</p><address>E 27 C, Walton Road, Defence Chowk,<br />Lahore Cantt, Punjab, Pakistan</address><p><a href="tel:+923099911144">0309-9911144</a><br /><a href="mailto:haxiqtariq@gmail.com">haxiqtariq@gmail.com</a><br /><a href="mailto:tzahoor@gmail.com">tzahoor@gmail.com</a></p></div>
      <Links title="Shop" links={SHOP} /><Links title="Help" links={HELP} /><Links title="Information" links={INFO} />
      <div><h2>Follow us</h2><ul>{SOCIAL.map(([h, t]) => <li key={h}><a href={h} target="_blank" rel="noopener noreferrer">{t}</a></li>)}</ul></div>
    </div><p className="wrap footer__end">© {new Date().getFullYear()} Furniture City (Lahore). All rights reserved.</p></footer>
  );
}
