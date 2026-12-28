import Link from 'next/link';
import type { Route } from '@/lib/routes';
import { duration, num } from '@/lib/text';

/** Rotanın afişi: yükseklik verisinden, bölgesinin renkleriyle basılır (scripts/arazi/mk-posters.mjs). */
export function Afis({ slug, name, sizes, priority, alt }: { slug: string; name: string; sizes: string; priority?: boolean; alt?: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`/afis/${slug}-540.avif 540w, /afis/${slug}-1080.avif 1080w`} sizes={sizes} />
      <img src={`/afis/${slug}-540.webp`} width={1080} height={1440} alt={alt ?? `${name} rotasının geçtiği arazinin çizimi`} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
    </picture>
  );
}

/** Bir bölgenin rotaları yan yana, tek bir geniş afiş gibi durur. */
export function Pano({ list }: { list: Route[] }) {
  return (
    <ol className="pano" style={{ '--n': list.length } as React.CSSProperties}>
      {list.map((r) => (
        <li key={r.slug}>
          <Link href={`/rotalar/${r.slug}/`}>
            <span className="pano-ad">{r.name}</span>
            <span className="pano-olcu">{num(r.km)} km, {duration(r.minutes)}</span>
            <Afis slug={r.slug} name={r.name} sizes="(max-width: 52rem) 68vw, 34vw" alt="" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
