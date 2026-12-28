import { articles } from '@/lib/articles';
import { allRoutesMd, articleMd, routeMd } from '@/lib/markdown';
import { routes } from '@/lib/routes';

export const dynamic = 'force-static';
export const GET = () => new Response([`# Ankurt, bütün rotalar\n\n${allRoutesMd()}\n`, ...routes.map(routeMd), ...articles.map(articleMd)].join('\n\n---\n\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
