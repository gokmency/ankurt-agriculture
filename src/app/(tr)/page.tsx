import Link from 'next/link';
import { Cumle } from '@/components/Cumle';
import { kesit } from '@/components/Kesit';
import { RegionMap } from '@/components/RegionMap';
import { JsonLd, PhotoFigure } from '@/components/ui';
import { photoFor } from '@/data/photos';
import { experiments, site } from '@/data/site';
import { articles } from '@/lib/articles';
import { getRoute, overview, regions, routes, routesIn } from '@/lib/routes';
import { graph, orgLd, pageMeta, websiteLd } from '@/lib/seo';
import { mapRoutes } from '@/lib/tables';
import { duration, num } from '@/lib/text';

export const metadata = pageMeta({ title: 'Antalya yürüyüş rotaları: harita, süre, zorluk, GPX | Ankurt', description: site.description, path: '/', languages: experiments.english ? { tr: '/', en: '/en/' } : undefined });

const foto = ['tekirova-phaselis', 'aperlai-ucagiz', 'termessos'];
const picks = ['ilk-kez-doga-yuruyusu', 'antalya-doga-yuruyusu-rotalari', 'orman-giris-yasagi-antalya', 'likya-yolu-rehberi', 'antalya-arabasiz-doga-yuruyusu', 'likya-yolu-su-rehberi', 'yanartas-nerede-nasil-gidilir', 'antalya-cocukla-doga-yuruyusu', 'gunubirlik-yuruyus-cantasi'];

export default function Home() {
  const total = Math.round(routes.reduce((s, r) => s + r.km, 0));
  const list = [...routes].sort((a, b) => a.minutes - b.minutes).map((r) => ({ slug: r.slug, name: r.name, km: r.km, minutes: r.minutes, level: r.level, region: r.region, kids: Boolean(r.kids), noCar: Boolean(r.noCar), k: kesit(r) }));
  return (
    <>
      <JsonLd data={graph(orgLd, websiteLd)} />
      <Cumle routes={list}>
        <h1>Antalya yürüyüş rotaları</h1>
        <p className="cumle-alt">{routes.length} rota, {num(total)} kilometre. Haritası, süresi, suyu ve GPX dosyasıyla, ücretsiz.</p>
      </Cumle>

      <section className="wrap foto-sira">
        {foto.map((s) => {
          const p = photoFor(s);
          const r = getRoute(s);
          return p && <div key={s}><PhotoFigure photo={p} /><h3><Link href={`/rotalar/${s}/`}>{r.name}</Link></h3><p>{num(r.km)} km, {duration(r.minutes)}. {r.summary}</p></div>;
        })}
      </section>

      <section className="section"><div className="wrap harita-iki">
        <div>
          <h2>Fethiye’den Köprülü Kanyon’a beş bölge</h2>
          <ul className="signpost">{regions.map((r) => <li key={r.slug}><Link href={`/bolgeler/${r.slug}/`}><span>{r.name}</span><span className="sign">{routesIn(r.slug).length}</span></Link></li>)}</ul>
        </div>
        <div style={{ position: 'relative' }}><RegionMap w={overview.w} h={overview.h} routes={mapRoutes()} places={overview.places} label={`Antalya ve çevresindeki ${routes.length} yürüyüş rotasının haritası`} /></div>
      </div></section>

      <section className="mavi"><div className="wrap">
        <h2>Kaçta çıkmalıyım?</h2>
        <div><p>Rotayı ve günü seçin. Gün batımından bir saat önce bitirmek için en geç kaçta yola çıkacağınızı söyleyelim.</p><Link className="btn" href="/araclar/">Saati hesapla</Link></div>
      </div></section>

      <section className="section"><div className="wrap">
        <div className="dizin-bas">
          <h2>Yola çıkmadan okuyun</h2>
          <p className="muted">Antalya’da 2026’da 1 Mayıs ile 31 Ekim arasında ormana giriş yasaktı, bazı parkurlar istisnaydı. <Link href="/rehber/orman-giris-yasagi-antalya/">Güncel durumu nasıl öğrenirsiniz?</Link></p>
        </div>
        <ul className="posts">
          {picks.flatMap((s) => articles.filter((a) => a.slug === s)).map((a) => <li key={a.slug}><Link href={`/rehber/${a.slug}/`}>{a.title}</Link><p>{a.description}</p></li>)}
        </ul>
        <p style={{ marginTop: '1.5rem' }}><Link href="/rehber/">{articles.length} yazının hepsi</Link></p>
      </div></section>

      <section className="wrap split">
        <h2 style={{ marginBottom: 0 }}>Bu sayılar nereden geliyor?</h2>
        <div className="stack"><p>Rotalar OpenStreetMap üzerinden ölçüldü, yükseklikler uydu verisinden, hava 25 yıllık ortalamalardan alındı. Henüz sahada tek tek yürünüp doğrulanmadılar. Yürüyüp doğruladığımız rotanın sayfasına tarihini yazacağız.</p><p><Link href="/yontem/">Nasıl ölçüyoruz</Link></p></div>
      </section>
    </>
  );
}
