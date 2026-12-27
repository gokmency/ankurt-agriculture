'use client';

import { useState, useSyncExternalStore } from 'react';
import { duration, months, num } from '@/lib/text';
import { clock, levelOf, sunTimes, walkMinutes, waterLitres } from '@/lib/walk';

export type ToolRoute = { slug: string; name: string; km: number; up: number; down: number; minutes: number; max: number; technical: boolean; center: [number, number]; peaks: number[] };

const never = () => () => {};
/** Bugünün tarihi yalnızca tarayıcıda bilinir; statik sayfada sabit bir gün gösterilir. */
const useToday = () => useSyncExternalStore(never, () => new Date().toLocaleDateString('sv-SE'), () => '2027-01-15');

function Select({ id, routes, value, onChange }: { id: string; routes: ToolRoute[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label htmlFor={id}>Rota</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>{routes.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select>
    </div>
  );
}

export function DepartTool({ routes, initial }: { routes: ToolRoute[]; initial?: string }) {
  const today = useToday();
  const [slug, setSlug] = useState(initial ?? routes[0].slug);
  const [picked, setPicked] = useState('');
  const [rest, setRest] = useState(60);
  const [back, setBack] = useState(false);
  const r = routes.find((x) => x.slug === slug)!;
  const date = picked || today;
  const sun = sunTimes(new Date(`${date}T12:00:00`), r.center[0], r.center[1]);
  const walk = r.minutes + (back ? walkMinutes(r.km, r.down, r.up) : 0);
  const start = Math.floor((sun.set - 60 - walk - rest) / 5) * 5;
  const late = start < sun.rise;
  return (
    <div className="tool stack">
      <div className="finder-grid">
        {!initial && <Select id="cikis-rota" routes={routes} value={slug} onChange={setSlug} />}
        <div className="field"><label htmlFor="cikis-gun">Gün</label><input id="cikis-gun" type="date" value={date} onChange={(e) => setPicked(e.target.value)} /></div>
        <div className="field"><label htmlFor="cikis-mola">Toplam mola: {duration(rest) || 'yok'}</label><input id="cikis-mola" type="range" min={0} max={180} step={15} value={rest} onChange={(e) => setRest(Number(e.target.value))} /></div>
        <div className="field"><span>Dönüş</span><label style={{ fontWeight: 400, display: 'flex', gap: '.6rem' }}><input type="checkbox" style={{ width: '1.4rem', minHeight: '1.4rem' }} checked={back} onChange={(e) => setBack(e.target.checked)} />Aynı yoldan yürüyerek döneceğim</label></div>
      </div>
      <div aria-live="polite" className="stack">
        {late ? (
          <><p className="tool-out">Tek güne sığmıyor</p><p>Bu gün için gün ışığı {duration(Math.floor((sun.set - sun.rise) / 5) * 5)}, planınız {duration(walk + rest)}. Rotayı bölün ya da daha kısa bir rota seçin.</p></>
        ) : (
          <><p className="tool-out">En geç {clock(start)}</p><p>Gün batımı {clock(sun.set)}, yürüyüş {duration(walk)}. Hesap, hava kararmadan bir saat önce bitirmenizi sağlar.</p></>
        )}
      </div>
    </div>
  );
}

export function WaterTool({ routes }: { routes: ToolRoute[] }) {
  const today = useToday();
  const [slug, setSlug] = useState(routes[0].slug);
  const [month, setMonth] = useState('');
  const [people, setPeople] = useState(2);
  const r = routes.find((x) => x.slug === slug)!;
  const m = month === '' ? Number(today.slice(5, 7)) - 1 : Number(month);
  const each = waterLitres(r.minutes, r.peaks[m]);
  return (
    <div className="tool stack">
      <div className="finder-grid">
        <Select id="su-rota" routes={routes} value={slug} onChange={setSlug} />
        <div className="field"><label htmlFor="su-ay">Ay</label><select id="su-ay" value={m} onChange={(e) => setMonth(e.target.value)}>{months.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></div>
        <div className="field"><label htmlFor="su-kisi">Kaç kişi?</label><input id="su-kisi" type="number" min={1} max={20} value={people} onChange={(e) => setPeople(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} /></div>
      </div>
      <div aria-live="polite" className="stack">
        <p className="tool-out">Kişi başı {num(each)} litre</p>
        <p>{people > 1 ? `${people} kişi için toplam ${num(each * people)} litre. ` : ''}Bu ay 25 yılın en yükseği {r.peaks[m]}°, hesap ona göre. Çeşmeler akmıyormuş gibi hesaplanır.</p>
      </div>
    </div>
  );
}

export function TimeTool() {
  const [v, set] = useState({ km: 10, up: 400, down: 400 });
  const min = walkMinutes(v.km, v.up, v.down);
  const field = (k: keyof typeof v, label: string, max: number, step: number, unit: string) => (
    <div className="field"><label htmlFor={`t-${k}`}>{label}: {num(v[k])} {unit}</label><input id={`t-${k}`} type="range" min={k === 'km' ? 1 : 0} max={max} step={step} value={v[k]} onChange={(e) => set({ ...v, [k]: Number(e.target.value) })} /></div>
  );
  return (
    <div className="tool stack">
      <div className="finder-grid">{field('km', 'Mesafe', 35, 0.5, 'km')}{field('up', 'Toplam çıkış', 2000, 50, 'm')}{field('down', 'Toplam iniş', 2000, 50, 'm')}</div>
      <div aria-live="polite" className="stack"><p className="tool-out">{duration(min)}</p><p>Zorluk: {levelOf(v.km, v.up).toLocaleLowerCase('tr')}. Molasız yürüyüş süresidir.</p></div>
    </div>
  );
}

const base = ['Su (aşağıdaki hesaba göre)', 'Telefon, tam şarj ve indirilmiş GPX', 'Tabanı tutan kapalı ayakkabı', 'Yiyecek, bir öğün fazlasıyla', 'Küçük ilk yardım çantası ve kişisel ilaçlar', 'Düdük ve kafa feneri', 'Kimlik, biraz nakit', 'Çöp poşeti'];

export function PackTool() {
  const [f, setF] = useState({ sicak: false, soguk: false, uzun: false, cocuk: false });
  const opts = [['sicak', 'Hava sıcak'], ['soguk', 'Kış ya da yüksek dağ'], ['uzun', 'Tam gün'], ['cocuk', 'Çocuk var']] as const;
  const list = [
    ...base,
    ...(f.sicak ? ['Şapka, güneş kremi, güneş gözlüğü', 'Tuzlu atıştırmalık'] : []),
    ...(f.soguk ? ['Yağmurluk ve rüzgârlık', 'Yedek kuru tişört ve çorap', 'Bere ve eldiven'] : ['Hafif yağmurluk']),
    ...(f.uzun ? ['Taşınabilir şarj', 'Su arıtma tableti ya da filtre', 'Baton'] : []),
    ...(f.cocuk ? ['Yedek kıyafet takımı', 'Sevdiği atıştırmalık', 'Islak mendil'] : []),
  ];
  return (
    <div className="tool stack">
      <div className="chips" role="group" aria-label="Koşullar">{opts.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={f[k]} onClick={() => setF({ ...f, [k]: !f[k] })}>{l}</button>)}</div>
      <ul className="check">{list.map((x) => <li key={x}><label><input type="checkbox" /><span>{x}</span></label></li>)}</ul>
      <button type="button" className="btn plain" onClick={() => window.print()}>Listeyi yazdır</button>
    </div>
  );
}
