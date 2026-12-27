import Link from 'next/link';
import { JsonLd, PageHead } from '@/components/ui';
import { site } from '@/data/site';
import { abs, graph, orgLd, pageMeta, publisher } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Ankurt hakkında ve iletişim', description: 'Ankurt, Antalya çevresindeki yürüyüş rotalarını açık veriyle anlatan bağımsız bir rehberdir. Kim yapıyor, nasıl kazanıyor, nasıl ulaşılır.', path: '/hakkimizda/' });

export default function Page() {
  return (
    <>
      <JsonLd data={graph(orgLd, { '@type': 'AboutPage', url: abs('/hakkimizda/'), name: 'Hakkımızda', publisher })} />
      <PageHead title="Ankurt nedir?" lead="Antalya’da nereye yürüyeceğinizi, ne kadar süreceğini ve yanınıza ne almanız gerektiğini söyleyen bir rehber." crumbs={[{ name: 'Hakkımızda', path: '/hakkimizda/' }]} />
      <div className="wrap prose stack">
        <h2>Kim yapıyor?</h2><p>Ankurt, Antalya’daki dijital ajans <a href={site.owner.url} rel="noopener">Grainz Digital</a>’in kendi projesidir. Bir tur şirketi ya da resmî kurum değildir. Yerel işletmeler ve gezi yazıları için kardeş sitemiz <a href="https://varsakrehberi.com" rel="noopener">Varsak Rehberi</a>’ne de bakabilirsiniz.</p>
        <h2>Neye güvenebilirsiniz?</h2><p>Ölçülere, kaynağı yazan bilgilere ve hesaplara. Rotalar henüz sahada tek tek doğrulanmadı; hangi bilginin nereden geldiğini <Link href="/yontem/">yöntem sayfasında</Link> açıkladık.</p>
        <h2>Para kazanıyor mu?</h2><p>Şu anda reklam, ücretli bağlantı ya da ortaklık komisyonu yok. Bir gün olursa ilgili yerde açıkça yazacağız.</p>
        <h2>Bize ulaşın</h2><p>Rota düzeltmesi, fotoğraf ya da iş birliği için <a href={`mailto:${site.email}`}>{site.email}</a> adresine yazın veya <a href={`https://wa.me/${site.whatsapp}`} rel="noopener">WhatsApp’tan</a> mesaj gönderin.</p>
        <p><b>Acil durumda bize değil, 112’ye ulaşın.</b></p>
      </div>
    </>
  );
}
