// Paylaşım görsellerini üretir (public/og/*.jpg). Rota çizgisi değişince elle çalıştırılır: node scripts/og.mjs [slug]
// Playwright projede bağımlılık değildir; bu betik için ayrıca kurulu olması gerekir.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const only = process.argv.slice(2);
const font = fs.readFileSync('node_modules/@fontsource-variable/overpass/files/overpass-latin-ext-wght-normal.woff2').toString('base64');
const fontL = fs.readFileSync('node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2').toString('base64');
const topo = (n) => `data:image/svg+xml;base64,${fs.readFileSync(`public/topo/${n}.svg`).toString('base64')}`;
const n = (x) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(x);
const names = Object.fromEntries([...fs.readFileSync('src/data/routes.ts', 'utf8').matchAll(/slug: '([^']+)',\s*name: '([^']+)'/g)].map((m) => [m[1], m[2]]));

const page = (img, w, h, svg, title, sub) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:O;src:url(data:font/woff2;base64,${fontL});font-weight:100 900}
@font-face{font-family:O;src:url(data:font/woff2;base64,${font});font-weight:100 900;unicode-range:U+0100-02BA,U+1E00-1E9F}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:O;background:#eef1ee;color:#17382f;display:flex}
.b{flex:1;padding:44px 40px 44px 52px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start}
.m{width:${Math.round(Math.min(760, Math.max(500, (630 * w) / h)))}px;height:630px}.m svg{width:100%;height:100%;display:block}
h1{font-size:${title.length > 30 ? 52 : 62}px;line-height:1.05;font-weight:800;letter-spacing:-.02em}
.s{background:#f4bd1a;font-size:32px;font-weight:750;padding:16px 46px 13px 24px;white-space:nowrap;clip-path:polygon(0 0,calc(100% - 26px) 0,100% 50%,calc(100% - 26px) 100%,0 100%)}
.l{font-size:34px;font-weight:800;display:flex;gap:14px;align-items:center}.l svg{width:36px}</style>
<div class="b"><div class="l"><svg viewBox="0 0 34 40"><path d="M2 21V2l8 6h14l8-6v19z" fill="#17382f"/><path d="M2 21h30v17H2z" fill="#d5202e"/></svg>ankurt.com</div><h1>${title}</h1><div class="s">${sub}</div></div>
<div class="m"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><image href="${img}" width="${w}" height="${h}"/>${svg}</svg></div>`;

const jobs = [];
const o = JSON.parse(fs.readFileSync('src/data/geo/overview.json', 'utf8'));
const line = (d, w) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w * 2.1}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d5202e" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
jobs.push(['ankurt', page(topo('bolge'), o.w, o.h, Object.values(o.routes).map((r) => line(r.path, 7)).join(''), 'Antalya yürüyüş rotaları', `${Object.keys(o.routes).length} rota, ücretsiz GPX`)]);
for (const slug of Object.keys(o.routes)) {
  const name = names[slug];
  const g = JSON.parse(fs.readFileSync(`src/data/geo/${slug}.json`, 'utf8'));
  jobs.push([slug, page(topo(slug), g.map.w, g.map.h, line(g.path, 9), name, `${n(g.km)} km, ${n(g.up)} m çıkış`)]);
}
const browser = await chromium.launch();
fs.mkdirSync('public/og', { recursive: true });
await Promise.all([0, 1, 2, 3].map(async (k) => {
  const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [slug, html] of jobs.filter((j, i) => i % 4 === k && (!only.length || only.includes(j[0])))) {
    await p.setContent(html);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `public/og/${slug}.jpg`, type: 'jpeg', quality: 80 });
  }
}));
await browser.close();
console.log(jobs.length, 'görsel');
