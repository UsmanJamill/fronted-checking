import { PageHeading } from './PageHeading';
export function InfoPage({ title, html }: { title: string; html: string }) {
  return <><PageHeading title={title} /><div className="wrap page"><div className="prose" dangerouslySetInnerHTML={{ __html: html }} /></div></>;
}
