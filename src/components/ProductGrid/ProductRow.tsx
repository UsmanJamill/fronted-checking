'use client';
import type { Product } from '@/lib/types';
import { Carousel } from '../Common/Carousel';
import { ProductCard } from '../ProductCard/ProductCard';

/** Titled, swipeable row of products ("You may also like", "Recently viewed", "Complete your cart"). */
export function ProductRow({ title, products, arrows = false }: { title: string; products: Product[]; arrows?: boolean }) {
  if (!products.length) return null;
  return (
    <div className="related product-extra mt__60"><div className="container">
      <div className="wrap_title des_title_1"><h3 className="section-title tc pr flex fl_center al_center fs__24 title_1"><span className="mr__10 ml__10">{title}</span></h3><span className="section-subtitle db tc sub-title" /></div>
      <Carousel className="products nt_products_holder nt_slider row row_pr_1 cdt_des_1 round_cd_false nt_cover ratio_nt position_8 space_30 btn_owl_1 btn_vi_1 fc-row" arrows={arrows} cellClass="col-lg-3 col-md-3 col-6 fc-cell">
        {products.map(p => <ProductCard key={p.id} product={p} cols="" />)}
      </Carousel>
    </div></div>
  );
}
