import Link from 'next/link';
import { RegionMap } from '@/components/RegionMap';
import { PageHead } from '@/components/ui';
import { overview, regions, routesIn } from '@/lib/routes';
import { pageMeta } from '@/lib/seo';
import { mapRoutes } from '@/lib/tables';

export const metadata = pageMeta({ title: 'Yürüyüş bölgeleri: Fethiye’den Köprülü Kanyon’a', description: 'Antalya ve çevresinde beş yürüyüş bölgesi: Olympos ve Çıralı, Kemer ve Tahtalı, Kaş ve Kekova, Fethiye ve Ölüdeniz, Antalya’nın kuzeyi.', path: '/bolgeler/' });

export default function Page() {
  return (
    <>
      <PageHead title="Beş bölge, beş ayrı yürüyüş" crumbs={[{ name: 'Bölgeler', path: '/bolgeler/' }]} />
      <div className="wrap"><div style={{ position: 'relative' }}><RegionMap w={overview.w} h={overview.h} routes={mapRoutes()} places={overview.places} label="Bölgelerin haritası" /></div>
        <ul className="rows" style={{ marginTop: '2rem' }}>{regions.map((r) => <li className="row" key={r.slug}><span className="sign">{routesIn(r.slug).length} rota</span><div><h3><Link href={`/bolgeler/${r.slug}/`}>{r.name}</Link></h3><p>{r.text}</p></div></li>)}</ul>
      </div>
    </>
  );
}
