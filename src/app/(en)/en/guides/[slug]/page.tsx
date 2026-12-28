import Link from 'next/link';
import { RegionMap } from '@/components/RegionMap';
import { Crumbs, JsonLd } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { levelEn } from '@/lib/en';
import { getGuide, guides } from '@/lib/guides';
import { getRoute, overview } from '@/lib/routes';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { durationEn, numEn } from '@/lib/text';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));
const dateEn = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export async function generateMetadata({ params }: Props) {
  const g = getGuide((await params).slug);
  return pageMeta({ title: g.title, description: g.description, path: `/en/guides/${g.slug}/`, image: `/og/${g.routes[0]}.jpg`, article: g, locale: 'en_GB', index: experiments.english, languages: { tr: `/rehber/${g.tr}/`, en: `/en/guides/${g.slug}/` } });
}

export default async function Page({ params }: Props) {
  const g = getGuide((await params).slug);
  const url = abs(`/en/guides/${g.slug}/`);
  return (
    <>
      <JsonLd data={graph(
        { '@type': 'Article', '@id': `${url}#article`, headline: g.title, description: g.description, abstract: g.answer, url, mainEntityOfPage: url, image: abs(`/og/${g.routes[0]}.jpg`), datePublished: g.published, dateModified: g.updated, author: publisher, publisher, inLanguage: 'en', isAccessibleForFree: true, wordCount: g.words, citation: g.sources.map((s) => ({ '@type': 'CreativeWork', name: s.label, url: s.url })) },
        { '@type': 'FAQPage', mainEntity: [{ q: g.question, a: g.answer }, ...g.faq].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      )} />
      <div className="wrap head"><Crumbs items={[{ name: 'Guides', path: '/en/guides/' }, { name: g.title, path: `/en/guides/${g.slug}/` }]} home="Routes" homePath="/en/" /><h1 style={{ maxWidth: '20ch' }}>{g.title}</h1><p className="muted" style={{ marginTop: '1rem' }}>Updated <time dateTime={g.updated}>{dateEn(g.updated)}</time></p></div>
      <div className="wrap cols">
        <article style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2rem' }}>
          <section className="answer"><h2>{g.question}</h2><p>{g.answer}</p></section>
          {g.map && <figure style={{ position: 'relative', margin: 0 }}><RegionMap w={overview.w} h={overview.h} places={overview.places} label={g.map} seaLabel="Mediterranean" routes={g.routes.map(getRoute).map((r) => ({ slug: r.slug, name: r.en.name, meta: `${numEn(r.km)} km, ${durationEn(r.minutes)}, ${levelEn[r.level].toLowerCase()}`, href: `/en/${r.slug}/`, ...overview.routes[r.slug] }))} /><figcaption className="muted"><small>{g.map}</small></figcaption></figure>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: g.html }} />
          <section className="prose stack"><h2 id="sources">Sources</h2><ol>{g.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.label}</a></li>)}<li><Link href="/en/method/">Ankurt route data</Link>, calculated from OpenStreetMap and NASA POWER</li></ol><p className="muted"><small>Compiled from the sources above with the help of AI. Spotted a mistake? <a href={`mailto:${site.email}?subject=${encodeURIComponent(`Correction: ${g.title}`)}`}>Tell us</a>. <a href={`/rehber/${g.tr}/`} hrefLang="tr">Turkish version</a></small></p></section>
        </article>
        <aside className="side"><section className="toc"><h2>On this page</h2><ul>{g.toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}</ul></section><section><h2>More guides</h2><ul>{guides.filter((x) => x !== g).map((x) => <li key={x.slug}><Link href={`/en/guides/${x.slug}/`}>{x.title}</Link></li>)}</ul></section></aside>
      </div>
    </>
  );
}
