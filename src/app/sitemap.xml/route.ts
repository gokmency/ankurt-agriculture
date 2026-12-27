import { site } from '@/data/site';
import { abs } from '@/lib/seo';
import { experimentUrls, xml } from '@/lib/urls';

export const dynamic = 'force-static';

export function GET() {
  const parts = ['rotalar', 'rehber', ...(experimentUrls().length ? ['deney'] : [])];
  return xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${parts.map((p) => `<sitemap><loc>${abs(`/sitemap-${p}.xml`)}</loc><lastmod>${site.updated}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>`);
}
