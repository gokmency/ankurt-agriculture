import Link from 'next/link';
import { Arazi } from '@/components/Arazi';
import { RouteMap } from '@/components/RouteMap';
import { DepartTool } from '@/components/Tools';
import { AskLinks, Crumbs, JsonLd, LevelMark, PhotoFigure, RouteRow, toRow } from '@/components/ui';
import { photoFor } from '@/data/photos';
import { experiments, site } from '@/data/site';
import { cizgiler } from '@/lib/arazi';
import { articlesFor } from '@/lib/articles';
import { updatedOf } from '@/lib/dates';
import { roundTrip, verdictClass } from '@/lib/months';
import { getRegion, getRoute, nearby, routes } from '@/lib/routes';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { pairSlug, pairs, toolRoute } from '@/lib/tables';
import { dateTr, duration, isoDuration, months, monthSlugs, num } from '@/lib/text';
import { waterLitres } from '@/lib/walk';
import { routeAnswer, routeFaq, walkTitle } from '@/lib/copy';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => routes.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const r = getRoute((await params).slug);
  return pageMeta({ title: `${walkTitle(r.name)}: ${num(r.km)} km, ${duration(r.minutes)}`, description: `${r.name} yürüyüş rotası: ${num(r.km)} km, ${duration(r.minutes)}, ${num(r.up)} m çıkış, ${r.level.toLocaleLowerCase('tr')}. Harita, yükseklik profili, su noktaları, ulaşım ve GPX.`, path: `/rotalar/${r.slug}/`, image: `/og/${r.slug}.jpg`, markdown: `/md/rota-${r.slug}.md`, languages: experiments.english ? { tr: `/rotalar/${r.slug}/`, en: `/en/${r.slug}/` } : undefined });
}

const groundRow = [['path', 'Patika', 'g-path'], ['track', 'Orman ya da toprak yol', 'g-track'], ['road', 'Araç yolu', 'g-road']] as const;

export default async function Page({ params }: Props) {
  const r = getRoute((await params).slug);
  const region = getRegion(r.region);
  const crumbs = [{ name: 'Rotalar', path: '/rotalar/' }, { name: r.name, path: `/rotalar/${r.slug}/` }];
  const faq = routeFaq(r);
  const photo = photoFor(r.slug);
  const url = abs(`/rotalar/${r.slug}/`);
  const reads = articlesFor(r.slug).slice(0, 6);
  const stays = r.pois.filter((p) => p.kind === 'stay' && p.name).sort((a, b) => a.off - b.off).slice(0, 8);
  const vs = pairs().filter((p) => p.includes(r)).slice(0, 4);
  return (
    <>
      <JsonLd data={graph(
        { '@type': 'TouristAttraction', '@id': `${url}#rota`, name: r.name, description: r.summary, url, image: abs(`/og/${r.slug}.jpg`), inLanguage: 'tr', isAccessibleForFree: true, geo: { '@type': 'GeoCoordinates', latitude: r.start[0], longitude: r.start[1] }, containedInPlace: { '@type': 'AdministrativeArea', name: region.name }, touristType: 'Doğa yürüyüşçüsü', additionalProperty: [['Mesafe', r.km, 'KMT'], ['Toplam çıkış', r.up, 'MTR'], ['Toplam iniş', r.down, 'MTR'], ['En yüksek nokta', r.max, 'MTR'], ['Yürüyüş süresi', isoDuration(r.minutes)], ['Zorluk', r.level]].map(([name, value, unitCode]) => ({ '@type': 'PropertyValue', name, value, unitCode })) },
        { '@type': 'DataDownload', name: `${r.name} GPX`, encodingFormat: 'application/gpx+xml', contentUrl: abs(`/gpx/${r.slug}.gpx`), license: 'https://opendatacommons.org/licenses/odbl/1-0/', about: { '@id': `${url}#rota` } },
        { '@type': 'WebPage', '@id': url, url, name: walkTitle(r.name), dateModified: updatedOf(`/rotalar/${r.slug}/`), publisher, mainEntity: { '@id': `${url}#rota` } },
        { '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      )} />
      <section className="rota-kapak">
        <Arazi slug={r.slug} name={r.name} line={cizgiler[r.slug]} sizes="100vw" priority ust animate />
        <div className="wrap">
          <Crumbs items={crumbs} />
          <h1>{walkTitle(r.name)}</h1>
        </div>
      </section>
      <div className="wrap head">
        <p className="lead">{routeAnswer(r)}</p>
        <dl className="facts">
          <div><dt>Mesafe</dt><dd>{num(r.km)} km</dd></div>
          <div><dt>Süre, molasız</dt><dd>{duration(r.minutes)}</dd></div>
          <div><dt>Çıkış</dt><dd>{num(r.up)} m</dd></div>
          <div><dt>İniş</dt><dd>{num(r.down)} m</dd></div>
          <div><dt>En yüksek</dt><dd>{num(r.max)} m</dd></div>
          <div><dt>Zorluk</dt><dd><LevelMark level={r.level} /></dd></div>
        </dl>
        <div className="btns" style={{ marginTop: '1.25rem' }}>
          <a className="btn" href={`/gpx/${r.slug}.gpx`} download>GPX dosyasını indir</a>
          <a className="btn plain" href={`https://www.google.com/maps/dir/?api=1&destination=${r.start[0]},${r.start[1]}`} rel="noopener">Başlangıca yol tarifi</a>
        </div>
      </div>
      <div className="wrap"><RouteMap slug={r.slug} name={r.name} w={r.map.w} h={r.map.h} interval={r.map.interval} kmPx={r.map.kmPx} path={r.path} stops={r.stops} profile={r.profile} pois={r.pois.filter((p) => !['stay', 'food', 'shop'].includes(p.kind)).map(({ kind, name, km, at }) => ({ kind, name: name && /^(dry|works|bone|Dry|05\.)/.test(name) ? null : name, km, at }))} /></div>

      <div className="wrap section cols">
        <div className="stack" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '2.75rem' }}>
          <section className="stack">
            <h2>Rota nasıl bir yer?</h2>
            <p>{r.summary}</p>
            <ul className="list">{r.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
            {photo && <PhotoFigure photo={photo} />}
          </section>
          <section className="warn"><h2>Dikkat edilecekler</h2><ul>{r.warnings.map((w) => <li key={w}>{w}</li>)}{r.ban.length > 0 && <li>{months[r.ban[0]]}-{months[r.ban[r.ban.length - 1]].toLocaleLowerCase('tr')} döneminde 2026’da ormana giriş yasağı vardı. Bazı parkurlar istisna tutulmuştu, liste her yıl yenilenir; <Link href="/rehber/orman-giris-yasagi-antalya/">nasıl kontrol edileceğini</Link> okuyun.</li>}</ul></section>
          <section className="stack">
            <h2>Hangi ayda yürünür?</h2>
            <p>Havası uygun ve yasak dönemi dışında kalan aylar: {r.bestMonths.map((m) => months[m]).join(', ')}.{r.bestMonths.every((m) => r.ban.includes(m)) && r.ban.length ? ' Bu aylar orman giriş yasağı dönemine denk geliyor, kararı kontrol etmeden çıkmayın.' : ''} Üstteki sayı ortalama sıcaklık, alttaki 25 yılın en yüksek değeridir.</p>
            <div className="months">
              {r.climate.map((c, i) => {
                const inner = <><small>{months[i].slice(0, 3)}</small><b>{c.mean}°</b><small>{c.peak}°</small><span className="ban">{r.ban.includes(i) ? 'yasak' : ''}</span></>;
                return experiments.routeMonths ? <Link key={i} className={verdictClass(r.verdicts[i])} href={`/rotalar/${r.slug}/${monthSlugs[i]}/`} aria-label={`${months[i]}: ortalama ${c.mean} derece, ${r.verdicts[i]}`}>{inner}</Link> : <div key={i} className={verdictClass(r.verdicts[i])}>{inner}</div>;
              })}
            </div>
            <p className="muted"><small>Yeşil çizgi uygun, sarı dikkat, kırmızı önerilmez. “yasak” 2026’daki orman girişi yasağını gösterir. {!experiments.routeMonths && <Link href={`/rotalar/${r.slug}/${monthSlugs[r.bestMonths[0]]}/`}>Ay ay ayrıntı</Link>}</small></p>
          </section>
          <section className="stack">
            <h2>Su nerede var?</h2>
            <p>{r.water}</p>
            <p>Hesabımıza göre {months[r.bestMonths[0]].toLocaleLowerCase('tr')} ayında kişi başı {num(waterLitres(r.minutes, r.climate[r.bestMonths[0]].peak))} litre, temmuzda {num(waterLitres(r.minutes, r.climate[6].peak))} litre gerekir.</p>
            {r.waterPoints.length > 0 && <div className="table-wrap"><table><thead><tr><th scope="col">Kilometre</th><th scope="col">Haritadaki su noktası</th></tr></thead><tbody>{r.waterPoints.map((w) => <tr key={w.km}><td>{num(w.km)}</td><td>{w.label}</td></tr>)}</tbody></table></div>}
          </section>
          <section className="stack"><h2>Nasıl gidilir, nasıl dönülür?</h2><p>{r.transport}</p>{!r.loop && <p>Başladığınız yere yürüyerek dönerseniz toplam {num(r.km * 2)} km ve {duration(roundTrip(r))} sürer.</p>}<p>{r.access}</p></section>
          <section className="stack">
            <h2>Zemin</h2>
            <div className="ground" aria-hidden="true">{groundRow.map(([k, , c]) => r.ground[k] > 0 && <span key={k} className={c} style={{ width: `${r.ground[k]}%` }} />)}</div>
            <ul style={{ listStyle: 'none', padding: 0 }}>{groundRow.map(([k, l, c]) => <li key={k}><span className={`swatch ${c}`} />{l}: %{r.ground[k]}</li>)}</ul>
            {r.trail && r.marked > 0 && <p>Güzergâhın %{r.marked} kadarı işaretli {r.trail} hattının üstünde.</p>}
            {r.technical && <p>{r.technical}. Bu yüzden zorluk bir kademe yukarıda.</p>}
          </section>
          <section className="stack"><h2>En geç kaçta çıkmalısınız?</h2><DepartTool routes={[toolRoute(r)]} initial={r.slug} /></section>
          <section className="stack"><h2>Sık sorulan sorular</h2>{faq.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}</section>
          <section className="stack"><h2>Kaynaklar</h2><p>Mesafe, yükseklik ve su noktaları harita verisinden ölçüldü. Üstteki görsel fotoğraf değil, yükseklik verisinden çizim; yükseklikler 1,35 kat abartılı. {r.verified ? `${r.verified.by} rotayı ${dateTr(r.verified.date)} günü yürüyüp doğruladı.` : 'Rota henüz sahada yürünüp doğrulanmadı.'} Son güncelleme: {dateTr(updatedOf(`/rotalar/${r.slug}/`))}. <Link href="/yontem/">Nasıl ölçüyoruz</Link></p><ul>{r.sources.map(([l, u]) => <li key={u}><a href={u} rel="noopener">{l}</a></li>)}<li><a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap katkıcıları</a>, NASA POWER</li></ul></section>
        </div>
        <aside className="side">
          {reads.length > 0 && <section><h2>Bu rotayla ilgili</h2><ul>{reads.map((a) => <li key={a.slug}><Link href={`/rehber/${a.slug}/`}>{a.title}</Link></li>)}</ul></section>}
          {stays.length > 0 && <section><h2>Yol üstünde konaklama</h2><p className="muted"><small>OpenStreetMap kayıtları, tavsiye değildir.</small></p><ul>{stays.map((p) => <li key={p.name! + p.lat}><a href={p.web ?? `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=17/${p.lat}/${p.lon}`} rel="nofollow noopener">{p.name} <small className="muted">{num(p.km)}. km</small></a></li>)}</ul></section>}
          {experiments.comparisons && vs.length > 0 && <section><h2>Karar veremediyseniz</h2><ul>{vs.map((p) => { const o = p.find((x) => x !== r)!; return <li key={o.slug}><Link href={`/karsilastir/${pairSlug(p)}/`}>{o.name} ile karşılaştır</Link></li>; })}</ul></section>}
          <section className="stack"><h2>Yapay zekâya sorun</h2><p><small>Soruyu göndermeden önce değiştirebilirsiniz.</small></p><AskLinks question={`${r.name} yürüyüşüne ne zaman çıkmalıyım, yanıma ne almalıyım?`} url={url} /></section>
          <section><h2>Yanlış mı var?</h2><p>Rotada farklı bir durum gördüyseniz <a href={`mailto:${site.email}?subject=${encodeURIComponent(`Rota düzeltmesi: ${r.name}`)}`}>bize yazın</a>, sayfayı düzeltelim.</p></section>
        </aside>
      </div>
      <section className="wrap section"><h2>Yakındaki rotalar</h2><ol className="rows">{nearby(r).map((x) => <RouteRow key={x.slug} r={toRow(x)} />)}</ol></section>
    </>
  );
}
