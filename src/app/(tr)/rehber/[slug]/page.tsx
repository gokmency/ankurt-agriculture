import Link from 'next/link';
import { RegionMap } from '@/components/RegionMap';
import { Arazi } from '@/components/Arazi';
import { AskLinks, Crumbs, JsonLd, PhotoFigure, RouteRow, toRow } from '@/components/ui';
import { photoForArticle } from '@/data/photos';
import { site } from '@/data/site';
import { cizgiler } from '@/lib/arazi';
import { articles, categories, getArticle } from '@/lib/articles';
import { guideOf } from '@/lib/guides';
import { getRoute, overview } from '@/lib/routes';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { mapRoutes } from '@/lib/tables';
import { dateTr } from '@/lib/text';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const a = getArticle((await params).slug);
  const en = guideOf(a.slug);
  return pageMeta({ title: a.title, description: a.description, path: `/rehber/${a.slug}/`, image: a.routes[0] ? `/og/${a.routes[0]}.jpg` : undefined, article: a, markdown: `/md/${a.slug}.md`, languages: en ? { tr: `/rehber/${a.slug}/`, en: `/en/guides/${en.slug}/` } : undefined });
}

export default async function Page({ params }: Props) {
  const a = getArticle((await params).slug);
  const url = abs(`/rehber/${a.slug}/`);
  const crumbs = [{ name: 'Rehber', path: '/rehber/' }, { name: a.title, path: `/rehber/${a.slug}/` }];
  const same = articles.filter((x) => x.category === a.category && x.slug !== a.slug && !a.related.includes(x.slug));
  const start = articles.indexOf(a) % Math.max(1, same.length);
  const related = [...a.related.flatMap((s) => articles.filter((x) => x.slug === s)), ...same.slice(start), ...same.slice(0, start)].slice(0, 6);
  const photo = photoForArticle(a.slug, a.routes);
  return (
    <>
      <JsonLd data={graph(
        { '@type': 'Article', '@id': `${url}#yazi`, headline: a.title, description: a.description, abstract: a.answer, url, mainEntityOfPage: url, image: abs(a.routes[0] ? `/og/${a.routes[0]}.jpg` : '/og/ankurt.jpg'), datePublished: a.published, dateModified: a.updated, author: publisher, publisher, inLanguage: 'tr', isAccessibleForFree: true, articleSection: categories[a.category], wordCount: a.words, citation: a.sources.map((s) => ({ '@type': 'CreativeWork', name: s.label, url: s.url })), about: a.routes.map((r) => ({ '@id': `${abs(`/rotalar/${r}/`)}#rota` })), speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.answer'] }, encoding: { '@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: abs(`/md/${a.slug}.md`) } },
        { '@type': 'FAQPage', mainEntity: [{ q: a.question, a: a.answer }, ...a.faq].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      )} />
      <div className="wrap head yazi-bas">
        <Crumbs items={crumbs} />
        <h1 style={{ maxWidth: '20ch' }}>{a.title}</h1>
        <p className="muted" style={{ marginTop: '1rem' }}>{categories[a.category]}. Güncelleme: <time dateTime={a.updated}>{dateTr(a.updated)}</time>. Okuma {a.readMinutes} dakika.</p>
      </div>
      {!photo && a.routes.length > 0 && <figure className="wrap yazi-kapak"><Arazi slug={a.routes[0]} name={getRoute(a.routes[0]).name} line={cizgiler[a.routes[0]]} sizes="100vw" priority /><figcaption>{getRoute(a.routes[0]).name}, üç boyutlu arazi. Yükseklik verisinden çizildi, fotoğraf değildir.</figcaption></figure>}
      <div className="wrap cols">
        <article style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2rem' }}>
          <section className="answer" id="kisa-cevap"><h2>{a.question}</h2><p>{a.answer}</p></section>
          {photo && <PhotoFigure photo={photo} priority />}
          {a.map && <figure id="harita" style={{ position: 'relative', margin: 0 }}><RegionMap w={overview.w} h={overview.h} routes={mapRoutes(a.routes.map(getRoute))} places={overview.places} label={a.map} /><figcaption className="muted"><small>{a.map}</small></figcaption></figure>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: a.html }} />
          <section className="prose stack"><h2 id="kaynaklar">Kaynaklar</h2><ol>{a.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.label}</a></li>)}<li><Link href="/veri/">Ankurt rota verisi</Link>, OpenStreetMap ve NASA POWER’dan hesaplandı</li></ol><p className="muted"><small>Yazı yukarıdaki kaynaklardan yapay zekâ yardımıyla derlendi. Hata görürseniz <a href={`mailto:${site.email}?subject=${encodeURIComponent(`Düzeltme: ${a.title}`)}`}>bildirin</a>. <a href={`/md/${a.slug}.md`}>Düz metin sürümü</a>{guideOf(a.slug) && <>. <a href={`/en/guides/${guideOf(a.slug)!.slug}/`} hrefLang="en">In English</a></>}</small></p></section>
        </article>
        <aside className="side">
          <section className="toc"><h2>Bu yazıda</h2><ul>{a.toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}</ul></section>
          <section className="stack"><h2>Yapay zekâya sorun</h2><AskLinks question={a.question} url={url} /></section>
        </aside>
      </div>
      {a.routes.length > 0 && <section className="wrap section"><h2>Yazıda geçen rotalar</h2><ol className="rows">{a.routes.slice(0, 6).map((s) => <RouteRow key={s} r={toRow(getRoute(s))} />)}</ol></section>}
      <section className="wrap"><h2 style={{ marginBottom: '1rem' }}>Sıradaki sorular</h2><ul className="posts">{related.map((x) => <li key={x.slug}><Link href={`/rehber/${x.slug}/`}>{x.title}</Link><p>{x.description}</p></li>)}</ul></section>
    </>
  );
}
