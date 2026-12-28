import Link from 'next/link';
import { Pano } from '@/components/Afis';
import { JsonLd } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { articles } from '@/lib/articles';
import { regions, routes, routesIn } from '@/lib/routes';
import { graph, orgLd, pageMeta, websiteLd } from '@/lib/seo';
import { num } from '@/lib/text';

export const metadata = pageMeta({ title: 'Antalya yürüyüş rotaları: harita, süre, zorluk, GPX | Ankurt', description: site.description, path: '/', languages: experiments.english ? { tr: '/', en: '/en/' } : undefined });

const order = ['kas-kekova', 'olympos-cirali-adrasan', 'fethiye-oludeniz', 'antalya-kuzeyi', 'kemer-tahtali'];
const sor = [['?sure=kisa', '2 saatim var'], ['?ozel=arabasiz', 'Arabam yok'], ['?ozel=cocuk', 'Çocukla geliyorum'], ['?ozel=deniz', 'Denizi göreyim'], ['?ozel=antik', 'Antik kentten geçsin'], ['?sure=tam', 'Bütün gün yürürüm']] as const;
const picks = ['ilk-kez-doga-yuruyusu', 'antalya-doga-yuruyusu-rotalari', 'orman-giris-yasagi-antalya', 'likya-yolu-rehberi', 'antalya-arabasiz-doga-yuruyusu', 'likya-yolu-su-rehberi', 'yanartas-nerede-nasil-gidilir', 'antalya-cocukla-doga-yuruyusu', 'gunubirlik-yuruyus-cantasi'];

export default function Home() {
  const total = Math.round(routes.reduce((s, r) => s + r.km, 0));
  return (
    <>
      <JsonLd data={graph(orgLd, websiteLd)} />
      <section className="acilis">
        <i className="acilis-gunes" aria-hidden="true" />
        <h1>Antalya yürüyüş rotaları</h1>
        <picture>
          <source media="(max-width: 47.99rem)" srcSet="/afis/on-m.avif" type="image/avif" />
          <source srcSet="/afis/on-d.avif" type="image/avif" />
          <img src="/afis/on-d.webp" alt="Tahtalı Dağı ve arkasında deniz, düz renklerle çizilmiş" width={2240} height={1260} fetchPriority="high" />
        </picture>
      </section>

      <section className="sor"><div className="wrap">
        <p>{routes.length} rota, {num(total)} kilometre. Haritası, süresi, suyu ve GPX dosyasıyla, ücretsiz. Nereden başlayalım?</p>
        <ul>{sor.map(([q, l]) => <li key={q}><Link href={`/rotalar/${q}`}>{l}</Link></li>)}</ul>
      </div></section>

      {order.flatMap((s) => regions.filter((r) => r.slug === s)).map((r) => (
        <section key={r.slug} className="bant" data-bolge={r.slug}>
          <div className="bant-bas">
            <h2><Link href={`/bolgeler/${r.slug}/`}>{r.name}</Link></h2>
            <p>{r.text}</p>
          </div>
          <Pano list={routesIn(r.slug)} />
        </section>
      ))}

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

      <section className="saat"><div className="wrap">
        <h2>Kaçta çıkmalıyım?</h2>
        <div><p>Rotayı ve günü seçin. Gün batımından bir saat önce bitirmek için en geç kaçta yola çıkacağınızı söyleyelim.</p><Link className="btn" href="/araclar/">Saati hesapla</Link></div>
      </div></section>

      <section className="section"><div className="wrap split">
        <h2 style={{ marginBottom: 0 }}>Bu sayılar nereden geliyor?</h2>
        <div className="stack"><p>Rotalar OpenStreetMap üzerinden ölçüldü, yükseklikler uydu verisinden, hava 25 yıllık ortalamalardan alındı. Afişler de fotoğraf değil, aynı yükseklik verisinden çizildi. Rotalar henüz sahada tek tek yürünüp doğrulanmadı. Yürüyüp doğruladığımız rotanın sayfasına tarihini yazacağız.</p><p><Link href="/yontem/">Nasıl ölçüyoruz</Link></p></div>
      </div></section>
    </>
  );
}
