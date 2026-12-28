import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { rankFor } from '@/lib/months';
import { routes } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { months, monthSlugs } from '@/lib/text';

export const metadata = pageMeta({ title: 'Ay ay Antalya’da yürüyüş: hangi ayda hangi rota?', description: 'Ocaktan aralığa Antalya çevresindeki 19 yürüyüş rotasının hava değerlendirmesi: hangi ay kaç rota uygun, hangi aylarda orman giriş yasağı vardı.', path: '/aylar/' });

export default function Page() {
  return (
    <>
      <PageHead title="Hangi ayda nereye?" lead="Kıyı rotaları yazın çok sıcak, dağ rotaları kışın karlı. Ayı seçin, o ay havası en uygun rotalar üstte çıksın." crumbs={[{ name: 'Ay ay', path: '/aylar/' }]} />
      <div className="wrap"><div className="table-wrap"><table>
        <thead><tr><th scope="col">Ay</th><th scope="col">Havası uygun rota</th><th scope="col">Orman girişi, Antalya 2026</th><th scope="col">İlk önerimiz</th></tr></thead>
        <tbody>{months.map((n, m) => { const top = rankFor(m)[0]; return <tr key={n}><td><Link href={`/aylar/${monthSlugs[m]}/`}><b>{n}</b></Link></td><td>{routes.filter((r) => r.verdicts[m] === 'uygun').length} / {routes.length}</td><td>{m >= 4 && m <= 9 ? 'yasak dönemi' : 'açık'}</td><td><Link href={`/rotalar/${top.slug}/`}>{top.name}</Link></td></tr>; })}</tbody>
      </table></div></div>
    </>
  );
}
