'use client';

import { useEffect, useMemo, useState } from 'react';
import { months } from '@/lib/text';
import { RouteRow, type RowData } from './ui';

export type FinderRoute = RowData & { region: string; kids: boolean; noCar: boolean; coast: boolean; ruins: boolean; best: number[] };
type State = { sure: string; zorluk: string; ay: string; bolge: string; ozel: string[] };

const empty: State = { sure: '', zorluk: '', ay: '', bolge: '', ozel: [] };
const times = [['kisa', '2 saate kadar'], ['yarim', '2-4 saat'], ['tam', '4 saatten uzun']] as const;
const extras = [['cocuk', 'Çocukla'], ['arabasiz', 'Arabasız'], ['deniz', 'Deniz kıyısı'], ['antik', 'Antik kent']] as const;
const lv = ['Kolay', 'Orta', 'Zor', 'Çok zor'];

const parse = (q: string): State => {
  const p = new URLSearchParams(q);
  return { sure: p.get('sure') ?? '', zorluk: p.get('zorluk') ?? '', ay: p.get('ay') ?? '', bolge: p.get('bolge') ?? '', ozel: (p.get('ozel') ?? '').split(',').filter(Boolean) };
};

export function RouteFinder({ routes, regions }: { routes: FinderRoute[]; regions: { slug: string; short: string }[] }) {
  const [s, setS] = useState<State>(empty);

  useEffect(() => {
    // Sayfa statik üretildiği için adres çubuğundaki seçim ilk çizimden sonra okunur.
    const id = requestAnimationFrame(() => setS(parse(window.location.search)));
    return () => cancelAnimationFrame(id);
  }, []);

  const update = (next: State) => {
    setS(next);
    const p = new URLSearchParams();
    for (const k of ['sure', 'zorluk', 'ay', 'bolge'] as const) if (next[k]) p.set(k, next[k]);
    if (next.ozel.length) p.set('ozel', next.ozel.join(','));
    const q = p.toString();
    window.history.replaceState(null, '', q ? `?${q}` : window.location.pathname);
  };
  const pick = (k: 'sure' | 'zorluk' | 'bolge', v: string) => update({ ...s, [k]: s[k] === v ? '' : v });

  const list = useMemo(
    () =>
      routes.filter((r) => {
        if (s.sure === 'kisa' && r.minutes > 120) return false;
        if (s.sure === 'yarim' && (r.minutes <= 120 || r.minutes > 240)) return false;
        if (s.sure === 'tam' && r.minutes <= 240) return false;
        if (s.zorluk && r.level !== s.zorluk) return false;
        if (s.bolge && r.region !== s.bolge) return false;
        if (s.ay && !r.best.includes(Number(s.ay) - 1)) return false;
        if (s.ozel.includes('cocuk') && !r.kids) return false;
        if (s.ozel.includes('arabasiz') && !r.noCar) return false;
        if (s.ozel.includes('deniz') && !r.coast) return false;
        if (s.ozel.includes('antik') && !r.ruins) return false;
        return true;
      }),
    [routes, s],
  );
  const dirty = JSON.stringify(s) !== JSON.stringify(empty);
  const chip = (on: boolean, label: string, fn: () => void) => <button key={label} type="button" className="chip" aria-pressed={on} onClick={fn}>{label}</button>;

  return (
    <>
      <form className="finder" onSubmit={(e) => e.preventDefault()} aria-label="Rota bulucu">
        <div className="finder-grid">
          <fieldset><legend>Ne kadar vaktiniz var?</legend><div className="chips">{times.map(([v, l]) => chip(s.sure === v, l, () => pick('sure', v)))}</div></fieldset>
          <fieldset><legend>Zorluk</legend><div className="chips">{lv.map((l) => chip(s.zorluk === l, l, () => pick('zorluk', l)))}</div></fieldset>
          <fieldset><legend>Olmazsa olmaz</legend><div className="chips">{extras.map(([v, l]) => chip(s.ozel.includes(v), l, () => update({ ...s, ozel: s.ozel.includes(v) ? s.ozel.filter((x) => x !== v) : [...s.ozel, v] })))}</div></fieldset>
          <fieldset><legend>Nerede?</legend><div className="chips">{regions.map((r) => chip(s.bolge === r.slug, r.short, () => pick('bolge', r.slug)))}</div></fieldset>
          <div className="field">
            <label htmlFor="ay">Hangi ay?</label>
            <select id="ay" value={s.ay} onChange={(e) => update({ ...s, ay: e.target.value })}>
              <option value="">Fark etmez</option>
              {months.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
        </div>
      </form>
      <div className="finder-count" aria-live="polite">
        <strong>{list.length ? `${list.length} rota` : 'Uyan rota yok'}</strong>
        {dirty && <button type="button" className="linkish" onClick={() => update(empty)}>Seçimleri temizle</button>}
      </div>
      {list.length ? (
        <ol className="rows">{list.map((r) => <RouteRow key={r.slug} r={r} />)}</ol>
      ) : (
        <p className="empty">Seçimlerin hepsini karşılayan rota çıkmadı. Önce süreyi ya da ayı serbest bırakmayı deneyin.</p>
      )}
    </>
  );
}
