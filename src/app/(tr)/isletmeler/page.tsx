import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { CopyBox } from '@/components/CopyBox';
import { site } from '@/data/site';
import { routes } from '@/lib/routes';
import { abs, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Rota üstündeki pansiyon, kamp ve rehberler için', description: 'Likya Yolu ve Antalya rotaları üzerindeki işletmeler bilgilerini ücretsiz düzelttirebilir, rota kartını kendi sitesine ekleyebilir.', path: '/isletmeler/' });

export default function Page() {
  const mail = `mailto:${site.email}?subject=${encodeURIComponent('Rota üstündeki işletmem')}&body=${encodeURIComponent('İşletme adı:\nKöy ya da mahalle:\nWeb sitesi:\nTelefon:\nAçık olduğunuz aylar:\n')}`;
  return (
    <>
      <PageHead title="İşletmeniz rotanın üstünde mi?" lead="Pansiyon, kamp alanı, market ya da rehberseniz bilgilerinizi ücretsiz ekler ya da düzeltiriz." crumbs={[{ name: 'İşletmeler', path: '/isletmeler/' }]}>
        <div className="btns" style={{ marginTop: '1.25rem' }}><a className="btn" href={mail}>Bilgilerimi gönder</a><a className="btn plain" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Merhaba, işletmem rota üstünde. Bilgilerimi eklemek istiyorum.')}`} rel="noopener">WhatsApp’tan yaz</a></div>
      </PageHead>
      <div className="wrap prose stack">
        <h2>Nasıl listeleniyor?</h2><p>Rota sayfalarındaki konaklama listesi OpenStreetMap’ten gelir. Sıralama rotaya uzaklığa göredir, para karşılığı değişmez. Kapanmış ya da adı değişmiş işletmeyi bize yazarsanız düzeltiriz.</p>
        <h2>Rota kartını sitenize ekleyin</h2><p>Misafirleriniz kapınızdan geçen rotanın haritasını ve süresini kendi sitenizde görsün. <Link href="/rota-karti/">Rota kartı sayfasında</Link> {routes.length} rotanın hazır kodu ve ekleme adımları var. Örnek kod:</p>
        <CopyBox id="kart" label="Kart kodu" rows={4} value={`<iframe src="${abs('/embed/kas-limanagzi/')}" title="Kaş-Limanağzı yürüyüş rotası" width="100%" height="430" style="border:0;max-width:640px" loading="lazy"></iframe>\n<p>Harita: <a href="${abs('/rotalar/kas-limanagzi/')}">Ankurt</a></p>`} />
        <h2>Web siteniz yok mu?</h2><p>Bu siteyi yapan ekip olan <a href={site.owner.url} rel="noopener">Grainz Digital</a>, pansiyon ve tur işletmeleri için de web sitesi hazırlıyor. Listelenmek için böyle bir hizmet almanız gerekmez.</p>
      </div>
    </>
  );
}
