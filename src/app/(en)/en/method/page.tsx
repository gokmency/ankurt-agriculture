import Link from 'next/link';
import { Crumbs, JsonLd } from '@/components/ui';
import { experiments, site } from '@/data/site';
import { abs, graph, pageMeta, publisher } from '@/lib/seo';

const path = '/en/method/';
export const metadata = pageMeta({ title: 'How we measure routes: distance, time, grade, weather', description: 'Where Ankurt’s distances, walking times, grades, water points and monthly weather ratings come from, the formulas behind them and their limits.', path, locale: 'en_GB', index: experiments.english, languages: { tr: '/yontem/', en: path } });

export default function Page() {
  return (
    <>
      <JsonLd data={graph({ '@type': 'WebPage', '@id': abs(path), url: abs(path), name: 'How we measure routes', inLanguage: 'en', publisher })} />
      <div className="wrap head"><Crumbs items={[{ name: 'Method', path }]} home="Routes" homePath="/en/" /><h1>How we measure routes</h1><p className="lead" style={{ marginTop: '1rem' }}>Everything here is calculated from open data on a computer. No route has been checked on foot by us yet.</p></div>
      <div className="wrap prose stack">
        <h2>Distance and ground</h2><p>We follow the path network in OpenStreetMap, using the waymarked line where a route is part of the Lycian Way or the St Paul Trail. The shares of footpath, track and road come from the same map.</p>
        <h2>Height</h2><p>Heights are read along the line from satellite data with a resolution of about 30 metres. Expect errors in narrow canyons and along cliffs.</p>
        <h2>Walking time</h2><p>We use the DIN 33466 rule: 4 km an hour on the flat, 300 m of ascent an hour, 500 m of descent an hour. The longer of the horizontal and vertical times counts in full, the shorter one by half, and the result is rounded up to a quarter of an hour. Breaks are not included. The Culture Routes Society’s times for the Lycian Way are usually about a third longer; plan closer to theirs on rough ground or with a heavy pack.</p>
        <h2>Grade</h2><p>One point per kilometre plus one per 100 m of ascent. Under 8 points is easy, under 17 moderate, under 27 hard, anything above very hard. Rocky or icy sections move a route up one grade.</p>
        <h2>Weather</h2><p>Temperature and rain are NASA POWER data for 2001 to 2025, adjusted for the height of the route. We show the monthly average and the highest value seen in 25 years, and rate months by the second one to stay on the safe side. This is not a forecast.</p>
        <h2>Water</h2><p>We count the fountains, springs and wells recorded on the map. Some dry up in summer and some are not drinkable.</p>
        <h2>Fees, timetables and bans</h2><p>These change every year. We name the source and the date next to each one. Forest-entry dates come from the 2026 decisions of the governors’ offices; see <Link href="/en/guides/antalya-forest-ban/">the forest ban guide</Link>.</p>
        <h2>Mistakes</h2><p>Write to <a href={`mailto:${site.email}`}>{site.email}</a>. The full data set is free to download as <a href="/veri/rotalar.csv">CSV</a> or <a href="/veri/rotalar.json">JSON</a> under the Open Database License.</p>
      </div>
    </>
  );
}
