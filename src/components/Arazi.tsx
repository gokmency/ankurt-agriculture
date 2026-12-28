import type { Cizgi } from '@/lib/arazi';

export const araziSrc = (slug: string, w: number, ext = 'avif') => `/arazi/${slug}-${w}.${ext}`;

/** Rotanın üç boyutlu arazisi. Çizgi ayrı durur, bu yüzden her boyutta keskindir. */
export function Arazi({ slug, name, line, sizes, priority, animate, ust, className = '' }: { slug: string; name: string; line: Cizgi; sizes: string; priority?: boolean; animate?: boolean; ust?: boolean; className?: string }) {
  return (
    <div className={`arazi ${animate ? 'canli' : ''} ${className}`}>
      <picture>
        <source type="image/avif" srcSet={`${araziSrc(slug, 480)} 480w, ${araziSrc(slug, 960)} 960w, ${araziSrc(slug, 1600)} 1600w`} sizes={sizes} />
        { }
        <img src={araziSrc(slug, 960, 'webp')} width={1600} height={1000} alt={`${name} rotasının üç boyutlu arazisi`} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />
      </picture>
      <svg viewBox={`0 0 ${line.w} ${line.h}`} preserveAspectRatio={ust ? 'xMidYMin slice' : 'xMidYMid slice'} aria-hidden="true">
        {line.off && <path className="a-off" d={line.off} />}
        <path className="a-halo" d={line.on} />
        <path className="a-line" d={line.on} pathLength={100} />
      </svg>
    </div>
  );
}
