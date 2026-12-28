// Derlenen siteyi (out/) denetler: kırık iç bağlantı, eksik ya da tekrarlı başlık, canonical, JSON-LD, site haritası.
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'out';
const SITE = 'https://ankurt.com';
const errors = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = new Set(walk(OUT).map((f) => `/${path.relative(OUT, f)}`));
const exists = (p) => files.has(p) || files.has(`${p.replace(/\/?$/, '/')}index.html`) || p === '/';
const attr = (h, re) => h.match(re)?.[1];
const old = /0242 ?729|0532 ?171|G-EGSH9FKMWM|tarım makin|sahibinden/i;

const pages = [...files].filter((f) => f.endsWith('/index.html'));
const titles = new Map();
const canon = new Map();
const noindex = new Set();
const linked = new Set(['/']);
for (const f of pages) {
  const html = fs.readFileSync(OUT + f, 'utf8');
  const url = f.replace(/index\.html$/, '');
  if (url === '/404/' || url === '/_not-found/') continue;
  const fail = (m) => errors.push(`${url}: ${m}`);
  const isEmbed = url.startsWith('/embed/');
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  const c = attr(html, /<link rel="canonical" href="([^"]*)"/);
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) noindex.add(url);
  if (!title) fail('başlık yok');
  if ((html.match(/<h1[ >]/g) ?? []).length !== 1) fail('tek h1 olmalı');
  // Alan adının eski sahibi yalnız hakkında sayfasında anılır.
  if (old.test(url === '/hakkimizda/' ? html.replace(/tarım makineleri/gi, '') : html)) fail('eski müşteriden iz');
  if (!isEmbed) {
    if (!desc || desc.length < 50 || desc.length > 200) fail(`açıklama uzunluğu ${desc?.length}`);
    if (c !== SITE + url) fail(`canonical ${c}`);
    if (titles.has(title)) fail(`başlık tekrarı: ${titles.get(title)}`);
    titles.set(title, url);
  }
  canon.set(url, c);
  const nodes = [];
  for (const [, raw] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { const g = JSON.parse(raw)['@graph']; if (!g?.length) fail('boş JSON-LD'); else nodes.push(...g); } catch { fail('bozuk JSON-LD'); }
  }
  if (nodes.filter((n) => n['@type'] === 'BreadcrumbList').length > 1) fail('birden çok BreadcrumbList');
  const org = `${SITE}/#kurum`;
  if (JSON.stringify(nodes).includes(`{"@id":"${org}"}`) && !nodes.some((n) => n['@id'] === org)) fail('kurum kaydı eksik');
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, tag, u] of html.matchAll(/<(a|img|link|script)[^>]*?(?:href|src)="([^"]+)"/g)) {
    if (u.startsWith('#')) { if (!ids.has(decodeURIComponent(u.slice(1)))) fail(`çapa yok ${u}`); continue; }
    const local = u.startsWith(SITE) ? u.slice(SITE.length) || '/' : u;
    if (!local.startsWith('/') || local.startsWith('//')) continue;
    const p = decodeURIComponent(local.split(/[?#]/)[0]);
    if (!exists(p)) fail(`kırık bağlantı ${u}`);
    if (tag === 'a') linked.add(p);
  }
}
const locs = ['rotalar', 'rehber', 'deney'].filter((n) => files.has(`/sitemap-${n}.xml`)).flatMap((n) => [...fs.readFileSync(`${OUT}/sitemap-${n}.xml`, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].slice(SITE.length)));
for (const u of locs) {
  if (!canon.has(u)) errors.push(`site haritasında olmayan sayfa ${u}`);
  if (noindex.has(u)) errors.push(`site haritasında noindex sayfa ${u}`);
  if (!linked.has(u)) errors.push(`hiçbir sayfadan bağlantı almıyor ${u}`);
}
for (const u of canon.keys()) if (!u.startsWith('/embed/') && !noindex.has(u) && !locs.includes(u)) errors.push(`site haritasında yok ${u}`);
if (errors.length) { console.error([...new Set(errors)].slice(0, 60).join('\n')); console.error(`${errors.length} sorun`); process.exit(1); }
console.log(`${pages.length} sayfa, ${locs.length} site haritası adresi temiz.`);
