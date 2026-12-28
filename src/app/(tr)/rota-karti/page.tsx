import Link from 'next/link';
import { CopyBox } from '@/components/CopyBox';
import { PageHead } from '@/components/ui';
import { site } from '@/data/site';
import { regions, routes, type Route } from '@/lib/routes';
import { abs, pageMeta } from '@/lib/seo';
import { duration, num } from '@/lib/text';

const path = '/rota-karti/';
export const metadata = pageMeta({ title: 'Rota kartını sitenize ekleyin: ücretsiz harita kodu', description: 'Pansiyon, otel, kulüp ya da blog sitenize Likya Yolu ve Antalya rotalarının haritalı kartını ekleyin. Kodu kopyalayın, sayfanıza yapıştırın. Üyelik yok.', path });

const code = (r: Route) => `<iframe src="${abs(`/embed/${r.slug}/`)}" title="${r.name} yürüyüş rotası" width="100%" height="430" style="border:0;max-width:640px" loading="lazy"></iframe>`;

export default function Page() {
  return (
    <>
      <PageHead title="Rota kartını sitenize ekleyin" lead="Misafirleriniz kapınızın önünden geçen rotayı kendi sitenizde görsün: harita, mesafe, süre ve çıkış." crumbs={[{ name: 'İşletmeler', path: '/isletmeler/' }, { name: 'Rota kartı', path }]} />
      <div className="wrap prose stack">
        <h2>Kart nasıl görünüyor?</h2>
        <iframe src="/embed/kas-limanagzi/" title="Kaş, Limanağzı yürüyüş rotası örneği" width="100%" height="430" style={{ border: 0, maxWidth: 640 }} loading="lazy" />
        <h2>Nasıl eklenir?</h2>
        <ol>
          <li>Aşağıdan rotanızı açıp kodu kopyalayın.</li>
          <li>Sitenizin düzenleme ekranında “HTML”, “özel kod” ya da “embed” adlı bölümü ekleyin. WordPress’te bunun adı “Özel HTML” bloğudur.</li>
          <li>Kodu yapıştırıp kaydedin. Kart telefonda ekrana göre daralır.</li>
        </ol>
        <h2>Kodunuz</h2>
        {regions.map((g) => {
          const list = routes.filter((r) => r.region === g.slug);
          return list.length > 0 && <section key={g.slug} className="stack"><h3>{g.name}</h3>{list.map((r) => <details key={r.slug}><summary>{r.name} ({num(r.km)} km, {duration(r.minutes)})</summary><CopyBox id={`kart-${r.slug}`} label="Kart kodu" value={code(r)} rows={4} /></details>)}</section>;
        })}
        <h2>Merak edilenler</h2>
        <h3>Ücretli mi?</h3><p>Hayır. Üyelik, reklam ya da süre sınırı yok. Ticari sitelerde de kullanabilirsiniz.</p>
        <h3>Ankurt’a bağlantı vermem gerekiyor mu?</h3><p>Hayır. Yalnız kartın içindeki harita kaynağı yazısını kapatmayın, onu OpenStreetMap lisansı istiyor. Kartın dışına ayrıca bağlantı eklemek size kalmış.</p>
        <h3>Rota değişirse kart güncellenir mi?</h3><p>Evet. Kart sayfadan okunur, biz ölçüyü düzelttiğimizde sizin sitenizde de değişir.</p>
        <h3>Bilgiler doğru mu?</h3><p>Rotalar harita verisinden ölçüldü ve sahada doğrulanmadı. Kapınızın önündeki yolu en iyi siz bilirsiniz; yanlış gördüğünüz yeri <a href={`mailto:${site.email}?subject=${encodeURIComponent('Rota kartı düzeltmesi')}`}>{site.email}</a> adresine yazın. Hesapların ayrıntısı <Link href="/yontem/">yöntem sayfasında</Link>.</p>
        <h3>Rotam listede yok, ne yapabilirim?</h3><p>Başlangıç ve bitiş noktasını yazın. Yol haritada işliyse ölçüp ekleyebiliriz.</p>
      </div>
    </>
  );
}
