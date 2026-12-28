import Link from 'next/link';
import { Pano } from '@/components/Afis';
import { RegionMap } from '@/components/RegionMap';
import { JsonLd, PageHead, PhotoFigure, RouteRow, toRow } from '@/components/ui';
import { photoFor } from '@/data/photos';
import { articles } from '@/lib/articles';
import { getRegion, overview, regions, routesIn } from '@/lib/routes';
import { abs, graph, pageMeta } from '@/lib/seo';
import { mapRoutes } from '@/lib/tables';
import { duration, num } from '@/lib/text';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => regions.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const r = getRegion((await params).slug);
  return pageMeta({ title: `${r.name} yürüyüş rotaları`, description: `${r.name} çevresinde ${routesIn(r.slug).length} yürüyüş rotası: mesafe, süre, zorluk, su ve ulaşım bilgisi, harita ve ücretsiz GPX dosyaları.`, path: `/bolgeler/${r.slug}/` });
}

export default async function Page({ params }: Props) {
  const region = getRegion((await params).slug);
  const list = routesIn(region.slug).sort((a, b) => a.minutes - b.minutes);
  const slugs = new Set(list.map((r) => r.slug));
  const reads = articles.filter((a) => a.routes.some((s) => slugs.has(s))).sort((a, b) => b.routes.filter((s) => slugs.has(s)).length / b.routes.length - a.routes.filter((s) => slugs.has(s)).length / a.routes.length).slice(0, 9);
  const photo = list.map((r) => photoFor(r.slug)).find(Boolean);
  const near = regions.filter((r) => r.slug !== region.slug);
  return (
    <>
      <JsonLd data={graph({ '@type': 'ItemList', name: `${region.name} yürüyüş rotaları`, itemListElement: list.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: abs(`/rotalar/${r.slug}/`) })) }, { '@type': 'Place', name: region.name, description: region.text })} />
      <div className="bolge-bas" data-bolge={region.slug}>
      <PageHead title={`${region.name} yürüyüş rotaları`} lead={region.text} crumbs={[{ name: 'Bölgeler', path: '/bolgeler/' }, { name: region.name, path: `/bolgeler/${region.slug}/` }]} />
      <Pano list={list} />
      </div>
      <div className="wrap">
        <p style={{ marginBlock: '2.5rem 1.5rem', maxWidth: '42rem' }}>Bölgede ölçtüğümüz {list.length} rotanın en kısası {list[0].name} ({duration(list[0].minutes)}), en uzunu {list[list.length - 1].name} ({duration(list[list.length - 1].minutes)}). Toplam {num(Math.round(list.reduce((s, r) => s + r.km, 0)))} kilometre.</p>
        <ol className="rows">{list.map((r) => <RouteRow key={r.slug} r={toRow(r)} />)}</ol>
        <div className="section split"><div style={{ position: 'relative' }}><RegionMap w={overview.w} h={overview.h} routes={mapRoutes()} places={overview.places} active={[...slugs]} label={`${region.name} rotalarının haritadaki yeri`} /></div>{photo && <PhotoFigure photo={photo} />}</div>
        {reads.length > 0 && <section><h2>Bu bölge için okuyun</h2><ul className="posts" style={{ marginTop: '1rem' }}>{reads.map((a) => <li key={a.slug}><Link href={`/rehber/${a.slug}/`}>{a.title}</Link><p>{a.description}</p></li>)}</ul></section>}
        <section className="section"><h2>Diğer bölgeler</h2><ul className="signpost">{near.map((r) => <li key={r.slug}><Link className="sign" href={`/bolgeler/${r.slug}/`}><span>{r.name}</span><span>{routesIn(r.slug).length}</span></Link></li>)}</ul></section>
      </div>
    </>
  );
}
