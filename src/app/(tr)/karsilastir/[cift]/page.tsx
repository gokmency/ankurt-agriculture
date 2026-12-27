import Link from 'next/link';
import { RegionMap } from '@/components/RegionMap';
import { Crumbs, JsonLd } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { compareAnswer, regionName } from '@/lib/copy';
import { overview, type Route } from '@/lib/routes';
import { abs, crumbsLd, graph, pageMeta, publisher } from '@/lib/seo';
import { mapRoutes, pairs, pairSlug } from '@/lib/tables';
import { ask, duration, months, num } from '@/lib/text';
import { effort } from '@/lib/walk';

type Props = { params: Promise<{ cift: string }> };
export const dynamicParams = false;
const all = pairs();
export const generateStaticParams = () => all.map((p) => ({ cift: pairSlug(p) }));
const find = async (p: Props['params']) => { const { cift } = await p; return all.find((x) => pairSlug(x) === cift)!; };

export async function generateMetadata({ params }: Props) {
  const p = await find(params);
  return pageMeta({ title: `${ask(p[0].name)}, ${ask(p[1].name)}?`, description: `${p[0].name} ile ${p[1].name} yan yana: ${num(p[0].km)} ve ${num(p[1].km)} km, süre, çıkış, zemin, su, ulaşım ve en iyi aylar.`, path: `/karsilastir/${pairSlug(p)}/`, image: `/og/${p[0].slug}.jpg`, index: experiments.comparisons });
}

const rows: [string, (r: Route) => string][] = [
  ['Mesafe', (r) => `${num(r.km)} km`], ['Süre, molasız', (r) => duration(r.minutes)], ['Çıkış', (r) => `${num(r.up)} m`], ['İniş', (r) => `${num(r.down)} m`], ['En yüksek nokta', (r) => `${num(r.max)} m`], ['Zorluk', (r) => r.level], ['Efor puanı', (r) => num(Math.round(effort(r.km, r.up) * 10) / 10)],
  ['Patika payı', (r) => `%${r.ground.path}`], ['Haritadaki su noktası', (r) => String(r.waterPoints.length)], ['En iyi aylar', (r) => r.bestMonths.map((m) => months[m]).join(', ')], ['Temmuzda 25 yılın en yükseği', (r) => `${r.climate[6].peak}°`], ['Çocukla', (r) => (r.kids ? 'uygun' : 'önermiyoruz')], ['Arabasız', (r) => (r.noCar ? 'kolay' : 'planlama ister')], ['Bölge', regionName],
];

export default async function Page({ params }: Props) {
  const p = await find(params);
  const [a, b] = p;
  const crumbs = [{ name: 'Karşılaştır', path: '/karsilastir/' }, { name: `${a.name} ve ${b.name}`, path: `/karsilastir/${pairSlug(p)}/` }];
  const pick = (r: Route, o: Route) => [
    r.minutes < o.minutes && `vaktiniz ${duration(r.minutes)} ile sınırlıysa`,
    r.up < o.up && 'daha az tırmanmak istiyorsanız',
    r.kids && !o.kids && 'çocukla yürüyecekseniz',
    r.noCar && !o.noCar && 'arabasız gidecekseniz',
    r.ground.path > o.ground.path + 10 && 'asfalttan uzak durmak istiyorsanız',
    r.climate[6].peak < o.climate[6].peak - 2 && 'daha serin bir yer arıyorsanız',
    r.max > o.max + 400 && 'yüksekten manzara istiyorsanız',
    r.km > o.km && r.minutes > 240 && 'günün tamamını yolda geçirmek istiyorsanız',
  ].filter((x): x is string => Boolean(x));
  return (
    <>
      <JsonLd data={graph({ '@type': 'WebPage', name: crumbs[1].name, url: abs(crumbs[1].path), dateModified: site.updated, publisher, about: p.map((r) => ({ '@id': `${abs(`/rotalar/${r.slug}/`)}#rota` })) }, crumbsLd(crumbs))} />
      <div className="wrap head"><Crumbs items={crumbs} /><h1>{ask(a.name)}, {ask(b.name)}?</h1><p className="lead" style={{ marginTop: '1rem' }}>{compareAnswer(a, b)}</p></div>
      <div className="wrap" style={{ display: 'grid', gap: '2.5rem' }}>
        <div className="table-wrap"><table><thead><tr><th scope="col">Ölçü</th>{p.map((r) => <th scope="col" key={r.slug}><Link href={`/rotalar/${r.slug}/`}>{r.name}</Link></th>)}</tr></thead><tbody>{rows.map(([l, f]) => <tr key={l}><td>{l}</td><td>{f(a)}</td><td>{f(b)}</td></tr>)}</tbody></table></div>
        <div className="split" style={{ alignItems: 'start' }}>{([[a, b], [b, a]] as const).map(([r, o]) => { const why = pick(r, o); return <section className="stack" key={r.slug}><h2>{r.name}</h2><p>{r.summary}</p>{why.length > 0 && <><p><b>Bunu seçin:</b></p><ul>{why.map((x) => <li key={x}>{x}</li>)}</ul></>}<p>{r.warnings[0]}</p><p><b>Su:</b> {r.water}</p><p><b>Ulaşım:</b> {r.transport}</p><p><Link href={`/rotalar/${r.slug}/`}>Harita ve GPX</Link></p></section>; })}</div>
        <div style={{ position: 'relative' }}><RegionMap w={overview.w} h={overview.h} routes={mapRoutes([a, b])} places={overview.places} label="İki rotanın haritadaki yeri" /></div>
      </div>
    </>
  );
}
