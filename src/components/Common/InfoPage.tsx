import { PageHeading } from './PageHeading';
export function InfoPage({ title, html }: { title: string; html: string }) {
  return <><PageHeading title={title} /><div className="shopify-section"><div className="container mt__60 mb__60 rtet4" dangerouslySetInnerHTML={{ __html: html }} /></div></>;
}
