import Link from 'next/link';
import { CopyBox } from '@/components/CopyBox';
import { JsonLd, PageHead } from '@/components/ui';
import { updatedOf } from '@/lib/dates';
import { findings, getFinding } from '@/lib/findings';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { dateTr } from '@/lib/text';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => findings.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const f = getFinding((await params).slug);
  return pageMeta({ title: f.title, description: f.description, path: `/bulgular/${f.slug}/` });
}

export default async function Page({ params }: Props) {
  const f = getFinding((await params).slug);
  const path = `/bulgular/${f.slug}/`;
  const updated = updatedOf(path);
  return (
    <>
      <JsonLd data={graph(
        { '@type': 'Article', '@id': `${abs(path)}#article`, headline: f.title, description: f.description, abstract: f.answer, url: abs(path), mainEntityOfPage: abs(path), datePublished: '2026-12-29', dateModified: updated, author: publisher, publisher, inLanguage: 'tr', isAccessibleForFree: true, isBasedOn: { '@id': `${abs('/veri/')}#veri` } },
        { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } }] },
      )} />
      <PageHead title={f.title} lead={<>Güncelleme <time dateTime={updated}>{dateTr(updated)}</time></>} crumbs={[{ name: 'Bulgular', path: '/bulgular/' }, { name: f.title, path }]} />
      <div className="wrap"><section className="answer" style={{ marginBottom: '1.5rem' }}><h2>{f.question}</h2><p>{f.answer}</p></section></div>
      <div className="wrap prose stack">
        <h2>{f.caption}</h2>
        <div className="table-wrap" role="region" aria-label={f.caption} tabIndex={0}><table><thead><tr>{f.head.map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{f.rows.map((row, i) => <tr key={i}>{row.map((c, j) => <td key={j}>{typeof c === 'string' ? c : <Link href={c.href}>{c.text}</Link>}</td>)}</tr>)}</tbody></table></div>
        {f.notes.map((n) => <p key={n}>{n}</p>)}
        <h2>Nasıl hesapladık?</h2><p>{f.how} Ham veriyi <Link href="/veri/">veri sayfasından</Link> indirebilirsiniz.</p>
        <h2>Bu sonuç neyi göstermez?</h2><ul>{f.limits.map((l) => <li key={l}>{l}</li>)}<li>Rotalar harita verisinden ölçüldü, sahada doğrulanmadı.</li></ul>
        <CopyBox id="atif" label="Kaynak göstermek için" value={`Ankurt (${updated.slice(0, 4)}). ${f.title} ${abs(path)}`} rows={2} />
        <h2>Devamı</h2><ul>{f.related.map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}{findings.filter((x) => x !== f).map((x) => <li key={x.slug}><Link href={`/bulgular/${x.slug}/`}>{x.title}</Link></li>)}</ul>
      </div>
    </>
  );
}
