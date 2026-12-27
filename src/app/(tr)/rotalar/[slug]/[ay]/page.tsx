import Link from 'next/link';
import { Crumbs, JsonLd, RouteRow, toRow } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { monthAnswer, monthReasons } from '@/lib/copy';
import { dayPlan, rankFor, verdictClass } from '@/lib/months';
import { getRoute, routes } from '@/lib/routes';
import { abs, crumbsLd, graph, pageMeta, publisher } from '@/lib/seo';
import { duration, months, monthsIn, monthSlugs, num } from '@/lib/text';
import { clock } from '@/lib/walk';

type Props = { params: Promise<{ slug: string; ay: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => routes.flatMap((r) => monthSlugs.map((ay) => ({ slug: r.slug, ay })));

const load = async (params: Props['params']) => {
  const { slug, ay } = await params;
  return { r: getRoute(slug), m: (monthSlugs as readonly string[]).indexOf(ay) };
};

export async function generateMetadata({ params }: Props) {
  const { r, m } = await load(params);
  return pageMeta({ title: `${months[m]} ayında ${r.name} yürünür mü?`, description: `${r.name} için ${months[m].toLocaleLowerCase('tr')} ayı: ortalama ${r.climate[m].mean}°, 25 yılın en yükseği ${r.climate[m].peak}°, ${r.climate[m].rain} mm yağış, gün batımı, kişi başı su ve en geç çıkış saati.`, path: `/rotalar/${r.slug}/${monthSlugs[m]}/`, image: `/og/${r.slug}.jpg`, index: experiments.routeMonths });
}

export default async function Page({ params }: Props) {
  const { r, m } = await load(params);
  const p = dayPlan(r, m);
  const c = r.climate[m];
  const low = months[m].toLocaleLowerCase('tr');
  const crumbs = [{ name: 'Rotalar', path: '/rotalar/' }, { name: r.name, path: `/rotalar/${r.slug}/` }, { name: months[m], path: `/rotalar/${r.slug}/${monthSlugs[m]}/` }];
  const better = rankFor(m, routes.filter((x) => x !== r)).slice(0, 3);
  const prev = (m + 11) % 12;
  const next = (m + 1) % 12;
  const diff = (i: number) => { const d = c.mean - r.climate[i].mean; return d === 0 ? 'aynı sıcaklıkta' : `${Math.abs(d)} derece daha ${d > 0 ? 'serin' : 'sıcak'}`; };
  return (
    <>
      <JsonLd data={graph({ '@type': 'WebPage', name: `${months[m]} ayında ${r.name}`, url: abs(crumbs[2].path), about: { '@id': `${abs(crumbs[1].path)}#rota` }, dateModified: site.updated, publisher }, crumbsLd(crumbs))} />
      <div className="wrap head">
        <Crumbs items={crumbs} />
        <h1>{months[m]} ayında {r.name} yürünür mü?</h1>
        <p className="lead" style={{ marginTop: '1rem' }}>{monthAnswer(r, m)}</p>
        <dl className="facts">
          <div><dt>Ortalama</dt><dd>{c.mean}°</dd></div><div><dt>25 yılın en yükseği</dt><dd>{c.peak}°</dd></div><div><dt>Yağış</dt><dd>{c.rain} mm</dd></div>
          <div><dt>Gün doğumu, 15 {months[m]}</dt><dd>{clock(p.rise)}</dd></div><div><dt>Gün batımı</dt><dd>{clock(p.set)}</dd></div>
          <div><dt>Kişi başı su</dt><dd>{num(p.water)} litre</dd></div>
        </dl>
      </div>
      <div className="wrap prose stack">
        <h2>{months[m]} ayında ne beklemeli?</h2>
        <ul>{monthReasons(r, m).map((x) => <li key={x}>{x}</li>)}<li>{p.fits ? `15 ${months[m]} günü güneş ${clock(p.set)} gibi batıyor. ${duration(r.minutes)} yürüyüş ve bir saat mola için en geç ${clock(p.latest)} gibi yola çıkın.` : `Gün ışığı ${duration(p.daylight)}, rota ise molasız ${duration(r.minutes)}. Tek güne sığdırmaya çalışmayın.`}</li>{r.ban.includes(m) && <li>2026’da bu ay ormana giriş yasağı vardı, bazı parkurlar istisnaydı. <Link href="/rehber/orman-giris-yasagi-antalya/">Güncel kararı nasıl kontrol edersiniz?</Link></li>}</ul>
        <h2>Bir ay önce ya da sonra gitsem?</h2>
        <p><Link href={`/rotalar/${r.slug}/${monthSlugs[prev]}/`}>{months[prev]}</Link> {diff(prev)}, {r.climate[prev].rain} mm yağışlı. <Link href={`/rotalar/${r.slug}/${monthSlugs[next]}/`}>{months[next]}</Link> {diff(next)}, {r.climate[next].rain} mm yağışlı. Bu rotanın en uygun ayları: {r.bestMonths.map((i) => months[i]).join(', ')}.</p>
        <div className="months">{r.climate.map((x, i) => <Link key={i} aria-current={i === m ? 'page' : undefined} style={i === m ? { background: '#dfe6e0' } : undefined} className={verdictClass(r.verdicts[i])} href={`/rotalar/${r.slug}/${monthSlugs[i]}/`}><small>{months[i].slice(0, 3)}</small><b>{x.mean}°</b><small>{x.peak}°</small></Link>)}</div>
        <h2>Su ve yol</h2>
        <p>{r.water}</p><p>{r.transport}</p>
        <p><Link className="btn" href={`/rotalar/${r.slug}/`}>Haritayı ve GPX dosyasını gör</Link></p>
      </div>
      <section className="wrap section"><h2>{monthsIn[m][0].toLocaleUpperCase('tr') + monthsIn[m].slice(1)} havası daha iyi olan rotalar</h2><ol className="rows">{better.map((x) => <RouteRow key={x.slug} r={toRow(x)} note={`Ortalama ${x.climate[m].mean}°, 25 yılın en yükseği ${x.climate[m].peak}°, ${x.climate[m].rain} mm yağış. ${x.summary}`} />)}</ol><p style={{ marginTop: '1rem' }}><Link href={`/aylar/${monthSlugs[m]}/`}>{`Antalya’da ${low} yürüyüşleri`}</Link></p></section>
    </>
  );
}
