'use client';

import Link from 'next/link';
import { useState } from 'react';
import { duration, num } from '@/lib/text';
import { Kesit, type KesitVeri } from './Kesit';

export type DizinRota = { slug: string; name: string; km: number; minutes: number; level: string; region: string; kids: boolean; noCar: boolean; k: KesitVeri };

const sure = [['istediğim kadar', () => true], ['2 saat', (r: DizinRota) => r.minutes <= 120], ['yarım gün', (r: DizinRota) => r.minutes <= 240], ['bütün gün', (r: DizinRota) => r.minutes > 240]] as const;
const kim = [['arabayla', () => true], ['otobüsle', (r: DizinRota) => r.noCar], ['çocukla', (r: DizinRota) => r.kids]] as const;
const yol = [['nasıl olursa', () => true], ['kolay', (r: DizinRota) => r.level === 'Kolay'], ['orta', (r: DizinRota) => r.level === 'Orta'], ['zor', (r: DizinRota) => r.level === 'Zor' || r.level === 'Çok zor']] as const;

function Bosluk({ label, opts, v, set }: { label: string; opts: readonly (readonly [string, unknown])[]; v: number; set: (n: number) => void }) {
  return (
    <span className="bosluk">
      <span aria-hidden="true">{opts[v][0]}</span>
      <select aria-label={label} value={v} onChange={(e) => set(Number(e.target.value))}>{opts.map(([l], i) => <option key={l} value={i}>{l}</option>)}</select>
    </span>
  );
}

/** Rota bulucu bir cümle. Altındaki listede bütün rotaların kesiti aynı ölçekte durur. */
export function Cumle({ routes, children }: { routes: DizinRota[]; children: React.ReactNode }) {
  const [s, setS] = useState(0);
  const [k, setK] = useState(0);
  const [y, setY] = useState(0);
  const list = routes.filter((r) => sure[s][1](r) && kim[k][1](r) && yol[y][1](r));
  const enUzun = Math.max(...routes.map((r) => r.k.w));
  return (
    <>
      <section className="cumle"><div className="wrap">
        {children}
        <p className="cumle-yazi">Bugün <Bosluk label="Ne kadar vaktiniz var?" opts={sure} v={s} set={setS} /> vaktim var, <Bosluk label="Nasıl gidiyorsunuz?" opts={kim} v={k} set={setK} /> gidiyorum, yol <Bosluk label="Yol ne kadar zor olsun?" opts={yol} v={y} set={setY} /> olsun.</p>
      </div></section>
      <section className="dizin"><div className="wrap">
        <div className="dizin-bas">
          <h2 aria-live="polite">{list.length ? `${list.length} rota uyuyor` : 'Uyan rota yok'}</h2>
          <p className="muted">{list.length ? 'Kesitler aynı ölçekte: ne kadar geniş, o kadar uzun; ne kadar yüksek, o kadar dağ. Yükseklik 6 kat büyütüldü.' : 'Süreyi uzatmayı ya da zorluğu serbest bırakmayı deneyin.'}</p>
        </div>
        <ol>
          {list.map((r) => (
            <li key={r.slug}>
              <Link href={`/rotalar/${r.slug}/`}>
                <span className="dizin-ad">{r.name}</span>
                <span className="dizin-olcu"><span>{num(r.km)} km</span> <span>{duration(r.minutes)}</span> <span>{r.level}</span></span>
                <span className="dizin-kesit"><Kesit k={r.k} max={enUzun} /></span>
              </Link>
            </li>
          ))}
        </ol>
      </div></section>
    </>
  );
}
