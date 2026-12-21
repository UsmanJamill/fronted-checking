import type { Metadata } from 'next';
import Link from 'next/link';
import { BgPhoto } from '@/components/Common/Photo';
import { PageHeading } from '@/components/Common/PageHeading';
import { allCollections } from '@/lib/catalog';
import { thumb } from '@/lib/format';

export const metadata: Metadata = { title: 'Collections' };

export default function Collections() {
  return (
    <>
      <PageHeading title="Collections" />
      <div className="shopify-section"><div className="container container_cat cat_default mt__60 mb__60"><div className="nt_cats_holder row fl_center equal_nt hoverz_true ratio1_1 cat_space_30 cat_design_5">
        {allCollections().filter(c => c.handle !== 'all').map(c => { const img = c.image ?? c.cover; return (
          <div key={c.handle} className="cat_grid_item cat_space_item col-lg-3 col-md-3 col-6"><div className="pr oh">
            <div className="cat_grid_item__content pr oh"><Link href={`/collections/${c.handle}`} prefetch={false} aria-label={c.title} className="db cat_grid_item__link">{img ? <BgPhoto className="cat_grid_item__overlay" src={thumb(img, 640)} /> : <div className="cat_grid_item__overlay nt_bg_lz bglz" />}</Link></div>
            <div className="cat_grid_item__wrapper pe_none"><div className="cat_grid_item__title h3">{c.title}</div><div className="cat_grid_item__count dn">{c.products.length} products</div></div>
          </div></div>
        ); })}
      </div></div></div>
    </>
  );
}
