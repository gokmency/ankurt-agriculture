import { experiments } from '@/data/site';
import { articles } from './articles';
import { updatedOf } from './dates';
import { findings } from './findings';
import { guides } from './guides';
import { regions, routes } from './routes';
import { abs } from './seo';
import { pairs, pairSlug } from './tables';
import { monthSlugs } from './text';

export type Entry = { path: string; updated: string; image?: string };
const e = (path: string, image?: string): Entry => ({ path, updated: updatedOf(path), image });

/** Asıl site: her zaman dizine açık sayfalar. */
export const coreUrls = (): Entry[] => [
  ...['/', '/rotalar/', '/bolgeler/', '/aylar/', '/rehber/', '/araclar/', '/bulgular/', '/veri/', '/sozluk/', '/yontem/', '/hakkimizda/', '/isletmeler/', '/rota-karti/', '/gizlilik/'].map((p) => e(p)),
  ...routes.map((r) => e(`/rotalar/${r.slug}/`, `/og/${r.slug}.jpg`)),
  ...regions.map((r) => e(`/bolgeler/${r.slug}/`)),
  ...monthSlugs.map((m) => e(`/aylar/${m}/`)),
  ...findings.map((f) => e(`/bulgular/${f.slug}/`)),
];
export const articleUrls = (): Entry[] => articles.map((a) => ({ path: `/rehber/${a.slug}/`, updated: a.updated }));

/** Deney kümeleri: ayrı site haritasında durur, Search Console’da ayrı izlenir. */
export const experimentUrls = (): Entry[] => [
  ...(experiments.routeMonths ? routes.flatMap((r) => monthSlugs.map((m) => e(`/rotalar/${r.slug}/${m}/`))) : []),
  ...(experiments.comparisons ? [e('/karsilastir/'), ...pairs().map((p) => e(`/karsilastir/${pairSlug(p)}/`))] : []),
  ...(experiments.english ? [e('/en/'), e('/en/guides/'), e('/en/about/'), e('/en/method/'), ...guides.map((g) => ({ path: `/en/guides/${g.slug}/`, updated: g.updated })), ...routes.map((r) => e(`/en/${r.slug}/`))] : []),
];

export const xml = (body: string) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
export const urlset = (list: Entry[]) =>
  xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${list.map((u) => `<url><loc>${abs(u.path)}</loc><lastmod>${u.updated}</lastmod>${u.image ? `<image:image><image:loc>${abs(u.image)}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>`);
