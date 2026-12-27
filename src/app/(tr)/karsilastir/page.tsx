import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { experiments } from '@/data/site';
import { pageMeta } from '@/lib/seo';
import { pairs, pairSlug } from '@/lib/tables';
import { ask, duration } from '@/lib/text';

export const metadata = pageMeta({ title: 'Rota karşılaştırma: hangi yürüyüş size uygun?', description: 'Antalya çevresindeki yürüyüş rotalarını yan yana koyun: mesafe, süre, çıkış, zemin, su, ulaşım ve en iyi aylar tek tabloda.', path: '/karsilastir/', index: experiments.comparisons });

export default function Page() {
  return (
    <>
      <PageHead title="İki rota arasında kaldıysanız" lead="Birbirine yakın ya da aynı zorluktaki rotaları yan yana koyduk." crumbs={[{ name: 'Karşılaştır', path: '/karsilastir/' }]} />
      <div className="wrap"><ul className="posts">{pairs().map((p) => <li key={pairSlug(p)}><Link href={`/karsilastir/${pairSlug(p)}/`}>{ask(p[0].name)}, {ask(p[1].name)}?</Link><p>{duration(p[0].minutes)} ve {duration(p[1].minutes)}</p></li>)}</ul></div>
    </>
  );
}
