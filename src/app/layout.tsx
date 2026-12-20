import type { Metadata, Viewport } from 'next';
import { Red_Hat_Display, Red_Hat_Text } from 'next/font/google';
import '@/styles/theme.css';
import '@/styles/global.css';
import '@/styles/shop.css';
import { CartDrawer } from '@/components/CartDrawer/CartDrawer';
import { ChatButton, Notice, TabBar } from '@/components/Common/Floating';
import { Footer } from '@/components/Footer/Footer';
import { Header } from '@/components/Header/Header';
import { MobileMenu } from '@/components/Navigation/MobileMenu';
import { ProductModals } from '@/components/Popup/ProductModals';
import { allProducts } from '@/lib/catalog';
import { discount, thumb } from '@/lib/format';
import { SITE } from '@/lib/seo';
import { ShopProvider } from '@/store/ShopProvider';

const display = Red_Hat_Display({ subsets: ['latin'], variable: '--font-display' });
const text = Red_Hat_Text({ subsets: ['latin'], variable: '--font-text' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  openGraph: { siteName: 'Furniture City (Lahore)', type: 'website', images: [{ url: thumb('/assets/images/sectional_sofa.png', 1200), alt: 'Furniture City' }] },
  title: { default: 'Furniture City (Lahore)', template: '%s – Furniture City (Lahore)' },
  description: 'Furniture City, Lahore: sofas, beds, dining sets, office and study furniture, storage and decor.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#123c35' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const offer = Math.max(0, ...allProducts().flatMap(p => p.variants.map(discount)));
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <ShopProvider>
          <a className="skip" href="#main">Skip to content</a>
          <Header offer={offer} /><main id="main">{children}</main><Footer />
          <MobileMenu /><CartDrawer /><ProductModals /><ChatButton /><TabBar /><Notice />
        </ShopProvider>
      </body>
    </html>
  );
}
