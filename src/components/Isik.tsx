'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Sahne } from '@/lib/arazi';
import { clock } from '@/lib/walk';

export const kareler = [405, 425, 440, 465, 510, 600, 750, 930, 1020, 1080, 1115, 1135, 1150, 1170];
const BASLA = 425;
const DUR = 452;

/** Verilen dakikada hangi iki kare, hangi oranda görünür */
function karisim(min: number) {
  let i = 0;
  while (i < kareler.length - 2 && min > kareler[i + 1]) i++;
  return { i, f: Math.max(0, Math.min(1, (min - kareler[i]) / (kareler[i + 1] - kareler[i]))) };
}

/** Güneşin o dakikada göründüğü yer; çerçevenin dışındaysa çizilmez */
function gunesYeri(yol: [number, number, number][], min: number) {
  const n = yol.findIndex((p) => p[0] >= min);
  if (n < 1) return null;
  const [a, b] = [yol[n - 1], yol[n]];
  const f = (min - a[0]) / (b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

const Kare = ({ t, opacity }: { t: number; opacity: number }) => (
  <picture style={{ opacity }}>
    <source media="(max-width: 47.99rem)" srcSet={`/arazi/isik-m-${t}.avif`} type="image/avif" />
    <source srcSet={`/arazi/isik-d-${t}.avif`} type="image/avif" />
    <img src={`/arazi/isik-d-${t}.webp`} alt="" width={2000} height={1125} />
  </picture>
);

type Etiket = { slug: string; name: string; meta: string };

export function Isik({ sahne, etiket, children }: { sahne: { d: Sahne; m: Sahne }; etiket: Record<string, Etiket>; children: ReactNode }) {
  const [min, setMin] = useState(BASLA);
  const [live, setLive] = useState(false);
  const touched = useRef(false);

  // Sayfa gün doğumunda açılır, ışık birkaç saniyede yamaçlara iner. Kullanıcı kaydırıcıya dokunursa durur.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const timer = setTimeout(async () => {
      const kind = matchMedia('(max-width: 47.99rem)').matches ? 'm' : 'd';
      await Promise.all([440, 465].map((t) => { const im = new Image(); im.src = `/arazi/isik-${kind}-${t}.avif`; return im.decode().catch(() => {}); }));
      if (touched.current) return;
      setLive(true);
      const t0 = performance.now();
      const step = (now: number) => {
        if (touched.current) return;
        const p = Math.min(1, (now - t0) / 5200);
        setMin(BASLA + (DUR - BASLA) * (1 - (1 - p) ** 2));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, 900);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, []);

  // Kaydırıcıya yaklaşınca bütün kareler önden yüklenir.
  const warm = () => {
    if (live && touched.current) return;
    const kind = matchMedia('(max-width: 47.99rem)').matches ? 'm' : 'd';
    kareler.forEach((t) => { new Image().src = `/arazi/isik-${kind}-${t}.avif`; });
  };

  const { i, f } = karisim(min);
  const pct = ((min - kareler[0]) / (kareler[kareler.length - 1] - kareler[0])) * 100;
  const gunes = sahne.d.gunes;
  const yer = gunes && gunesYeri(gunes.yol, min);
  return (
    <section className="isik">
      <div className="isik-gorsel">
        <picture>
          <source media="(max-width: 47.99rem)" srcSet={`/arazi/isik-m-${BASLA}.avif`} type="image/avif" />
          <source srcSet={`/arazi/isik-d-${BASLA}.avif`} type="image/avif" />
          <img src={`/arazi/isik-d-${BASLA}.webp`} alt="Denizden bakınca Tahtalı Dağı ve Kemer kıyısı, gün doğumu" width={2000} height={1125} fetchPriority="high" />
        </picture>
        {live && <><Kare key={kareler[i]} t={kareler[i]} opacity={1} /><Kare key={kareler[i + 1]} t={kareler[i + 1]} opacity={f} /></>}
        {(['d', 'm'] as const).map((k) => (
          <svg key={k} className={`isik-rotalar ${k}`} viewBox={`0 0 ${sahne[k].w} ${sahne[k].h}`} preserveAspectRatio="xMidYMax slice" aria-hidden={k === 'm' ? true : undefined}>
            {k === 'd' && gunes && yer && <><clipPath id="ufuk"><path d={gunes.ufuk} /></clipPath><g clipPath="url(#ufuk)"><circle className="i-gunes" cx={yer[0]} cy={yer[1]} r={gunes.r} /></g></>}
            {sahne[k].routes.map((r, n) => {
              const e = etiket[r.slug];
              const s = k === 'd' ? 1 : 2.5;
              const top = r.at[1] - (k === 'd' ? [92, 150, 118, 64][n % 4] : [230, 150, 300, 180][n % 4]);
              return (
                <Link key={r.slug} href={`/rotalar/${r.slug}/`} aria-label={`${e.name}, ${e.meta}`} tabIndex={k === 'm' ? -1 : undefined}>
                  <path className="i-hit" d={r.d} />
                  <path className="i-gap" d={r.gap} style={{ strokeWidth: 2 * (k === 'd' ? 1 : 2) }} />
                  <path className="i-line" d={r.d} style={{ strokeWidth: 3 * (k === 'd' ? 1 : 2) }} />
                  <path className="i-bag" d={`M${r.at[0]} ${r.at[1]}V${top + 8 * s}`} style={{ strokeWidth: s }} />
                  <text x={r.at[0]} y={top} textAnchor="middle" style={{ fontSize: 17 * s }}>{e.name}</text>
                </Link>
              );
            })}
          </svg>
        ))}
      </div>
      <div className="wrap isik-metin">{children}</div>
      <div className="wrap isik-saat">
        <label htmlFor="saat">Saat <b>{clock(min)}</b></label>
        <input id="saat" type="range" min={kareler[0]} max={kareler[kareler.length - 1]} step={5} value={Math.round(min)} style={{ '--p': `${pct}%` } as React.CSSProperties} aria-valuetext={clock(min)} onPointerEnter={warm} onFocus={warm} onPointerDown={warm} onChange={(e) => { touched.current = true; setLive(true); setMin(Number(e.target.value)); }} />
        <p>Tahtalı Dağı, denizden. Güneşi kaydırın.</p>
      </div>
    </section>
  );
}
