import Link from 'next/link';
import { JsonLd, PageHead } from '@/components/ui';
import { site } from '@/data/site';
import { articles } from '@/lib/articles';
import { updatedOf } from '@/lib/dates';
import { routes } from '@/lib/routes';
import { abs, graph, orgLd, pageMeta, publisher } from '@/lib/seo';
import { dateTr } from '@/lib/text';

const path = '/hakkimizda/';
export const metadata = pageMeta({ title: 'Ankurt hakkında: kim hazırlıyor, nasıl çalışıyor?', description: 'Ankurt, Antalya çevresindeki yürüyüş rotalarını açık veriyle anlatan bağımsız bir rehberdir. Kim hazırlıyor, neye dayanıyor, nasıl ulaşılır?', path, languages: { tr: path, en: '/en/about/' } });

const editorId = `${abs(path)}#sorumlu`;
const editor = {
  '@type': 'Person',
  '@id': editorId,
  name: site.editor.name,
  jobTitle: 'Bilgisayar mühendisi, yazılım geliştirici',
  url: site.editor.url,
  sameAs: [site.editor.profile, 'https://github.com/gokmency'],
  worksFor: { '@type': 'Organization', name: site.owner.name, url: site.owner.url },
};

export default function Page() {
  const walked = routes.filter((r) => r.verified).length;
  return (
    <>
      <JsonLd data={graph({ ...orgLd, founder: { '@id': editorId } }, editor, { '@type': 'AboutPage', '@id': abs(path), url: abs(path), name: 'Ankurt hakkında', inLanguage: 'tr', dateModified: updatedOf(path), about: publisher, publisher })} />
      <PageHead title="Ankurt nedir?" lead="Antalya’da nereye yürüyeceğinizi, ne kadar süreceğini ve yanınıza ne almanız gerektiğini söyleyen bağımsız bir yürüyüş rehberi." crumbs={[{ name: 'Hakkımızda', path }]} />
      <div className="wrap prose stack">
        <p>Sitede Fethiye’den Köprülü Kanyon’a uzanan {routes.length} rotanın ölçüsü, haritası ve GPX dosyası, {articles.length} rehber yazısı ve hepsinin arkasındaki açık veri var. Üyelik istemez, ücretsizdir.</p>
        <h2 id="kim">Kim hazırlıyor?</h2>
        <p>Ankurt’tan <a href={site.editor.url} rel="noopener">{site.editor.name}</a> sorumlu. Bilgisayar mühendisi, yazılım geliştiriyor ve Antalya’daki <a href={site.owner.url} rel="noopener">Grainz Digital</a>’in kurucusu. Rotaları ölçen programı, haritaları ve siteyi bu ekip yapıyor. Ankurt da Grainz Digital’in kendi projesi.</p>
        <p>Dağ rehberi, tur şirketi ya da resmî kurum değiliz. Tur satmıyor, rehberlik yapmıyoruz.</p>
        <h2 id="nasil">Bilgiler nereden geliyor?</h2>
        <p>Mesafe ve zemin OpenStreetMap’ten, yükseklik uydu verisinden, hava 25 yıllık NASA verisinden hesaplanıyor. Yazılar resmî kurumların, yürüyüş derneklerinin ve akademik yayınların okunmasıyla, yapay zekâ yardımıyla derleniyor. Her yazının altında kaynakları duruyor.</p>
        <p>{walked === 0 ? 'Rotaların hiçbiri henüz sahada yürünüp doğrulanmadı.' : `Sahada yürünüp doğrulanan rota sayısı ${walked}.`} Yürünen rotanın sayfasına tarihini ve yürüyenin adını yazacağız. Formülleri ve sınırlarını <Link href="/yontem/">yöntem sayfasında</Link> açıkladık, <Link href="/veri/">verinin tamamını</Link> indirebilirsiniz.</p>
        <h2 id="alan-adi">Bu adres eskiden başka bir site miydi?</h2>
        <p>Evet. ankurt.com, Aralık 2026’ya kadar tarım makineleri üreten bir firmanın sitesiydi. Artık değil. Bugünkü Ankurt yalnızca yürüyüş rotalarını anlatır, o firmanın ürünlerini satmaz ve firma adına bilgi vermez. İnternetteki eski kayıtlarda bu adresi firmanın sitesi olarak görürseniz bilgi eskimiştir.</p>
        <h2 id="gelir">Para kazanıyor mu?</h2>
        <p>Şu anda reklam, ücretli bağlantı ya da ortaklık komisyonu yok. Bir gün olursa ilgili yerde açıkça yazacağız.</p>
        <h2 id="duzeltme">Hatayı nasıl düzeltiyoruz?</h2>
        <p>Rotada farklı bir durum gördüyseniz tarihini ve mümkünse fotoğrafını gönderin. Doğruladığımız düzeltmeyi sayfaya işliyor, güncelleme tarihini değiştiriyoruz.</p>
        <h2 id="iletisim">Bize ulaşın</h2>
        <p>Düzeltme, fotoğraf ya da iş birliği için <a href={`mailto:${site.email}`}>{site.email}</a> adresine yazın veya <a href={`https://wa.me/${site.whatsapp}`} rel="noopener">WhatsApp’tan</a> mesaj gönderin. Yerel işletmeler ve gezi yazıları için kardeş sitemiz <a href="https://varsakrehberi.com" rel="noopener">Varsak Rehberi</a>’ne de bakabilirsiniz.</p>
        <p><b>Acil durumda bize değil, 112’ye ulaşın.</b></p>
        <p className="muted">Son güncelleme: {dateTr(updatedOf(path))}.</p>
      </div>
    </>
  );
}
