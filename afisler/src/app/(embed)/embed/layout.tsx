import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../../globals.css';
import { site } from '@/data/site';

export const metadata: Metadata = { metadataBase: new URL(site.url), robots: { index: false, follow: true } };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="tr"><body style={{ background: '#fff' }}>{children}</body></html>;
}
