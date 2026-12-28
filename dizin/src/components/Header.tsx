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

/** İşaret, bir çıkışın kesiti. */
export function Brand() {
  const ad = useAd();
  return <span className="wordmark"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M0 24v-4l7-4 5 2L24 1l5 8 4-1 7 9v7z" fill="var(--accent)" /></svg><span>Ankurt {ad}</span></span>;
}

export function Header({ lang = 'tr' }: { lang?: 'tr' | 'en' }) {
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const items = lang === 'tr' ? tr : en;
  return (
    <header className={`top${open ? ' opened' : ''}`}>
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
