import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../globals.css';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Onizleme } from '@/components/Onizleme';
import { site } from '@/data/site';

export const metadata: Metadata = { metadataBase: new URL(site.url), title: { default: `${site.name}, ${site.tagline}`, template: `%s | ${site.name}` }, description: site.description, icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }, { url: '/icon-192.png', sizes: '192x192' }], apple: '/apple-icon.png' } };
export const viewport: Viewport = { themeColor: '#1d3b3a' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <a className="skip" href="#icerik">İçeriğe geç</a>
        <Header />
        <main id="icerik">{children}</main>
        <Footer />
        {process.env.VERCEL_ENV === 'preview' && <Onizleme />}
      </body>
    </html>
  );
}
