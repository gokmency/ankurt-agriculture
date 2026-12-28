import { site } from '@/data/site';
import { articles } from '@/lib/articles';
import { abs } from '@/lib/seo';

export const dynamic = 'force-static';
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function GET() {
  const items = [...articles].sort((a, b) => b.updated.localeCompare(a.updated)).map((a) => `<item><title>${esc(a.title)}</title><link>${abs(`/rehber/${a.slug}/`)}</link><guid>${abs(`/rehber/${a.slug}/`)}</guid><pubDate>${new Date(`${a.published}T06:00:00Z`).toUTCString()}</pubDate><description>${esc(a.answer)}</description></item>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${site.name}</title><link>${site.url}/</link><atom:link href="${abs('/feed.xml')}" rel="self" type="application/rss+xml"/><description>${esc(site.description)}</description><language>tr</language>\n${items}\n</channel></rss>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
