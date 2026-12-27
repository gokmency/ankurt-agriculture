'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const tr = [
  ['/rotalar/', 'Rotalar'],
  ['/bolgeler/', 'Bölgeler'],
  ['/aylar/', 'Ay ay'],
  ['/rehber/', 'Rehber'],
  ['/araclar/', 'Araçlar'],
] as const;
const en = [['/en/', 'Routes'], ['/', 'Türkçe']] as const;

/** Kırmızı beyaz yol işareti: üstünde iki kulak gibi iki sivri uç */
export function Mark() {
  return (
    <svg viewBox="0 0 34 40" aria-hidden="true">
      <path d="M2 21V2l8 6h14l8-6v19z" fill="#fff" />
      <path d="M2 21h30v17H2z" fill="#d5202e" />
    </svg>
  );
}

export function Header({ lang = 'tr' }: { lang?: 'tr' | 'en' }) {
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const items = lang === 'tr' ? tr : en;
  return (
    <header className="top">
      <div className="wrap">
        <Link href={lang === 'tr' ? '/' : '/en/'} className="brand"><Mark />ankurt</Link>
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
