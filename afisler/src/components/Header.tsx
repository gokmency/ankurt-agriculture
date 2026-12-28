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

/** Küçük afiş ve iki satıra dizilmiş ad. */
export function Brand() {
  const ad = useAd();
  return (
    <span className="wordmark">
      <svg viewBox="0 0 36 44" aria-hidden="true"><path fill="#f4c698" d="M0 0h36v44H0z" /><circle cx="12" cy="13" r="6.5" fill="#fff3d6" /><path fill="#d9643a" d="M0 33 16 20l5 5 6-9 9 10v18H0z" /><path fill="#1d3b3a" d="m27 16 9 10v18H12l8-13z" /></svg>
      <span>Ankurt<br />{ad}</span>
    </span>
  );
}

export function Header({ lang = 'tr' }: { lang?: 'tr' | 'en' }) {
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const items = lang === 'tr' ? tr : en;
  // Renkli zeminle açılan sayfalarda menü o rengin üstünde durur.
  const over = path === '/' || /^\/(rotalar|bolgeler)\/[^/]+\/$/.test(path);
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
