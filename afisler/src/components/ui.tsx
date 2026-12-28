import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Photo } from '@/data/photos';
import { levels, type Level } from '@/lib/walk';
import type { Route } from '@/lib/routes';
import { duration, num } from '@/lib/text';
import { crumbsLd, graph } from '@/lib/seo';

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function Crumbs({ items, home = 'Ana sayfa', homePath = '/' }: { items: { name: string; path: string }[]; home?: string; homePath?: string }) {
  const all = [{ name: home, path: homePath }, ...items];
  return (
    <nav className="crumbs" aria-label={home === 'Home' ? 'Breadcrumb' : 'Sayfa yolu'}>
      <JsonLd data={graph(crumbsLd(all))} />
      <ol>
        {all.map((c, i) => (
          <li key={c.path}>{i < all.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHead({ title, lead, crumbs, children }: { title: string; lead?: ReactNode; crumbs: { name: string; path: string }[]; children?: ReactNode }) {
  return (
    <div className="wrap head">
      <Crumbs items={crumbs} />
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {children}
    </div>
  );
}

export function LevelMark({ level, label }: { level: Level; label?: string }) {
  const n = levels.indexOf(level);
  return (
    <span className="lvl">
      <i aria-hidden="true">{levels.map((l, i) => <span key={l} className={i <= n ? 'f' : ''} />)}</i>
      {label ?? level}
    </span>
  );
}

export type RowData = Pick<Route, 'slug' | 'name' | 'summary' | 'km' | 'minutes' | 'level' | 'up'>;

export function RouteRow({ r, note }: { r: RowData; note?: string }) {
  return (
    <li className="row">
      <span className="row-afis" aria-hidden="true"><picture><source srcSet={`/afis/${r.slug}-540.avif`} type="image/avif" /><img src={`/afis/${r.slug}-540.webp`} alt="" width={540} height={720} loading="lazy" /></picture></span>
      <div>
        <h3><Link href={`/rotalar/${r.slug}/`}>{r.name}</Link></h3>
        <p>{note ?? r.summary}</p>
      </div>
      <div className="row-facts">
        <b>{num(r.km)} km</b>
        <span>{duration(r.minutes)}</span>
        <LevelMark level={r.level} />
      </div>
    </li>
  );
}

export const toRow = ({ slug, name, summary, km, minutes, level, up }: Route): RowData => ({ slug, name, summary, km, minutes, level, up });

export function PhotoFigure({ photo, priority }: { photo: Photo; priority?: boolean }) {
  return (
    <figure className="photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/foto/${photo.file}-1200.webp`} srcSet={`/foto/${photo.file}-640.webp 640w, /foto/${photo.file}-1200.webp 1200w`} sizes="(max-width: 60rem) 100vw, 52rem" width={1200} height={675} alt={photo.alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      <figcaption>
        {photo.alt}. Fotoğraf: <a href={photo.page} rel="noopener">{photo.by}</a>, <a href={photo.licenseUrl} rel="license noopener">{photo.license}</a>
      </figcaption>
    </figure>
  );
}

/** Okurun kendi yapay zekâ asistanında açabileceği soru bağlantıları. Soru görünür ve düzenlenebilir. */
export function AskLinks({ question, url }: { question: string; url: string }) {
  const q = encodeURIComponent(`${question} Şu sayfayı da oku: ${url}`);
  return (
    <div className="ask">
      <a href={`https://chatgpt.com/?q=${q}`} rel="nofollow noopener" target="_blank">ChatGPT’de sor</a>
      <a href={`https://claude.ai/new?q=${q}`} rel="nofollow noopener" target="_blank">Claude’da sor</a>
      <a href={`https://www.perplexity.ai/search?q=${q}`} rel="nofollow noopener" target="_blank">Perplexity’de sor</a>
    </div>
  );
}
