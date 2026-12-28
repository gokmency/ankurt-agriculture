import Link from 'next/link';
import { Isik } from '@/components/Isik';
import { RegionMap } from '@/components/RegionMap';
import { RotaSahnesi } from '@/components/RotaSahnesi';
import { JsonLd } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { cizgiler, sahne } from '@/lib/arazi';
import { articles } from '@/lib/articles';
import { overview, regions, routes, routesIn, type Route } from '@/lib/routes';
import { graph, orgLd, pageMeta, websiteLd } from '@/lib/seo';
import { mapRoutes } from '@/lib/tables';
import { duration, num } from '@/lib/text';

export const metadata = pageMeta({ title: 'Antalya yürüyüş rotaları: harita, süre, zorluk, GPX | Ankurt', description: site.description, path: '/', languages: experiments.english ? { tr: '/', en: '/en/' } : undefined });

const first = ['tekirova-phaselis', 'kayakoy-oludeniz', 'termessos', 'delikkemer-kalkan'];
const picks = ['ilk-kez-doga-yuruyusu', 'antalya-doga-yuruyusu-rotalari', 'orman-giris-yasagi-antalya', 'likya-yolu-rehberi', 'antalya-arabasiz-doga-yuruyusu', 'likya-yolu-su-rehberi', 'yanartas-nerede-nasil-gidilir', 'antalya-cocukla-doga-yuruyusu', 'gunubirlik-yuruyus-cantasi'];

const profil = (r: Route) => {
  const p = r.profile.filter((_, i) => i % 4 === 0 || i === r.profile.length - 1);
  const y = (e: number) => 60 - ((e - r.min) / Math.max(250, r.max - r.min)) * 54;
  return `M0 64${p.map(([km, e]) => `L${((km / r.km) * 300).toFixed(0)} ${y(e).toFixed(0)}`).join('')}L300 64Z`;
};

export default function Home() {
  const total = Math.round(routes.reduce((s, r) => s + r.km, 0));
  const etiket = Object.fromEntries(routes.map((r) => [r.slug, { slug: r.slug, name: r.name, meta: `${num(r.km)} km, ${duration(r.minutes)}` }]));
  return (
    <>
      <JsonLd data={graph(orgLd, websiteLd)} />
      <Isik sahne={sahne} etiket={etiket}>
        <h1>Antalya yürüyüş rotaları</h1>
        <p>{routes.length} rota, {num(total)} kilometre. Haritası, süresi, suyu ve GPX dosyasıyla, ücretsiz.</p>
        <div className="btns">
          <Link className="btn" href="/rotalar/">Rota bul</Link>
          <Link className="btn plain" href="/rotalar/?sure=kisa">2 saatim var</Link>
        </div>
      </Isik>

      <section className="section"><div className="wrap">
        <div className="bolum-bas">
          <h2>Yürümeden önce yukarıdan bakın</h2>
          <p className="muted">Bunlar fotoğraf değil. Araziyi yükseklik verisinden çizdik, kırmızı çizgi rotanın kendisi.</p>
        </div>
        <RotaSahnesi first={first[0]} routes={routes.map((r) => ({ slug: r.slug, name: r.name, summary: r.summary, km: r.km, up: r.up, minutes: r.minutes, level: r.level, easy: first.includes(r.slug), line: cizgiler[r.slug], prof: profil(r) }))} />
      </div></section>

      <section className="bolge">
        <div className="bolge-harita"><RegionMap w={overview.w} h={overview.h} routes={mapRoutes()} places={overview.places} label={`Antalya ve çevresindeki ${routes.length} yürüyüş rotasının haritası`} /></div>
        <div className="bolge-liste">
          <h2>Fethiye’den Köprülü Kanyon’a beş bölge</h2>
          <ul>{regions.map((r) => <li key={r.slug}><Link href={`/bolgeler/${r.slug}/`}><span>{r.name}</span><span>{routesIn(r.slug).length} rota</span></Link></li>)}</ul>
        </div>
      </section>

      <section className="section"><div className="wrap">
        <div className="bolum-bas">
          <h2>Yola çıkmadan okuyun</h2>
          <p className="muted">Antalya’da 2026’da 1 Mayıs ile 31 Ekim arasında ormana giriş yasaktı, bazı parkurlar istisnaydı. <Link href="/rehber/orman-giris-yasagi-antalya/">Güncel durumu nasıl öğrenirsiniz?</Link></p>
        </div>
        <ul className="posts">
          {picks.flatMap((s) => articles.filter((a) => a.slug === s)).map((a) => <li key={a.slug}><Link href={`/rehber/${a.slug}/`}>{a.title}</Link><p>{a.description}</p></li>)}
        </ul>
        <p style={{ marginTop: '1.5rem' }}><Link href="/rehber/">{articles.length} yazının hepsi</Link></p>
      </div></section>

      <section className="aksam">
        <picture>
          <source media="(max-width: 47.99rem)" srcSet="/arazi/isik-m-1135.avif" type="image/avif" />
          <source srcSet="/arazi/isik-d-1135.avif" type="image/avif" />
          { }
          <img src="/arazi/isik-d-1135.webp" alt="Güneş Beydağları’nın arkasına inerken Kemer kıyısı" width={2000} height={1125} loading="lazy" />
        </picture>
        <div className="wrap">
          <h2>Kaçta çıkmalıyım?</h2>
          <p>Rotayı ve günü seçin. Gün batımından bir saat önce bitirmek için en geç kaçta yola çıkacağınızı söyleyelim.</p>
          <div className="btns"><Link className="btn" href="/araclar/">Saati hesapla</Link></div>
        </div>
      </section>

      <section className="section"><div className="wrap split">
        <h2 style={{ marginBottom: 0 }}>Bu sayılar nereden geliyor?</h2>
        <div className="stack"><p>Rotalar OpenStreetMap üzerinden ölçüldü, yükseklikler uydu verisinden, hava 25 yıllık ortalamalardan alındı. Henüz sahada tek tek yürünüp doğrulanmadılar. Yürüyüp doğruladığımız rotanın sayfasına tarihini yazacağız.</p><p><Link href="/yontem/">Nasıl ölçüyoruz</Link></p></div>
      </div></section>
    </>
  );
}
