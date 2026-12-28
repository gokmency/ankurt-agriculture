import Link from 'next/link';
import { Crumbs, JsonLd } from '@/components/ui';
import { experiments } from '@/data/site';
import { guides } from '@/lib/guides';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';

const path = '/en/guides/';
export const metadata = pageMeta({ title: 'Hiking guides for Antalya and the Lycian Way', description: 'Plain answers for walkers in south-west Türkiye: how long the Lycian Way is, when to walk, what the summer forest ban means and how the St Paul Trail works.', path, locale: 'en_GB', index: experiments.english });

export default function Page() {
  return (
    <>
      <JsonLd data={graph({ '@type': 'CollectionPage', '@id': abs(path), url: abs(path), name: 'Hiking guides', inLanguage: 'en', publisher, mainEntity: { '@type': 'ItemList', itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: abs(`/en/guides/${g.slug}/`) })) } })} />
      <div className="wrap head"><Crumbs items={[{ name: 'Guides', path }]} home="Routes" homePath="/en/" /><h1>Hiking guides</h1><p className="lead" style={{ marginTop: '1rem' }}>Sources and dates are listed under every guide.</p></div>
      <div className="wrap"><ul className="posts">{guides.map((g) => <li key={g.slug}><Link href={`/en/guides/${g.slug}/`}>{g.title}</Link><p>{g.description}</p></li>)}</ul></div>
    </>
  );
}
