'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Product } from '@/lib/types';
import { ProductCard } from '../ProductCard/ProductCard';

export function TabCollection({ tabs }: { tabs: { title: string; collection: string; products: Product[] }[] }) {
  const [on, setOn] = useState(0);
  return (
    <div className="shopify-section nt_section type_tab type_tab_collection tp_se_cdt"><div className="fc-tabs"><div className="container">
      <div className="wrap_title des_title_1"><h3 className="section-title tc pr flex fl_center al_center fs__24 title_1"><span className="mr__10 ml__10">Tab collection</span></h3><span className="section-subtitle db tc sub-title" /></div>
      <div className="tab_se_wrap"><div className="tab_se_header tc mt__30"><ul className="tab_cat_title ul_none des_tab_2" role="tablist">{tabs.map((t, i) => <li key={t.title} className="dib"><a role="tab" aria-selected={i === on} className={i === on ? 'tt_active' : ''} href={`/collections/${t.collection}`} onClick={e => { e.preventDefault(); setOn(i); }}><span>{t.title}</span></a></li>)}</ul></div>
        <div className="tab_se_content"><div className="tab_se_element ct_active" role="tabpanel">
          <div className="products nt_products_holder row fl_center row_pr_1 cdt_des_1 round_cd_false nt_cover ratio_nt position_8 space_30">{tabs[on].products.map(p => <ProductCard key={p.id} product={p} />)}</div>
          <div className="products-footer tc mt__40"><Link href={`/collections/${tabs[on].collection}`} className="pr button view_more button_default br_rd_true btn_icon_false">View More</Link></div>
        </div></div></div>
    </div></div></div>
  );
}
