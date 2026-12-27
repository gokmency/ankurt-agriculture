import { PageHead } from '@/components/ui';
import { photos } from '@/data/photos';
import { site } from '@/data/site';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({ title: 'Fotoğrafların sahipleri ve lisansları', description: 'Ankurt’ta kullanılan Wikimedia Commons fotoğraflarının sahipleri, kaynak sayfaları ve lisansları.', path: '/fotograflar/', index: false });

export default function Page() {
  return (
    <>
      <PageHead title="Fotoğraflar kimin?" lead="Hepsi Wikimedia Commons’tan. Kırpılıp küçültüldüler, başka değişiklik yapılmadı." crumbs={[{ name: 'Fotoğraflar', path: '/fotograflar/' }]} />
      <div className="wrap"><div className="table-wrap"><table><thead><tr><th scope="col">Fotoğraf</th><th scope="col">Sahibi</th><th scope="col">Lisans</th></tr></thead><tbody>{Object.values(photos).map((p) => <tr key={p.file}><td><a href={p.page} rel="noopener">{p.alt}</a></td><td>{p.by}</td><td><a href={p.licenseUrl} rel="license noopener">{p.license}</a></td></tr>)}</tbody></table></div>
        <p style={{ marginTop: '1.5rem' }}>Fotoğrafınızın kaldırılmasını isterseniz <a href={`mailto:${site.email}`}>{site.email}</a> adresine yazın.</p></div>
    </>
  );
}
