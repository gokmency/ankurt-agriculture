'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Cizgi } from '@/lib/arazi';
import { duration, num } from '@/lib/text';
import { Arazi } from './Arazi';

export type SahneRota = { slug: string; name: string; summary: string; km: number; up: number; minutes: number; level: string; easy: boolean; line: Cizgi; prof: string };

const suz = [
  ['Hepsi', () => true],
  ['İlk kez çıkıyorum', (r: SahneRota) => r.easy],
  ['2 saatim var', (r: SahneRota) => r.minutes <= 120],
  ['Yarım gün', (r: SahneRota) => r.minutes > 120 && r.minutes <= 240],
  ['Tam gün', (r: SahneRota) => r.minutes > 240],
] as const;

/** Soldaki listeden seçilen rota sağda üç boyutlu arazide çizilir. */
export function RotaSahnesi({ routes, first }: { routes: SahneRota[]; first: string }) {
  const [f, setF] = useState(0);
  const [on, setOn] = useState(first);
  const list = routes.filter(suz[f][1]);
  const cur = list.find((r) => r.slug === on) ?? list[0];
  return (
    <>
      <div className="chips sahne-suz" role="group" aria-label="Rotaları süz">
        {suz.map(([l], i) => <button key={l} type="button" className="chip" aria-pressed={f === i} onClick={() => setF(i)}>{l}</button>)}
      </div>
      <div className="sahne">
        <ol className="sahne-liste">
          {list.map((r) => (
            <li key={r.slug} className={r === cur ? 'on' : undefined}>
              <Link href={`/rotalar/${r.slug}/`} onPointerEnter={() => setOn(r.slug)} onFocus={() => setOn(r.slug)}>
                <span className="sahne-kucuk" aria-hidden="true"><Arazi slug={r.slug} name={r.name} line={r.line} sizes="7rem" /></span>
                <span className="sahne-ad">{r.name}</span>
                <span className="sahne-olcu"><span>{num(r.km)} km</span> <span>{duration(r.minutes)}</span></span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="sahne-buyuk" aria-hidden="true">
          <Arazi key={cur.slug} slug={cur.slug} name={cur.name} line={cur.line} sizes="(max-width: 60rem) 1px, 58vw" animate />
          <div className="sahne-alt">
            <p>{cur.summary}</p>
            <svg viewBox="0 0 300 64" preserveAspectRatio="none"><path d={cur.prof} /></svg>
            <span>{num(cur.up)} m çıkış</span><span>{cur.level}</span>
          </div>
        </div>
      </div>
    </>
  );
}
