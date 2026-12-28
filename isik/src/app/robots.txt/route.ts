import { abs } from '@/lib/seo';

export const dynamic = 'force-static';
/** Arama ve cevap motorlarına bilerek açık: tek tek yazılması, Cloudflare gibi araçların varsayılan engelini görünür kılar. */
const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'Amazonbot', 'DuckAssistBot', 'MistralAI-User', 'meta-externalagent'];
export const GET = () => new Response(`User-agent: *\nAllow: /\n\n${bots.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: ${abs('/sitemap.xml')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
