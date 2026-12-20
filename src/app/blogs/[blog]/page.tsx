import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'News' };
export const dynamicParams = false;
export const generateStaticParams = () => [{ blog: 'news' }];
export default function Blog() {
  return <div className="shopify-section nt_section"><div className="container container_cat cat_default mt__60 mb__60"><h1 className="fs__24 tc">News</h1><p className="tc">There are no news posts yet.</p></div></div>;
}
