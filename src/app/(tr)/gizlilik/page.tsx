import { PageHead } from '@/components/ui';
import { site } from '@/data/site';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Gizlilik', description: 'Ankurt çerez kullanmaz, ziyaretçi takibi yapmaz. Hangi bilginin nereye gittiğini burada okuyun.', path: '/gizlilik/' });

export default function Page() {
  return (
    <>
      <PageHead title="Gizlilik" lead="Bu sitede çerez, reklam izleyicisi ve ziyaretçi analizi yok." crumbs={[{ name: 'Gizlilik', path: '/gizlilik/' }]} />
      <div className="wrap prose stack">
        <h2>Araçlar</h2><p>Çıkış saati, su ve süre hesapları tarayıcınızda yapılır, bize gönderilmez. Rota bulucudaki seçimleriniz yalnızca sayfa adresine yazılır.</p>
        <h2>Barındırma</h2><p>Site Cloudflare üzerinde çalışır. Cloudflare, güvenlik için IP adresi gibi bağlantı bilgilerini kısa süreli işleyebilir.</p>
        <h2>Bize yazarsanız</h2><p>E-posta ya da WhatsApp ile gönderdiğiniz bilgileri yalnızca size cevap vermek ve rota bilgisini düzeltmek için kullanırız. Silinmesini istemek için <a href={`mailto:${site.email}`}>{site.email}</a> adresine yazın.</p>
        <h2>Dış bağlantılar</h2><p>Google Haritalar, ChatGPT, Claude ve Perplexity bağlantıları sizi o hizmetlere götürür. Bağlantıya dokunmadıkça onlara veri gitmez.</p>
      </div>
    </>
  );
}
