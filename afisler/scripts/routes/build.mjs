// Builds route geometry, elevation profile, map, GPX and climate data from open sources.
// Usage: npm run routes            (all)   |   npm run routes -- <slug> ...
import fs from 'node:fs';
import { loadNetwork, snap, route, haversine, cached } from './osm.mjs';
import { elevation, topo } from './terrain.mjs';

const TRAILS = [51855, 569620]; // Likya Yolu, Aziz Paul Yolu
const TINT = [{ at: 150, fill: '#dfe8da' }, { at: 400, fill: '#d2dfcd' }, { at: 800, fill: '#c6d5c3' }, { at: 1300, fill: '#d5d9cd' }, { at: 1900, fill: '#e8e8e2' }, { at: 2500, fill: '#fafaf8' }];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const config = JSON.parse(fs.readFileSync('data/routes.config.json', 'utf8'));
const only = process.argv.slice(2);
for (const dir of ['src/data/geo', 'public/topo', 'public/gpx']) fs.mkdirSync(dir, { recursive: true });

/** Point every `step` metres along the line, always keeping both ends. */
function resample(line, step) {
  const out = [{ lat: line[0][0], lon: line[0][1], m: 0 }];
  let acc = 0, next = step;
  for (let i = 1; i < line.length; i++) {
    const d = haversine(line[i - 1], line[i]);
    while (d > 0 && acc + d >= next) {
      const t = (next - acc) / d;
      out.push({ lat: line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, lon: line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t, m: next });
      next += step;
    }
    acc += d;
  }
  if (acc - out.at(-1).m > 1) out.push({ lat: line.at(-1)[0], lon: line.at(-1)[1], m: acc });
  return out;
}
/** Ascent/descent with a 6 m threshold, so model noise is not counted as climbing. */
function climb(values) {
  let up = 0, down = 0, ref = values[0];
  for (const v of values) if (Math.abs(v - ref) >= 6) { if (v > ref) up += v - ref; else down += ref - v; ref = v; }
  return [Math.round(up / 10) * 10, Math.round(down / 10) * 10];
}
const POI = [
  ['water', (t) => t.amenity === 'drinking_water' || t.drinking_water === 'yes'],
  ['spring', (t) => t.natural === 'spring' || t.man_made === 'water_well'],
  ['view', (t) => t.tourism === 'viewpoint'],
  ['camp', (t) => ['camp_site', 'camp_pitch'].includes(t.tourism) && t.name],
  ['ruin', (t) => ['ruins', 'archaeological_site', 'tomb', 'castle'].includes(t.historic) && t.name],
  ['beach', (t) => t.natural === 'beach' && t.name],
  ['bus', (t) => t.highway === 'bus_stop'],
  ['parking', (t) => t.amenity === 'parking'],
  ['food', (t) => ['restaurant', 'cafe'].includes(t.amenity) && t.name],
  ['shop', (t) => ['convenience', 'supermarket'].includes(t.shop)],
  ['stay', (t) => ['hotel', 'guest_house', 'hostel', 'chalet', 'apartment'].includes(t.tourism) && t.name],
];
function pois(net, samples) {
  const found = [];
  for (const e of net.els.values()) {
    if (!e.tags || e.type === 'relation') continue;
    const kind = POI.find(([, test]) => test(e.tags))?.[0];
    if (!kind) continue;
    let at = e;
    if (e.type === 'way') {
      const pts = e.nodes.map((n) => net.nodes.get(n)).filter(Boolean);
      if (!pts.length) continue;
      at = { lat: pts.reduce((s, p) => s + p.lat, 0) / pts.length, lon: pts.reduce((s, p) => s + p.lon, 0) / pts.length };
    }
    let off = Infinity, m = 0;
    for (const s of samples) { const d = haversine([at.lat, at.lon], [s.lat, s.lon]); if (d < off) { off = d; m = s.m; } }
    const limit = { stay: 700, food: 400, camp: 700, bus: 700, parking: 500, shop: 700, ruin: 350, beach: 350, view: 300 }[kind] ?? 150;
    if (off > limit) continue;
    found.push({ kind, name: e.tags['name:tr'] ?? e.tags.name ?? null, km: +(m / 1000).toFixed(1), off: Math.round(off / 10) * 10, lat: +at.lat.toFixed(5), lon: +at.lon.toFixed(5), ...(e.tags.website || e.tags['contact:website'] ? { web: e.tags.website ?? e.tags['contact:website'] } : {}) });
  }
  const seen = new Set();
  return found.sort((a, b) => a.km - b.km).filter((p) => { const k = `${p.kind}|${p.name ?? `${p.km}`}`; if (seen.has(k)) return false; seen.add(k); return true; });
}
async function climate(slug, lat, lon, meanEle) {
  const raw = JSON.parse(await cached(`climate/${slug}.json`, `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,T2M_MAX,PRECTOTCORR&community=RE&longitude=${lon.toFixed(3)}&latitude=${lat.toFixed(3)}&format=JSON`));
  const cell = raw.geometry.coordinates[2], fix = ((cell - meanEle) / 1000) * 6.5, p = raw.properties.parameter;
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return MONTHS.map((m, i) => ({ mean: Math.round(p.T2M[m] + fix), peak: Math.round(p.T2M_MAX[m] + fix), rain: Math.round(p.PRECTOTCORR[m] * days[i]) }));
}

async function build(c) {
  const net = await loadNetwork(c.points, TRAILS);
  const anchors = c.points.map((p) => snap(net, p[1], p[2]));
  const first = net.nodes.get(anchors[0].id), line = [[first.lat, first.lon]], ground = {}, stops = [{ name: c.points[0][0], i: 0 }];
  let marked = 0, total = 0;
  for (let i = 1; i < anchors.length; i++) {
    const legs = route(net, anchors[i - 1].id, anchors[i].id);
    if (!legs) throw new Error(`${c.slug}: no path to ${c.points[i][0]}`);
    for (const leg of legs) {
      const n = net.nodes.get(leg.node); line.push([n.lat, n.lon]); total += leg.d;
      if (net.preferred.has(leg.way.id)) marked += leg.d;
      const h = leg.way.tags.highway, g = ['path', 'footway', 'steps', 'pedestrian', 'bridleway'].includes(h) ? 'path' : h === 'track' ? 'track' : 'road';
      ground[g] = (ground[g] ?? 0) + leg.d;
    }
    stops.push({ name: c.points[i][0], i: line.length - 1 });
  }
  const samples = resample(line, 50);
  const raw = await Promise.all(samples.map((s) => elevation(s.lat, s.lon)));
  const ele = raw.map((_, i) => { const w = raw.slice(Math.max(0, i - 2), i + 3); return Math.max(0, w.reduce((a, b) => a + b, 0) / w.length); });
  const [up, down] = climb(ele);
  // Map frame: pad the route and keep a useful shape (between 4:5 and 16:10).
  const lat = line.map((p) => p[0]), lon = line.map((p) => p[1]), mid = (Math.min(...lat) + Math.max(...lat)) / 2, squeeze = Math.cos((mid * Math.PI) / 180);
  let hLat = Math.max((Math.max(...lat) - Math.min(...lat)) * 0.62, 0.007), hLon = Math.max((Math.max(...lon) - Math.min(...lon)) * 0.62, 0.009);
  const aspect = (hLon * squeeze) / hLat;
  if (aspect > 1.5) hLat = (hLon * squeeze) / 1.5; else if (aspect < 0.95) hLon = (hLat * 0.95) / squeeze;
  const cx = (Math.min(...lon) + Math.max(...lon)) / 2, box = [mid - hLat, cx - hLon, mid + hLat, cx + hLon];
  const map = await topo({ box, z: hLat > 0.03 ? 12 : 13, tint: TINT });
  fs.writeFileSync(`public/topo/${c.slug}.svg`, map.svg);
  const xy = (la, lo) => map.project(la, lo).map((n) => +n.toFixed(1));
  const every = Math.max(1, Math.ceil(samples.length / 260));
  const profile = samples.map((s, i) => ({ s, i })).filter(({ i }) => i % every === 0 || i === samples.length - 1).map(({ s, i }) => [+(s.m / 1000).toFixed(2), Math.round(ele[i]), ...xy(s.lat, s.lon)]);
  const midPoint = samples[samples.length >> 1], meanEle = ele.reduce((a, b) => a + b, 0) / ele.length;
  let run = 0; const cum = line.map((p, i) => (i ? (run += haversine(line[i - 1], p)) : 0));
  const data = {
    slug: c.slug, km: +(total / 1000).toFixed(1), up, down, min: Math.round(Math.min(...ele)), max: Math.round(Math.max(...ele)),
    marked: Math.round((marked / total) * 100), ground: Object.fromEntries(['path', 'track', 'road'].map((g) => [g, Math.round(((ground[g] ?? 0) / total) * 100)])),
    start: [+line[0][0].toFixed(5), +line[0][1].toFixed(5)], end: [+line.at(-1)[0].toFixed(5), +line.at(-1)[1].toFixed(5)], center: [+midPoint.lat.toFixed(3), +midPoint.lon.toFixed(3)],
    map: { w: map.width, h: map.height, interval: map.interval, kmPx: +(1000 / ((haversine([mid, box[1]], [mid, box[3]])) / map.width)).toFixed(1) },
    stops: stops.map((s) => ({ name: s.name, km: +(cum[s.i] / 1000).toFixed(1), at: xy(...line[s.i]) })),
    path: `M${line.map((p) => xy(...p).join(' ')).join('L')}`, profile,
    pois: pois(net, samples).map((p) => ({ ...p, at: xy(p.lat, p.lon) })), climate: await climate(c.slug, midPoint.lat, midPoint.lon, meanEle),
  };
  fs.writeFileSync(`src/data/geo/${c.slug}.json`, JSON.stringify(data));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const gpxPois = data.pois.filter((p) => ['water', 'spring', 'camp', 'ruin', 'view'].includes(p.kind));
  fs.writeFileSync(`public/gpx/${c.slug}.gpx`, `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="ankurt.com" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>${esc(c.points.map((p) => p[0]).join(' - '))}</name><desc>Haritadan derlendi; arazide dogrulanmadi. Harita verisi (c) OpenStreetMap katkicilari, ODbL.</desc><copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/1-0/</license></copyright></metadata>\n${gpxPois.map((p) => `<wpt lat="${p.lat}" lon="${p.lon}"><name>${esc(p.name ?? { water: 'Su', spring: 'Kaynak', camp: 'Kamp', view: 'Manzara' }[p.kind] ?? '')}</name></wpt>`).join('\n')}\n<trk><name>${esc(c.points.map((p) => p[0]).join(' - '))}</name><trkseg>\n${samples.map((s, i) => `<trkpt lat="${s.lat.toFixed(6)}" lon="${s.lon.toFixed(6)}"><ele>${ele[i].toFixed(0)}</ele></trkpt>`).join('\n')}\n</trkseg></trk>\n</gpx>\n`);
  const n = {}; for (const p of data.pois) n[p.kind] = (n[p.kind] ?? 0) + 1;
  console.log(c.slug, `${data.km} km`, `+${up} -${down}`, `${data.min}-${data.max} m`, JSON.stringify(data.ground), JSON.stringify(n), `${Math.round(map.svg.length / 1024)}kB`);
  return { slug: c.slug, line: samples.filter((_, i) => i % 6 === 0 || i === samples.length - 1).map((s) => [s.lat, s.lon]) };
}

const queue = config.filter((c) => !only.length || only.includes(c.slug)), built = [];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) built.push(await build(queue.shift())); }));
if (!only.length) {
  const map = await topo({ box: [36.08, 28.95, 37.52, 31.42], z: 9, cells: 400, width: 1600, lines: 13, tint: TINT });
  fs.writeFileSync('public/topo/bolge.svg', map.svg);
  const xy = (p) => map.project(...p).map((n) => +n.toFixed(1));
  fs.writeFileSync('src/data/geo/overview.json', JSON.stringify({ w: map.width, h: map.height, routes: Object.fromEntries(config.map(({ slug }) => { const r = built.find((b) => b.slug === slug); return [slug, { path: `M${r.line.map((p) => xy(p).join(' ')).join('L')}`, at: xy(r.line[r.line.length >> 1]) }]; })), places: Object.fromEntries([['Antalya', 36.8969, 30.7133], ['Kaş', 36.2, 29.638], ['Fethiye', 36.6217, 29.1164], ['Kemer', 36.6022, 30.56], ['Manavgat', 36.7867, 31.443], ['Demre', 36.2444, 29.987]].map(([n, a, b]) => [n, xy([a, b])])) }));
  console.log('overview', Math.round(map.svg.length / 1024), 'kB');
}
