import Link from 'next/link';
import { JsonLd, PageHead } from '@/components/ui';
import { CopyBox } from '@/components/CopyBox';
import { site } from '@/data/site';
import { findings } from '@/lib/findings';
import { routes } from '@/lib/routes';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { facts } from '@/lib/stats';
import { dateTr, duration, months, num } from '@/lib/text';

export const metadata = pageMeta({ title: 'Antalya yürüyüş rotaları açık verisi: CSV, JSON, GPX', description: 'Antalya çevresindeki 19 yürüyüş rotasının mesafe, süre, zemin, su ve aylık hava verisi. CSV, JSON ve GPX olarak ücretsiz, kaynak göstererek kullanın.', path: '/veri/' });

export default function Page() {
  const f = facts();
  const cite = `Ankurt (${site.updated.slice(0, 4)}). Antalya yürüyüş rotaları veri kümesi. ${abs('/veri/')}`;
  const file = (n: string, t: string) => ({ '@type': 'DataDownload', encodingFormat: t, contentUrl: abs(`/veri/${n}`) });
  return (
    <>
      <JsonLd data={graph({ '@type': 'Dataset', '@id': `${abs('/veri/')}#veri`, name: 'Antalya yürüyüş rotaları veri kümesi', description: `Antalya, Muğla ve Isparta’daki ${routes.length} yürüyüş rotasının mesafe, süre, yükseklik, zemin, su noktası ve 25 yıllık ortalama hava verisi. Rotalar harita verisinden ölçülmüştür, sahada doğrulanmamıştır.`, url: abs('/veri/'), creator: publisher, dateModified: site.updated, license: 'https://opendatacommons.org/licenses/odbl/1-0/', isAccessibleForFree: true, inLanguage: 'tr', spatialCoverage: { '@type': 'Place', name: 'Antalya, Türkiye', geo: { '@type': 'GeoShape', box: '36.1 29.0 37.6 31.3' } }, temporalCoverage: '2001/2025', variableMeasured: ['Mesafe (km)', 'Süre (dk)', 'Toplam çıkış (m)', 'Toplam iniş (m)', 'Zemin payı (%)', 'Su noktası sayısı', 'Aylık sıcaklık (°C)', 'Aylık yağış (mm)'], isBasedOn: ['https://www.openstreetmap.org/', 'https://power.larc.nasa.gov/'], distribution: [file('rotalar.csv', 'text/csv'), file('rotalar.json', 'application/json'), file('iklim.csv', 'text/csv')] })} />
      <PageHead title="Rota verisinin tamamı" lead={`${routes.length} rotanın ölçülerini indirebilir, haberinizde, uygulamanızda ya da sitenizde kullanabilirsiniz.`} crumbs={[{ name: 'Veri', path: '/veri/' }]}>
        <div className="btns" style={{ marginTop: '1.25rem' }}><a className="btn" href="/veri/rotalar.csv" download>Rotalar, CSV</a><a className="btn plain" href="/veri/rotalar.json">Rotalar, JSON</a><a className="btn plain" href="/veri/iklim.csv" download>Ay ay hava, CSV</a></div>
      </PageHead>
      <div className="wrap prose stack">
        <h2>Veriden çıkan sonuçlar</h2>
        <ul>
          <li>{routes.length} rota toplam {num(f.km)} km ve {num(f.up)} m çıkış ediyor. Yolun %{f.path} kadarı patika, %{f.track} kadarı orman ya da toprak yol, %{f.road} kadarı araç yolu.</li>
          <li>Rotaların {f.dry.length} tanesinde haritaya işlenmiş tek bir su noktası yok.</li>
          <li>Havası en çok rotaya uyan ay {months[f.best].toLocaleLowerCase('tr')}: {f.byMonth[f.best]} rota uygun. Temmuzda bu sayı {f.july}.</li>
          <li>Kilometre başına en çok tırmanan rota <Link href={`/rotalar/${f.steep.slug}/`}>{f.steep.name}</Link>: her kilometrede ortalama {num(Math.round(f.steep.up / f.steep.km))} m.</li>
          <li>Son 25 yılın en yüksek temmuz sıcaklığı {f.hot.name} rotasında {f.hot.climate[6].peak} derece, {f.cool.name} rotasında {f.cool.climate[6].peak} derece.</li>
          <li>Rotaların ortanca yürüyüş süresi {duration(f.medianHours)}.</li>
        </ul>
        <p>Ayrıntılı tablolar: {findings.map((f, i) => <span key={f.slug}>{i > 0 && ', '}<Link href={`/bulgular/${f.slug}/`}>{f.title}</Link></span>)}</p>
        <h2>Hangi ayda kaç rota yürünür?</h2>
        <div className="table-wrap"><table><thead><tr><th scope="col">Ay</th><th scope="col">Havası uygun</th><th scope="col">Dikkat</th><th scope="col">Önerilmez</th></tr></thead><tbody>{months.map((n, m) => <tr key={n}><td>{n}</td>{(['uygun', 'dikkat', 'önerilmez'] as const).map((v) => <td key={v}>{routes.filter((r) => r.verdicts[m] === v).length}</td>)}</tr>)}</tbody></table></div>
        <h2>Bütün rotalar</h2>
        <div className="table-wrap"><table><thead><tr>{['Rota', 'Mesafe', 'Süre', 'Çıkış', 'İniş', 'En yüksek', 'Patika', 'Zorluk'].map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{routes.map((r) => <tr key={r.slug}><td><Link href={`/rotalar/${r.slug}/`}>{r.name}</Link></td><td>{num(r.km)} km</td><td>{duration(r.minutes)}</td><td>{num(r.up)} m</td><td>{num(r.down)} m</td><td>{num(r.max)} m</td><td>%{r.ground.path}</td><td>{r.level}</td></tr>)}</tbody></table></div>
        <h2>Nasıl kullanabilirsiniz?</h2>
        <p>Veri <a href="https://opendatacommons.org/licenses/odbl/1-0/" rel="license noopener">Open Database License</a> ile yayımlanır. Ticari kullanım serbesttir. Ankurt’u ve OpenStreetMap katkıcılarını kaynak gösterin, veriyi değiştirip yayımlarsanız aynı lisansla paylaşın.</p>
        <CopyBox id="atif" label="Atıf metni" value={cite} rows={2} />
        <CopyBox id="gomme" label="Sitenize rota kartı ekleyin (rota adını adresten değiştirebilirsiniz)" value={embed('tekirova-phaselis', 'Tekirova-Phaselis')} rows={4} />
        <h2>Verinin sınırları</h2>
        <p>Rotalar harita çizgisinden ölçüldü, sahada GPS ile yürünmedi. Yükseklik verisinin çözünürlüğü yaklaşık 30 metredir, hava verisi rota ortası için kaba bir ızgaradan alınmıştır. Son güncelleme {dateTr(site.updated)}. Ayrıntılar <Link href="/yontem/">yöntem sayfasında</Link>.</p>
      </div>
    </>
  );
}

const embed = (slug: string, name: string) => `<iframe src="${abs(`/embed/${slug}/`)}" title="${name} yürüyüş rotası" width="100%" height="430" style="border:0;max-width:640px" loading="lazy"></iframe>\n<p>Harita: <a href="${abs(`/rotalar/${slug}/`)}">Ankurt</a></p>`;
