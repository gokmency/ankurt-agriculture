import type { Route } from '@/lib/routes';

/** Yükseklik kesiti. Bütün rotalar aynı ölçekte: genişlik kilometre, yükseklik deniz seviyesinden metre (6 kat). */
export const KAT = 6;
export function kesit(r: Pick<Route, 'km' | 'max' | 'profile'>) {
  const h = (r.max * KAT) / 100;
  const w = r.km * 10;
  const p = r.profile.filter((_, i) => i % 3 === 0 || i === r.profile.length - 1);
  return { w, h, d: `M0 ${h.toFixed(1)}${p.map(([km, e]) => `L${(km * 10).toFixed(1)} ${(h - (e * KAT) / 100).toFixed(1)}`).join('')}L${w} ${h.toFixed(1)}Z` };
}
export type KesitVeri = ReturnType<typeof kesit>;

export function Kesit({ k, max }: { k: KesitVeri; max?: number }) {
  return <svg className="kesit" preserveAspectRatio={max ? undefined : 'none'} viewBox={`0 0 ${k.w} ${k.h.toFixed(1)}`} style={max ? { width: `${((k.w / max) * 100).toFixed(2)}%` } : undefined} aria-hidden="true"><path d={k.d} /></svg>;
}
