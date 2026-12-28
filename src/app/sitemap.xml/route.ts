import { latest } from '@/lib/dates';
import { abs } from '@/lib/seo';
import { articleUrls, coreUrls, experimentUrls, xml } from '@/lib/urls';

export const dynamic = 'force-static';

export function GET() {
  const parts = ([['rotalar', coreUrls()], ['rehber', articleUrls()], ['deney', experimentUrls()]] as const).filter(([, list]) => list.length);
  return xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${parts.map(([p, list]) => `<sitemap><loc>${abs(`/sitemap-${p}.xml`)}</loc><lastmod>${latest(list.map((u) => u.updated))}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>`);
}
