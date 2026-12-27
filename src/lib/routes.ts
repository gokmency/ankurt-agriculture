import fs from 'node:fs';
import path from 'node:path';
import { editorial, regions, type RouteEditorial } from '@/data/routes';
import { forestBan, levelOf, monthVerdict, walkMinutes, type Level, type MonthVerdict, type Province } from './walk';

export type PoiKind = 'water' | 'spring' | 'view' | 'camp' | 'ruin' | 'beach' | 'bus' | 'parking' | 'food' | 'shop' | 'stay';
export type Poi = { kind: PoiKind; name: string | null; km: number; off: number; lat: number; lon: number; web?: string; at: [number, number] };
export type Climate = { mean: number; peak: number; rain: number };

export type RouteGeo = {
  slug: string;
  km: number;
  up: number;
  down: number;
  min: number;
  max: number;
  marked: number;
  ground: { path: number; track: number; road: number };
  start: [number, number];
  end: [number, number];
  center: [number, number];
  map: { w: number; h: number; interval: number; kmPx: number };
  stops: { name: string; km: number; at: [number, number] }[];
  path: string;
  profile: [number, number, number, number][];
  pois: Poi[];
  climate: Climate[];
};

export type WaterPoint = { km: number; label: string };
export type Route = RouteEditorial &
  Omit<RouteGeo, 'slug'> & {
    minutes: number;
    level: Level;
    loop: boolean;
    waterPoints: WaterPoint[];
    verdicts: MonthVerdict[];
    /** Ormana giriş yasağının 2026’da uygulandığı aylar; şehir rotasında boş */
    ban: readonly number[];
    province: Province;
    /** Havası uygun ve yasak dönemi dışında kalan aylar */
    bestMonths: number[];
  };

const GEO = path.join(process.cwd(), 'src/data/geo');
const read = <T,>(name: string) => JSON.parse(fs.readFileSync(path.join(GEO, `${name}.json`), 'utf8')) as T;

/** OpenStreetMap’te isim yerine bırakılmış yürüyüşçü notları */
const waterNotes: Record<string, string> = {
  '05.23-su yok': 'Pınar, “Mayıs 2023’te su yok” notu düşülmüş',
  'works random': 'Pınar, “bazen akıyor” notu düşülmüş',
  'Dry in summer 2024 works winter 24. Works in 30.04.26': 'Pınar, 2024 yazında kuru, 30 Nisan 2026’da akıyor',
  'bone dry in summer. 06.2025': 'Çeşme, “Haziran 2025’te kupkuru” notu düşülmüş',
  dry: 'Pınar, “kuru” notu düşülmüş',
  'Korsan koyu çesmesi': 'Korsan Koyu çeşmesi',
  'Toroslarin Sifali': 'Torosların Şifalı çeşmesi',
  'Necmı Can ve Eşi Fatma Can Hayratı': 'Necmi Can ve eşi Fatma Can hayratı',
};

function build(e: RouteEditorial): Route {
  const g = read<RouteGeo>(e.slug);
  const waterPoints: WaterPoint[] = [];
  for (const p of g.pois) {
    if (p.kind !== 'water' && p.kind !== 'spring') continue;
    if (waterPoints.some((w) => Math.abs(w.km - p.km) < 0.15)) continue;
    waterPoints.push({ km: p.km, label: p.name ? (waterNotes[p.name] ?? p.name) : p.kind === 'water' ? 'Çeşme veya içme suyu' : 'Pınar veya kuyu' });
  }
  const verdicts = g.climate.map((m) => monthVerdict(m, g.max));
  const province: Province = e.slug === 'yazili-kanyon' ? 'isparta' : e.region === 'fethiye-oludeniz' ? 'mugla' : 'antalya';
  const ban: readonly number[] = e.slug === 'lyrboton-duden' ? [] : forestBan[province];
  const fair = verdicts.flatMap((v, i) => (v === 'uygun' ? [i] : []));
  const open = fair.filter((i) => !ban.includes(i));
  const named = new Set<string>();
  return {
    ...g,
    ...e,
    pois: g.pois.filter((p) => {
      if (!['ruin', 'view', 'beach'].includes(p.kind)) return true;
      if (!p.name) return p.kind !== 'ruin';
      if (named.has(p.name)) return false;
      named.add(p.name);
      return true;
    }),
    loop: g.stops[0].name === g.stops[g.stops.length - 1].name,
    minutes: walkMinutes(g.km, g.up, g.down),
    level: levelOf(g.km, g.up, Boolean(e.technical)),
    waterPoints,
    verdicts,
    ban,
    province,
    bestMonths: open.length ? open : fair,
  };
}

export const routes: Route[] = editorial.map(build);
const bySlug = new Map(routes.map((r) => [r.slug, r]));

export function getRoute(slug: string): Route {
  const r = bySlug.get(slug);
  if (!r) throw new Error(`Rota bulunamadı: ${slug}`);
  return r;
}

export { regions };
export const getRegion = (slug: string) => regions.find((r) => r.slug === slug)!;
export const routesIn = (region: string) => routes.filter((r) => r.region === region);

export const overview = read<{ w: number; h: number; routes: Record<string, { path: string; at: [number, number] }>; places: Record<string, [number, number]> }>('overview');

const dist = (a: [number, number], b: [number, number]) => Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 89);

/** Coğrafi olarak en yakın rotalar */
export function nearby(r: Route, n = 3) {
  return routes
    .filter((x) => x.slug !== r.slug)
    .sort((a, b) => dist(a.center, r.center) - dist(b.center, r.center))
    .slice(0, n);
}
