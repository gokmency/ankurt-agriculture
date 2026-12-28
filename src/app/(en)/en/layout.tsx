import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '../../globals.css';
import { Header } from '@/components/Header';
import { site } from '@/data/site';

export const metadata: Metadata = { metadataBase: new URL(site.url), icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/apple-icon.png' } };
export const viewport: Viewport = { themeColor: '#1d3b3a' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <Header lang="en" />
        <main id="content">{children}</main>
        <footer className="foot"><div className="wrap"><p>Ankurt measures walking routes around Antalya and shares the GPX files for free. In an emergency in Türkiye, call <a href="tel:112"><b>112</b></a>.</p><div className="foot-note"><span>Map data © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a> (ODbL)</span><span>A <a href={site.owner.url} rel="noopener">{site.owner.name}</a> project</span></div></div></footer>
      </body>
    </html>
  );
}
