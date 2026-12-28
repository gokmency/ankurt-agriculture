import Link from 'next/link';
import { JsonLd, PageHead } from '@/components/ui';
import { site } from '@/data/site';
import { updatedOf } from '@/lib/dates';
import { routes } from '@/lib/routes';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { dateTr } from '@/lib/text';

export const metadata = pageMeta({ title: 'Rotaları nasıl ölçüyoruz: kaynaklar ve hesaplar', description: 'Mesafe, süre, zorluk, su ve ay değerlendirmesinin hangi veriden, hangi formülle çıktığı; neyi bilmediğimiz ve hataları nasıl düzelttiğimiz.', path: '/yontem/', languages: { tr: '/yontem/', en: '/en/method/' } });

export default function Page() {
  const done = routes.filter((r) => r.verified).length;
  return (
    <>
      <JsonLd data={graph({ '@type': 'AboutPage', name: 'Yöntem', url: abs('/yontem/'), dateModified: updatedOf('/yontem/'), publisher })} />
      <PageHead title="Rotaları nasıl ölçüyoruz?" lead={`Rotalar bilgisayarda, açık harita verisinden ölçüldü. Sahada yürünüp doğrulanan rota sayısı şu an ${done}.`} crumbs={[{ name: 'Yöntem', path: '/yontem/' }]} />
      <div className="wrap prose stack">
        <h2>Mesafe ve zemin</h2><p>Güzergâhı OpenStreetMap’teki yol ve patika ağından çıkarıyoruz. Likya Yolu ve Aziz Paul Yolu’nda işaretli hattı izliyoruz. Zemin payları da aynı haritadaki yol türlerinden gelir.</p>
        <h2>Yükseklik</h2><p>Çizginin üstünden düzenli aralıklarla yükseklik okuyoruz. Kaynak, yaklaşık 30 metre çözünürlüklü uydu verisi. Dar kanyon ve uçurum kenarlarında gerçek değerden sapabilir.</p>
        <h2>Süre</h2><p>DIN 33466 standardını kullanıyoruz: saatte 4 km yatay, 300 m çıkış, 500 m iniş. Yatay ve dikey süreden uzun olana kısa olanın yarısı eklenir, sonuç yukarı doğru çeyrek saate yuvarlanır. Mola yoktur. Kültür Rotaları Derneği’nin Likya Yolu süreleri bizimkilerden genellikle üçte bir kadar uzundur; taşlı zeminde ve büyük çantayla onlarınkine yakın plan yapın.</p>
        <h2>Zorluk</h2><p>Kilometreye her 100 metre çıkış için 1 puan ekliyoruz. 8 puanın altı kolay, 17’nin altı orta, 27’nin altı zor, üstü çok zor. Kayalık, zincirli ya da buzlu bölüm varsa bir kademe yükseltiyoruz.</p>
        <h2>Hava ve aylar</h2><p>Sıcaklık ve yağış, NASA POWER’ın 2001-2025 verisidir ve rotanın yüksekliğine göre düzeltilir. İki sıcaklık veriyoruz: ayın ortalaması ve o ay 25 yılda görülen en yüksek değer. Temkinli olmak için kararı ikincisine göre veriyoruz: bir ayın 25 yıllık en yükseği 38 dereceyi buluyorsa ya da yüksekte kar bekleniyorsa “önerilmez” olur. Bu bir hava tahmini değildir, çıkmadan önce <a href="https://www.mgm.gov.tr/" rel="noopener">Meteoroloji</a> tahminine bakın.</p>
        <h2>Orman giriş yasağı</h2><p>Yasak aylarını valiliklerin 2026 duyurularından işledik. Antalya’nın istisna listesinde bazı parkurlar vardı; hangi rotanın bütünüyle kapsandığı açık olmadığı için takvimde hepsini yasak dönemi olarak gösteriyoruz. Kararlar her yıl, bazen yıl içinde değişir. <Link href="/rehber/orman-giris-yasagi-antalya/">Güncel durumu nasıl öğreneceğinizi</Link> ayrıca yazdık.</p>
        <h2>Su noktaları</h2><p>Haritaya işlenmiş çeşme, pınar ve kuyuları sayıyoruz. Bunların bir kısmı yazın kurur, bir kısmı içilmez. Haritada görünen suya güvenip boş şişeyle çıkmayın.</p>
        <h2>Yazılar</h2><p>Rehber yazıları resmî kurumlar, akademik yayınlar ve yürüyüş dernekleri okunarak, yapay zekâ yardımıyla derlendi. Kaynaklar her yazının altındadır. Ücret, saat ve yasak gibi değişen bilgilerin yanına baktığımız tarihi yazıyoruz. Gitmediğimiz yere gitmiş gibi yazmıyoruz.</p>
        <h2 id="hatalar">Hatalar</h2><p>Yanlış gördüğünüz bilgiyi <a href={`mailto:${site.email}`}>{site.email}</a> adresine yazın. Rotada farklı bir durumla karşılaştıysanız tarih ve fotoğraf eklemeniz yeter.</p>
        <p className="muted">Son güncelleme: {dateTr(updatedOf('/yontem/'))}. <Link href="/veri/">Verinin tamamını indirin</Link>.</p>
      </div>
    </>
  );
}
