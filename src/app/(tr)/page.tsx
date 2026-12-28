import Link from 'next/link';
import { RegionMap } from '@/components/RegionMap';
import { JsonLd, RouteRow, toRow } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { articles } from '@/lib/articles';
import { getRoute, overview, regions, routes, routesIn } from '@/lib/routes';
import { graph, orgLd, pageMeta, websiteLd } from '@/lib/seo';
import { mapRoutes } from '@/lib/tables';
import { num } from '@/lib/text';

export const metadata = pageMeta({ title: 'Antalya yürüyüş rotaları: harita, süre, zorluk, GPX | Ankurt', description: site.description, path: '/', languages: experiments.english ? { tr: '/', en: '/en/' } : undefined });

const first = ['tekirova-phaselis', 'kayakoy-oludeniz', 'termessos', 'delikkemer-kalkan'];
const picks = ['ilk-kez-doga-yuruyusu', 'antalya-doga-yuruyusu-rotalari', 'orman-giris-yasagi-antalya', 'likya-yolu-rehberi', 'antalya-arabasiz-doga-yuruyusu', 'likya-yolu-su-rehberi', 'yanartas-nerede-nasil-gidilir', 'antalya-cocukla-doga-yuruyusu', 'gunubirlik-yuruyus-cantasi'];

export default function Home() {
  const total = Math.round(routes.reduce((s, r) => s + r.km, 0));
  return (
    <>
      <JsonLd data={graph(orgLd, websiteLd)} />
      <section className="hero">
        <div className="hero-map">
          <RegionMap w={overview.w} h={overview.h} routes={mapRoutes()} places={overview.places} label="Antalya ve çevresindeki 19 yürüyüş rotasının haritası" />
          <div className="hero-copy">
            <h1>Antalya yürüyüş rotaları</h1>
            <p>{routes.length} rota, {num(total)} kilometre. Kırmızı çizgilerden birine dokunun ya da ne kadar vaktiniz olduğunu söyleyin.</p>
            <div className="btns">
              <Link className="btn" href="/rotalar/">Rota bul</Link>
              <Link className="btn plain" href="/rotalar/?sure=kisa">2 saatim var</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section"><div className="wrap">
        <h2>İlk kez çıkacaklar için</h2>
        <ol className="rows">{first.map((s) => <RouteRow key={s} r={toRow(getRoute(s))} />)}</ol>
        <p style={{ marginTop: '1.25rem' }}><Link href="/rotalar/">{routes.length} rotanın hepsi</Link></p>
      </div></section>

      <section className="section"><div className="wrap split">
        <div className="stack">
          <h2>Bölge seçin</h2>
          <p className="lead">Rotalar Fethiye’den Köprülü Kanyon’a uzanıyor. Her bölgenin havası, ulaşımı ve kuralları farklı.</p>
          <p className="muted">Antalya’da 2026’da 1 Mayıs ile 31 Ekim arasında ormana giriş yasaktı, bazı parkurlar istisnaydı. Yola çıkmadan önce <Link href="/rehber/orman-giris-yasagi-antalya/">güncel durumu nasıl öğreneceğinize</Link> bakın.</p>
        </div>
        <ul className="signpost">
          {regions.map((r) => <li key={r.slug}><Link className="sign" href={`/bolgeler/${r.slug}/`}><span>{r.name}</span><span>{routesIn(r.slug).length}</span></Link></li>)}
        </ul>
      </div></section>

      <section className="section"><div className="wrap">
        <h2>Yola çıkmadan okuyun</h2>
        <ul className="posts">
          {picks.flatMap((s) => articles.filter((a) => a.slug === s)).map((a) => <li key={a.slug}><Link href={`/rehber/${a.slug}/`}>{a.title}</Link><p>{a.description}</p></li>)}
        </ul>
        <p style={{ marginTop: '1rem' }}><Link href="/rehber/">{articles.length} yazının hepsi</Link></p>
      </div></section>

      <section className="section"><div className="wrap split">
        <div className="stack"><h2>Kaçta çıkmalıyım?</h2><p className="lead">Rotayı ve günü seçin, gün batımından bir saat önce bitirmek için en geç kaçta yola çıkmanız gerektiğini hesaplayalım.</p><div className="btns"><Link className="btn" href="/araclar/">Saati hesapla</Link></div></div>
        <div className="note stack"><h3>Bu sayılar nereden geliyor?</h3><p>Rotalar OpenStreetMap üzerinden ölçüldü, yükseklikler uydu verisinden, hava 25 yıllık ortalamalardan alındı. Henüz sahada tek tek yürünüp doğrulanmadılar. Yürüyüp doğruladığımız rotanın sayfasına tarihini yazacağız.</p><p><Link href="/yontem/">Nasıl ölçüyoruz</Link></p></div>
      </div></section>
    </>
  );
}
