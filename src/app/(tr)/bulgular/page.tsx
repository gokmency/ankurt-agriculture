import Link from 'next/link';
import { JsonLd, PageHead } from '@/components/ui';
import { findings } from '@/lib/findings';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';

const path = '/bulgular/';
export const metadata = pageMeta({ title: 'Bulgular: rota verisinden çıkan sonuçlar', description: 'Likya Yolu’nun patika oranı, Antalya’nın yürüyüş mevsimi, en uzun susuz mesafe ve toplam tırmanış. Her sonuç tablosu, yöntemi ve sınırlarıyla.', path });

export default function Page() {
  return (
    <>
      <JsonLd data={graph({ '@type': 'CollectionPage', '@id': abs(path), url: abs(path), name: 'Bulgular', inLanguage: 'tr', publisher, mainEntity: { '@type': 'ItemList', itemListElement: findings.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.title, url: abs(`${path}${f.slug}/`) })) } })} />
      <PageHead title="Verimizden çıkan sonuçlar" lead="Rota verisinden kendi hesapladığımız sayılar. Kaynak göstererek kullanabilirsiniz." crumbs={[{ name: 'Bulgular', path }]} />
      <div className="wrap"><ul className="posts">{findings.map((f) => <li key={f.slug}><Link href={`${path}${f.slug}/`}>{f.title}</Link><p>{f.answer}</p></li>)}</ul></div>
    </>
  );
}
