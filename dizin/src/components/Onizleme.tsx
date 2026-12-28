'use client';

import { adlar, setAd, useAd } from './isim';

/** Yalnız önizleme kurulumunda çıkar; menüdeki ismi yerinde denemek için. */
export function Onizleme() {
  const ad = useAd();
  return (
    <div className="onizleme" role="group" aria-label="Önizleme: isim dene">
      <span>İsmi dene</span>
      {adlar.map((a) => <button key={a} type="button" aria-pressed={ad === a} onClick={() => setAd(a)}>{a}</button>)}
    </div>
  );
}
