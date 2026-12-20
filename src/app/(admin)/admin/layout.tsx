import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import { AdminProvider } from '@/admin/AdminProvider';
import { seed } from '@/admin/seed';
import { Shell } from '@/admin/Shell';
import '@/admin/admin.css';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font' });
export const metadata: Metadata = { title: { default: 'Admin', template: '%s – Furniture City admin' }, robots: { index: false, follow: false } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#123c35' };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={poppins.variable}><body><AdminProvider seed={seed()}><Shell>{children}</Shell></AdminProvider></body></html>;
}
