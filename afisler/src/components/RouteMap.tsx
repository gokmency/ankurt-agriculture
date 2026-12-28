'use client';

import { useMemo, useState, type PointerEvent } from 'react';

type P = { kind: string; name: string | null; km: number; at: [number, number] };
type Props = {
  slug: string;
  name: string;
  w: number;
  h: number;
  interval: number;
  kmPx: number;
  path: string;
  stops: { name: string; km: number; at: [number, number] }[];
  profile: [number, number, number, number][];
  pois: P[];
  lang?: 'tr' | 'en';
};

const layers = [
  { id: 'su', tr: 'Su', en: 'Water', color: '#1f6f8b', kinds: ['water', 'spring'] },
  { id: 'gor', tr: 'Görülecek', en: 'Sights', color: '#f4bd1a', kinds: ['ruin', 'view', 'beach'] },
  { id: 'kamp', tr: 'Kamp yeri', en: 'Campsite', color: '#17382f', kinds: ['camp'] },
  { id: 'oto', tr: 'Durak ve otopark', en: 'Bus stop, parking', color: '#ffffff', kinds: ['bus', 'parking'] },
] as const;

const PW = 1000;
const PH = 230;
const PAD = { l: 74, r: 14, t: 16, b: 38 };

export function RouteMap({ slug, name, w, h, interval, kmPx, path, stops, profile, pois, lang = 'tr' }: Props) {
  const [at, setAt] = useState<number | null>(null);
  const [off, setOff] = useState<string[]>(['oto']);
  const f = useMemo(() => new Intl.NumberFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { maximumFractionDigits: 1 }), [lang]);
  const t = lang === 'tr' ? { map: 'rotasının haritası', prof: 'Yükseklik profili', hint: 'Profilin üstünde gezinin, haritadaki yeri görün.', contour: `Eş yükselti eğrileri ${interval} metrede bir. Kuzey yukarıda.` } : { map: 'route map', prof: 'Elevation profile', hint: 'Move along the profile to see the spot on the map.', contour: `Contours every ${interval} m. North is up.` };

  const g = useMemo(() => {
    const total = profile[profile.length - 1][0];
    const eles = profile.map((p) => p[1]);
    const lo = Math.min(...eles);
    const hi = Math.max(...eles, lo + 60);
    const step = [20, 50, 100, 200, 500].find((s) => (hi - lo) / s <= 4) ?? 500;
    const y0 = Math.floor(lo / step) * step;
    const y1 = Math.ceil(hi / step) * step;
    const x = (km: number) => PAD.l + (km / total) * (PW - PAD.l - PAD.r);
    const y = (e: number) => PH - PAD.b - ((e - y0) / (y1 - y0)) * (PH - PAD.t - PAD.b);
    const line = profile.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('');
    const ticksY = Array.from({ length: Math.round((y1 - y0) / step) + 1 }, (_, i) => y0 + i * step);
    const kmStep = [0.25, 0.5, 1, 2, 5].find((s) => total / s <= 9) ?? 5;
    const ticksX = Array.from({ length: Math.floor(total / kmStep) + 1 }, (_, i) => i * kmStep);
    return { total, x, y, line, area: `${line}L${x(total)} ${y(y0)}L${x(0)} ${y(y0)}Z`, ticksX, ticksY };
  }, [profile]);

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * PW;
    const km = Math.max(0, Math.min(1, (px - PAD.l) / (PW - PAD.l - PAD.r))) * g.total;
    let best = 0;
    for (let i = 1; i < profile.length; i++) if (Math.abs(profile[i][0] - km) < Math.abs(profile[best][0] - km)) best = i;
    setAt(best);
  };
  const key = (d: number) => setAt((v) => Math.max(0, Math.min(profile.length - 1, (v ?? 0) + d)));

  const cur = at === null ? null : profile[at];
  const bar = [0.25, 0.5, 1, 2, 5].find((k) => k * kmPx > 130) ?? 5;
  const shown = layers.filter((l) => pois.some((p) => (l.kinds as readonly string[]).includes(p.kind)));

  return (
    <div className={h > w * 0.8 ? 'route-map tall' : 'route-map'}>
      <figure>
        <div className="route-map-frame">
          <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${name} ${t.map}`}>
            <image href={`/topo/${slug}.svg`} width={w} height={h} />
            <path className="r-halo" d={path} />
            <path className="r-line" d={path} />
            {shown.filter((l) => !off.includes(l.id)).flatMap((l) =>
              pois.filter((p) => (l.kinds as readonly string[]).includes(p.kind)).map((p, i) => (
                <circle key={`${l.id}${i}`} cx={p.at[0]} cy={p.at[1]} r="10" fill={l.color} stroke={l.id === 'oto' ? '#17382f' : '#fff'} strokeWidth="3"><title>{`${p.name ?? l[lang]}, ${f.format(p.km)} km`}</title></circle>
              )),
            )}
            {stops.map((s, i) => {
              const end = s.at[0] > w * 0.72;
              return (
                <g key={`${s.name}${i}`}>
                  <circle cx={s.at[0]} cy={s.at[1]} r="13" fill="#fff" stroke="#17382f" strokeWidth="7" />
                  {(i === 0 || s.name !== stops[0].name) && <text x={s.at[0] + (end ? -24 : 24)} y={s.at[1] + 9} textAnchor={end ? 'end' : 'start'}>{s.name}</text>}
                </g>
              );
            })}
            {cur && <circle cx={cur[2]} cy={cur[3]} r="17" fill="#d5202e" stroke="#fff" strokeWidth="6" />}
            <g transform={`translate(${w - bar * kmPx - 40} ${h - 34})`}>
              <path d={`M0 -10V0H${bar * kmPx}V-10`} fill="none" stroke="#17382f" strokeWidth="4" />
              <text x={(bar * kmPx) / 2} y="-16" textAnchor="middle" style={{ fontSize: 24 }}>{f.format(bar)} km</text>
            </g>
          </svg>
        </div>
        {shown.length > 0 && (
          <div className="legend">
            {shown.map((l) => (
              <button key={l.id} type="button" aria-pressed={!off.includes(l.id)} onClick={() => setOff((v) => (v.includes(l.id) ? v.filter((x) => x !== l.id) : [...v, l.id]))}>
                <i style={{ background: l.color }} />{l[lang]}
              </button>
            ))}
          </div>
        )}
        <div className="profile">
          <output>{cur ? `${f.format(cur[0])} km, ${f.format(cur[1])} m` : t.hint}</output>
          <svg viewBox={`0 0 ${PW} ${PH}`} role="slider" tabIndex={0} aria-label={t.prof} aria-valuemin={0} aria-valuemax={g.total} aria-valuenow={cur?.[0] ?? 0} aria-valuetext={cur ? `${f.format(cur[0])} km, ${f.format(cur[1])} m` : undefined} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)} onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); key(2); } if (e.key === 'ArrowLeft') { e.preventDefault(); key(-2); } }}>
            {g.ticksY.map((v) => <g key={v}><path d={`M${PAD.l} ${g.y(v)}H${PW - PAD.r}`} stroke="#dfe6e0" /><text x={PAD.l - 7} y={g.y(v) + 4} textAnchor="end">{f.format(v)}</text></g>)}
            <path d={g.area} fill="#c5d4c6" /><path d={g.line} fill="none" stroke="#17382f" strokeWidth="2.5" />
            {g.ticksX.map((v) => <text key={v} x={g.x(v)} y={PH - 6} textAnchor="middle">{f.format(v)}</text>)}
            {cur && <><path d={`M${g.x(cur[0])} ${PAD.t}V${PH - PAD.b}`} stroke="#d5202e" strokeWidth="2" /><circle cx={g.x(cur[0])} cy={g.y(cur[1])} r="6" fill="#d5202e" stroke="#fff" strokeWidth="2" /></>}
          </svg>
          <small className="muted">{t.contour}</small>
        </div>
      </figure>
    </div>
  );
}
