import { routes, type Route } from './routes';
import { months } from './text';
import { effort } from './walk';

const sum = (f: (r: Route) => number) => routes.reduce((s, r) => s + f(r), 0);
const km = sum((r) => r.km);
export const share = (k: 'path' | 'track' | 'road') => Math.round(sum((r) => (r.km * r.ground[k]) / 100) / km * 100);

/** Veri sayfasındaki özgün istatistikler: hepsi rota verisinden hesaplanır. */
export function facts() {
  const dry = routes.filter((r) => r.waterPoints.length === 0);
  const byMonth = months.map((_, m) => routes.filter((r) => r.verdicts[m] === 'uygun').length);
  const best = byMonth.indexOf(Math.max(...byMonth));
  const free = routes.filter((r) => r.verdicts.some((v, m) => v === 'uygun' && !r.ban.includes(m)));
  const steep = [...routes].sort((a, b) => b.up / b.km - a.up / a.km)[0];
  const hot = [...routes].sort((a, b) => b.climate[6].peak - a.climate[6].peak)[0];
  const cool = [...routes].sort((a, b) => a.climate[6].peak - b.climate[6].peak)[0];
  return {
    km: Math.round(km),
    up: sum((r) => r.up),
    path: share('path'), track: share('track'), road: share('road'),
    dry, byMonth, best, free: free.length, steep, hot, cool,
    july: byMonth[6],
    medianHours: [...routes].sort((a, b) => a.minutes - b.minutes)[Math.floor(routes.length / 2)].minutes,
  };
}

export const record = (r: Route) => ({
  id: r.slug, name: r.name, region: r.region, province: r.province, url: `https://ankurt.com/rotalar/${r.slug}/`, gpx: `https://ankurt.com/gpx/${r.slug}.gpx`,
  distance_km: r.km, duration_min: r.minutes, ascent_m: r.up, descent_m: r.down, max_elevation_m: r.max, difficulty: r.level, effort: Math.round(effort(r.km, r.up) * 10) / 10, loop: r.loop,
  path_pct: r.ground.path, track_pct: r.ground.track, road_pct: r.ground.road, waymarked_pct: r.marked, water_points: r.waterPoints.length,
  start_lat: r.start[0], start_lon: r.start[1], end_lat: r.end[0], end_lon: r.end[1],
  best_months: r.bestMonths.map((m) => m + 1), forest_ban_months_2026: r.ban.map((m) => m + 1),
  july_record_max_c: r.climate[6].peak, january_mean_c: r.climate[0].mean, field_verified: r.verified?.date ?? null,
});
