import { articles } from '@/lib/articles';
import { articleMd, routeMd } from '@/lib/markdown';
import { routes } from '@/lib/routes';

export const dynamic = 'force-static';
const files = () => new Map<string, () => string>([...articles.map((a) => [`${a.slug}.md`, () => articleMd(a)] as const), ...routes.map((r) => [`rota-${r.slug}.md`, () => routeMd(r)] as const)]);
export const generateStaticParams = () => [...files().keys()].map((file) => ({ file }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const make = files().get((await params).file);
  return make ? new Response(make(), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } }) : new Response('Yok', { status: 404 });
}
