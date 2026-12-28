import Link from 'next/link';
import { JsonLd, PageHead } from '@/components/ui';
import { glossary } from '@/data/glossary';
import { abs, graph, pageMeta } from '@/lib/seo';
import { slugify } from '@/lib/text';

export const metadata = pageMeta({ title: 'Doğa yürüyüşü sözlüğü: 20 terimin kısa anlamı', description: 'GPX, GR işareti, sarnıç, efor puanı, eş yükselti eğrisi, Naismith kuralı: doğa yürüyüşünde karşınıza çıkan terimlerin kısa ve açık anlamları.', path: '/sozluk/' });

export default function Page() {
  return (
    <>
      <JsonLd data={graph({ '@type': 'DefinedTermSet', '@id': abs('/sozluk/'), name: 'Doğa yürüyüşü sözlüğü', inLanguage: 'tr', hasDefinedTerm: glossary.map(([name, description]) => ({ '@type': 'DefinedTerm', name, description, url: `${abs('/sozluk/')}#${slugify(name)}` })) })} />
      <PageHead title="Yürüyüş sözlüğü" lead="Harita, tabela ve yazılarda karşınıza çıkan kelimeler." crumbs={[{ name: 'Sözlük', path: '/sozluk/' }]} />
      <dl className="wrap prose">{glossary.map(([t, d, href]) => <div key={t} id={slugify(t)} style={{ borderTop: '1px solid var(--contour)', paddingTop: '1rem' }}><dt><h2 style={{ marginTop: 0, fontSize: '1.3rem' }}>{t}</h2></dt><dd style={{ margin: '0.3rem 0 0' }}>{d} {href && <Link href={href}>Ayrıntısı</Link>}</dd></div>)}</dl>
    </>
  );
}
