import { thumb } from '@/lib/format';

export function PageHeading({ title, image, tall = false, upper = false, children }: { title: string; image?: string | null; tall?: boolean; upper?: boolean; children?: React.ReactNode }) {
  return (
    <div className="shopify-section page_section_heading">
      <div className={`page-head tc pr oh${image ? ' cat_bg_img' : ''} fc-head${tall ? ' fc-head--tall' : ''}`}>
        {image && <div className="parallax-inner nt_parallax_false lazyloadt4sed nt_bg_lz pa t__0 l__0 r__0 b__0" style={{ backgroundImage: `url("${thumb(image, 1920)}")` }} />}
        <div className="container pr z_100"><h1 className={`${upper ? 'tu mb__10' : 'mb__5'} cw`} style={{ color: '#fff' }}>{title}</h1>{children}</div>
      </div>
    </div>
  );
}
