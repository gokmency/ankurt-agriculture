import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';

export const metadata: Metadata = { title: 'Bu yol buradan geçmiyor | Ankurt', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <html lang="tr"><body><Header />
      <main className="wrap section stack" style={{ minHeight: '50vh' }}><h1>Bu yol buradan geçmiyor</h1><p className="lead">Sayfa taşınmış ya da hiç olmamış olabilir.</p><ul className="signpost"><li><Link className="sign" href="/rotalar/">Rota bul</Link></li><li><Link className="sign" href="/rehber/">Rehber yazıları</Link></li><li><Link className="sign" href="/">Ana sayfa</Link></li></ul></main>
      <Footer /></body></html>
  );
}
