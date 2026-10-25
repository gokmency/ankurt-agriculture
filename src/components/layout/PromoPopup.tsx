'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';

const href = 'https://www.instagram.com/grainzdigital/';
const small = '/images/promo/grainz-kampanya-720.webp';
const large = '/images/promo/grainz-kampanya-1280.webp';

// Opens on every page entry (full load and in-app navigation) once the image is decoded.
export function PromoPopup() {
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.srcset = `${small} 720w, ${large} 1280w`;
    img.sizes = '(max-width: 640px) 92vw, 960px';
    img.src = large;
    img.decode().catch(() => {}).finally(() => { if (!cancelled) setOpenFor(pathname); });
    return () => { cancelled = true; };
  }, [pathname]);

  if (openFor !== pathname) return null;
  return <PromoDialog onClosed={() => setOpenFor(null)} />;
}

function PromoDialog({ onClosed }: { onClosed: () => void }) {
  const [shown, setShown] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);

  function close() {
    setShown(false);
    closing.current = setTimeout(onClosed, 250);
  }

  useEffect(() => {
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => { setShown(true); closeRef.current?.focus({ preventScroll: true }); });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      else if (event.key === 'Tab') { event.preventDefault(); closeRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(closing.current);
      document.removeEventListener('keydown', onKey);
      root.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Grainz Digital kampanya: ilk yıl domain ve hosting 15.000 TL"
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      className={`fixed inset-0 z-[70] grid place-items-center bg-[#050805]/75 p-3 transition-opacity duration-300 motion-reduce:transition-none sm:p-4 ${shown ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className={`relative w-[min(100%,960px,calc((100dvh-2rem)*1.7768))] overflow-hidden rounded-xl bg-[#0a0a0a] shadow-2xl transition-transform duration-300 motion-reduce:transition-none ${shown ? 'translate-y-0 scale-100' : 'translate-y-3 scale-[.98]'}`}>
        <a href={href} target="_blank" rel="noopener" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={large}
            srcSet={`${small} 720w, ${large} 1280w`}
            sizes="(max-width: 640px) 92vw, 960px"
            width={1280}
            height={720}
            alt="Grainz Digital: Dijitalde daha fazlası. Web tasarım ve geliştirme, SEO, Google Ads, Meta Ads. İlk yıl domain ve hosting 15.000 TL'den başlayan fiyatlarla."
            className="block h-auto w-full"
            style={{ aspectRatio: '1672 / 941' }}
          />
        </a>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Kapat"
          className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-full border border-white/30 bg-[#0a0a0a]/65 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-[#0a0a0a]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-2.5 sm:top-2.5"
        >
          <X className="size-[18px]" strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
