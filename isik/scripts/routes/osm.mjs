// OpenStreetMap download (cached) and foot routing.
import fs from 'node:fs';
import path from 'node:path';

const CACHE = path.resolve('.cache/routes');
const UA = 'route-guide-build/1.0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function cached(name, url, binary = false) {
  const file = path.join(CACHE, name);
  if (fs.existsSync(file)) return binary ? fs.readFileSync(file) : fs.readFileSync(file, 'utf8');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } }).catch(() => null);
    if (res?.ok) {
      const body = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(file, body);
      return binary ? body : body.toString('utf8');
    }
    if (res?.status === 400) throw new Error(`400 ${(await res.text()).slice(0, 120)}`);
    await sleep(2000 * 2 ** attempt);
  }
  throw new Error(`Download failed: ${url}`);
}

export function haversine(a, b) {
  const p = Math.PI / 180;
  const x = Math.sin(((b[0] - a[0]) * p) / 2) ** 2 + Math.cos(a[0] * p) * Math.cos(b[0] * p) * Math.sin(((b[1] - a[1]) * p) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(x));
}

// bbox = [south, west, north, east]; splits when the API says there are too many nodes.
async function loadBox(box, into) {
  const key = box.map((n) => n.toFixed(4)).join('_');
  try {
    const url = `https://api.openstreetmap.org/api/0.6/map.json?bbox=${box[1]},${box[0]},${box[3]},${box[2]}`;
    for (const e of JSON.parse(await cached(`osm/${key}.json`, url)).elements) {
      const id = `${e.type[0]}${e.id}`;
      if (!into.has(id)) into.set(id, e);
    }
  } catch (error) {
    if (!String(error).includes('400')) throw error;
    const [s, w, n, e] = box;
    const my = (s + n) / 2, mx = (w + e) / 2;
    for (const part of [[s, w, my, mx], [s, mx, my, e], [my, w, n, mx], [my, mx, n, e]]) await loadBox(part, into);
  }
}

const FOOT = { path: 1, footway: 1, steps: 1, pedestrian: 1, bridleway: 1.05, track: 1.2, service: 1.5, living_street: 1.5, residential: 1.6, unclassified: 1.9, tertiary: 2.6, secondary: 4, tertiary_link: 3 };

export async function loadNetwork(points, relations, margin = 0.02) {
  const lat = points.map((p) => p[1]), lon = points.map((p) => p[2]);
  const els = new Map();
  await loadBox([Math.min(...lat) - margin, Math.min(...lon) - margin, Math.max(...lat) + margin, Math.max(...lon) + margin], els);
  const preferred = new Set();
  for (const id of relations) {
    const raw = await cached(`osm/rel-${id}.json`, `https://api.openstreetmap.org/api/0.6/relation/${id}/full.json`);
    for (const e of JSON.parse(raw).elements) if (e.type === 'way') preferred.add(e.id);
  }
  const nodes = new Map(), graph = new Map(), ways = [];
  for (const e of els.values()) if (e.type === 'node') nodes.set(e.id, e);
  for (const w of els.values()) {
    if (w.type !== 'way' || !FOOT[w.tags?.highway]) continue;
    if (w.tags.access === 'private' && w.tags.foot !== 'yes') continue;
    if (w.tags.foot === 'no') continue;
    ways.push(w);
    const factor = preferred.has(w.id) ? 0.55 : FOOT[w.tags.highway];
    for (let i = 1; i < w.nodes.length; i++) {
      const a = nodes.get(w.nodes[i - 1]), b = nodes.get(w.nodes[i]);
      if (!a || !b) continue;
      const d = haversine([a.lat, a.lon], [b.lat, b.lon]);
      for (const [x, y] of [[a.id, b.id], [b.id, a.id]]) {
        if (!graph.has(x)) graph.set(x, []);
        graph.get(x).push({ to: y, d, cost: d * factor, way: w });
      }
    }
  }
  return { els, nodes, graph, preferred };
}

export function snap(net, lat, lon) {
  let best = null, bestD = Infinity;
  for (const id of net.graph.keys()) {
    const n = net.nodes.get(id);
    const onTrail = net.graph.get(id).some((e) => net.preferred.has(e.way.id));
    const d = haversine([lat, lon], [n.lat, n.lon]) * (onTrail ? 0.6 : 1);
    if (d < bestD) { bestD = d; best = id; }
  }
  const n = net.nodes.get(best);
  return { id: best, off: haversine([lat, lon], [n.lat, n.lon]) };
}

export function route(net, from, to) {
  const dist = new Map([[from, 0]]), prev = new Map(), heap = [[0, from]];
  const push = (item) => { heap.push(item); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return top; };
  while (heap.length) {
    const [d, id] = pop();
    if (id === to) break;
    if (d > dist.get(id)) continue;
    for (const e of net.graph.get(id)) {
      const nd = d + e.cost;
      if (nd < (dist.get(e.to) ?? Infinity)) { dist.set(e.to, nd); prev.set(e.to, { id, e }); push([nd, e.to]); }
    }
  }
  if (!prev.has(to) && from !== to) return null;
  const legs = [];
  for (let at = to; at !== from; at = prev.get(at).id) legs.unshift({ node: at, ...prev.get(at).e });
  return legs;
}
