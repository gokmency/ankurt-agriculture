'use client';

import Link from 'next/link';
import { useState } from 'react';

export type MapRoute = { slug: string; name: string; meta: string; path: string; at: [number, number]; href: string };

type Props = { w: number; h: number; routes: MapRoute[]; places: Record<string, [number, number]>; active?: string[]; label: string; seaLabel?: string };

export function RegionMap({ w, h, routes, places, active, label, seaLabel = 'Antalya Körfezi' }: Props) {
  const [over, setOver] = useState<MapRoute | null>(null);
  return (
    <>
      <svg className={active ? 'region-map has-active' : 'region-map'} viewBox={`0 0 ${w} ${h}`} role="group" aria-label={label}>
        <image href="/arazi/bolge-1600.avif" width={w} height={h} />
        <text className="sea" x="1235" y="655">{seaLabel}</text>
        {routes.map((r) => (
          <Link key={r.slug} href={r.href} aria-label={`${r.name}, ${r.meta}`} className={active?.includes(r.slug) ? 'on' : undefined} onPointerEnter={() => setOver(r)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(r)} onBlur={() => setOver(null)}>
            <path className="region-line halo" d={r.path} />
            <path className="region-line" d={r.path} pathLength={100} />
            <path className="region-hit" d={r.path} />
          </Link>
        ))}
        {Object.entries(places).filter(([, [x]]) => x < w - 40).map(([name, [x, y]]) => (
          <g key={name}>
            <circle cx={x} cy={y} r="6" fill="#fff" stroke="#0d2430" strokeWidth="2.5" />
            <text x={x - 12} y={y - 12} textAnchor="end">{name}</text>
          </g>
        ))}
      </svg>
      {over && (
        <div className="map-tip" style={{ left: `${Math.min(88, Math.max(12, (over.at[0] / w) * 100))}%`, top: `${(over.at[1] / h) * 100}%`, transform: over.at[1] < h * 0.2 ? 'translate(-50%, 1.5rem)' : undefined }} aria-hidden="true">
          <b>{over.name}</b>
          {over.meta}
        </div>
      )}
    </>
  );
}
