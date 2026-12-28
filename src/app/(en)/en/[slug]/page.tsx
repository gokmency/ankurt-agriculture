import { RouteMap } from '@/components/RouteMap';
import { Crumbs, JsonLd, LevelMark } from '@/components/ui';
import { experiments } from '@/data/site';
import { updatedOf } from '@/lib/dates';
import { answerEn, levelEn, monthsEn, verdictEn } from '@/lib/en';
import { verdictClass } from '@/lib/months';
import { getRoute, routes } from '@/lib/routes';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';
import { durationEn, numEn } from '@/lib/text';
import { waterLitres } from '@/lib/walk';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => routes.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const r = getRoute((await params).slug);
  return pageMeta({ title: `${r.en.name} hike: ${numEn(r.km)} km, ${durationEn(r.minutes)}`, description: `${r.en.name}: ${numEn(r.km)} km, ${durationEn(r.minutes)}, ${numEn(r.up)} m up. Map, elevation profile, water, monthly weather and free GPX file.`, path: `/en/${r.slug}/`, image: `/og/${r.slug}.jpg`, locale: 'en_GB', index: experiments.english, languages: { tr: `/rotalar/${r.slug}/`, en: `/en/${r.slug}/` } });
}

export default async function Page({ params }: Props) {
  const r = getRoute((await params).slug);
  const crumbs = [{ name: 'Routes', path: '/en/' }, { name: r.en.name, path: `/en/${r.slug}/` }];
  const best = r.bestMonths[0];
  return (
    <>
      <JsonLd data={graph({ '@type': 'TouristAttraction', name: r.en.name, description: r.en.summary, url: abs(crumbs[1].path), inLanguage: 'en', isAccessibleForFree: true, geo: { '@type': 'GeoCoordinates', latitude: r.start[0], longitude: r.start[1] } }, { '@type': 'WebPage', url: abs(crumbs[1].path), name: r.en.name, dateModified: updatedOf(crumbs[1].path), publisher, inLanguage: 'en' })} />
      <div className="wrap head">
        <Crumbs items={[crumbs[1]]} home="Routes" homePath="/en/" />
        <h1>{r.en.name} hike</h1><p className="lead" style={{ marginTop: '1rem' }}>{answerEn(r)}</p>
        <dl className="facts"><div><dt>Distance</dt><dd>{numEn(r.km)} km</dd></div><div><dt>Time, no breaks</dt><dd>{durationEn(r.minutes)}</dd></div><div><dt>Ascent</dt><dd>{numEn(r.up)} m</dd></div><div><dt>Descent</dt><dd>{numEn(r.down)} m</dd></div><div><dt>Highest point</dt><dd>{numEn(r.max)} m</dd></div><div><dt>Difficulty</dt><dd><LevelMark level={r.level} label={levelEn[r.level]} /></dd></div></dl>
        <div className="btns" style={{ marginTop: '1.25rem' }}><a className="btn" href={`/gpx/${r.slug}.gpx`} download>Download GPX</a><a className="btn plain" href={`https://www.google.com/maps/dir/?api=1&destination=${r.start[0]},${r.start[1]}`} rel="noopener">Directions to the start</a></div>
      </div>
      <div className="wrap"><RouteMap lang="en" slug={r.slug} name={r.en.name} w={r.map.w} h={r.map.h} interval={r.map.interval} kmPx={r.map.kmPx} path={r.path} stops={r.stops} profile={r.profile} pois={[]} /></div>
      <div className="wrap prose stack section">
        <h2>What is the walk like?</h2><p>{r.en.summary}</p><p>{r.ground.path}% of the route is footpath, {r.ground.track}% forest or dirt track and {r.ground.road}% road.</p>
        <h2>What should you watch out for?</h2><p>{r.en.warning}</p>{r.ban.length > 0 && <p>In 2026 entering forests here was banned from {monthsEn[r.ban[0]]} to {monthsEn[r.ban[r.ban.length - 1]]}, with exceptions for some trails. Check this year’s decision with the district governor’s office before you go.</p>}
        <h2>When is the weather best?</h2>
        <div className="months">{r.climate.map((c, i) => <div key={i} className={verdictClass(r.verdicts[i])}><small>{monthsEn[i].slice(0, 3)}</small><b>{c.mean}°</b><small>{c.peak}°</small><span className="visually-hidden">{verdictEn[r.verdicts[i]]}</span></div>)}</div>
        <p className="muted"><small>Average temperature on top, 25-year record for the month below. Green line good, yellow with care, red not advised.</small></p>
        <h2>How much water do you need?</h2><p>Plan {numEn(waterLitres(r.minutes, r.climate[best].peak))} L per person in {monthsEn[best]} and {numEn(waterLitres(r.minutes, r.climate[6].peak))} L in July. Water points marked on the map: {r.waterPoints.length}. Springs dry up in summer, so do not count on them.</p>
        <h2>Where does this come from?</h2><p>Distance and ground type come from OpenStreetMap, heights from satellite data, weather from NASA POWER data for 2001 to 2025. The route has not been checked on foot. <a href={`/rotalar/${r.slug}/`} hrefLang="tr">Turkish page with transport and sources</a></p>
      </div>
    </>
  );
}
