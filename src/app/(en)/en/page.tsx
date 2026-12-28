import Link from 'next/link';
import { RegionMap } from '@/components/RegionMap';
import { JsonLd, LevelMark } from '@/components/ui';
import { experiments } from '@/data/site';
import { levelEn } from '@/lib/en';
import { guides } from '@/lib/guides';
import { overview, regions, routes, routesIn } from '@/lib/routes';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { durationEn, numEn } from '@/lib/text';

export const metadata = pageMeta({ title: 'Hiking near Antalya: 19 routes with maps and GPX', description: 'Walking routes around Antalya, Kaş, Kemer and Fethiye, including Lycian Way day hikes: distance, time, difficulty, water, monthly weather and free GPX.', path: '/en/', locale: 'en_GB', index: experiments.english, languages: { tr: '/', en: '/en/' } });

export default function Page() {
  return (
    <>
      <JsonLd data={graph({ '@type': 'CollectionPage', '@id': abs('/en/'), url: abs('/en/'), name: 'Walking routes around Antalya', inLanguage: 'en', publisher, mainEntity: { '@type': 'ItemList', numberOfItems: routes.length, itemListElement: routes.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.en.name, url: abs(`/en/${r.slug}/`) })) } })} />
      <div className="wrap head"><h1>Walking routes around Antalya</h1><p className="lead" style={{ marginTop: '1rem' }}>{routes.length} routes measured from open map data, from Fethiye to Köprülü Canyon. None has been checked on foot yet, so use them for planning and follow the marks on the ground.</p></div>
      <div className="wrap"><div style={{ position: 'relative' }}><RegionMap w={overview.w} h={overview.h} places={overview.places} label="Map of walking routes around Antalya" seaLabel="Mediterranean" routes={routes.map((r) => ({ slug: r.slug, name: r.en.name, meta: `${numEn(r.km)} km, ${durationEn(r.minutes)}, ${levelEn[r.level].toLowerCase()}`, href: `/en/${r.slug}/`, ...overview.routes[r.slug] }))} /></div>
        <p className="note" style={{ marginTop: '1.5rem' }}>Entering forests in Antalya province was banned from 1 May to 31 October 2026 because of fire risk, with exceptions for some trails. Local authorities renew these decisions every year. <Link href="/en/guides/antalya-forest-ban/">How to check before you go</Link></p>
        <section className="section"><h2 style={{ marginBottom: '1rem' }}>Before you plan</h2><ul className="posts">{guides.map((g) => <li key={g.slug}><Link href={`/en/guides/${g.slug}/`}>{g.title}</Link><p>{g.description}</p></li>)}</ul></section>
        {regions.map((g) => <section key={g.slug} className="section"><h2 style={{ marginBottom: '1rem' }}>{g.en}</h2><ol className="rows">{routesIn(g.slug).map((r) => <li className="row" key={r.slug}><span className="sign">{numEn(r.km)} km</span><div><h3><Link href={`/en/${r.slug}/`}>{r.en.name}</Link></h3><p>{r.en.summary}</p></div><div className="row-facts"><b>{durationEn(r.minutes)}</b><LevelMark level={r.level} label={levelEn[r.level]} /></div></li>)}</ol></section>)}
      </div>
    </>
  );
}
