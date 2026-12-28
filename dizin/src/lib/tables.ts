import { overview, routes, type Route } from './routes';
import { duration, num } from './text';
import type { MapRoute } from '@/components/RegionMap';
import type { ToolRoute } from '@/components/Tools';

export const mapRoutes = (list: Route[] = routes): MapRoute[] =>
  list.map((r) => ({ slug: r.slug, name: r.name, meta: `${num(r.km)} km, ${duration(r.minutes)}, ${r.level.toLocaleLowerCase('tr')}`, href: `/rotalar/${r.slug}/`, ...overview.routes[r.slug] }));

export const toolRoute = (r: Route): ToolRoute => ({ slug: r.slug, name: r.name, km: r.km, up: r.up, down: r.down, minutes: r.minutes, max: r.max, technical: Boolean(r.technical), center: r.center, peaks: r.climate.map((c) => c.peak) });

/** Karşılaştırma çiftleri: her rotanın en yakın iki komşusu ve aynı zorluktaki en yakın rota. */
export function pairs(): [Route, Route][] {
  const d = (a: Route, b: Route) => Math.hypot((a.center[0] - b.center[0]) * 111, (a.center[1] - b.center[1]) * 89);
  const seen = new Map<string, [Route, Route]>();
  const add = (a: Route, b?: Route) => {
    if (!b) return;
    const p = [a, b].sort((x, y) => x.slug.localeCompare(y.slug)) as [Route, Route];
    seen.set(pairSlug(p), p);
  };
  for (const r of routes) {
    const near = routes.filter((x) => x !== r).sort((a, b) => d(a, r) - d(b, r));
    near.slice(0, 2).forEach((x) => add(r, x));
    add(r, near.find((x) => x.level === r.level));
  }
  return [...seen.values()];
}
export const pairSlug = ([a, b]: [Route, Route]) => `${a.slug}-vs-${b.slug}`;
