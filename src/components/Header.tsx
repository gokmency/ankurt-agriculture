'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAd } from './isim';

const tr = [
  ['/rotalar/', 'Rotalar'],
  ['/bolgeler/', 'Bölgeler'],
  ['/aylar/', 'Ay ay'],
  ['/rehber/', 'Rehber'],
  ['/araclar/', 'Araçlar'],
] as const;
const en = [['/en/', 'Routes'], ['/', 'Türkçe']] as const;

/** İki kelimenin arasında, patikadaki kırmızı beyaz boya işareti durur. */
export function Brand() {
  const ad = useAd();
  return <span className="wordmark">Ankurt<i aria-hidden="true" /> {ad}</span>;
}

export function Header({ lang = 'tr' }: { lang?: 'tr' | 'en' }) {
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const items = lang === 'tr' ? tr : en;
  // Büyük görselle açılan sayfalarda menü görselin üstüne biner.
  const over = path === '/' || /^\/rotalar\/[^/]+\/$/.test(path);
  return (
    <header className={`top${over ? ' over' : ''}${open ? ' opened' : ''}`}>
      <div className="wrap">
        <Link href={lang === 'tr' ? '/' : '/en/'} className="brand"><Brand /></Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpenAt(open ? null : path)}>
          {open ? (lang === 'tr' ? 'Kapat' : 'Close') : lang === 'tr' ? 'Menü' : 'Menu'}
        </button>
        <nav id="menu" className={open ? 'nav open' : 'nav'} aria-label={lang === 'tr' ? 'Ana menü' : 'Main menu'}>
          {items.map(([href, label]) => (
            <Link key={href} href={href} aria-current={href !== '/' && path.startsWith(href) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
