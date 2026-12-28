import Link from 'next/link';
import { JsonLd, PageHead, RouteRow, toRow } from '@/components/ui';
import { rankFor } from '@/lib/months';
import { routes } from '@/lib/routes';
import { abs, graph, pageMeta } from '@/lib/seo';
import { duration, months, monthsIn, monthSlugs } from '@/lib/text';
import { clock, sunTimes } from '@/lib/walk';

type Props = { params: Promise<{ ay: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => monthSlugs.map((ay) => ({ ay }));
const idx = async (p: Props['params']) => (monthSlugs as readonly string[]).indexOf((await p).ay);

export async function generateMetadata({ params }: Props) {
  const m = await idx(params);
  return pageMeta({ title: `Antalya’da ${months[m].toLocaleLowerCase('tr')} ayında yürüyüş: en uygun rotalar`, description: `Antalya’da ${monthsIn[m]} nerede yürünür? 19 rotanın sıcaklık, yağış, gün batımı ve orman giriş yasağına göre sıralaması.`, path: `/aylar/${monthSlugs[m]}/` });
}

export default async function Page({ params }: Props) {
  const m = await idx(params);
  const ranked = rankFor(m);
  const good = ranked.filter((r) => r.verdicts[m] === 'uygun');
  const list = (good.length >= 3 ? good : ranked).slice(0, 8);
  const bad = routes.filter((r) => r.verdicts[m] === 'önerilmez');
  const sun = sunTimes(new Date(2027, m, 15, 12), 36.7, 30.6);
  const ban = m >= 4 && m <= 9;
  const mean = Math.round(routes.reduce((s, r) => s + r.climate[m].mean, 0) / routes.length);
  return (
    <>
      <JsonLd data={graph({ '@type': 'ItemList', name: `Antalya’da ${months[m]} yürüyüşleri`, itemListElement: list.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: abs(`/rotalar/${r.slug}/`) })) })} />
      <PageHead title={`Antalya’da ${months[m].toLocaleLowerCase('tr')} ayında yürüyüş`} crumbs={[{ name: 'Ay ay', path: '/aylar/' }, { name: months[m], path: `/aylar/${monthSlugs[m]}/` }]} lead={`Ölçtüğümüz ${routes.length} rotadan ${good.length} tanesinin havası ${monthsIn[m]} yürümeye uygun. Rotaların ortalama sıcaklığı ${mean} derece, 15 ${months[m]} günü güneş ${clock(sun.set)} gibi batıyor.`}>
        {ban && <p className="note" style={{ marginTop: '1.25rem', maxWidth: '42rem' }}>Antalya’da 2026’da 1 Mayıs-31 Ekim arasında ormana giriş yasaktı, bazı parkurlar istisna tutuldu. Aşağıdaki sıra yalnızca havaya göredir. <Link href="/rehber/orman-giris-yasagi-antalya/">Bu yılın kararını kontrol edin</Link>.</p>}
      </PageHead>
      <div className="wrap">
        <h2 style={{ marginBottom: '1rem' }}>{good.length >= 3 ? 'Havası en uygun rotalar' : 'Uygun rota az, en az zorlayanlar bunlar'}</h2>
        <ol className="rows">{list.map((r) => <RouteRow key={r.slug} r={toRow(r)} note={`Ortalama ${r.climate[m].mean}°, 25 yılın en yükseği ${r.climate[m].peak}°, ${r.climate[m].rain} mm yağış. ${r.summary}`} />)}</ol>
        {bad.length > 0 && <section className="section stack"><h2>{months[m]} ayında önermediklerimiz</h2><p>{bad.map((r) => r.name).join('; ')}. {m >= 5 && m <= 8 ? 'Sebep, uç günlerde 38 dereceyi geçen sıcak.' : 'Sebep, yüksekteki kar ve soğuk.'}</p></section>}
        <section className="section stack prose"><h2>{months[m]} için plan</h2><p>Gün ışığı yaklaşık {duration(Math.floor((sun.set - sun.rise) / 5) * 5)}. Bir saat pay bırakırsanız {clock(sun.set - 60)} gibi rotayı bitirmiş olmanız gerekir. Kendi saatinizi <Link href="/araclar/">çıkış saati aracıyla</Link> hesaplayın, su miktarını <Link href="/rehber/yuruyuste-ne-kadar-su-icilir/">su yazısından</Link> okuyun.</p><p><Link href={`/aylar/${monthSlugs[(m + 11) % 12]}/`}>{months[(m + 11) % 12]}</Link>, <Link href={`/aylar/${monthSlugs[(m + 1) % 12]}/`}>{months[(m + 1) % 12]}</Link></p></section>
      </div>
    </>
  );
}
