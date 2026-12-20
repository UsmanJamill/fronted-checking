import type { Metadata, Viewport } from 'next';
import '@/styles/theme/google-fonts.css';
import '@/styles/theme/pre_theme.css';
import '@/styles/theme/style.css';
import '@/styles/theme/theme.css';
import '@/styles/theme/line-awesome.css';
import '@/styles/theme/sections.css';
import '@/styles/theme/whatsapp.css';
import '@/styles/variables.css';
import '@/styles/global.css';
import '@/styles/responsive.css';
import { CartDrawer } from '@/components/CartDrawer/CartDrawer';
import { BackToTop, MobileToolbar, Overlay } from '@/components/Common/Floating';
import { TemplateClass } from '@/components/Common/TemplateClass';
import { Footer } from '@/components/Footer/Footer';
import { Header } from '@/components/Header/Header';
import { MobileMenu } from '@/components/Navigation/MobileMenu';
import { ProductModals } from '@/components/Popup/ProductModals';
import { WhatsApp } from '@/components/Popup/WhatsApp';
import { SearchDrawer } from '@/components/Search/SearchDrawer';
import { productTypes } from '@/lib/catalog';
import { thumb } from '@/lib/format';
import { SITE } from '@/lib/seo';
import { ShopProvider } from '@/store/ShopProvider';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  openGraph: { siteName: 'Furniture City (Lahore)', type: 'website', images: [{ url: thumb('/assets/banners/Artboard-1-copy.jpg', 1200), alt: 'Furniture City' }] },
  title: { default: 'Furniture City (Lahore)', template: '%s – Furniture City (Lahore)' },
  description: 'Furniture City, Lahore: sofas, beds, dining sets, office and study furniture, storage and decor.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffb100' };

// The theme's stylesheet expects these classes; its own script used to add them.
const BOOT = `(function(){var h=document.documentElement,t=matchMedia('(hover: none)').matches;h.className='yes-js clvideo clcsspositionsticky '+(t?'cltouchevents clno-hovermq':'clno-touchevents clhovermq')})()`;
const BODY = 'kalles_2-0 lazy_icons min_cqty_0 btnt4_style_2 zoom_tp_2 css_scrollbar js_search_true cart_pos_side kalles_toolbar_true hover_img2 swatch_style_rounded swatch_list_size_small label_style_rounded wrapper_full_width header_full_true header_sticky_false hide_scrolld_false des_header_3 h_transparent_false h_tr_top_false h_banner_false top_bar_true catalog_mode_false cat_sticky_false prs_bordered_grid_1 prs_sw_limit_false search_pos_canvas t4_compare_true dark_mode_false h_chan_space_false type_quickview_2 des_btns_prmb_1 t4_cart_count_0 js_search_type rtl_false lazyloadt4sed';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: BOOT }} /></head>
      <body className={BODY} suppressHydrationWarning>
        <ShopProvider>
          <TemplateClass />
          <div id="nt_wrapper"><Header /><main id="nt_content">{children}</main><Footer /></div>
          <MobileMenu /><CartDrawer /><SearchDrawer types={productTypes()} /><Overlay />
          <ProductModals /><WhatsApp /><BackToTop /><MobileToolbar />
        </ShopProvider>
      </body>
    </html>
  );
}
