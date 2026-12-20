import Link from 'next/link';
export const metadata = { title: '404 Not Found' };
export default function NotFound() {
  return <div className="shopify-section"><div className="empty_cart_page tc"><div className="container"><section className="error-404 not-found"><h1>404</h1><h3 className="page-title">Sorry! Page you are looking can’t be found.</h3><p>Go back to the <Link href="/">homepage</Link></p></section></div></div></div>;
}
