import Link from 'next/link';
import { JsonLd, PageHead } from '@/components/ui';
import { articles, categories, type Category } from '@/lib/articles';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';

export const metadata = pageMeta({ title: `Doğa yürüyüşü rehberi: ${articles.length} yazı`, description: 'Likya Yolu, Antalya’da nerede yürünür, kamp ve orman kuralları, su, güvenlik ve ekipman üzerine kaynaklı rehber yazıları.', path: '/rehber/' });

export default function Page() {
  return (
    <>
      <JsonLd data={graph({ '@type': 'CollectionPage', name: 'Doğa yürüyüşü rehberi', url: abs('/rehber/'), publisher, hasPart: articles.map((a) => ({ '@type': 'Article', headline: a.title, url: abs(`/rehber/${a.slug}/`) })) })} />
      <PageHead title="Yürümeden önce okuyun" lead="Her yazı tek bir soruyu cevaplar, sayılarını haritadan, kurallarını resmî kaynaktan alır." crumbs={[{ name: 'Rehber', path: '/rehber/' }]} />
      <div className="wrap" style={{ display: 'grid', gap: '3rem' }}>
        {(Object.keys(categories) as Category[]).map((c) => (
          <section key={c} id={c}><h2 style={{ marginBottom: '1rem' }}>{categories[c]}</h2><ul className="posts">{articles.filter((a) => a.category === c).map((a) => <li key={a.slug}><Link href={`/rehber/${a.slug}/`}>{a.title}</Link><p>{a.description}</p></li>)}</ul></section>
        ))}
      </div>
    </>
  );
}
